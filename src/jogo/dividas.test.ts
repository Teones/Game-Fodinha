import { describe, expect, it } from 'vitest'
import { dividaComPendentes, dividaDepois } from './dividas.ts'
import type { Resultado } from './fim.ts'

const jogo = (dividaInicial: number, dividaFinal: number): Resultado => ({
  id: 'x', data: '', vencedores: [], jogadores: [{ id: 'a', nomeUsado: 'Ana', trofeus: 0, dividaInicial, dividaFinal }],
})

describe('dívidas do grupo', () => {
  it('aplica só a diferença do jogo', () => {
    expect(dividaDepois(2, 2, 0)).toBe(0)
    expect(dividaDepois(2, 2, 3)).toBe(3)
  })

  it('respeita o perdão dado durante o jogo, sem ficar negativa', () => {
    expect(dividaDepois(0, 2, 1)).toBe(0)
    expect(dividaDepois(0, 0, 1)).toBe(1)
  })

  it('soma os jogos que ainda não foram enviados', () => {
    expect(dividaComPendentes(1, 'a', [jogo(1, 3), jogo(3, 0)])).toBe(0)
    expect(dividaComPendentes(1, 'b', [jogo(1, 3)])).toBe(1)
  })
})
