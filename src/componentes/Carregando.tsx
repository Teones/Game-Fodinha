import { LogoDeitada } from './Logo.tsx'

export function Carregando() {
  return (
    <main className="tela">
      <div className="rolagem carregando" role="status">
        <LogoDeitada />
        <span className="fraco">Carregando…</span>
      </div>
    </main>
  )
}
