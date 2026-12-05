import { useState } from 'react'
import { gravando } from '../../dados/avisos.ts'
import { db } from '../../dados/firebase.ts'
import { criarJogador, type Grupo } from '../../dados/grupos.ts'
import type { JogoDoGrupo } from '../../dados/jogos.ts'
import { TAMANHO_DO_NOME } from '../../jogo/apelidos.ts'
import { jogadoresAtivos, jogosPorJogador, problemaNoNome, type JogadorDoGrupo, type Papel } from '../../jogo/grupo.ts'
import { FichaDoJogador } from './FichaDoJogador.tsx'

interface Props {
  grupo: Grupo
  papel: Papel
  jogadores: JogadorDoGrupo[]
  jogos: JogoDoGrupo[]
}

export function AbaJogadores({ grupo, papel, jogadores, jogos }: Props) {
  const [aberto, setAberto] = useState('')
  const [novo, setNovo] = useState('')
  const [aviso, setAviso] = useState('')
  const podeEditar = papel !== 'ver'
  const total = jogosPorJogador(jogadores, jogos)
  const ativos = jogadoresAtivos(jogadores)

  function adicionar() {
    if (!novo.trim()) return
    const problema = problemaNoNome(jogadores, novo)
    if (problema) return setAviso(problema)
    gravando(criarJogador(db, grupo.id, novo).gravado)
    setNovo('')
    setAviso('')
  }

  return (
    <>
      <p className="fraco">
        {podeEditar ? 'Toque num jogador pra mudar o nome, os apelidos ou juntar duplicados.' : 'Só dono e condutor editam os jogadores.'}
      </p>
      {ativos.length === 0 && <p className="cartao tracejado">Nenhum jogador ainda. Eles também entram na primeira vez que jogarem.</p>}
      {ativos.map((j) => {
        const quantos = total.get(j.id) ?? 0
        return (
          <div className={aberto === j.id ? 'item aberto' : 'item'} key={j.id}>
            <button className="item-topo" disabled={!podeEditar} onClick={() => setAberto(aberto === j.id ? '' : j.id)}>
              <span className="bolinha">{j.nome.charAt(0)}</span>
              <span className="item-nome">
                <b>{j.nome}</b>
                <small>{j.apelidos.length ? j.apelidos.join(' · ') : 'sem apelido'}</small>
              </span>
              {j.divida > 0 && <span className="deve">💩 {j.divida}</span>}
              <small>
                {quantos} {quantos === 1 ? 'jogo' : 'jogos'}
              </small>
            </button>
            {aberto === j.id && (
              <FichaDoJogador grupo={grupo} papel={papel} jogador={j} jogadores={jogadores} quantosJogos={quantos} aoFechar={() => setAberto('')} />
            )}
          </div>
        )
      })}
      {podeEditar && (
        <form
          className="linha"
          onSubmit={(e) => {
            e.preventDefault()
            adicionar()
          }}
        >
          <input
            className="campo tracejada"
            value={novo}
            onChange={(e) => {
              setNovo(e.target.value)
              setAviso('')
            }}
            placeholder="Novo jogador"
            aria-label="Novo jogador"
            maxLength={TAMANHO_DO_NOME}
            autoComplete="off"
          />
          <button className="botao principal compacto">+ Add</button>
        </form>
      )}
      {aviso && <span className="erro centro">{aviso}</span>}
    </>
  )
}
