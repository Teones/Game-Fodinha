import { describe, expect, it } from 'vitest'
import { iconesDeTrofeu, trofeuDourado } from './trofeus.ts'

describe('troféus no cartão', () => {
  it.each([
    [0, 0, ''],
    [1, 1, ''],
    [2, 2, ''],
    [3, 3, ''],
    [4, 1, 'x4'],
    [7, 1, 'x7'],
  ])('%i troféu(s): %i ícone(s) "%s"', (trofeus, icones, vezes) => {
    expect(iconesDeTrofeu(trofeus)).toEqual({ icones, vezes })
  })

  const mesa = (...trofeus: number[]) => trofeus.map((t) => ({ trofeus: t, vivo: true }))
  const dourados = (m: { trofeus: number; vivo: boolean }[]) => m.map((j) => trofeuDourado(j, m))

  it('só o líder fica dourado', () => {
    expect(dourados(mesa(3, 1, 0))).toEqual([true, false, false])
  })

  it('no empate no topo, todos os empatados ficam dourados', () => {
    expect(dourados(mesa(2, 2, 1))).toEqual([true, true, false])
  })

  it('sem troféu ninguém fica dourado', () => {
    expect(dourados(mesa(0, 0, 0))).toEqual([false, false, false])
  })

  it('líder eliminado na etapa fica cinza, e os outros não herdam o dourado', () => {
    expect(dourados([{ trofeus: 3, vivo: false }, { trofeus: 1, vivo: true }])).toEqual([false, false])
  })
})
