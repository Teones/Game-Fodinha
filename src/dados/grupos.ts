// Tudo o que se grava num grupo. Cada função recebe o banco, para ser testada no emulador.
import {
  arrayRemove, arrayUnion, collection, deleteDoc, deleteField, doc, getDocs, increment, serverTimestamp,
  setDoc, Timestamp, updateDoc, writeBatch, type Firestore,
} from 'firebase/firestore'
import { comInicialMaiuscula } from '../jogo/apelidos.ts'
import { apelidosJuntos, type JogadorDoGrupo, type Papel } from '../jogo/grupo.ts'

export interface Perfil {
  nome: string
  email: string
}

export interface Conta extends Perfil {
  uid: string
}

export interface ConviteDoGrupo {
  codigo: string
  expira: Timestamp
  criadoPor: string
}

export interface Grupo {
  id: string
  nome: string
  donos: string[]
  membros: Record<string, Papel>
  membrosIds: string[] // as mesmas chaves de `membros`, para o banco conseguir buscar
  perfis: Record<string, Perfil>
  minJogadores: number
  convite: ConviteDoGrupo | null
}

/** O link do grupo, se ainda estiver dentro do prazo. */
export function conviteValendo<T extends { expira: Timestamp }>(convite: T | null | undefined): T | null {
  return convite && convite.expira.toMillis() > Date.now() ? convite : null
}

export interface Convite {
  grupoId: string
  nomeDoGrupo: string
  quemConvidou: string
  criadoPor: string
  expira: Timestamp
}

export interface Pedido {
  uid: string
  nome: string
  email: string
  codigo: string
}

export const MINIMO_PADRAO = 4
export const DIAS_DO_CONVITE = 7
export const TAMANHO_DO_NOME_DO_GRUPO = 30

export const refGrupo = (db: Firestore, g: string) => doc(db, 'grupos', g)
export const refJogadores = (db: Firestore, g: string) => collection(db, 'grupos', g, 'jogadores')
export const refJogador = (db: Firestore, g: string, j: string) => doc(db, 'grupos', g, 'jogadores', j)
export const refJogos = (db: Firestore, g: string) => collection(db, 'grupos', g, 'jogos')
export const refJogo = (db: Firestore, g: string, id: string) => doc(db, 'grupos', g, 'jogos', id)
export const refPedidos = (db: Firestore, g: string) => collection(db, 'grupos', g, 'pedidos')
export const refPedido = (db: Firestore, g: string, uid: string) => doc(db, 'grupos', g, 'pedidos', uid)
export const refConvite = (db: Firestore, codigo: string) => doc(db, 'convites', codigo)

const LETRAS = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789' // sem 0, O, 1, I e L

export function novoCodigo(): string {
  return Array.from(crypto.getRandomValues(new Uint8Array(12)), (n) => LETRAS[n % LETRAS.length]).join('')
}

function novoConvite(uid: string): ConviteDoGrupo {
  const expira = Timestamp.fromMillis(Date.now() + DIAS_DO_CONVITE * 24 * 60 * 60 * 1000)
  return { codigo: novoCodigo(), expira, criadoPor: uid }
}

function documentoDoConvite(grupoId: string, nomeDoGrupo: string, quem: Conta, convite: ConviteDoGrupo): Convite {
  return { grupoId, nomeDoGrupo, quemConvidou: quem.nome, criadoPor: quem.uid, expira: convite.expira }
}

/** Cria o grupo, o primeiro link de convite e os jogadores já informados. */
export function criarGrupo(db: Firestore, quem: Conta, nome: string, jogadores: string[]) {
  const ref = doc(collection(db, 'grupos'))
  const convite = novoConvite(quem.uid)
  const lote = writeBatch(db)
  lote.set(ref, {
    nome: nome.trim(),
    donos: [quem.uid],
    membros: { [quem.uid]: 'dono' },
    membrosIds: [quem.uid],
    perfis: { [quem.uid]: { nome: quem.nome, email: quem.email } },
    minJogadores: MINIMO_PADRAO,
    convite,
  })
  lote.set(refConvite(db, convite.codigo), documentoDoConvite(ref.id, nome.trim(), quem, convite))
  for (const jogador of jogadores) {
    lote.set(doc(refJogadores(db, ref.id)), { nome: comInicialMaiuscula(jogador), apelidos: [], divida: 0 })
  }
  return { id: ref.id, codigo: convite.codigo, gravado: lote.commit() }
}

/** Gera outro link: o anterior para de funcionar. */
export function gerarConvite(db: Firestore, grupo: Grupo, quem: Conta): Promise<void> {
  const convite = novoConvite(quem.uid)
  const lote = writeBatch(db)
  if (grupo.convite) lote.delete(refConvite(db, grupo.convite.codigo))
  lote.update(refGrupo(db, grupo.id), { convite })
  lote.set(refConvite(db, convite.codigo), documentoDoConvite(grupo.id, grupo.nome, quem, convite))
  return lote.commit()
}

export function renomearGrupo(db: Firestore, grupo: Grupo, nome: string): Promise<void> {
  const lote = writeBatch(db)
  lote.update(refGrupo(db, grupo.id), { nome: nome.trim() })
  const valendo = conviteValendo(grupo.convite)
  if (valendo) {
    lote.update(refConvite(db, valendo.codigo), { nomeDoGrupo: nome.trim() })
  }
  return lote.commit()
}

