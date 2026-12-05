// Contas sobre os jogadores e os membros de um grupo, sem tocar no banco.
import { donoDoNome, nomesDe, normalizar, type Pessoa } from './apelidos.ts'

export interface JogadorDoGrupo extends Pessoa {
  divida: number
  mescladoEm?: string // juntado com outro jogador; os jogos antigos passam a ser dele
}

export type Papel = 'dono' | 'condutor' | 'ver'

export const NOME_DO_PAPEL: Record<Papel, string> = { dono: 'Dono', condutor: 'Condutor', ver: 'Só ver' }

/** Segue o caminho das junções até a pessoa de hoje. */
export function idPrincipal(jogadores: JogadorDoGrupo[], id: string): string {
  const vistos = new Set<string>()
  let atual = id
  while (!vistos.has(atual)) {
    vistos.add(atual)
    const destino = jogadores.find((j) => j.id === atual)?.mescladoEm
    if (!destino) break
    atual = destino
  }
  return atual
}

/** Os jogadores que aparecem nas listas, em ordem alfabética. */
export function jogadoresAtivos(jogadores: JogadorDoGrupo[]): JogadorDoGrupo[] {
  return jogadores.filter((j) => !j.mescladoEm).sort((a, b) => a.nome.localeCompare(b.nome, 'pt-BR'))
}

/** Quantos jogos cada pessoa tem, já somando os duplicados juntados. */
export function jogosPorJogador(jogadores: JogadorDoGrupo[], jogos: { jogadores: { id: string }[] }[]): Map<string, number> {
  const total = new Map<string, number>()
  for (const jogo of jogos) {
    for (const id of new Set(jogo.jogadores.map((j) => idPrincipal(jogadores, j.id)))) {
      total.set(id, (total.get(id) ?? 0) + 1)
    }
  }
  return total
}

/** Os apelidos da pessoa que fica, somados aos nomes da pessoa que sai, sem repetir. */
export function apelidosJuntos(principal: Pessoa, outro: Pessoa): string[] {
  const vistos = new Set([normalizar(principal.nome)])
  return [...principal.apelidos, ...nomesDe(outro)].filter((nome) => {
    const chave = normalizar(nome)
    if (vistos.has(chave)) return false
    vistos.add(chave)
    return true
  })
}

/** Explica por que um nome ou apelido não pode ser usado. Vazio quando pode. */
export function problemaNoNome(jogadores: JogadorDoGrupo[], nome: string, para?: JogadorDoGrupo): string {
  const limpo = nome.trim()
  if (!limpo) return 'O nome não pode ficar vazio.'
  const dono = donoDoNome(jogadoresAtivos(jogadores), limpo)
  if (!dono) return ''
  if (!para) return `"${limpo}" já é ${dono.nome}.`
  if (dono.id === para.id) return `${para.nome} já tem esse nome.`
  return `"${limpo}" já é de ${dono.nome}. Use outro, tipo "${limpo} ${para.nome.charAt(0)}".`
}

/** O último dono não sai nem se rebaixa sem passar o posto. */
export function ehOUnicoDono(donos: string[], uid: string): boolean {
  return donos.length === 1 && donos[0] === uid
}
