import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom'
import { Como } from './telas/Como.tsx'
import { Fim } from './telas/Fim.tsx'
import { Inicio } from './telas/Inicio.tsx'
import { Jogadores } from './telas/Jogadores.tsx'
import { Jogo } from './telas/Jogo.tsx'

export function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Inicio />} />
        <Route path="/jogadores" element={<Jogadores />} />
        <Route path="/jogo" element={<Jogo />} />
        <Route path="/fim" element={<Fim />} />
        <Route path="/como" element={<Como />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  )
}
