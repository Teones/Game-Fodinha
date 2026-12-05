// Regras da mesa. Tudo aqui é função pura: recebe a partida e devolve uma nova.

export const VIDAS = 5
export const MIN_JOGADORES = 3
export const MAX_JOGADORES = 10
export const MAX_VOLTAS = 20

export interface Participante {
  id: string
  nome: string // o nome usado hoje
  divida: number // vidas devendo ao sentar na mesa
}

export interface Jogador {
  id: string
  nome: string
  vidas: number
  marcadas: number // corações marcados nesta rodada, ainda sem confirmar
  vivo: boolean
  trofeus: number
  divida: number
  dividaInicial: number
}

export interface Partida {
  jogadores: Jogador[]
  turno: number
  rodada: number
  daCartas: number // posição de quem dá as cartas
  comeca: number // posição de quem começa a rodada
  etapa: number
  etapaAcabou: boolean
}

/** A partida e as rodadas anteriores, para o botão Voltar. */
export interface Andamento {
  partida: Partida
  anteriores: Partida[]
}

const INICIO_DO_CICLO = [1, 2, 3, 4, 5, 4, 3, 2, 1]
const CICLO = [2, 3, 4, 5, 4, 3, 2, 1]

export function cartasDoTurno(turno: number): number {
  if (turno <= INICIO_DO_CICLO.length) return INICIO_DO_CICLO[turno - 1]
  return CICLO[(turno - INICIO_DO_CICLO.length - 1) % CICLO.length]
}

/** Vidas e dívida no começo de uma etapa: no mínimo 1 vida, o resto continua devendo. */
export function comecarComDivida(divida: number): { vidas: number; divida: number } {
  const vidas = Math.max(1, VIDAS - divida)
  return { vidas, divida: divida - (VIDAS - vidas) }
}

/** Os participantes vêm na ordem da mesa; `primeiro` é quem ganhou o sorteio. */
export function novaPartida(participantes: Participante[], primeiro: number): Partida {
  const ordem = [...participantes.slice(primeiro), ...participantes.slice(0, primeiro)]
  return {
    jogadores: ordem.map((p) => ({
      id: p.id,
      nome: p.nome,
      ...comecarComDivida(p.divida),
      marcadas: 0,
      vivo: true,
      trofeus: 0,
      dividaInicial: p.divida,
    })),
    turno: 1,
    rodada: 1,
    daCartas: 0,
    comeca: 0,
    etapa: 1,
    etapaAcabou: false,
  }
}

export function proximoVivo(jogadores: Jogador[], posicao: number): number {
  for (let passo = 1; passo <= jogadores.length; passo++) {
    const i = (posicao + passo) % jogadores.length
    if (jogadores[i].vivo) return i
  }
  return posicao
}

function mudarJogador(partida: Partida, i: number, mudar: (j: Jogador) => Jogador): Partida {
  return { ...partida, jogadores: partida.jogadores.map((j, k) => (k === i ? mudar(j) : j)) }
}

/** Toque num coração: cheio marca uma vida perdida, só contorno desmarca. */
export function tocarCoracao(partida: Partida, i: number, coracao: number): Partida {
  const jogador = partida.jogadores[i]
  if (partida.etapaAcabou || !jogador.vivo || coracao >= jogador.vidas) return partida
  const cheio = coracao < jogador.vidas - jogador.marcadas
  const marcadas = cheio ? jogador.marcadas + 1 : Math.max(0, jogador.marcadas - 1)
  return mudarJogador(partida, i, (j) => ({ ...j, marcadas }))
}

/** O botão "Dever vida" só aparece com todos os corações marcados. */
export function podeComecarADever(jogador: Jogador): boolean {
  return jogador.vivo && jogador.divida === 0 && jogador.marcadas >= jogador.vidas
}

export function mudarDivida(partida: Partida, i: number, quanto: number): Partida {
  return mudarJogador(partida, i, (j) => ({ ...j, divida: Math.max(0, j.divida + quanto) }))
}

function confirmarRodada(partida: Partida): Partida {
  const jogadores = partida.jogadores.map((j) => {
    if (!j.vivo) return j
    const vidas = Math.max(0, j.vidas - j.marcadas)
    return { ...j, vidas, marcadas: 0, vivo: vidas > 0 }
  })
  const vivos = jogadores.filter((j) => j.vivo)

  // Sobrou um (ele ganha o troféu) ou ninguém (ninguém ganha).
  if (vivos.length <= 1) {
    return {
      ...partida,
      jogadores: jogadores.map((j) => (j.vivo ? { ...j, trofeus: j.trofeus + 1 } : j)),
      etapaAcabou: true,
    }
  }

  if (partida.rodada >= cartasDoTurno(partida.turno)) {
    const daCartas = proximoVivo(jogadores, partida.daCartas)
    return { ...partida, jogadores, turno: partida.turno + 1, rodada: 1, daCartas, comeca: daCartas }
  }

  return { ...partida, jogadores, rodada: partida.rodada + 1, comeca: proximoVivo(jogadores, partida.comeca) }
}

export function proximaRodada({ partida, anteriores }: Andamento): Andamento {
  if (partida.etapaAcabou) return { partida, anteriores }
  return { partida: confirmarRodada(partida), anteriores: [...anteriores, partida].slice(-MAX_VOLTAS) }
}

export function voltarRodada(andamento: Andamento): Andamento {
  const anterior = andamento.anteriores.at(-1)
  if (!anterior) return andamento
  return { partida: anterior, anteriores: andamento.anteriores.slice(0, -1) }
}

/** Todos voltam vivos, os troféus ficam e o vencedor da etapa dá as cartas. */
export function novaEtapa({ partida }: Andamento): Andamento {
  const vencedor = partida.jogadores.findIndex((j) => j.vivo)
  const daCartas = vencedor >= 0 ? vencedor : (partida.daCartas + 1) % partida.jogadores.length
  return {
    partida: {
      jogadores: partida.jogadores.map((j) => ({ ...j, ...comecarComDivida(j.divida), marcadas: 0, vivo: true })),
      turno: 1,
      rodada: 1,
      daCartas,
      comeca: daCartas,
      etapa: partida.etapa + 1,
      etapaAcabou: false,
    },
    anteriores: [],
  }
}

/** Verdadeiro depois que alguma rodada foi confirmada. */
export function jaTeveRodada({ partida, anteriores }: Andamento): boolean {
  return anteriores.length > 0 || partida.etapa > 1 || partida.etapaAcabou
}

export function mensagemDaEtapa(partida: Partida): string {
  const vencedor = partida.jogadores.find((j) => j.vivo)
  return vencedor ? `${vencedor.nome} é o rei de vocês, seus merdas.` : 'Um mói de merda, todo mundo morreu.'
}
