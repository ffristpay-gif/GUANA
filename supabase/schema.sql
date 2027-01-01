-- GUANA: tabela de produtos partilhados entre dispositivos
create table if not exists public.products (
  id text primary key,
  name text not null,
  price text not null,
  destination text not null,
  status text not null default 'active',
  created_at timestamptz not null default now()
);

alter table public.products enable row level security;

-- Clientes podem consultar apenas produtos ativos para abrir o checkout.
drop policy if exists "Public can read active products" on public.products;
create policy "Public can read active products"
on public.products for select
to anon, authenticated
using (status = 'active');

-- Apenas utilizadores autenticados podem criar, editar ou remover produtos.
drop policy if exists "Authenticated admins can insert products" on public.products;
create policy "Authenticated admins can insert products"
on public.products for insert
to authenticated
with check (auth.uid() is not null);

drop policy if exists "Authenticated admins can update products" on public.products;
create policy "Authenticated admins can update products"
on public.products for update
to authenticated
using (auth.uid() is not null)
with check (auth.uid() is not null);

drop policy if exists "Authenticated admins can delete products" on public.products;
create policy "Authenticated admins can delete products"
on public.products for delete
to authenticated
using (auth.uid() is not null);

grant select on public.products to anon, authenticated;
grant insert, update, delete on public.products to authenticated;
