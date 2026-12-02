import Portal from '../portal';
export default async function Page({params,searchParams}:{params:Promise<{section:string[]}>,searchParams:Promise<{identity?:string,project?:string}>}){const q=await searchParams;return <Portal section={(await params).section.join('/')} identity={q.identity} projectKey={q.project}/>}
