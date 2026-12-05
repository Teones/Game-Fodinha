import { gravar, useLocal } from '../dados/local.ts'

const SEM_AVISO = ''

export function Avisos() {
  const mensagem = useLocal('aviso', SEM_AVISO)
  if (!mensagem) return null
  return (
    <button className="aviso-flutuante" role="alert" onClick={() => gravar('aviso', null)}>
      {mensagem}
    </button>
  )
}
