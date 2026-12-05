// Quem vai jogar, no grupo: toca em quem veio, na ordem da mesa, ou digita um nome ou apelido.
import { useState } from 'react'
import { Link, Navigate, useNavigate } from 'react-router-dom'
import { Cabecalho } from '../componentes/Cabecalho.tsx'
import { Carregando } from '../componentes/Carregando.tsx'
import { Icone } from '../componentes/Icone.tsx'
import { JogoAberto } from '../componentes/JogoAberto.tsx'
import { MesaRedonda } from '../componentes/MesaRedonda.tsx'
import { NomeDesconhecido } from '../componentes/NomeDesconhecido.tsx'
import { SoComConta } from '../componentes/SoComConta.tsx'
import { Sorteio } from '../componentes/Sorteio.tsx'
import { TipoDeJogo } from '../componentes/TipoDeJogo.tsx'
import { useGrupoEscolhido, useJogadores } from '../dados/aoVivo.ts'
import { gravando } from '../dados/avisos.ts'
import { useFila } from '../dados/fila.ts'
import { db } from '../dados/firebase.ts'
import { criarJogador, darApelido, type Conta, type Grupo } from '../dados/grupos.ts'
import { comecarJogo, useJogoSalvo } from '../dados/jogoAtual.ts'
import { comInicialMaiuscula, nomesDe, reconhecer, sugestoes, TAMANHO_DO_NOME } from '../jogo/apelidos.ts'
import { dividaComPendentes } from '../jogo/dividas.ts'
import { jogadoresAtivos, type JogadorDoGrupo } from '../jogo/grupo.ts'
import { MAX_JOGADORES, MIN_JOGADORES } from '../jogo/regras.ts'
import './Jogadores.css'
import './Mesa.css'

export function Mesa() {
  return <SoComConta>{(conta) => <ComGrupo conta={conta} />}</SoComConta>
}

function ComGrupo({ conta }: { conta: Conta }) {
  const { grupos, grupo, erro } = useGrupoEscolhido()
  const { dados: jogadores, erro: erroDosJogadores } = useJogadores(grupo?.id ?? null)
  const jogo = useJogoSalvo()

  if (jogo) return <JogoAberto />
  if (!grupos) return <Carregando erro={erro} />
  if (!grupo || grupo.membros[conta.uid] === 'ver') return <Navigate to="/jogadores" replace />
  if (!jogadores) return <Carregando erro={erroDosJogadores} />
  return <Montagem key={grupo.id} conta={conta} grupo={grupo} jogadores={jogadores} />
}

interface Cadeira {
  id: string
  nome: string // como a pessoa aparece hoje
}

