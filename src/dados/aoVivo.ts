// Leituras do Firestore que se atualizam sozinhas (e funcionam sem internet, pelo cache).
import { collection, onSnapshot, query, where, type DocumentData, type DocumentReference, type Query } from 'firebase/firestore'
import { useEffect, useState } from 'react'
import type { JogadorDoGrupo } from '../jogo/grupo.ts'
import { useConta } from './auth.ts'
import { conexaoFalhou, conexaoRespondeu, pararConexao, useConexao } from './conexao.ts'
import { escutar } from './escuta.ts'
import { db } from './firebase.ts'
import { refGrupo, refJogadores, refJogos, refPedido, refPedidos, type Grupo, type Pedido } from './grupos.ts'
import { lerJogo, type JogoDoGrupo } from './jogos.ts'
import { gravar, useLocal } from './local.ts'

export interface AoVivo<T> {
  dados?: T // `undefined` enquanto carrega
  erro?: string // código do erro do Firestore
  doCache?: boolean
}

function useAssinatura<T>(chave: string | null, assinar: (entregar: (a: AoVivo<T>) => void) => () => void, insistir = true): AoVivo<T> {
  const [estado, setEstado] = useState<{ chave: string | null; rodada: number; valor: AoVivo<T> }>({ chave: null, rodada: 0, valor: {} })
  const { rodada } = useConexao()
  useEffect(() => {
    if (chave === null) return
    return escutar<AoVivo<T>>({
      assinar,
      // Uma falha não apaga o que já estava na tela.
      entregar: (valor) =>
        setEstado((antes) => ({ chave, rodada, valor: valor.erro && antes.chave === chave ? { ...antes.valor, ...valor } : valor })),
      insistirNaRecusa: insistir,
      comInternet: () => navigator.onLine,
      aoResponder: conexaoRespondeu,
      aoFalhar: conexaoFalhou,
      aoDesistir: pararConexao,
    })
    // `assinar` muda a cada desenho; quem manda é a chave.
    // oxlint-disable-next-line react-hooks/exhaustive-deps
  }, [chave, rodada])
  // Enquanto a chave nova não respondeu, não mostra o resultado da antiga.
  if (estado.chave !== chave) return {}
  // Depois de "Tentar de novo", o erro da rodada anterior deixa de valer.
  return estado.rodada === rodada ? estado.valor : { ...estado.valor, erro: undefined }
}

function useLista<T>(chave: string | null, consulta: () => Query, converter: (id: string, d: DocumentData) => T) {
  return useAssinatura<T[]>(chave, (entregar) =>
    onSnapshot(
      consulta(),
      { includeMetadataChanges: true },
      (foto) => {
        // Cache vazio sem confirmação do servidor ainda é "carregando".
        if (foto.empty && foto.metadata.fromCache && navigator.onLine) return
        entregar({ dados: foto.docs.map((d) => converter(d.id, d.data({ serverTimestamps: 'estimate' }))), doCache: foto.metadata.fromCache })
      },
      (e) => entregar({ erro: e.code }),
    ),
  )
}

export function useDocumento<T>(chave: string | null, ref: () => DocumentReference, insistir = true) {
  return useAssinatura<T | null>(chave, (entregar) =>
    onSnapshot(
      ref(),
      { includeMetadataChanges: true },
      (foto) => {
        if (!foto.exists() && foto.metadata.fromCache && navigator.onLine) return
        entregar({ dados: foto.exists() ? (foto.data({ serverTimestamps: 'estimate' }) as T) : null, doCache: foto.metadata.fromCache })
      },
      (e) => entregar({ erro: e.code }),
    ),
    insistir,
  )
}

export function useMeusGrupos() {
  const conta = useConta()
  const grupos = useLista<Grupo>(
    conta ? `grupos/${conta.uid}` : null,
    () => query(collection(db, 'grupos'), where('membrosIds', 'array-contains', conta!.uid)),
    (id, d) => ({ ...(d as Omit<Grupo, 'id'>), id }),
  )
  return { ...grupos, dados: grupos.dados && [...grupos.dados].sort((a, b) => a.nome.localeCompare(b.nome, 'pt-BR')) }
}

const NENHUM = null as string | null

/** O grupo escolhido no início. Sem escolha, o primeiro da lista. */
export function useGrupoEscolhido() {
  const grupos = useMeusGrupos()
  const escolhido = useLocal('grupo', NENHUM)
  const grupo = grupos.dados?.find((g) => g.id === escolhido) ?? grupos.dados?.[0]
  return { grupos: grupos.dados, grupo, erro: grupos.erro }
}

export const escolherGrupo = (id: string) => gravar('grupo', id)

export const useGrupo = (g: string | null) => useDocumento<Omit<Grupo, 'id'>>(g && `grupo/${g}`, () => refGrupo(db, g!))

export const useJogadores = (g: string | null) =>
  useLista<JogadorDoGrupo>(g && `jogadores/${g}`, () => refJogadores(db, g!), (id, d) => ({ ...(d as Omit<JogadorDoGrupo, 'id'>), id }))

export const useJogos = (g: string | null) => useLista<JogoDoGrupo>(g && `jogos/${g}`, () => refJogos(db, g!), lerJogo)

export const usePedidos = (g: string | null) => useLista<Pedido>(g && `pedidos/${g}`, () => refPedidos(db, g!), (_id, d) => d as Pedido)

export const useMeuPedido = (g: string | null, uid?: string) =>
  useDocumento<Pedido>(g && uid ? `pedido/${g}/${uid}` : null, () => refPedido(db, g!, uid!))

