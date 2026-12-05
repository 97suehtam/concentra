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

// Ensaios técnicos no Anhembi (agenda oficial da Liga-SP, publicada em 13/07/2026, "sujeita a alteração"):
// https://ligasp.com.br/veja-a-agenda-de-ensaios-tecnicos-para-o-carnaval-sp-2027/  · entrada gratuita
const FONTE_ENSAIOS = 'https://ligasp.com.br/veja-a-agenda-de-ensaios-tecnicos-para-o-carnaval-sp-2027/'
const ENSAIOS = {
  '2026-12-19': [['18h25', 'Unidos de Santa Bárbara'], ['19h20', 'X-9 Paulistana'], ['20h15', 'Unidos de São Lucas'], ['21h10', 'Unidos de Vila Maria'], ['22h10', 'Nenê de Vila Matilde'], ['23h05', 'Unidos do Peruche'], ['0h00', 'Brinco da Marquesa']],
  '2027-01-08': [['20h30', 'Imperatriz da Pauliceia'], ['21h30', 'Mancha Verde'], ['22h30', 'Primeira da Cidade Líder']],
  '2027-01-09': [['17h30', 'Dom Bosco de Itaquera'], ['18h35', 'Colorado do Brás'], ['19h40', 'Império de Casa Verde'], ['20h45', 'Mocidade Alegre'], ['21h50', 'Gaviões da Fiel'], ['22h55', 'Barroca Zona Sul'], ['0h00', 'Rosas de Ouro']],
  '2027-01-10': [['17h30', 'Águia de Ouro'], ['18h35', 'Acadêmicos do Tucuruvi'], ['19h40', 'Vai-Vai'], ['20h45', 'Independente Tricolor'], ['21h45', 'Camisa 12']],
  '2027-01-15': [['20h30', 'Torcida Jovem'], ['21h30', 'X-9 Paulistana'], ['22h30', 'Imperador do Ipiranga']],
  '2027-01-16': [['17h30', 'Unidos de Vila Maria'], ['18h30', 'Independente Tricolor'], ['19h40', 'Mancha Verde'], ['20h45', 'Estrela do Terceiro Milênio'], ['21h50', 'Tom Maior'], ['22h55', 'Rosas de Ouro'], ['0h00', 'Camisa Verde e Branco']],
  '2027-01-17': [['17h30', 'Pérola Negra'], ['18h35', 'Acadêmicos do Tatuapé'], ['19h40', 'Dragões da Real'], ['20h45', 'Mocidade Unida da Mooca'], ['21h50', 'Morro da Casa Verde']],
  '2027-01-22': [['20h30', 'Dom Bosco de Itaquera'], ['21h30', 'Vai-Vai'], ['22h35', 'Camisa Verde e Branco']],
  '2027-01-23': [['17h30', 'Águia de Ouro'], ['18h35', 'Acadêmicos do Tucuruvi'], ['19h40', 'Império de Casa Verde'], ['20h45', 'Mocidade Alegre'], ['21h50', 'Gaviões da Fiel'], ['22h55', 'Barroca Zona Sul'], ['0h00', 'Mocidade Unida da Mooca']],
  '2027-01-24': [['17h30', 'Colorado do Brás'], ['18h35', 'Acadêmicos do Tatuapé'], ['19h40', 'Dragões da Real'], ['20h45', 'Tom Maior'], ['21h50', 'Estrela do Terceiro Milênio']],
}
// Quinta-feira antes de cada fim de semana de ensaio: agenda às 18h
const AGENDAS = { '2026-12-17': ['2026-12-19'], '2027-01-07': ['2027-01-08', '2027-01-09', '2027-01-10'], '2027-01-14': ['2027-01-15', '2027-01-16', '2027-01-17'], '2027-01-21': ['2027-01-22', '2027-01-23', '2027-01-24'] }
const ensaiosDe = (nome) => Object.entries(ENSAIOS).flatMap(([dia, l]) => l.filter(([, n]) => n === nome).map(([h]) => `${dataBR(dia)} às ${h}`))
const linhasEnsaio = (dia) => ENSAIOS[dia].map(([h, n]) => `${h} · ${n}`).join('\n')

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
  const ensaios = ensaiosDe(e.nome)
  if (ensaios.length) linhas.push(`🎺 Ensaio técnico no Anhembi: ${listaAnos(ensaios)} (entrada gratuita)`)
  if (e.ultimo_samba_spotify_url) linhas.push(`🎧 Samba 2027: ${e.ultimo_samba_spotify_url}`)
  linhas.push('', `Clipe oficial, títulos e notícias 👉 ${link(`escola/${e.slug}`, 'escola-do-dia')}`)
  return linhas.join('\n')
}

