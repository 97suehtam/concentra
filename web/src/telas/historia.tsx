import { CalendarDays, ChevronLeft, ChevronRight, ExternalLink, ListOrdered, Medal, Trophy } from 'lucide-react'
import { useMemo, useRef, useState } from 'react'
import { Carregando, Erro } from '@/components/estados'
import { Sobretitulo, Titulo } from '@/components/titulo'
import { useConsulta } from '@/hooks/use-consulta'
import { irParaEscola } from '@/hooks/use-rota'
import { consultarHistoria, iniciais, numero, type Campea, type Grupo, type Historia, type Linha } from '@/lib/historia'
import { logoDe } from '@/lib/logos'
import { aoCarregar } from '@/lib/midia'
import { cn } from '@/lib/utils'

// Aba "Campeãs": hall das campeãs do carnaval paulistano, de 1950 até hoje, e a classificação
// completa de cada ano e grupo (Especial, Acessos, Bairros, Blocos). Dados em public/historia.json.
export function TelaHistoria() {
  const estado = useConsulta<Historia>(consultarHistoria)

  return (
    <div className="flex flex-col gap-8">
      <div className="flex flex-col gap-2">
        <Sobretitulo>Todos os carnavais de São Paulo, de 1950 a hoje</Sobretitulo>
        <Titulo antes="Hall das" destaque="campeãs" cor="bg-amarelo" />
      </div>
      {estado.status === 'carregando' && <Carregando linhas={3} />}
      {estado.status === 'erro' && <Erro titulo="Não deu para carregar o histórico" mensagem={estado.mensagem} />}
      {estado.status === 'ok' && <Conteudo h={estado.dados} />}
    </div>
  )
}

type InfoDe = (nome: string) => (Historia['escolas'][string] & { logo?: string | null }) | undefined

// Quatro abas, uma seção por vez. A aba e o ano ficam na sessão: ao abrir uma escola e voltar, a pessoa
// cai onde estava.
const ABAS = [
  { id: 'campea', rotulo: 'Campeã', Icone: Trophy },
  { id: 'ranking', rotulo: 'Maiores campeãs', Icone: Medal },
  { id: 'anos', rotulo: 'Ano a ano', Icone: CalendarDays },
  { id: 'classificacao', rotulo: 'Classificação', Icone: ListOrdered },
] as const
type Aba = (typeof ABAS)[number]['id']

function lembrar<T>(chave: string, inicial: T): [T, (v: T) => void] {
  const [v, setV] = useState<T>(() => {
    try {
      const s = sessionStorage.getItem(chave)
      return s ? (JSON.parse(s) as T) : inicial
    } catch {
      return inicial
    }
  })
  return [v, (novo: T) => { setV(novo); try { sessionStorage.setItem(chave, JSON.stringify(novo)) } catch { /* modo privado */ } }]
}

