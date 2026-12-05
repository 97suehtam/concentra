import { logoDe } from '@/lib/logos'
import { cn } from '@/lib/utils'

// Logo da escola num círculo branco (os logos foram feitos para fundo claro). Sem logo, não desenha nada.
export function LogoEscola({ slug, className }: { slug: string | null | undefined; className?: string }) {
  const src = logoDe(slug)
  if (!src) return null
  return (
    <span aria-hidden="true" className={cn('flex shrink-0 items-center justify-center overflow-hidden rounded-full bg-white ring-1 ring-black/10', className)}>
      <img src={src} alt="" loading="lazy" decoding="async" className="size-[84%] object-contain" />
    </span>
  )
}
