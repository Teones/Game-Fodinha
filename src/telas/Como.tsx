import { Cabecalho } from '../componentes/Cabecalho.tsx'
import { Coracao } from '../componentes/Icone.tsx'
import './Como.css'

const SECOES = [
  ['cartas', 'Cartas'],
  ['rodada', 'Rodada'],
  ['divida', 'Dívida'],
  ['trofeus', 'Troféus'],
  ['app', 'No app'],
]
const ESCADA = ['4', '5', '6', '7', 'Q', 'J', 'K', 'A', '2', '3']
const SEQUENCIA = [1, 2, 3, 4, 5, 4, 3, 2, 1]

const irPara = (id: string) => document.getElementById(id)?.scrollIntoView({ behavior: 'smooth', block: 'start' })

export function Como() {
  return (
    <main className="tela como">
      <Cabecalho voltarPara="/" />
      <h1 className="como-titulo">Como jogar</h1>
      <nav className="como-atalhos">
        {SECOES.map(([id, nome]) => (
          <button key={id} className="pilula" onClick={() => irPara(id)}>
            {nome}
          </button>
        ))}
      </nav>

      <div className="rolagem">
        <section className="objetivo">
          <span className="rotulo">OBJETIVO</span>
          <b>Ser o último com vidas.</b>
          <span className="cinco">
            Todo mundo começa com 5
            {SEQUENCIA.slice(0, 5).map((n) => (
              <Coracao key={n} tamanho={18} preenchido="#f6f3ee" />
            ))}
          </span>
        </section>

        <section id="cartas" className="cartao regra">
          <h2>As cartas</h2>
          <p>Baralho de 40 cartas, sem 8, 9, 10 e coringas. Naipe não importa, com uma exceção.</p>
          <div className="escada-legenda rotulo">
            <span>MAIS FRACA</span>
            <span>MAIS FORTE</span>
          </div>
          <div className="escada">
            {ESCADA.map((valor, i) => (
              <span key={valor} style={{ height: 40 + i * 3 }}>
                {valor}
              </span>
            ))}
            <span className="quatro-de-paus">
              4<i>♣</i>
            </span>
          </div>
          <p className="claro">
            <b>O 4♣ é a maior carta do jogo</b>, mais forte que o 3. Os outros 4 são as menores.
          </p>
          <div className="corte">
            <b>Corte: cartas iguais se anulam</b>
            <div>
              <span className="mini cortada">K</span>
              <span className="mini cortada">K</span>
              <span className="mini vence">7</span>
              <small>
                Os K se cortam.
                <br />O 7 leva a vaza.
              </small>
            </div>
            <div>
              <span className="mini cortada">4♣</span>
              <span className="mini cortada">4</span>
              <span className="mini vence">5</span>
              <small>
                Até o 4♣ cai
                <br />
                pra um 4 fraquinho.
              </small>
            </div>
            <span className="fraco">Se todas se anularem, ninguém leva a vaza.</span>
          </div>
        </section>

        <section id="rodada" className="cartao regra">
          <h2>Turnos e rodadas</h2>
          <p>A cada turno muda o número de cartas na mão. Um turno de N cartas tem N rodadas. O máximo é 5.</p>
          <div className="sequencia">
            {SEQUENCIA.map((n, i) => (
              <span key={i} className={i === 4 ? 'topo' : ''}>
                {n}
              </span>
            ))}
            <small className="fraco">e repete do 2</small>
          </div>
          <ol className="passos">
            <li>
              <b>Palpite.</b> Cada um diz quantas vazas acha que faz.
            </li>
            <li>
              <b>Regra do último.</b> Quem palpita por último não pode fechar a soma. Com 3 cartas e palpites 1 e 1, o último não pode dizer 1.
            </li>
            <li>
              <b>Jogo.</b> Cada vaza é da maior carta, contando o corte.
            </li>
            <li>
              <b>Vidas.</b> Quem errou perde a diferença. Disse 3 e fez 1? Perde 2 vidas.
            </li>
          </ol>
        </section>

        <section id="divida" className="cartao regra">
          <h2>Dívida de vidas 💩</h2>
          <p>Perdeu mais vidas do que tinha? O que faltou vira dívida. A mesa decide quanto.</p>
          <p className="exemplo">
            Tinha <b>1</b> vida e errou por <b>2</b>: sai devendo <b className="vermelho">1</b>. Na próxima etapa começa com <b>4</b> corações.
          </p>
          <span className="fraco">A dívida persegue o jogador: se foi na última etapa, vai pro próximo jogo.</span>
        </section>

        <section id="trofeus" className="cartao regra">
          <h2>Troféus</h2>
          <p>Sobrou um só? Ele ganha um troféu e começa uma nova etapa: todo mundo volta com 5 vidas e os troféus ficam.</p>
          <p className="claro">
            Não tem meta fixa. A mesa costuma dizer que <b>2 troféus</b> é o rei, mas dá pra ir até o cansaço.
          </p>
        </section>

        <section id="app" className="cartao regra">
          <h2>No app</h2>
          <p>No fim da rodada, toque no coração de quem errou. Tocou errado? Toque de novo.</p>
          <p>
            Com todos marcados, toque em <b>Próxima rodada</b>. Errou? <b>Voltar</b> desfaz.
          </p>
          <p>
            A <b className="amarelo">moldura amarela</b> mostra quem começa a rodada. <b>Dá as cartas</b> marca quem começou o turno.
          </p>
          <p>
            Acabaram os corações de alguém? Aparece <b className="vermelho">💩 Dever vida</b>.
          </p>
        </section>

        <p className="assinatura">Um rei por jogo. O resto é merda.</p>
      </div>
    </main>
  )
}
