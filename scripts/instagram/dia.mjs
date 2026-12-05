// Arte do Instagram do dia, a partir de um JSON simples que o robô diário escreve.
// Uso: node scripts/instagram/dia.mjs posts/diario/AAAA-MM-DD-instagram.json
// Saída: posts/diario/AAAA-MM-DD-instagram/<n>.png (1080×1350, carrossel se houver mais de um slide)
//
// Formato do JSON:
// { "slides": [
//   { "tipo": "capa",  "chapeu": "Fábrica do Samba · hoje", "titulo": "Os sambas 2027", "destaque": "na pista", "cor": "rosa",
//     "texto": "Uma ou duas frases.", "fonte": "SRzd" },
//   { "tipo": "lista", "titulo": "Hoje passam", "destaque": "18 escolas", "cor": "lima", "chip": "Portões 17h · começa 18h15",
//     "itens": ["Escola 1", "Escola 2"], "fonte": "Liga-SP" },
//   { "tipo": "texto", "titulo": "Como", "destaque": "ir", "cor": "ceu", "texto": "...", "fonte": "..." },
//   { "tipo": "fim", "titulo": "Quem você vai", "destaque": "ver?", "cor": "rosa", "texto": "Conta aqui nos comentários 👇" }
// ] }
// cor: lima | lavanda | rosa | amarelo | ceu. Títulos curtos (até ~24 letras por linha).
import { execFileSync } from 'node:child_process'
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { basename, dirname, join } from 'node:path'
import { COR, pagina, pil, rodape, topo, url } from './estilo.mjs'

const entrada = process.argv[2]
if (!entrada) { console.error('Uso: node scripts/instagram/dia.mjs <arquivo.json>'); process.exit(1) }
const { slides } = JSON.parse(readFileSync(entrada, 'utf8'))
if (!Array.isArray(slides) || !slides.length) { console.error('JSON sem "slides"'); process.exit(1) }

const esc = (s = '') => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
const corOk = (c) => (COR[c] && c !== 'tinta' ? c : 'lima')
const total = slides.length
const mostra = (i) => (total > 1 ? [i + 1, total] : [])

const titulo = (s) => {
  const t = `${esc(s.titulo)}${s.destaque ? `<br>${pil(esc(s.destaque), corOk(s.cor))}` : ''}`
  const longo = Math.max(...[s.titulo, s.destaque].filter(Boolean).map((x) => x.length)) > 16
  return `<h1${longo ? ' class="medio"' : ''}>${t}</h1>`
}
const fonte = (s) => rodape('concentra-carnaval.com', s.fonte ? `Fonte: ${esc(s.fonte)}` : '')

const MOLDE = {
  capa: (s, i) => pagina(1350, `${topo(...mostra(i))}
    <div class="miolo" style="top:300px">
      ${s.chapeu ? `<p class="chapeu">${esc(s.chapeu)}</p>` : ''}
      ${titulo(s)}
      ${s.texto ? `<p class="sub">${esc(s.texto)}</p>` : ''}
    </div>
    ${total > 1 && i === 0 ? '<div class="seta">Arrasta →</div>' : ''}
    ${fonte(s)}`),
  lista: (s, i) => pagina(1350, `${topo(...mostra(i))}
    <div class="miolo" style="top:190px">
      ${titulo({ ...s, titulo: s.titulo })}
      ${s.chip ? `<p style="margin:30px 0 34px"><span class="chip" style="background:${COR.amarelo}">${esc(s.chip)}</span></p>` : '<div style="height:34px"></div>'}
      <ul class="lista"${(s.itens || []).length <= 8 ? ' style="columns:1"' : ''}>${(s.itens || []).map((e) => `<li>${esc(e)}</li>`).join('')}</ul>
    </div>
    ${fonte(s)}`),
  texto: (s, i) => pagina(1350, `${topo(...mostra(i))}
    <div class="miolo" style="top:260px">
      ${s.chapeu ? `<p class="chapeu">${esc(s.chapeu)}</p>` : ''}
      ${titulo(s)}
      <div class="cartao" style="background:oklch(0.205 0 0);margin-top:56px;font-size:42px;line-height:1.38">${esc(s.texto)}</div>
    </div>
    ${fonte(s)}`),
  fim: (s, i) => pagina(1350, `${topo(...mostra(i))}
    <div class="miolo" style="top:360px">
      ${titulo({ titulo: 'Tudo no app', destaque: 'Concentra', cor: 'lima', ...s })}
      <p class="sub">${esc(s.texto || 'Ordem dos desfiles, sambas e ingressos, de graça.')}</p>
      <p class="sub" style="font-family:'Bricolage';font-weight:700;color:#fff;font-size:48px;margin-top:60px">Link na bio 👆</p>
    </div>
    ${rodape('App de fã, independente da Liga-SP e das escolas.')}
    <img src="${url('web/public/icon-512.png')}" style="position:absolute;right:-70px;top:40%;width:300px;border-radius:50%;opacity:.9;transform:rotate(-12deg)">`),
}

const pasta = join(dirname(entrada), basename(entrada, '.json'))
mkdirSync(join(pasta, 'html'), { recursive: true })
const lista = slides.map((s, i) => {
  const molde = MOLDE[s.tipo] || MOLDE.capa
  const arq = join(pasta, 'html', `${i + 1}.html`)
  writeFileSync(arq, molde(s, i))
  return { url: url(arq), saida: join(pasta, `${i + 1}.png`), largura: 1080, altura: 1350, espera: 800 }
})
writeFileSync(join(pasta, 'html', 'lista.json'), JSON.stringify(lista, null, 1))
execFileSync(process.execPath, ['scripts/instagram/foto.mjs', join(pasta, 'html', 'lista.json')], { stdio: 'inherit' })
