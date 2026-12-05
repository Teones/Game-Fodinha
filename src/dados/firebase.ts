// Ligação com o Firebase. Sem as variáveis no .env.local, o app funciona só no modo avulso.
import { initializeApp } from 'firebase/app'
import { connectAuthEmulator, getAuth, GoogleAuthProvider, signInWithCredential, type Auth } from 'firebase/auth'
import {
  connectFirestoreEmulator, initializeFirestore, persistentLocalCache, persistentMultipleTabManager, type Firestore,
} from 'firebase/firestore'

const noEmulador = import.meta.env.MODE === 'emulador'

const configuracao = noEmulador
  ? { apiKey: 'demo', authDomain: 'demo-fodinha.firebaseapp.com', projectId: 'demo-fodinha', appId: 'demo' }
  : {
      apiKey: import.meta.env.VITE_FIREBASE_API_KEY,
      authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN,
      projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID,
      storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET,
      messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID,
      appId: import.meta.env.VITE_FIREBASE_APP_ID,
    }

export const temFirebase = Boolean(configuracao.apiKey && configuracao.projectId)

const app = temFirebase ? initializeApp(configuracao) : undefined

// Só use depois de conferir `temFirebase`.
export const auth = (app ? getAuth(app) : undefined) as Auth
export const db = (
  app ? initializeFirestore(app, { localCache: persistentLocalCache({ tabManager: persistentMultipleTabManager() }) }) : undefined
) as Firestore

if (noEmulador) {
  connectAuthEmulator(auth, 'http://127.0.0.1:9099', { disableWarnings: true })
  connectFirestoreEmulator(db, '127.0.0.1', 8088)
  // Atalho para entrar sem a janela do Google nos testes locais. Não existe no app publicado.
  Object.assign(window, {
    entrarDeTeste: (email: string, nome: string) =>
      signInWithCredential(auth, GoogleAuthProvider.credential(JSON.stringify({ sub: email, email, email_verified: true, name: nome }))),
  })
}
