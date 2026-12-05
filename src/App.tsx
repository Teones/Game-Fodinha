import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom'
import { Avisos } from './componentes/Avisos.tsx'
import { Carregando } from './componentes/Carregando.tsx'
import { useConta } from './dados/auth.ts'
import { useJogoSalvo } from './dados/jogoAtual.ts'
import { useLocal } from './dados/local.ts'
import { Como } from './telas/Como.tsx'
import { Conta } from './telas/Conta.tsx'
import { Convite } from './telas/Convite.tsx'
import { CriarGrupo } from './telas/CriarGrupo.tsx'
import { Fim } from './telas/Fim.tsx'
import { Grupo } from './telas/Grupo.tsx'
import { Inicio } from './telas/Inicio.tsx'
import { Jogadores } from './telas/Jogadores.tsx'
import { Jogo } from './telas/Jogo.tsx'
import { Login } from './telas/Login.tsx'
import { Mesa } from './telas/Mesa.tsx'
import { PaginaPrivacidade } from './telas/PaginaPrivacidade.tsx'
import { Ranking } from './telas/Ranking.tsx'

/** Na primeira vez, a pessoa escolhe entre entrar e jogar sem conta. */
function Entrada() {
  const conta = useConta()
  const semConta = useLocal('semConta', false)
  const jogo = useJogoSalvo()
  if (conta === undefined) return <Carregando />
  if (!conta && !semConta && !jogo) return <Login />
  return <Inicio />
}

export function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Entrada />} />
        <Route path="/entrar" element={<Login />} />
        <Route path="/privacidade" element={<PaginaPrivacidade />} />
        <Route path="/jogadores" element={<Jogadores />} />
        <Route path="/mesa" element={<Mesa />} />
        <Route path="/jogo" element={<Jogo />} />
        <Route path="/fim" element={<Fim />} />
        <Route path="/como" element={<Como />} />
        <Route path="/ranking" element={<Ranking />} />
        <Route path="/grupo/novo" element={<CriarGrupo />} />
        <Route path="/grupo/:id" element={<Grupo />} />
        <Route path="/c/:codigo" element={<Convite />} />
        <Route path="/conta" element={<Conta />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
      <Avisos />
    </BrowserRouter>
  )
}
