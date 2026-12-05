import { Link } from 'react-router-dom'
import { Cabecalho } from './Cabecalho.tsx'

/** Só existe um jogo por vez: quem tenta montar outro volta para o que está aberto. */
export function JogoAberto() {
  return (
    <main className="tela">
      <Cabecalho voltarPara="/" />
      <div className="rolagem centro">
        <h1 className="titulo">Já tem um jogo aberto</h1>
        <p className="fraco">Continue de onde parou, ou use “Novo jogo” no início para encerrar este.</p>
        <Link className="botao principal" to="/jogo">
          Continuar o jogo
        </Link>
      </div>
    </main>
  )
}
