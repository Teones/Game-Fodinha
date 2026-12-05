// Avisos no início sobre resultados que ainda não chegaram ao grupo.
import { useFila } from '../dados/fila.ts'
import { contar } from '../jogo/texto.ts'
import { ResultadoPreso } from './ResultadoPreso.tsx'
import { Situacao } from './Situacao.tsx'

export function Pendentes({ uid }: { uid?: string }) {
  const fila = useFila()
  const esperando = fila.filter((p) => p.situacao === 'esperando')
  const deOutraConta = esperando.filter((p) => p.uid !== uid).length
  return (
    <>
      {esperando.length > 0 && (
        <Situacao tom="neutro" titulo={`${contar(esperando.length, 'resultado esperando', 'resultados esperando')} envio`}>
          <span>
            {deOutraConta ? 'Entre na conta que conduziu o jogo pra ele ir ao grupo.' : 'Vai pro grupo sozinho quando houver internet.'}
          </span>
        </Situacao>
      )}
      {fila
        .filter((p) => p.situacao === 'semAcesso')
        .map((p) => (
          <ResultadoPreso key={p.resultado.id} pendente={p} />
        ))}
    </>
  )
}
