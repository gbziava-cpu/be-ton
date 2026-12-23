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
  id bigint generated always as identity (start with 1) primary key,
  created_at timestamptz not null default now(),
  name text not null, phone text not null, place text not null default '',
  delivery boolean not null default false, install boolean not null default false,
  note text not null default '', items jsonb not null, total numeric(12,2) not null,
  source text not null default 'direct', campaign text not null default '',
  status text not null default 'new' check (status in ('new','called','done','cancelled'))
);
alter table public.orders add column if not exists email text not null default '';
create index if not exists orders_created on public.orders (created_at desc);

-- Visits are only counted per day and per source. Nothing about the visitor is stored.
create table if not exists public.visits (day date not null, source text not null, n int not null default 0, primary key (day, source));

alter table public.visits enable row level security;
alter table public.settings enable row level security;
alter table public.orders enable row level security;
revoke all on public.settings, public.orders, public.visits from anon, authenticated;
grant select on public.visits to authenticated;
grant select on public.settings to anon, authenticated;
grant update (data, updated_at) on public.settings to authenticated;
grant select, delete on public.orders to authenticated;
grant update (status) on public.orders to authenticated;

drop policy if exists "anyone reads settings" on public.settings;
drop policy if exists "admin changes settings" on public.settings;
drop policy if exists "admin reads visits" on public.visits;
drop policy if exists "admin reads orders" on public.orders;
drop policy if exists "admin updates orders" on public.orders;
drop policy if exists "admin deletes orders" on public.orders;
create policy "anyone reads settings" on public.settings for select to anon, authenticated using (true);
create policy "admin changes settings" on public.settings for update to authenticated using ((select private.is_admin())) with check ((select private.is_admin()));
create policy "admin reads visits" on public.visits for select to authenticated using ((select private.is_admin()));
create policy "admin reads orders" on public.orders for select to authenticated using ((select private.is_admin()));
create policy "admin updates orders" on public.orders for update to authenticated using ((select private.is_admin())) with check ((select private.is_admin()));
create policy "admin deletes orders" on public.orders for delete to authenticated using ((select private.is_admin()));

create or replace function private.clean_source(t text) returns text language sql immutable set search_path = '' as $$
  select case when lower(t) in ('facebook','instagram','tiktok','google','whatsapp','direct') then lower(t) else 'other' end;
$$;
create or replace function public.log_visit(src text) returns void language sql security definer set search_path = '' as $$
  insert into public.visits as v (day, source, n) values ((now() at time zone 'Asia/Tbilisi')::date, private.clean_source(src), 1)
  on conflict (day, source) do update set n = v.n + 1 where v.n < 1000000;
$$;
revoke all on function private.clean_source(text), public.log_visit(text) from public;
grant execute on function public.log_visit(text) to anon, authenticated;

-- One line per visit, for the admin panel: when, source, country, device, pages, time on the site and what was pressed.
-- No name, no IP address and no lasting visitor id: the id is random and ends with the browser tab. Deleted after 90 days.
create table if not exists public.hits (
  sid uuid primary key, at timestamptz not null default now(), last timestamptz not null default now(),
  source text not null, campaign text not null default '', country text not null default '', lang text not null default '',
  device text not null, os text not null, browser text not null, secs int not null default 0,
  pages text[] not null default '{}', did text[] not null default '{}'
);
create index if not exists hits_at on public.hits (at desc);
alter table public.hits enable row level security;
revoke all on public.hits from anon, authenticated;

create or replace function private.pick(v text, ok text[]) returns text language sql immutable set search_path = '' as $$
  select case when lower(coalesce(v, '')) = any (ok) then lower(v) else 'other' end;
$$;
create or replace function public.track(p jsonb) returns void language plpgsql security definer set search_path = '' as $$
declare
  id uuid; pg text := coalesce(p ->> 'page', ''); act text := coalesce(p ->> 'did', ''); s int := 0;
  land text := upper(coalesce(nullif(current_setting('request.headers', true), '')::jsonb ->> 'cf-ipcountry', ''));
