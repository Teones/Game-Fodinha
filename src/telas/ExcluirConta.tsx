import { useState } from 'react'
import { excluirConta } from '../dados/excluirConta.ts'
import { useFila } from '../dados/fila.ts'
import type { Conta, Grupo } from '../dados/grupos.ts'
import { juntarNomes } from '../jogo/fim.ts'
import { ehOUnicoDono } from '../jogo/grupo.ts'
import { contar } from '../jogo/texto.ts'

export function ExcluirConta({ conta, grupos }: { conta: Conta; grupos?: Grupo[] }) {
  const [armado, setArmado] = useState(false)
  const [ocupado, setOcupado] = useState(false)
  const [erro, setErro] = useState('')
  const presos = useFila().filter((p) => p.uid === conta.uid).length
  const soMeus = (grupos ?? []).filter((g) => ehOUnicoDono(g.donos, conta.uid)).map((g) => g.nome)

  async function tocar() {
    if (!armado) {
      setErro('')
      return setArmado(true)
    }
    setOcupado(true)
    const problema = await excluirConta()
    setErro(problema)
    setOcupado(false)
    setArmado(false)
  }

  return (
    <>
      <button className={armado ? 'botao perigo armado' : 'botao perigo'} onClick={tocar} disabled={ocupado || !grupos}>
        {ocupado ? 'Excluindo…' : armado ? 'Toque de novo pra excluir de vez' : 'Excluir conta e dados'}
      </button>
      {armado && !ocupado && (
        <>
          {soMeus.length > 0 && (
            <span className="erro" role="alert">
              Você é o único dono de <b>{juntarNomes(soMeus)}</b>. Se excluir a conta agora, {soMeus.length > 1 ? 'esses grupos somem' : 'o grupo some'}{' '}
              pra todo mundo. Passe o posto de dono em Membros antes, se quiser manter.
            </span>
          )}
          {presos > 0 && <span className="erro">{contar(presos, 'resultado ainda não enviado vai', 'resultados ainda não enviados vão')} se perder.</span>}
          <button className="botao-texto" onClick={() => setArmado(false)}>
            Cancelar
          </button>
        </>
      )}
      {erro && (
        <span className="erro" role="alert">
          {erro}
        </span>
      )}
      <span className="fraco">Excluir apaga sua conta e seus dados. Nos grupos que continuam, os jogos ficam, mas seu nome de membro sai.</span>
    </>
  )
}
