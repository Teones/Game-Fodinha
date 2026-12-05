// Jogo sem grupo: as pessoas são reconhecidas pelo nome digitado, e tudo fica no celular.
import { normalizar } from './apelidos.ts'
import type { Resultado } from './fim.ts'
import { MAX_JOGADORES, MIN_JOGADORES, type Participante } from './regras.ts'

export interface Devedor {
  nome: string
  divida: number
}

/** Dívidas dos jogos avulsos, pela chave do nome. */
export type DividasAvulsas = Record<string, Devedor>

export function participantesAvulsos(nomes: string[], dividas: DividasAvulsas): Participante[] {
  return nomes.map((nome) => {
    const id = normalizar(nome)
    return { id, nome: nome.trim(), divida: dividas[id]?.divida ?? 0 }
  })
}

/** Quem jogou fica com a dívida do fim do jogo; quem não jogou continua como estava. */
export function atualizarDividas(dividas: DividasAvulsas, resultado: Resultado): DividasAvulsas {
  const novas = { ...dividas }
  for (const j of resultado.jogadores) {
    if (j.dividaFinal > 0) novas[j.id] = { nome: j.nomeUsado, divida: j.dividaFinal }
    else delete novas[j.id]
  }
  return novas
}

export function nomesRepetidos(nomes: string[]): string[] {
  const vistos = new Set<string>()
  const repetidos = new Set<string>()
  for (const nome of nomes.map(normalizar).filter(Boolean)) {
    if (vistos.has(nome)) repetidos.add(nome)
    vistos.add(nome)
  }
  return [...repetidos]
}

/** Mensagem para quando a lista de nomes ainda não dá um jogo. */
export function problemaNosNomes(nomes: string[]): string {
  const limpos = nomes.map((n) => n.trim())
  const repetido = nomesRepetidos(limpos)[0]
  if (repetido) {
    const escrito = limpos.find((n) => normalizar(n) === repetido)
    return `Tem dois "${escrito}". Use um apelido pra diferenciar.`
  }
  const vazios = limpos.filter((n) => !n).length
  if (vazios) return vazios === 1 ? 'Falta 1 nome.' : `Faltam ${vazios} nomes.`
  if (limpos.length < MIN_JOGADORES || limpos.length > MAX_JOGADORES) return `O jogo é de ${MIN_JOGADORES} a ${MAX_JOGADORES}.`
  return ''
}

/** Para o ranking dos jogos avulsos: cada nome é uma pessoa, escrito como na última vez. */
export function jogadoresDoHistorico(historico: Resultado[], dividas: DividasAvulsas) {
  const nomes = new Map<string, string>()
  const emOrdem = [...historico].sort((a, b) => a.data.localeCompare(b.data))
  emOrdem.forEach((r) => r.jogadores.forEach((j) => nomes.set(j.id, j.nomeUsado)))
  return [...nomes].map(([id, nome]) => ({ id, nome, apelidos: [] as string[], divida: dividas[id]?.divida ?? 0 }))
}
