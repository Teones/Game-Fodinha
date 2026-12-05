// Quem conduziu perdeu o acesso ao grupo: o resultado fica no celular até o dono registrar.
import { baixarJson } from '../dados/baixar.ts'
import { arquivoDoResultado } from '../dados/copia.ts'
import { marcarNaFila, tirarDaFila, type Pendente } from '../dados/fila.ts'
import { juntarNomes } from '../jogo/fim.ts'
import { BotaoDoisToques } from './BotaoDoisToques.tsx'
import { Situacao } from './Situacao.tsx'

export function ResultadoPreso({ pendente }: { pendente: Pendente }) {
  const { resultado, grupoNome } = pendente
  const reis = resultado.jogadores.filter((j) => resultado.vencedores.includes(j.id)).map((j) => j.nomeUsado)
  const dia = new Date(resultado.data).toLocaleDateString('pt-BR')
  return (
    <Situacao tom="problema" titulo="Peça pro dono registrar">
      <span>
        Você não pode mais conduzir jogos em {grupoNome}. O jogo de {dia} ({reis.length ? `rei: ${juntarNomes(reis)}` : 'sem rei'}) ficou
        guardado só neste celular.
      </span>
      <button className="botao" onClick={() => baixarJson(`fodinha-resultado-${resultado.data.slice(0, 10)}.json`, arquivoDoResultado(pendente))}>
        Baixar arquivo pra mandar ao dono
      </button>
      <div className="linha">
        <button className="botao estica" onClick={() => marcarNaFila(resultado.id, 'esperando')}>
          Tentar de novo
        </button>
        <BotaoDoisToques className="botao perigo estica" confirmacao="Apagar mesmo?" aoConfirmar={() => tirarDaFila(resultado.id)}>
          Apagar daqui
        </BotaoDoisToques>
      </div>
    </Situacao>
  )
}
