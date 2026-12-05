// Apaga do banco o que é de uma pessoa, antes de excluir a conta.
import { collection, collectionGroup, deleteDoc, getDocsFromServer, query, where, writeBatch, type Firestore } from 'firebase/firestore'
import { ehOUnicoDono } from '../jogo/grupo.ts'
import { apagarGrupo, refConvite, tirarMembro, type Grupo } from './grupos.ts'

/**
 * Grupos em que a pessoa é a única dona somem inteiros. Dos outros ela só sai:
 * os jogos ficam, mas o nome de membro vai embora.
 */
export async function apagarDadosDaConta(db: Firestore, uid: string): Promise<void> {
  const pedidos = await getDocsFromServer(query(collectionGroup(db, 'pedidos'), where('uid', '==', uid)))
  await Promise.all(pedidos.docs.map((d) => deleteDoc(d.ref)))

  const grupos = await getDocsFromServer(query(collection(db, 'grupos'), where('membrosIds', 'array-contains', uid)))
  for (const foto of grupos.docs) {
    const grupo = { ...foto.data(), id: foto.id } as Grupo
    if (ehOUnicoDono(grupo.donos, uid)) {
      await apagarGrupo(db, grupo)
      continue
    }
    // Um link criado por quem já não é dono também leva o nome da pessoa.
    if (grupo.convite?.criadoPor === uid && !grupo.donos.includes(uid)) {
      const lote = writeBatch(db)
      lote.delete(refConvite(db, grupo.convite.codigo))
      await lote.commit()
    }
    await tirarMembro(db, grupo, uid)
  }
}
