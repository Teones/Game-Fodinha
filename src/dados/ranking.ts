// De onde vêm os jogos do ranking: do grupo escolhido ou, sem grupo, deste celular.
import { jogadoresDoHistorico } from '../jogo/avulso.ts'
import { useGrupoEscolhido, useJogadores, useJogos } from './aoVivo.ts'
import { useConta } from './auth.ts'
import { useDividasAvulsas, useHistoricoAvulso } from './jogoAtual.ts'

export function useDadosDoRanking() {
  const conta = useConta()
  const { grupos, grupo } = useGrupoEscolhido()
  const doGrupo = useJogos(grupo?.id ?? null).dados
  const jogadoresDoGrupo = useJogadores(grupo?.id ?? null).dados
  const historico = useHistoricoAvulso()
  const dividas = useDividasAvulsas()

  if (conta && (grupo || !grupos)) {
    return { conta, grupo, jogos: doGrupo, jogadores: jogadoresDoGrupo }
  }
  return {
    conta,
    grupo: undefined,
    jogos: historico.map((r) => ({ ...r, contaNoRanking: true, minJogadores: 0, criadoPor: '', criadoEm: r.data })),
    jogadores: jogadoresDoHistorico(historico, dividas),
  }
}
