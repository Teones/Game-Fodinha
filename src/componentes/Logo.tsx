// Logo D4: trevo cortado na diagonal, um 4 no canto e o ouros no pingo do i.
import { useId } from 'react'

function Trevo({ id }: { id: string }) {
  const trevo = (
    <>
      <circle cx="320" cy="170" r="62" />
      <circle cx="250" cy="262" r="62" />
      <circle cx="390" cy="262" r="62" />
      <circle cx="320" cy="238" r="40" />
      <path d="M320,230 L296,350 L344,350Z" />
    </>
  )
  return (
    <>
      <defs>
        <clipPath id={`${id}-cima`}>
          <polygon points="170,60 480,60 480,215 170,300" />
        </clipPath>
        <clipPath id={`${id}-baixo`}>
          <polygon points="170,300 480,215 480,420 170,420" />
        </clipPath>
      </defs>
      <g fill="#141210" clipPath={`url(#${id}-cima)`}>
        {trevo}
      </g>
      <g transform="translate(14 12)">
        <g fill="#141210" clipPath={`url(#${id}-baixo)`}>
          {trevo}
        </g>
      </g>
    </>
  )
}

const OUROS = 'M0,-50 L36,0 L0,50 L-36,0Z'
const LETRA = "'Space Grotesk', Arial, sans-serif"

/** A logo grande, dentro de um leque de cartas. */
export function LogoGrande() {
  const id = useId()
  return (
    <div className="logo-grande">
      <span className="logo-fundo-escuro" />
      <span className="logo-fundo-vermelho" />
      <div className="logo-carta">
        <svg viewBox="62 80 520 430" role="img" aria-label="Fodinha">
          <g transform="translate(-14 -6)">
            <text x="212" y="152" textAnchor="middle" fontFamily={LETRA} fontWeight="700" fontSize="66" fill="#141210">
              4
            </text>
            <Trevo id={id} />
            <line x1="176" y1="298" x2="478" y2="214" stroke="#e0402f" strokeWidth="7" strokeLinecap="round" />
            <g transform="translate(508 284) rotate(17)">
              <rect x="-37" y="-104" width="74" height="104" rx="11" fill="#fff" stroke="#141210" strokeWidth="5" />
              <text x="0" y="-46" textAnchor="middle" fontFamily={LETRA} fontWeight="700" fontSize="54" fill="#e0402f">
                4
              </text>
              <path d={OUROS} transform="translate(0 -20) scale(0.3)" fill="#e0402f" />
            </g>
          </g>
          <text y="486" textAnchor="middle" fontFamily={LETRA} fontWeight="700" fontSize="112" fill="#141210">
            {[...'fodınha'].map((letra, i) => (
              <tspan key={i} x={[109.4, 167.1, 239.4, 294.8, 349.1, 420.2, 490.2][i]}>
                {letra}
              </tspan>
            ))}
          </text>
          <path d={OUROS} transform="translate(294.8 398.6) scale(0.27)" fill="#e0402f" />
        </svg>
      </div>
    </div>
  )
}

/** A logo deitada, para o cabeçalho das telas internas. */
export function LogoDeitada() {
  const id = useId()
  return (
    <div className="logo-deitada">
      <svg viewBox="176 100 310 260" width="30" height="25" aria-hidden="true">
        <Trevo id={id} />
        <line x1="176" y1="298" x2="478" y2="214" stroke="#e0402f" strokeWidth="12" strokeLinecap="round" />
      </svg>
      <span>fodinha</span>
    </div>
  )
}
