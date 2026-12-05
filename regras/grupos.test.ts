import { assertFails, assertSucceeds, type RulesTestEnvironment } from '@firebase/rules-unit-testing'
import { collection, doc, getDoc, getDocs, query, setDoc, Timestamp, updateDoc, where } from 'firebase/firestore'
import { afterAll, beforeAll, beforeEach, describe, expect, it } from 'vitest'
import {
  apagarGrupo, apagarPedido, aprovarPedido, criarGrupo, criarJogador, darApelido, gerarConvite, juntarJogadores,
  mudarMinimo, mudarPapel, pedirEntrada, refConvite, refGrupo, refJogador, refJogadores, refPedido, refPedidos,
  removerJogador, renomearGrupo, tirarMembro,
} from '../src/dados/grupos.ts'
import { banco, CONDUTOR, DONA, ESTRANHA, LEITORA, lerGrupo, montarGrupo, prepararAmbiente } from './apoio.ts'

let ambiente: RulesTestEnvironment
let g: { id: string; codigo: string }
const dona = () => banco(ambiente, DONA)
const condutor = () => banco(ambiente, CONDUTOR)
const leitora = () => banco(ambiente, LEITORA)
const estranha = () => banco(ambiente, ESTRANHA)
const anonima = () => banco(ambiente)
const meus = (uid: string) => where('membrosIds', 'array-contains', uid)

beforeAll(async () => {
  ambiente = await prepararAmbiente()
})
afterAll(() => ambiente.cleanup())
beforeEach(async () => {
  await ambiente.clearFirestore()
  g = await montarGrupo(ambiente)
})

describe('grupo privado', () => {
  it('só membros leem o grupo e os jogadores', async () => {
    await assertSucceeds(getDoc(refGrupo(leitora(), g.id)))
    await assertSucceeds(getDocs(refJogadores(leitora(), g.id)))
    await assertFails(getDoc(refGrupo(estranha(), g.id)))
    await assertFails(getDocs(refJogadores(estranha(), g.id)))
    await assertFails(getDoc(refGrupo(anonima(), g.id)))
  })

  it('cada pessoa busca só os próprios grupos, sem listar tudo', async () => {
    const achados = await assertSucceeds(getDocs(query(collection(condutor(), 'grupos'), meus(CONDUTOR.uid))))
    expect(achados.size).toBe(1)
    await assertFails(getDocs(collection(condutor(), 'grupos')))
    await assertFails(getDocs(query(collection(estranha(), 'grupos'), meus(CONDUTOR.uid))))
  })

  it('ninguém cria grupo em nome de outra pessoa', async () => {
    await assertFails(criarGrupo(estranha(), DONA, 'Falso', []).gravado)
  })
})

describe('convite', () => {
  it('quem tem o código lê, mesmo sem conta; ninguém lista', async () => {
    const foto = await assertSucceeds(getDoc(refConvite(anonima(), g.codigo)))
    expect(Object.keys(foto.data()!).sort()).toEqual(['criadoPor', 'expira', 'grupoId', 'nomeDoGrupo', 'quemConvidou'])
    await assertFails(getDocs(collection(anonima(), 'convites')))
    await assertFails(getDocs(collection(dona(), 'convites')))
    await assertFails(getDoc(refConvite(anonima(), 'NAOEXISTE234')))
  })

  it('convite vencido não abre nem aceita pedido', async () => {
    const ontem = Timestamp.fromMillis(Date.now() - 86_400_000)
    await ambiente.withSecurityRulesDisabled(async (c) => {
      const db = c.firestore() as never
      await updateDoc(refConvite(db, g.codigo), { expira: ontem })
      await updateDoc(refGrupo(db, g.id), { 'convite.expira': ontem })
    })
    await assertFails(getDoc(refConvite(anonima(), g.codigo)))
    await assertFails(pedirEntrada(estranha(), g.id, g.codigo, ESTRANHA))
  })

  it('gerar outro invalida o anterior', async () => {
    await assertSucceeds(gerarConvite(dona(), await lerGrupo(dona(), g.id), DONA))
    await assertFails(getDoc(refConvite(anonima(), g.codigo)))
    await assertFails(pedirEntrada(estranha(), g.id, g.codigo, ESTRANHA))
    const novo = (await lerGrupo(dona(), g.id)).convite!.codigo
    await assertSucceeds(pedirEntrada(estranha(), g.id, novo, ESTRANHA))
  })

  it('só o dono gera convite, e ninguém inventa um para o grupo alheio', async () => {
    const grupo = await lerGrupo(dona(), g.id)
    await assertFails(gerarConvite(condutor(), grupo, CONDUTOR))
    await assertFails(setDoc(refConvite(estranha(), 'CODIGOFALSO23'), {
      grupoId: g.id, nomeDoGrupo: 'Mesa da sexta', quemConvidou: 'x', criadoPor: ESTRANHA.uid, expira: grupo.convite!.expira,
    }))
  })

  it('renomear o grupo atualiza o nome no link', async () => {
    await assertSucceeds(renomearGrupo(dona(), await lerGrupo(dona(), g.id), 'Família'))
    expect((await getDoc(refConvite(anonima(), g.codigo))).data()!.nomeDoGrupo).toBe('Família')
  })
})

