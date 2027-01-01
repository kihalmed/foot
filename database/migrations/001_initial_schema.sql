create extension if not exists pgcrypto;

create table public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  display_name text,
  created_at timestamptz not null default now()
);
create table public.roles (
  id uuid primary key default gen_random_uuid(),
  name text not null unique check (name in ('super_admin','administrator','editor','writer','translator','marketing_manager','analyst'))
);
create table public.user_roles (
  user_id uuid references auth.users(id) on delete cascade,
  role_id uuid references public.roles(id) on delete cascade,
  primary key(user_id, role_id)
);
insert into public.roles(name) values ('super_admin'),('administrator'),('editor'),('writer'),('translator'),('marketing_manager'),('analyst') on conflict do nothing;

create table public.countries(id uuid primary key default gen_random_uuid(), name text not null, iso_code char(2) unique);
create table public.competitions(id uuid primary key default gen_random_uuid(), provider_code text unique, name text not null, country_id uuid references public.countries(id), enabled boolean not null default false, created_at timestamptz default now());
create table public.seasons(id uuid primary key default gen_random_uuid(), competition_id uuid not null references public.competitions(id) on delete cascade, name text not null, start_date date, end_date date, unique(competition_id,name));
create table public.teams(id uuid primary key default gen_random_uuid(), provider_id text unique, name text not null, short_name text, tla text, country_id uuid references public.countries(id), created_at timestamptz default now());
create table public.players(id uuid primary key default gen_random_uuid(), provider_id text unique, name text not null, position text, nationality text, current_team_id uuid references public.teams(id), created_at timestamptz default now());
create table public.team_players(team_id uuid references public.teams(id) on delete cascade, player_id uuid references public.players(id) on delete cascade, shirt_number integer, active boolean default true, primary key(team_id,player_id));
create table public.matches(
 id uuid primary key default gen_random_uuid(), provider_id text unique, competition_id uuid references public.competitions(id),
 season_id uuid references public.seasons(id), home_team_id uuid references public.teams(id), away_team_id uuid references public.teams(id),
 kickoff_at timestamptz, status text not null default 'SCHEDULED', home_score integer, away_score integer,
 provider_updated_at timestamptz, synced_at timestamptz, created_at timestamptz default now(),
 check(home_score is null or home_score >= 0), check(away_score is null or away_score >= 0)
);
create index matches_kickoff_idx on public.matches(kickoff_at);
create index matches_competition_idx on public.matches(competition_id,kickoff_at);
create table public.match_events(id uuid primary key default gen_random_uuid(), match_id uuid not null references public.matches(id) on delete cascade, provider_id text, minute integer, extra_minute integer, type text, detail text, team_id uuid references public.teams(id), player_id uuid references public.players(id), unique(match_id,provider_id));
create table public.match_statistics(id uuid primary key default gen_random_uuid(), match_id uuid not null references public.matches(id) on delete cascade, team_id uuid references public.teams(id), statistic text not null, value numeric, provider_id text, unique(match_id,team_id,statistic));
create table public.lineups(id uuid primary key default gen_random_uuid(), match_id uuid not null references public.matches(id) on delete cascade, team_id uuid references public.teams(id), player_id uuid references public.players(id), formation text, position text, is_starting boolean default true, unique(match_id,team_id,player_id));
create table public.standings(id uuid primary key default gen_random_uuid(), competition_id uuid references public.competitions(id) on delete cascade, season_id uuid references public.seasons(id), team_id uuid references public.teams(id), position integer, played integer, won integer, drawn integer, lost integer, goals_for integer, goals_against integer, points integer, synced_at timestamptz, unique(competition_id,season_id,team_id));
create table public.article_categories(id uuid primary key default gen_random_uuid(), slug text unique not null, name text not null);
create table public.articles(id uuid primary key default gen_random_uuid(), author_id uuid references auth.users(id), category_id uuid references public.article_categories(id), slug text unique not null, status text not null default 'draft' check(status in ('draft','published','scheduled','archived')), featured_image_id uuid, published_at timestamptz, scheduled_at timestamptz, created_at timestamptz default now(), updated_at timestamptz default now());
create table public.article_translations(id uuid primary key default gen_random_uuid(), article_id uuid not null references public.articles(id) on delete cascade, locale text not null check(locale in ('en','ar')), title text not null, excerpt text, body text not null, seo_title text, seo_description text, unique(article_id,locale));
create table public.advertisements(id uuid primary key default gen_random_uuid(), name text not null, advertiser text not null, placement text not null, creative_url text, destination_url text, enabled boolean default false, starts_at timestamptz, ends_at timestamptz, created_at timestamptz default now());
create table public.ad_campaigns(id uuid primary key default gen_random_uuid(), advertisement_id uuid references public.advertisements(id) on delete cascade, budget numeric(12,2), currency char(3) default 'EUR', status text default 'draft', created_at timestamptz default now());
create table public.sponsors(id uuid primary key default gen_random_uuid(), name text not null, contact_email text, notes text, created_at timestamptz default now());
create table public.sponsor_campaigns(id uuid primary key default gen_random_uuid(), sponsor_id uuid references public.sponsors(id), description text, budget numeric(12,2), currency char(3) default 'EUR', placement text, starts_at timestamptz, ends_at timestamptz, status text default 'draft');
create table public.media_assets(id uuid primary key default gen_random_uuid(), storage_path text not null, mime_type text, file_size bigint, alt_text text, uploaded_by uuid references auth.users(id), created_at timestamptz default now());
alter table public.articles add constraint articles_featured_image_fk foreign key(featured_image_id) references public.media_assets(id);
create table public.provider_mappings(id uuid primary key default gen_random_uuid(), provider text not null, entity_type text not null, provider_id text not null, internal_id uuid not null, unique(provider,entity_type,provider_id));
create table public.provider_sync_logs(id uuid primary key default gen_random_uuid(), provider text not null, entity_type text, status text not null, started_at timestamptz default now(), finished_at timestamptz, records_synced integer default 0, error_message text);
create table public.data_rights(id uuid primary key default gen_random_uuid(), provider text not null, data_type text not null, permitted_use text, attribution text, terms_url text, reviewed_at timestamptz, notes text);
create table public.audit_logs(id uuid primary key default gen_random_uuid(), actor_id uuid references auth.users(id), action text not null, entity_type text, entity_id uuid, metadata jsonb default '{}'::jsonb, created_at timestamptz default now());
create table public.site_settings(key text primary key, value jsonb not null default '{}'::jsonb, updated_at timestamptz default now());

