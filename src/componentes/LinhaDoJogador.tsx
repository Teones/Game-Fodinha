import { podeComecarADever, VIDAS, type Jogador } from '../jogo/regras.ts'
import { Coracao } from './Icone.tsx'
import { Trofeus } from './Trofeus.tsx'

interface Props {
  jogador: Jogador
  comeca: boolean
  daCartas: boolean
  dourado: boolean // tem o troféu de líder
  aoTocarCoracao: (coracao: number) => void
  aoMudarDivida: (quanto: number) => void
}

export function LinhaDoJogador({ jogador, comeca, daCartas, dourado, aoTocarCoracao, aoMudarDivida }: Props) {
  if (!jogador.vivo) {
    return (
      <div className="jogador morto">
        <div className="jogador-quem">
          <span className="jogador-nome">{jogador.nome}</span>
          <Trofeus quantos={jogador.trofeus} dourado={dourado} pequeno />
        </div>
        <span>
          {jogador.divida > 0 && <span className="deve">💩 Deve {jogador.divida}</span>}
          Eliminado
        </span>
      </div>
    )
  }

  const restam = jogador.vidas - jogador.marcadas
  return (
    <div className={comeca ? 'jogador comeca' : 'jogador'}>
      <div className="jogador-quem">
        {daCartas && <span className="da-cartas">DÁ AS CARTAS</span>}
        <span className="jogador-nome">{jogador.nome}</span>
        {comeca && <span className="so-leitor">começa a rodada</span>}
        <Trofeus quantos={jogador.trofeus} dourado={dourado} />
      </div>
      <span className="restam">{restam}</span>
      <div className="jogador-vidas">
        <div className="coracoes">
          {Array.from({ length: VIDAS }, (_, i) => {
            const tem = i < jogador.vidas
            const cheio = i < restam
            return (
              <button
                key={i}
                disabled={!tem}
                onClick={() => aoTocarCoracao(i)}
                aria-label={!tem ? 'vida já perdida' : cheio ? `${jogador.nome}: marcar vida perdida` : `${jogador.nome}: desmarcar vida`}
              >
                <Coracao preenchido={cheio ? '#e0402f' : 'none'} traco={tem ? '#e0402f' : '#7f776f'} />
              </button>
            )
          })}
        </div>
        {podeComecarADever(jogador) && (
          <button className="dever" onClick={() => aoMudarDivida(1)}>
            💩 Dever vida
          </button>
        )}
        {jogador.divida > 0 && (
          <span className="divida">
            <span className="deve">
              💩 Deve <b>{jogador.divida}</b>
            </span>
            <button aria-label={`${jogador.nome}: dever uma vida a menos`} onClick={() => aoMudarDivida(-1)}>
              −
            </button>
            <button className="mais" aria-label={`${jogador.nome}: dever uma vida a mais`} onClick={() => aoMudarDivida(1)}>
              +
            </button>
          </span>
        )}
      </div>
    </div>
  )
}
