import type { ReactNode } from 'react'

type Tom = 'ok' | 'atencao' | 'neutro' | 'problema'

export function Situacao({ tom, titulo, children }: { tom: Tom; titulo: string; children: ReactNode }) {
  return (
    <div className={`situacao ${tom}`} role="status">
      <b>{titulo}</b>
      {children}
    </div>
  )
}
