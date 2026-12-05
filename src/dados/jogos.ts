// Os jogos guardados num grupo.
import {
  deleteDoc, getDocFromServer, runTransaction, serverTimestamp, Timestamp, updateDoc, type DocumentData, type Firestore,
} from 'firebase/firestore'
import { dividaDepois } from '../jogo/dividas.ts'
import { contaNoRanking, type JogadorDoResultado, type Resultado } from '../jogo/fim.ts'
import { refGrupo, refJogador, refJogo, type Grupo } from './grupos.ts'

export interface JogoDoGrupo extends Resultado {
  contaNoRanking: boolean
  minJogadores: number // a regra que valia quando o jogo aconteceu
  criadoPor: string
  criadoEm: string // ISO
}

const comoTexto = (t: unknown) => (t instanceof Timestamp ? t.toDate().toISOString() : new Date().toISOString())

export function lerJogo(id: string, d: DocumentData): JogoDoGrupo {
  return { ...(d as JogoDoGrupo), id, data: comoTexto(d.data), criadoEm: comoTexto(d.criadoEm) }
}

export interface NovoRegistro {
  grupoId: string
  minJogadores: number
  uid: string
  resultado: Resultado
}

/**
 * Grava o jogo e acerta as dívidas de uma vez só. Precisa de internet.
 * Pode ser chamada de novo sem duplicar nada.
 */
export function registrarJogo(db: Firestore, registro: NovoRegistro, { criarQuemFalta = false } = {}): Promise<void> {
  const { grupoId, resultado, minJogadores, uid } = registro
  return runTransaction(db, async (transacao) => {
    const jogo = refJogo(db, grupoId, resultado.id)
    if ((await transacao.get(jogo)).exists()) return

    // Primeiro todas as leituras: acha cada pessoa, seguindo quem foi juntado durante o jogo.
    const contas = new Map<string, { atual: number; inicial: number; final: number }>()
    const faltando: JogadorDoResultado[] = []
    for (const j of resultado.jogadores) {
      let id = j.id
      let foto = await transacao.get(refJogador(db, grupoId, id))
      const vistos = new Set([id])
      while (foto.data()?.mescladoEm && !vistos.has(foto.data()!.mescladoEm)) {
        id = foto.data()!.mescladoEm
        vistos.add(id)
        foto = await transacao.get(refJogador(db, grupoId, id))
      }
      if (!foto.exists()) {
        faltando.push(j)
        continue
      }
      const conta = contas.get(id) ?? { atual: foto.data().divida, inicial: 0, final: 0 }
      contas.set(id, { ...conta, inicial: conta.inicial + j.dividaInicial, final: conta.final + j.dividaFinal })
    }

    transacao.set(jogo, {
      data: Timestamp.fromDate(new Date(resultado.data)),
      jogadores: resultado.jogadores,
      vencedores: resultado.vencedores,
      contaNoRanking: contaNoRanking(resultado.jogadores.length, minJogadores),
      minJogadores,
      criadoPor: uid,
      criadoEm: serverTimestamp(),
    })
    for (const [id, c] of contas) {
      transacao.update(refJogador(db, grupoId, id), { divida: dividaDepois(c.atual, c.inicial, c.final) })
    }
    if (criarQuemFalta) {
      for (const j of faltando) {
        transacao.set(refJogador(db, grupoId, j.id), { nome: j.nomeUsado, apelidos: [], divida: j.dividaFinal })
      }
    }
  })
}

/** Pergunta ao servidor se a pessoa ainda pode conduzir jogos neste grupo. */
export async function perdeuAcesso(db: Firestore, grupoId: string, uid: string): Promise<boolean> {
  try {
    const foto = await getDocFromServer(refGrupo(db, grupoId))
    if (!foto.exists()) return true
    const papel = (foto.data() as Grupo).membros[uid]
    return papel !== 'dono' && papel !== 'condutor'
  } catch (e) {
    return (e as { code?: string }).code === 'permission-denied'
  }
}

export function corrigirJogo(db: Firestore, grupoId: string, jogo: JogoDoGrupo): Promise<void> {
  return updateDoc(refJogo(db, grupoId, jogo.id), { jogadores: jogo.jogadores, vencedores: jogo.vencedores })
}

export function apagarJogo(db: Firestore, grupoId: string, id: string): Promise<void> {
  return deleteDoc(refJogo(db, grupoId, id))
}
