#!/usr/bin/env node
// email-semanal.mjs — monta o rascunho do e-mail semanal de notícias (não envia nada).
//
// Lê as notícias dos últimos 7 dias, agrupa por escola e gera:
//   posts/email/semanal-AAAA-MM-DD.html   (HTML no estilo de emails/boas-vindas.html, com {{descadastro}})
//   posts/email/lista-AAAA-MM-DD.txt      ("email token" de quem tem aceita_novidades; só com a service role)
//
// Copyright: só título, fonte, data e link da matéria original (nada do texto).
// O envio continua manual e com aprovação do Matheus (assunto, HTML e lista):
//   node --env-file=.env scripts/enviar-email.mjs posts/email/semanal-<data>.html posts/email/lista-<data>.txt "<assunto>" [--enviar]
//
// Uso: npm run email:semanal  [-- --dias 7]

import { createClient } from '@supabase/supabase-js';
import { mkdir, writeFile } from 'node:fs/promises';

const arg = (nome, padrao) => {
  const i = process.argv.indexOf(nome);
  return i > -1 ? process.argv[i + 1] : padrao;
};
const DIAS = Number(arg('--dias', 7));
const MAX_ESCOLAS = 8; // escolas com notícia na semana
const MAX_POR_ESCOLA = 2;
const MAX_GERAIS = 5;
const SITE = 'https://concentra-carnaval.com/';
const PRIMEIRO_DESFILE = '2027-01-30'; // igual a web/src/lib/app.ts

const { SUPABASE_URL, SUPABASE_ANON_KEY, SUPABASE_SERVICE_ROLE_KEY } = process.env;
if (!SUPABASE_URL || !(SUPABASE_SERVICE_ROLE_KEY || SUPABASE_ANON_KEY)) throw new Error('Defina SUPABASE_URL e uma chave no .env');
const db = createClient(SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY || SUPABASE_ANON_KEY, { auth: { persistSession: false } });

const hoje = new Date();
const dataArq = hoje.toLocaleDateString('sv-SE', { timeZone: 'America/Sao_Paulo' }); // AAAA-MM-DD
const desde = new Date(hoje.getTime() - DIAS * 864e5).toISOString();
const faltam = Math.ceil((new Date(`${PRIMEIRO_DESFILE}T00:00:00-03:00`) - hoje) / 864e5);
const campanha = `semanal-${dataArq}`;
const link = (hash = '') => `${SITE}?utm_source=email&amp;utm_campaign=${campanha}${hash ? `#/${hash}` : ''}`;

