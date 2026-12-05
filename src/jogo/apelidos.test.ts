import { describe, expect, it } from 'vitest'
import { distancia, donoDoNome, normalizar, reconhecer, sugestoes } from './apelidos.ts'

const pessoas = [
  { id: 'r', nome: 'Rafa', apelidos: ['Nino', 'Rafão'] },
  { id: 'b', nome: 'Bruno', apelidos: ['Bruninho'] },
  { id: 'e', nome: 'Edu', apelidos: [] },
]

describe('nomes e apelidos', () => {
  it('ignora acento, maiúscula e espaços', () => {
    expect(normalizar('  RAFÃO ')).toBe('rafao')
  })

  it('reconhece o apelido e mostra o jeito certo de escrever', () => {
    expect(reconhecer(pessoas, 'nino')).toMatchObject({ tipo: 'conhecido', nome: 'Nino', pessoa: { nome: 'Rafa' } })
    expect(reconhecer(pessoas, 'rafao')).toMatchObject({ tipo: 'conhecido', nome: 'Rafão' })
  })

  it('parecido pergunta quem é', () => {
    expect(reconhecer(pessoas, 'Brno')).toMatchObject({ tipo: 'desconhecido', parecido: { nome: 'Bruno' } })
    expect(reconhecer(pessoas, 'Brnuo')).toMatchObject({ parecido: { nome: 'Bruno' } })
  })

  it('muito diferente não chuta ninguém', () => {
    expect(reconhecer(pessoas, 'Marcos')).toEqual({ tipo: 'desconhecido', parecido: undefined })
    expect(reconhecer(pessoas, 'Lu')).toEqual({ tipo: 'desconhecido', parecido: undefined })
  })

  it('uma letra só ainda não é nada', () => {
    expect(reconhecer(pessoas, 'x')).toEqual({ tipo: 'vazio' })
  })

  it('um nome pertence a uma pessoa só', () => {
    expect(donoDoNome(pessoas, 'NINO')?.id).toBe('r')
    expect(donoDoNome(pessoas, 'nino', 'r')).toBeUndefined()
  })

  it('sugere por começo ou pedaço do nome', () => {
    expect(sugestoes(pessoas, 'ni').map((s) => [s.nome, s.pessoa.nome])).toEqual([['Nino', 'Rafa'], ['Bruninho', 'Bruno']])
  })

  it('mede a distância entre dois textos', () => {
    expect(distancia('bruno', 'bruno')).toBe(0)
    expect(distancia('bruno', 'bruna')).toBe(1)
    expect(distancia('', 'abc')).toBe(3)
  })
})
