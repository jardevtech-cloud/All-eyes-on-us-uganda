create table if not exists public.programmes (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  slug text not null unique,
  summary text,
  description text,
  cover_image_url text,
  status text not null default 'draft',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.projects (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  slug text not null unique,
  summary text,
  description text,
  location text,
  cover_image_url text,
  status text not null default 'draft',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.events (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  description text,
  event_date timestamptz not null,
  location text,
  cover_image_url text,
  status text not null default 'draft',
  created_at timestamptz not null default now()
);

create table if not exists public.donations (
  id uuid primary key default gen_random_uuid(),
  donor_name text not null,
  donor_email text,
  amount numeric(14, 2) not null default 0,
  currency text not null default 'UGX',
  purpose text,
  payment_method text,
  donation_date timestamptz not null default now(),
  notes text,
  created_at timestamptz not null default now()
);

create table if not exists public.members (
  id uuid primary key default gen_random_uuid(),
  full_name text not null,
  role text,
  email text,
  phone text,
  photo_url text,
  status text not null default 'active',
  joined_at timestamptz,
  created_at timestamptz not null default now()
);

create table if not exists public.board_members (
  id uuid primary key default gen_random_uuid(),
  full_name text not null,
  position text,
  bio text,
  photo_url text,
  display_order integer not null default 0,
  created_at timestamptz not null default now()
);

create table if not exists public.testimonials (
  id uuid primary key default gen_random_uuid(),
  author_name text not null,
  author_role text,
  quote text not null,
  photo_url text,
  display_order integer not null default 0,
  created_at timestamptz not null default now()
);

create table if not exists public.news (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  slug text not null unique,
  excerpt text,
  content text,
  cover_image_url text,
  published_at timestamptz,
  created_at timestamptz not null default now()
);

create table if not exists public.media_gallery (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  caption text,
  media_type text not null check (media_type in ('image', 'video')),
  file_url text not null,
  storage_path text not null,
  programme_id uuid references public.programmes (id) on delete set null,
  created_at timestamptz not null default now()
);

create table if not exists public.impact_metrics (
  id uuid primary key default gen_random_uuid(),
  label text not null,
  value text not null,
  icon text,
  display_order integer not null default 0,
  updated_at timestamptz not null default now()
);

create table if not exists public.homepage_content (
  section_key text primary key,
  title text,
  subtitle text,
  body text,
  cta_text text,
  cta_link text,
  media_url text,
  updated_at timestamptz not null default now()
);

create index if not exists programmes_status_title_idx on public.programmes (status, title);
create index if not exists projects_status_title_idx on public.projects (status, title);
create index if not exists events_status_date_idx on public.events (status, event_date);
create index if not exists donations_date_idx on public.donations (donation_date desc);
create index if not exists members_status_name_idx on public.members (status, full_name);
create index if not exists board_members_order_idx on public.board_members (display_order, full_name);
create index if not exists testimonials_order_idx on public.testimonials (display_order, created_at);
create index if not exists news_published_idx on public.news (published_at desc);
create index if not exists media_gallery_created_idx on public.media_gallery (created_at desc);
create index if not exists impact_metrics_order_idx on public.impact_metrics (display_order);

create or replace function public.set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists programmes_set_updated_at on public.programmes;
create trigger programmes_set_updated_at before update on public.programmes
for each row execute function public.set_updated_at();

drop trigger if exists projects_set_updated_at on public.projects;
create trigger projects_set_updated_at before update on public.projects
for each row execute function public.set_updated_at();

drop trigger if exists impact_metrics_set_updated_at on public.impact_metrics;
create trigger impact_metrics_set_updated_at before update on public.impact_metrics
for each row execute function public.set_updated_at();

drop trigger if exists homepage_content_set_updated_at on public.homepage_content;
create trigger homepage_content_set_updated_at before update on public.homepage_content
for each row execute function public.set_updated_at();

alter table public.programmes enable row level security;
alter table public.projects enable row level security;
alter table public.events enable row level security;
alter table public.donations enable row level security;
alter table public.members enable row level security;
alter table public.board_members enable row level security;
alter table public.testimonials enable row level security;
alter table public.news enable row level security;
alter table public.media_gallery enable row level security;
alter table public.impact_metrics enable row level security;
alter table public.homepage_content enable row level security;

revoke all on table
  public.programmes, public.projects, public.events, public.donations, public.members,
  public.board_members, public.testimonials, public.news, public.media_gallery,
  public.impact_metrics, public.homepage_content
from public, anon, authenticated;

grant select on table
  public.programmes, public.projects, public.events, public.board_members,
  public.testimonials, public.news, public.media_gallery, public.impact_metrics,
  public.homepage_content
to anon;

grant select, insert, update, delete on table
  public.programmes, public.projects, public.events, public.donations, public.members,
  public.board_members, public.testimonials, public.news, public.media_gallery,
  public.impact_metrics, public.homepage_content
to authenticated;

do $$
declare
  policy_row record;
begin
  for policy_row in
    select policyname, tablename
    from pg_policies
    where schemaname = 'public'
      and tablename = any (array[
        'programmes', 'projects', 'events', 'donations', 'members', 'board_members',
        'testimonials', 'news', 'media_gallery', 'impact_metrics', 'homepage_content'
      ])
  loop
    execute format('drop policy %I on public.%I', policy_row.policyname, policy_row.tablename);
  end loop;
end;
$$;

create policy programmes_public_read on public.programmes
for select to anon using (status = 'published');
create policy programmes_authenticated_all on public.programmes
for all to authenticated using (true) with check (true);

create policy projects_public_read on public.projects
for select to anon using (status = 'published');
create policy projects_authenticated_all on public.projects
for all to authenticated using (true) with check (true);

create policy events_public_read on public.events
for select to anon using (status = 'published');
create policy events_authenticated_all on public.events
for all to authenticated using (true) with check (true);

create policy donations_authenticated_all on public.donations
for all to authenticated using (true) with check (true);
create policy members_authenticated_all on public.members
for all to authenticated using (true) with check (true);

create policy board_members_public_read on public.board_members
for select to anon using (true);
create policy board_members_authenticated_all on public.board_members
for all to authenticated using (true) with check (true);

create policy testimonials_public_read on public.testimonials
for select to anon using (true);
create policy testimonials_authenticated_all on public.testimonials
for all to authenticated using (true) with check (true);

create policy news_public_read on public.news
for select to anon using (published_at is not null);
create policy news_authenticated_all on public.news
for all to authenticated using (true) with check (true);

create policy media_gallery_public_read on public.media_gallery
for select to anon using (true);
create policy media_gallery_authenticated_all on public.media_gallery
for all to authenticated using (true) with check (true);

create policy impact_metrics_public_read on public.impact_metrics
for select to anon using (true);
create policy impact_metrics_authenticated_all on public.impact_metrics
for all to authenticated using (true) with check (true);

create policy homepage_content_public_read on public.homepage_content
for select to anon using (true);
create policy homepage_content_authenticated_all on public.homepage_content
for all to authenticated using (true) with check (true);

insert into storage.buckets (id, name, public, file_size_limit)
values ('media', 'media', true, null)
on conflict (id) do update
set public = excluded.public,
    file_size_limit = excluded.file_size_limit;

insert into storage.buckets (id, name, public)
values ('documents', 'documents', false)
on conflict (id) do update set public = excluded.public;

drop policy if exists media_public_select on storage.objects;
create policy media_public_select on storage.objects
for select to anon, authenticated using (bucket_id = 'media');
drop policy if exists media_authenticated_insert on storage.objects;
create policy media_authenticated_insert on storage.objects
for insert to authenticated with check (bucket_id = 'media');
drop policy if exists media_authenticated_update on storage.objects;
create policy media_authenticated_update on storage.objects
for update to authenticated using (bucket_id = 'media') with check (bucket_id = 'media');
drop policy if exists media_authenticated_delete on storage.objects;
create policy media_authenticated_delete on storage.objects
for delete to authenticated using (bucket_id = 'media');

drop policy if exists documents_authenticated_select on storage.objects;
create policy documents_authenticated_select on storage.objects
for select to authenticated using (bucket_id = 'documents');
drop policy if exists documents_authenticated_insert on storage.objects;
create policy documents_authenticated_insert on storage.objects
for insert to authenticated with check (bucket_id = 'documents');
drop policy if exists documents_authenticated_update on storage.objects;
create policy documents_authenticated_update on storage.objects
for update to authenticated using (bucket_id = 'documents') with check (bucket_id = 'documents');
drop policy if exists documents_authenticated_delete on storage.objects;
create policy documents_authenticated_delete on storage.objects
for delete to authenticated using (bucket_id = 'documents');

do $$
declare
  table_name text;
begin
  if exists (select 1 from pg_publication where pubname = 'supabase_realtime') then
    foreach table_name in array array[
      'programmes', 'projects', 'events', 'donations', 'members', 'board_members',
      'testimonials', 'news', 'media_gallery', 'impact_metrics', 'homepage_content'
    ]
    loop
      if not exists (
        select 1
        from pg_publication_tables
        where pubname = 'supabase_realtime'
          and schemaname = 'public'
          and tablename = table_name
      ) then
        execute format('alter publication supabase_realtime add table public.%I', table_name);
      end if;
    end loop;
  end if;
end;
$$;
