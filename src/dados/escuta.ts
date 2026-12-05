// Uma leitura ao vivo com prazo de resposta, limite de tentativas e espera crescente.
// Sem o prazo, quando o servidor fecha o canal sem erro, o Firestore reconecta para sempre sem avisar.

export interface Entrega {
  erro?: string
  doCache?: boolean // veio só do celular, o servidor ainda não confirmou
}

export const SEM_RESPOSTA = 'sem-resposta'
export const PRAZOS = [8000, 10000, 12000] // quanto esperar o servidor em cada tentativa
export const ESPERAS = [2000, 4000] // pausa antes de tentar outra vez
// Logo depois de criar um grupo ou ser aprovado, a leitura pode chegar ao servidor antes da gravação
// e ser recusada. O Firestore desiste na primeira recusa, então tentamos de novo.
export const ESPERAS_DA_RECUSA = [500, 1000, 2000, 4000, 8000]

interface Opcoes<T> {
  assinar: (entregar: (valor: T) => void) => () => void
  entregar: (valor: T) => void
  insistirNaRecusa: boolean
  comInternet: () => boolean
  aoResponder: () => void // o servidor respondeu
  aoFalhar: () => void // uma tentativa falhou
  aoDesistir: () => void // acabaram as tentativas sem resposta
}

/** Devolve a função que encerra a escuta. */
export function escutar<T extends Entrega>(opcoes: Opcoes<T>): () => void {
  let parar: (() => void) | undefined
  let prazo: ReturnType<typeof setTimeout> | undefined
  let pausa: ReturnType<typeof setTimeout> | undefined
  let semResposta = 0
  let recusas = 0

  function soltar() {
    clearTimeout(prazo)
    prazo = undefined
    parar?.()
    parar = undefined
  }

  function esperarResposta() {
    if (prazo !== undefined) return
    prazo = setTimeout(() => {
      prazo = undefined
      // Sem internet a demora é esperada: continua escutando e não conta como tentativa.
      if (!opcoes.comInternet()) return esperarResposta()
      soltar()
      opcoes.aoFalhar()
      if (semResposta < ESPERAS.length) {
        pausa = setTimeout(ligar, ESPERAS[semResposta++])
      } else {
        opcoes.aoDesistir()
        opcoes.entregar({ erro: SEM_RESPOSTA } as T)
      }
    }, PRAZOS[Math.min(semResposta, PRAZOS.length - 1)])
  }

  function receber(valor: T) {
    if (valor.erro) {
      soltar()
      if (opcoes.insistirNaRecusa && recusas < ESPERAS_DA_RECUSA.length) {
        pausa = setTimeout(ligar, ESPERAS_DA_RECUSA[recusas++])
      } else {
        opcoes.entregar(valor)
      }
      return
    }
    if (valor.doCache) {
      esperarResposta()
    } else {
      clearTimeout(prazo)
      prazo = undefined
      semResposta = 0
      recusas = 0
      opcoes.aoResponder()
    }
    opcoes.entregar(valor)
  }

  function ligar() {
    esperarResposta()
    parar = opcoes.assinar(receber)
  }

  ligar()
  return () => {
    clearTimeout(pausa)
    soltar()
  }
}