function Conteudo({ h }: { h: Historia }) {
  // Nome (como está na Wikipédia) → slug no app, para achar o logo das 32 escolas da Liga
  const slugDe = useMemo(() => {
    const m = new Map<string, string>()
    for (const a of h.anos) for (const g of a.grupos) for (const l of g.linhas) if (l[2]) m.set(l[1], l[2])
    for (const c of h.campeas) if (c.slug) m.set(c.escola, c.slug)
    return m
  }, [h])
  const info: InfoDe = (nome) => ({ ...h.escolas[nome], logo: logoDe(slugDe.get(nome)) })
  const [aba, setAbaBruta] = lembrar<Aba>('historia:aba', 'campea')
  const [anoSalvo, setAno] = lembrar('historia:ano', h.anos[0].ano)
  const ano = h.anos.some((a) => a.ano === anoSalvo) ? anoSalvo : h.anos[0].ano
  const barra = useRef<HTMLDivElement>(null)

  function setAba(nova: Aba) {
    setAbaBruta(nova)
    // Se a barra já está grudada no topo, volta para o começo da seção nova
    const el = barra.current
    if (el && el.getBoundingClientRect().top <= 1) {
      const y = window.scrollY + (el.parentElement?.getBoundingClientRect().top ?? 0)
      window.scrollTo({ top: y, behavior: 'instant' })
    }
  }

  function abrirAno(a: number) {
    if (!h.anos.some((x) => x.ano === a)) return
    setAno(a)
    setAba('classificacao')
  }

  const ultima = h.campeas.filter((c) => c.ano === h.campeas.at(-1)!.ano)

  return (
    <div className="flex flex-col gap-6">
      <div ref={barra} className="sticky top-0 z-20 -mx-4 bg-background/90 px-4 py-2 backdrop-blur md:-mx-6 md:px-6 lg:mx-0 lg:px-0">
        <div role="tablist" aria-label="Seções do hall das campeãs" className="grid grid-cols-4 gap-1 rounded-3xl bg-card p-1 ring-1 ring-border">
          {ABAS.map(({ id, rotulo, Icone }) => (
            <button
              key={id}
              type="button"
              role="tab"
              id={`aba-${id}`}
              aria-selected={aba === id}
              aria-controls={`painel-${id}`}
              onClick={() => setAba(id)}
              className={cn(
                'flex min-h-14 flex-col items-center justify-center gap-1 rounded-[1.25rem] px-1 py-2 text-center text-[0.72rem] leading-tight font-semibold text-balance transition-[background-color,color,scale] duration-200 ease-mola active:scale-95 sm:flex-row sm:gap-2 sm:text-sm',
                aba === id ? 'bg-amarelo text-tinta' : 'text-muted-foreground hover:bg-muted hover:text-foreground',
              )}
            >
              <Icone className="size-4 shrink-0" />
              {rotulo}
            </button>
          ))}
        </div>
      </div>

      <div role="tabpanel" id={`painel-${aba}`} aria-labelledby={`aba-${aba}`} key={aba} className="animate-in fade-in flex flex-col gap-6 duration-300">
        {aba === 'campea' && (
          <section className="grid gap-4 lg:grid-cols-2">
            {ultima.map((c) => <Destaque key={c.escola} c={c} h={h} info={info} />)}
            <Numeros h={h} />
          </section>
        )}
        {aba === 'ranking' && <Ranking h={h} info={info} />}
        {aba === 'anos' && <LinhaDoTempo h={h} info={info} aoEscolher={abrirAno} />}
        {aba === 'classificacao' && (
          <section className="flex flex-col gap-4">
            <Explorador h={h} ano={ano} setAno={setAno} info={info} />
          </section>
        )}
      </div>
      <Creditos h={h} />
    </div>
  )
}

// ---------- Emblema: foto (Commons, licença livre) ou as cores da escola com as iniciais ----------
function Emblema({ nome, info, className, foto = true }: { nome: string; info: InfoDe; className?: string; foto?: boolean }) {
  const i = info(nome)
  // Logo oficial primeiro (escolas da Liga), sempre sobre branco
  if (i?.logo)
    return (
      <span aria-hidden="true" className={cn('flex shrink-0 items-center justify-center overflow-hidden rounded-full bg-white', className)}>
        <img src={i.logo} alt="" loading="lazy" decoding="async" className="size-[84%] object-contain" />
      </span>
    )
  if (foto && i?.foto)
    return <img src={i.foto.src} alt="" loading="lazy" onLoad={aoCarregar} className={cn('suave shrink-0 rounded-full bg-muted object-cover', className)} />
  const cores = i?.cores?.length ? i.cores : null
  const fundo = cores
    ? cores.length === 1 ? cores[0] : `linear-gradient(135deg, ${cores.map((c, k) => `${c} ${(k / cores.length) * 100}% ${((k + 1) / cores.length) * 100}%`).join(', ')})`
    : 'var(--muted)'
  return (
    <span aria-hidden="true" className={cn('grid shrink-0 place-items-center rounded-full ring-1 ring-white/20', className)} style={{ background: fundo }}>
      <span className="rounded-md bg-black/55 px-1 text-[0.7em] leading-tight font-bold text-white">{iniciais(nome)}</span>
    </span>
  )
}

