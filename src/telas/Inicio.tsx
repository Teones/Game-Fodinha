import { Link } from 'react-router-dom'
import { Icone } from '../componentes/Icone.tsx'
import { JogoEmAndamento } from '../componentes/JogoEmAndamento.tsx'
import { LogoGrande } from '../componentes/Logo.tsx'
import { Pendentes } from '../componentes/Pendentes.tsx'
import { SeletorDeGrupo } from '../componentes/SeletorDeGrupo.tsx'
import { SemConexao } from '../componentes/SemConexao.tsx'
import { useGrupoEscolhido, useJogadores } from '../dados/aoVivo.ts'
import { useConta } from '../dados/auth.ts'
import { useConexao } from '../dados/conexao.ts'
import { useFila } from '../dados/fila.ts'
import { useDividasAvulsas, useHistoricoAvulso, useJogoSalvo } from '../dados/jogoAtual.ts'
import { useDadosDoRanking } from '../dados/ranking.ts'
import { dividaComPendentes } from '../jogo/dividas.ts'
import { jogadoresAtivos } from '../jogo/grupo.ts'
import { calcularRanking } from '../jogo/ranking.ts'
import { contar } from '../jogo/texto.ts'
import './Inicio.css'

export function Inicio() {
  const conta = useConta()
  const conexao = useConexao()
  const { grupos, grupo, erro } = useGrupoEscolhido()
  const jogadoresDoGrupo = useJogadores(grupo?.id ?? null).dados
  const jogo = useJogoSalvo()
  const historico = useHistoricoAvulso()
  const dividasAvulsas = useDividasAvulsas()

  const fila = useFila()
  const pendentes = fila.filter((p) => p.grupoId === grupo?.id && p.situacao === 'esperando').map((p) => p.resultado)
  const dividas = (
    grupo
      ? jogadoresAtivos(jogadoresDoGrupo ?? []).map((j) => ({ nome: j.nome, divida: dividaComPendentes(j.divida, j.id, pendentes) }))
      : Object.values(dividasAvulsas)
  ).filter((d) => d.divida > 0)
  const ranking = useDadosDoRanking()
  const lider = calcularRanking(ranking.jogos ?? [], ranking.jogadores ?? [])[0]
  const primeiraVez = !conta && !jogo && historico.length === 0
  const podeConduzir = Boolean(conta && grupo && grupo.membros[conta.uid] !== 'ver')
  // Com os grupos ainda carregando, a tela da mesa espera e redireciona se for o caso.
  const novoJogoEm = podeConduzir || (conta && !grupos) ? '/mesa' : '/jogadores'

  return (
    <main className="tela">
      <div className="rolagem inicio">
        <div className="inicio-topo">
          {conta ? (
            <>
              <SeletorDeGrupo grupos={grupos} grupo={grupo} erro={erro} uid={conta.uid} />
              <Link className="avatar" to="/conta" aria-label="Sua conta">
                {conta.nome.charAt(0)}
              </Link>
            </>
          ) : (
            <>
              <span className="fraco">Jogando sem conta</span>
              <Link className="entrar" to="/entrar">
                Entrar
              </Link>
            </>
          )}
        </div>

        <LogoGrande />

        <Pendentes uid={conta?.uid} />
        {conta && (conexao.falhando || erro) && <SemConexao />}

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
            <small>
              {lider ? `Rei: ${lider.nome} · ${contar(lider.vitorias, 'vitória', 'vitórias')}` : 'Aparece depois do primeiro jogo'}
            </small>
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

        {grupos?.length === 0 && (
          <Link className="cartao tracejado" to="/grupo/novo">
            <span>
              <b>Crie um grupo</b> pra guardar o ranking e as dívidas da turma. Ou abra o link de convite que te mandaram.
            </span>
          </Link>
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
