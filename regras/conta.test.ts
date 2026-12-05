import { assertFails, type RulesTestEnvironment } from '@firebase/rules-unit-testing'
import { getDoc, getDocs } from 'firebase/firestore'
import { afterAll, beforeAll, beforeEach, describe, expect, it } from 'vitest'
import { apagarDadosDaConta } from '../src/dados/apagarDados.ts'
import { criarGrupo, gerarConvite, mudarPapel, pedirEntrada, refConvite, refGrupo, refPedidos } from '../src/dados/grupos.ts'
import { banco, CONDUTOR, DONA, ESTRANHA, lerGrupo, montarGrupo, prepararAmbiente } from './apoio.ts'

let ambiente: RulesTestEnvironment
let g: { id: string; codigo: string }
const dona = () => banco(ambiente, DONA)
const condutor = () => banco(ambiente, CONDUTOR)

beforeAll(async () => {
  ambiente = await prepararAmbiente()
})
afterAll(() => ambiente.cleanup())
beforeEach(async () => {
  await ambiente.clearFirestore()
  g = await montarGrupo(ambiente)
})

describe('excluir conta', () => {
  it('membro sai dos grupos e o grupo continua', async () => {
    await apagarDadosDaConta(condutor(), CONDUTOR.uid)
    const grupo = await lerGrupo(dona(), g.id)
    expect(grupo.membrosIds).not.toContain(CONDUTOR.uid)
    expect(grupo.perfis[CONDUTOR.uid]).toBeUndefined()
  })

  it('o grupo de quem é único dono some', async () => {
    await apagarDadosDaConta(dona(), DONA.uid)
    await assertFails(getDoc(refGrupo(condutor(), g.id)))
    await assertFails(getDoc(refConvite(banco(ambiente), g.codigo)))
  })

  it('com outro dono, o grupo fica e o link com o nome sai', async () => {
    await mudarPapel(dona(), g.id, CONDUTOR.uid, 'dono')
    await apagarDadosDaConta(dona(), DONA.uid)
    expect((await lerGrupo(condutor(), g.id)).donos).toEqual([CONDUTOR.uid])
    await assertFails(getDoc(refConvite(banco(ambiente), g.codigo)))
  })

  it('o link criado por quem deixou de ser dono também sai', async () => {
    await mudarPapel(dona(), g.id, CONDUTOR.uid, 'dono')
    await gerarConvite(condutor(), await lerGrupo(condutor(), g.id), CONDUTOR)
    const codigo = (await lerGrupo(dona(), g.id)).convite!.codigo
    await mudarPapel(dona(), g.id, CONDUTOR.uid, 'ver')
    await apagarDadosDaConta(condutor(), CONDUTOR.uid)
    await assertFails(getDoc(refConvite(banco(ambiente), codigo)))
    // O dono consegue gerar outro normalmente.
    await gerarConvite(dona(), await lerGrupo(dona(), g.id), DONA)
  })

  it('apaga os pedidos pendentes, sem mexer nos grupos dos outros', async () => {
    const estranha = banco(ambiente, ESTRANHA)
    await pedirEntrada(estranha, g.id, g.codigo, ESTRANHA)
    const proprio = criarGrupo(estranha, ESTRANHA, 'Outro', [])
    await proprio.gravado
    await apagarDadosDaConta(estranha, ESTRANHA.uid)
    expect((await getDocs(refPedidos(dona(), g.id))).size).toBe(0)
    expect((await lerGrupo(dona(), g.id)).nome).toBe('Mesa da sexta')
  })
})
