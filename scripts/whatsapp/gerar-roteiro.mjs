// Gera os posts fixos do canal do WhatsApp, um arquivo por dia em posts/roteiro/AAAA-MM-DD.md.
// Fase 1 ("Escola do dia", 07/12 em diante, na ordem dos desfiles) vem do banco + web/public/titulos.json;
// lançamento e festas de fim de ano são textos fixos daqui. Revisar os arquivos antes de postar.
// Uso: node --env-file=.env scripts/whatsapp/gerar-roteiro.mjs   (lê com a chave pública)
import { createClient } from '@supabase/supabase-js'
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs'

const SITE = 'https://concentra-carnaval.com'
const link = (rota, campanha) => `${SITE}/?utm_source=whatsapp&utm_campaign=${campanha}#/${rota}`
const DIAS = ['domingo', 'segunda', 'terça', 'quarta', 'quinta', 'sexta', 'sábado']
const ORDINAL = ['', '1ª', '2ª', '3ª', '4ª', '5ª', '6ª', '7ª', '8ª', '9ª', '10ª']

const sb = createClient(process.env.SUPABASE_URL, process.env.SUPABASE_ANON_KEY, { auth: { persistSession: false } })
const titulos = JSON.parse(readFileSync('web/public/titulos.json', 'utf8'))

const { data: desfiles, error } = await sb
  .from('desfiles')
  .select('ordem, enredo_titulo, noites(data, grupos(nome)), escolas(nome, slug, bairro, fundacao, ultimo_samba_spotify_url)')
if (error) throw error

// Ordem dos posts: Especial (sexta, sábado), Acesso I, Acesso II; dentro da noite, ordem de desfile
const PESO = { '2027-02-05': 1, '2027-02-06': 2, '2027-02-07': 3, '2027-01-30': 4 }
desfiles.sort((a, b) => PESO[a.noites.data] - PESO[b.noites.data] || a.ordem - b.ordem)

const dataBR = (iso) => { const [, m, d] = iso.split('-'); return `${d}/${m}` }
const diaSemana = (iso) => DIAS[new Date(iso + 'T12:00:00-03:00').getDay()]
const listaAnos = (anos) => anos.length <= 2 ? anos.join(' e ') : `${anos.slice(0, -1).join(', ')} e ${anos.at(-1)}`

function postEscola(d) {
  const e = d.escolas
  const t = titulos[e.slug] ?? { especial: [], acesso: [] }
  const linhas = [`🥁 *Escola do dia: ${e.nome}*`, '']
  const fundada = e.fundacao ? `fundada em ${e.fundacao.slice(0, 4)}` : null
  if (e.bairro || fundada) linhas.push(`📍 ${[e.bairro, fundada].filter(Boolean).join(' · ')}`)
  if (t.especial.length) {
    const n = t.especial.length
    const ultimos = t.especial.slice(-3)
    linhas.push(`🏆 ${n} ${n === 1 ? 'título' : 'títulos'} no Especial${n > 3 ? `, os últimos em ${listaAnos(ultimos)}` : ` (${listaAnos(t.especial)})`}`)
  } else if (t.acesso.length) {
    const anos = [...new Set(t.acesso.map((a) => a.ano))].sort()
    linhas.push(anos.length > 3
      ? `🏆 ${anos.length} vezes campeã nos grupos de acesso, a última em ${anos.at(-1)}`
      : `🏆 Campeã nos grupos de acesso em ${listaAnos(anos)}`)
  }
  if (d.enredo_titulo) linhas.push(`🎭 Enredo 2027: "${d.enredo_titulo}"`)
  const grupo = d.noites.grupos.nome.replace(/^Grupo /, '')
  linhas.push(`📅 Desfila ${diaSemana(d.noites.data).startsWith('s') && diaSemana(d.noites.data) !== 'sábado' ? 'na' : 'no'} ${diaSemana(d.noites.data)}, ${dataBR(d.noites.data)}: ${ORDINAL[d.ordem]} escola da noite do ${grupo}`)
  if (e.ultimo_samba_spotify_url) linhas.push(`🎧 Samba 2027: ${e.ultimo_samba_spotify_url}`)
  linhas.push('', `Clipe oficial, títulos e notícias 👉 ${link(`escola/${e.slug}`, 'escola-do-dia')}`)
  return linhas.join('\n')
}