describe('pedidos', () => {
  it('quem pede vê o próprio pedido, o dono vê todos, e dá pra cancelar', async () => {
    await assertSucceeds(pedirEntrada(estranha(), g.id, g.codigo, ESTRANHA))
    await assertSucceeds(getDoc(refPedido(estranha(), g.id, ESTRANHA.uid)))
    await assertSucceeds(getDocs(refPedidos(dona(), g.id)))
    await assertFails(getDocs(refPedidos(condutor(), g.id)))
    await assertFails(getDoc(refGrupo(estranha(), g.id)))
    await assertSucceeds(apagarPedido(estranha(), g.id, ESTRANHA.uid))
  })

  it('não dá pra pedir com código errado, e-mail falso ou em nome de outro', async () => {
    await assertFails(pedirEntrada(estranha(), g.id, 'CODIGOERRADO', ESTRANHA))
    await assertFails(pedirEntrada(estranha(), g.id, g.codigo, { ...ESTRANHA, email: 'outro@exemplo.com' }))
    await assertFails(pedirEntrada(estranha(), g.id, g.codigo, DONA))
  })

  it('só o dono aprova', async () => {
    await pedirEntrada(estranha(), g.id, g.codigo, ESTRANHA)
    const pedido = { ...ESTRANHA, codigo: g.codigo }
    await assertFails(aprovarPedido(condutor(), g.id, pedido, 'ver'))
    await assertFails(aprovarPedido(estranha(), g.id, pedido, 'dono'))
    await assertSucceeds(aprovarPedido(dona(), g.id, pedido, 'ver'))
    await assertSucceeds(getDoc(refGrupo(estranha(), g.id)))
  })
})

describe('papéis', () => {
  it('só o dono muda papéis e regras do grupo', async () => {
    await assertFails(mudarPapel(condutor(), g.id, CONDUTOR.uid, 'dono'))
    await assertFails(mudarMinimo(condutor(), g.id, 3))
    await assertSucceeds(mudarMinimo(dona(), g.id, 3))
    await assertSucceeds(mudarPapel(dona(), g.id, LEITORA.uid, 'condutor'))
  })

  it('o último dono não sai nem se rebaixa', async () => {
    await assertFails(mudarPapel(dona(), g.id, DONA.uid, 'ver'))
    await assertFails(tirarMembro(dona(), await lerGrupo(dona(), g.id), DONA.uid))
  })

  it('com dois donos, um pode sair e leva o próprio convite', async () => {
    await mudarPapel(dona(), g.id, CONDUTOR.uid, 'dono')
    await assertSucceeds(tirarMembro(dona(), await lerGrupo(dona(), g.id), DONA.uid))
    expect((await lerGrupo(condutor(), g.id)).convite).toBeNull()
    await assertFails(getDoc(refConvite(anonima(), g.codigo)))
    await assertFails(getDoc(refGrupo(dona(), g.id)))
  })

  it('qualquer membro sai sozinho, mas não tira os outros', async () => {
    const grupo = await lerGrupo(dona(), g.id)
    await assertFails(tirarMembro(leitora(), grupo, CONDUTOR.uid))
    await assertSucceeds(tirarMembro(leitora(), grupo, LEITORA.uid))
    await assertFails(getDoc(refGrupo(leitora(), g.id)))
  })

  it('o dono tira um membro', async () => {
    await assertSucceeds(tirarMembro(dona(), await lerGrupo(dona(), g.id), CONDUTOR.uid))
    await assertFails(getDocs(refJogadores(condutor(), g.id)))
  })
})

describe('jogadores', () => {
  it('condutor cria, dá apelido e junta; só ver não', async () => {
    const lia = criarJogador(condutor(), g.id, 'lia')
    await assertSucceeds(lia.gravado)
    await assertSucceeds(darApelido(condutor(), g.id, lia.id, 'Lili'))
    await assertFails(criarJogador(leitora(), g.id, 'Edu').gravado)
    await assertFails(darApelido(leitora(), g.id, lia.id, 'Li'))
    const edu = criarJogador(condutor(), g.id, 'Edu')
    await edu.gravado
    await assertSucceeds(juntarJogadores(condutor(), g.id, { id: lia.id, nome: 'Lia', apelidos: ['Lili'], divida: 0 }, { id: edu.id, nome: 'Edu', apelidos: [], divida: 2 }))
    expect((await getDoc(refJogador(dona(), g.id, lia.id))).data()).toMatchObject({ apelidos: ['Lili', 'Edu'], divida: 2 })
  })

  it('só o dono remove jogador', async () => {
    const lia = criarJogador(dona(), g.id, 'Lia')
    await lia.gravado
    await assertFails(removerJogador(condutor(), g.id, lia.id))
    await assertSucceeds(removerJogador(dona(), g.id, lia.id))
  })

  it('recusa dívida negativa e campos estranhos', async () => {
    await assertFails(setDoc(doc(refJogadores(dona(), g.id)), { nome: 'X', apelidos: [], divida: -1 }))
    await assertFails(setDoc(doc(refJogadores(dona(), g.id)), { nome: 'X', apelidos: [], divida: 0, admin: true }))
  })
})

describe('apagar grupo', () => {
  it('só o dono, e some tudo', async () => {
    const grupo = await lerGrupo(dona(), g.id)
    await assertFails(apagarGrupo(condutor(), grupo))
    await assertSucceeds(apagarGrupo(dona(), grupo))
    await assertFails(getDoc(refConvite(anonima(), g.codigo)))
  })
})
