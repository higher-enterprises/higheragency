import Portal from './portal';
export default async function Page({searchParams}:{searchParams:Promise<{error?:string,identity?:string,project?:string}>}){const q=await searchParams;return <Portal error={q.error} identity={q.identity} projectKey={q.project}/>}
