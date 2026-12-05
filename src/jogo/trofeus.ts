// Como os troféus aparecem no cartão de cada jogador.

const MAXIMO_DE_ICONES = 3

/** Até 3 troféus, um ícone para cada; a partir de 4, um ícone só e o "x4". */
export function iconesDeTrofeu(trofeus: number): { icones: number; vezes: string } {
  if (trofeus > MAXIMO_DE_ICONES) return { icones: 1, vezes: `x${trofeus}` }
  return { icones: Math.max(0, trofeus), vezes: '' }
}

/** Dourado é de quem tem mais troféus (todos, se empatar). Eliminado na etapa fica sempre cinza. */
export function trofeuDourado(jogador: { trofeus: number; vivo: boolean }, mesa: { trofeus: number }[]): boolean {
  return jogador.vivo && jogador.trofeus > 0 && mesa.every((j) => j.trofeus <= jogador.trofeus)
}
