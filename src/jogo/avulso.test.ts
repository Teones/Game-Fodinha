import { describe, expect, it } from 'vitest'
import { atualizarDividas, participantesAvulsos, problemaNosNomes } from './avulso.ts'

describe('jogo avulso', () => {
  it('a dívida fica ligada ao nome, sem ligar para acento ou maiúscula', () => {
    const dividas = { joao: { nome: 'João', divida: 2 } }
    expect(participantesAvulsos(['JOAO ', 'Ana'], dividas).map((p) => p.divida)).toEqual([2, 0])
  })

  it('no fim, atualiza quem jogou e mantém quem faltou', () => {
    const dividas = { ana: { nome: 'Ana', divida: 1 }, edu: { nome: 'Edu', divida: 3 } }
    const novas = atualizarDividas(dividas, {
      id: 'x', data: '', vencedores: [],
      jogadores: [
        { id: 'ana', nomeUsado: 'Ana', trofeus: 0, dividaInicial: 1, dividaFinal: 0 },
        { id: 'bia', nomeUsado: 'Bia', trofeus: 0, dividaInicial: 0, dividaFinal: 2 },
      ],
    })
    expect(novas).toEqual({ edu: { nome: 'Edu', divida: 3 }, bia: { nome: 'Bia', divida: 2 } })
  })

  it('explica o que falta nos nomes', () => {
    expect(problemaNosNomes(['Ana', '', ''])).toBe('Faltam 2 nomes.')
    expect(problemaNosNomes(['Ana', 'ana', 'Bia'])).toBe('Tem dois "Ana". Use um apelido pra diferenciar.')
    expect(problemaNosNomes(['Ana', 'Edu', 'Bia'])).toBe('')
  })
})
