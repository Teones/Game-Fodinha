// A dívida muda pela diferença entre o começo e o fim de cada jogo.
import type { Resultado } from './fim.ts'

export function dividaDepois(atual: number, inicial: number, final: number): number {
  return Math.max(0, atual - inicial + final)
}

/** A dívida de hoje, contando os jogos que ainda estão na fila sem internet. */
export function dividaComPendentes(atual: number, id: string, pendentes: Resultado[]): number {
  return pendentes.reduce((divida, resultado) => {
    const j = resultado.jogadores.find((x) => x.id === id)
    return j ? dividaDepois(divida, j.dividaInicial, j.dividaFinal) : divida
  }, atual)
}
