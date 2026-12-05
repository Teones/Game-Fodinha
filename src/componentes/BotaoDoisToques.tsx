import { useState, type ReactNode } from 'react'

interface Props {
  children: ReactNode
  confirmacao: ReactNode
  aoConfirmar: () => void
  className?: string
}

/** Para o que não tem volta: o primeiro toque arma, o segundo confirma. */
export function BotaoDoisToques({ children, confirmacao, aoConfirmar, className = 'botao' }: Props) {
  const [armado, setArmado] = useState(false)
  return (
    <button
      type="button"
      className={armado ? `${className} armado` : className}
      onBlur={() => setArmado(false)}
      onClick={(e) => {
        e.currentTarget.focus() // no iPhone o toque não dá foco, e sem foco o botão não desarma
        setArmado(!armado)
        if (armado) aoConfirmar()
      }}
    >
      {armado ? confirmacao : children}
    </button>
  )
}
