import ProjectPicker from './project-picker';
import Dashboard from './dashboard';
import LoginScreen from './login-screen';
import {headers} from 'next/headers';import {db} from '../lib/db';import {login,logout} from './actions';import {notFound,redirect} from 'next/navigation';
export default async function Portal({section='',error,identity,projectKey}:{section?:string,error?:string,identity?:string,projectKey?:string}){const s=await db();const authority=(await headers()).get('host')||'';let host='';try{host=new URL('http://'+authority).hostname.toLowerCase().replace(/\.$/,'')}catch{}const localIP=/^(?:127\.|10\.|192\.168\.|172\.(?:1[6-9]|2[0-9]|3[01])\.)/.test(host)&&/^\d{1,3}(?:\.\d{1,3}){3}$/.test(host);const root=['higheragency.com','www.higheragency.com','admin.higheragency.com','admin.localhost','localhost','[::1]'].includes(host)||localIP;const lookup=host.endsWith('.localhost')?host.replace('.localhost','.higheragency.com'):host;let {data:tenant,error:tenantError}=await s.from('portal_domains').select('*').eq('hostname',lookup).maybeSingle();if(tenantError)throw new Error('Portal configuration unavailable');if(!tenant&&!root)notFound();const {data:{user}}=await s.auth.getUser();let title=tenant?.display_name||'Higher Agency';const teasers:string[]=tenant?.teaser_paths||[];if(!user){const isBBQ=tenant?.hostname==='tbbbq.higheragency.com';const ls=tenant?.login_settings||{};const publicUrl=(p:string)=>s.storage.from('client-teasers').getPublicUrl(p).data.publicUrl;const customTeasers=[ls.teaser0,ls.teaser1,ls.teaser2,ls.teaser3].filter(Boolean).map(publicUrl);const urls=teasers.map(p=>s.storage.from('client-teasers').getPublicUrl(p).data.publicUrl);return <LoginScreen title={title} client={!!tenant} error={error} custom={ls} logo={ls.logo?publicUrl(ls.logo):undefined} images={customTeasers.length?customTeasers:urls.length?urls.slice(0,4):isBBQ?['sign','sauce','interior','cap'].map(n=>'/teasers/tbbbq/'+n+'.webp'):[]} background={(ls.background?publicUrl(ls.background):undefined)||urls[4]||(isBBQ?'/teasers/tbbbq/background.webp':undefined)}/>;}
const admin=user.app_metadata?.agency_admin===true;
const {data:members,error:membershipError}=await s.from('client_members').select('client_id').eq('user_id',user.id);
if(membershipError)throw new Error('Unable to load client membership');
const memberIds=(members||[]).map(m=>m.client_id);
if(!admin&&(!memberIds.length||(tenant&&!memberIds.includes(tenant.client_id))))return <main className="center"><h1>Access not granted</h1><form action={logout}><button>Sign out</button></form></main>;
let query=s.from('projects').select('*').order('created_at');
if(!admin){query=query.eq('published',true).in('client_id',memberIds);if(tenant)query=query.eq('client_id',tenant.client_id);}
const {data:projects,error:projectError}=await query;if(projectError)throw new Error('Unable to load projects');
const {data:clients,error:clientError}=await s.from('clients').select('id,name');if(clientError)throw new Error('Unable to load clients');
const choices=(projects||[]).map(p=>({id:p.id,title:p.presentation_title||p.name,slug:p.presentation_slug||p.id,description:p.presentation_description||'',clientId:p.client_id,clientName:clients?.find(c=>c.id===p.client_id)?.name||'',published:p.published,created:p.created_at||''}));
const project=projectKey?(projects?.find(p=>p.id===projectKey)||((projects||[]).filter(p=>p.presentation_slug===projectKey).length===1?projects?.find(p=>p.presentation_slug===projectKey):undefined)):!admin&&projects?.length===1?projects[0]:undefined;
if(!project){if(projectKey)redirect('/');const previews=await Promise.all(choices.map(async p=>{const {data:ids}=await s.from('visual_identities').select('logo_asset_id,section_previews').eq('project_id',p.id).order('position').limit(1);const id=(p.slug==='sauce'?ids?.[0]?.section_previews?.products:undefined)||ids?.[0]?.logo_asset_id;if(!id)return p;const {data:a}=await s.from('artifacts').select('storage_path').eq('id',id).maybeSingle();return {...p,url:a?(await s.storage.from('client-artifacts').createSignedUrl(a.storage_path,900)).data?.signedUrl:undefined};}));return <ProjectPicker admin={admin} title={title} projects={previews}/>;}
const {data:allSections,error:sectionError}=await s.from('project_sections').select('*').eq('project_id',project.id).order('position');if(sectionError)throw new Error('Unable to load sections');
if(section==='client-settings'&&!admin)notFound();
const sections=(allSections||[]).filter(x=>admin||!tenant||tenant.service==='agency'||x.service===tenant.service);
const {data:identities,error:identityError}=await s.from('visual_identities').select('*').eq('project_id',project.id).order('position');
if(identityError)throw new Error('Run supabase/004-dashboard.sql before opening the dashboard.');
const chosen=identities?.find(i=>i.id===identity)||identities?.[0];
const {data:assets,error:assetError}=sections.length?await s.from('artifacts').select('*').in('section_id',sections.map(x=>x.id)).order('position'):{data:[],error:null};
if(assetError)throw new Error('Unable to load presentation assets');
const visible=(assets||[]).filter(a=>!a.identity_id||a.identity_id===chosen?.id||sections.find(x=>x.id===a.section_id)?.slug==='brand');
const cards=await Promise.all(visible.map(async a=>({...a,url:(await s.storage.from('client-artifacts').createSignedUrl(a.storage_path,900)).data?.signedUrl}))); 
const {data:clientRecord,error:settingsError}=await s.from('clients').select('name,portal_settings').eq('id',project.client_id).single();if(settingsError)throw settingsError;
const settings=clientRecord.portal_settings||{};const signed=async(p?:string)=>p?(await s.storage.from('client-artifacts').createSignedUrl(p,900)).data?.signedUrl:undefined;
const [photo,clientLogo,headerBackground]=await Promise.all([signed(settings.photo),signed(settings.logo),signed(settings.header)]);
const {data:domains}=admin&&section==='client-settings'?await s.from('portal_domains').select('*').eq('client_id',project.client_id):{data:[]};
return <Dashboard accountEmail={user.email||''} clientName={clientRecord.name} settings={settings} photo={photo} clientLogo={clientLogo} headerBackground={headerBackground} domains={domains||[]} hidden={project.hidden_sections||[]} title={project.presentation_title||title} projectKey={project.id} presentationSlug={project.presentation_slug||project.id} projects={choices} admin={admin} clientId={project.client_id} section={section} sections={sections} identities={identities||[]} chosen={chosen} assets={cards}/>;
}
