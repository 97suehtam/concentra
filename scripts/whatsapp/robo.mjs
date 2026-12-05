// Robô diário do canal do WhatsApp (roda às 8h pela tarefa agendada do Claude).
// 1. Coleta as notícias (coletor em modo ensaio, só leitura).
// 2. Separa as novas (últimas 48 h e ainda não vistas) e dá uma nota de relevância.
// 3. Escreve posts/diario/AAAA-MM-DD.md com o post fixo do dia (posts/roteiro) e as candidatas.
// O texto final das notícias é escrito pela tarefa agendada, com palavras próprias; o robô não posta nada.
// Uso: node --env-file=.env scripts/whatsapp/robo.mjs
import { execFileSync } from 'node:child_process'
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { normalizar } from '../comum.mjs'

const hoje = new Intl.DateTimeFormat('en-CA', { timeZone: 'America/Sao_Paulo' }).format(new Date())
const DIR = 'posts/diario'
mkdirSync(DIR, { recursive: true })

execFileSync(process.execPath, ['--env-file=.env', 'scripts/coletar-noticias.mjs', '--dry-run'], { stdio: ['ignore', 'ignore', 'inherit'] })
// escolas vem como [{ id, slug }]: aqui só interessa o slug
const noticias = JSON.parse(readFileSync('noticias-coletadas.json', 'utf8')).map((n) => ({ ...n, escolas: (n.escolas ?? []).map((e) => e.slug ?? e) }))

const arqVistos = `${DIR}/vistos.json`
const vistos = new Set(existsSync(arqVistos) ? JSON.parse(readFileSync(arqVistos, 'utf8')) : [])
const limite = Date.now() - 48 * 3600 * 1000

const ESPECIAL = new Set(['perola-negra', 'vai-vai', 'barroca-zona-sul', 'dragoes-da-real', 'academicos-do-tatuape', 'mocidade-unida-da-mooca',
  'camisa-verde-e-branco', 'imperio-de-casa-verde', 'gavioes-da-fiel', 'mocidade-alegre', 'tom-maior', 'estrela-do-terceiro-milenio',
  'colorado-do-bras', 'academicos-do-tucuruvi'])
// Sem \b: pega também "minidesfiles", "sambas", "ingressos"
const ASSUNTOS = /(ingresso|bilheteria|ensaio|ordem|apuracao|resultado|campea|samba|enredo|anhembi|desfile|sambodromo)/

function nota(n) {
  const t = normalizar(n.titulo)
  let p = 0
  if (n.fonte === 'Liga-SP') p += 3
  if (n.escolas.some((s) => ESPECIAL.has(s))) p += 2
  else if (n.escolas.length) p += 1
  if (ASSUNTOS.test(t)) p += 2
  return p
}

// Novas, sem repetir a mesma manchete vinda de dois sites
const porTitulo = new Map()
for (const n of noticias) {
  if (vistos.has(n.url) || !n.publicada_em || Date.parse(n.publicada_em) < limite) continue
  const chave = normalizar(n.titulo).slice(0, 60)
  const atual = porTitulo.get(chave)
  if (!atual || nota(n) > nota(atual)) porTitulo.set(chave, n)
}
const candidatas = [...porTitulo.values()].map((n) => ({ ...n, nota: nota(n) })).sort((a, b) => b.nota - a.nota).slice(0, 5)

const roteiro = existsSync(`posts/roteiro/${hoje}.md`)
  ? readFileSync(`posts/roteiro/${hoje}.md`, 'utf8').replace(/^# .*\n+/, '')
  : '_Sem post fixo para hoje no roteiro._\n'

const linhas = [
  `# Canal do WhatsApp · ${hoje.split('-').reverse().join('/')}`,
  '',
  '## Post fixo do roteiro',
  '',
  roteiro.trim(),
  '',
  `## Notícias candidatas (${candidatas.length})`,
  '',
  ...(candidatas.length
    ? candidatas.map((n) => `- [nota ${n.nota}] **${n.titulo}** (${n.fonte}, ${n.publicada_em.slice(0, 10)})${n.escolas.length ? ` · escolas: ${n.escolas.join(', ')}` : ''}\n  ${n.url}`)
    : ['_Nenhuma notícia nova nas últimas 48 h._']),
  '',
  '## Rascunho da notícia do dia (18h)',
  '',
  '_A preencher pela tarefa agendada._',
  '',
]
writeFileSync(`${DIR}/${hoje}.md`, linhas.join('\n'))
writeFileSync(arqVistos, JSON.stringify([...new Set([...vistos, ...noticias.map((n) => n.url)])], null, 0))
console.log(`${DIR}/${hoje}.md · ${candidatas.length} candidata(s)`)
