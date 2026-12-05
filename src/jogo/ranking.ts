// O ranking é calculado no aparelho, a partir dos jogos guardados.
import type { JogadorDoResultado } from './fim.ts'
import { idPrincipal, type JogadorDoGrupo } from './grupo.ts'

export interface JogoDoRanking {
  id: string
  data: string // ISO
  jogadores: JogadorDoResultado[]
  vencedores: string[]
  contaNoRanking: boolean
}

export interface Linha {
  id: string
  nome: string
  apelidos: string[]
  divida: number
  vitorias: number
  trofeus: number
  jogos: number
  taxa: number // % dos jogos em que foi rei
}

export type Periodo = 'tudo' | 'ano' | 'mes' | 'mesPassado'

const MESES = ['jan', 'fev', 'mar', 'abr', 'mai', 'jun', 'jul', 'ago', 'set', 'out', 'nov', 'dez']

export function dataCurta(iso: string): string {
  const d = new Date(iso)
  return `${d.getDate()} ${MESES[d.getMonth()]} ${d.getFullYear()}`
}

const nomeDoMes = (d: Date) => `${MESES[d.getMonth()].replace(/^./, (l) => l.toUpperCase())}/${d.getFullYear()}`

export function periodos(hoje: Date): { chave: Periodo; nome: string }[] {
  return [
    { chave: 'tudo', nome: 'Tudo' },
    { chave: 'ano', nome: String(hoje.getFullYear()) },
    { chave: 'mes', nome: nomeDoMes(hoje) },
    { chave: 'mesPassado', nome: nomeDoMes(new Date(hoje.getFullYear(), hoje.getMonth() - 1, 1)) },
  ]
}

function noPeriodo(iso: string, periodo: Periodo, hoje: Date): boolean {
  if (periodo === 'tudo') return true
  const d = new Date(iso)
  if (periodo === 'ano') return d.getFullYear() === hoje.getFullYear()
  const mes = new Date(hoje.getFullYear(), hoje.getMonth() - (periodo === 'mesPassado' ? 1 : 0), 1)
  return d.getFullYear() === mes.getFullYear() && d.getMonth() === mes.getMonth()
}

/** Os jogos do período em que todos os marcados estavam na mesa, do mais novo ao mais antigo. */
export function filtrarJogos<T extends JogoDoRanking>(jogos: T[], jogadores: JogadorDoGrupo[], periodo: Periodo, com: string[], hoje: Date): T[] {
  return jogos
    .filter((jogo) => {
      if (!noPeriodo(jogo.data, periodo, hoje)) return false
      const naMesa = new Set(jogo.jogadores.map((j) => idPrincipal(jogadores, j.id)))
      return com.every((id) => naMesa.has(id))
    })
    .sort((a, b) => b.data.localeCompare(a.data))
}

/** Ordem: vitórias, depois troféus. Vitória dupla conta para os dois. */
export function calcularRanking(jogos: JogoDoRanking[], jogadores: JogadorDoGrupo[]): Linha[] {
  const porId = new Map(jogadores.map((j) => [j.id, j]))
  const linhas = new Map<string, Linha>()
  for (const jogo of jogos) {
    if (!jogo.contaNoRanking) continue
    const vencedores = new Set(jogo.vencedores.map((id) => idPrincipal(jogadores, id)))
    const vistos = new Set<string>()
    for (const j of jogo.jogadores) {
      const id = idPrincipal(jogadores, j.id)
      const pessoa = porId.get(id)
      if (!pessoa) continue // quem foi removido sai do ranking
      let linha = linhas.get(id)
      if (!linha) {
        linha = { id, nome: pessoa.nome, apelidos: pessoa.apelidos, divida: pessoa.divida, vitorias: 0, trofeus: 0, jogos: 0, taxa: 0 }
        linhas.set(id, linha)
      }
      linha.trofeus += j.trofeus
      if (vistos.has(id)) continue
      vistos.add(id)
      linha.jogos++
      if (vencedores.has(id)) linha.vitorias++
    }
  }
  return [...linhas.values()]
    .map((l) => ({ ...l, taxa: Math.round((l.vitorias / l.jogos) * 100) }))
    .sort((a, b) => b.vitorias - a.vitorias || b.trofeus - a.trofeus || a.nome.localeCompare(b.nome, 'pt-BR'))
}

/** O nome principal de quem jogou; se a pessoa foi removida, o nome usado no dia. */
export function nomePrincipal(jogadores: JogadorDoGrupo[], j: JogadorDoResultado): string {
  const id = idPrincipal(jogadores, j.id)
  return jogadores.find((p) => p.id === id)?.nome ?? j.nomeUsado
}
