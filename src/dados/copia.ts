// Cópia do grupo em arquivo JSON (só o dono) e o arquivo de um resultado que ficou preso num celular.
import { getDocs, serverTimestamp, Timestamp, writeBatch, type Firestore } from 'firebase/firestore'
import type { JogadorDoGrupo } from '../jogo/grupo.ts'
import { refJogador, refJogadores, refJogo, refJogos, type Grupo } from './grupos.ts'
import type { Pendente } from './fila.ts'
import { lerJogo, registrarJogo, type JogoDoGrupo } from './jogos.ts'

export interface Copia {
  app: 'fodinha'
  tipo: 'copia'
  versao: 1
  feitaEm: string
  grupo: { nome: string; minJogadores: number }
  jogadores: JogadorDoGrupo[]
  jogos: JogoDoGrupo[]
}

export interface ArquivoDeResultado extends Omit<Pendente, 'situacao' | 'uid'> {
  app: 'fodinha'
  tipo: 'resultado'
  versao: 1
}

export function montarCopia(grupo: Grupo, jogadores: JogadorDoGrupo[], jogos: JogoDoGrupo[]): Copia {
  return {
    app: 'fodinha',
    tipo: 'copia',
    versao: 1,
    feitaEm: new Date().toISOString(),
    grupo: { nome: grupo.nome, minJogadores: grupo.minJogadores },
    jogadores,
    jogos,
  }
}

export function arquivoDoResultado({ grupoId, grupoNome, minJogadores, resultado }: Pendente): ArquivoDeResultado {
  return { app: 'fodinha', tipo: 'resultado', versao: 1, grupoId, grupoNome, minJogadores, resultado }
}

/** Confere se o texto é um arquivo do Fodinha. */
export function lerArquivo(texto: string): Copia | ArquivoDeResultado {
  const dados = JSON.parse(texto)
  const copia = dados?.tipo === 'copia' && Array.isArray(dados.jogadores) && Array.isArray(dados.jogos)
  const resultado = dados?.tipo === 'resultado' && Array.isArray(dados.resultado?.jogadores)
  if (dados?.app !== 'fodinha' || dados.versao !== 1 || !(copia || resultado)) throw new Error('Esse arquivo não é do Fodinha.')
  return dados
}

/** Devolve ao grupo o que estiver faltando. Não apaga nem troca nada do que já existe. */
export async function restaurarCopia(db: Firestore, grupoId: string, copia: Copia) {
  const [jogadores, jogos] = await Promise.all([getDocs(refJogadores(db, grupoId)), getDocs(refJogos(db, grupoId))])
  const temJogador = new Set(jogadores.docs.map((d) => d.id))
  const temJogo = new Set(jogos.docs.map((d) => lerJogo(d.id, d.data()).id))
  const faltamJogadores = copia.jogadores.filter((j) => !temJogador.has(j.id))
  const faltamJogos = copia.jogos.filter((j) => !temJogo.has(j.id))

  const escritas = [
    ...faltamJogadores.map((j) => ({
      ref: refJogador(db, grupoId, j.id),
      dados: { nome: j.nome, apelidos: j.apelidos, divida: j.divida, ...(j.mescladoEm && { mescladoEm: j.mescladoEm }) },
    })),
    ...faltamJogos.map((j) => ({
      ref: refJogo(db, grupoId, j.id),
      dados: {
        data: Timestamp.fromDate(new Date(j.data)),
        jogadores: j.jogadores,
        vencedores: j.vencedores,
        contaNoRanking: j.contaNoRanking,
        minJogadores: j.minJogadores,
        criadoPor: j.criadoPor,
        criadoEm: j.criadoEm ? Timestamp.fromDate(new Date(j.criadoEm)) : serverTimestamp(),
      },
    })),
  ]
  // Cada escrita faz as regras consultarem o grupo, por isso os lotes são pequenos.
  const TAMANHO_DO_LOTE = 200
  for (let i = 0; i < escritas.length; i += TAMANHO_DO_LOTE) {
    const lote = writeBatch(db)
    escritas.slice(i, i + TAMANHO_DO_LOTE).forEach((e) => lote.set(e.ref, e.dados))
    await lote.commit()
  }
  return { jogadores: faltamJogadores.length, jogos: faltamJogos.length }
}

/** O dono registra o resultado que um condutor não conseguiu enviar. */
export function registrarArquivo(db: Firestore, grupoId: string, uid: string, arquivo: ArquivoDeResultado): Promise<void> {
  return registrarJogo(db, { grupoId, uid, minJogadores: arquivo.minJogadores, resultado: arquivo.resultado }, { criarQuemFalta: true })
}
