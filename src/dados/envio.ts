// Manda a fila para o banco sozinho: ao abrir o app, ao voltar a internet e ao entrar na conta.
import { waitForPendingWrites } from 'firebase/firestore'
import { aoMudarConta, contaAtual } from './auth.ts'
import { conexaoAtual } from './conexao.ts'
import { lerFila, marcarNaFila, PEDIR_ENVIO, tirarDaFila } from './fila.ts'
import { db, temFirebase } from './firebase.ts'
import { perdeuAcesso, registrarJogo } from './jogos.ts'

const PRAZO = 20_000
const INTERVALO = 30_000

function comPrazo<T>(promessa: Promise<T>): Promise<T> {
  return Promise.race([promessa, new Promise<never>((_, falhar) => setTimeout(() => falhar(new Error('demorou demais')), PRAZO))])
}

let enviando = false

export async function enviarFila(): Promise<void> {
  const conta = contaAtual()
  if (enviando || !conta || !navigator.onLine || conexaoAtual().parada) return
  enviando = true
  try {
    for (const pendente of lerFila()) {
      if (pendente.uid !== conta.uid || pendente.situacao !== 'esperando') continue
      try {
        // Jogadores criados sem internet precisam chegar antes do jogo.
        await comPrazo(waitForPendingWrites(db))
        await comPrazo(registrarJogo(db, pendente))
        tirarDaFila(pendente.resultado.id)
      } catch (e) {
        console.warn('Resultado ainda não enviado', e)
        if ((e as { code?: string }).code === 'permission-denied' && (await perdeuAcesso(db, pendente.grupoId, conta.uid))) {
          marcarNaFila(pendente.resultado.id, 'semAcesso')
        }
      }
    }
  } finally {
    enviando = false
  }
}

export function ligarEnvioAutomatico(): void {
  if (!temFirebase) return
  const tentar = () => void enviarFila()
  window.addEventListener('online', tentar)
  window.addEventListener(PEDIR_ENVIO, tentar)
  aoMudarConta(tentar)
  window.setInterval(tentar, INTERVALO)
}
