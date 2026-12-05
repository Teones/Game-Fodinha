import { Cabecalho } from '../componentes/Cabecalho.tsx'
import { Privacidade } from '../componentes/Privacidade.tsx'

export function PaginaPrivacidade() {
  return (
    <main className="tela">
      <Cabecalho voltarPara="/" />
      <div className="rolagem">
        <h1 className="titulo">Privacidade e seus dados</h1>
        <Privacidade />
      </div>
    </main>
  )
}
