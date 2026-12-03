'use server';
import {db} from '../lib/db';
import {revalidatePath} from 'next/cache';
export async function mutateAsset(form:FormData):Promise<{error?:string}>{
 const s=await db(); const {data:{user}}=await s.auth.getUser();
 if(user?.app_metadata?.agency_admin!==true)return {error:'Administrator access required.'};
 const id=String(form.get('id')||''), kind=String(form.get('kind')), action=String(form.get('action'));
 if(!['artifact','identity'].includes(kind)||!['edit','delete'].includes(action))return {error:'Invalid action.'};
 const table=kind==='identity'?'visual_identities':'artifacts';
 const {data:entry,error}=await s.from(table).select('*').eq('id',id).single();
 if(error||!entry)return {error:'Entry not found.'};
 if(action==='delete'){
 const {error:e}=await s.from(table).delete().eq('id',id);if(e)return {error:e.message};
 }else{
 const title=String(form.get('title')||'').trim(), description=String(form.get('description')||'').trim();
 if(!title||title.length>200||description.length>5000)return {error:'Enter a title (up to 200 characters) and description (up to 5000 characters).'};
 const file=form.get('image'); let path:string|undefined; let mime:string|undefined;
 if(file instanceof File&&file.size){
 const ext=({'image/png':'png','image/jpeg':'jpg','image/webp':'webp'} as Record<string,string>)[file.type];
 if(!ext||file.size>4*1024*1024)return {error:'Choose a PNG, JPEG or WebP image under 4 MB.'};
 const b=new Uint8Array(await file.arrayBuffer()); const valid=ext==='png'?b[0]===137&&b[1]===80&&b[2]===78&&b[3]===71:ext==='jpg'?b[0]===255&&b[1]===216&&b[2]===255:String.fromCharCode(...b.slice(0,4))==='RIFF'&&String.fromCharCode(...b.slice(8,12))==='WEBP';
 if(!valid)return {error:'Invalid image file.'};
 path=`asset-edits/${id}/${crypto.randomUUID()}.${ext}`;mime=file.type;
 const {error:e}=await s.storage.from('client-artifacts').upload(path,file,{contentType:mime});if(e)return {error:e.message};
 }
 if(kind==='identity'&&path){
 const {data:section}=await s.from('project_sections').select('id').eq('project_id',entry.project_id).eq('slug','brand').single();
 if(!section)return {error:'Brand section not found.'};
 const {data:logo,error:e}=await s.from('artifacts').insert({section_id:section.id,identity_id:id,title,variant:description,storage_path:path,mime_type:mime}).select('id').single();
 if(e||!logo)return {error:e?.message||'Unable to save image.'};
 const {error:u}=await s.from(table).update({title,description,logo_asset_id:logo.id}).eq('id',id);if(u)return {error:u.message};
 }else{
 const values=kind==='identity'?{title,description}:{title,variant:description,...(path?{storage_path:path,mime_type:mime}:{})};
 const {error:e}=await s.from(table).update(values).eq('id',id);if(e)return {error:e.message};
 }
 }
 revalidatePath('/', 'layout');return {};
}
