// A página do grupo, com as abas Jogadores, Membros e Ajustes.
import { useState } from 'react'
import { Navigate, useParams } from 'react-router-dom'
import { Carregando } from '../componentes/Carregando.tsx'
import { CabecalhoComTitulo } from '../componentes/Cabecalho.tsx'
import { SoComConta } from '../componentes/SoComConta.tsx'
import { useGrupo, useJogadores, useJogos, usePedidos } from '../dados/aoVivo.ts'
import type { Conta, Grupo as DadosDoGrupo } from '../dados/grupos.ts'
import { jogadoresAtivos, NOME_DO_PAPEL } from '../jogo/grupo.ts'
import { contar } from '../jogo/texto.ts'
import { AbaAjustes } from './grupo/AbaAjustes.tsx'
import { AbaJogadores } from './grupo/AbaJogadores.tsx'
import { AbaMembros } from './grupo/AbaMembros.tsx'
import './Grupo.css'

export function Grupo() {
  const { id } = useParams()
  return <SoComConta>{(conta) => <Pagina key={id} id={id!} conta={conta} />}</SoComConta>
}

type Aba = 'jogadores' | 'membros' | 'ajustes'

function Pagina({ id, conta }: { id: string; conta: Conta }) {
  const [aba, setAba] = useState<Aba>('jogadores')
  const documento = useGrupo(id)
  const { dados: jogadores, erro: erroDosJogadores } = useJogadores(id)
  const jogos = useJogos(id).dados
  const grupo: DadosDoGrupo | undefined = documento.dados ? { ...documento.dados, id } : undefined
  const ehDono = Boolean(grupo?.donos.includes(conta.uid))
  const pedidos = usePedidos(ehDono ? id : null).dados ?? []

  // Sem permissão, apagado, ou a pessoa saiu: volta para o início. Falta de conexão não é isso.
  if (documento.erro === 'permission-denied' || documento.dados === null || (grupo && !grupo.membros[conta.uid])) {
    return <Navigate to="/" replace />
  }
  if (!grupo || !jogadores) return <Carregando erro={documento.erro ?? erroDosJogadores} />

  const papel = grupo.membros[conta.uid]
  const abas: [Aba, string, number][] = [
    ['jogadores', 'Jogadores', 0],
    ['membros', 'Membros', pedidos.length],
    ['ajustes', 'Ajustes', 0],
  ]

  return (
    <main className="tela">
      <CabecalhoComTitulo
        titulo={grupo.nome}
        sub={[
          contar(jogadoresAtivos(jogadores).length, 'jogador', 'jogadores'),
          contar(grupo.membrosIds.length, 'membro', 'membros'),
          contar(jogos?.length ?? 0, 'jogo', 'jogos'),
        ].join(' · ')}
        direita={<span className={`pilula ${papel}`}>Você: {NOME_DO_PAPEL[papel]}</span>}
      />
      <div className="abas abas-do-grupo">
        {abas.map(([chave, nome, selo]) => (
          <button key={chave} className={aba === chave ? 'ativa' : ''} onClick={() => setAba(chave)}>
            {nome}
            {selo > 0 && <span className="contagem">{selo}</span>}
          </button>
        ))}
      </div>
      <div className="rolagem aba">
        {aba === 'jogadores' && <AbaJogadores grupo={grupo} papel={papel} jogadores={jogadores} jogos={jogos ?? []} />}
        {aba === 'membros' && <AbaMembros grupo={grupo} conta={conta} pedidos={pedidos} />}
        {aba === 'ajustes' && <AbaAjustes grupo={grupo} conta={conta} jogadores={jogadores} jogos={jogos ?? []} />}
      </div>
    </main>
  )
}
