// Baixar e restaurar a cópia do grupo. Só o dono vê.
import { useState, type ChangeEvent } from 'react'
import { baixarJson } from '../../dados/baixar.ts'
import { lerArquivo, montarCopia, registrarArquivo, restaurarCopia } from '../../dados/copia.ts'
import { db } from '../../dados/firebase.ts'
import type { Conta, Grupo } from '../../dados/grupos.ts'
import type { JogoDoGrupo } from '../../dados/jogos.ts'
import { normalizar } from '../../jogo/apelidos.ts'
import type { JogadorDoGrupo } from '../../jogo/grupo.ts'
import { contar } from '../../jogo/texto.ts'

interface Props {
  grupo: Grupo
  conta: Conta
  jogadores: JogadorDoGrupo[]
  jogos: JogoDoGrupo[]
  aoAvisar: (recado: string) => void
}

export function Copia({ grupo, conta, jogadores, jogos, aoAvisar }: Props) {
  const [ocupado, setOcupado] = useState(false)

  function baixar() {
    const nome = normalizar(grupo.nome).replace(/[^a-z0-9]+/g, '-')
    baixarJson(`fodinha-copia-${nome}-${new Date().toISOString().slice(0, 10)}.json`, montarCopia(grupo, jogadores, jogos))
  }

  async function abrir(e: ChangeEvent<HTMLInputElement>) {
    const arquivo = e.target.files?.[0]
    e.target.value = '' // permite escolher o mesmo arquivo de novo
    if (!arquivo) return
    if (!navigator.onLine) return aoAvisar('Precisa de internet pra restaurar.')
    setOcupado(true)
    aoAvisar('Lendo o arquivo…')
    try {
      const dados = lerArquivo(await arquivo.text())
      if (dados.tipo === 'resultado') {
        if (dados.grupoId !== grupo.id) throw new Error(`Esse resultado é do grupo ${dados.grupoNome}.`)
        await registrarArquivo(db, grupo.id, conta.uid, dados)
        aoAvisar('Resultado registrado.')
      } else {
        const posto = await restaurarCopia(db, grupo.id, dados)
        aoAvisar(`Restaurado: ${contar(posto.jogadores, 'jogador', 'jogadores')} e ${contar(posto.jogos, 'jogo', 'jogos')}.`)
      }
    } catch (erro) {
      console.error(erro)
      const mensagem = erro instanceof SyntaxError ? 'Esse arquivo não é do Fodinha.' : (erro as Error).message
      aoAvisar(`Não deu certo. ${mensagem}`)
    }
    setOcupado(false)
  }

  return (
    <>
      <button className="botao na-linha" onClick={baixar}>
        Baixar cópia dos jogos e do ranking
      </button>
      <label className="botao na-linha arquivo">
        Restaurar cópia ou registrar resultado
        <input type="file" accept=".json,application/json" onChange={abrir} disabled={ocupado} />
      </label>
      <span className="fraco">
        A cópia é um arquivo JSON. Restaurar só devolve o que estiver faltando. Aqui também entra o arquivo de resultado que um
        condutor sem acesso te mandar.
      </span>
    </>
  )
}
