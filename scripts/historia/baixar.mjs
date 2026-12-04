// Baixa o wikitext das páginas de resultados do carnaval de SP (Wikipedia PT), devagar, pulando o que já baixou
import { existsSync, mkdirSync, writeFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'
const CACHE = join(dirname(fileURLToPath(import.meta.url)), '.cache')
mkdirSync(CACHE, { recursive: true })
const titulos = ['Lista de campeãs do carnaval de São Paulo', 'Lista de campeãs do carnaval de São Paulo - Grupo de acesso', 'Lista de campeãs do carnaval de São Paulo - Grupos da UESP', 'Resultados do Carnaval de São Paulo na década de 1930']
for (let a = 1966; a <= 2026; a++) titulos.push(`Resultados do Carnaval de São Paulo em ${a}`)
const espera = (ms) => new Promise((r) => setTimeout(r, ms))
for (const t of titulos) {
  const arq = CACHE + '/' + t.replace(/[^\w\d ]/g, '_') + '.txt'
  if (existsSync(arq)) continue
  const u = new URL('https://pt.wikipedia.org/w/api.php')
  Object.entries({ action: 'query', prop: 'revisions', rvprop: 'content', rvslots: 'main', format: 'json', formatversion: '2', titles: t, maxlag: '5' }).forEach(([k, v]) => u.searchParams.set(k, v))
  for (let tent = 0; tent < 5; tent++) {
    const r = await fetch(u, { headers: { 'user-agent': 'concentra-pesquisa/1.0 (projeto pessoal)' } })
    const txt = await r.text()
    if (!txt.startsWith('{')) { await espera(5000 * (tent + 1)); continue }
    const p = JSON.parse(txt).query.pages[0]
    if (p.missing) console.log('falta', t)
    else writeFileSync(arq, p.revisions[0].slots.main.content)
    break
  }
  await espera(1500)
}
console.log('ok')
