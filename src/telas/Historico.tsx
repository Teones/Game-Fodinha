import { useState } from 'react'
import { BotaoDoisToques } from '../componentes/BotaoDoisToques.tsx'
import { gravando } from '../dados/avisos.ts'
import { db } from '../dados/firebase.ts'
import type { Grupo } from '../dados/grupos.ts'
import { apagarDoHistorico } from '../dados/jogoAtual.ts'
import { apagarJogo, type JogoDoGrupo } from '../dados/jogos.ts'
import { juntarNomes } from '../jogo/fim.ts'
import type { JogadorDoGrupo } from '../jogo/grupo.ts'
import { dataCurta, nomePrincipal } from '../jogo/ranking.ts'
import { CorrigirJogo } from './CorrigirJogo.tsx'

interface Props {
  jogos: JogoDoGrupo[]
  jogadores: JogadorDoGrupo[]
  grupo?: Grupo // sem grupo, são os jogos avulsos
  uid?: string
}

export function Historico({ jogos, jogadores, grupo, uid }: Props) {
  const [corrigindo, setCorrigindo] = useState('')
  const ehDono = Boolean(grupo && uid && grupo.donos.includes(uid))

  function detalhe(jogo: JogoDoGrupo) {
    if (!grupo) return 'Jogo avulso'
    const conta = jogo.contaNoRanking ? 'Contou no ranking' : `Não contou: menos de ${jogo.minJogadores} do grupo`
    return `${conta} · por ${grupo.perfis[jogo.criadoPor]?.nome ?? 'ex-membro'}`
  }

  return (
    <>
      {jogos.map((jogo) => {
        const reis = jogo.jogadores.filter((j) => jogo.vencedores.includes(j.id)).map((j) => nomePrincipal(jogadores, j))
        return (
          <article className={jogo.contaNoRanking ? 'cartao partida' : 'cartao partida fora'} key={jogo.id}>
            <div className="partida-linha">
              <b>{dataCurta(jogo.data)}</b>
              <b className={reis.length ? 'rei' : 'sem-rei'}>{reis.length ? `Rei: ${juntarNomes(reis)}` : 'Ninguém é rei'}</b>
            </div>
            <span className="quem-jogou">
              {jogo.jogadores.map((j) => nomePrincipal(jogadores, j) + (j.trofeus ? ` ${j.trofeus}🏆` : '')).join(' · ')}
            </span>
            <div className="partida-linha">
              <span className="fraco">{detalhe(jogo)}</span>
              <span className="linha">
                {ehDono && (
                  <button className="pilula" onClick={() => setCorrigindo(corrigindo === jogo.id ? '' : jogo.id)}>
                    Corrigir
                  </button>
                )}
                {(ehDono || !grupo) && (
                  <BotaoDoisToques
                    className="pilula apagar"
                    confirmacao="Apagar mesmo?"
                    aoConfirmar={() => (grupo ? gravando(apagarJogo(db, grupo.id, jogo.id)) : apagarDoHistorico(jogo.id))}
                  >
                    Apagar
                  </BotaoDoisToques>
                )}
              </span>
            </div>
            {corrigindo === jogo.id && grupo && (
              <CorrigirJogo grupoId={grupo.id} jogo={jogo} jogadores={jogadores} aoFechar={() => setCorrigindo('')} />
            )}
          </article>
        )
      })}
      {grupo && jogos.length > 0 && <p className="fraco">Jogos só são corrigidos ou apagados pelo dono. Cada jogo guarda quem registrou.</p>}
    </>
  )
}
