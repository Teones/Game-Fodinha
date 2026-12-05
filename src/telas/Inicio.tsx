import { Link } from 'react-router-dom'
import { Icone } from '../componentes/Icone.tsx'
import { JogoEmAndamento } from '../componentes/JogoEmAndamento.tsx'
import { LogoGrande } from '../componentes/Logo.tsx'
import { useDividasAvulsas, useHistoricoAvulso, useJogoSalvo } from '../dados/jogoAtual.ts'
import './Inicio.css'

export function Inicio() {
  const jogo = useJogoSalvo()
  const historico = useHistoricoAvulso()
  const dividas = Object.values(useDividasAvulsas())
  const primeiraVez = !jogo && historico.length === 0
  const novoJogoEm = '/jogadores'

  return (
    <main className="tela">
      <div className="rolagem inicio">
        <div className="inicio-topo">
          <span className="fraco">Jogando sem conta</span>
        </div>

        <LogoGrande />

        {jogo ? (
          <JogoEmAndamento jogo={jogo} novoJogoEm={novoJogoEm} />
        ) : (
          <Link className="destaque destaque-comecar" to={novoJogoEm}>
            <span>
              <b className="destaque-titulo">Começar um jogo</b>
              <small>De 3 a 10 jogadores. A gente sorteia quem começa.</small>
            </span>
            <Icone nome="seta" tamanho={26} traco={2.4} />
          </Link>
        )}

        <div className="atalhos">
          <Link className="atalho" to="/ranking">
            <Icone nome="ranking" traco={2} />
            <b>Ranking</b>
            <small>Aparece depois do primeiro jogo</small>
          </Link>
          <Link className={primeiraVez ? 'atalho chamativo' : 'atalho'} to="/como">
            <Icone nome="livro" traco={2} />
            <b>Como jogar</b>
            <small>Regras da mesa e cartas fortes</small>
            {primeiraVez && <em>COMECE AQUI</em>}
          </Link>
        </div>

        {dividas.length > 0 && <Devendo devedores={dividas} />}

        {primeiraVez && (
          <p className="cartao tracejado">
            <span>
              O app marca <b>vidas, dívidas e troféus</b>. As cartas continuam na mesa, de verdade.
            </span>
          </p>
        )}

        <p className="assinatura">Um rei por jogo. O resto é merda.</p>
      </div>
    </main>
  )
}

function Devendo({ devedores }: { devedores: { nome: string; divida: number }[] }) {
  return (
    <section className="cartao">
      <div className="devendo-titulo">
        <b>Devendo vidas</b>
        <span className="fraco">descontam no próximo jogo</span>
      </div>
      <div className="pilulas">
        {devedores.map((d) => (
          <span className="devedor" key={d.nome}>
            {d.nome} · {d.divida} {d.divida === 1 ? 'vida' : 'vidas'}
          </span>
        ))}
      </div>
    </section>
  )
}
