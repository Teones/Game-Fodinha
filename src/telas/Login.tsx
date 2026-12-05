import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { BotaoGoogle } from '../componentes/BotaoGoogle.tsx'
import { Icone } from '../componentes/Icone.tsx'
import { LogoGrande } from '../componentes/Logo.tsx'
import { entrarComGoogle } from '../dados/auth.ts'
import { gravar } from '../dados/local.ts'
import './Login.css'

const VANTAGENS = [
  ['ranking', 'Ranking guardado na nuvem.', 'Trocou de celular, continua tudo lá.'],
  ['grupo', 'Grupos.', 'Outro amigo pode conduzir o jogo do celular dele.'],
  ['estrela', 'Dívidas não somem.', 'Quem deve, deve em qualquer celular.'],
] as const

export function Login() {
  const [mensagem, setMensagem] = useState('')
  const [ocupado, setOcupado] = useState(false)
  const navegar = useNavigate()

  async function entrar() {
    setOcupado(true)
    setMensagem('')
    const { conta, erro } = await entrarComGoogle()
    setOcupado(false)
    if (conta) navegar('/', { replace: true })
    else setMensagem(erro ?? '')
  }

  function semConta() {
    gravar('semConta', true)
    navegar('/', { replace: true })
  }

  return (
    <main className="tela">
      <div className="rolagem login">
        <LogoGrande />
        <div className="centro login-titulo">
          <h1 className="titulo">Quem vai mandar na mesa?</h1>
          <p>Entre pra guardar o ranking e jogar com o seu grupo.</p>
        </div>
        <ul className="cartao vantagens">
          {VANTAGENS.map(([icone, titulo, texto]) => (
            <li key={icone}>
              <Icone nome={icone} traco={2} />
              <span>
                <b>{titulo}</b> <span>{texto}</span>
              </span>
            </li>
          ))}
        </ul>
        <div className="login-botoes">
          {mensagem && (
            <span className="erro centro" role="alert">
              {mensagem}
            </span>
          )}
          <BotaoGoogle texto="Entrar com Google" aoTocar={entrar} ocupado={ocupado} />
          <button className="botao sem-conta" onClick={semConta}>
            Jogar sem conta
            <small>Fica tudo só neste celular</small>
          </button>
          <Link className="botao-texto centro" to="/privacidade">
            Privacidade e seus dados
          </Link>
        </div>
      </div>
    </main>
  )
}
