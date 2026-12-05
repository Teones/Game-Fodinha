// Tudo o que fica só no celular, guardado no localStorage.
import { useCallback, useSyncExternalStore } from 'react'

const PREFIXO = 'fodinha:'
const ouvintes = new Set<() => void>()
const cache = new Map<string, { texto: string | null; valor: unknown }>()

export function ler<T>(chave: string, padrao: T): T {
  const texto = localStorage.getItem(PREFIXO + chave)
  const guardado = cache.get(chave)
  // O React precisa receber o mesmo objeto enquanto o texto não muda.
  if (guardado && guardado.texto === texto) return guardado.valor as T
  let valor = padrao
  if (texto !== null) {
    try {
      valor = JSON.parse(texto) as T
    } catch {
      valor = padrao
    }
  }
  cache.set(chave, { texto, valor })
  return valor
}

/** Gravar `null` apaga a chave. */
export function gravar(chave: string, valor: unknown): void {
  if (valor === null) localStorage.removeItem(PREFIXO + chave)
  else localStorage.setItem(PREFIXO + chave, JSON.stringify(valor))
  ouvintes.forEach((avisar) => avisar())
}

function assinar(avisar: () => void) {
  ouvintes.add(avisar)
  window.addEventListener('storage', avisar) // mudanças feitas em outra aba
  return () => {
    ouvintes.delete(avisar)
    window.removeEventListener('storage', avisar)
  }
}

export function useLocal<T>(chave: string, padrao: T): T {
  return useSyncExternalStore(
    assinar,
    useCallback(() => ler(chave, padrao), [chave, padrao]),
  )
}
