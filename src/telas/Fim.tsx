import { Link, Navigate } from 'react-router-dom'
import { Icone } from '../componentes/Icone.tsx'
import { LogoDeitada } from '../componentes/Logo.tsx'
import { SituacaoDoEnvio } from '../componentes/SituacaoDoEnvio.tsx'
import { continuarJogando, encerrar, useJogoSalvo, useUltimoFim, type JogoEncerrado } from '../dados/jogoAtual.ts'
import { juntarNomes, lideres, textosDoFim, type Resultado } from '../jogo/fim.ts'
import './Fim.css'

export function Fim() {
  const jogo = useJogoSalvo()
  const fim = useUltimoFim()

  if (jogo?.encerrando) {
    return <Empate topo={lideres(jogo.andamento.partida.jogadores).map((j) => ({ nome: j.nome, trofeus: j.trofeus }))} />
  }
  if (!fim) return <Navigate to="/" replace />
  return <Rei fim={fim} />
}

function Moldura({ children, rodape }: { children: React.ReactNode; rodape?: React.ReactNode }) {
  return (
    <main className="tela">
      <header className="cabecalho centralizado">
        <LogoDeitada />
      </header>
      <div className="rolagem fim">{children}</div>
      {rodape && <div className="rodape">{rodape}</div>}
    </main>
  )
}

function Empate({ topo }: { topo: { nome: string; trofeus: number }[] }) {
  const quantos = topo[0]?.trofeus ?? 0
  return (
    <Moldura>
      <div className="empate">
        <span className="rotulo">EMPATE NO TOPO</span>
        <h1 className="titulo">
          {juntarNomes(topo.map((j) => j.nome))} com {quantos} {quantos === 1 ? 'troféu' : 'troféus'}
        </h1>
        <p>A mesa decide: {topo.length === 2 ? 'os dois são reis' : 'todos são reis'}, ou ninguém leva?</p>
        <button className="botao principal" onClick={() => encerrar('dupla')}>
          {topo.length === 2 ? 'Vitória dupla' : 'Vitória dividida'}
        </button>
        <button className="botao principal cinza" onClick={() => encerrar('nenhum')}>
          Sem vencedor
        </button>
        <Link className="botao-texto" to="/jogo" onClick={continuarJogando}>
          Voltar ao jogo
        </Link>
      </div>
    </Moldura>
  )
}

function Cartas({ resultado }: { resultado: Resultado }) {
  const reis = resultado.jogadores.filter((j) => resultado.vencedores.includes(j.id))
  if (!reis.length) {
    return (
      <div className="reis">
        <div className="carta-rei ninguem">
          <span className="letra">?</span>
          <span>ninguém</span>
        </div>
      </div>
    )
  }
  return (
    <div className="reis">
      {reis.map((rei, i) => (
        <div key={rei.id} className={reis.length > 1 ? 'carta-rei menor' : 'carta-rei'} style={{ rotate: reis.length > 1 ? (i % 2 ? '5deg' : '-5deg') : '-3deg' }}>
          <span className="canto">R</span>
          <span className="canto baixo">R</span>
          <span className="letra">{rei.nomeUsado.charAt(0)}</span>
          <span>{rei.nomeUsado}</span>
        </div>
      ))}
    </div>
  )
}

function Rei({ fim }: { fim: JogoEncerrado }) {
  const { resultado } = fim
  const textos = textosDoFim(resultado)
  const maximo = lideres(resultado.jogadores)[0]?.trofeus
  const placar = [...resultado.jogadores].sort((a, b) => b.trofeus - a.trofeus)
  const novoJogoEm = fim.destino.tipo === 'grupo' ? '/mesa' : '/jogadores'

  return (
    <Moldura
      rodape={
        <>
          <Link className="botao principal" to={novoJogoEm}>
            Jogar de novo
          </Link>
          <Link className="botao" to="/">
            Voltar ao início
          </Link>
        </>
      }
    >
      <div className="anuncio">
        <span className="rotulo">{textos.chamada}</span>
        <Cartas resultado={resultado} />
        <h1>{textos.titulo}</h1>
        <p>{textos.frase}</p>
      </div>

      <SituacaoDoEnvio fim={fim} />

      <ol className="cartao placar-final">
        {placar.map((j, i) => (
          <li key={j.id} className={j.trofeus === maximo ? 'lider' : ''}>
            <span className="posicao">{i + 1}º</span>
            <span className="nome">{j.nomeUsado}</span>
            {j.dividaFinal > 0 && <span className="deve">💩 deve {j.dividaFinal}</span>}
            <span className="trofeus-finais">
              <Icone nome="trofeu" tamanho={15} traco={2} />
              {j.trofeus}
            </span>
          </li>
        ))}
      </ol>
      {resultado.jogadores.some((j) => j.dividaFinal > 0) && <p className="fraco">As dívidas ficam guardadas e descontam no próximo jogo.</p>}
    </Moldura>
  )
}