begin
  if coalesce(p ->> 'sid', '') !~ '^[0-9a-f]{8}-([0-9a-f]{4}-){3}[0-9a-f]{12}$' then return; end if;
  id := (p ->> 'sid')::uuid;
  if coalesce(p ->> 'secs', '') ~ '^[0-9]{1,5}$' then s := least((p ->> 'secs')::int, 7200); end if;
  if pg not in ('/', '/betonis-ghobe/', '/saniaghvre-arkhi/', '/tsokolis-bloki/', '/privacy/') then pg := ''; end if;
  if act not in ('cart', 'order', 'whatsapp', 'call', 'map', 'email', 'social', 'copy') then act := ''; end if;
  if land !~ '^[A-Z]{2}$' or land = 'XX' then land := ''; end if;
  update public.hits h set last = now(), secs = greatest(h.secs, s),
    pages = case when pg = '' or pg = any (h.pages) then h.pages else h.pages || pg end,
    did = case when act = '' or act = any (h.did) then h.did else h.did || act end
    where h.sid = id and h.at > now() - interval '1 day';
  if found or pg = '' then return; end if;
  if (select count(*) from public.hits where at > now() - interval '1 hour') >= 3000 then return; end if;
  insert into public.hits (sid, source, campaign, country, lang, device, os, browser, pages)
  values (id, private.clean_source(coalesce(p ->> 'source', 'direct')), left(regexp_replace(coalesce(p ->> 'campaign', ''), '[^[:alnum:] _.-]', '', 'g'), 60), land,
    case when p ->> 'lang' ~ '^[a-z]{2,3}$' then p ->> 'lang' else '' end, private.pick(p ->> 'device', '{phone,tablet,computer}'),
    private.pick(p ->> 'os', '{ios,android,windows,mac,linux}'), private.pick(p ->> 'browser', '{chrome,safari,firefox,edge,samsung,opera,facebook,instagram,tiktok}'), array[pg])
  on conflict do nothing;
  if found then perform public.log_visit(p ->> 'source'); end if;
  if random() < .02 then delete from public.hits where at < now() - interval '90 days'; end if;
end $$;

-- Who signed in to the admin panel. Copied from Supabase's own list of sessions each time the panel is opened, so it stays after sign-out.
create table if not exists private.logins (id uuid primary key, email text not null, at timestamptz not null, last timestamptz not null, agent text not null default '', ip text not null default '');
alter table private.logins enable row level security;

create or replace function public.admin_stats(d int) returns jsonb language plpgsql security definer set search_path = '' as $$
declare t0 timestamptz; r jsonb;
begin
  if not private.is_admin() then raise exception 'not allowed' using errcode = '42501'; end if;
  insert into private.logins as l (id, email, at, last, agent, ip)
    select s.id, coalesce(u.email, ''), s.created_at, coalesce(s.refreshed_at at time zone 'UTC', s.updated_at, s.created_at), left(coalesce(s.user_agent, ''), 300), coalesce(host(s.ip), '')
    from auth.sessions s join auth.users u on u.id = s.user_id
    on conflict (id) do update set last = greatest(l.last, excluded.last);
  t0 := ((now() at time zone 'Asia/Tbilisi')::date - (least(greatest(coalesce(d, 30), 1), 90) - 1))::timestamp at time zone 'Asia/Tbilisi';
  with h as materialized (select * from public.hits where at >= t0),
  c as (select 'country' k, country v from h union all select 'device', device from h union all select 'os', os from h union all select 'browser', browser from h
        union all select 'lang', lang from h union all select 'campaign', campaign from h where campaign <> '' union all select 'hour', extract(hour from at at time zone 'Asia/Tbilisi')::text from h
        union all select 'page', unnest(pages) from h union all select 'did', unnest(did) from h)
  select jsonb_build_object(
    'n', (select count(*) from h), 'since', (select min(at) from public.hits),
    'now', (select count(*) from public.hits where last > now() - interval '2 minutes'),
    'secs', (select round(avg(secs)) from h where secs > 0),
    'by', (select coalesce(jsonb_object_agg(k, l), '{}') from (select k, jsonb_agg(jsonb_build_array(v, n) order by n desc, v) l from (select k, v, count(*) n from c group by k, v) a group by k) b),
    'recent', (select coalesce(jsonb_agg(to_jsonb(x) - 'sid' order by x.at desc), '[]') from (select * from h order by at desc limit 100) x),
    'logins', (select coalesce(jsonb_agg(jsonb_build_object('email', l.email, 'at', l.at, 'last', l.last, 'agent', l.agent, 'ip', l.ip,
        'open', exists (select 1 from auth.sessions s where s.id = l.id), 'admin', exists (select 1 from private.admins a where a.email = lower(l.email))) order by l.at desc), '[]')
      from (select * from private.logins order by at desc limit 30) l)
  ) into r;
  return r;
