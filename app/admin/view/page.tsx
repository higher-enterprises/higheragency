import {redirect} from 'next/navigation';
export default async function View({searchParams}:{searchParams:Promise<{project?:string;identity?:string;section?:string}>}){const q=await searchParams;const params=new URLSearchParams();if(q.project)params.set('project',q.project);if(q.identity)params.set('identity',q.identity);redirect('/'+encodeURIComponent(q.section||'')+'?'+params.toString())}
