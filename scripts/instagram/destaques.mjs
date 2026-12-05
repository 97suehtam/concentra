// Capas dos destaques do Instagram (1080×1920; o Instagram mostra o círculo do meio).
// Ícones do Lucide (o mesmo pacote do app), lidos do node_modules do web/.
// Uso: node scripts/instagram/destaques.mjs  →  posts/instagram/destaques/<nome>.png
import { execFileSync } from 'node:child_process'
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { pathToFileURL } from 'node:url'

const COR = { lima: 'oklch(0.92 0.21 127)', lavanda: 'oklch(0.83 0.1 295)', rosa: 'oklch(0.8 0.14 350)', amarelo: 'oklch(0.91 0.17 98)', ceu: 'oklch(0.83 0.1 225)' }
const TINTA = 'oklch(0.17 0.01 127)'
const DESTAQUES = [
  { arq: '1-desfiles', icone: 'sparkles', cor: 'lima' },
  { arq: '2-ensaios', icone: 'drum', cor: 'lavanda' },
  { arq: '3-ingressos', icone: 'ticket', cor: 'rosa' },
  { arq: '4-como-chegar', icone: 'map-pin', cor: 'ceu' },
  { arq: '5-campeas', icone: 'trophy', cor: 'amarelo' },
]

// Converte o __iconData do Lucide em SVG
function svgDo(nome) {
  const js = readFileSync(`web/node_modules/lucide-react/dist/esm/icons/${nome}.mjs`, 'utf8')
  const nos = [...js.matchAll(/\[\s*"(\w+)",\s*\{([^}]*)\}\s*\]/g)].map(([, tag, attrs]) => {
    const a = [...attrs.matchAll(/(\w+): "([^"]*)"/g)].filter(([, k]) => k !== 'key').map(([, k, v]) => `${k}="${v}"`).join(' ')
    return `<${tag} ${a}/>`
  })
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="${TINTA}" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round">${nos.join('')}</svg>`
}

const DIR = 'posts/instagram/destaques'
mkdirSync(`${DIR}/html`, { recursive: true })
const lista = DESTAQUES.map(({ arq, icone, cor }) => {
  const html = `<!doctype html><html><head><meta charset="utf-8"><style>
    *{margin:0;padding:0} html,body{width:1080px;height:1920px;overflow:hidden}
    body{background:${COR[cor]};display:flex;align-items:center;justify-content:center}
    svg{width:480px;height:480px}
  </style></head><body>${svgDo(icone)}</body></html>`
  const caminho = `${DIR}/html/${arq}.html`
  writeFileSync(caminho, html)
  return { url: pathToFileURL(resolve(caminho)).href, saida: `${DIR}/${arq}.png`, largura: 1080, altura: 1920, espera: 500 }
})
writeFileSync(`${DIR}/html/lista.json`, JSON.stringify(lista))
execFileSync(process.execPath, ['scripts/instagram/foto.mjs', `${DIR}/html/lista.json`], { stdio: 'inherit' })