-- Enable RLS everywhere. Public reads are deliberately limited to published editorial content and football data.
do $$ declare t text; begin
 foreach t in array array['profiles','roles','user_roles','countries','competitions','seasons','teams','players','team_players','matches','match_events','match_statistics','lineups','standings','article_categories','articles','article_translations','advertisements','ad_campaigns','sponsors','sponsor_campaigns','media_assets','provider_mappings','provider_sync_logs','data_rights','audit_logs','site_settings']
 loop execute format('alter table public.%I enable row level security',t); end loop;
end $$;

create or replace function public.has_role(role_name text)
returns boolean language sql stable security definer set search_path=public as $$
 select exists(select 1 from public.user_roles ur join public.roles r on r.id=ur.role_id where ur.user_id=auth.uid() and r.name=role_name)
$$;
create or replace function public.is_admin()
returns boolean language sql stable security definer set search_path=public as $$
 select public.has_role('super_admin') or public.has_role('administrator')
$$;

create policy "public read competitions" on public.competitions for select using (enabled);
create policy "public read countries" on public.countries for select using (true);
create policy "public read teams" on public.teams for select using (true);
create policy "public read players" on public.players for select using (true);
create policy "public read matches" on public.matches for select using (true);
create policy "public read events" on public.match_events for select using (true);
create policy "public read stats" on public.match_statistics for select using (true);
create policy "public read lineups" on public.lineups for select using (true);
create policy "public read standings" on public.standings for select using (true);
create policy "public read published articles" on public.articles for select using (status='published');
create policy "public read translations for published articles" on public.article_translations for select using (exists(select 1 from public.articles a where a.id=article_id and a.status='published'));
create policy "public read categories" on public.article_categories for select using (true);
create policy "admin manage all" on public.profiles for all using (public.is_admin()) with check (public.is_admin());
create policy "admin roles" on public.roles for all using (public.is_admin()) with check (public.is_admin());
create policy "admin user roles" on public.user_roles for all using (public.is_admin()) with check (public.is_admin());
create policy "admin competitions" on public.competitions for all using (public.is_admin()) with check (public.is_admin());
create policy "admin seasons" on public.seasons for all using (public.is_admin()) with check (public.is_admin());
create policy "admin teams" on public.teams for all using (public.is_admin()) with check (public.is_admin());
create policy "admin players" on public.players for all using (public.is_admin()) with check (public.is_admin());
create policy "admin team players" on public.team_players for all using (public.is_admin()) with check (public.is_admin());
create policy "admin matches" on public.matches for all using (public.is_admin()) with check (public.is_admin());
create policy "admin events" on public.match_events for all using (public.is_admin()) with check (public.is_admin());
create policy "admin stats" on public.match_statistics for all using (public.is_admin()) with check (public.is_admin());
create policy "admin lineups" on public.lineups for all using (public.is_admin()) with check (public.is_admin());
create policy "admin standings" on public.standings for all using (public.is_admin()) with check (public.is_admin());
create policy "admin articles" on public.articles for all using (public.is_admin()) with check (public.is_admin());
create policy "admin translations" on public.article_translations for all using (public.is_admin()) with check (public.is_admin());
create policy "admin categories" on public.article_categories for all using (public.is_admin()) with check (public.is_admin());
create policy "marketing manage ads" on public.advertisements for all using (public.is_admin() or public.has_role('marketing_manager')) with check (public.is_admin() or public.has_role('marketing_manager'));
create policy "marketing manage campaigns" on public.ad_campaigns for all using (public.is_admin() or public.has_role('marketing_manager')) with check (public.is_admin() or public.has_role('marketing_manager'));
create policy "marketing manage sponsors" on public.sponsors for all using (public.is_admin() or public.has_role('marketing_manager')) with check (public.is_admin() or public.has_role('marketing_manager'));
create policy "marketing manage sponsor campaigns" on public.sponsor_campaigns for all using (public.is_admin() or public.has_role('marketing_manager')) with check (public.is_admin() or public.has_role('marketing_manager'));
create policy "admin manage media" on public.media_assets for all using (public.is_admin() or public.has_role('editor')) with check (public.is_admin() or public.has_role('editor'));
create policy "admin manage provider mappings" on public.provider_mappings for all using (public.is_admin()) with check (public.is_admin());
create policy "admin manage sync logs" on public.provider_sync_logs for all using (public.is_admin()) with check (public.is_admin());
create policy "admin manage data rights" on public.data_rights for all using (public.is_admin()) with check (public.is_admin());
create policy "admin read audit logs" on public.audit_logs for select using (public.is_admin());
create policy "admin write audit logs" on public.audit_logs for insert with check (auth.uid()=actor_id and public.is_admin());
create policy "admin site settings" on public.site_settings for all using (public.is_admin()) with check (public.is_admin());
