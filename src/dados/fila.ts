// Resultados de jogos em grupo que ainda não chegaram ao banco. Ficam no celular até chegar.
import type { Resultado } from '../jogo/fim.ts'
import { gravar, ler, useLocal } from './local.ts'

export interface Pendente {
  grupoId: string
  grupoNome: string
  minJogadores: number
  uid: string // quem conduziu
  resultado: Resultado
  situacao: 'esperando' | 'semAcesso'
}

export const PEDIR_ENVIO = 'fodinha:enviar'
export const SEM_FILA: Pendente[] = []

export const lerFila = () => ler('fila', SEM_FILA)
export const useFila = () => useLocal('fila', SEM_FILA)

function gravarFila(fila: Pendente[]) {
  gravar('fila', fila.length ? fila : null)
}

export function enfileirar(pendente: Pendente): void {
  gravarFila([...lerFila(), pendente])
  window.dispatchEvent(new Event(PEDIR_ENVIO))
}

export function tirarDaFila(id: string): void {
  gravarFila(lerFila().filter((p) => p.resultado.id !== id))
}

export function marcarNaFila(id: string, situacao: Pendente['situacao']): void {
  gravarFila(lerFila().map((p) => (p.resultado.id === id ? { ...p, situacao } : p)))
  if (situacao === 'esperando') window.dispatchEvent(new Event(PEDIR_ENVIO))
}

export function tirarDaFilaTudoDe(uid: string): void {
  gravarFila(lerFila().filter((p) => p.uid !== uid))
}
