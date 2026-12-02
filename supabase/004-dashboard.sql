begin;
create table if not exists public.visual_identities (
 id uuid primary key default gen_random_uuid(), project_id uuid not null references public.projects on delete cascade,
 title text not null, position int not null default 0, hidden_sections text[] not null default '{}', welcome_message text,
 logo_asset_id uuid references public.artifacts on delete set null, header_asset_id uuid references public.artifacts on delete set null,
 section_previews jsonb not null default '{}', unique(project_id,title)
);
alter table public.visual_identities enable row level security;
drop policy if exists identity_read on public.visual_identities;
create policy identity_read on public.visual_identities for select to authenticated using(exists(select 1 from public.projects p where p.id=project_id));
alter table public.artifacts add column if not exists identity_id uuid references public.visual_identities on delete set null;
insert into public.visual_identities(project_id,title,position,logo_asset_id)
select s.project_id,a.title,a.position,a.id from public.artifacts a join public.project_sections s on s.id=a.section_id where s.slug='brand' and a.mime_type like 'image/%' on conflict(project_id,title) do nothing;
update public.artifacts a set identity_id=i.id from public.visual_identities i where i.logo_asset_id=a.id and a.identity_id is null;
insert into public.project_sections(project_id,slug,title,description,service,position)
select p.id,'packaging','Packaging','Packaging concepts','agency',65 from public.projects p where exists(select 1 from public.project_sections s where s.project_id=p.id and s.slug='products') on conflict(project_id,slug) do nothing;
commit;
