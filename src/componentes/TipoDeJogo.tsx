import { Link } from 'react-router-dom'
import { Icone } from './Icone.tsx'

/** Escolhe entre jogar valendo pro grupo ou um jogo avulso. */
export function TipoDeJogo({ grupoNome, atual }: { grupoNome: string; atual: 'grupo' | 'avulso' }) {
  return (
    <nav className="abas">
      <Link className={atual === 'grupo' ? 'ativa' : ''} to="/mesa" replace>
        <Icone nome="grupo" tamanho={16} traco={2} />
        {grupoNome}
      </Link>
      <Link className={atual === 'avulso' ? 'ativa' : ''} to="/jogadores" replace>
        Avulso
      </Link>
    </nav>
  )
}
