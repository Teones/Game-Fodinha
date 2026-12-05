// O que o amigo vê ao abrir o link.
import { useState, type ReactNode } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { avisar, gravando } from '../dados/avisos.ts'
import { BotaoGoogle } from '../componentes/BotaoGoogle.tsx'
import { Carregando } from '../componentes/Carregando.tsx'
import { Icone } from '../componentes/Icone.tsx'
import { LogoDeitada } from '../componentes/Logo.tsx'
import { escolherGrupo, useDocumento, useMeuPedido, useMeusGrupos } from '../dados/aoVivo.ts'
import { entrarComGoogle, useConta } from '../dados/auth.ts'
import { db, temFirebase } from '../dados/firebase.ts'
import { apagarPedido, conviteValendo, pedirEntrada, refConvite, type Conta, type Convite as DadosDoConvite } from '../dados/grupos.ts'
import { gravar } from '../dados/local.ts'
import './Convite.css'

function Moldura({ children, rodape }: { children: ReactNode; rodape: ReactNode }) {
  return (
    <main className="tela">
      <header className="cabecalho centralizado">
        <LogoDeitada />
      </header>
      <div className="rolagem convite">{children}</div>
      <div className="rodape sem-borda">{rodape}</div>
    </main>
  )
}

function Aviso({ icone, titulo, children }: { icone: 'semLink' | 'relogio'; titulo: string; children: ReactNode }) {
  return (
    <>
      <span className={`selo-redondo ${icone}`}>
        <Icone nome={icone} tamanho={34} />
      </span>
      <h1 className="titulo">{titulo}</h1>
      {children}
    </>
  )
}

const inicio = (
  <Link className="botao" to="/">
    Ir pro início
  </Link>
)

export function Convite() {
  const codigo = useParams().codigo!.toUpperCase()
  const conta = useConta()
  const convite = useDocumento<DadosDoConvite>(temFirebase ? `convite/${codigo}` : null, () => refConvite(db, codigo), false)

  const semInternet = !navigator.onLine && !convite.dados
  if (semInternet) {
    return (
      <Moldura rodape={inicio}>
        <Aviso icone="semLink" titulo="Sem internet">
          <p>Conecte e abra o link de novo.</p>
        </Aviso>
      </Moldura>
    )
  }

  const vencido = convite.dados && !conviteValendo(convite.dados)
  // O banco nega a leitura de convite vencido ou apagado. Outras falhas são de conexão.
  if (!temFirebase || convite.erro === 'permission-denied' || convite.dados === null || vencido) {
    return (
      <Moldura rodape={inicio}>
        <Aviso icone="semLink" titulo="Esse link não vale mais">
          <p>Ele expirou ou o dono gerou outro. Peça um link novo pra quem te chamou.</p>
        </Aviso>
      </Moldura>
    )
  }
  if (!convite.dados || conta === undefined) return <Carregando erro={convite.erro} />
  return <Chamado codigo={codigo} convite={convite.dados} conta={conta} />
}

function Chamado({ codigo, convite, conta }: { codigo: string; convite: DadosDoConvite; conta: Conta | null }) {
  const [ocupado, setOcupado] = useState(false)
  const grupos = useMeusGrupos().dados
  const pedido = useMeuPedido(convite.grupoId, conta?.uid).dados
  const navegar = useNavigate()
  const jaEstou = grupos?.some((g) => g.id === convite.grupoId)

  async function pedir() {
    setOcupado(true)
    let quem = conta
    if (!quem) {
      const resposta = await entrarComGoogle()
      if (resposta.erro) avisar(resposta.erro)
      quem = resposta.conta ?? null
      // Quem acabou de entrar vê a tela se atualizar; se já for membro, nada a pedir.
    }
    if (quem) gravando(pedirEntrada(db, convite.grupoId, codigo, quem), 'Não deu pra mandar o pedido. Talvez você já esteja no grupo.')
    setOcupado(false)
  }

  if (jaEstou) {
    return (
      <Moldura rodape={inicio}>
        <h1 className="titulo">Você já está em {convite.nomeDoGrupo}</h1>
        <button
          className="botao principal"
          onClick={() => {
            escolherGrupo(convite.grupoId)
            gravar('semConta', null)
            navegar(`/grupo/${convite.grupoId}`)
          }}
        >
          Abrir o grupo
        </button>
      </Moldura>
    )
  }

  if (conta && pedido) {
    return (
      <Moldura
        rodape={
          <>
            {inicio}
            <button className="botao-texto" onClick={() => gravando(apagarPedido(db, convite.grupoId, conta.uid))}>
              Cancelar pedido
            </button>
          </>
        }
      >
        <Aviso icone="relogio" titulo="Pedido enviado">
          <p>
            Agora é com {convite.quemConvidou}. Quando aprovar, <b>{convite.nomeDoGrupo}</b> aparece no seu início.
          </p>
          <span className="fraco">Entrou como {conta.email}</span>
        </Aviso>
      </Moldura>
    )
  }

  return (
    <Moldura
      rodape={
        <>
          <BotaoGoogle texto={conta ? 'Pedir pra entrar' : 'Entrar com Google e pedir'} aoTocar={pedir} ocupado={ocupado} />
          <Link className="botao-texto centro" to="/">
            Agora não
          </Link>
        </>
      }
    >
      <span className="selo-grupo">
        <Icone nome="grupo" tamanho={42} traco={2} />
      </span>
      <span className="fraco">{convite.quemConvidou} te chamou pro grupo</span>
      <h1 className="nome-do-grupo">{convite.nomeDoGrupo}</h1>
      <div className="cartao como-funciona">
        <p>
          <b>Como funciona:</b> você entra com Google e manda um pedido. Quando {convite.quemConvidou} aprovar, o grupo aparece no seu
          início.
        </p>
        <p>O dono escolhe se você só vê o ranking ou se também conduz jogos.</p>
      </div>
    </Moldura>
  )
}
