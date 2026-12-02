import nextEnv from '@next/env';
import {createClient} from '@supabase/supabase-js';
import {readFile} from 'node:fs/promises';
nextEnv.loadEnvConfig(process.cwd());
const apply=process.argv.includes('--apply');
const entries=[['dashboard/business-dashboard.png','dashboard','Business dashboard'],['marketing/advertisement.png','marketing','Launch advertisement'],['merch/collection.png','merch','Merchandise collection'],['packaging/gift-collection.png','packaging','Gift collection'],['portal/headers/header.png','brand','Presentation header'],['products/flagship-bottle.png','products','Flagship bottle'],['products/product-family.png','products','Product family'],['retail/grocery-shelf.png','retail','Grocery shelf'],['retail/retail-display.png','retail','Retail display'],['spaces/production-facility.png','spaces','Production facility'],['spaces/specialty-store.png','spaces','Specialty store'],['websites/homepage.png','websites','Homepage concept']];
const files=await Promise.all(entries.map(async ([file,slug,title])=>({file,slug,title,bytes:await readFile(new URL('../assets/sauce-concepts/'+file,import.meta.url))})));
if(!apply){for(const f of files)console.log(f.slug,f.file,f.bytes.length);console.log('Dry run: '+files.length+' concepts; use --apply to upload and register.');process.exit(0)}
const db=createClient(process.env.NEXT_PUBLIC_SUPABASE_URL,process.env.SUPABASE_SERVICE_ROLE_KEY,{auth:{persistSession:false,autoRefreshToken:false}});
const check=r=>{if(r.error)throw Error(r.error.message);return r.data};
const c=check(await db.from('clients').select('id').eq('slug','tbbbq').single());
const p=check(await db.from('projects').select('id').eq('client_id',c.id).eq('presentation_slug','sauce').single());
const sections=check(await db.from('project_sections').select('id,slug').eq('project_id',p.id));
const i=check(await db.from('visual_identities').select('id,section_previews,logo_asset_id').eq('project_id',p.id).eq('title','Client-supplied sauce identity').single());
if(!i.logo_asset_id)throw Error('Run import-sauce-logo.mjs first');
for(const f of files)if(!sections.some(s=>s.slug===f.slug))throw Error('Missing section '+f.slug);
const bucket=db.storage.from('client-artifacts');if(check(await db.storage.getBucket('client-artifacts')).public)throw Error('Bucket must be private');
const previews={...i.section_previews};let header;let position=100;
for(const f of files){const path='tbbbq/sauce/concepts/'+f.file;const section=sections.find(s=>s.slug===f.slug);const result=await bucket.upload(path,f.bytes,{contentType:'image/png',upsert:false});if(result.error&&!/already exists|duplicate/i.test(result.error.message)&&String(result.error.statusCode)!=='409')throw Error(result.error.message);const remote=check(await bucket.download(path));if(!f.bytes.equals(Buffer.from(await remote.arrayBuffer())))throw Error('Existing file differs: '+path);let a=check(await db.from('artifacts').select('id,section_id,identity_id').eq('storage_path',path).maybeSingle());if(!a)a=check(await db.from('artifacts').insert({section_id:section.id,identity_id:i.id,title:f.title,variant:'Illustrative concept',mime_type:'image/png',storage_path:path,position:position++}).select('id,section_id,identity_id').single());if(a.section_id!==section.id||a.identity_id!==i.id)throw Error('Existing association differs: '+path);if(f.file==='portal/headers/header.png')header=a.id;else if(f.slug!=='products'||f.file.includes('product-family'))previews[f.slug]=a.id;console.log('Verified',path)}
// Header crop contains embedded lettering; retain it in brand gallery rather than behind dashboard text.
check(await db.from('visual_identities').update({section_previews:previews}).eq('id',i.id));console.log('Sauce concepts registered; product family selected for presentation card.');
