'use client';
import AssetCard from './asset-card';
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
export default function VisualIdentities({identities,selectedId,clientTitle,admin}:{identities:Concept[];selectedId?:string;clientTitle:string;admin:boolean}){
 return <><div className="had-grid had-identities">{identities.map(i=><AssetCard key={i.id} admin={admin} selected={selectedId===i.id} entry={{id:i.id,kind:'identity',title:identityLabel(i.title),description:i.description?.trim()||(clientTitle.trim().toLowerCase()==='truly blessed bbq'?bbq[i.title]:undefined)||'Explore this visual direction and its applications across your project.',url:i.logo,mime_type:'image/png'}}/>)}</div>{!identities.length&&<p className="had-empty">No visual identities have been published.</p>}</>;
}
