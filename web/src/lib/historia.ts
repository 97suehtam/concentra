// Histórico dos carnavais de SP (campeãs e classificação de todos os grupos, 1950–2026).
// O arquivo public/historia.json é gerado por scripts/historia/gerar.mjs a partir da Wikipédia PT
// (resultados são fatos; o texto dos artigos não é copiado) e só é baixado quando a aba abre.

// [colocação, escola, slug no app, enredo, carnavalesco, pontos, marca, situação]
// marca: 'v' = verde na tabela (Desfile das Campeãs no Especial, subiu nos outros grupos); 'r' = rebaixada
export type Linha = [number | null, string, string | null, string | null, string | null, string | null, 'v' | 'r' | null, string | null]

export type Grupo = { nome: string; tipo: 'escolas' | 'blocos' | 'cordoes'; nivel: number; linhas: Linha[] }
export type Ano = { ano: number; fonte: string; grupos: Grupo[] }
export type Campea = {
  ano: number
  escola: string
  slug: string | null
  enredo: string | null
  carnavalesco: string | null
  pontos?: string | null
  oficial: boolean
  titulo: number // 1º, 2º... título da escola
}
export type InfoEscola = {
  cores?: string[]
  foto?: { src: string; pagina: string; autor: string; licenca: string }
}
export type Historia = {
  geradoEm: string
  fontes: { lista: string; acesso: string }
  campeas: Campea[]
  ranking: { escola: string; titulos: number; slug: string | null; anos: number[] }[]
  escolas: Record<string, InfoEscola>
  anos: Ano[] // mais recente primeiro
}

// Mesmo formato das consultas do Supabase, para usar no useConsulta (que guarda o resultado na sessão)
export async function consultarHistoria() {
  try {
    const r = await fetch('/historia.json')
    if (!r.ok) throw new Error(`HTTP ${r.status}`)
    return { data: (await r.json()) as Historia, error: null }
  } catch (e) {
    return { data: null, error: { message: e instanceof Error ? e.message : String(e) } }
  }
}

// "269,8" → 269.8
export const numero = (s: string | null | undefined) => (s ? parseFloat(s.replace(/\./g, '').replace(',', '.')) : NaN)

export function iniciais(nome: string) {
  const palavras = nome.replace(/[()]/g, '').split(/[\s-]+/).filter((p) => p && !/^(de|do|da|dos|das|e)$/i.test(p))
  return (palavras.length === 1 ? palavras[0].slice(0, 2) : palavras.slice(0, 2).map((p) => p[0]).join('')).toUpperCase()
}

// Títulos por escola (public/titulos.json, ~6 KB, também gerado por scripts/historia/gerar.mjs)
// especial: anos campeã do Grupo Especial (inclui 1950–1967 não oficiais e empates); acesso: campeã de outro grupo
export type Titulos = { especial: number[]; acesso: { ano: number; grupo: string }[] }

export async function consultarTitulos() {
  try {
    const r = await fetch('/titulos.json')
    if (!r.ok) throw new Error(`HTTP ${r.status}`)
    return { data: (await r.json()) as Record<string, Titulos>, error: null }
  } catch (e) {
    return { data: null, error: { message: e instanceof Error ? e.message : String(e) } }
  }
}

// Deixa o Hall das campeãs pronto na classificação daquele ano (e grupo) antes de abrir a aba
export function prepararHall(ano: number, grupo: string | null) {
  try {
    sessionStorage.setItem('historia:aba', JSON.stringify('classificacao'))
    sessionStorage.setItem('historia:ano', JSON.stringify(ano))
    sessionStorage.setItem('historia:grupo', JSON.stringify(grupo))
  } catch { /* modo privado: abre na aba que estiver */ }
}
