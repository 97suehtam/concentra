// Logos oficiais das 32 escolas da Liga-SP (fonte: ligasp.com.br/desfiles, baixados em 05/12/2026).
// Ficam em public/logos/<slug>.png, 192x192 com fundo transparente e margens cortadas.
// Muitos são escuros ou têm partes transparentes: mostrar sempre sobre fundo branco (LogoEscola faz isso). Margem interna em % da própria imagem (size-[84%]): padding em % conta pela largura do pai e esmaga o logo.
const COM_LOGO = new Set([
  'academicos-do-tatuape',
  'academicos-do-tucuruvi',
  'aguia-de-ouro',
  'barroca-zona-sul',
  'brinco-da-marquesa',
  'camisa-12',
  'camisa-verde-e-branco',
  'colorado-do-bras',
  'dom-bosco-de-itaquera',
  'dragoes-da-real',
  'estrela-do-terceiro-milenio',
  'gavioes-da-fiel',
  'imperador-do-ipiranga',
  'imperatriz-da-pauliceia',
  'imperio-de-casa-verde',
  'independente-tricolor',
  'mancha-verde',
  'mocidade-alegre',
  'mocidade-unida-da-mooca',
  'morro-da-casa-verde',
  'nene-de-vila-matilde',
  'perola-negra',
  'primeira-da-cidade-lider',
  'rosas-de-ouro',
  'tom-maior',
  'torcida-jovem',
  'unidos-de-santa-barbara',
  'unidos-de-sao-lucas',
  'unidos-de-vila-maria',
  'unidos-do-peruche',
  'vai-vai',
  'x-9-paulistana',
])

export const logoDe = (slug: string | null | undefined) => (slug && COM_LOGO.has(slug) ? `/logos/${slug}.png` : null)
