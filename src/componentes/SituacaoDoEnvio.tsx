// Para onde foi o resultado do jogo.
import type { JogoEncerrado } from '../dados/jogoAtual.ts'
import { Situacao } from './Situacao.tsx'

export function SituacaoDoEnvio(_props: { fim: JogoEncerrado }) {
  return (
    <Situacao tom="neutro" titulo="Jogo avulso">
      <span>Não foi pra nenhum grupo. As dívidas ficam guardadas só neste celular.</span>
    </Situacao>
  )
}
