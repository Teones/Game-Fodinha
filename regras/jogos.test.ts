import { assertFails, assertSucceeds, type RulesTestEnvironment } from '@firebase/rules-unit-testing'
import { collection, doc, getDoc, getDocs, serverTimestamp, setDoc, Timestamp } from 'firebase/firestore'
import { afterAll, beforeAll, beforeEach, describe, expect, it } from 'vitest'
import { arquivoDoResultado, montarCopia, registrarArquivo, restaurarCopia } from '../src/dados/copia.ts'
import { juntarJogadores, refJogador, refJogadores, refJogo, refJogos, removerJogador, mudarMinimo, mudarPapel, tirarMembro, apagarGrupo, perdoarDividas } from '../src/dados/grupos.ts'
import { apagarJogo, corrigirJogo, lerJogo, perdeuAcesso, registrarJogo, type NovoRegistro } from '../src/dados/jogos.ts'
import type { JogadorDoGrupo } from '../src/jogo/grupo.ts'
import { banco, CONDUTOR, DONA, ESTRANHA, LEITORA, lerGrupo, montarGrupo, prepararAmbiente } from './apoio.ts'

let ambiente: RulesTestEnvironment
let g: { id: string }
let jogadores: JogadorDoGrupo[]
const dona = () => banco(ambiente, DONA)
const condutor = () => banco(ambiente, CONDUTOR)
const leitora = () => banco(ambiente, LEITORA)

beforeAll(async () => {
  ambiente = await prepararAmbiente()
})
afterAll(() => ambiente.cleanup())
beforeEach(async () => {
  await ambiente.clearFirestore()
  g = await montarGrupo(ambiente)
  jogadores = await lerJogadores()
})

async function lerJogadores() {
  const lista = await getDocs(refJogadores(dona(), g.id))
  return lista.docs.map((d) => ({ id: d.id, ...d.data() }) as JogadorDoGrupo).sort((a, b) => a.nome.localeCompare(b.nome))
}
const dividaDe = async (id: string) => (await getDoc(refJogador(dona(), g.id, id))).data()?.divida

/** Um jogo com os quatro jogadores; Ana é o rei e Bruno sai devendo 2. */
function registro(id = 'jogo-1', uid = CONDUTOR.uid, minJogadores = 4): NovoRegistro {
  return {
    grupoId: g.id,
    uid,
    minJogadores,
    resultado: {
      id,
      data: '2026-11-28T21:00:00.000Z',
      vencedores: [jogadores[0].id],
      jogadores: jogadores.map((j, i) => ({ id: j.id, nomeUsado: j.nome, trofeus: i === 0 ? 2 : 0, dividaInicial: 0, dividaFinal: i === 1 ? 2 : 0 })),
    },
  }
}

