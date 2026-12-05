import { describe, expect, it } from 'vitest'
import { montarResultado, textosDoEncerramento, textosDoFim } from './fim.ts'
import { mudarDivida, novaEtapa, novaPartida, proximaRodada, tocarCoracao, type Andamento, type Partida } from './regras.ts'

const mesa = () => novaPartida(['Ana', 'Bruno', 'Carla'].map((n) => ({ id: n, nome: n, divida: 0 })), 0)
const comTrofeus = (...trofeus: number[]): Partida => {
  const p = mesa()
  return { ...p, etapa: 5, jogadores: p.jogadores.map((j, i) => ({ ...j, trofeus: trofeus[i] })) }
}

function marcarTudo(p: Partida, i: number): Partida {
  let nova = p
  for (let c = nova.jogadores[i].vidas - 1; c >= 0; c--) nova = tocarCoracao(nova, i, c)
  return nova
}

describe('texto do aviso de encerrar', () => {
  it('sem troféu nenhum', () => {
    expect(textosDoEncerramento(comTrofeus(0, 0, 0))).toEqual({
      titulo: 'Encerrar no meio da etapa 5?',
      aviso: 'A etapa em andamento não vale troféu. Ninguém leva o troféu dela.',
      frase: 'A partida será encerrada sem nenhum troféu disputado.',
      confirmar: 'Encerrar o jogo',
    })
  })

  it('com um troféu, no singular', () => {
    expect(textosDoEncerramento(comTrofeus(0, 1, 0))).toMatchObject({
      frase: 'A partida será encerrada com 1 troféu disputado.',
      confirmar: 'Encerrar e ver o rei',
    })
  })

  it('com vários, soma os de todo mundo, não o número da etapa', () => {
    expect(textosDoEncerramento(comTrofeus(2, 1, 0)).frase).toBe('A partida será encerrada com 3 troféus disputados.')
  })

  it('empate no topo não promete um rei', () => {
    expect(textosDoEncerramento(comTrofeus(1, 1, 0)).confirmar).toBe('Encerrar o jogo')
  })

  it('com a etapa terminada, muda o título e não tem aviso', () => {
    expect(textosDoEncerramento({ ...comTrofeus(1, 0, 0), etapaAcabou: true })).toMatchObject({ titulo: 'Encerrar o jogo?', aviso: '' })
  })
})

describe('encerrar no meio da etapa', () => {
  it('não dá troféu da etapa em andamento e mantém as dívidas marcadas', () => {
    // Etapa 1: Ana é a última viva. Etapa 2: Bruno e Carla zeram as marcas, sem confirmar.
    const inicio: Andamento = { partida: marcarTudo(marcarTudo(mesa(), 1), 2), anteriores: [] }
    let partida = novaEtapa(proximaRodada(inicio)).partida
    partida = mudarDivida(marcarTudo(marcarTudo(partida, 1), 2), 1, 2)

    const resultado = montarResultado(partida, 'x', '2026-01-01T21:00:00Z')
    expect(resultado.jogadores.map((j) => [j.nomeUsado, j.trofeus, j.dividaFinal])).toEqual([
      ['Ana', 1, 0],
      ['Bruno', 0, 2],
      ['Carla', 0, 0],
    ])
    expect(resultado.vencedores).toEqual(['Ana'])
  })

  it('sem nenhum troféu, termina sem rei, mesmo com vidas marcadas por confirmar', () => {
    const partida = proximaRodada({ partida: marcarTudo(mesa(), 1), anteriores: [] }).partida
    const resultado = montarResultado(marcarTudo(partida, 2), 'x', '2026-01-01T21:00:00Z')
    expect(resultado.vencedores).toEqual([])
    expect(textosDoFim(resultado).titulo).toBe('Jogo encerrado e ninguém levou troféu.')
  })
})
