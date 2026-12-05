// O placar. As cartas estão na mesa; aqui só se marca.
import { useState } from 'react'
import { Link, Navigate, useNavigate } from 'react-router-dom'
import { BotaoDoisToques } from '../componentes/BotaoDoisToques.tsx'
import { Icone } from '../componentes/Icone.tsx'
import { LogoDeitada } from '../componentes/Logo.tsx'
import { LinhaDoJogador } from '../componentes/LinhaDoJogador.tsx'
import { pedirFim, salvarAndamento, useJogoSalvo } from '../dados/jogoAtual.ts'
import {
  cartasDoTurno, mensagemDaEtapa, mudarDivida, novaEtapa, proximaRodada, tocarCoracao, voltarRodada,
} from '../jogo/regras.ts'
import { SemJogo } from '../componentes/SemJogo.tsx'
import { useTelaLigada } from '../componentes/useTelaLigada.ts'
import './Jogo.css'

export function Jogo() {
  const jogo = useJogoSalvo()
  const navegar = useNavigate()
  // Muda a cada ação, para o botão de encerrar desarmar.
  const [acao, setAcao] = useState(0)
  useTelaLigada()

  if (!jogo) return <SemJogo />
  if (jogo.encerrando) return <Navigate to="/fim" replace />

  const { andamento } = jogo
  const { partida } = andamento
  const cartas = cartasDoTurno(partida.turno)
  const maisTrofeus = Math.max(...partida.jogadores.map((j) => j.trofeus))
  const salvar: typeof salvarAndamento = (novo) => {
    salvarAndamento(novo)
    setAcao(acao + 1)
  }
  const ultimaRodada = partida.rodada >= cartas
  const podeVoltar = andamento.anteriores.length > 0

  return (
    <main className="tela">
      <header className="cabecalho">
        <Link className="botao-icone" to="/" aria-label="Ir para o início">
          <Icone nome="casa" />
        </Link>
        <LogoDeitada />
        <span className="etapa">Etapa {partida.etapa}</span>
      </header>

      <section className="placar-turno">
        <div className="turno-cartas">
          <span className="turno-numero">{cartas}</span>
          <span>
            <small>
              {cartas === 1 ? 'carta' : 'cartas'} por
              <br />
              jogador
            </small>
            <span className="mini-cartas" aria-hidden="true">
              {Array.from({ length: cartas }, (_, i) => (
                <i key={i} />
              ))}
            </span>
          </span>
        </div>
        <div className="turno-rodada">
          <span className="pontos" aria-hidden="true">
            {Array.from({ length: cartas }, (_, i) => (
              <i key={i} className={i < partida.rodada ? 'cheio' : ''} />
            ))}
          </span>
          <b>
            Rodada {partida.rodada} de {cartas}
          </b>
          <small>turno {partida.turno}</small>
        </div>
      </section>

      <div className="rolagem jogadores-no-jogo">
        {partida.jogadores.map((jogador, i) => (
          <LinhaDoJogador
            key={jogador.id}
            jogador={jogador}
            comeca={!partida.etapaAcabou && i === partida.comeca}
            daCartas={!partida.etapaAcabou && i === partida.daCartas}
            lider={jogador.trofeus === maisTrofeus}
            aoTocarCoracao={(coracao) => salvar({ ...andamento, partida: tocarCoracao(partida, i, coracao) })}
            aoMudarDivida={(quanto) => salvar({ ...andamento, partida: mudarDivida(partida, i, quanto) })}
          />
        ))}
      </div>

      <div className="rodape">
        {!partida.etapaAcabou ? (
          <div className="linha">
            {podeVoltar && (
              <button className="botao alto" aria-label="Voltar rodada" onClick={() => salvar(voltarRodada(andamento))}>
                <Icone nome="desfazer" tamanho={18} />
                Voltar
              </button>
            )}
            <button className="botao principal estica" onClick={() => salvar(proximaRodada(andamento))}>
              {ultimaRodada ? 'Próximo turno' : 'Próxima rodada'}
            </button>
          </div>
        ) : (
          <>
            <p className="mensagem-etapa">{mensagemDaEtapa(partida)}</p>
            <button className="botao principal" onClick={() => salvar(novaEtapa(andamento))}>
              Nova etapa
            </button>
            <div className="linha">
              <button className="botao" onClick={() => salvar(voltarRodada(andamento))}>
                Voltar rodada
              </button>
              <BotaoDoisToques
                key={acao}
                className="botao estica"
                confirmacao="Toque de novo pra encerrar"
                aoConfirmar={() => {
                  pedirFim()
                  navegar('/fim', { replace: true })
                }}
              >
                Encerrar e ver o rei
              </BotaoDoisToques>
            </div>
          </>
        )}
      </div>
    </main>
  )
}
