// O dono acerta troféus e reis de um jogo já enviado. As dívidas se ajustam na ficha do jogador.
import { useState } from 'react'
import { gravando } from '../dados/avisos.ts'
import { db } from '../dados/firebase.ts'
import { corrigirJogo, type JogoDoGrupo } from '../dados/jogos.ts'
import type { JogadorDoGrupo } from '../jogo/grupo.ts'
import { nomePrincipal } from '../jogo/ranking.ts'

interface Props {
  grupoId: string
  jogo: JogoDoGrupo
  jogadores: JogadorDoGrupo[]
  aoFechar: () => void
}

export function CorrigirJogo({ grupoId, jogo, jogadores, aoFechar }: Props) {
  const [lista, setLista] = useState(jogo.jogadores)
  const [reis, setReis] = useState(jogo.vencedores)

  const somar = (id: string, quanto: number) => setLista(lista.map((j) => (j.id === id ? { ...j, trofeus: Math.max(0, j.trofeus + quanto) } : j)))
  const alternarRei = (id: string) => setReis(reis.includes(id) ? reis.filter((r) => r !== id) : [...reis, id])

  return (
    <div className="correcao">
      <span className="fraco">Ajuste os troféus e marque quem é rei.</span>
      {lista.map((j) => {
        const nome = nomePrincipal(jogadores, j)
        return (
          <div className="linha" key={j.id}>
            <button className={reis.includes(j.id) ? 'pilula rei-marcado' : 'pilula'} aria-pressed={reis.includes(j.id)} onClick={() => alternarRei(j.id)}>
              Rei
            </button>
            <span className="estica">{nome}</span>
            <button className="mais-ou-menos" aria-label={`Menos um troféu para ${nome}`} disabled={j.trofeus === 0} onClick={() => somar(j.id, -1)}>
              −
            </button>
            <b>{j.trofeus}🏆</b>
            <button className="mais-ou-menos" aria-label={`Mais um troféu para ${nome}`} onClick={() => somar(j.id, 1)}>
              +
            </button>
          </div>
        )
      })}
      <div className="linha">
        <button
          className="botao principal compacto estica"
          onClick={() => {
            gravando(corrigirJogo(db, grupoId, { ...jogo, jogadores: lista, vencedores: reis }))
            aoFechar()
          }}
        >
          Salvar correção
        </button>
        <button className="botao" onClick={aoFechar}>
          Cancelar
        </button>
      </div>
    </div>
  )
}