describe('registrar jogo', () => {
  it('o condutor grava o jogo e as dívidas de uma vez, sem duplicar', async () => {
    await assertSucceeds(registrarJogo(condutor(), registro()))
    await assertSucceeds(registrarJogo(condutor(), registro()))
    expect(await dividaDe(jogadores[1].id)).toBe(2)
    const jogo = (await getDoc(refJogo(leitora(), g.id, 'jogo-1'))).data()!
    expect(jogo).toMatchObject({ contaNoRanking: true, minJogadores: 4, criadoPor: CONDUTOR.uid })
    expect(jogo.criadoEm).toBeInstanceOf(Timestamp)
  })

  it('vale o mínimo do momento do jogo, mesmo que o dono mude depois', async () => {
    await mudarMinimo(dona(), g.id, 6)
    await assertSucceeds(registrarJogo(condutor(), registro('antigo', CONDUTOR.uid, 4)))
    expect((await getDoc(refJogo(dona(), g.id, 'antigo'))).data()!.contaNoRanking).toBe(true)
  })

  it('quem só vê ou é de fora não registra', async () => {
    await assertFails(registrarJogo(leitora(), registro('a', LEITORA.uid)))
    await assertFails(registrarJogo(banco(ambiente, ESTRANHA), registro('b', ESTRANHA.uid)))
  })

  it('o condutor não registra em nome de outro, com data inventada ou contando o que não conta', async () => {
    await assertFails(registrarJogo(condutor(), registro('c', DONA.uid)))
    const base = {
      data: Timestamp.now(), jogadores: registro().resultado.jogadores, vencedores: [], contaNoRanking: true,
      minJogadores: 4, criadoPor: CONDUTOR.uid, criadoEm: serverTimestamp(),
    }
    const novo = () => doc(refJogos(condutor(), g.id))
    await assertSucceeds(setDoc(novo(), base))
    await assertFails(setDoc(novo(), { ...base, criadoEm: Timestamp.fromMillis(0) }))
    await assertFails(setDoc(novo(), { ...base, minJogadores: 5 }))
    await assertFails(setDoc(novo(), { ...base, jogadores: base.jogadores.slice(0, 2), contaNoRanking: false }))
  })

  it('resultado enviado é imutável para o condutor; o dono corrige e apaga', async () => {
    await registrarJogo(condutor(), registro())
    const jogo = lerJogo('jogo-1', (await getDoc(refJogo(dona(), g.id, 'jogo-1'))).data()!)
    const corrigido = { ...jogo, vencedores: [jogadores[1].id] }
    await assertFails(corrigirJogo(condutor(), g.id, corrigido))
    await assertFails(apagarJogo(condutor(), g.id, 'jogo-1'))
    await assertSucceeds(corrigirJogo(dona(), g.id, corrigido))
    await assertSucceeds(apagarJogo(dona(), g.id, 'jogo-1'))
  })

  it('a dívida segue quem foi juntado durante o jogo', async () => {
    const [ana, bruno] = jogadores
    await juntarJogadores(dona(), g.id, ana, bruno)
    await registrarJogo(condutor(), registro())
    expect(await dividaDe(ana.id)).toBe(2)
    expect(await dividaDe(bruno.id)).toBe(0)
  })

  it('perdão dado durante o jogo continua valendo', async () => {
    const bruno = jogadores[1]
    const r = registro()
    r.resultado.jogadores[1] = { ...r.resultado.jogadores[1], dividaInicial: 3, dividaFinal: 1 }
    await perdoarDividas(dona(), g.id, [bruno.id])
    await registrarJogo(condutor(), r)
    expect(await dividaDe(bruno.id)).toBe(0)
  })

  it('jogador removido não volta sozinho', async () => {
    await removerJogador(dona(), g.id, jogadores[1].id)
    await assertSucceeds(registrarJogo(condutor(), registro()))
    expect(await dividaDe(jogadores[1].id)).toBeUndefined()
  })
})

describe('condutor sem acesso', () => {
  it('sabe quando perdeu o acesso, e o dono registra pelo arquivo', async () => {
    expect(await perdeuAcesso(condutor(), g.id, CONDUTOR.uid)).toBe(false)
    await mudarPapel(dona(), g.id, CONDUTOR.uid, 'ver')
    expect(await perdeuAcesso(condutor(), g.id, CONDUTOR.uid)).toBe(true)
    await tirarMembro(dona(), await lerGrupo(dona(), g.id), CONDUTOR.uid)
    await assertFails(registrarJogo(condutor(), registro()))
    expect(await perdeuAcesso(condutor(), g.id, CONDUTOR.uid)).toBe(true)

    await removerJogador(dona(), g.id, jogadores[1].id)
    const arquivo = arquivoDoResultado({ ...registro(), grupoNome: 'Mesa da sexta', situacao: 'semAcesso' })
    await assertSucceeds(registrarArquivo(dona(), g.id, DONA.uid, arquivo))
    expect(await dividaDe(jogadores[1].id)).toBe(2) // quem não existia mais foi recriado
  })
})

describe('cópia do grupo', () => {
  it('restaura o que faltar, mantendo quem registrou', async () => {
    await registrarJogo(condutor(), registro())
    const grupo = await lerGrupo(dona(), g.id)
    const jogos = (await getDocs(refJogos(dona(), g.id))).docs.map((d) => lerJogo(d.id, d.data()))
    const copia = JSON.parse(JSON.stringify(montarCopia(grupo, await lerJogadores(), jogos)))
    await apagarJogo(dona(), g.id, 'jogo-1')
    await removerJogador(dona(), g.id, jogadores[2].id)

    await assertFails(restaurarCopia(condutor(), g.id, copia))
    expect(await restaurarCopia(dona(), g.id, copia)).toEqual({ jogadores: 1, jogos: 1 })
    expect(await restaurarCopia(dona(), g.id, copia)).toEqual({ jogadores: 0, jogos: 0 })
    expect((await getDoc(refJogo(dona(), g.id, 'jogo-1'))).data()!.criadoPor).toBe(CONDUTOR.uid)
    expect((await getDocs(collection(dona(), 'grupos', g.id, 'jogadores'))).size).toBe(4)
  })

  it('apagar o grupo leva os jogos junto', async () => {
    await registrarJogo(condutor(), registro())
    await assertSucceeds(apagarGrupo(dona(), await lerGrupo(dona(), g.id)))
    await ambiente.withSecurityRulesDisabled(async (c) => {
      expect((await getDocs(refJogos(c.firestore() as never, g.id))).size).toBe(0)
    })
  })
})