export function mudarMinimo(db: Firestore, g: string, minJogadores: number): Promise<void> {
  return updateDoc(refGrupo(db, g), { minJogadores })
}

export function pedirEntrada(db: Firestore, grupoId: string, codigo: string, quem: Conta): Promise<void> {
  return setDoc(refPedido(db, grupoId, quem.uid), {
    uid: quem.uid,
    nome: quem.nome,
    email: quem.email,
    codigo,
    criadoEm: serverTimestamp(),
  })
}

export function apagarPedido(db: Firestore, g: string, uid: string): Promise<void> {
  return deleteDoc(refPedido(db, g, uid))
}

function mudancaDeMembro(uid: string, papel: Papel) {
  return {
    [`membros.${uid}`]: papel,
    membrosIds: arrayUnion(uid),
    donos: papel === 'dono' ? arrayUnion(uid) : arrayRemove(uid),
  }
}

export function aprovarPedido(db: Firestore, g: string, pedido: Pedido, papel: Papel): Promise<void> {
  const lote = writeBatch(db)
  lote.update(refGrupo(db, g), { ...mudancaDeMembro(pedido.uid, papel), [`perfis.${pedido.uid}`]: { nome: pedido.nome, email: pedido.email } })
  lote.delete(refPedido(db, g, pedido.uid))
  return lote.commit()
}

export function mudarPapel(db: Firestore, g: string, uid: string, papel: Papel): Promise<void> {
  return updateDoc(refGrupo(db, g), mudancaDeMembro(uid, papel))
}

/** Serve para o dono tirar alguém e para a própria pessoa sair. */
export function tirarMembro(db: Firestore, grupo: Grupo, uid: string): Promise<void> {
  const lote = writeBatch(db)
  const mudanca: Record<string, unknown> = {
    [`membros.${uid}`]: deleteField(),
    [`perfis.${uid}`]: deleteField(),
    membrosIds: arrayRemove(uid),
    donos: arrayRemove(uid),
  }
  // O link leva o nome de quem convidou: se essa pessoa sai, o link sai junto.
  if (grupo.donos.includes(uid) && grupo.convite?.criadoPor === uid) {
    mudanca.convite = null
    lote.delete(refConvite(db, grupo.convite.codigo))
  }
  lote.update(refGrupo(db, grupo.id), mudanca)
  return lote.commit()
}

/** Apaga o grupo com tudo dentro. O documento do grupo vai por último, porque as regras dependem dele. */
export async function apagarGrupo(db: Firestore, grupo: Grupo): Promise<void> {
  const listas = await Promise.all([refJogadores(db, grupo.id), refJogos(db, grupo.id), refPedidos(db, grupo.id)].map((c) => getDocs(c)))
  const refs = listas.flatMap((l) => l.docs.map((d) => d.ref))
  const TAMANHO_DO_LOTE = 400
  for (let i = 0; i < refs.length; i += TAMANHO_DO_LOTE) {
    const lote = writeBatch(db)
    refs.slice(i, i + TAMANHO_DO_LOTE).forEach((ref) => lote.delete(ref))
    await lote.commit()
  }
  const fim = writeBatch(db)
  if (grupo.convite) fim.delete(refConvite(db, grupo.convite.codigo))
  fim.delete(refGrupo(db, grupo.id))
  await fim.commit()
}

export function criarJogador(db: Firestore, g: string, nome: string) {
  const ref = doc(refJogadores(db, g))
  return { id: ref.id, gravado: setDoc(ref, { nome: comInicialMaiuscula(nome), apelidos: [], divida: 0 }) }
}

export function renomearJogador(db: Firestore, g: string, id: string, nome: string): Promise<void> {
  return updateDoc(refJogador(db, g, id), { nome: nome.trim() })
}

export function darApelido(db: Firestore, g: string, id: string, apelido: string): Promise<void> {
  return updateDoc(refJogador(db, g, id), { apelidos: arrayUnion(apelido.trim()) })
}

export function tirarApelido(db: Firestore, g: string, id: string, apelido: string): Promise<void> {
  return updateDoc(refJogador(db, g, id), { apelidos: arrayRemove(apelido) })
}

export function perdoarDividas(db: Firestore, g: string, ids: string[]): Promise<void> {
  const lote = writeBatch(db)
  ids.forEach((id) => lote.update(refJogador(db, g, id), { divida: 0 }))
  return lote.commit()
}

/** Junta duplicados marcando `mescladoEm`, sem reescrever os jogos. */
export function juntarJogadores(db: Firestore, g: string, principal: JogadorDoGrupo, outro: JogadorDoGrupo): Promise<void> {
  const lote = writeBatch(db)
  lote.update(refJogador(db, g, principal.id), { apelidos: apelidosJuntos(principal, outro), divida: increment(outro.divida) })
  lote.update(refJogador(db, g, outro.id), { mescladoEm: principal.id, divida: 0 })
  return lote.commit()
}

export function removerJogador(db: Firestore, g: string, id: string): Promise<void> {
  return deleteDoc(refJogador(db, g, id))
}