const esc = (s) => String(s ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const dia = (d) => new Date(d).toLocaleDateString('pt-BR', { day: '2-digit', month: '2-digit', timeZone: 'America/Sao_Paulo' });

// ── Notícias da semana ────────────────────────────────────────────────
const { data: noticias, error } = await db
  .from('noticias')
  .select('id, titulo, url, publicada_em, fontes(nome), noticias_escolas(escolas(nome, slug))')
  .gte('publicada_em', desde)
  .order('publicada_em', { ascending: false });
if (error) throw error;

const porEscola = new Map(); // slug → { nome, itens }
const gerais = [];
for (const n of noticias) {
  const escolas = (n.noticias_escolas ?? []).map((v) => v.escolas).filter(Boolean);
  if (!escolas.length) { gerais.push(n); continue; }
  for (const e of escolas) {
    if (!porEscola.has(e.slug)) porEscola.set(e.slug, { ...e, itens: [] });
    porEscola.get(e.slug).itens.push(n);
  }
}
// Cada matéria aparece uma vez só (na primeira escola em que entrar), mesmo citando várias.
const vistas = new Set();
const escolas = [];
for (const e of [...porEscola.values()].sort((a, b) => b.itens.length - a.itens.length)) {
  if (escolas.length >= MAX_ESCOLAS) break;
  const itens = e.itens.filter((n) => !vistas.has(n.id)).slice(0, MAX_POR_ESCOLA);
  if (!itens.length) continue;
  itens.forEach((n) => vistas.add(n.id));
  escolas.push({ ...e, itens });
}

// ── HTML ──────────────────────────────────────────────────────────────
const item = (n) => `
    <p style="margin:0 0 12px;font-size:15px;line-height:1.4">
      <a href="${esc(n.url)}" style="color:#fafafa;text-decoration:none">${esc(n.titulo)}</a><br>
      <span style="font-size:12px;color:#8a8a8a">${esc(n.fontes?.nome ?? '')} · ${dia(n.publicada_em)}</span>
    </p>`;

const blocoEscola = (e) => `
    <p style="margin:20px 0 8px;font-size:12px;letter-spacing:1px;text-transform:uppercase;color:#c6f432;font-weight:bold">
      <a href="${link(`escola/${e.slug}`)}" style="color:#c6f432;text-decoration:none">${esc(e.nome)}</a>
    </p>${e.itens.slice(0, MAX_POR_ESCOLA).map(item).join('')}`;

const contagem = faltam > 0 ? `Faltam ${faltam} dias para o Anhembi` : 'Semana de carnaval';
const destaques = escolas.slice(0, 3).map((e) => e.nome);
const preheader = destaques.length ? `Nesta semana: ${destaques.join(', ')} e mais.` : 'O resumo da semana do carnaval de SP.';
const assunto = `🥁 ${contagem}: o resumo da semana`;

const html = `<!-- E-mail semanal de notícias (rascunho gerado por scripts/email-semanal.mjs em ${dataArq}).
     Assunto: ${assunto}
     ${noticias.length} notícias nos últimos ${DIAS} dias; ${porEscola.size} escolas citadas.
     {{descadastro}} é trocado pelo link pessoal de descadastro (scripts/enviar-email.mjs). -->
<!doctype html>
<html lang="pt-BR">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>A semana no Concentra</title>
</head>
<body style="margin:0;padding:0;background:#1a1a1a">
<span style="display:none;max-height:0;overflow:hidden;opacity:0">${esc(preheader)}</span>
<div style="background:#1a1a1a;padding:32px 16px;font-family:Arial,Helvetica,sans-serif;color:#fafafa">
  <div style="max-width:440px;margin:0 auto;background:#262626;border-radius:24px;padding:32px">
    <p style="margin:0 0 8px;font-size:32px">🥁</p>
    <h1 style="margin:0 0 8px;font-size:24px;line-height:1.2">${contagem}</h1>
    <p style="margin:0 0 8px;font-size:15px;line-height:1.5;color:#c4c4c4">
      O que rolou nas escolas de São Paulo nos últimos ${DIAS} dias. Toque no título para ler a matéria na fonte.
    </p>
${escolas.length ? escolas.map(blocoEscola).join('') : '<p style="font-size:15px;color:#c4c4c4">Semana calma nas escolas.</p>'}
${gerais.length ? `
    <p style="margin:24px 0 8px;font-size:12px;letter-spacing:1px;text-transform:uppercase;color:#c6f432;font-weight:bold">Mais do carnaval</p>${gerais.slice(0, MAX_GERAIS).map(item).join('')}` : ''}

    <a href="${link('noticias')}"
       style="display:inline-block;margin-top:16px;background:#c6f432;color:#1a1d14;text-decoration:none;font-weight:bold;font-size:16px;padding:14px 28px;border-radius:999px">
      Ver todas as notícias
    </a>

    <p style="margin:24px 0 0;font-size:12px;line-height:1.5;color:#8a8a8a">
      Você recebeu este e-mail porque ligou "Novidades por e-mail" no seu perfil do Concentra.
      <a href="{{descadastro}}" style="color:#8a8a8a">Não quero mais receber</a>.
    </p>
  </div>
</div>
</body>
</html>
`;

await mkdir('posts/email', { recursive: true });
const arqHtml = `posts/email/semanal-${dataArq}.html`;
await writeFile(arqHtml, html);
console.log(`✓ ${arqHtml}: ${noticias.length} notícias, ${porEscola.size} escolas (${escolas.length} no e-mail), ${gerais.length} gerais`);
console.log(`  Assunto: ${assunto}`);

// ── Lista de destinatários (só com a service role) ────────────────────
if (!SUPABASE_SERVICE_ROLE_KEY) {
  console.log('  Lista não gerada: falta SUPABASE_SERVICE_ROLE_KEY no .env.');
} else {
  const { data: perfis, error: e1 } = await db.from('perfis').select('id, novidades_token').eq('aceita_novidades', true);
  if (e1) throw e1;
  const emails = new Map();
  for (let page = 1; ; page++) {
    const { data, error: e2 } = await db.auth.admin.listUsers({ page, perPage: 1000 });
    if (e2) throw e2;
    data.users.forEach((u) => emails.set(u.id, u.email));
    if (data.users.length < 1000) break;
  }
  const linhas = perfis.filter((p) => emails.get(p.id) && p.novidades_token).map((p) => `${emails.get(p.id)} ${p.novidades_token}`);
  const arqLista = `posts/email/lista-${dataArq}.txt`;
  await writeFile(arqLista, linhas.join('\n') + '\n');
  console.log(`✓ ${arqLista}: ${linhas.length} inscrito(s)`);
}
