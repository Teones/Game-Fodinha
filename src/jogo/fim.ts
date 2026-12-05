// O que acontece quando a mesa encerra o jogo.
import type { Partida } from './regras.ts'

export interface JogadorDoResultado {
  id: string
  nomeUsado: string
  trofeus: number
  dividaInicial: number
  dividaFinal: number
}

export interface Resultado {
  id: string
  data: string // quando o jogo começou (ISO)
  jogadores: JogadorDoResultado[]
  vencedores: string[] // ids
}

export type Desempate = 'dupla' | 'nenhum'

/** Quem tem mais troféus. Sem nenhum troféu na mesa, ninguém lidera. */
export function lideres<T extends { trofeus: number }>(jogadores: T[]): T[] {
  const maximo = Math.max(0, ...jogadores.map((j) => j.trofeus))
  return maximo === 0 ? [] : jogadores.filter((j) => j.trofeus === maximo)
}

export function temEmpate(partida: Partida): boolean {
  return lideres(partida.jogadores).length > 1
}

export function montarResultado(partida: Partida, id: string, data: string, desempate?: Desempate): Resultado {
  const topo = lideres(partida.jogadores)
  const reis = topo.length > 1 && desempate !== 'dupla' ? [] : topo
  return {
    id,
    data,
    jogadores: partida.jogadores.map((j) => ({
      id: j.id,
      nomeUsado: j.nome,
      trofeus: j.trofeus,
      dividaInicial: j.dividaInicial,
      dividaFinal: j.divida,
    })),
    vencedores: reis.map((j) => j.id),
  }
}

export function juntarNomes(nomes: string[]): string {
  if (nomes.length < 2) return nomes.join('')
  return `${nomes.slice(0, -1).join(', ')} e ${nomes.at(-1)}`
}

const trofeus = (n: number) => `${n} ${n === 1 ? 'troféu' : 'troféus'}`

export interface TextosDoEncerramento {
  titulo: string
  aviso: string // vazio quando a etapa já terminou
  frase: string
  confirmar: string
}

/** O que a mesa lê antes de confirmar o fim do jogo. */
export function textosDoEncerramento(partida: Partida): TextosDoEncerramento {
  const disputados = partida.jogadores.reduce((soma, j) => soma + j.trofeus, 0)
  return {
    titulo: partida.etapaAcabou ? 'Encerrar o jogo?' : `Encerrar no meio da etapa ${partida.etapa}?`,
    aviso: partida.etapaAcabou ? '' : 'A etapa em andamento não vale troféu. Ninguém leva o troféu dela.',
    frase:
      disputados === 0
        ? 'A partida será encerrada sem nenhum troféu disputado.'
        : `A partida será encerrada com ${trofeus(disputados)} ${disputados === 1 ? 'disputado' : 'disputados'}.`,
    confirmar: lideres(partida.jogadores).length === 1 ? 'Encerrar e ver o rei' : 'Encerrar o jogo',
  }
}

export interface TextosDoFim {
  chamada: string
  titulo: string
  frase: string
}

export function textosDoFim(resultado: Resultado): TextosDoFim {
  const topo = lideres(resultado.jogadores)
  const reis = resultado.jogadores.filter((j) => resultado.vencedores.includes(j.id))
  const maximo = topo[0]?.trofeus ?? 0

  if (reis.length === 1) {
    return {
      chamada: 'REI DO JOGO',
      titulo: `${reis[0].nomeUsado} é o rei do jogo com ${trofeus(maximo)}.`,
      frase: 'O resto é só merda.',
    }
  }
  if (reis.length > 1) {
    return {
      chamada: reis.length === 2 ? 'VITÓRIA DUPLA' : 'VITÓRIA DIVIDIDA',
      titulo: `${juntarNomes(reis.map((r) => r.nomeUsado))} são reis do jogo com ${trofeus(maximo)}.`,
      frase: 'O resto é só merda.',
    }
  }
  if (topo.length > 1) {
    return {
      chamada: 'NINGUÉM É REI',
      titulo: `Empate com ${trofeus(maximo)}. Ninguém é rei.`,
      frase: 'Vocês são todos uns merdas.',
    }
  }
  return { chamada: 'NINGUÉM É REI', titulo: 'Jogo encerrado e ninguém levou troféu.', frase: 'Um mói de merda.' }
}

/** Vale a regra do grupo no momento do jogo: o mínimo é guardado quando o jogo começa. */
export function contaNoRanking(quantosJogadores: number, minimo: number): boolean {
  return quantosJogadores >= minimo
}
