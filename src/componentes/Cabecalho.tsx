import type { ReactNode } from 'react'
import { Link } from 'react-router-dom'
import { Icone } from './Icone.tsx'
import { LogoDeitada } from './Logo.tsx'

interface Props {
  voltarPara?: string
  aoVoltar?: () => void
  rotuloVoltar?: string
  direita?: ReactNode
}

function Voltar({ voltarPara, aoVoltar, rotuloVoltar = 'Voltar ao início' }: Props) {
  if (aoVoltar) {
    return (
      <button className="botao-icone" onClick={aoVoltar} aria-label={rotuloVoltar}>
        <Icone nome="voltar" traco={2.4} />
      </button>
    )
  }
  if (voltarPara) {
    return (
      <Link className="botao-icone" to={voltarPara} aria-label={rotuloVoltar}>
        <Icone nome="voltar" traco={2.4} />
      </Link>
    )
  }
  return <span className="lugar-do-botao" />
}

/** Cabeçalho das telas internas, com a logo deitada no meio. */
export function Cabecalho(props: Props) {
  return (
    <header className="cabecalho">
      <Voltar {...props} />
      <LogoDeitada />
      {props.direita ?? <span className="lugar-do-botao" />}
    </header>
  )
}

/** Cabeçalho com título, usado no grupo, no ranking e na conta. */
export function CabecalhoComTitulo({ titulo, sub, direita }: { titulo: string; sub?: string; direita?: ReactNode }) {
  return (
    <header className="cabecalho-titulo">
      <Link className="botao-icone" to="/" aria-label="Voltar ao início">
        <Icone nome="voltar" traco={2.4} />
      </Link>
      <div>
        <h1>{titulo}</h1>
        {sub && <span>{sub}</span>}
      </div>
      {direita}
    </header>
  )
}
