import { useState } from 'react'
import { gravando } from '../../dados/avisos.ts'
import { BotaoDoisToques } from '../../componentes/BotaoDoisToques.tsx'
import { CampoQueSalva } from '../../componentes/CampoQueSalva.tsx'
import { db } from '../../dados/firebase.ts'
import { darApelido, juntarJogadores, perdoarDividas, removerJogador, renomearJogador, tirarApelido, type Grupo } from '../../dados/grupos.ts'
import { TAMANHO_DO_NOME } from '../../jogo/apelidos.ts'
import { jogadoresAtivos, problemaNoNome, type JogadorDoGrupo, type Papel } from '../../jogo/grupo.ts'

interface Props {
  grupo: Grupo
  papel: Papel
  jogador: JogadorDoGrupo
  jogadores: JogadorDoGrupo[]
  quantosJogos: number
  aoFechar: () => void
}

export function FichaDoJogador({ grupo, papel, jogador, jogadores, quantosJogos, aoFechar }: Props) {
  const [apelido, setApelido] = useState('')
  const [erro, setErro] = useState('')
  const [juntando, setJuntando] = useState(false)
  const ehDono = papel === 'dono'
  const outros = jogadoresAtivos(jogadores).filter((j) => j.id !== jogador.id)

  function adicionarApelido() {
    if (!apelido.trim()) return
    const problema = problemaNoNome(jogadores, apelido, jogador)
    if (problema) return setErro(problema)
    gravando(darApelido(db, grupo.id, jogador.id, apelido))
    setApelido('')
  }

  return (
    <div className="ficha">
      <CampoQueSalva
        rotulo="NOME PRINCIPAL"
        valor={jogador.nome}
        maximo={TAMANHO_DO_NOME}
        aoSalvar={(nome) => {
          // Trocar só acento ou maiúscula do próprio nome é permitido.
          const problema = problemaNoNome(jogadores.filter((j) => j.id !== jogador.id), nome)
          const meuApelido = jogador.apelidos.includes(nome)
          if (problema) return problema
          if (meuApelido) gravando(tirarApelido(db, grupo.id, jogador.id, nome))
          gravando(renomearJogador(db, grupo.id, jogador.id, nome))
        }}
      />

      <div className="bloco">
        <span className="rotulo">APELIDOS</span>
        <div className="pilulas">
          {jogador.apelidos.map((a) => (
            <span className="pilula removivel" key={a}>
              {a}
              <button aria-label={`Tirar apelido ${a}`} onClick={() => gravando(tirarApelido(db, grupo.id, jogador.id, a))}>
                ✕
              </button>
            </span>
          ))}
          {jogador.apelidos.length === 0 && <span className="fraco">Nenhum ainda</span>}
        </div>
        <form
          className="linha"
          onSubmit={(e) => {
            e.preventDefault()
            adicionarApelido()
          }}
        >
          <input
            className="campo"
            value={apelido}
            onChange={(e) => {
              setApelido(e.target.value)
              setErro('')
            }}
            placeholder="Novo apelido"
            aria-label="Novo apelido"
            maxLength={TAMANHO_DO_NOME}
            autoComplete="off"
          />
          <button className="botao">+ Add</button>
        </form>
        {erro && <span className="erro">{erro}</span>}
      </div>

      {ehDono && jogador.divida > 0 && (
        <div className="linha entre">
          <span>
            💩 Deve {jogador.divida} {jogador.divida > 1 ? 'vidas' : 'vida'}
          </span>
          <BotaoDoisToques confirmacao="Perdoar mesmo?" aoConfirmar={() => gravando(perdoarDividas(db, grupo.id, [jogador.id]))}>
            Perdoar dívida
          </BotaoDoisToques>
        </div>
      )}

      {outros.length > 0 && (
        <button className="botao na-linha" onClick={() => setJuntando(!juntando)}>
          Juntar com outro jogador…
        </button>
      )}
      {juntando && (
        <>
          <span className="fraco">
            Quem é o mesmo {jogador.nome}? A pessoa escolhida vira apelido, e os jogos e dívidas dela passam pro {jogador.nome}.
          </span>
          <div className="pilulas">
            {outros.map((o) => (
              <BotaoDoisToques
                key={o.id}
                className="pilula"
                confirmacao={`Juntar ${o.nome}?`}
                aoConfirmar={() => {
                  gravando(juntarJogadores(db, grupo.id, jogador, o))
                  setJuntando(false)
                }}
              >
                {o.nome}
              </BotaoDoisToques>
            ))}
          </div>
        </>
      )}

      {ehDono && (
        <BotaoDoisToques
          className="botao perigo"
          confirmacao={quantosJogos ? `Tem ${quantosJogos} ${quantosJogos === 1 ? 'jogo' : 'jogos'}. Toque de novo pra remover` : 'Toque de novo pra remover'}
          aoConfirmar={() => {
            gravando(removerJogador(db, grupo.id, jogador.id))
            aoFechar()
          }}
        >
          Remover do grupo
        </BotaoDoisToques>
      )}
    </div>
  )
}
