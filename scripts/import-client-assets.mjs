import {readFile,writeFile} from 'node:fs/promises';
import {resolve,extname} from 'node:path';
import {createHash} from 'node:crypto';
import {createClient} from '@supabase/supabase-js';
import nextEnv from '@next/env';
const {loadEnvConfig}=nextEnv;
loadEnvConfig(process.cwd());
const [mode,folder,...flags]=process.argv.slice(2);
if(!['upload','register'].includes(mode)||!folder) throw Error('Usage: node scripts/import-client-assets.mjs upload|register /path/to/extracted-assets [--apply]');
const apply=flags.includes('--apply');
const rows=JSON.parse(await readFile(new URL('./tbbbq-assets.json',import.meta.url),'utf8'));
const root=resolve(folder), bucket='client-artifacts';
const hash=b=>createHash('sha256').update(b).digest('hex');
const mime=p=>({'.png':'image/png','.jpg':'image/jpeg','.jpeg':'image/jpeg','.webp':'image/webp'})[extname(p).toLowerCase()];
const check=(r)=>{if(r.error)throw Error(r.error.message);return r.data};
for(const r of rows){const b=await readFile(resolve(root,r.storage_path));if(hash(b)!==r.sha256)throw Error('Checksum mismatch: '+r.storage_path);if(!mime(r.object_path))throw Error('Unknown type');}
console.log(`Verified ${rows.length} local files; ${rows.reduce((n,r)=>n+r.bytes,0)} bytes.`);
if(!apply){console.log('Dry run: no remote changes. '+(mode==='register'?rows.filter(r=>r.publish).length+' approved assets.':'All files eligible for upload.'));process.exit(0)}
const url=process.env.NEXT_PUBLIC_SUPABASE_URL,key=process.env.SUPABASE_SERVICE_ROLE_KEY;
if(!url||!key)throw Error('Missing Supabase URL or service role key in .env.local');
const db=createClient(url,key,{auth:{persistSession:false,autoRefreshToken:false}}), storage=db.storage.from(bucket);
const config=check(await db.storage.getBucket(bucket));if(config.public)throw Error('Bucket must be private');
const client=check(await db.from('clients').select('id').eq('slug','tbbbq').single());
const project=check(await db.from('projects').select('id').eq('client_id',client.id).eq('name','Brand & Business Launch').single());
const sections=check(await db.from('project_sections').select('id,slug').eq('project_id',project.id));
const ids=check(await db.from('visual_identities').select('id,position,logo_asset_id').eq('project_id',project.id));
const existing=check(await db.from('artifacts').select('id,section_id,storage_path,identity_id,position').in('section_id',sections.map(s=>s.id)));
const report=[];
for(const r of rows){try{
 if(mode==='register'&&!r.publish)continue;
 const bytes=await readFile(resolve(root,r.storage_path));
 if(mode==='upload'){
  const result=await storage.upload(r.object_path,bytes,{contentType:mime(r.object_path),upsert:false});
  if(result.error&&!/already exists|duplicate/i.test(result.error.message)&&String(result.error.statusCode)!=='409')throw result.error;
 }
 const remote=check(await storage.download(r.object_path));if(hash(Buffer.from(await remote.arrayBuffer()))!==r.sha256)throw Error('Remote differs; existing file preserved');
 if(mode==='register'){
  if(!['websites','products','packaging','merch','spaces','dashboard','moodboard','pitch','summary','projections','proposal'].includes(r.section)||/archive|presentation-references/.test(r.category))throw Error('Not a publishable category');
  const section=sections.find(s=>s.slug===r.section);if(!section)throw Error('Missing section '+r.section);
  const identity=r.identity==='shared'?null:ids.find(i=>i.position===Number(r.identity))?.id;
  if(identity===undefined)throw Error('Explicit identity number or shared required');
  const old=existing.find(a=>a.storage_path===r.object_path);
  if(old){if(old.section_id!==section.id||old.identity_id!==identity)throw Error('Existing association differs; preserved');}
  else {const position=1+Math.max(0,...existing.filter(a=>a.section_id===section.id).map(a=>a.position||0));const a=check(await db.from('artifacts').insert({section_id:section.id,identity_id:identity,title:r.title,variant:r.variant||null,mime_type:mime(r.object_path),storage_path:r.object_path,position}).select().single());existing.push(a);}
 }
 report.push({path:r.object_path,status:'verified'});console.log('OK',r.object_path);
}catch(e){report.push({path:r.object_path,status:'failed',error:e.message});console.error('FAILED',r.object_path,e.message)}}
await writeFile(`tbbbq-${mode}-report.json`,JSON.stringify(report,null,2));if(report.some(r=>r.status==='failed'))process.exitCode=1;
