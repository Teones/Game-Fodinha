import { Link, useNavigate } from 'react-router-dom'
import { CabecalhoComTitulo } from '../componentes/Cabecalho.tsx'
import { BotaoDoisToques } from '../componentes/BotaoDoisToques.tsx'
import { Privacidade } from '../componentes/Privacidade.tsx'
import { SoComConta } from '../componentes/SoComConta.tsx'
import { useMeusGrupos } from '../dados/aoVivo.ts'
import { sair } from '../dados/auth.ts'
import type { Conta as DadosDaConta } from '../dados/grupos.ts'
import { NOME_DO_PAPEL } from '../jogo/grupo.ts'
import './Conta.css'

export function Conta() {
  return <SoComConta>{(conta) => <Pagina conta={conta} />}</SoComConta>
}

function Pagina({ conta }: { conta: DadosDaConta }) {
  const grupos = useMeusGrupos().dados
  const navegar = useNavigate()

  return (
    <main className="tela">
      <CabecalhoComTitulo titulo="Sua conta" />
      <div className="rolagem conta">
        <div className="quem">
          <span className="avatar grande">{conta.nome.charAt(0)}</span>
          <span>
            <b>{conta.nome}</b>
            <small>{conta.email} · entrou com Google</small>
          </span>
        </div>

        <section className="cartao meus-grupos">
          <span className="rotulo">SEUS GRUPOS</span>
          {grupos?.map((g) => (
            <Link key={g.id} to={`/grupo/${g.id}`}>
              <b>{g.nome}</b>
              <span className={`pilula ${g.membros[conta.uid]}`}>{NOME_DO_PAPEL[g.membros[conta.uid]]}</span>
            </Link>
          ))}
          {!grupos && <span className="fraco">Carregando…</span>}
          {grupos?.length === 0 && <span className="fraco">Nenhum grupo ainda.</span>}
          <Link to="/grupo/novo">
            <b>+ Criar grupo</b>
          </Link>
        </section>

        <Privacidade />

        <section className="cartao">
          <BotaoDoisToques
            confirmacao="Toque de novo pra sair"
            aoConfirmar={async () => {
              await sair()
              navegar('/', { replace: true })
            }}
          >
            Sair da conta
          </BotaoDoisToques>
        </section>
      </div>
    </main>
  )
}
