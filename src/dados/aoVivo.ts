// Leituras do Firestore que se atualizam sozinhas (e funcionam sem internet, pelo cache).
import { collection, onSnapshot, query, where, type DocumentData, type DocumentReference, type Query } from 'firebase/firestore'
import { useEffect, useState } from 'react'
import type { JogadorDoGrupo } from '../jogo/grupo.ts'
import { useConta } from './auth.ts'
import { db } from './firebase.ts'
import { refGrupo, refJogadores, refJogos, refPedido, refPedidos, type Grupo, type Pedido } from './grupos.ts'
import { lerJogo, type JogoDoGrupo } from './jogos.ts'
import { gravar, useLocal } from './local.ts'

export interface AoVivo<T> {
  dados?: T // `undefined` enquanto carrega
  erro?: string // código do erro do Firestore
  doCache?: boolean
}

// Logo depois de criar um grupo ou ser aprovado, a leitura pode chegar ao servidor antes da gravação
// e ser recusada. O Firestore desiste na primeira recusa, então tentamos de novo.
const ESPERAS = [500, 1000, 2000, 4000, 8000]

function useAssinatura<T>(chave: string | null, assinar: (entregar: (a: AoVivo<T>) => void) => () => void, insistir = true): AoVivo<T> {
  const [estado, setEstado] = useState<{ chave: string | null; valor: AoVivo<T> }>({ chave: null, valor: {} })
  useEffect(() => {
    if (chave === null) return
    let parar = () => {}
    let relogio = 0
    let recusas = 0
    function ligar() {
      parar = assinar((valor) => {
        if (valor.erro && insistir && recusas < ESPERAS.length) {
          relogio = window.setTimeout(ligar, ESPERAS[recusas++])
          return
        }
        if (!valor.erro) recusas = 0
        setEstado({ chave, valor })
      })
    }
    ligar()
    return () => {
      clearTimeout(relogio)
      parar()
    }
    // `assinar` muda a cada desenho; quem manda é a chave.
    // oxlint-disable-next-line react-hooks/exhaustive-deps
  }, [chave])
  // Enquanto a chave nova não respondeu, não mostra o resultado da antiga.
  return estado.chave === chave ? estado.valor : {}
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
  return { grupos: grupos.dados, grupo }
}

export const escolherGrupo = (id: string) => gravar('grupo', id)

export const useGrupo = (g: string | null) => useDocumento<Omit<Grupo, 'id'>>(g && `grupo/${g}`, () => refGrupo(db, g!))

export const useJogadores = (g: string | null) =>
  useLista<JogadorDoGrupo>(g && `jogadores/${g}`, () => refJogadores(db, g!), (id, d) => ({ ...(d as Omit<JogadorDoGrupo, 'id'>), id }))

export const useJogos = (g: string | null) => useLista<JogoDoGrupo>(g && `jogos/${g}`, () => refJogos(db, g!), lerJogo)

export const usePedidos = (g: string | null) => useLista<Pedido>(g && `pedidos/${g}`, () => refPedidos(db, g!), (_id, d) => d as Pedido)

export const useMeuPedido = (g: string | null, uid?: string) =>
  useDocumento<Pedido>(g && uid ? `pedido/${g}/${uid}` : null, () => refPedido(db, g!, uid!))

