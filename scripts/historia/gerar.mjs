// Gera web/public/historia.json: campeãs e classificação de todos os carnavais de SP (1950–hoje).
//
// Fonte: Wikipédia PT, páginas "Resultados do Carnaval de São Paulo em ANO" e "Lista de campeãs do
// carnaval de São Paulo" (resultados são fatos; o texto dos artigos não é copiado). Fotos: Wikimedia
// Commons, só com licença livre e crédito (fotos.json, escolhidas e conferidas à mão em 04/12/2026).
// Os logos das escolas NÃO entram: na Wikipédia eles são "conteúdo restrito".
//
// Uso (na raiz do projeto):
//   node scripts/historia/baixar.mjs   # baixa o wikitext para scripts/historia/.cache (devagar, a API limita)
//   node scripts/historia/gerar.mjs    # lê o cache e escreve web/public/historia.json
import { readFileSync, readdirSync, writeFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { lerAno, limpar, tabelas } from './parse.mjs'

const AQUI = dirname(fileURLToPath(import.meta.url))
const CACHE = join(AQUI, '.cache')
const SAIDA = join(AQUI, '../../web/public/historia.json')
const WIKI = 'https://pt.wikipedia.org/wiki/'
const url = (t) => WIKI + encodeURIComponent(t.replace(/ /g, '_'))
const ler = (t) => readFileSync(join(CACHE, t.replace(/[^\w\d ]/g, '_') + '.txt'), 'utf8')
const norm = (s) => (s ?? '').normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().replace(/[^a-z0-9]/g, '')

// Escolas do app (slug) pelo título da página na Wikipédia
const SLUGS = {
  'Acadêmicos do Tatuapé': 'academicos-do-tatuape', 'Acadêmicos do Tucuruvi': 'academicos-do-tucuruvi', 'Águia de Ouro': 'aguia-de-ouro',
  'Barroca Zona Sul': 'barroca-zona-sul', 'Brinco da Marquesa': 'brinco-da-marquesa', 'Camisa 12 (escola de samba)': 'camisa-12',
  'Camisa Verde e Branco': 'camisa-verde-e-branco', 'Colorado do Brás': 'colorado-do-bras', 'Dom Bosco (escola de samba)': 'dom-bosco-de-itaquera',
  'Dragões da Real (escola de samba)': 'dragoes-da-real', 'Dragões da Real': 'dragoes-da-real', 'Estrela do Terceiro Milênio': 'estrela-do-terceiro-milenio',
  'Gaviões da Fiel': 'gavioes-da-fiel', 'Imperador do Ipiranga': 'imperador-do-ipiranga', 'Imperatriz da Paulicéia': 'imperatriz-da-pauliceia',
  'Império de Casa Verde': 'imperio-de-casa-verde', 'Independente Tricolor': 'independente-tricolor', 'Mancha Verde': 'mancha-verde',
  'Mocidade Alegre': 'mocidade-alegre', 'Mocidade Unida da Mooca': 'mocidade-unida-da-mooca', 'Morro da Casa Verde': 'morro-da-casa-verde',
  'Nenê de Vila Matilde': 'nene-de-vila-matilde', 'Pérola Negra (escola de samba)': 'perola-negra', 'Primeira da Cidade Líder': 'primeira-da-cidade-lider',
  'Rosas de Ouro': 'rosas-de-ouro', 'Tom Maior': 'tom-maior', 'Torcida Jovem do Santos': 'torcida-jovem', 'Unidos de Santa Bárbara': 'unidos-de-santa-barbara',
  'Unidos de São Lucas': 'unidos-de-sao-lucas', 'Unidos de Vila Maria': 'unidos-de-vila-maria', 'Unidos do Peruche': 'unidos-do-peruche',
  'Vai-Vai': 'vai-vai', 'X-9 Paulistana': 'x-9-paulistana',
}
const slugPorNome = Object.fromEntries(Object.entries(SLUGS).map(([t, s]) => [norm(t.replace(/ \(escola de samba\)$/, '')), s]))
const slugDe = (link, nome) => SLUGS[link] ?? slugPorNome[norm(nome)] ?? null

// Marcação de cor das tabelas: verde = desfile das campeãs (elite) ou subiu; vermelho = rebaixada
const VERDE = /^(def7cd|ace1af|d0f0c0|dff0d8|ccffcc|cfc)$/i, VERMELHO = /^(ffcccc|ffd1d1|ffcaca|ff6347|fcc|ffc0c0)$/i
const marca = (cor) => (!cor ? null : VERDE.test(cor) ? 'v' : VERMELHO.test(cor) ? 'r' : null)

const tipoDe = (g) => (/cord[õo]/i.test(g.nome + ' ' + g.pai) ? 'cordoes' : /bloco/i.test(g.nome + ' ' + g.pai) ? 'blocos' : 'escolas')
// "Grupo 3 - Oeste" e "Grupo 3 Leste" são o mesmo nível (divididos por região)
const base = (n) => n.replace(/\s*-?\s*\b(oeste|leste|norte|sul)\b( \d)?$/i, '').trim()

// ---------- Resultados ano a ano (1966 em diante) ----------
const anos = []
for (const f of readdirSync(CACHE).filter((f) => /em \d{4}\.txt$/.test(f)).sort()) {
  const ano = +f.match(/(\d{4})/)[1]
  const lido = lerAno(readFileSync(join(CACHE, f), 'utf8'), ano)
  const niveis = { escolas: [], blocos: [], cordoes: [] }
  const grupos = lido.grupos.map((g) => {
    const tipo = tipoDe(g)
    const b = base(g.nome)
    if (!niveis[tipo].includes(b)) niveis[tipo].push(b)
    let pos = null
    return {
      nome: g.nome,
      tipo,
      nivel: niveis[tipo].indexOf(b) + 1, // 1 = elite daquele tipo
      // [colocação, escola, slug, enredo, carnavalesco, pontos, marca, situação]
      linhas: g.classificacao.map((c) => {
        const p = /^\d+/.test(c.pos ?? '') ? parseInt(c.pos) : null
        if (p) pos = p
        let pontos = c.pontos && /\d/.test(c.pontos) ? c.pontos : null
        let situacao = c.situacao
        if (!pontos && situacao && /^-?\d+([.,]\d+)?$/.test(situacao)) { pontos = situacao; situacao = null }
        return [p, c.escola.replace(/\s*†\s*/g, '').trim(), slugDe(c.link, c.escola), c.enredo || null, c.carnavalesco || null, pontos, marca(c.cor), situacao || null]
      }),
    }
  })
  anos.push({ ano, fonte: url(`Resultados do Carnaval de São Paulo em ${ano}`), grupos })
}

// ---------- Campeãs da elite (lista oficial), inclusive os carnavais não oficiais de 1950–1965 ----------
const listaTitulo = 'Lista de campeãs do carnaval de São Paulo'
const lista = ler(listaTitulo)
const campeasLista = []
for (const t of tabelas(lista)) {
  let ultimo = null
  for (let l of t.linhas) {
  let a = +l[0]?.txt
  // Empate: o ano veio com rowspan na linha de cima, então esta linha começa pela escola
  if (!(a > 1900) && ultimo && /\[\[/.test(l[0]?.bruto ?? '')) { a = ultimo; l = [null, ...l] }
  if (a > 1900) ultimo = a
  if (a > 1900 && l[1]?.txt && !/cancelad/i.test(l[1].txt)) campeasLista.push({ ano: a, escola: l[1].txt.replace(/†/g, '').trim(), link: (l[1].bruto.match(/\[\[([^\]|#]+)/) || [])[1]?.trim() ?? null, enredo: l[3]?.txt || null, carnavalesco: l[4]?.txt || null })
  }
}

// Cores das escolas (tabela de títulos da lista: cada escola com suas cores em bgcolor)
const cores = {}
{
  const ini = lista.indexOf('!colspan=3 |Agremiação')
  const trecho = lista.slice(ini, lista.indexOf('\n|}', ini))
  for (const bloco of trecho.split('\n|-')) {
    const cs = [...bloco.matchAll(/bgcolor=#?([0-9a-z]+)\s*\|/gi)].map((m) => m[1])
    const nome = bloco.match(/\[\[([^\]|]+)(?:\|[^\]]*)?\]\]/)
    if (nome && cs.length) cores[nome[1].trim()] = cs.map((c) => (/^[0-9a-f]{3,6}$/i.test(c) ? '#' + c : c))
  }
}

// Campeãs por ano na elite: até 1965 pela lista; de 1966 em diante pela classificação (pega empates)
const campeas = []
for (const c of campeasLista) if (c.ano < 1966) campeas.push({ ano: c.ano, escola: c.escola, slug: slugDe(c.link, c.escola), enredo: c.enredo, carnavalesco: c.carnavalesco, oficial: false })
for (const a of anos) {
  const elite = a.grupos.find((g) => g.tipo === 'escolas' && g.nivel === 1)
  for (const l of elite?.linhas.filter((l) => l[0] === 1) ?? []) {
    const daLista = campeasLista.find((c) => c.ano === a.ano && norm(c.escola) === norm(l[1]))
    campeas.push({ ano: a.ano, escola: l[1], slug: l[2], enredo: l[3] ?? daLista?.enredo ?? null, carnavalesco: l[4] ?? daLista?.carnavalesco ?? null, pontos: l[5], oficial: a.ano >= 1968 })
  }
}
campeas.sort((x, y) => x.ano - y.ano)

// Número do título de cada campeã (1º, 2º…) e o ranking
const contagem = {}
for (const c of campeas) c.titulo = contagem[c.escola] = (contagem[c.escola] ?? 0) + 1
const ranking = Object.entries(contagem)
  .map(([escola, titulos]) => ({ escola, titulos, slug: campeas.find((c) => c.escola === escola).slug, anos: campeas.filter((c) => c.escola === escola).map((c) => c.ano) }))
  .sort((a, b) => b.titulos - a.titulos || a.anos.at(-1) - b.anos.at(-1))

// ---------- Fotos e cores por escola (pelo nome) ----------
const fotos = JSON.parse(readFileSync(join(AQUI, 'fotos.json'), 'utf8'))
const escolas = {}
const nomes = new Set([...campeas.map((c) => c.escola), ...anos.flatMap((a) => a.grupos.filter((g) => g.tipo === 'escolas' && g.nivel <= 3).flatMap((g) => g.linhas.filter((l) => l[0] === 1 || l[2]).map((l) => l[1])))])
for (const nome of nomes) {
  const f = Object.entries(fotos).find(([n]) => norm(n) === norm(nome))?.[1]
  const c = Object.entries(cores).find(([n]) => norm(n.replace(/ \(escola de samba\)$/, '')) === norm(nome))?.[1]
  if (!f && !c) continue
  escolas[nome] = {
    ...(c && { cores: c }),
    ...(f && { foto: { src: f.thumb.replace(/\?.*$/, '').replace('//thumb.wikimedia.org/', '//upload.wikimedia.org/') /* 960px: o Commons só serve tamanhos padrão */, pagina: f.pagina, autor: f.autor, licenca: f.licenca } }),
  }
}

const saida = {
  geradoEm: new Date().toISOString().slice(0, 10),
  fontes: { lista: url(listaTitulo), acesso: url('Lista de campeãs do carnaval de São Paulo - Grupo de acesso') },
  campeas,
  ranking,
  escolas,
  anos: anos.reverse(), // mais recente primeiro
}
writeFileSync(SAIDA, JSON.stringify(saida))

// ---------- titulos.json: arquivo leve para a página de cada escola (por slug) ----------
// especial: anos campeã da elite (inclui 1950–1967 não oficiais e empates); acesso: campeã de outro grupo de escolas
const titulos = {}
const de = (slug) => (titulos[slug] ??= { especial: [], acesso: [] })
for (const c of campeas) if (c.slug) de(c.slug).especial.push(c.ano)
for (const a of [...anos].sort((x, y) => x.ano - y.ano))
  for (const g of a.grupos.filter((g) => g.tipo === 'escolas' && g.nivel > 1))
    for (const l of g.linhas.filter((l) => l[0] === 1 && l[2])) de(l[2]).acesso.push({ ano: a.ano, grupo: g.nome })
writeFileSync(join(AQUI, '../../web/public/titulos.json'), JSON.stringify(titulos))
const semSlug = ranking.filter((r) => !r.slug).map((r) => r.escola)
console.log(`titulos.json: ${Object.keys(titulos).length} escolas${semSlug.length ? ` · campeãs fora do app: ${semSlug.join(', ')}` : ''}`)
const tam = Buffer.byteLength(JSON.stringify(saida))
console.log(`historia.json: ${anos.length} anos, ${campeas.length} campeãs, ${ranking.length} escolas campeãs, ${Object.keys(escolas).length} com foto/cor, ${(tam / 1024).toFixed(0)} KB`)
console.log(ranking.slice(0, 8).map((r) => `${r.escola} ${r.titulos}`).join(' · '))
void limpar
