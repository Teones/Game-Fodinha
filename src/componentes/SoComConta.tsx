import type { ReactNode } from 'react'
import { Navigate } from 'react-router-dom'
import { useConta } from '../dados/auth.ts'
import type { Conta } from '../dados/grupos.ts'
import { Carregando } from './Carregando.tsx'

/** Telas que precisam de login. */
export function SoComConta({ children }: { children: (conta: Conta) => ReactNode }) {
  const conta = useConta()
  if (conta === undefined) return <Carregando />
  if (!conta) return <Navigate to="/entrar" replace />
  return <>{children(conta)}</>
}
