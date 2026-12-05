// Para onde foi o resultado do jogo.
import { Link } from 'react-router-dom'
import { useFila } from '../dados/fila.ts'
import type { JogoEncerrado } from '../dados/jogoAtual.ts'
import { contaNoRanking } from '../jogo/fim.ts'
import { ResultadoPreso } from './ResultadoPreso.tsx'
import { Situacao } from './Situacao.tsx'
import { useComInternet } from './useComInternet.ts'

export function SituacaoDoEnvio({ fim }: { fim: JogoEncerrado }) {
  const fila = useFila()
  const comInternet = useComInternet()
  const { destino, resultado } = fim

  if (destino.tipo === 'avulso') {
    return (
      <Situacao tom="neutro" titulo="Jogo avulso">
        <span>Não foi pra nenhum grupo. As dívidas ficam guardadas só neste celular.</span>
      </Situacao>
    )
  }

  const pendente = fila.find((p) => p.resultado.id === resultado.id)
  if (pendente?.situacao === 'semAcesso') return <ResultadoPreso pendente={pendente} />
  if (pendente) {
    return (
      <Situacao tom="neutro" titulo={comInternet ? `Enviando pra ${destino.grupoNome}…` : 'Sem internet agora'}>
        <span>O resultado ficou guardado neste celular e vai pro grupo sozinho quando a conexão voltar. Não saia da conta até lá.</span>
      </Situacao>
    )
  }

  if (!contaNoRanking(resultado.jogadores.length, destino.minJogadores)) {
    return (
      <Situacao tom="atencao" titulo="Salvo, mas não conta no ranking">
        <span>
          Só {resultado.jogadores.length} do grupo na mesa, e a regra pede pelo menos {destino.minJogadores}. O jogo fica no
          histórico.
        </span>
      </Situacao>
    )
  }
  return (
    <Situacao tom="ok" titulo={`Salvo em ${destino.grupoNome}`}>
      <span>Resultado enviado. O ranking já mudou pra todo mundo do grupo.</span>
      <Link to="/ranking">Ver o ranking atualizado</Link>
    </Situacao>
  )
}
