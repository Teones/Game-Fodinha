import { useConexao } from '../dados/conexao.ts'
import { SemConexao } from './SemConexao.tsx'

/** "Carregando…" enquanto há esperança; o aviso quando o banco não responde ou a leitura falha. */
export function Esperando({ erro }: { erro?: string }) {
  const { falhando } = useConexao()
  return erro || falhando ? <SemConexao /> : <span className="fraco centro">Carregando…</span>
}
