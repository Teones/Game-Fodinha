import { describe, expect, it } from 'vitest'
import {
  cartasDoTurno, jaTeveRodada, mensagemDaEtapa, mudarDivida, novaEtapa, novaPartida,
  podeComecarADever, proximaRodada, tocarCoracao, voltarRodada, type Andamento,
} from './regras.ts'

const mesa = (...dividas: number[]) =>
  ['Ana', 'Bruno', 'Carla', 'Davi'].map((nome, i) => ({ id: nome, nome, divida: dividas[i] ?? 0 }))

const comecar = (...dividas: number[]): Andamento => ({ partida: novaPartida(mesa(...dividas), 0), anteriores: [] })

/** Marca `quantas` vidas perdidas no jogador da posição i. */
function perder(a: Andamento, i: number, quantas: number): Andamento {
  let partida = a.partida
  for (let n = 0; n < quantas; n++) {
    const j = partida.jogadores[i]
    partida = tocarCoracao(partida, i, j.vidas - j.marcadas - 1)
  }
  return { ...a, partida }
}

describe('cartas por turno', () => {
  it('sobe até 5, desce até 1 e depois repete a partir do 2', () => {
    const cartas = Array.from({ length: 25 }, (_, i) => cartasDoTurno(i + 1))
    expect(cartas).toEqual([1, 2, 3, 4, 5, 4, 3, 2, 1, 2, 3, 4, 5, 4, 3, 2, 1, 2, 3, 4, 5, 4, 3, 2, 1])
  })
})

describe('começo do jogo', () => {
  it('todo mundo com 5 vidas e o sorteado começa, na ordem da mesa', () => {
    const p = novaPartida(mesa(), 2)
    expect(p.jogadores.map((j) => j.nome)).toEqual(['Carla', 'Davi', 'Ana', 'Bruno'])
    expect(p.jogadores.every((j) => j.vidas === 5 && j.vivo && j.trofeus === 0)).toBe(true)
    expect([p.daCartas, p.comeca]).toEqual([0, 0])
  })

  it('quem deve começa com menos vidas, no mínimo 1, e o resto continua devendo', () => {
    const p = novaPartida(mesa(2, 4, 7), 0)
    expect(p.jogadores.map((j) => [j.vidas, j.divida])).toEqual([[3, 0], [1, 0], [1, 3], [5, 0]])
    expect(p.jogadores[2].dividaInicial).toBe(7)
  })
})

describe('rodadas e turnos', () => {
  it('turno de 1 carta acaba em uma rodada e quem dá as cartas avança', () => {
    const a = proximaRodada(comecar())
    expect(a.partida).toMatchObject({ turno: 2, rodada: 1, daCartas: 1, comeca: 1 })
  })

  it('dentro do turno, quem começa avança e quem dá as cartas fica', () => {
    const a = proximaRodada(proximaRodada(comecar()))
    expect(a.partida).toMatchObject({ turno: 2, rodada: 2, daCartas: 1, comeca: 2 })
  })

  it('pula quem morreu', () => {
    const a = proximaRodada(perder(comecar(), 1, 5))
    expect(a.partida.jogadores[1].vivo).toBe(false)
    expect(a.partida).toMatchObject({ daCartas: 2, comeca: 2 })
  })
})

describe('corações', () => {
  it('toque marca e outro toque desmarca, sem confirmar', () => {
    const marcado = perder(comecar(), 0, 1)
    expect(marcado.partida.jogadores[0]).toMatchObject({ vidas: 5, marcadas: 1 })
    const desmarcado = tocarCoracao(marcado.partida, 0, 4)
    expect(desmarcado.jogadores[0].marcadas).toBe(0)
  })

  it('coração já perdido não responde', () => {
    const p = proximaRodada(perder(comecar(), 0, 2)).partida
    expect(tocarCoracao(p, 0, 4)).toBe(p)
  })

  it('Próxima rodada tira as vidas marcadas', () => {
    const a = proximaRodada(perder(comecar(), 0, 2))
    expect(a.partida.jogadores[0]).toMatchObject({ vidas: 3, marcadas: 0 })
  })
})

