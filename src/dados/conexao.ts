// O banco está respondendo? Vale para o app inteiro.
import { disableNetwork, enableNetwork } from 'firebase/firestore'
import { useSyncExternalStore } from 'react'
import { db, temFirebase } from './firebase.ts'

export interface Conexao {
  falhando: boolean // mostrar o aviso no lugar do "Carregando"
  parada: boolean // desistiu: a rede do banco está desligada até alguém pedir de novo
  rodada: number // muda a cada "Tentar de novo", para as leituras recomeçarem
}

let atual: Conexao = { falhando: false, parada: false, rodada: 0 }
const ouvintes = new Set<() => void>()

function mudar(parte: Partial<Conexao>) {
  atual = { ...atual, ...parte }
  ouvintes.forEach((avisar) => avisar())
}

function assinar(avisar: () => void) {
  ouvintes.add(avisar)
  return () => {
    ouvintes.delete(avisar)
  }
}

export const conexaoAtual = () => atual
export const useConexao = () => useSyncExternalStore(assinar, conexaoAtual)

export function conexaoRespondeu() {
  if (atual.falhando && !atual.parada) mudar({ falhando: false })
}

export function conexaoFalhou() {
  if (!atual.falhando) mudar({ falhando: true })
}

/** Desliga a rede do Firestore: sem isso ele continua reconectando, inclusive para gravar. */
export function pararConexao() {
  if (atual.parada) return
  mudar({ falhando: true, parada: true })
  void disableNetwork(db)
}

export async function tentarDeNovo() {
  if (atual.parada) await enableNetwork(db)
  mudar({ falhando: false, parada: false, rodada: atual.rodada + 1 })
}

if (temFirebase) {
  window.addEventListener('online', () => void tentarDeNovo())
}
