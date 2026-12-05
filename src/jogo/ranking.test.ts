import { describe, expect, it } from 'vitest'
import { jogadoresDoHistorico } from './avulso.ts'
import { calcularRanking, filtrarJogos, nomePrincipal, periodos, type JogoDoRanking } from './ranking.ts'

const pessoa = (id: string, nome: string, mescladoEm?: string) => ({ id, nome, apelidos: [], divida: 0, mescladoEm })
const jogadores = [pessoa('a', 'Ana'), pessoa('b', 'Bruno'), pessoa('c', 'Carla'), pessoa('x', 'Brunão', 'b')]

function jogo(id: string, data: string, trofeus: Record<string, number>, vencedores: string[], contaNoRanking = true): JogoDoRanking {
  return {
    id, data: `${data}T22:00:00`, vencedores, contaNoRanking,
    jogadores: Object.entries(trofeus).map(([j, t]) => ({ id: j, nomeUsado: j.toUpperCase(), trofeus: t, dividaInicial: 0, dividaFinal: 0 })),
  }
}

const jogos = [
  jogo('1', '2026-11-07', { a: 2, b: 0, c: 0 }, ['a']),
  jogo('2', '2026-12-02', { x: 2, a: 0 }, ['x']),
  jogo('3', '2025-03-01', { b: 1, c: 1 }, ['b', 'c']),
  jogo('4', '2026-12-03', { c: 5 }, ['c'], false),
]
const hoje = new Date('2026-12-05T12:00:00')
const ids = (periodo: Parameters<typeof filtrarJogos>[2], com: string[] = []) => filtrarJogos(jogos, jogadores, periodo, com, hoje).map((j) => j.id)

describe('ranking', () => {
  it('ordena por vitórias e depois troféus, somando quem foi juntado', () => {
    const linhas = calcularRanking(jogos, jogadores)
    expect(linhas.map((l) => [l.nome, l.vitorias, l.trofeus, l.jogos, l.taxa])).toEqual([
      ['Bruno', 2, 3, 3, 67],
      ['Ana', 1, 2, 2, 50],
      ['Carla', 1, 1, 2, 50],
    ])
  })

  it('jogo fora da regra não mexe no ranking', () => {
    expect(calcularRanking([jogos[3]], jogadores)).toEqual([])
  })

  it('quem foi removido sai do ranking mas continua no histórico', () => {
    const sem = jogadores.filter((p) => p.id !== 'c')
    expect(calcularRanking(jogos, sem).map((l) => l.nome)).toEqual(['Bruno', 'Ana'])
    expect(nomePrincipal(sem, jogos[0].jogadores[2])).toBe('C')
  })

  it('filtra por período', () => {
    expect(ids('tudo')).toEqual(['4', '2', '1', '3'])
    expect(ids('ano')).toEqual(['4', '2', '1'])
    expect(ids('mes')).toEqual(['4', '2'])
    expect(ids('mesPassado')).toEqual(['1'])
    expect(periodos(new Date('2027-01-10T12:00:00')).map((p) => p.nome)).toEqual(['Tudo', '2027', 'Jan/2027', 'Dez/2026'])
  })

  it('com quem: só jogos em que todos os marcados estavam', () => {
    expect(ids('tudo', ['a', 'b'])).toEqual(['2', '1'])
  })

  it('no avulso, usa o jeito mais recente de escrever o nome', () => {
    const r = (data: string, nomeUsado: string) => ({ id: data, data, vencedores: [], jogadores: [{ id: 'joao', nomeUsado, trofeus: 0, dividaInicial: 0, dividaFinal: 0 }] })
    expect(jogadoresDoHistorico([r('2026-02-01', 'João'), r('2026-01-01', 'joao')], {})).toEqual([{ id: 'joao', nome: 'João', apelidos: [], divida: 0 }])
  })
})
