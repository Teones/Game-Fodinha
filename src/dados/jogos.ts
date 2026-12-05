// Os jogos guardados num grupo.
import { Timestamp, type DocumentData } from 'firebase/firestore'
import type { JogadorDoResultado, Resultado } from '../jogo/fim.ts'

export interface JogoDoGrupo extends Resultado {
  jogadores: JogadorDoResultado[]
  contaNoRanking: boolean
  minJogadores: number // a regra que valia quando o jogo aconteceu
  criadoPor: string
  criadoEm: string // ISO
}

const comoTexto = (t: unknown) => (t instanceof Timestamp ? t.toDate().toISOString() : new Date().toISOString())

export function lerJogo(id: string, d: DocumentData): JogoDoGrupo {
  return { ...(d as JogoDoGrupo), id, data: comoTexto(d.data), criadoEm: comoTexto(d.criadoEm) }
}
