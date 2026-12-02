begin;
alter table public.projects add column if not exists presentation_slug text;
alter table public.projects add column if not exists presentation_title text;
alter table public.projects add column if not exists presentation_description text;
create unique index if not exists projects_client_presentation_slug on public.projects(client_id,presentation_slug);
update public.projects p set presentation_slug='restaurant',presentation_title='Truly Blessed BBQ',presentation_description='Restaurant, catering, brand identities and business growth.' from public.clients c where c.id=p.client_id and c.slug='tbbbq' and p.name='Brand & Business Launch';
insert into public.projects(client_id,name,published,presentation_slug,presentation_title,presentation_description)
select id,'BBQ Sauce Commercialization',true,'sauce','Truly Blessed BBQ Sauce','Consumer products, e-commerce, packaging and retail distribution.' from public.clients where slug='tbbbq' on conflict(client_id,presentation_slug) do nothing;
insert into public.project_sections(project_id,slug,title,description,service,position)
select p.id,v.slug,v.title,v.title,'agency',v.pos from public.projects p join public.clients c on c.id=p.client_id cross join (values ('summary','Growth Opportunity',10),('brand','Brand Identity',20),('websites','E-Commerce Designs',30),('dashboard','Digital Prototypes',40),('products','Product Line',50),('packaging','Packaging',60),('merch','Merchandise',70),('spaces','Physical Places',80),('retail','Retail & Distribution',90),('marketing','Marketing & Advertising',100),('moodboard','Moodboard',110),('pitch','Business Presentation',120),('projections','Financial Projections',130),('proposal','Our Proposal',140)) v(slug,title,pos) where c.slug='tbbbq' and p.presentation_slug='sauce' on conflict(project_id,slug) do nothing;
insert into public.visual_identities(project_id,title,position) select p.id,'Client-supplied sauce identity',1 from public.projects p join public.clients c on c.id=p.client_id where c.slug='tbbbq' and p.presentation_slug='sauce' on conflict(project_id,title) do nothing;
commit;
