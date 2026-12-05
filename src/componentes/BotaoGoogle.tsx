export function BotaoGoogle({ texto, aoTocar, ocupado }: { texto: string; aoTocar: () => void; ocupado?: boolean }) {
  return (
    <button className="botao claro botao-google" onClick={aoTocar} disabled={ocupado}>
      <span aria-hidden="true">G</span>
      {ocupado ? 'Abrindo o Google…' : texto}
    </button>
  )
}
