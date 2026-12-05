import { Link } from 'react-router-dom'
import { useConexao } from '../dados/conexao.ts'
import { Esperando } from './Esperando.tsx'
import { LogoDeitada } from './Logo.tsx'

export function Carregando({ erro }: { erro?: string }) {
  const falhando = useConexao().falhando || Boolean(erro)
  return (
    <main className="tela">
      <div className="rolagem carregando" role="status">
        <LogoDeitada />
        <Esperando erro={erro} />
        {falhando && (
          <Link className="botao-texto" to="/">
            Voltar ao início
          </Link>
        )}
      </div>
    </main>
  )
}
