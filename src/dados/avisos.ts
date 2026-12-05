// Avisos curtos no pé da tela.
import { gravar } from './local.ts'

export function avisar(mensagem: string) {
  gravar('aviso', mensagem)
  window.setTimeout(() => gravar('aviso', null), 6000)
}

/**
 * Gravações no Firestore só terminam quando o servidor responde, o que sem internet demora.
 * Por isso a tela não espera: só avisa se der errado.
 */
export function gravando(promessa: Promise<unknown>, falhou = 'Não deu pra salvar. Confira sua permissão no grupo.') {
  promessa.catch((e) => {
    console.error(e)
    avisar(falhou)
  })
}