const ordinal = (n: number) => `${n}º`

// ---------- A campeã mais recente, em destaque ----------
function Destaque({ c, h, info }: { c: Campea; h: Historia; info: InfoDe }) {
  const foto = info(c.escola)?.foto
  const elite = h.anos.find((a) => a.ano === c.ano)?.grupos.find((g) => g.tipo === 'escolas' && g.nivel === 1)
  const vice = elite?.linhas.find((l) => l[0] === 2)
  const margem = vice && c.pontos ? numero(c.pontos) - numero(vice[5]) : NaN
  const conteudo = (
    <>
      {foto ? (
        <img src={foto.src} alt="" onLoad={aoCarregar} className="suave absolute inset-0 size-full object-cover" />
      ) : (
        <Emblema nome={c.escola} info={info} foto={false} className="absolute -top-10 -right-10 size-56 opacity-60 text-6xl" />
      )}
      <span className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/55 to-black/10" />
      <span className="relative flex items-center gap-2 self-start rounded-full bg-amarelo px-3 py-1 text-xs font-bold text-tinta">
        <Trophy className="size-3.5" /> Campeã de {c.ano}
      </span>
      <span className="relative mt-auto flex flex-col gap-1 text-white">
        <span className="font-heading text-4xl leading-none font-bold text-balance">{c.escola}</span>
        <span className="text-sm text-white/80">
          {ordinal(c.titulo)} título{c.pontos && <> · {c.pontos} pontos</>}
          {margem > 0 && vice && <> · {margem.toFixed(1).replace('.', ',')} à frente da {vice[1]}</>}
        </span>
        {c.enredo && <span className="mt-1 text-pretty">“{c.enredo}”</span>}
      </span>
    </>
  )
  const classe = 'relative flex min-h-80 flex-col gap-3 overflow-hidden rounded-3xl bg-card p-5 text-left ring-1 ring-border'
  return (
    <div className="flex flex-col gap-1">
      {c.slug ? (
        <button type="button" onClick={() => irParaEscola(c.slug!)} className={cn(classe, 'transition-[scale] duration-200 ease-mola active:scale-[0.98]')}>{conteudo}</button>
      ) : (
        <div className={classe}>{conteudo}</div>
      )}
      {foto && <CreditoFoto foto={foto} />}
    </div>
  )
}

function CreditoFoto({ foto }: { foto: NonNullable<Historia['escolas'][string]['foto']> }) {
  return (
    <a href={foto.pagina} target="_blank" rel="noopener noreferrer" className="self-end px-2 text-[0.7rem] text-muted-foreground hover:underline">
      Foto: {foto.autor} · {foto.licenca} · Wikimedia Commons
    </a>
  )
}

