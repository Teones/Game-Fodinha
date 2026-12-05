// Reconhecimento de nomes e apelidos. Ranking e dívidas são da pessoa, não do nome.

export interface Pessoa {
  id: string
  nome: string
  apelidos: string[]
}

export const TAMANHO_DO_NOME = 14
const DISTANCIA_PARECIDA = 2

/** Sem acento, sem maiúscula e sem espaços sobrando. */
export function normalizar(texto: string): string {
  return texto.normalize('NFD').replace(/\p{Diacritic}/gu, '').trim().replace(/\s+/g, ' ').toLowerCase()
}

export function comInicialMaiuscula(texto: string): string {
  const limpo = texto.trim()
  return limpo.charAt(0).toUpperCase() + limpo.slice(1)
}

/** Quantas letras é preciso trocar, tirar ou pôr para ir de um texto ao outro. */
export function distancia(a: string, b: string): number {
  let linha = Array.from({ length: b.length + 1 }, (_, j) => j)
  for (let i = 1; i <= a.length; i++) {
    const nova = [i]
    for (let j = 1; j <= b.length; j++) {
      const troca = a[i - 1] === b[j - 1] ? 0 : 1
      nova[j] = Math.min(linha[j] + 1, nova[j - 1] + 1, linha[j - 1] + troca)
    }
    linha = nova
  }
  return linha[b.length]
}

export function nomesDe(pessoa: Pessoa): string[] {
  return [pessoa.nome, ...pessoa.apelidos]
}

/** De quem é este nome ou apelido. Um apelido pertence a uma só pessoa no grupo. */
export function donoDoNome<T extends Pessoa>(pessoas: T[], texto: string, ignorarId?: string): T | undefined {
  const procurado = normalizar(texto)
  return pessoas.find((p) => p.id !== ignorarId && nomesDe(p).some((n) => normalizar(n) === procurado))
}

export interface Sugestao<T> {
  pessoa: T
  nome: string // o nome ou apelido que combinou
}

/** Quem tem um nome que começa com o texto, ou o contém. */
export function sugestoes<T extends Pessoa>(pessoas: T[], texto: string): Sugestao<T>[] {
  const procurado = normalizar(texto)
  if (!procurado) return []
  return pessoas.flatMap((pessoa) => {
    const nomes = nomesDe(pessoa)
    const nome =
      nomes.find((n) => normalizar(n) === procurado) ??
      nomes.find((n) => normalizar(n).startsWith(procurado)) ??
      nomes.find((n) => normalizar(n).includes(procurado))
    return nome ? [{ pessoa, nome }] : []
  })
}

export type Reconhecimento<T> =
  | { tipo: 'vazio' }
  | { tipo: 'conhecido'; pessoa: T; nome: string }
  | { tipo: 'desconhecido'; parecido?: T }

export function reconhecer<T extends Pessoa>(pessoas: T[], texto: string): Reconhecimento<T> {
  const procurado = normalizar(texto)
  if (procurado.length === 0) return { tipo: 'vazio' }

  const dono = donoDoNome(pessoas, texto)
  if (dono) return { tipo: 'conhecido', pessoa: dono, nome: nomesDe(dono).find((n) => normalizar(n) === procurado)! }
  if (procurado.length < 2) return { tipo: 'vazio' }

  let parecido: T | undefined
  // A distância também precisa ser menor que o texto, senão nomes curtos combinam com qualquer um.
  let menor = Math.min(DISTANCIA_PARECIDA, procurado.length - 1) + 1
  for (const pessoa of pessoas) {
    for (const nome of nomesDe(pessoa)) {
      const d = distancia(normalizar(nome), procurado)
      if (d < menor) {
        menor = d
        parecido = pessoa
      }
    }
  }
  return { tipo: 'desconhecido', parecido }
}
