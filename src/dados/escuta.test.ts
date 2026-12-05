import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { escutar, SEM_RESPOSTA, type Entrega } from './escuta.ts'

type Valor = Entrega & { dados?: number }

/** Um banco de mentira: guarda quem está escutando, para o teste responder quando quiser. */
function montar({ insistirNaRecusa = true, comInternet = (): boolean => true } = {}) {
  let ouvinte: ((v: Valor) => void) | undefined
  const conta = { assinaturas: 0, abertas: 0, falhas: 0, desistencias: 0 }
  const entregues: Valor[] = []
  const encerrar = escutar<Valor>({
    assinar: (entregar) => {
      conta.assinaturas++
      conta.abertas++
      ouvinte = entregar
      return () => {
        conta.abertas--
        ouvinte = undefined
      }
    },
    entregar: (v) => entregues.push(v),
    insistirNaRecusa,
    comInternet,
    aoResponder: () => {},
    aoFalhar: () => conta.falhas++,
    aoDesistir: () => conta.desistencias++,
  })
  return { conta, entregues, encerrar, responder: (v: Valor) => ouvinte?.(v) }
}

const passar = (ms: number) => vi.advanceTimersByTimeAsync(ms)

beforeEach(() => vi.useFakeTimers())
afterEach(() => vi.useRealTimers())

describe('leitura com limite', () => {
  it('quando o servidor responde, fica escutando sem tentar de novo', async () => {
    const t = montar()
    t.responder({ dados: 1, doCache: false })
    await passar(600_000)
    expect(t.conta).toEqual({ assinaturas: 1, abertas: 1, falhas: 0, desistencias: 0 })
  })

  it('sem nenhuma resposta, tenta 3 vezes com espera crescente e para de escutar', async () => {
    const t = montar()
    await passar(8000)
    expect([t.conta.falhas, t.conta.abertas]).toEqual([1, 0])
    await passar(2000)
    expect(t.conta.assinaturas).toBe(2)
    await passar(10_000 + 4000)
    expect(t.conta.assinaturas).toBe(3)
    await passar(600_000)
    expect(t.conta).toEqual({ assinaturas: 3, abertas: 0, falhas: 3, desistencias: 1 })
    expect(t.entregues.at(-1)).toEqual({ erro: SEM_RESPOSTA })
  })

  it('dado que só veio do celular continua esperando o servidor', async () => {
    const t = montar()
    t.responder({ dados: 1, doCache: true })
    await passar(8000)
    expect(t.entregues).toEqual([{ dados: 1, doCache: true }])
    expect(t.conta.falhas).toBe(1)
  })

  it('volta a contar o prazo se a confirmação do servidor se perder', async () => {
    const t = montar()
    t.responder({ dados: 1, doCache: false })
    t.responder({ dados: 1, doCache: true })
    await passar(8000)
    expect(t.conta.falhas).toBe(1)
  })

  it('sem internet não conta como tentativa', async () => {
    const t = montar({ comInternet: () => false })
    await passar(600_000)
    expect(t.conta).toEqual({ assinaturas: 1, abertas: 1, falhas: 0, desistencias: 0 })
  })

  it('recusa é repetida só até o limite', async () => {
    const t = montar()
    for (let i = 0; i < 20; i++) {
      t.responder({ erro: 'permission-denied' })
      await passar(8000)
      if (t.entregues.length) break
    }
    expect(t.conta.assinaturas).toBe(6)
    expect(t.entregues).toEqual([{ erro: 'permission-denied' }])
  })

  it('recusa sem insistência é entregue na hora', async () => {
    const t = montar({ insistirNaRecusa: false })
    t.responder({ erro: 'permission-denied' })
    await passar(600_000)
    expect(t.conta.assinaturas).toBe(1)
    expect(t.entregues).toEqual([{ erro: 'permission-denied' }])
  })

  it('encerrar cancela tudo', async () => {
    const t = montar()
    await passar(8000)
    t.encerrar()
    await passar(600_000)
    expect(t.conta).toMatchObject({ assinaturas: 1, abertas: 0 })
  })
})
