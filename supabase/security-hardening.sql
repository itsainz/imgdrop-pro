-- ImgDrop PRO — proteção das colunas de cobrança.
-- Rodar no SQL Editor do Supabase DEPOIS de schema.sql.
--
-- Motivo: a policy "Usuários podem atualizar seu próprio perfil" deixa o navegador
-- alterar qualquer coluna da própria linha, inclusive plan = 'pro' e api_key.
-- Este trigger só permite essas duas colunas quando quem escreve é o servidor
-- (service role, usado pelo webhook do Stripe); pelo navegador, a alteração é recusada.

create or replace function public.protect_billing_columns()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  if auth.role() = 'authenticated' then
    if new.plan is distinct from old.plan then
      raise exception 'plan só pode ser alterado pelo servidor'
        using errcode = 'insufficient_privilege';
    end if;
    if new.api_key is distinct from old.api_key then
      raise exception 'api_key só pode ser alterada pelo servidor'
        using errcode = 'insufficient_privilege';
    end if;
  end if;
  return new;
end;
$$;

drop trigger if exists protect_billing_columns on public.profiles;

create trigger protect_billing_columns
before update on public.profiles
for each row execute function public.protect_billing_columns();
