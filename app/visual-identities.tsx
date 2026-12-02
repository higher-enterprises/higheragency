'use client';
import {useEffect,useRef,useState} from 'react';
import {createPortal} from 'react-dom';
type Concept={id:string;title:string;description?:string|null;logo?:string;href:string};
const identityLabel=(title:string)=>title.replace(/^(?:logo\s+)?concept\s+(\d+)$/i,'Identity $1');
const bbq:Record<string,string>={
 'Logo Concept 1':'A family-table emblem with a chair-back silhouette and gingham pattern, celebrating hospitality, shared meals and Southern heritage.',
 'Logo Concept 2':'A bold stacked wordmark with rising golden smoke, emphasizing slow-smoked barbecue through a clean, versatile identity.',
 'Logo Concept 3':'An abundant platter of grilled meats beneath the wordmark, communicating variety, generous portions and the joy of gathering around food.',
 'Logo Concept 4':'A restrained arched wordmark with strong red lettering and gold accents, designed for clear recognition across signage and packaging.',
 'Logo Concept 5':'A crowned pitmaster surrounded by flames, expressing craftsmanship, confidence and the personality behind the grill.',
 'Logo Concept 6':'A joyful child enjoying a rib with a gold crown, bringing family, warmth and a memorable personal story to the brand.',
 'Logo Concept 7':'A vintage, cream-crowned portrait treatment that emphasizes nostalgia, family tradition and timeless character.',
 'Logo Concept 8':'An open grill framed by golden rays, celebrating the barbecue experience with a bold, welcoming badge.'
};
export default function VisualIdentities({identities,selectedId,clientTitle}:{identities:Concept[];selectedId?:string;clientTitle:string}){
 const [active,setActive]=useState<Concept|null>(null);
 const closeButton=useRef<HTMLButtonElement>(null);
 const trigger=useRef<HTMLButtonElement|null>(null);
 const description=(i:Concept)=>i.description?.trim()||(clientTitle.trim().toLowerCase()==='truly blessed bbq'?bbq[i.title]:undefined)||'Explore this visual direction and its applications across your project.';
 function open(i:Concept,button:HTMLButtonElement){trigger.current=button;setActive(i);}
 function close(){setActive(null);trigger.current?.focus();}
 useEffect(()=>{if(!active)return;const previous=document.body.style.overflow;document.body.style.overflow="hidden";closeButton.current?.focus();const key=(e:KeyboardEvent)=>{if(e.key==="Escape"){setActive(null);trigger.current?.focus();}if(e.key==="Tab"){const nodes=Array.from(document.querySelectorAll<HTMLElement>(".had-overlay-panel button, .had-overlay-panel a[href]"));const first=nodes[0],last=nodes[nodes.length-1];if(e.shiftKey&&document.activeElement===first){e.preventDefault();last?.focus();}else if(!e.shiftKey&&document.activeElement===last){e.preventDefault();first?.focus();}}};document.addEventListener("keydown",key);return()=>{document.body.style.overflow=previous;document.removeEventListener("keydown",key);};},[active]);
 return <><div className="had-grid had-identities">{identities.map(i=><button type="button" className="had-card had-identity-card" key={i.id} aria-haspopup="dialog" onClick={e=>open(i,e.currentTarget)}><div className="had-preview had-identity-preview">{i.logo?<img src={i.logo} alt={i.title}/>:<span>▦</span>}{selectedId===i.id&&<span className="had-identity-selected">Selected ✓</span>}</div><div className="had-card-copy"><h2>{identityLabel(i.title)}</h2><p>{description(i)}</p><span className="had-identity-more">View identity →</span></div></button>)}</div>{!identities.length&&<p className="had-empty">No visual identities have been published.</p>}{active&&createPortal(<div className="had-overlay-root" onClick={e=>{if(e.target===e.currentTarget)close();}}><div className="had-overlay-panel" role="dialog" aria-modal="true" aria-labelledby="had-identity-title"><div className="had-identity-modal"><button type="button" className="had-identity-close" aria-label="Close concept" onClick={close} ref={closeButton}>×</button><div className="had-identity-modal-image">{active.logo?<img src={active.logo} alt={active.title}/>:<span>No logo published</span>}</div><div className="had-identity-modal-copy"><div className="had-kicker">Visual identity</div><h2 id="had-identity-title">{identityLabel(active.title)}</h2><p>{description(active)}</p>{selectedId===active.id&&<p>Currently selected identity</p>}<div className="had-identity-actions"><button type="button" onClick={close} style={{background:"#f56600",color:"white",border:"1px solid #f56600",borderRadius:8,padding:"12px 24px",fontSize:13,cursor:"pointer"}}>Close</button></div></div></div></div></div>,document.body)}</>;
}
