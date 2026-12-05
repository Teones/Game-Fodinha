import { GoogleAuthProvider, onAuthStateChanged, signInWithPopup, signOut, type User } from 'firebase/auth'
import { useSyncExternalStore } from 'react'
import { auth, temFirebase } from './firebase.ts'
import type { Conta } from './grupos.ts'
import { gravar } from './local.ts'

// `undefined` enquanto o Firebase ainda não disse se há alguém logado.
let atual: Conta | null | undefined = temFirebase ? undefined : null
const ouvintes = new Set<() => void>()

export function contaDe(usuario: User): Conta {
  const email = usuario.email ?? ''
  return { uid: usuario.uid, email, nome: (usuario.displayName || email.split('@')[0]).slice(0, 100) }
}

if (temFirebase) {
  onAuthStateChanged(auth, (usuario) => {
    atual = usuario ? contaDe(usuario) : null
    ouvintes.forEach((avisar) => avisar())
  })
}

export const contaAtual = () => atual

export function aoMudarConta(avisar: () => void) {
  ouvintes.add(avisar)
  return () => {
    ouvintes.delete(avisar)
  }
}

export const useConta = () => useSyncExternalStore(aoMudarConta, contaAtual)

/** Devolve a conta, ou uma mensagem para mostrar quando não deu certo. */
export async function entrarComGoogle(): Promise<{ conta?: Conta; erro?: string }> {
  if (!temFirebase) return { erro: 'Este app foi montado sem a configuração de contas.' }
  try {
    const provedor = new GoogleAuthProvider()
    provedor.setCustomParameters({ prompt: 'select_account' })
    const { user } = await signInWithPopup(auth, provedor)
    gravar('semConta', null)
    return { conta: contaDe(user) }
  } catch (e) {
    const codigo = (e as { code?: string }).code
    if (codigo === 'auth/popup-closed-by-user' || codigo === 'auth/cancelled-popup-request') return {}
    if (codigo === 'auth/popup-blocked') return { erro: 'O navegador bloqueou a janela do Google. Libere e toque de novo.' }
    if (codigo === 'auth/network-request-failed') return { erro: 'Sem internet pra entrar agora.' }
    if (codigo === 'auth/unauthorized-domain') return { erro: 'Este endereço ainda não foi autorizado no login. Avise o responsável pelo app.' }
    return { erro: `Não deu pra entrar (${codigo ?? 'erro desconhecido'}).` }
  }
}

export async function sair(): Promise<void> {
  await signOut(auth)
  gravar('grupo', null)
  gravar('semConta', null)
}
