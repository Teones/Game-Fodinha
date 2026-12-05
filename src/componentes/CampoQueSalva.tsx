import { useState } from 'react'

interface Props {
  valor: string
  rotulo: string
  maximo: number
  /** Devolve a mensagem de erro, ou nada quando salvou. */
  aoSalvar: (novo: string) => string | void
}

/** Um campo que só grava quando a pessoa termina de digitar. */
export function CampoQueSalva({ valor, rotulo, maximo, aoSalvar }: Props) {
  const [rascunho, setRascunho] = useState<string | null>(null)
  const [erro, setErro] = useState('')

  function terminar() {
    if (rascunho === null) return
    const novo = rascunho.trim()
    const problema = novo && novo !== valor ? aoSalvar(novo) : ''
    setErro(problema || '')
    setRascunho(null)
  }

  return (
    <label className="bloco">
      <span className="rotulo">{rotulo}</span>
      <input
        className={erro ? 'campo errado' : 'campo'}
        value={rascunho ?? valor}
        maxLength={maximo}
        autoComplete="off"
        onChange={(e) => setRascunho(e.target.value)}
        onBlur={terminar}
        onKeyDown={(e) => e.key === 'Enter' && e.currentTarget.blur()}
      />
      {erro && <span className="erro">{erro}</span>}
    </label>
  )
}
