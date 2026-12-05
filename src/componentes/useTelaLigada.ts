import { useEffect } from 'react'

/** Pede para o celular não apagar a tela durante o jogo. Onde não houver suporte, não faz nada. */
export function useTelaLigada() {
  useEffect(() => {
    let trava: WakeLockSentinel | undefined
    let saiu = false
    async function pedir() {
      if (document.visibilityState !== 'visible') return
      try {
        const nova = await navigator.wakeLock?.request('screen')
        if (saiu) await nova?.release()
        else trava = nova
      } catch {
        // bateria fraca ou navegador sem permissão: segue sem a trava
      }
    }
    void pedir()
    document.addEventListener('visibilitychange', pedir)
    return () => {
      saiu = true
      document.removeEventListener('visibilitychange', pedir)
      void trava?.release()
    }
  }, [])
}
