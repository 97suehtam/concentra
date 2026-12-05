// Estilo comum das artes do Instagram (fontes, cores e blocos no visual do app).
import { resolve } from 'node:path'
import { pathToFileURL } from 'node:url'

const RAIZ = resolve('.')
export const url = (p) => pathToFileURL(resolve(RAIZ, p)).href
const FONTES = 'web/node_modules/@fontsource-variable'

export const COR = {
  lima: 'oklch(0.92 0.21 127)', lavanda: 'oklch(0.83 0.1 295)', rosa: 'oklch(0.8 0.14 350)',
  amarelo: 'oklch(0.91 0.17 98)', ceu: 'oklch(0.83 0.1 225)', tinta: 'oklch(0.17 0.01 127)',
}

export const css = (altura) => `
@font-face { font-family: 'Bricolage'; src: url('${url(`${FONTES}/bricolage-grotesque/files/bricolage-grotesque-latin-wght-normal.woff2`)}') format('woff2'); font-weight: 200 800; }
@font-face { font-family: 'Geist'; src: url('${url(`${FONTES}/geist/files/geist-latin-wght-normal.woff2`)}') format('woff2'); font-weight: 100 900; }
* { box-sizing: border-box; margin: 0; padding: 0; }
html, body { width: 1080px; height: ${altura}px; overflow: hidden; }
body { position: relative; background-color: oklch(0.155 0 0); color: oklch(0.98 0 0); font-family: 'Geist', sans-serif;
  background-image: linear-gradient(oklch(1 0 0 / 4.5%) 1px, transparent 1px), linear-gradient(90deg, oklch(1 0 0 / 4.5%) 1px, transparent 1px);
  background-size: 54px 54px; }
.topo { position: absolute; top: 64px; left: 72px; right: 72px; display: flex; align-items: center; gap: 22px; }
.topo img { width: 76px; height: 76px; border-radius: 50%; }
.topo b { font-family: 'Bricolage'; font-weight: 700; font-size: 40px; letter-spacing: -0.5px; }
.topo span { margin-left: auto; font-size: 30px; color: oklch(1 0 0 / 55%); font-variant-numeric: tabular-nums; }
.miolo { position: absolute; left: 72px; right: 72px; }
.chapeu { font-size: 34px; color: oklch(1 0 0 / 65%); margin-bottom: 22px; }
h1 { font-family: 'Bricolage'; font-weight: 800; font-size: 104px; line-height: 0.98; letter-spacing: -3px; }
h1.medio { font-size: 88px; }
.pilula { display: inline-block; color: ${COR.tinta}; padding: 0 26px 8px; border-radius: 40px; transform: rotate(-2deg); margin-top: 6px; }
.sub { font-size: 40px; line-height: 1.3; color: oklch(1 0 0 / 78%); margin-top: 32px; max-width: 900px; }
.celular { position: absolute; left: 50%; width: 600px; transform: translateX(-50%); border-radius: 70px; border: 12px solid oklch(0.3 0 0);
  overflow: hidden; box-shadow: 0 30px 120px oklch(0 0 0 / 70%); background: #000; }
.celular img { display: block; width: 100%; }
.rodape { position: absolute; bottom: 60px; left: 72px; right: 72px; display: flex; justify-content: space-between; font-size: 28px; color: oklch(1 0 0 / 50%); }
.seta { position: absolute; bottom: 140px; right: 72px; font-family: 'Bricolage'; font-weight: 700; font-size: 40px; }
.cartao { border-radius: 48px; padding: 44px 50px; }
.lista { columns: 2; column-gap: 40px; font-size: 35px; line-height: 1.32; }
.lista li { list-style: none; break-inside: avoid; padding: 7px 0; border-bottom: 1px solid oklch(1 0 0 / 10%); }
.chip { display: inline-block; font-size: 32px; font-weight: 600; padding: 14px 28px; border-radius: 40px; color: ${COR.tinta}; }
`

export const pagina = (altura, corpo) => `<!doctype html><html lang="pt-BR"><head><meta charset="utf-8"><style>${css(altura)}</style></head><body>${corpo}</body></html>`
export const topo = (n, total) => `<div class="topo"><img src="${url('web/public/icon-512.png')}"><b>Concentra</b>${n ? `<span>${n}/${total}</span>` : ''}</div>`
export const pil = (texto, cor) => `<span class="pilula" style="background:${COR[cor]}">${texto}</span>`
export const rodape = (esq = 'concentra-carnaval.com', dir = '') => `<div class="rodape"><span>${esq}</span><span>${dir}</span></div>`
export const celular = (print, top) => `<div class="celular" style="top:${top}px"><img src="${url(`posts/instagram/prints/${print}.png`)}"></div>`

