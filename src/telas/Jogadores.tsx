// Quem vai jogar, no jogo avulso: é só digitar os nomes na ordem da mesa.
import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Cabecalho } from '../componentes/Cabecalho.tsx'
import { Icone } from '../componentes/Icone.tsx'
import { MesaRedonda } from '../componentes/MesaRedonda.tsx'
import { Sorteio } from '../componentes/Sorteio.tsx'
import { useGrupoEscolhido } from '../dados/aoVivo.ts'
import { useConta } from '../dados/auth.ts'
import { comecarJogo, useDividasAvulsas, useJogoSalvo } from '../dados/jogoAtual.ts'
import { normalizar, TAMANHO_DO_NOME } from '../jogo/apelidos.ts'
import { nomesRepetidos, participantesAvulsos, problemaNosNomes } from '../jogo/avulso.ts'
import { MAX_JOGADORES, MIN_JOGADORES } from '../jogo/regras.ts'
import { JogoAberto } from '../componentes/JogoAberto.tsx'
import { TipoDeJogo } from '../componentes/TipoDeJogo.tsx'
import './Jogadores.css'

export function Jogadores() {
  const [quantos, setQuantos] = useState(4)
  const [nomes, setNomes] = useState<string[]>(Array(MAX_JOGADORES).fill(''))
  const [tentou, setTentou] = useState(false)
  const [sorteando, setSorteando] = useState(false)
  const dividas = useDividasAvulsas()
  const jogo = useJogoSalvo()
  const navegar = useNavigate()
  const conta = useConta()
  const { grupo } = useGrupoEscolhido()
  const grupoParaConduzir = conta && grupo && grupo.membros[conta.uid] !== 'ver' ? grupo : undefined

  const lista = nomes.slice(0, quantos).map((n) => n.trim())
  const problema = problemaNosNomes(lista)
  const repetidos = nomesRepetidos(lista)
  // Nome repetido avisa na hora; nome faltando, só depois de tentar sortear.
  const mensagem = repetidos.length || tentou ? problema : ''
  const participantes = participantesAvulsos(lista, dividas)

  if (jogo) return <JogoAberto />

  if (sorteando) {
    return (
      <Sorteio
        nomes={lista}
        aoVoltar={() => setSorteando(false)}
        aoComecar={(primeiro) => {
          comecarJogo(participantes, primeiro, { tipo: 'avulso' })
          navegar('/jogo', { replace: true })
        }}
      />
    )
  }

  return (
    <main className="tela">
      <Cabecalho voltarPara="/" />
      <div className="rolagem">
        {grupoParaConduzir && <TipoDeJogo grupoNome={grupoParaConduzir.nome} atual="avulso" />}
        <div className="pergunta">
          <div>
            <h1 className="titulo">Quem vai jogar?</h1>
            <p className="fraco">Na ordem da mesa, no sentido horário.</p>
          </div>
          <MesaRedonda lugares={lista} />
        </div>

        <div className="cartao contador">
          <span>
            <b>Jogadores</b>
            <small className="fraco">
              de {MIN_JOGADORES} a {MAX_JOGADORES}
            </small>
          </span>
          <button className="mais-ou-menos" aria-label="Tirar um jogador" disabled={quantos <= MIN_JOGADORES} onClick={() => setQuantos(quantos - 1)}>
            −
          </button>
          <b className="contador-numero">{quantos}</b>
          <button className="mais-ou-menos" aria-label="Colocar mais um jogador" disabled={quantos >= MAX_JOGADORES} onClick={() => setQuantos(quantos + 1)}>
            +
          </button>
        </div>

        {lista.map((nome, i) => {
          const errado = (tentou && !nome) || repetidos.includes(normalizar(nome))
          const deve = participantes[i].divida
          return (
            <label className="campo-jogador" key={i}>
              <span className="numero">{i + 1}</span>
              <input
                className={errado ? 'campo errado' : 'campo'}
                value={nomes[i]}
                onChange={(e) => setNomes(nomes.map((n, k) => (k === i ? e.target.value : n)))}
                placeholder={`Jogador ${i + 1}`}
                aria-label={`Jogador ${i + 1}`}
                maxLength={TAMANHO_DO_NOME}
                autoComplete="off"
                autoCapitalize="words"
              />
              {deve > 0 && <span className="deve">💩 {deve}</span>}
            </label>
          )
        })}
      </div>
      <div className="rodape">
        {mensagem && <span className="erro centro">{mensagem}</span>}
        <button
          className={problema ? 'botao principal apagado' : 'botao principal'}
          onClick={() => (problema ? setTentou(true) : setSorteando(true))}
        >
          Sortear quem começa
          <Icone nome="seta" traco={2.4} />
        </button>
      </div>
    </main>
  )
}