// ---------- Números rápidos ----------
function Numeros({ h }: { h: Historia }) {
  const oficiais = new Set(h.campeas.filter((c) => c.oficial).map((c) => c.ano)).size
  const porAno = new Map<number, number>()
  h.campeas.forEach((c) => porAno.set(c.ano, (porAno.get(c.ano) ?? 0) + 1))
  const empates = [...porAno.values()].filter((n) => n > 1).length
  const top = h.ranking[0]
  // Maior sequência de títulos seguidos (anos de carnaval consecutivos; 2021 não teve)
  const anosComCarnaval = [...new Set(h.campeas.map((c) => c.ano))].sort((a, b) => a - b)
  const melhor = h.ranking.map((r) => {
    let n = 0, max = 0
    anosComCarnaval.forEach((a) => { n = r.anos.includes(a) ? n + 1 : 0; max = Math.max(max, n) })
    return { escola: r.escola, max }
  })
  const recorde = Math.max(...melhor.map((m) => m.max))
  const donas = melhor.filter((m) => m.max === recorde).map((m) => m.escola)
  const seq = { n: recorde, escola: donas.length > 1 ? `${donas.slice(0, -1).join(', ')} e ${donas.at(-1)}` : donas[0] }
  const itens = [
    { valor: String(oficiais), rotulo: 'carnavais oficiais desde 1968', cor: 'bg-lima' },
    { valor: String(top.titulos), rotulo: `títulos da ${top.escola}, a maior campeã`, cor: 'bg-rosa' },
    { valor: String(seq.n), rotulo: `títulos seguidos, o recorde: ${seq.escola}`, cor: 'bg-ceu' },
    { valor: String(empates), rotulo: 'anos com campeãs empatadas', cor: 'bg-lavanda' },
  ]
  return (
    <ul className="grid grid-cols-2 gap-3">
      {itens.map((i) => (
        <li key={i.rotulo} className="flex flex-col gap-2 rounded-3xl bg-card p-4 ring-1 ring-border">
          <span className={cn('self-start rounded-lg px-2 font-heading text-3xl font-bold text-tinta', i.cor)}>{i.valor}</span>
          <span className="text-sm leading-snug text-muted-foreground">{i.rotulo}</span>
        </li>
      ))}
    </ul>
  )
}

// ---------- Ranking de títulos ----------
function Ranking({ h, info }: { h: Historia; info: InfoDe }) {
  const [todas, setTodas] = useState(false)
  const lista = todas ? h.ranking : h.ranking.slice(0, 6)
  const max = h.ranking[0].titulos
  let pos = 0
  return (
    <section className="flex flex-col gap-4">
      <Cabecalho titulo="Maiores campeãs" sub="Títulos do Grupo Especial (a elite), contando os carnavais não oficiais de 1950 a 1967 e os empates" />
      <ol className="cascata grid grid-cols-1 gap-2 md:grid-cols-2">
        {lista.map((r, i) => {
          if (i === 0 || r.titulos !== lista[i - 1].titulos) pos = i + 1
          const conteudo = (
            <>
              <span className="w-6 text-center font-heading text-lg font-bold text-muted-foreground">{pos}</span>
              <Emblema nome={r.escola} info={info} className="size-12 text-base" />
              <span className="flex min-w-0 flex-1 flex-col gap-1.5">
                <span className="truncate font-semibold">{r.escola}</span>
                <span className="h-1.5 overflow-hidden rounded-full bg-muted">
                  <span className="block h-full rounded-full bg-amarelo" style={{ width: `${(r.titulos / max) * 100}%` }} />
                </span>
                <span className="truncate text-xs text-muted-foreground">{r.anos.join(' · ')}</span>
              </span>
              <span className="font-heading text-3xl font-bold tabular-nums">{r.titulos}</span>
            </>
          )
          const classe = 'flex w-full items-center gap-3 rounded-3xl bg-card p-3 pr-4 text-left ring-1 ring-border'
          return (
            <li key={r.escola} style={{ '--i': i } as React.CSSProperties}>
              {r.slug ? (
                <button type="button" onClick={() => irParaEscola(r.slug!)} className={cn(classe, 'transition-[background-color,scale] duration-200 ease-mola hover:bg-muted active:scale-[0.98]')}>{conteudo}</button>
              ) : (
                <div className={classe}>{conteudo}</div>
              )}
            </li>
          )
        })}
      </ol>
      {h.ranking.length > 6 && (
        <button type="button" onClick={() => setTodas(!todas)} className="self-center rounded-full bg-secondary px-4 py-2 text-sm font-medium transition-[scale] active:scale-95">
          {todas ? 'Mostrar menos' : `Ver as ${h.ranking.length} campeãs`}
        </button>
      )}
    </section>
  )
}

