// Tira fotos (PNG) de páginas com o Edge do Windows em modo headless, via DevTools Protocol.
// Sem dependências: usa o WebSocket nativo do Node.
// Uso: node scripts/instagram/foto.mjs <lista.json>
// lista.json: [{ url, saida, largura, altura, escala?, storage?: {chave: valor}, espera?: ms }]
import { spawn } from 'node:child_process'
import { mkdtempSync, readFileSync, writeFileSync, rmSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'

const EDGE = 'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe'
const PORTA = 9333
const lista = JSON.parse(readFileSync(process.argv[2], 'utf8'))
const perfil = mkdtempSync(join(tmpdir(), 'edge-ig-'))
const edge = spawn(EDGE, ['--headless=new', `--remote-debugging-port=${PORTA}`, `--user-data-dir=${perfil}`, '--hide-scrollbars', '--no-first-run', 'about:blank'], { stdio: 'ignore' })
const dormir = (ms) => new Promise((r) => setTimeout(r, ms))

let versao
for (let i = 0; i < 50 && !versao; i++) {
  try { versao = await (await fetch(`http://127.0.0.1:${PORTA}/json/version`)).json() } catch { await dormir(200) }
}
const ws = new WebSocket(versao.webSocketDebuggerUrl)
await new Promise((r) => ws.addEventListener('open', r, { once: true }))
let seq = 0
const pendentes = new Map()
const eventos = []
ws.addEventListener('message', (m) => {
  const d = JSON.parse(m.data)
  if (d.id && pendentes.has(d.id)) { const p = pendentes.get(d.id); pendentes.delete(d.id); d.error ? p.rej(new Error(d.error.message)) : p.res(d.result) }
  else if (d.method) eventos.push(d)
})
const cdp = (method, params = {}, sessionId) => new Promise((res, rej) => { const id = ++seq; pendentes.set(id, { res, rej }); ws.send(JSON.stringify({ id, method, params, sessionId })) })

for (const item of lista) {
  const { targetId } = await cdp('Target.createTarget', { url: 'about:blank' })
  const { sessionId } = await cdp('Target.attachToTarget', { targetId, flatten: true })
  const s = (m, p) => cdp(m, p, sessionId)
  await s('Page.enable')
  await s('Emulation.setDeviceMetricsOverride', { width: item.largura, height: item.altura, deviceScaleFactor: item.escala ?? 1, mobile: (item.largura ?? 0) < 600 })
  await s('Emulation.setEmulatedMedia', { features: [{ name: 'prefers-reduced-motion', value: 'reduce' }] })
  if (item.storage) {
    // Grava o localStorage na origem antes de abrir a tela
    const origem = new URL(item.url).origin
    await s('Page.navigate', { url: origem + '/robots.txt' })
    await dormir(1500)
    const js = Object.entries(item.storage).map(([k, v]) => `localStorage.setItem(${JSON.stringify(k)}, ${JSON.stringify(JSON.stringify(v))});`).join('')
    await s('Runtime.evaluate', { expression: js })
  }
  await s('Page.navigate', { url: item.url })
  await dormir(item.espera ?? 4000)
  await s('Runtime.evaluate', { expression: 'document.fonts.ready', awaitPromise: true })
  const { data } = await s('Page.captureScreenshot', { format: 'png' })
  writeFileSync(item.saida, Buffer.from(data, 'base64'))
  console.log('ok', item.saida)
  await cdp('Target.closeTarget', { targetId })
}
ws.close()
edge.kill()
await dormir(500)
try { rmSync(perfil, { recursive: true, force: true }) } catch {}
