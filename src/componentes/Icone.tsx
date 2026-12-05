// Ícones de traço, os mesmos do protótipo.
const DESENHOS = {
  voltar: 'M19 12H5M11 6l-6 6 6 6',
  seta: 'M5 12h14M13 6l6 6-6 6',
  subir: 'M12 19V5M6 11l6-6 6 6',
  casa: 'M4 11l8-7 8 7v9h-5v-6H9v6H4z',
  abrir: 'M6 9l6 6 6-6',
  fechar: 'M6 6l12 12M18 6L6 18',
  mais: 'M12 5v14M5 12h14',
  certo: 'M5 12l5 5 9-10',
  desfazer: 'M9 14L4 9l5-5M4 9h10a6 6 0 0 1 0 12h-3',
  grupo: 'M9 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM2 21v-1a6 6 0 0 1 12 0v1M16 3.5a4 4 0 0 1 0 7M22 21v-1a6 6 0 0 0-4-5.6',
  ranking: 'M3 21h18M5 21v-8h4v8M10 21V5h4v16M15 21v-5h4v5',
  livro: 'M4 5.5C4 4.7 4.7 4 5.5 4H11v15H5.5c-.8 0-1.5-.7-1.5-1.5zM20 5.5c0-.8-.7-1.5-1.5-1.5H13v15h5.5c.8 0 1.5-.7 1.5-1.5z',
  trofeu: 'M7 4h10v4a5 5 0 0 1-10 0zM7 6H4a3 3 0 0 0 3 4M17 6h3a3 3 0 0 1-3 4M12 13v4M8 20h8',
  estrela: 'M12 3l2.6 5.3 5.9.9-4.3 4.1 1 5.8L12 16.4 6.8 19.1l1-5.8L3.5 9.2l5.9-.9z',
  cadeado: 'M6 10V8a6 6 0 0 1 12 0v2M5 10h14v10H5z',
  copiar: 'M9 9h11v11H9zM5 15H4V4h11v1',
  relogio: 'M12 7v5l3 2M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18z',
  semLink: 'M10 14a4 4 0 0 0 5.7 0l3-3a4 4 0 0 0-5.7-5.7l-1 1M14 10a4 4 0 0 0-5.7 0l-3 3a4 4 0 0 0 5.7 5.7l1-1M4 4l16 16',
}

export function Icone({ nome, tamanho = 22, traco = 2.2 }: { nome: keyof typeof DESENHOS; tamanho?: number; traco?: number }) {
  return (
    <svg viewBox="0 0 24 24" width={tamanho} height={tamanho} aria-hidden="true">
      <path d={DESENHOS[nome]} fill="none" stroke="currentColor" strokeWidth={traco} strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  )
}

export function Coracao({ tamanho = 25, preenchido = 'none', traco = 'none' }: { tamanho?: number; preenchido?: string; traco?: string }) {
  return (
    <svg viewBox="0 0 24 24" width={tamanho} height={tamanho} aria-hidden="true">
      <path
        d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z"
        fill={preenchido}
        stroke={traco}
        strokeWidth="2"
        strokeLinejoin="round"
      />
    </svg>
  )
}
