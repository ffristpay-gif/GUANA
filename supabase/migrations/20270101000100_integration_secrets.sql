-- UTMify credentials are stored encrypted by the integration-settings Edge Function.
create table if not exists public.integration_secrets (
  provider text primary key,
  ciphertext text not null,
  iv text not null,
  updated_by uuid references auth.users(id) on delete set null,
  updated_at timestamptz not null default now()
);

alter table public.integration_secrets enable row level security;
revoke all on public.integration_secrets from anon, authenticated;
grant all on public.integration_secrets to service_role;
