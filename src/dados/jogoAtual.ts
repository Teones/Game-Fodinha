// O jogo em andamento fica só no celular de quem conduz.
import { atualizarDividas, type DividasAvulsas } from '../jogo/avulso.ts'
import { montarResultado, temEmpate, type Desempate, type Resultado } from '../jogo/fim.ts'
import { novaPartida, type Andamento, type Participante } from '../jogo/regras.ts'
import { enfileirar } from './fila.ts'
import { gravar, ler, useLocal } from './local.ts'

export type Destino =
  | { tipo: 'avulso' }
  | { tipo: 'grupo'; grupoId: string; grupoNome: string; minJogadores: number; uid: string }

export interface JogoSalvo {
  id: string
  inicio: string // ISO
  destino: Destino
  andamento: Andamento
  encerrando: boolean // pediu para encerrar e falta decidir o empate
}

/** O último jogo encerrado, para a tela de fim. */
export interface JogoEncerrado {
  resultado: Resultado
  destino: Destino
}

const SEM_JOGO = null as JogoSalvo | null
const SEM_FIM = null as JogoEncerrado | null
export const SEM_DIVIDAS: DividasAvulsas = {}
export const SEM_HISTORICO: Resultado[] = []

export const useJogoSalvo = () => useLocal('jogo', SEM_JOGO)
export const useUltimoFim = () => useLocal('fim', SEM_FIM)
export const useDividasAvulsas = () => useLocal('dividas', SEM_DIVIDAS)
export const useHistoricoAvulso = () => useLocal('historico', SEM_HISTORICO)

export const lerDividasAvulsas = () => ler('dividas', SEM_DIVIDAS)
export const lerJogoSalvo = () => ler('jogo', SEM_JOGO)

export function comecarJogo(participantes: Participante[], primeiro: number, destino: Destino): void {
  const jogo: JogoSalvo = {
    id: crypto.randomUUID(),
    inicio: new Date().toISOString(),
    destino,
    andamento: { partida: novaPartida(participantes, primeiro), anteriores: [] },
    encerrando: false,
  }
  gravar('jogo', jogo)
}

export function salvarAndamento(andamento: Andamento): void {
  const jogo = lerJogoSalvo()
  if (jogo) gravar('jogo', { ...jogo, andamento })
}

export function descartarJogo(): void {
  gravar('jogo', null)
}

export function continuarJogando(): void {
  const jogo = lerJogoSalvo()
  if (jogo) gravar('jogo', { ...jogo, encerrando: false })
}

/** Pede o fim do jogo: com empate no topo, espera a mesa decidir. */
export function pedirFim(): void {
  const jogo = lerJogoSalvo()
  if (!jogo) return
  if (temEmpate(jogo.andamento.partida)) gravar('jogo', { ...jogo, encerrando: true })
  else encerrar()
}

export function encerrar(desempate?: Desempate): void {
  const jogo = lerJogoSalvo()
  if (!jogo) return
  const resultado = montarResultado(jogo.andamento.partida, jogo.id, jogo.inicio, desempate)
  if (jogo.destino.tipo === 'avulso') {
    gravar('dividas', atualizarDividas(lerDividasAvulsas(), resultado))
    gravar('historico', [...ler('historico', SEM_HISTORICO), resultado])
  } else {
    const { grupoId, grupoNome, minJogadores, uid } = jogo.destino
    enfileirar({ grupoId, grupoNome, minJogadores, uid, resultado, situacao: 'esperando' })
  }
  gravar('fim', { resultado, destino: jogo.destino })
  gravar('jogo', null)
}

export function apagarDoHistorico(id: string): void {
  gravar('historico', ler('historico', SEM_HISTORICO).filter((r) => r.id !== id))
}