// Textos fixos (minidesfiles, lançamento e festas). Os de lançamento repetem docs/whatsapp-canal.md.
const FIXOS = {
  '2026-12-05': {
    'agora': `🎉 *Hoje tem lançamento dos sambas 2027!*

Minidesfiles na *Fábrica do Samba* (Av. Dr. Abrahão Ribeiro, 740). Portões às 17h, começa às 18h15. Entrada: 1 kg de alimento não perecível.

Cada escola tem 15 minutos de pista. Hoje passam 18:
Unidos de Santa Bárbara, Brinco da Marquesa, Unidos do Peruche, Imperatriz da Pauliceia, Imperador do Ipiranga, X-9 Paulistana, Mancha Verde, Rosas de Ouro, Águia de Ouro, Pérola Negra, Estrela do Terceiro Milênio, Barroca Zona Sul, Dragões da Real, Acadêmicos do Tatuapé, Mocidade Unida da Mooca, Camisa Verde e Branco, Colorado do Brás e Acadêmicos do Tucuruvi.

Ouça os sambas antes de ir 👉 ${link('desfiles', 'minidesfiles')}

Fonte: SRzd / Liga-SP`,
  },
  '2026-12-06': {
    '12h': `Bem-vindo à concentração! 🥁

Hoje é o 2º dia do lançamento dos sambas 2027 na *Fábrica do Samba* (Av. Dr. Abrahão Ribeiro, 740): entrada às 15h, minidesfiles a partir das 16h, 15 minutos para cada escola. Entrada: 1 kg de alimento não perecível.

Hoje passam: Nenê de Vila Matilde, Unidos de São Lucas, Torcida Jovem, Primeira da Cidade Líder, Camisa 12, Unidos de Vila Maria, Dom Bosco de Itaquera, Morro da Casa Verde, Independente Tricolor, Império de Casa Verde, Gaviões da Fiel, Mocidade Alegre, Tom Maior e Vai-Vai.

Por aqui você recebe o essencial do Carnaval SP 2027: ensaios técnicos, avisos de cada noite no Anhembi, ingressos e como chegar.

Monte sua grade de escolas 👉 ${link('grade', 'lancamento')}`,
    '18h': `📊 *Enquete: quem mandou melhor nos minidesfiles?*

(usar o recurso de enquete do canal com até 12 opções: as escolas mais comentadas do fim de semana + "Outra")

Os sambas de 2027 estão no Spotify, em 3 discos, e no Concentra cada escola tem o clipe oficial da Liga. A partir de amanhã, todo dia ao meio-dia tem *Escola do dia* aqui no canal.

Ouça e compare 👉 ${link('desfiles', 'minidesfiles')}`,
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

// Ensaios técnicos: aviso às 15h em cada dia de ensaio e agenda do fim de semana às 18h de quinta
for (const dia of Object.keys(ENSAIOS)) {
  const l = ENSAIOS[dia]
  dias[dia] = { ...dias[dia], '15h': `🎺 *Hoje tem ensaio técnico no Anhembi!*

Entrada gratuita. A partir das ${l[0][0]}:
${linhasEnsaio(dia)}

Horários da Liga-SP, sujeitos a alteração. Confira a previsão do tempo antes de sair e leve capa de chuva.

Como chegar 👉 ${link('chegar', 'ensaio')}` }
}
for (const [quinta, fds] of Object.entries(AGENDAS)) {
  const blocos = fds.map((d) => `*${diaSemana(d)}, ${dataBR(d)}*\n${linhasEnsaio(d)}`).join('\n\n')
  dias[quinta] = { ...dias[quinta], '18h': `🗓️ *Agenda dos ensaios técnicos deste fim de semana*

${blocos}

No Anhembi, com entrada gratuita. Horários da Liga-SP, sujeitos a alteração: ${FONTE_ENSAIOS}

Monte sua grade 👉 ${link('grade', 'agenda-ensaios')}` }
}

mkdirSync('posts/roteiro', { recursive: true })
for (const [dia, posts] of Object.entries(dias).sort()) {
  const partes = [`# ${diaSemana(dia)}, ${dataBR(dia)}`]
  for (const h of ['agora', '12h', '15h', '18h']) if (posts[h]) partes.push(`## ${h}\n\n${posts[h]}`)
  writeFileSync(`posts/roteiro/${dia}.md`, partes.join('\n\n') + '\n')
}
const ordenados = Object.keys(dias).sort()
console.log(`${ordenados.length} dias gerados, de ${ordenados[0]} a ${ordenados.at(-1)} (${desfiles.length} escolas)`)
