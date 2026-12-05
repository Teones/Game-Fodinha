import { useState } from 'react'
import { Link } from 'react-router-dom'
import { Cabecalho } from '../componentes/Cabecalho.tsx'
import { Icone } from '../componentes/Icone.tsx'
import { gravando } from '../dados/avisos.ts'
import { CopiarLink } from '../componentes/CopiarLink.tsx'
import { SoComConta } from '../componentes/SoComConta.tsx'
import { escolherGrupo } from '../dados/aoVivo.ts'
import { db } from '../dados/firebase.ts'
import { criarGrupo, TAMANHO_DO_NOME_DO_GRUPO, type Conta } from '../dados/grupos.ts'
import { comInicialMaiuscula, normalizar, TAMANHO_DO_NOME } from '../jogo/apelidos.ts'
import './Grupo.css'

export function CriarGrupo() {
  return <SoComConta>{(conta) => <Formulario conta={conta} />}</SoComConta>
}

function Formulario({ conta }: { conta: Conta }) {
  const [nome, setNome] = useState('')
  const [jogador, setJogador] = useState('')
  const [jogadores, setJogadores] = useState<string[]>([])
  const [tentou, setTentou] = useState(false)
  const [criado, setCriado] = useState<{ id: string; codigo: string }>()

  function adicionar() {
    const novo = jogador.trim()
    if (novo && !jogadores.some((j) => normalizar(j) === normalizar(novo))) {
      setJogadores([...jogadores, comInicialMaiuscula(novo)])
    }
    setJogador('')
  }

  function criar() {
    if (!nome.trim()) return setTentou(true)
    const grupo = criarGrupo(db, conta, nome, jogadores)
    gravando(grupo.gravado, 'Não deu pra criar o grupo.')
    escolherGrupo(grupo.id)
    setCriado(grupo)
  }

  if (criado) {
    const info = jogadores.length
      ? `${jogadores.length} ${jogadores.length > 1 ? 'jogadores já estão' : 'jogador já está'} no grupo.`
      : 'Os jogadores entram conforme forem jogando.'
    return (
      <main className="tela">
        <Cabecalho voltarPara="/" />
        <div className="rolagem criado">
          <span className="selo">
            <Icone nome="certo" tamanho={36} traco={2.8} />
          </span>
          <h1 className="titulo">{nome.trim()} criado</h1>
          <p>Você é o dono. {info}</p>
          <div className="cartao">
            <b>Chamar a galera</b>
            <span className="fraco">Manda o link no grupo do WhatsApp. Quem abrir entra com Google e você aprova.</span>
            <CopiarLink codigo={criado.codigo} texto="Copiar link de convite" />
          </div>
        </div>
        <div className="rodape">
          <Link className="botao principal" to={`/grupo/${criado.id}`}>
            Abrir o grupo
          </Link>
          <Link className="botao" to="/">
            Agora não, voltar ao início
          </Link>
        </div>
      </main>
    )
  }

  return (
    <main className="tela">
      <Cabecalho voltarPara="/" />
      <div className="rolagem criar">
        <div>
          <h1 className="titulo">Criar grupo</h1>
          <p className="fraco">A turma que joga junto. O ranking, as dívidas e os apelidos ficam guardados aqui.</p>
        </div>
        <label className="bloco">
          <span className="rotulo">NOME DO GRUPO</span>
          <input
            className={tentou && !nome.trim() ? 'campo errado' : 'campo'}
            value={nome}
            onChange={(e) => setNome(e.target.value)}
            placeholder="Ex.: Mesa da sexta"
            maxLength={TAMANHO_DO_NOME_DO_GRUPO}
            autoComplete="off"
          />
        </label>
        <div className="bloco">
          <span className="rotulo">QUEM COSTUMA JOGAR? (opcional)</span>
          <form
            className="linha"
            onSubmit={(e) => {
              e.preventDefault()
              adicionar()
            }}
          >
            <input
              className="campo"
              value={jogador}
              onChange={(e) => setJogador(e.target.value)}
              placeholder="Nome de um jogador"
              aria-label="Nome de um jogador"
              maxLength={TAMANHO_DO_NOME}
              autoComplete="off"
            />
            <button className="botao">+ Add</button>
          </form>
          <div className="pilulas">
            {jogadores.map((j) => (
              <span className="pilula removivel" key={j}>
                {j}
                <button aria-label={`Tirar ${j}`} onClick={() => setJogadores(jogadores.filter((x) => x !== j))}>
                  ✕
                </button>
              </span>
            ))}
          </div>
          <span className="fraco">Pode pular. Quem não estiver aqui entra no grupo na primeira vez que jogar. Os apelidos você coloca depois.</span>
        </div>
        <div className="cartao privado">
          <Icone nome="cadeado" traco={2} />
          <span>
            <b>Só você vê o grupo.</b> Outras pessoas só entram pelo seu link de convite, e você aprova cada uma.
          </span>
        </div>
      </div>
      <div className="rodape">
        {tentou && !nome.trim() && <span className="erro centro">Dê um nome pro grupo.</span>}
        <button className={nome.trim() ? 'botao principal' : 'botao principal apagado'} onClick={criar}>
          Criar grupo
        </button>
      </div>
    </main>
  )
}
