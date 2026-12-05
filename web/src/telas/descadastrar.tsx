import { MailX } from 'lucide-react'
import { useEffect, useState } from 'react'
import { Sobretitulo, Titulo } from '@/components/titulo'
import { Button } from '@/components/ui/button'
import { irPara } from '@/hooks/use-rota'
import { descadastrarNovidades } from '@/lib/sessao'

const lerToken = () => decodeURIComponent(window.location.hash.replace(/^#\/?descadastrar\/?/, '').split(/[/?]/)[0] ?? '')

// Aberta pelo link "não quero mais receber" dos e-mails: #/descadastrar/<token>. Funciona sem login.
export function TelaDescadastrar() {
  const [token, setToken] = useState(lerToken)
  const [estado, setEstado] = useState<'carregando' | 'ok' | 'nao-achou' | 'erro'>('carregando')

  useEffect(() => {
    const aoMudar = () => setToken(lerToken())
    window.addEventListener('hashchange', aoMudar)
    return () => window.removeEventListener('hashchange', aoMudar)
  }, [])

  useEffect(() => {
    if (!/^[0-9a-f-]{36}$/i.test(token)) return setEstado('nao-achou')
    let vivo = true
    setEstado('carregando')
    void descadastrarNovidades(token).then((r) => vivo && setEstado(r))
    return () => { vivo = false }
  }, [token])

  const texto = {
    carregando: 'Tirando seu e-mail da lista…',
    ok: 'Pronto, você não vai mais receber novidades por e-mail. Os e-mails de login continuam chegando quando você pedir.',
    'nao-achou': 'Esse link não é válido ou a conta já foi excluída. Se continuar recebendo e-mails, responda um deles com "sair".',
    erro: 'Não deu para concluir agora. Tente abrir o link de novo daqui a pouco.',
  }[estado]

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col gap-2">
        <Sobretitulo>Novidades por e-mail</Sobretitulo>
        <Titulo antes="Sair da" destaque="lista" cor="bg-ceu" />
      </div>
      <section className="flex flex-col gap-4 rounded-[2rem] bg-card p-5 ring-1 ring-border" aria-live="polite">
        <span className="flex size-10 items-center justify-center rounded-2xl bg-ceu text-tinta"><MailX className="size-5" /></span>
        <p className="text-sm">{texto}</p>
        {estado === 'ok' && (
          <p className="text-sm text-muted-foreground">Mudou de ideia? Dá para ligar de novo em Perfil › Novidades por e-mail.</p>
        )}
        <Button className="self-start rounded-full" onClick={() => irPara('desfiles')}>Ir para o Concentra</Button>
      </section>
    </div>
  )
}
