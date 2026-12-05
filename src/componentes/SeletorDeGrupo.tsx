// O botão no alto do início que troca de grupo.
import { useState } from 'react'
import { Link } from 'react-router-dom'
import { escolherGrupo, useJogadores } from '../dados/aoVivo.ts'
import type { Grupo } from '../dados/grupos.ts'
import { jogadoresAtivos, NOME_DO_PAPEL } from '../jogo/grupo.ts'
import { contar } from '../jogo/texto.ts'
import { Icone } from './Icone.tsx'

function Opcao({ grupo, uid, marcado, aoEscolher }: { grupo: Grupo; uid: string; marcado: boolean; aoEscolher: () => void }) {
  const jogadores = useJogadores(grupo.id).dados
  const papel = NOME_DO_PAPEL[grupo.membros[uid]].toLowerCase()
  const quantos = jogadores ? `${contar(jogadoresAtivos(jogadores).length, 'jogador', 'jogadores')} · ` : ''
  return (
    <button className={marcado ? 'opcao marcada' : 'opcao'} onClick={aoEscolher}>
      <span>
        <b>{grupo.nome}</b>
        <small>
          {quantos}você é {papel}
        </small>
      </span>
      {marcado && <Icone nome="certo" tamanho={18} traco={2.6} />}
    </button>
  )
}

export function SeletorDeGrupo({ grupos, grupo, uid }: { grupos?: Grupo[]; grupo?: Grupo; uid: string }) {
  const [aberto, setAberto] = useState(false)
  const nome = grupo?.nome ?? (grupos ? 'Sem grupo' : 'Carregando…')

  return (
    <>
      <button className="grupo-atual" onClick={() => setAberto(!aberto)} aria-expanded={aberto}>
        <Icone nome="grupo" tamanho={16} traco={2} />
        <span>{nome}</span>
        <Icone nome="abrir" tamanho={16} traco={2.4} />
      </button>
      {aberto && (
        <>
          <button className="veu" aria-label="Fechar" onClick={() => setAberto(false)} />
          <div className="menu-grupos">
            <span className="rotulo">SEUS GRUPOS</span>
            {grupos?.length === 0 && <span className="fraco menu-vazio">Você ainda não está em nenhum grupo.</span>}
            {grupos?.map((g) => (
              <Opcao
                key={g.id}
                grupo={g}
                uid={uid}
                marcado={g.id === grupo?.id}
                aoEscolher={() => {
                  escolherGrupo(g.id)
                  setAberto(false)
                }}
              />
            ))}
            <hr />
            {grupo && (
              <Link to={`/grupo/${grupo.id}`}>
                <Icone nome="grupo" tamanho={16} traco={2} />
                Ver grupo, jogadores e membros
              </Link>
            )}
            <Link to="/grupo/novo">
              <Icone nome="mais" tamanho={16} />
              Criar grupo
            </Link>
          </div>
        </>
      )}
    </>
  )
}
