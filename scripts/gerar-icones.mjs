// Gera os ícones do PWA a partir do desenho da logo. Uso: node scripts/gerar-icones.mjs
import { readFileSync, writeFileSync } from 'node:fs'
import { chromium } from 'playwright-core'

const fonte = readFileSync('node_modules/@fontsource/space-grotesk/files/space-grotesk-latin-700-normal.woff2').toString('base64')
const trevo = '<circle cx="320" cy="170" r="62"/><circle cx="250" cy="262" r="62"/><circle cx="390" cy="262" r="62"/><circle cx="320" cy="238" r="40"/><path d="M320,230 L296,350 L344,350Z"/>'

function svg(lado, raio) {
  const x = 355 - lado / 2
  const y = 228 - lado / 2
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${x} ${y} ${lado} ${lado}">
<rect x="${x}" y="${y}" width="${lado}" height="${lado}" rx="${raio}" fill="#f6f3ee"/>
<defs><clipPath id="u"><polygon points="170,60 480,60 480,215 170,300"/></clipPath><clipPath id="l"><polygon points="170,300 480,215 480,420 170,420"/></clipPath></defs>
<g transform="translate(-14 -6)">
<text x="212" y="152" text-anchor="middle" font-family="'Space Grotesk', Arial, sans-serif" font-weight="700" font-size="66" fill="#141210">4</text>
<g fill="#141210" clip-path="url(#u)">${trevo}</g>
<g transform="translate(14 12)"><g fill="#141210" clip-path="url(#l)">${trevo}</g></g>
<line x1="176" y1="298" x2="478" y2="214" stroke="#e0402f" stroke-width="9" stroke-linecap="round"/>
<g transform="translate(508 284) rotate(17)"><rect x="-37" y="-104" width="74" height="104" rx="11" fill="#fff" stroke="#141210" stroke-width="5"/><text x="0" y="-46" text-anchor="middle" font-family="'Space Grotesk', Arial, sans-serif" font-weight="700" font-size="54" fill="#e0402f">4</text><path d="M0,-35 L11,-20 L0,-5 L-11,-20Z" fill="#e0402f"/></g>
</g></svg>`
}

writeFileSync('public/icone.svg', svg(460, 96))

const navegador = await chromium.launch({ channel: 'chrome' })
const pagina = await navegador.newPage()
async function png(arquivo, tamanho, desenho) {
  await pagina.setViewportSize({ width: tamanho, height: tamanho })
  await pagina.setContent(`<style>@font-face{font-family:'Space Grotesk';font-weight:700;src:url(data:font/woff2;base64,${fonte})}body{margin:0}svg{display:block;width:${tamanho}px;height:${tamanho}px}</style>${desenho}`)
  await pagina.evaluate(() => document.fonts.ready)
  await pagina.screenshot({ path: arquivo, omitBackground: true })
}
await png('public/icone-192.png', 192, svg(460, 96))
await png('public/icone-512.png', 512, svg(460, 96))
await png('public/icone-maskable-512.png', 512, svg(600, 0))
await png('public/apple-touch-icon.png', 180, svg(500, 0))
await navegador.close()