function Montagem({ conta, grupo, jogadores }: { conta: Conta; grupo: Grupo; jogadores: JogadorDoGrupo[] }) {
  const [mesa, setMesa] = useState<Cadeira[]>([])
  const [texto, setTexto] = useState('')
  const [aberto, setAberto] = useState('')
  const [recado, setRecado] = useState('')
  const [tentou, setTentou] = useState(false)
  const [sorteando, setSorteando] = useState(false)
  const fila = useFila()
  const navegar = useNavigate()

  // Dívidas contam também os jogos que ainda não subiram.
  const pendentes = fila.filter((p) => p.grupoId === grupo.id && p.situacao === 'esperando').map((p) => p.resultado)
  const pessoas = jogadoresAtivos(jogadores).map((j) => ({ ...j, divida: dividaComPendentes(j.divida, j.id, pendentes) }))
  const porId = new Map(pessoas.map((p) => [p.id, p]))
  // Quem foi removido enquanto a mesa era montada sai dela.
  const sentados = mesa.filter((c) => porId.has(c.id))
  const estaSentado = (id: string) => sentados.some((c) => c.id === id)
  const resto = pessoas.filter((p) => !estaSentado(p.id))

  const reconhecido = reconhecer(pessoas, texto)
  const combinam = sugestoes(resto, texto)
  const digitado = texto.trim()

  function sentar(id: string, nome: string, mensagem = '') {
    setTexto('')
    if (estaSentado(id)) return setRecado(mensagem)
    if (sentados.length >= MAX_JOGADORES) return setRecado(`A mesa já tem ${MAX_JOGADORES} jogadores.`)
    setMesa([...sentados, { id, nome }])
    setRecado(mensagem)
  }

  function salvarApelido(pessoa: JogadorDoGrupo) {
    const apelido = comInicialMaiuscula(digitado)
    gravando(darApelido(db, grupo.id, pessoa.id, apelido))
    sentar(pessoa.id, apelido, `"${apelido}" agora é apelido de ${pessoa.nome}.`)
  }

  function pessoaNova() {
    const nome = comInicialMaiuscula(digitado)
    const { id, gravado } = criarJogador(db, grupo.id, nome)
    gravando(gravado)
    sentar(id, nome, `${nome} entrou no grupo.`)
  }

  function subir(i: number) {
    const nova = [...sentados]
    ;[nova[i - 1], nova[i]] = [nova[i], nova[i - 1]]
    setMesa(nova)
  }

  if (sorteando) {
    return (
      <Sorteio
        nomes={sentados.map((c) => c.nome)}
        aoVoltar={() => setSorteando(false)}
        aoComecar={(primeiro) => {
          comecarJogo(
            sentados.map((c) => ({ ...c, divida: porId.get(c.id)?.divida ?? 0 })),
            primeiro,
            { tipo: 'grupo', grupoId: grupo.id, grupoNome: grupo.nome, minJogadores: grupo.minJogadores, uid: conta.uid },
          )
          navegar('/jogo', { replace: true })
        }}
      />
    )
  }

  const quantos = sentados.length
  const pronto = quantos >= MIN_JOGADORES
  const faltam = MIN_JOGADORES - quantos
  const mensagem =
    recado || (tentou && !pronto ? (quantos === 0 ? `Coloque pelo menos ${MIN_JOGADORES} na mesa.` : faltam === 1 ? 'Falta 1 jogador.' : `Faltam ${faltam} jogadores.`) : '')

  return (
    <main className="tela">
      <Cabecalho voltarPara="/" />
      <div className="rolagem">
        <TipoDeJogo grupoNome={grupo.nome} atual="grupo" />
        <div className="pergunta">
          <div>
            <h1 className="titulo">Quem vai jogar?</h1>
            <p className="fraco">Toque em quem veio, na ordem da mesa. Ou digite um nome ou apelido.</p>
          </div>
          <MesaRedonda lugares={sentados.map((c) => c.nome)} />
        </div>

        <span className="rotulo">NA MESA · {quantos}</span>
        {quantos === 0 && <p className="cartao tracejado centro">Ninguém ainda. O primeiro que você tocar senta no lugar 1.</p>}
        {sentados.map((cadeira, i) => {
          const pessoa = porId.get(cadeira.id)!
          return (
            <div className={aberto === cadeira.id ? 'cadeira aberta' : 'cadeira'} key={cadeira.id}>
              <div className="linha">
                <span className="numero">{i + 1}</span>
                <button className="cadeira-nome" aria-expanded={aberto === cadeira.id} onClick={() => setAberto(aberto === cadeira.id ? '' : cadeira.id)}>
                  <b>
                    {cadeira.nome}
                    <Icone nome="abrir" tamanho={14} traco={2.4} />
                  </b>
                  {cadeira.nome !== pessoa.nome && <small>{pessoa.nome}</small>}
                </button>
                {pessoa.divida > 0 && <span className="deve">💩 {pessoa.divida}</span>}
                <button className="mais-ou-menos" aria-label={`Subir ${cadeira.nome}`} disabled={i === 0} onClick={() => subir(i)}>
                  <Icone nome="subir" tamanho={18} traco={2.4} />
                </button>
                <button className="mais-ou-menos" aria-label={`Tirar ${cadeira.nome} da mesa`} onClick={() => setMesa(sentados.filter((c) => c.id !== cadeira.id))}>
                  <Icone nome="fechar" tamanho={18} traco={2.4} />
                </button>
              </div>
              {aberto === cadeira.id && (
                <div className="cadeira-nomes">
                  <span className="fraco">Hoje aparece como:</span>
                  <div className="pilulas">
                    {nomesDe(pessoa).map((nome) => (
                      <button
                        key={nome}
                        className={nome === cadeira.nome ? 'pilula ativa' : 'pilula'}
                        onClick={() => {
                          setMesa(sentados.map((c) => (c.id === cadeira.id ? { ...c, nome } : c)))
                          setAberto('')
                        }}
                      >
                        {nome}
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )
        })}

        <input
          className="campo"
          value={texto}
          onChange={(e) => {
            setTexto(e.target.value)
            setRecado('')
          }}
          onKeyDown={(e) => {
            if (e.key === 'Enter' && reconhecido.tipo === 'conhecido') sentar(reconhecido.pessoa.id, reconhecido.nome)
          }}
          placeholder="Digite um nome ou apelido"
          aria-label="Nome ou apelido"
          maxLength={TAMANHO_DO_NOME}
          autoComplete="off"
          autoCapitalize="words"
        />
        {combinam.map(({ pessoa, nome }) => (
          <button className="sugestao" key={pessoa.id} onClick={() => sentar(pessoa.id, nome)}>
            <span>
              <b>{nome}</b> <small>· {pessoa.nome}</small>
            </span>
            <em>+ mesa</em>
          </button>
        ))}
        {reconhecido.tipo === 'conhecido' && estaSentado(reconhecido.pessoa.id) && <span className="erro">{reconhecido.pessoa.nome} já está na mesa.</span>}
        {reconhecido.tipo === 'desconhecido' && (
          <NomeDesconhecido
            key={digitado}
            nome={digitado}
            parecido={reconhecido.parecido}
            pessoas={pessoas}
            aoSerApelido={salvarApelido}
            aoSerNovo={pessoaNova}
          />
        )}

        {resto.length > 0 && <span className="rotulo">QUEM VEIO?</span>}
        <div className="pilulas">
          {resto.map((p) => (
            <button className="pilula veio" key={p.id} onClick={() => sentar(p.id, p.nome)}>
              <em>+</em>
              {p.nome}
            </button>
          ))}
        </div>
        <Link className="botao-texto" to={`/grupo/${grupo.id}`}>
          Cuidar dos jogadores e apelidos
        </Link>
      </div>
      <div className="rodape">
        {mensagem && <span className={recado ? 'fraco centro' : 'erro centro'}>{mensagem}</span>}
        <button
          className={pronto ? 'botao principal' : 'botao principal apagado'}
          onClick={() => {
            setRecado('')
            if (pronto) setSorteando(true)
            else setTentou(true)
          }}
        >
          Sortear quem começa
          <Icone nome="seta" traco={2.4} />
        </button>
      </div>
    </main>
  )
}