// ---------- Linha do tempo: uma pastilha por carnaval, na cor da campeã ----------
function LinhaDoTempo({ h, info, aoEscolher }: { h: Historia; info: InfoDe; aoEscolher: (ano: number) => void }) {
  const porAno = useMemo(() => {
    const m = new Map<number, Campea[]>()
    h.campeas.forEach((c) => m.set(c.ano, [...(m.get(c.ano) ?? []), c]))
    return m
  }, [h])
  const decadas = useMemo(() => {
    const d = new Map<number, number[]>()
    for (let a = h.campeas[0].ano; a <= h.campeas.at(-1)!.ano; a++) {
      const dec = Math.floor(a / 10) * 10
      d.set(dec, [...(d.get(dec) ?? []), a])
    }
    return [...d].reverse()
  }, [h])
  return (
    <section className="flex flex-col gap-4">
      <Cabecalho titulo="Ano a ano" sub="A campeã de cada carnaval. Toque num ano para abrir a classificação completa" />
      <div className="flex flex-col gap-4">
        {decadas.map(([dec, anos]) => (
          <div key={dec} className="flex flex-col gap-2">
            <span className="text-xs font-semibold tracking-wide text-muted-foreground uppercase">{anos[0]}–{anos.at(-1)}</span>
            <ul className="grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-5">
              {[...anos].reverse().map((a) => {
                const cs = porAno.get(a)
                const temClassificacao = h.anos.some((x) => x.ano === a)
                if (!cs)
                  return (
                    <li key={a} className="flex items-center gap-2 rounded-2xl border border-dashed px-3 py-2 text-sm text-muted-foreground">
                      <span className="font-heading font-bold">{a}</span>
                      <span className="text-xs">{a === 2021 ? 'sem desfile (pandemia)' : 'sem campeã'}</span>
                    </li>
                  )
                return (
                  <li key={a}>
                    <button
                      type="button"
                      disabled={!temClassificacao}
                      onClick={() => aoEscolher(a)}
                      className="flex w-full items-center gap-2 rounded-2xl bg-card px-2.5 py-2 text-left ring-1 ring-border transition-[background-color,scale] duration-200 ease-mola enabled:hover:bg-muted enabled:active:scale-95"
                    >
                      <span className="flex -space-x-2">
                        {cs.map((c) => <Emblema key={c.escola} nome={c.escola} info={info} foto={false} className="size-7 text-[0.65rem] ring-2 ring-card" />)}
                      </span>
                      <span className="flex min-w-0 flex-col leading-tight">
                        <span className="font-heading text-sm font-bold">{a}{!cs[0].oficial && <span className="font-sans text-[0.65rem] font-normal text-muted-foreground"> não oficial</span>}</span>
                        <span className="truncate text-xs text-muted-foreground">{cs.map((c) => c.escola).join(' e ')}</span>
                      </span>
                    </button>
                  </li>
                )
              })}
            </ul>
          </div>
        ))}
      </div>
    </section>
  )
}

// ---------- Explorador: ano + grupo → campeã em destaque e classificação completa ----------
const ROTULO_TIPO = { escolas: '', blocos: 'Blocos · ', cordoes: 'Cordões · ' }

