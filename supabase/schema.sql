-- BE-TON storage. Visitors can read the website settings and send an order; only admins can do anything else.
create schema if not exists private;
create table if not exists private.admins (email text primary key check (email = lower(email)));

create or replace function private.is_admin() returns boolean
language sql stable security definer set search_path = '' as $$
  select exists (select 1 from private.admins where email = lower(coalesce(auth.jwt() ->> 'email', '')));
$$;
revoke all on schema private from public;
grant usage on schema private to authenticated;
revoke all on function private.is_admin() from public;
grant execute on function private.is_admin() to authenticated;

create table if not exists public.settings (
  id int primary key default 1 check (id = 1),
  data jsonb not null check (jsonb_typeof(data) = 'object'),
  updated_at timestamptz not null default now()
);
create table if not exists public.orders (
  id bigint generated always as identity (start with 1001) primary key,
  created_at timestamptz not null default now(),
  name text not null, phone text not null, place text not null default '',
  delivery boolean not null default false, install boolean not null default false,
  note text not null default '', items jsonb not null, total numeric(12,2) not null,
  status text not null default 'new' check (status in ('new','called','done','cancelled'))
);
create index if not exists orders_created on public.orders (created_at desc);

alter table public.settings enable row level security;
alter table public.orders enable row level security;
revoke all on public.settings, public.orders from anon, authenticated;
grant select on public.settings to anon, authenticated;
grant update (data, updated_at) on public.settings to authenticated;
grant select, delete on public.orders to authenticated;
grant update (status) on public.orders to authenticated;

drop policy if exists "anyone reads settings" on public.settings;
drop policy if exists "admin changes settings" on public.settings;
drop policy if exists "admin reads orders" on public.orders;
drop policy if exists "admin updates orders" on public.orders;
drop policy if exists "admin deletes orders" on public.orders;
create policy "anyone reads settings" on public.settings for select to anon, authenticated using (true);
create policy "admin changes settings" on public.settings for update to authenticated using ((select private.is_admin())) with check ((select private.is_admin()));
create policy "admin reads orders" on public.orders for select to authenticated using ((select private.is_admin()));
create policy "admin updates orders" on public.orders for update to authenticated using ((select private.is_admin())) with check ((select private.is_admin()));
create policy "admin deletes orders" on public.orders for delete to authenticated using ((select private.is_admin()));

-- The only way to add an order. Names and prices come from the settings, never from the visitor.
create or replace function public.place_order(p jsonb) returns bigint
language plpgsql security definer set search_path = '' as $$
declare
  prods jsonb; e jsonb; x jsonb; i int; q int; lines jsonb := '[]'; sum_ numeric := 0; new_id bigint;
  v_name text := trim(coalesce(p ->> 'name', '')); v_phone text := regexp_replace(coalesce(p ->> 'phone', ''), '[^0-9+]', '', 'g');
  v_place text := trim(coalesce(p ->> 'place', '')); v_note text := trim(coalesce(p ->> 'note', ''));
begin
  if coalesce(p ->> 'website', '') <> '' then return 0; end if;
  if length(v_name) not between 1 and 80 or v_phone !~ '^\+?[0-9]{9,15}$' or length(v_place) > 80 or length(v_note) > 500 then raise exception 'invalid' using errcode = '22023'; end if;
  if jsonb_typeof(p -> 'items') is distinct from 'array' or jsonb_array_length(p -> 'items') not between 1 and 30 then raise exception 'invalid' using errcode = '22023'; end if;
  if (select count(*) from public.orders where phone = v_phone and created_at > now() - interval '1 hour') >= 5
     or (select count(*) from public.orders where created_at > now() - interval '1 hour') >= 100 then raise exception 'too many orders' using errcode = '54000'; end if;
  select (data -> 'products') || coalesce(data -> 'extra', '[]') into prods from public.settings where id = 1;
  for e in select * from jsonb_array_elements(p -> 'items') loop
    i := (e ->> 'i')::int; q := (e ->> 'q')::int; x := prods -> i;
    if i is null or i < 0 or x is null or q is null or q not between 1 and 5000 then raise exception 'invalid' using errcode = '22023'; end if;
    lines := lines || jsonb_build_object('name', x ->> 'ka', 'size', x ->> 'size', 'price', (x ->> 'price')::numeric, 'qty', q);
    sum_ := sum_ + (x ->> 'price')::numeric * q;
  end loop;
  insert into public.orders (name, phone, place, delivery, install, note, items, total)
  values (v_name, v_phone, v_place, coalesce((p ->> 'delivery')::boolean, false), coalesce((p ->> 'install')::boolean, false), v_note, lines, sum_) returning id into new_id;
  return new_id;
end $$;
revoke all on function public.place_order(jsonb) from public;
grant execute on function public.place_order(jsonb) to anon, authenticated;

insert into public.settings (id, data) values (1, '{"phone":"","whatsapp":"","pixel":"","extra":[],"products":[
 {"ka":"ღობის ფილა","en":"Fence panel","size":"6.00 × 2.00 × 0.08","price":490},
 {"ka":"გვერდის ბოძი","en":"Side post","size":"3.50 × 0.25 × 0.30","price":220},
 {"ka":"ფილის საძირე ბლოკი","en":"Panel base block","size":"6.00 × 0.30 × 0.30","price":330},
 {"ka":"ცოკოლის ბლოკი","en":"Plinth block","size":"2.40 × 0.40 × 0.60","price":250},
 {"ka":"სანიაღვრე არხი","en":"Drainage channel","size":"2.00 × 0.40 × 0.50","price":200},
 {"ka":"სანიაღვრეს სახურავი","en":"Channel cover","size":"2.00 მ სიგრძე","price":150}]}') on conflict (id) do nothing;
