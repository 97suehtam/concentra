// Gera as artes dos primeiros posts do Instagram (HTML → PNG pelo Edge headless).
// Uso: node scripts/instagram/artes.mjs   (antes, tire os prints: node scripts/instagram/foto.mjs posts/instagram/prints/lista.json)
// Saída: posts/instagram/<post>/<n>.png  (feed 1080×1350, Reels 1080×1920)
import { execFileSync } from 'node:child_process'
import { mkdirSync, writeFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { pathToFileURL } from 'node:url'

const RAIZ = resolve('.')
const url = (p) => pathToFileURL(resolve(RAIZ, p)).href
const FONTES = 'web/node_modules/@fontsource-variable'

const COR = {
  lima: 'oklch(0.92 0.21 127)', lavanda: 'oklch(0.83 0.1 295)', rosa: 'oklch(0.8 0.14 350)',
  amarelo: 'oklch(0.91 0.17 98)', ceu: 'oklch(0.83 0.1 225)', tinta: 'oklch(0.17 0.01 127)',
}

const css = (altura) => `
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

const pagina = (altura, corpo) => `<!doctype html><html lang="pt-BR"><head><meta charset="utf-8"><style>${css(altura)}</style></head><body>${corpo}</body></html>`
const topo = (n, total) => `<div class="topo"><img src="${url('web/public/icon-512.png')}"><b>Concentra</b>${n ? `<span>${n}/${total}</span>` : ''}</div>`
const pil = (texto, cor) => `<span class="pilula" style="background:${COR[cor]}">${texto}</span>`
const rodape = (esq = 'concentra-carnaval.com', dir = '') => `<div class="rodape"><span>${esq}</span><span>${dir}</span></div>`
const celular = (print, top) => `<div class="celular" style="top:${top}px"><img src="${url(`posts/instagram/prints/${print}.png`)}"></div>`

// Slide com título no alto e o celular saindo pela borda de baixo
const comPrint = (n, total, titulo, sub, print) => pagina(1350, `${topo(n, total)}
  <div class="miolo" style="top:190px"><h1 class="medio">${titulo}</h1><p class="sub" style="margin-top:22px;font-size:36px">${sub}</p></div>
  ${celular(print, 560)}`)

const POSTS = {
  '01-apresentacao': [
    pagina(1350, `${topo(1, 6)}
      <div class="miolo" style="top:330px">
        <p class="chapeu">Carnaval SP 2027</p>
        <h1>Todo o carnaval<br>num ${pil('lugar só', 'lima')}</h1>
        <p class="sub">Escolas, sambas, ensaios técnicos e ingressos. No seu bolso, de graça.</p>
      </div>
      <img src="${url('web/public/icon-512.png')}" style="position:absolute;right:-70px;bottom:-60px;width:470px;border-radius:50%;opacity:.95;transform:rotate(-12deg)">
      <div class="seta" style="left:72px;right:auto">Arrasta pro lado →</div>`),
    comPrint(2, 6, `Cada escola tem<br>${pil('sua página', 'lavanda')}`, 'Enredo, ordem de desfile, clipe do samba e o ingresso da noite.', 'escola'),
    comPrint(3, 6, `Monte a sua<br>${pil('grade', 'lima')}`, 'Marque as escolas que você quer ver e saiba a ordem de cada noite.', 'grade'),
    comPrint(4, 6, `Contagem pro<br>${pil('Anhembi', 'amarelo')}`, 'E um jogo de bateria de 1 minuto pra passar o tempo na fila.', 'home'),
    comPrint(5, 6, `Todas as<br>${pil('campeãs', 'amarelo')}`, 'Ranking de títulos e a classificação de cada ano, desde 1950.', 'hall'),
    pagina(1350, `${topo(6, 6)}
      <div class="miolo" style="top:330px">
        <h1>Grátis e<br>${pil('sem instalar', 'rosa')}</h1>
        <p class="sub">Abre direto no navegador do celular. Dá pra salvar na tela inicial como um app.</p>
        <div class="cartao" style="background:${COR.lima};color:${COR.tinta};margin-top:64px;font-family:'Bricolage';font-weight:800;font-size:64px;letter-spacing:-1px">concentra-carnaval.com</div>
        <p class="sub" style="font-family:'Bricolage';font-weight:700;color:#fff;font-size:48px">Link na bio 👆</p>
      </div>
      ${rodape('App de fã, independente da Liga-SP e das escolas.')}`),
  ],
  '02-reels-grade': [
    pagina(1920, `${topo()}
      <div class="miolo" style="top:330px;text-align:center">
        <h1 style="font-size:116px">Monte sua ${pil('grade', 'lima')}<br>em 15 segundos</h1>
        <p class="sub" style="margin:30px auto 0">Carnaval SP 2027 · Anhembi</p>
      </div>
      ${celular('grade', 800)}`),
  ],
  '03-minidesfiles': [
    pagina(1350, `${topo(1, 5)}
      <div class="miolo" style="top:300px">
        <p class="chapeu">Fábrica do Samba · 05 e 06/12</p>
        <h1>Os sambas 2027<br>${pil('na pista', 'rosa')}</h1>
        <p class="sub">Minidesfiles de lançamento: 15 minutos para cada escola, 32 escolas em dois dias.</p>
      </div>
      <div class="seta">Arrasta →</div>
      ${rodape('concentra-carnaval.com', 'Fonte: Liga-SP / SRzd')}`),
    pagina(1350, `${topo(2, 5)}
      <div class="miolo" style="top:190px">
        <h1 class="medio">Sábado, ${pil('05/12', 'lima')}</h1>
        <p style="margin:30px 0 34px"><span class="chip" style="background:${COR.amarelo}">Portões 17h · começa 18h15</span></p>
        <ul class="lista">${['Unidos de Santa Bárbara', 'Brinco da Marquesa', 'Unidos do Peruche', 'Imperatriz da Pauliceia', 'Imperador do Ipiranga', 'X-9 Paulistana', 'Mancha Verde', 'Rosas de Ouro', 'Águia de Ouro', 'Pérola Negra', 'Estrela do Terceiro Milênio', 'Barroca Zona Sul', 'Dragões da Real', 'Acadêmicos do Tatuapé', 'Mocidade Unida da Mooca', 'Camisa Verde e Branco', 'Colorado do Brás', 'Acadêmicos do Tucuruvi'].map((e) => `<li>${e}</li>`).join('')}</ul>
      </div>
      ${rodape('18 escolas', 'Fonte: Liga-SP / SRzd')}`),
    pagina(1350, `${topo(3, 5)}
      <div class="miolo" style="top:190px">
        <h1 class="medio">Domingo, ${pil('06/12', 'lavanda')}</h1>
        <p style="margin:30px 0 34px"><span class="chip" style="background:${COR.amarelo}">Entrada 15h · começa 16h</span></p>
        <ul class="lista">${['Nenê de Vila Matilde', 'Unidos de São Lucas', 'Torcida Jovem', 'Primeira da Cidade Líder', 'Camisa 12', 'Unidos de Vila Maria', 'Dom Bosco de Itaquera', 'Morro da Casa Verde', 'Independente Tricolor', 'Império de Casa Verde', 'Gaviões da Fiel', 'Mocidade Alegre', 'Tom Maior', 'Vai-Vai'].map((e) => `<li>${e}</li>`).join('')}</ul>
      </div>
      ${rodape('14 escolas', 'Fonte: Liga-SP / SRzd')}`),
    pagina(1350, `${topo(4, 5)}
      <div class="miolo" style="top:190px">
        <h1 class="medio">Como ${pil('ir', 'ceu')}</h1>
        <div class="cartao" style="background:oklch(0.205 0 0);margin-top:56px;font-size:40px;line-height:1.35">
          <p style="font-size:30px;color:oklch(1 0 0 / 55%)">LOCAL</p>
          <p style="font-family:'Bricolage';font-weight:700;font-size:52px">Fábrica do Samba</p>
          <p>Av. Dr. Abrahão Ribeiro, 740</p>
        </div>
        <div class="cartao" style="background:${COR.amarelo};color:${COR.tinta};margin-top:28px;font-size:40px;line-height:1.35">
          <p style="font-size:30px;opacity:.7">ENTRADA</p>
          <p style="font-family:'Bricolage';font-weight:700;font-size:52px">1 kg de alimento não perecível</p>
        </div>
        <p class="sub" style="margin-top:44px">Quer chegar sabendo o samba? Os clipes oficiais de 2027 das 32 escolas estão no app.</p>
      </div>
      ${rodape('concentra-carnaval.com', 'Fonte: Liga-SP / SRzd')}`),
    pagina(1350, `${topo(5, 5)}
      <div class="miolo" style="top:360px">
        <h1>Quem você<br>vai ${pil('ver?', 'rosa')}</h1>
        <p class="sub">Conta aqui nos comentários 👇 e monte sua grade das noites no Anhembi.</p>
        <p class="sub" style="font-family:'Bricolage';font-weight:700;color:#fff;font-size:48px;margin-top:60px">Link na bio 👆</p>
      </div>
      ${rodape('App de fã, independente da Liga-SP e das escolas.')}`),
  ],
}

const lista = []
for (const [post, slides] of Object.entries(POSTS)) {
  mkdirSync(`posts/instagram/${post}/html`, { recursive: true })
  slides.forEach((html, i) => {
    const arq = `posts/instagram/${post}/html/${i + 1}.html`
    writeFileSync(arq, html)
    lista.push({ url: url(arq), saida: `posts/instagram/${post}/${i + 1}.png`, largura: 1080, altura: post.includes('reels') ? 1920 : 1350, espera: 800 })
  })
}
writeFileSync('posts/instagram/lista-artes.json', JSON.stringify(lista, null, 1))
execFileSync(process.execPath, ['scripts/instagram/foto.mjs', 'posts/instagram/lista-artes.json'], { stdio: 'inherit' })
