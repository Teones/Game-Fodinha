import { Link } from 'react-router-dom'
import { Cabecalho } from './Cabecalho.tsx'

export function SemJogo() {
  return (
    <main className="tela">
      <Cabecalho voltarPara="/" />
      <div className="rolagem centro">
        <p className="fraco">Nenhum jogo em andamento.</p>
        <Link className="botao" to="/">
          Voltar ao início
        </Link>
      </div>
    </main>
  )
}