function Explorador({ h, ano, setAno, info }: { h: Historia; ano: number; setAno: (a: number) => void; info: InfoDe }) {
  const [grupoNome, setGrupoNome] = lembrar<string | null>('historia:grupo', null)
  const i = h.anos.findIndex((a) => a.ano === ano)
  const dados = h.anos[i]
  const grupo = dados.grupos.find((g) => g.nome === grupoNome) ?? dados.grupos[0]

  function trocarAno(novo: number) {
    setAno(novo)
    // Mantém o grupo escolhido se ele existir no outro ano (ex.: "Grupo de Acesso 1")
    if (!h.anos.find((a) => a.ano === novo)?.grupos.some((g) => g.nome === grupoNome)) setGrupoNome(null)
  }

  return (
    <>
      <Cabecalho titulo="Classificação" sub="Todos os grupos de cada carnaval, do Especial aos blocos" />
      <div className="flex items-center gap-2 rounded-full bg-card p-1.5 ring-1 ring-border">
        <button type="button" aria-label="Ano anterior" disabled={i === h.anos.length - 1} onClick={() => trocarAno(h.anos[i + 1].ano)} className="grid size-10 place-items-center rounded-full transition-[background-color,scale] enabled:hover:bg-muted enabled:active:scale-90 disabled:opacity-30">
          <ChevronLeft className="size-5" />
        </button>
        <label className="relative flex flex-1 justify-center">
          <span className="sr-only">Ano</span>
          <select value={ano} onChange={(e) => trocarAno(+e.target.value)} className="appearance-none bg-transparent px-4 text-center font-heading text-2xl font-bold outline-none focus-visible:ring-2 focus-visible:ring-ring rounded-lg">
            {h.anos.map((a) => <option key={a.ano} value={a.ano} className="bg-card text-base">{a.ano}</option>)}
          </select>
        </label>
        <button type="button" aria-label="Próximo ano" disabled={i === 0} onClick={() => trocarAno(h.anos[i - 1].ano)} className="grid size-10 place-items-center rounded-full transition-[background-color,scale] enabled:hover:bg-muted enabled:active:scale-90 disabled:opacity-30">
          <ChevronRight className="size-5" />
        </button>
      </div>

      <div className="-mx-4 flex gap-2 overflow-x-auto px-4 pb-1 [scrollbar-width:none] md:-mx-6 md:px-6 lg:mx-0 lg:flex-wrap lg:px-0">
        {dados.grupos.map((g) => (
          <button
            key={g.nome + g.tipo}
            type="button"
            onClick={() => setGrupoNome(g.nome)}
            className={cn(
              'shrink-0 rounded-full px-4 py-2 text-sm font-medium whitespace-nowrap ring-1 ring-border transition-[background-color,color,scale] duration-200 ease-mola active:scale-95',
              g === grupo ? 'bg-lima text-tinta ring-transparent' : 'bg-card hover:bg-muted',
            )}
          >
            {ROTULO_TIPO[g.tipo]}{g.nome}
          </button>
        ))}
      </div>

      <Classificacao key={`${ano}/${grupo.nome}`} g={grupo} ano={ano} info={info} />
      <a href={dados.fonte} target="_blank" rel="noopener noreferrer" className="flex items-center gap-1 self-start text-xs text-muted-foreground hover:underline">
        Resultados de {ano} na Wikipédia <ExternalLink className="size-3" />
      </a>
    </>
  )
}

function Classificacao({ g, ano, info }: { g: Grupo; ano: number; info: InfoDe }) {
  const campeas = g.linhas.filter((l) => l[0] === 1)
  const elite = g.tipo === 'escolas' && g.nivel === 1
  return (
    <div className="flex flex-col gap-3">
      {campeas.map((c) => (
        <div key={c[1]} className="flex items-center gap-4 rounded-3xl bg-amarelo p-4 text-tinta">
          <Emblema nome={c[1]} info={info} className="size-16 text-lg ring-2 ring-tinta/20" />
          <span className="flex min-w-0 flex-col gap-0.5">
            <span className="flex items-center gap-1 text-xs font-bold tracking-wide uppercase"><Trophy className="size-3.5" /> Campeã {campeas.length > 1 && '(empate) '}· {ano}</span>
            <span className="font-heading text-2xl leading-tight font-bold">{c[1]}</span>
            {c[3] && <span className="text-sm text-pretty opacity-80">“{c[3]}”</span>}
          </span>
        </div>
      ))}
      <ol className="cascata flex flex-col overflow-hidden rounded-3xl bg-card ring-1 ring-border">
        {g.linhas.map((l, k) => <Item key={k} l={l} k={k} elite={elite} info={info} />)}
      </ol>
      <Legenda elite={elite} />
    </div>
  )
}

