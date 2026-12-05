// Cartas em leque, viram, embaralham e a do topo revela quem começa.
import { useEffect, useRef, useState } from 'react'
import { Cabecalho } from './Cabecalho.tsx'
import './Sorteio.css'

type Fase = 'leque' | 'monte' | 'embaralha' | 'revela'

interface Props {
  nomes: string[]
  aoVoltar: () => void
  aoComecar: (primeiro: number) => void
}

function posicaoDaCarta(i: number, total: number, fase: Fase, passo: number, sorteado: number) {
  const tremida = ((i * 37) % 7) - 3
  if (fase === 'leque') {
    const abertura = Math.min(110, total * 16)
    const angulo = -abertura / 2 + (abertura * i) / (total - 1)
    const r = (angulo * Math.PI) / 180
    const x = Math.round(190 * Math.sin(r))
    const y = Math.round(190 * (1 - Math.cos(r)) - 30)
    return { transform: `translate(${x}px, ${y}px) rotate(${angulo}deg) rotateY(0deg)`, zIndex: i, opacity: 1, duracao: 650 }
  }
  if (fase === 'embaralha') {
    const lado = (i + passo) % 2 === 0 ? 1 : -1
    const sai = (i * 3 + passo) % 3 !== 0
    return {
      transform: `translate(${sai ? lado * 72 : 0}px, ${sai ? -8 : 0}px) rotate(${lado * 6 + tremida}deg) rotateY(180deg)`,
      zIndex: (i * 7 + passo * 5) % total,
      opacity: 1,
      duracao: 240,
    }
  }
  if (fase === 'revela' && i === sorteado) {
    return { transform: 'translate(0px, -30px) scale(1.45) rotate(0deg) rotateY(0deg)', zIndex: 50, opacity: 1, duracao: 800 }
  }
  return {
    transform: `translate(${i * 0.6}px, ${i === sorteado ? -total * 1.6 : -i * 1.4}px) rotate(${tremida}deg) rotateY(180deg)`,
    zIndex: i === sorteado ? 40 : i,
    opacity: fase === 'revela' ? 0.35 : 1,
    duracao: 650,
  }
}

export function Sorteio({ nomes, aoVoltar, aoComecar }: Props) {
  const [estado, setEstado] = useState<{ fase: Fase; passo: number; sorteado: number }>({ fase: 'leque', passo: 0, sorteado: 0 })
  const relogios = useRef<number[]>([])

  const parar = () => relogios.current.forEach(clearTimeout)
  useEffect(() => parar, [])

  function sortear() {
    parar()
    const sorteado = Math.floor(Math.random() * nomes.length)
    const depois = (ms: number, fase: Fase, passo = 0) =>
      window.setTimeout(() => setEstado({ fase, passo, sorteado }), ms)
    setEstado({ fase: 'monte', passo: 0, sorteado })
    const embaralhadas = Array.from({ length: 7 }, (_, k) => depois(800 + k * 280, 'embaralha', k + 1))
    relogios.current = [...embaralhadas, depois(2760, 'monte'), depois(3260, 'revela')]
  }

  const { fase, passo, sorteado } = estado
  const rodando = fase === 'monte' || fase === 'embaralha'
  const vencedor = nomes[sorteado]
  const titulo = fase === 'revela' ? `${vencedor} começa!` : rodando ? 'Embaralhando…' : 'Quem começa?'
  const sub =
    fase === 'revela'
      ? `${vencedor} dá as cartas primeiro. Depois segue a ordem da mesa.`
      : rodando
        ? 'Sem roubo. O app não aceita propina.'
        : 'Toque em sortear. As cartas viram, embaralham e a do topo decide.'

  return (
    <main className="tela">
      <Cabecalho aoVoltar={aoVoltar} rotuloVoltar="Voltar aos jogadores" />
      <div className="sorteio-texto" aria-live="polite">
        <h1>{titulo}</h1>
        <p>{sub}</p>
      </div>
      <div className="sorteio-palco">
        {nomes.map((nome, i) => {
          const { duracao, ...posicao } = posicaoDaCarta(i, nomes.length, fase, passo, sorteado)
          return (
            <div key={i} className="carta" style={{ ...posicao, transitionDuration: `${duracao}ms, 400ms` }}>
              <div className="face frente">
                <span className="carta-numero">{i + 1}</span>
                <span className="carta-inicial">{nome.charAt(0)}</span>
                <span className="carta-nome">{nome}</span>
              </div>
              <div className="face verso" />
            </div>
          )
        })}
      </div>
      <div className="sorteio-botoes">
        {fase === 'leque' && (
          <button className="botao principal" onClick={sortear}>
            Sortear!
          </button>
        )}
        {rodando && (
          <button className="botao principal apagado" disabled>
            Embaralhando…
          </button>
        )}
        {fase === 'revela' && (
          <>
            <button className="botao principal" onClick={() => aoComecar(sorteado)}>
              Começar o jogo
            </button>
            <button className="botao" onClick={sortear}>
              Sortear de novo
            </button>
          </>
        )}
      </div>
    </main>
  )
}
