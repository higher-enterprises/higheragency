import type {ReactNode} from 'react';
const paths:Record<string,ReactNode>={
 overview:<><path d="m3 10 9-7 9 7M5 9v12h5v-7h4v7h5V9"/></>,
 summary:<><rect x="4" y="3" width="16" height="18" rx="2"/><path d="M8 8h8M8 12h8M8 16h5"/></>,
 brand:<><rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/><rect x="3" y="14" width="7" height="7" rx="1"/><rect x="14" y="14" width="7" height="7" rx="1"/></>,
 websites:<><rect x="3" y="4" width="18" height="13" rx="1"/><path d="M12 17v4m-5 0h10"/></>,
 dashboard:<><path d="m12 3 10 5-10 5L2 8zM2 12l10 5 10-5M2 16l10 5 10-5"/></>,
 products:<><path d="m12 3 9 5v9l-9 5-9-5V8zM3 8l9 5 9-5M12 13v9"/></>,
 packaging:<><path d="m12 3 9 5v9l-9 5-9-5V8zM3 8l9 5 9-5M12 13v9M7 5.8l9 5v4"/></>,
 merch:<path d="m8 3-6 4 3 5 3-2v11h8V10l3 2 3-5-6-4a4 4 0 0 1-8 0Z"/>,
 spaces:<><path d="M3 10h18L19 3H5zM4 10v11h16V10M9 21v-7h6v7M3 7h18"/></>,
 retail:<><path d="M3 4h2l3 12h11l3-9H6"/><circle cx="9" cy="20" r="1"/><circle cx="18" cy="20" r="1"/></>,
 marketing:<><path d="m3 9 15-5v16L3 15zM6 16l2 5h3l-2-5M21 9v6"/></>,
 moodboard:<><rect x="3" y="3" width="18" height="18" rx="2"/><circle cx="8" cy="8" r="2"/><path d="m3 17 6-5 4 4 4-6 4 5"/></>,
 pitch:<><path d="M3 4h18v13H3zM12 17v4m-5 0h10M7 13l4-4 3 2 3-4"/></>,
 projections:<><path d="M3 21h18M5 17v-5h3v5M11 17V8h3v9M17 17V3h3v14"/></>,
 proposal:<><path d="m3 7 4-3 5 3 5-3 4 3-3 9-5 4-7-5zM7 4l-2 9m12-9 2 9M12 7l-4 4 2 2 4-3 4 6"/></>,
 settings:<><circle cx="12" cy="12" r="4"/><path d="M12 2v4m0 12v4M2 12h4m12 0h4M5 5l3 3m8 8 3 3M5 19l3-3m8-8 3-3"/></>,
};
export default function DashboardIcon({name,variant='inherit',size=24}:{name:string;variant?:'dark'|'white'|'inherit';size?:number}){return <svg aria-hidden="true" width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={variant==='dark'?'#171717':variant==='white'?'#fff':'currentColor'} strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" style={{flexShrink:0}}>{paths[name]||paths.summary}</svg>}
