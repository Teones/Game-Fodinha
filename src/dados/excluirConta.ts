import { deleteUser, GoogleAuthProvider, reauthenticateWithPopup } from 'firebase/auth'
import { clearIndexedDbPersistence, terminate } from 'firebase/firestore'
import { apagarDadosDaConta } from './apagarDados.ts'
import { tirarDaFilaTudoDe } from './fila.ts'
import { auth, db } from './firebase.ts'
import { descartarJogo, lerJogoSalvo } from './jogoAtual.ts'
import { gravar } from './local.ts'

const LOGIN_RECENTE = 4 * 60 * 1000

/** Exclui a conta e os dados. Devolve uma mensagem quando não dá certo. */
export async function excluirConta(): Promise<string> {
  const usuario = auth.currentUser
  if (!usuario) return 'Entre na conta de novo.'
  if (!navigator.onLine) return 'Precisa de internet pra excluir a conta.'
  try {
    // O Firebase só exclui quem entrou há pouco: pede o login de novo antes de apagar qualquer coisa.
    const entrouHa = Date.now() - Date.parse(usuario.metadata.lastSignInTime ?? '')
    if (!(entrouHa < LOGIN_RECENTE)) await reauthenticateWithPopup(usuario, new GoogleAuthProvider())

    await apagarDadosDaConta(db, usuario.uid)

    tirarDaFilaTudoDe(usuario.uid)
    if (lerJogoSalvo()?.destino.tipo === 'grupo') descartarJogo()
    gravar('fim', null)
    gravar('grupo', null)
    await deleteUser(usuario)
    // Limpa a cópia do banco guardada no celular.
    await terminate(db)
    await clearIndexedDbPersistence(db).catch(() => {})
    location.assign('/')
    return ''
  } catch (e) {
    console.error(e)
    const codigo = (e as { code?: string }).code
    if (codigo === 'auth/popup-closed-by-user') return 'Pra excluir, confirme o login na janela do Google.'
    if (codigo === 'auth/user-mismatch') return 'Entre com a mesma conta do Google que você está usando.'
    return 'Não deu pra excluir tudo. Confira a internet e tente de novo.'
  }
}
