// Pódio, ranking, filtros e histórico de jogos.
import { useState } from 'react'
import { CabecalhoComTitulo } from '../componentes/Cabecalho.tsx'
import { Esperando } from '../componentes/Esperando.tsx'
import { Icone } from '../componentes/Icone.tsx'
import { useDadosDoRanking } from '../dados/ranking.ts'
import { jogadoresAtivos, type JogadorDoGrupo } from '../jogo/grupo.ts'
import { calcularRanking, filtrarJogos, periodos, type Linha, type Periodo } from '../jogo/ranking.ts'
import { contar } from '../jogo/texto.ts'
import { Historico } from './Historico.tsx'
import './Grupo.css'
import './Ranking.css'

export function Ranking() {
  const { conta, grupo, jogos, jogadores, erro } = useDadosDoRanking()
  const [aba, setAba] = useState<'ranking' | 'jogos'>('ranking')
  const [periodo, setPeriodo] = useState<Periodo>('tudo')
  const [com, setCom] = useState<string[]>([])
  const [escolhendo, setEscolhendo] = useState(false)
  const [hoje] = useState(() => new Date())

  const pessoas: JogadorDoGrupo[] = jogadores ?? []
  const ativos = jogadoresAtivos(pessoas)
  const marcados = com.filter((id) => ativos.some((j) => j.id === id))
  const filtrados = filtrarJogos(jogos ?? [], pessoas, periodo, marcados, hoje)
  const linhas = calcularRanking(filtrados, pessoas)
  const carregando = !jogos || !jogadores
  const vazio = aba === 'ranking' ? !linhas.length : !filtrados.length
  const nomes = marcados.map((id) => ativos.find((j) => j.id === id)!.nome)

  return (
    <main className="tela">
      <CabecalhoComTitulo titulo="Ranking" sub={grupo ? `${grupo.nome} · conta com ${grupo.minJogadores}+ do grupo` : 'Jogos avulsos deste celular'} />
      <div className="abas abas-do-ranking">
        <button className={aba === 'ranking' ? 'ativa' : ''} onClick={() => setAba('ranking')}>
          Ranking
        </button>
        <button className={aba === 'jogos' ? 'ativa' : ''} onClick={() => setAba('jogos')}>
          Jogos
        </button>
      </div>
      <div className="filtros">
        {periodos(hoje).map((p) => (
          <button key={p.chave} className={periodo === p.chave ? 'pilula ativa' : 'pilula'} onClick={() => setPeriodo(p.chave)}>
            {p.nome}
          </button>
        ))}
        <button className={marcados.length ? 'pilula ativa' : 'pilula'} aria-expanded={escolhendo} onClick={() => setEscolhendo(!escolhendo)}>
          {nomes.length ? `Com ${nomes.join(', ')}` : 'Com quem'}
          <Icone nome="abrir" tamanho={12} traco={2.6} />
        </button>
      </div>
      {escolhendo && (
        <div className="com-quem">
          <span className="fraco">
            Só jogos em que <b>todos</b> os marcados estavam na mesa:
          </span>
          <div className="pilulas">
            {ativos.map((j) => (
              <button
                key={j.id}
                className={marcados.includes(j.id) ? 'pilula ativa' : 'pilula'}
                aria-pressed={marcados.includes(j.id)}
                onClick={() => setCom(marcados.includes(j.id) ? marcados.filter((x) => x !== j.id) : [...marcados, j.id])}
              >
                {j.nome}
              </button>
            ))}
          </div>
          {marcados.length > 0 && (
            <button className="botao-texto" onClick={() => setCom([])}>
              Limpar
            </button>
          )}
        </div>
      )}

      <div className="rolagem aba">
        {carregando && <Esperando erro={erro} />}
        {!carregando && vazio && (
          <p className="cartao tracejado centro vazio">
            <span>
              Nenhum jogo {periodo === 'tudo' && !marcados.length && !jogos.length ? 'ainda' : 'com esse filtro'}.
              <br />
              Ninguém é rei, ninguém é merda.
            </span>
          </p>
        )}
        {aba === 'ranking' ? (
          <Classificacao linhas={linhas} />
        ) : (
          <Historico jogos={filtrados} jogadores={pessoas} grupo={grupo} uid={conta?.uid} />
        )}
      </div>
    </main>
  )
}

function Podio({ linhas }: { linhas: Linha[] }) {
  // Segundo, primeiro e terceiro, como num pódio.
  return (
    <div className="podio">
      {[1, 0, 2].map((i) => (
        <div key={linhas[i].id} className={`degrau lugar-${i + 1}`}>
          <span className="rosto">{linhas[i].nome.charAt(0)}</span>
          <b>{linhas[i].nome}</b>
          <span className="bloco-do-podio">
            <b>{i + 1}º</b>
            <small>{linhas[i].vitorias} vit.</small>
          </span>
        </div>
      ))}
    </div>
  )
}

function Classificacao({ linhas }: { linhas: Linha[] }) {
  const [aberto, setAberto] = useState('')
  if (!linhas.length) return null
  const maximo = Math.max(1, ...linhas.map((l) => l.vitorias))
  return (
    <>
      {linhas.length >= 3 && linhas[0].vitorias > 0 && <Podio linhas={linhas} />}
      {linhas.map((l, i) => (
        <div className={aberto === l.id ? 'item aberto' : 'item'} key={l.id}>
          <button className="item-topo" aria-expanded={aberto === l.id} onClick={() => setAberto(aberto === l.id ? '' : l.id)}>
            <span className={i === 0 ? 'colocacao primeiro' : 'colocacao'}>{i + 1}º</span>
            <span className="nome-e-barra">
              <b>{l.nome}</b>
              <span className="barra">
                <i style={{ width: `${(l.vitorias / maximo) * 100}%` }} />
              </span>
            </span>
            <span className="numeros">
              <b>
                {l.vitorias} <small>vit.</small>
              </b>
              <small>{contar(l.jogos, 'jogo', 'jogos')}</small>
            </span>
          </button>
          {aberto === l.id && (
            <div className="detalhes">
              <span>
                <b>{l.trofeus}</b>
                <small>troféus</small>
              </span>
              <span>
                <b>{l.taxa}%</b>
                <small>jogos como rei</small>
              </span>
              <span>
                <b>{l.divida}</b>
                <small>devendo agora</small>
              </span>
              <p>Também conhecido como: {l.apelidos.join(', ') || 'sem apelido'}</p>
            </div>
          )}
        </div>
      ))}
      <p className="fraco">Ordem: vitórias, depois troféus. Vitória dupla conta pros dois.</p>
    </>
  )
}
