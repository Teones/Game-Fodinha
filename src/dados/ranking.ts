// De onde vêm os jogos do ranking: do grupo escolhido ou, sem grupo, deste celular.
import { jogadoresDoHistorico } from '../jogo/avulso.ts'
import { useGrupoEscolhido, useJogadores, useJogos } from './aoVivo.ts'
import { useConta } from './auth.ts'
import { useDividasAvulsas, useHistoricoAvulso } from './jogoAtual.ts'

export function useDadosDoRanking() {
  const conta = useConta()
  const { grupos, grupo, erro: erroDosGrupos } = useGrupoEscolhido()
  const { dados: doGrupo, erro: erroDosJogos } = useJogos(grupo?.id ?? null)
  const { dados: jogadoresDoGrupo, erro: erroDosJogadores } = useJogadores(grupo?.id ?? null)
  const historico = useHistoricoAvulso()
  const dividas = useDividasAvulsas()

  if (conta && (grupo || !grupos)) {
    return { conta, grupo, jogos: doGrupo, jogadores: jogadoresDoGrupo, erro: erroDosGrupos ?? erroDosJogos ?? erroDosJogadores }
  }
  return {
    conta,
    grupo: undefined,
    erro: undefined,
    jogos: historico.map((r) => ({ ...r, contaNoRanking: true, minJogadores: 0, criadoPor: '', criadoEm: r.data })),
    jogadores: jogadoresDoHistorico(historico, dividas),
  }
}
