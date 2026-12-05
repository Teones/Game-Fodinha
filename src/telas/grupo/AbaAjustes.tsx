import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { avisar, gravando } from '../../dados/avisos.ts'
import { BotaoDoisToques } from '../../componentes/BotaoDoisToques.tsx'
import { CampoQueSalva } from '../../componentes/CampoQueSalva.tsx'
import { escolherGrupo } from '../../dados/aoVivo.ts'
import { db } from '../../dados/firebase.ts'
import { apagarGrupo, mudarMinimo, perdoarDividas, renomearGrupo, tirarMembro, TAMANHO_DO_NOME_DO_GRUPO, type Conta, type Grupo } from '../../dados/grupos.ts'
import type { JogoDoGrupo } from '../../dados/jogos.ts'
import { ehOUnicoDono, type JogadorDoGrupo } from '../../jogo/grupo.ts'
import { Copia } from './Copia.tsx'

interface Props {
  grupo: Grupo
  conta: Conta
  jogadores: JogadorDoGrupo[]
  jogos: JogoDoGrupo[]
}

export function AbaAjustes({ grupo, conta, jogadores, jogos }: Props) {
  const [recado, setRecado] = useState('')
  const navegar = useNavigate()
  const ehDono = grupo.donos.includes(conta.uid)
  const devedores = jogadores.filter((j) => j.divida > 0).map((j) => j.id)

  function sair() {
    if (ehOUnicoDono(grupo.donos, conta.uid)) {
      return setRecado('Você é o único dono. Passe o posto pra alguém em Membros antes de sair.')
    }
    gravando(tirarMembro(db, grupo, conta.uid), 'Não deu pra sair do grupo.')
    escolherGrupo('')
    navegar('/', { replace: true })
  }

  async function apagar() {
    // Apagar precisa ler tudo antes, então só funciona com internet.
    if (!navigator.onLine) return avisar('Precisa de internet pra apagar o grupo.')
    setRecado('Apagando…')
    try {
      await apagarGrupo(db, grupo)
      escolherGrupo('')
      navegar('/', { replace: true })
    } catch (e) {
      console.error(e)
      setRecado('Não deu pra apagar. Tente de novo.')
    }
  }

  return (
    <>
      <section className="cartao">
        {ehDono ? (
          <CampoQueSalva
            rotulo="NOME DO GRUPO"
            valor={grupo.nome}
            maximo={TAMANHO_DO_NOME_DO_GRUPO}
            aoSalvar={(nome) => gravando(renomearGrupo(db, grupo, nome))}
          />
        ) : (
          <>
            <span className="rotulo">NOME DO GRUPO</span>
            <b>{grupo.nome}</b>
          </>
        )}
      </section>

      <section className="cartao">
        <span className="rotulo">REGRA DO RANKING</span>
        <div className="linha entre">
          <span>
            Um jogo só conta se tiver pelo menos <b>{grupo.minJogadores}</b> jogadores do grupo na mesa.
          </span>
          {ehDono && (
            <span className="linha">
              <button className="mais-ou-menos" aria-label="Menos" disabled={grupo.minJogadores <= 2} onClick={() => gravando(mudarMinimo(db, grupo.id, grupo.minJogadores - 1))}>
                −
              </button>
              <button className="mais-ou-menos" aria-label="Mais" disabled={grupo.minJogadores >= 10} onClick={() => gravando(mudarMinimo(db, grupo.id, grupo.minJogadores + 1))}>
                +
              </button>
            </span>
          )}
        </div>
        <span className="fraco">
          Jogos com menos gente ficam no histórico, mas não mexem no ranking. Mudar a regra vale dos próximos jogos em diante.
        </span>
      </section>

      {ehDono && (
        <section className="cartao">
          <span className="rotulo">DADOS</span>
          <BotaoDoisToques
            className="botao na-linha"
            confirmacao="Toque de novo pra perdoar todas as dívidas"
            aoConfirmar={() => {
              gravando(perdoarDividas(db, grupo.id, devedores))
              setRecado('Dívidas zeradas. Hoje ninguém deve nada.')
            }}
          >
            Perdoar todas as dívidas
          </BotaoDoisToques>
          <Copia grupo={grupo} conta={conta} jogadores={jogadores} jogos={jogos} aoAvisar={setRecado} />
        </section>
      )}

      <section className="cartao">
        <BotaoDoisToques className="botao perigo" confirmacao="Toque de novo pra sair do grupo" aoConfirmar={sair}>
          Sair do grupo
        </BotaoDoisToques>
        {ehDono && (
          <>
            <BotaoDoisToques className="botao perigo" confirmacao="Toque de novo pra apagar de vez" aoConfirmar={apagar}>
              Apagar grupo
            </BotaoDoisToques>
            <span className="fraco">Apagar some com jogos, ranking e jogadores pra todo mundo. Não tem volta.</span>
          </>
        )}
      </section>

      {recado && (
        <span className="fraco centro" role="status">
          {recado}
        </span>
      )}
    </>
  )
}
