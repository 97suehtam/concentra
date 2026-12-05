-- Opt-in de novidades por e-mail (LGPD): desligado por padrão, a pessoa liga no Perfil.
-- O banco guarda quando ligou (novidades_em). Cada perfil tem um token para o link de descadastro,
-- que funciona sem login. boas_vindas_em marca quem já recebeu o e-mail de boas-vindas.

alter table perfis
  add column aceita_novidades boolean     not null default false,
  add column novidades_em     timestamptz,
  add column novidades_token  uuid        not null default gen_random_uuid(),
  add column boas_vindas_em   timestamptz;

create unique index perfis_novidades_token on perfis (novidades_token);

-- Quem não é o dono do banco não troca o token nem marca envio de boas-vindas
create function public.perfis_novidades() returns trigger
  language plpgsql set search_path = '' as $$
begin
  if current_user not in ('postgres', 'supabase_admin', 'service_role') and tg_op = 'UPDATE' then
    new.novidades_token := old.novidades_token;
    new.boas_vindas_em  := old.boas_vindas_em;
  end if;
  if current_user not in ('postgres', 'supabase_admin', 'service_role') and tg_op = 'INSERT' then
    new.boas_vindas_em := null;
  end if;
  if new.aceita_novidades and (tg_op = 'INSERT' or not old.aceita_novidades) then new.novidades_em := now(); end if;
  if not new.aceita_novidades then new.novidades_em := null; end if;
  return new;
end $$;
create trigger perfis_novidades before insert or update on perfis
  for each row execute function public.perfis_novidades();

-- Descadastro pelo link do e-mail (#/descadastrar/<token>), sem precisar entrar.
-- Devolve true se achou o token. Não revela nada sobre a pessoa.
create function public.descadastrar_novidades(token uuid) returns boolean
  language plpgsql security definer set search_path = '' as $$
declare linhas int;
begin
  update public.perfis set aceita_novidades = false where novidades_token = token;
  get diagnostics linhas = row_count;
  return linhas > 0;
end $$;
revoke execute on function public.descadastrar_novidades(uuid) from public;
grant execute on function public.descadastrar_novidades(uuid) to anon, authenticated;
