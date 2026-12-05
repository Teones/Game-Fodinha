import { renderToStaticMarkup } from 'react-dom/server'
import { describe, expect, it } from 'vitest'
import { Trofeus } from './Trofeus.tsx'

const desenhar = (quantos: number, pequeno = false) => renderToStaticMarkup(<Trofeus quantos={quantos} dourado={false} pequeno={pequeno} />)
const icones = (html: string) => html.split('<svg').length - 1

describe('desenho dos troféus', () => {
  it('desenha um ícone por troféu até 3, e um só com "x4" depois', () => {
    expect([1, 2, 3, 4, 7].map((n) => icones(desenhar(n)))).toEqual([1, 2, 3, 1, 1])
    expect(desenhar(7)).toContain('x7')
    expect(desenhar(0)).toBe('')
  })

  it('diz quantos são para o leitor de tela', () => {
    expect(desenhar(1)).toContain('aria-label="1 troféu"')
    expect(desenhar(4)).toContain('aria-label="4 troféus"')
  })

  it('tem 18px, e 16px em quem foi eliminado', () => {
    expect(desenhar(1)).toContain('width="18"')
    expect(desenhar(1, true)).toContain('width="16"')
  })
})
