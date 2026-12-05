/** Entrega um arquivo JSON para a pessoa guardar ou mandar. */
export function baixarJson(nome: string, dados: unknown): void {
  const url = URL.createObjectURL(new Blob([JSON.stringify(dados, null, 2)], { type: 'application/json' }))
  const link = document.createElement('a')
  link.href = url
  link.download = nome
  link.click()
  setTimeout(() => URL.revokeObjectURL(url), 1000)
}