end $$;
revoke all on function private.pick(text, text[]), public.track(jsonb), public.admin_stats(int) from public;
revoke all on function public.admin_stats(int) from anon;
grant execute on function public.track(jsonb) to anon, authenticated;
grant execute on function public.admin_stats(int) to authenticated;

-- The only way to add an order. Names and prices come from the settings, never from the visitor.
create or replace function public.place_order(p jsonb) returns bigint
language plpgsql security definer set search_path = '' as $$
declare
  prods jsonb; e jsonb; x jsonb; i int; q int; lines jsonb := '[]'; sum_ numeric := 0; new_id bigint;
  v_name text := trim(coalesce(p ->> 'name', '')); v_phone text := regexp_replace(coalesce(p ->> 'phone', ''), '[^0-9+]', '', 'g');
  v_email text := lower(trim(coalesce(p ->> 'email', '')));
  v_place text := trim(coalesce(p ->> 'place', '')); v_note text := trim(coalesce(p ->> 'note', ''));
begin
  if coalesce(p ->> 'website', '') <> '' then return 0; end if;
  -- a phone number, an email address, or both
  if length(v_name) not between 1 and 80 or (v_phone = '' and v_email = '') or (v_phone <> '' and v_phone !~ '^\+?[0-9]{9,15}$')
     or (v_email <> '' and (length(v_email) > 120 or v_email !~ '^[a-z0-9._%+-]+@[a-z0-9-]+(\.[a-z0-9-]+)*\.[a-z]{2,}$')) or length(v_place) > 80 or length(v_note) > 500 then raise exception 'invalid' using errcode = '22023'; end if;
  if jsonb_typeof(p -> 'items') is distinct from 'array' or jsonb_array_length(p -> 'items') not between 1 and 30 then raise exception 'invalid' using errcode = '22023'; end if;
  if (v_phone <> '' and (select count(*) from public.orders where phone = v_phone and created_at > now() - interval '1 hour') >= 5)
     or (v_email <> '' and (select count(*) from public.orders where email = v_email and created_at > now() - interval '1 hour') >= 3)
     or (select count(*) from public.orders where created_at > now() - interval '1 hour') >= 100 then raise exception 'too many orders' using errcode = '54000'; end if;
  select (data -> 'products') || coalesce(data -> 'extra', '[]') into prods from public.settings where id = 1;
  for e in select * from jsonb_array_elements(p -> 'items') loop
    i := (e ->> 'i')::int; q := (e ->> 'q')::int; x := prods -> i;
    if i is null or i < 0 or x is null or q is null or q not between 1 and 5000 then raise exception 'invalid' using errcode = '22023'; end if;
    lines := lines || jsonb_build_object('name', x ->> 'ka', 'size', x ->> 'size', 'price', (x ->> 'price')::numeric, 'qty', q);
    sum_ := sum_ + (x ->> 'price')::numeric * q;
  end loop;
  insert into public.orders (name, phone, email, place, delivery, install, note, items, total, source, campaign)
  values (v_name, v_phone, v_email, v_place, coalesce((p ->> 'delivery')::boolean, false), coalesce((p ->> 'install')::boolean, false), v_note, lines, sum_, private.clean_source(coalesce(p ->> 'source', 'direct')), left(regexp_replace(coalesce(p ->> 'campaign', ''), '[^[:alnum:] _.-]', '', 'g'), 60)) returning id into new_id;
  return new_id;
end $$;
revoke all on function public.place_order(jsonb) from public;
grant execute on function public.place_order(jsonb) to anon, authenticated;

