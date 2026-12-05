// O desenho da mesa verde com um lugar para cada jogador.
export function MesaRedonda({ lugares }: { lugares: string[] }) {
  return (
    <div className="mesa-redonda" aria-hidden="true">
      <span className="mesa-feltro" />
      {lugares.map((nome, i) => {
        const angulo = -Math.PI / 2 + (2 * Math.PI * i) / lugares.length
        return (
          <span
            key={i}
            className={nome ? 'lugar ocupado' : 'lugar'}
            style={{ left: 48 + 40 * Math.cos(angulo), top: 48 + 40 * Math.sin(angulo) }}
          >
            {nome ? nome.charAt(0).toUpperCase() : i + 1}
          </span>
        )
      })}
    </div>
  )
}
