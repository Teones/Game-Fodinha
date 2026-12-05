// A confirmação antes de encerrar o jogo. O <dialog> do navegador já bloqueia o resto da tela.
import { useEffect, useRef } from 'react'
import { textosDoEncerramento } from '../jogo/fim.ts'
import type { Partida } from '../jogo/regras.ts'
import './ModalEncerrar.css'

interface Props {
  partida: Partida
  aoEncerrar: () => void
  aoContinuar: () => void
}

export function ModalEncerrar({ partida, aoEncerrar, aoContinuar }: Props) {
  const caixa = useRef<HTMLDialogElement>(null)
  const continuar = useRef<HTMLButtonElement>(null)
  const textos = textosDoEncerramento(partida)

  useEffect(() => {
    const dialogo = caixa.current!
    dialogo.showModal()
    continuar.current!.focus() // um Enter sem querer não encerra o jogo
    return () => dialogo.close()
  }, [])

  return (
    <dialog
      ref={caixa}
      className="modal"
      role="dialog"
      aria-modal="true"
      aria-labelledby="titulo-encerrar"
      onCancel={(e) => {
        e.preventDefault()
        aoContinuar()
      }}
    >
      <h2 id="titulo-encerrar">{textos.titulo}</h2>
      {textos.aviso && <p className="modal-aviso">{textos.aviso}</p>}
      <p>{textos.frase}</p>
      <button className="botao principal" onClick={aoEncerrar}>
        {textos.confirmar}
      </button>
      <button ref={continuar} className="botao" onClick={aoContinuar}>
        Continuar jogando
      </button>
    </dialog>
  )
}
