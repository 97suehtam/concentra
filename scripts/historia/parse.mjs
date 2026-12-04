// Lê o wikitext das páginas "Resultados do Carnaval de São Paulo em ANO" e extrai a classificação de cada grupo.
import { readFileSync, readdirSync, writeFileSync } from 'node:fs'

// Limpa uma célula de wikitext para texto puro
export function limpar(s) {
  return s
    .replace(/<ref[^>]*\/>/g, '').replace(/<ref[\s\S]*?<\/ref>/g, '')
    .replace(/\{\{tooltip\|([^|}]*)\|[^}]*\}\}/gi, '$1')
    .replace(/\{\{(?:nowrap|small)\|([^}]*)\}\}/gi, '$1')
    .replace(/\{\{[^}]*\}\}/g, '')
    .replace(/\[\[(?:Imagem|Ficheiro|File|Arquivo):[^\]]*\]\]/gi, '')
    .replace(/\[\[[^\]|]*\|([^\]]*)\]\]/g, '$1').replace(/\[\[([^\]]*)\]\]/g, '$1')
    .replace(/\[https?:\/\/\S+ ([^\]]*)\]/g, '$1')
    .replace(/'''?/g, '').replace(/<br\s*\/?>/gi, ' ').replace(/<[^>]+>/g, '')
    .replace(/&nbsp;/g, ' ').replace(/\s+/g, ' ').trim()
}

// Separa os atributos (bgcolor="..." |) do conteúdo de uma célula
function celula(c) {
  // o primeiro | que não está dentro de [[ ]] ou {{ }} separa atributo de conteúdo
  let prof = 0
  for (let i = 0; i < c.length; i++) {
    const d = c.slice(i, i + 2)
    if (d === '[[' || d === '{{') { prof++; i++; continue }
    if (d === ']]' || d === '}}') { prof--; i++; continue }
    if (c[i] === '|' && prof === 0) {
      const attr = c.slice(0, i)
      if (/=/.test(attr) && !/\[\[/.test(attr)) return { attr, txt: c.slice(i + 1) }
      break
    }
  }
  return { attr: '', txt: c }
}

// Divide uma linha "|a||b||c" em células, respeitando [[ ]] e {{ }}
function dividir(linha) {
  const out = []; let prof = 0, ini = 0
  for (let i = 0; i < linha.length; i++) {
    const d = linha.slice(i, i + 2)
    if (d === '[[' || d === '{{') { prof++; i++; continue }
    if (d === ']]' || d === '}}') { prof--; i++; continue }
    if ((d === '||' || d === '!!') && prof === 0) { out.push(linha.slice(ini, i)); ini = i + 2; i++ }
  }
  out.push(linha.slice(ini))
  return out
}

// Lê todas as tabelas de um trecho, inclusive aninhadas: [{cabecalho:[], linhas:[[{attr,txt}]], ini}]
export function tabelas(txt) {
  const res = [], pilha = []
  const linhasTxt = txt.split('\n')
  linhasTxt.forEach((l, n) => {
    const t = l.trimStart()
    if (t.startsWith('{|')) { pilha.push({ corpo: [], ini: n }); return }
    if (t.startsWith('|}')) { const tb = pilha.pop(); if (tb) res.push(montar(tb.corpo.join('\n'), tb.ini)); return }
    if (pilha.length) pilha[pilha.length - 1].corpo.push(t)
  })
  return res
}
function montar(corpo, ini) {
  const cab = [], linhas = []
  for (const bloco of corpo.split(/\n?\|-[^\n]*/)) {
    const cels = []; let ehCab = false
    for (const l of bloco.split('\n')) {
      if (l.startsWith('!')) { ehCab = true; for (const c of dividir(l.slice(1))) cels.push(celula(c)) }
      else if (l.startsWith('|') && !l.startsWith('|+')) { for (const c of dividir(l.slice(1))) cels.push(celula(c)) }
      else if (cels.length && l.trim()) cels[cels.length - 1].txt += ' ' + l
    }
    if (!cels.length) continue
    if (ehCab && !linhas.length) cab.push(...cels.map((c) => limpar(c.txt)))
    else linhas.push(cels.map((c) => ({ attr: c.attr, txt: limpar(c.txt), bruto: c.txt })))
  }
  return { cab, linhas, ini }
}

const norm = (s) => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase()

const NAO_GRUPO = /^(classifica|notas?|premia|ordem|jurad|resultado|apura|desfile|refer|ver tamb|liga|bibliog|estandarte|julgamento|quesitos|campe|transmiss|polêm|polem|curiosid|controv)/i
export function lerAno(txt, ano) {
  // percorre os títulos (== e ===); o grupo atual é o último título que não é "Classificação", "Notas" etc.
  const partes = txt.split(/\n(={2,4})\s*(.+?)\s*\1[ \t]*(?=\n)/)
  const grupos = new Map()
  let atual = 'Geral', pai = null
  for (let i = 0; i < partes.length; i += 3) {
    const corpo = partes[i]
    for (const t of tabelas(corpo)) {
      const c = norm(t.cab.join(' '))
      if (!(/(^| )(col|pos|lugar|classif)/.test(c) && /(escola|agremia|bloco)/.test(c))) continue
      const ic = (re) => t.cab.findIndex((h) => re.test(norm(h)))
      const iCol = ic(/^(col|pos|lugar|classif)/), iEsc = ic(/(escola|agremia|bloco)/), iEnr = ic(/enredo/), iCar = ic(/carnavalesc/), iPts = ic(/(pontos|total|nota)/), iSit = ic(/(rebaix|situa|acesso|observ)/)
      const classificacao = []
      let posAnterior = null
      for (let l of t.linhas) {
        // empate com rowspan: a linha de baixo vem sem a célula da colocação e as colunas andam uma casa
        if (iCol === 0 && l[0] && !/^(\d+º?|[-—*]+|desclass.*|)$/i.test(l[0].txt) && posAnterior != null) l = [{ attr: '', txt: posAnterior, bruto: '' }, ...l]
        // célula só com atributo (bgcolor="..."), sem conteúdo: vira cor
        l = l.map((c) => (/^\s*(bgcolor|style)\s*=/i.test(c.txt) ? { attr: c.txt, txt: '', bruto: '' } : c))
        if (l[iCol]?.txt) posAnterior = l[iCol].txt
        const get = (k) => (k >= 0 && l[k] ? l[k].txt : null)
        const escola = get(iEsc)
        if (!escola) continue
        const cor = (l.map((c) => c.attr).join(' ').match(/(?:bgcolor|background(?:-color)?)\s*[:=]\s*"?#?([0-9a-f]{3,6})/i) || [])[1]
        classificacao.push({ pos: get(iCol), escola, link: (l[iEsc].bruto.match(/\[\[([^\]|#]+)/) || [])[1]?.trim() ?? null, enredo: get(iEnr), carnavalesco: get(iCar), pontos: get(iPts), situacao: get(iSit), cor: cor ?? null })
      }
      if (classificacao.length) grupos.set(pai + '/' + atual, { nome: atual, pai, classificacao }) // a última tabela do grupo vence
    }
    const nivel = partes[i + 1], titulo = partes[i + 2] && limpar(partes[i + 2])
    if (!titulo) continue
    if (NAO_GRUPO.test(titulo)) continue
    if (nivel === '==') pai = titulo
    atual = titulo
  }
  return { ano, grupos: [...grupos.values()] }
}

if (process.argv[1]?.endsWith('parse.mjs')) {
const todos = []
for (const f of readdirSync('wiki').filter((f) => /em \d{4}\.txt$/.test(f)).sort()) {
  const ano = +f.match(/(\d{4})/)[1]
  todos.push(lerAno(readFileSync('wiki/' + f, 'utf8'), ano))
}
writeFileSync('anos.json', JSON.stringify(todos, null, 1))
for (const a of todos) console.log(a.ano, a.grupos.map((g) => `${g.nome}:${g.classificacao.length}${g.aviso ? '!' : ''}`).join(' | '))
}