function Item({ l, k, elite, info }: { l: Linha; k: number; elite: boolean; info: InfoDe }) {
  const [pos, escola, slug, enredo, carnavalesco, pontos, marca, situacao] = l
  const chip =
    marca === 'v' ? (elite ? { t: 'Campeãs', c: 'bg-lima/15 text-lima' } : { t: 'Subiu', c: 'bg-ceu/15 text-ceu' })
      : marca === 'r' ? { t: 'Caiu', c: 'bg-rosa/15 text-rosa' } : null
  const conteudo = (
    <>
      <span className={cn('w-7 shrink-0 text-center font-heading text-lg font-bold tabular-nums', pos === 1 ? 'text-amarelo' : 'text-muted-foreground')}>{pos ?? '–'}</span>
      <Emblema nome={escola} info={info} foto={false} className="size-9 text-xs" />
      <span className="flex min-w-0 flex-1 flex-col">
        <span className="flex flex-wrap items-center gap-x-2 font-semibold">
          {escola}
          {chip && <span className={cn('rounded-full px-2 py-0.5 text-[0.7rem] font-semibold', chip.c)}>{chip.t}</span>}
        </span>
        {enredo && <span className="text-xs text-pretty text-muted-foreground">{enredo}{carnavalesco && <> · {carnavalesco}</>}</span>}
        {situacao && <span className="text-xs text-muted-foreground italic">{situacao}</span>}
      </span>
      {pontos && <span className="shrink-0 text-sm font-semibold tabular-nums">{pontos}</span>}
    </>
  )
  const classe = 'flex w-full items-center gap-3 border-b border-border/60 px-3 py-3 text-left'
  return (
    <li style={{ '--i': k } as React.CSSProperties} className="last:[&>*]:border-b-0">
      {slug ? (
        <button type="button" onClick={() => irParaEscola(slug)} className={cn(classe, 'transition-colors hover:bg-muted')}>{conteudo}</button>
      ) : (
        <div className={classe}>{conteudo}</div>
      )}
    </li>
  )
}

function Legenda({ elite }: { elite: boolean }) {
  return (
    <p className="flex flex-wrap gap-x-4 gap-y-1 px-1 text-xs text-muted-foreground">
      {elite ? <span><span className="text-lima">●</span> Voltou no Desfile das Campeãs</span> : <span><span className="text-ceu">●</span> Subiu de grupo</span>}
      <span><span className="text-rosa">●</span> Rebaixada</span>
      <span>– sem colocação (não desfilou ou foi desclassificada)</span>
    </p>
  )
}

function Cabecalho({ titulo, sub }: { titulo: string; sub: string }) {
  return (
    <div className="flex flex-col gap-1">
      <h2 className="font-heading text-2xl font-bold">{titulo}</h2>
      <p className="text-sm text-muted-foreground">{sub}</p>
    </div>
  )
}

// ---------- Créditos: fonte dos resultados e de cada foto ----------
function Creditos({ h }: { h: Historia }) {
  const fotos = Object.entries(h.escolas).filter(([, i]) => i.foto)
  return (
    <section className="flex flex-col gap-2 rounded-3xl border border-dashed p-4 text-xs text-muted-foreground">
      <p>
        Resultados: Wikipédia (<a className="underline" href={h.fontes.lista} target="_blank" rel="noopener noreferrer">lista de campeãs</a>,{' '}
        <a className="underline" href={h.fontes.acesso} target="_blank" rel="noopener noreferrer">grupo de acesso</a> e páginas de resultados de cada ano), licença CC BY-SA.
        Antes de 1968 os carnavais não eram oficiais. Atualizado em {h.geradoEm.split('-').reverse().join('/')}.
      </p>
      <details>
        <summary className="cursor-pointer">Fotos ({fotos.length}), todas do Wikimedia Commons com licença livre</summary>
        <ul className="mt-2 flex flex-col gap-1">
          {fotos.map(([nome, i]) => (
            <li key={nome}>
              {nome}: <a className="underline" href={i.foto!.pagina} target="_blank" rel="noopener noreferrer">{i.foto!.autor}</a>, {i.foto!.licenca}
            </li>
          ))}
        </ul>
      </details>
    </section>
  )
}