// Textos fixos (lançamento e festas). Os de lançamento repetem docs/whatsapp-canal.md.
const FIXOS = {
  '2026-12-06': {
    '12h': `Bem-vindo à concentração! 🥁

Aqui você recebe o essencial do Carnaval SP 2027:
• os avisos de cada noite no Anhembi
• sambas e ensaios técnicos
• ingressos e como chegar

Primeiro desfile: 30/01 (Acesso II). Especial: 05 e 06/02.

Monte sua grade de escolas 👉 ${link('grade', 'lancamento')}`,
    '18h': `🎶 Já decorou o samba da sua escola?

Os sambas de 2027 do Especial e do Acesso estão no Spotify, em 3 discos. No Concentra, cada escola tem o clipe oficial da Liga.

A partir de amanhã, todo dia ao meio-dia tem *Escola do dia* aqui no canal. Começa pela Pérola Negra, a 1ª a desfilar no Especial.

Ouça e escolha sua escola 👉 ${link('desfiles', 'sambas')}`,
  },
  '2026-12-13': {
    '18h': `📊 *Enquete:* qual escola você vai defender no Anhembi? 💚

(usar o recurso de enquete do canal, até 12 opções: as 11 escolas com mais títulos + "Outra, conta no app!")

Marque a sua escola do coração no app 👉 ${link('perfil', 'enquete')}`,
  },
  '2026-12-24': {
    '18h': `🎄 *Feliz Natal, folia!*

Que a ceia de hoje tenha samba no fundo e a família toda cantando o refrão da sua escola.

Faltam 37 dias para o primeiro desfile no Anhembi. A gente se vê amanhã com mais carnaval por aqui. ❤️`,
  },
  '2026-12-25': {
    '12h': `🎁 Natal é dia de descansar, mas a bateria não para.

Já testou o *Assume a bateria*? É um jogo de 1 minuto no Concentra: surdo, caixa e tamborim no tempo certo, com nota de 9,0 a 10 como na apuração.

Bata seu recorde e mande pra família 👉 ${link('desfiles', 'natal')}

Boas festas! 🥁`,
  },
  '2026-12-31': {
    '18h': `🥂 *Feliz 2027!*

Ano novo é ano de carnaval: em 30 dias o Anhembi abre os portões.

Obrigado por estar aqui na concentração. Que 2027 venha com samba no pé, nota 10 em todos os quesitos e a sua escola campeã. ✨`,
  },
  '2027-01-01': {
    '12h': `🗓️ 1º de janeiro de 2027. *Faltam 29 dias.*

Bom momento para se organizar:
• monte sua grade das noites que você vai 👉 ${link('grade', 'ano-novo')}
• veja os setores e onde comprar ingresso 👉 ${link('ingressos', 'ano-novo')}

Amanhã a Escola do dia volta. Bom ano! 🥁`,
  },
}

// Distribui as 32 escolas a partir de 07/12, pulando os dias de festa ao meio-dia (25/12 e 01/01)
const PULAR = new Set(['2026-12-25', '2027-01-01'])
const dias = {}
for (const [dia, posts] of Object.entries(FIXOS)) dias[dia] = { ...posts }
let atual = new Date('2026-12-07T12:00:00Z')
for (const d of desfiles) {
  let iso = atual.toISOString().slice(0, 10)
  while (PULAR.has(iso)) { atual.setUTCDate(atual.getUTCDate() + 1); iso = atual.toISOString().slice(0, 10) }
  dias[iso] = { ...dias[iso], '12h': postEscola(d) }
  atual.setUTCDate(atual.getUTCDate() + 1)
}

mkdirSync('posts/roteiro', { recursive: true })
for (const [dia, posts] of Object.entries(dias).sort()) {
  const partes = [`# ${diaSemana(dia)}, ${dataBR(dia)}`]
  for (const h of ['12h', '18h']) if (posts[h]) partes.push(`## ${h}\n\n${posts[h]}`)
  writeFileSync(`posts/roteiro/${dia}.md`, partes.join('\n\n') + '\n')
}
const ordenados = Object.keys(dias).sort()
console.log(`${ordenados.length} dias gerados, de ${ordenados[0]} a ${ordenados.at(-1)} (${desfiles.length} escolas)`)
