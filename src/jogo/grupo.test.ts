import { describe, expect, it } from 'vitest'
import { apelidosJuntos, ehOUnicoDono, idPrincipal, jogadoresAtivos, jogosPorJogador, problemaNoNome } from './grupo.ts'

const p = (id: string, nome: string, apelidos: string[] = [], mescladoEm?: string) => ({ id, nome, apelidos, divida: 0, mescladoEm })
const jogadores = [p('1', 'Bruno', ['Gordo']), p('2', 'Brunão', [], '1'), p('3', 'Bru', [], '2'), p('4', 'Ana')]

describe('jogadores do grupo', () => {
  it('segue as junções até a pessoa principal', () => {
    expect(idPrincipal(jogadores, '3')).toBe('1')
    expect(idPrincipal(jogadores, '4')).toBe('4')
  })

  it('não trava se duas junções se apontarem', () => {
    const ciclo = [p('a', 'A', [], 'b'), p('b', 'B', [], 'a')]
    expect(['a', 'b']).toContain(idPrincipal(ciclo, 'a'))
  })

  it('esconde os juntados e ordena por nome', () => {
    expect(jogadoresAtivos(jogadores).map((j) => j.nome)).toEqual(['Ana', 'Bruno'])
  })

  it('juntar soma os jogos, sem contar duas vezes o mesmo jogo', () => {
    const jogos = [{ jogadores: [{ id: '1' }, { id: '4' }] }, { jogadores: [{ id: '2' }, { id: '3' }] }]
    expect(jogosPorJogador(jogadores, jogos).get('1')).toBe(2)
  })

  it('os nomes de quem sai viram apelidos', () => {
    expect(apelidosJuntos(p('1', 'Bruno', ['Gordo']), p('2', 'Brunão', ['gordo', 'Bruno', 'Bru']))).toEqual(['Gordo', 'Brunão', 'Bru'])
  })

  it('um nome pertence a uma pessoa só', () => {
    expect(problemaNoNome(jogadores, 'gordo', jogadores[3])).toBe('"gordo" já é de Bruno. Use outro, tipo "gordo A".')
    expect(problemaNoNome(jogadores, 'ana')).toBe('"ana" já é Ana.')
    expect(problemaNoNome(jogadores, 'Lia')).toBe('')
  })

  it('sabe quem é o único dono', () => {
    expect(ehOUnicoDono(['a'], 'a')).toBe(true)
    expect(ehOUnicoDono(['a', 'b'], 'a')).toBe(false)
  })
})
