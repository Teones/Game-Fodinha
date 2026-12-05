import { tentarDeNovo } from '../dados/conexao.ts'

export function SemConexao() {
  return (
    <div className="cartao sem-conexao" role="alert">
      <span>Não consegui conectar. Verifique a internet ou desative bloqueadores de anúncio para este site.</span>
      <button className="botao principal compacto" onClick={() => void tentarDeNovo()}>
        Tentar de novo
      </button>
    </div>
  )
}
