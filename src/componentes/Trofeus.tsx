import { iconesDeTrofeu } from '../jogo/trofeus.ts'
import { contar } from '../jogo/texto.ts'
import { Icone } from './Icone.tsx'

export function Trofeus({ quantos, dourado, pequeno }: { quantos: number; dourado: boolean; pequeno?: boolean }) {
  if (quantos <= 0) return null
  const { icones, vezes } = iconesDeTrofeu(quantos)
  const classes = ['trofeus', dourado && 'dourado', pequeno && 'pequeno'].filter(Boolean).join(' ')
  return (
    <span className={classes} role="img" aria-label={contar(quantos, 'troféu', 'troféus')}>
      {Array.from({ length: icones }, (_, i) => (
        <Icone key={i} nome="trofeu" tamanho={pequeno ? 16 : 18} traco={2} />
      ))}
      {vezes}
    </span>
  )
}