-- Sends each new order to the owner's WhatsApp through the WhatsApp Cloud API.
-- Needs three secrets in Supabase Vault: whatsapp_token, whatsapp_phone_id, whatsapp_to. Without them it does nothing.
-- Needs an approved template "new_order" (language ka) with six body variables: order, name, phone, products, total, place.
create extension if not exists pg_net;
create or replace function private.notify_whatsapp() returns trigger language plpgsql security definer set search_path = '' as $$
declare tok text; pid text; dest text; list text;
begin
  select max(decrypted_secret) filter (where name = 'whatsapp_token'), max(decrypted_secret) filter (where name = 'whatsapp_phone_id'), max(decrypted_secret) filter (where name = 'whatsapp_to')
    into tok, pid, dest from vault.decrypted_secrets;
  if tok is null or pid is null or dest is null then return new; end if;
  select string_agg((x ->> 'name') || ' × ' || (x ->> 'qty'), ', ') into list from jsonb_array_elements(new.items) x;
  perform net.http_post(
    url := 'https://graph.facebook.com/v23.0/' || trim(pid) || '/messages',
    headers := jsonb_build_object('Content-Type', 'application/json', 'Authorization', 'Bearer ' || trim(tok)),
    body := jsonb_build_object('messaging_product', 'whatsapp', 'to', regexp_replace(dest, '[^0-9]', '', 'g'), 'type', 'template', 'template', jsonb_build_object(
      'name', 'new_order', 'language', jsonb_build_object('code', 'ka'), 'components', jsonb_build_array(jsonb_build_object('type', 'body', 'parameters', (
        select jsonb_agg(jsonb_build_object('type', 'text', 'text', left(regexp_replace(coalesce(nullif(v, ''), '-'), '\s+', ' ', 'g'), 600)) order by o)
        from unnest(array[new.id::text, new.name, concat_ws(', ', nullif(new.phone, ''), nullif(new.email, '')), list, new.total::text || ' ₾', new.place]) with ordinality as a(v, o)))))));
  return new;
exception when others then return new; -- a failed message must never lose an order
end $$;
revoke all on function private.notify_whatsapp() from public;
drop trigger if exists order_whatsapp on public.orders;
create trigger order_whatsapp after insert on public.orders for each row execute function private.notify_whatsapp();

-- Emails each new order to the company address through the Google Apps Script in order-email.gs, which runs in the company's own Gmail account.
-- Needs the script's web app address in Supabase Vault as order_email_url. Without it, it does nothing.
create or replace function private.notify_email() returns trigger language plpgsql security definer set search_path = '' as $$
declare link text;
begin
  select max(decrypted_secret) into link from vault.decrypted_secrets where name = 'order_email_url';
  if link is null or link not like 'https://script.google.com/%' then return new; end if;
  perform net.http_post(url := trim(link), headers := '{"Content-Type":"application/json"}'::jsonb, body := jsonb_build_object(
    'id', new.id, 'name', new.name, 'phone', new.phone, 'email', new.email, 'place', new.place, 'delivery', new.delivery, 'install', new.install, 'note', new.note,
    'items', new.items, 'total', new.total, 'source', new.source, 'campaign', new.campaign), timeout_milliseconds := 20000);
  return new;
exception when others then return new; -- a failed email must never lose an order
end $$;
revoke all on function private.notify_email() from public;
drop trigger if exists order_email on public.orders;
create trigger order_email after insert on public.orders for each row execute function private.notify_email();

insert into public.settings (id, data) values (1, '{"phone":"","whatsapp":"","pixel":"","extra":[],"products":[
 {"ka":"ღობის ფილა","en":"Fence panel","size":"6.00 × 2.00 × 0.08","price":490},
 {"ka":"გვერდის ბოძი","en":"Side post","size":"3.50 × 0.25 × 0.30","price":220},
 {"ka":"ფილის საძირე ბლოკი","en":"Panel base block","size":"6.00 × 0.30 × 0.30","price":330},
 {"ka":"ცოკოლის ბლოკი","en":"Plinth block","size":"2.40 × 0.40 × 0.60","price":250},
 {"ka":"სანიაღვრე არხი","en":"Drainage channel","size":"2.00 × 0.40 × 0.50","price":200},
 {"ka":"სანიაღვრეს სახურავი","en":"Channel cover","size":"2.00 მ სიგრძე","price":150}]}') on conflict (id) do nothing;
