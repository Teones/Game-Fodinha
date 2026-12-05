// Um nome que o grupo não conhece: é apelido de alguém ou é gente nova?
import { useState } from 'react'
import type { JogadorDoGrupo } from '../jogo/grupo.ts'

interface Props {
  nome: string
  parecido?: JogadorDoGrupo
  pessoas: JogadorDoGrupo[]
  aoSerApelido: (pessoa: JogadorDoGrupo) => void
  aoSerNovo: () => void
}

export function NomeDesconhecido({ nome, parecido, pessoas, aoSerApelido, aoSerNovo }: Props) {
  const [escolhendo, setEscolhendo] = useState(false)
  return (
    <div className="cartao desconhecido">
      <span>
        Não conheço <b>"{nome}"</b> neste grupo.
      </span>
      {parecido && (
        <button className="botao principal compacto" onClick={() => aoSerApelido(parecido)}>
          É {parecido.nome}? Salvar como apelido
        </button>
      )}
      <button className="botao" onClick={aoSerNovo}>
        Pessoa nova no grupo
      </button>
      <button className="botao" aria-expanded={escolhendo} onClick={() => setEscolhendo(!escolhendo)}>
        Apelido de outra pessoa…
      </button>
      {escolhendo && (
        <>
          <span className="fraco">"{nome}" é apelido de quem?</span>
          <div className="pilulas">
            {pessoas.map((p) => (
              <button className="pilula" key={p.id} onClick={() => aoSerApelido(p)}>
                {p.nome}
              </button>
            ))}
          </div>
        </>
      )}
    </div>
  )
}
