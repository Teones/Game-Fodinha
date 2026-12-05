import { useState } from 'react'
import { Icone } from './Icone.tsx'

const linkDoConvite = (codigo: string) => `${location.origin}/c/${codigo}`

export function CopiarLink({ codigo, texto = 'Copiar' }: { codigo: string; texto?: string }) {
  const [situacao, setSituacao] = useState<{ codigo: string; mensagem: string }>()

  async function copiar() {
    try {
      await navigator.clipboard.writeText(linkDoConvite(codigo))
      setSituacao({ codigo, mensagem: 'Link copiado!' })
    } catch {
      setSituacao({ codigo, mensagem: 'Copie o link na mão' })
    }
  }

  return (
    <button className="botao" onClick={copiar}>
      <Icone nome="copiar" tamanho={18} traco={2} />
      {situacao?.codigo === codigo ? situacao.mensagem : texto}
    </button>
  )
}
