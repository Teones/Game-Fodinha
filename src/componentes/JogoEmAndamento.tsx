// O cartão vermelho do início, quando há um jogo para continuar.
import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { descartarJogo, pedirFim, type JogoSalvo } from '../dados/jogoAtual.ts'
import { juntarNomes, lideres } from '../jogo/fim.ts'
import { cartasDoTurno, jaTeveRodada, type Partida } from '../jogo/regras.ts'
import { Icone } from './Icone.tsx'

function quemEstaNaFrente(partida: Partida): string {
  const topo = lideres(partida.jogadores)
  if (!topo.length) return 'Ninguém levou troféu ainda'
  const n = topo[0].trofeus
  return `${juntarNomes(topo.map((j) => j.nome))} na frente, com ${n} ${n === 1 ? 'troféu' : 'troféus'}`
}

export function JogoEmAndamento({ jogo, novoJogoEm }: { jogo: JogoSalvo; novoJogoEm: string }) {
  const [armado, setArmado] = useState(false)
  const navegar = useNavigate()
  const { partida } = jogo.andamento
  const vivos = partida.jogadores.filter((j) => j.vivo).length
  const desde = new Date(jogo.inicio).toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' })

  function encerrarEComecarOutro() {
    // Sem nenhuma rodada confirmada não há o que guardar.
    if (!jaTeveRodada(jogo.andamento)) {
      descartarJogo()
      navegar(novoJogoEm)
    } else {
      pedirFim()
      navegar('/fim')
    }
  }

  return (
    <>
      <Link className="destaque" to={jogo.encerrando ? '/fim' : '/jogo'}>
        <span className="destaque-linha destaque-pequeno">
          <b>JOGO EM ANDAMENTO</b>
          <span>desde {desde}</span>
        </span>
        <span className="destaque-linha destaque-titulo">
          Continuar o jogo
          <Icone nome="seta" tamanho={26} traco={2.4} />
        </span>
        <span className="destaque-marcas">
          <span>
            Etapa {partida.etapa} · {cartasDoTurno(partida.turno)} {cartasDoTurno(partida.turno) === 1 ? 'carta' : 'cartas'}
          </span>
          <span>
            {vivos} de {partida.jogadores.length} vivos
          </span>
          {!partida.etapaAcabou && <span>{partida.jogadores[partida.daCartas].nome} dá as cartas</span>}
        </span>
        <span className="destaque-pequeno">{quemEstaNaFrente(partida)}</span>
      </Link>
      <button className={armado ? 'novo-jogo armado' : 'novo-jogo'} onClick={armado ? encerrarEComecarOutro : () => setArmado(true)}>
        <span className="novo-jogo-icone">
          <Icone nome="mais" tamanho={20} />
        </span>
        <span>
          <b>{armado ? 'Encerrar e começar outro?' : 'Novo jogo'}</b>
          <small>{armado ? 'Toque de novo para confirmar' : 'Encerra o jogo atual'}</small>
        </span>
      </button>
      {armado && (
        <button className="botao-texto" onClick={() => setArmado(false)}>
          Cancelar, quero continuar
        </button>
      )}
    </>
  )
}