describe('voltar', () => {
  it('desfaz várias vezes seguidas, trazendo as marcas de volta', () => {
    const inicio = perder(comecar(), 0, 1)
    const depois = proximaRodada(perder(proximaRodada(inicio), 1, 1))
    const volta = voltarRodada(voltarRodada(depois))
    expect(volta.partida).toEqual(inicio.partida)
    expect(voltarRodada(volta)).toBe(volta)
  })

  it('guarda no máximo 20 rodadas', () => {
    let a = comecar()
    for (let i = 0; i < 30; i++) a = proximaRodada(a)
    expect(a.anteriores).toHaveLength(20)
  })
})

describe('dívida', () => {
  it('só pode começar a dever com todos os corações marcados', () => {
    expect(podeComecarADever(perder(comecar(), 0, 4).partida.jogadores[0])).toBe(false)
    expect(podeComecarADever(perder(comecar(), 0, 5).partida.jogadores[0])).toBe(true)
  })

  it('a mesa soma e subtrai, sem ficar negativa', () => {
    let p = comecar().partida
    p = mudarDivida(mudarDivida(p, 0, 1), 0, 1)
    expect(p.jogadores[0].divida).toBe(2)
    p = mudarDivida(mudarDivida(mudarDivida(p, 0, -1), 0, -1), 0, -1)
    expect(p.jogadores[0].divida).toBe(0)
  })

  it('desconta na etapa seguinte e o que passar continua devendo', () => {
    let a = comecar()
    a = perder(perder(perder(a, 0, 5), 1, 5), 2, 5)
    a = { ...a, partida: mudarDivida(mudarDivida(a.partida, 0, 2), 1, 6) }
    const nova = novaEtapa(proximaRodada(a)).partida
    expect(nova.jogadores.map((j) => [j.vidas, j.divida])).toEqual([[3, 0], [1, 2], [5, 0], [5, 0]])
  })
})

describe('etapas e troféus', () => {
  const soSobraCarla = () => proximaRodada(perder(perder(perder(comecar(), 0, 5), 1, 5), 3, 5))

  it('o último vivo ganha um troféu', () => {
    const a = soSobraCarla()
    expect(a.partida.etapaAcabou).toBe(true)
    expect(a.partida.jogadores.map((j) => j.trofeus)).toEqual([0, 0, 1, 0])
    expect(mensagemDaEtapa(a.partida)).toBe('Carla é o rei de vocês, seus merdas.')
    expect(proximaRodada(a).partida).toBe(a.partida)
  })

  it('Voltar desfaz o troféu', () => {
    const a = voltarRodada(soSobraCarla())
    expect(a.partida.etapaAcabou).toBe(false)
    expect(a.partida.jogadores[2].trofeus).toBe(0)
  })

  it('se todos morrem juntos, ninguém ganha', () => {
    let a = comecar()
    for (let i = 0; i < 4; i++) a = perder(a, i, 5)
    a = proximaRodada(a)
    expect(a.partida.jogadores.every((j) => j.trofeus === 0 && !j.vivo)).toBe(true)
    expect(mensagemDaEtapa(a.partida)).toBe('Um mói de merda, todo mundo morreu.')
    expect(novaEtapa(a).partida.daCartas).toBe(1)
  })

  it('na nova etapa todos voltam, o troféu fica e o vencedor dá as cartas', () => {
    const a = novaEtapa(soSobraCarla())
    expect(a.partida).toMatchObject({ etapa: 2, turno: 1, rodada: 1, daCartas: 2, comeca: 2, etapaAcabou: false })
    expect(a.partida.jogadores.every((j) => j.vivo && j.vidas === 5)).toBe(true)
    expect(a.partida.jogadores[2].trofeus).toBe(1)
    expect(a.anteriores).toEqual([])
  })

  it('sabe se já teve rodada', () => {
    expect(jaTeveRodada(comecar())).toBe(false)
    expect(jaTeveRodada(proximaRodada(comecar()))).toBe(true)
    expect(jaTeveRodada(novaEtapa(soSobraCarla()))).toBe(true)
  })
})
