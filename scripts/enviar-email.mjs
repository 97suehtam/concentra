// Envia um e-mail avulso (HTML de emails/) pelo Resend, um por destinatário (ninguém vê o e-mail dos outros).
// Uso: node --env-file=.env scripts/enviar-email.mjs <arquivo.html> <destinatarios.txt> "<assunto>" [--enviar]
// Sem --enviar, só mostra quantos e-mails sairiam (ensaio). A chave fica em RESEND_API_KEY no .env (fora do git).
// Se o HTML tiver {{descadastro}}, cada linha da lista precisa ser "email token" (perfis.novidades_token):
// o link vira https://concentra-carnaval.com/#/descadastrar/<token> e vai também no cabeçalho List-Unsubscribe.
import { readFileSync } from 'node:fs'

const [html, lista, assunto] = process.argv.slice(2)
const enviar = process.argv.includes('--enviar')
const { RESEND_API_KEY } = process.env
if (!html || !lista || !assunto) throw new Error('Uso: enviar-email.mjs <arquivo.html> <destinatarios.txt> "<assunto>" [--enviar]')
if (!RESEND_API_KEY) throw new Error('Defina RESEND_API_KEY no .env')

const corpo = readFileSync(html, 'utf8').replace(/^<!--[\s\S]*?-->\s*/, '') // tira o comentário de cabeçalho
const comLink = corpo.includes('{{descadastro}}')
const EMAIL = /^[^@\s]+@[^@\s]+\.[^@\s]+$/
const TOKEN = /^[0-9a-f-]{36}$/i
const linhas = readFileSync(lista, 'utf8').split(/\r?\n/).map((l) => l.trim().split(/\s+/)).filter(([e]) => EMAIL.test(e ?? ''))
if (comLink && linhas.some(([, t]) => !TOKEN.test(t ?? ''))) throw new Error('O HTML tem {{descadastro}}: cada linha precisa ser "email token"')
const destinatarios = [...new Map(linhas.map(([e, t]) => [e.toLowerCase(), t])).entries()]

console.log(`${destinatarios.length} destinatário(s), assunto: ${assunto}${enviar ? '' : ' (ensaio, nada enviado)'}`)
if (!enviar) process.exit(0)

let ok = 0
for (const [para, token] of destinatarios) {
  const link = comLink ? `https://concentra-carnaval.com/#/descadastrar/${token}` : null
  const r = await fetch('https://api.resend.com/emails', {
    method: 'POST',
    headers: { Authorization: `Bearer ${RESEND_API_KEY}`, 'Content-Type': 'application/json' },
    body: JSON.stringify({
      from: 'Concentra <nao-responda@concentra-carnaval.com>',
      reply_to: process.env.EMAIL_RESPOSTA || undefined, // para onde vão as respostas ("sair")
      to: [para],
      subject: assunto,
      html: link ? corpo.replaceAll('{{descadastro}}', link) : corpo,
      headers: link ? { 'List-Unsubscribe': `<${link}>${process.env.EMAIL_RESPOSTA ? `, <mailto:${process.env.EMAIL_RESPOSTA}?subject=sair>` : ''}` } : undefined,
    }),
  })
  const j = await r.json().catch(() => ({}))
  if (r.ok) ok++
  else console.error(`falhou para um destinatário: ${r.status} ${j.message ?? ''}`)
  await new Promise((res) => setTimeout(res, 600)) // o plano grátis aceita 2 por segundo
}
console.log(`${ok} de ${destinatarios.length} enviado(s)`)
