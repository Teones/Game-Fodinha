// Preparação comum dos testes das regras, no emulador do Firestore.
import { readFileSync } from 'node:fs'
import { initializeTestEnvironment, type RulesTestEnvironment } from '@firebase/rules-unit-testing'
import { getDoc, type Firestore } from 'firebase/firestore'
import { aprovarPedido, criarGrupo, pedirEntrada, refGrupo, type Conta, type Grupo } from '../src/dados/grupos.ts'

export const conta = (uid: string): Conta => ({ uid, nome: `Pessoa ${uid}`, email: `${uid}@exemplo.com` })
export const DONA = conta('dona')
export const CONDUTOR = conta('condutor')
export const LEITORA = conta('leitora')
export const ESTRANHA = conta('estranha')

export function prepararAmbiente(): Promise<RulesTestEnvironment> {
  return initializeTestEnvironment({ projectId: 'demo-fodinha', firestore: { rules: readFileSync('firestore.rules', 'utf8') } })
}

export function banco(ambiente: RulesTestEnvironment, quem?: Conta): Firestore {
  const contexto = quem ? ambiente.authenticatedContext(quem.uid, { email: quem.email }) : ambiente.unauthenticatedContext()
  return contexto.firestore() as unknown as Firestore
}

export async function lerGrupo(db: Firestore, id: string): Promise<Grupo> {
  const foto = await getDoc(refGrupo(db, id))
  return { id, ...foto.data() } as Grupo
}

/** Um grupo com dona, condutor e uma pessoa que só vê, montado pelo caminho normal do app. */
export async function montarGrupo(ambiente: RulesTestEnvironment) {
  const db = banco(ambiente, DONA)
  const novo = criarGrupo(db, DONA, 'Mesa da sexta', ['Ana', 'Bruno', 'Carla', 'Davi'])
  await novo.gravado
  for (const [quem, papel] of [[CONDUTOR, 'condutor'], [LEITORA, 'ver']] as const) {
    await pedirEntrada(banco(ambiente, quem), novo.id, novo.codigo, quem)
    await aprovarPedido(db, novo.id, { ...quem, codigo: novo.codigo }, papel)
  }
  return { id: novo.id, codigo: novo.codigo }
}

