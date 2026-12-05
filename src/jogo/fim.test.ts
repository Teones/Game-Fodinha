import { describe, expect, it } from 'vitest'
import { contaNoRanking, montarResultado, temEmpate, textosDoFim, type Desempate } from './fim.ts'
import { novaPartida, type Partida } from './regras.ts'

function partida(...trofeus: number[]): Partida {
  const p = novaPartida(['Ana', 'Bruno', 'Carla'].map((n) => ({ id: n, nome: n, divida: 0 })), 0)
  return { ...p, jogadores: p.jogadores.map((j, i) => ({ ...j, trofeus: trofeus[i], divida: i })) }
}
const fechar = (p: Partida, d?: Desempate) => montarResultado(p, 'x', '2026-01-01T21:00:00Z', d)

describe('fim do jogo', () => {
  it('o rei é quem tem mais troféus', () => {
    const r = fechar(partida(2, 1, 0))
    expect(r.vencedores).toEqual(['Ana'])
    expect(textosDoFim(r).titulo).toBe('Ana é o rei do jogo com 2 troféus.')
    expect(r.jogadores.map((j) => j.dividaFinal)).toEqual([0, 1, 2])
  })

  it('empate com vitória dupla', () => {
    expect(temEmpate(partida(1, 1, 0))).toBe(true)
    const r = fechar(partida(1, 1, 0), 'dupla')
    expect(r.vencedores).toEqual(['Ana', 'Bruno'])
    expect(textosDoFim(r)).toMatchObject({ chamada: 'VITÓRIA DUPLA', titulo: 'Ana e Bruno são reis do jogo com 1 troféu.' })
  })

  it('empate sem vencedor', () => {
    const r = fechar(partida(2, 2, 0), 'nenhum')
    expect(r.vencedores).toEqual([])
    expect(textosDoFim(r).frase).toBe('Vocês são todos uns merdas.')
  })

  it('ninguém com troféu: ninguém é rei', () => {
    expect(temEmpate(partida(0, 0, 0))).toBe(false)
    const r = fechar(partida(0, 0, 0))
    expect(r.vencedores).toEqual([])
    expect(textosDoFim(r).titulo).toBe('Jogo encerrado e ninguém levou troféu.')
  })

  it('conta no ranking a partir do mínimo', () => {
    expect(contaNoRanking(3, 4)).toBe(false)
    expect(contaNoRanking(4, 4)).toBe(true)
  })
})
