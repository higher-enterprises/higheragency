'use client';
import {useEffect,useRef,useState} from 'react';

export function WatermarkedImage({src,alt}:{src:string;alt:string}){
 return <span className="ha-watermarked"><img src={src} alt={alt} draggable={false}/><span className="ha-watermark" aria-hidden="true"/></span>;
}
export default function AssetImageViewer({src,alt}:{src:string;alt:string}){
 const [zoom,setZoom]=useState(1),[pan,setPan]=useState({x:0,y:0});
 const stage=useRef<HTMLDivElement>(null), shell=useRef<HTMLDivElement>(null);
 const drag=useRef<{id:number;x:number;y:number;px:number;py:number}|null>(null);
 const change=(delta:number)=>{setZoom(z=>Math.max(1,Math.min(5,Math.round((z+delta)*100)/100)));};
 const reset=()=>{setZoom(1);setPan({x:0,y:0});};
 useEffect(()=>{if(zoom===1)setPan({x:0,y:0});},[zoom]);
 useEffect(()=>{const el=stage.current;if(!el)return;const wheel=(e:WheelEvent)=>{e.preventDefault();change(e.deltaY<0?.15:-.15);};el.addEventListener('wheel',wheel,{passive:false});return()=>el.removeEventListener('wheel',wheel);},[]);
 async function fullscreen(){try{if(document.fullscreenElement)await document.exitFullscreen();else await shell.current?.requestFullscreen();}catch{/* expanded dialog remains available */}}
 return <div className="ha-viewer" ref={shell}><div className="ha-view-stage" ref={stage} tabIndex={0} aria-label="Image preview. Use arrow keys to pan, plus and minus to zoom." onKeyDown={e=>{if(['+','=','-','0','ArrowLeft','ArrowRight','ArrowUp','ArrowDown'].includes(e.key)){e.preventDefault();if(e.key==='0')reset();else if(e.key==='+'||e.key==='=')change(.25);else if(e.key==='-')change(-.25);else if(zoom>1)setPan(p=>({x:p.x+(e.key==='ArrowLeft'?40:e.key==='ArrowRight'?-40:0),y:p.y+(e.key==='ArrowUp'?40:e.key==='ArrowDown'?-40:0)}));}}} onPointerDown={e=>{if(zoom<=1||e.button!==0)return;drag.current={id:e.pointerId,x:e.clientX,y:e.clientY,px:pan.x,py:pan.y};e.currentTarget.setPointerCapture(e.pointerId);}} onPointerMove={e=>{const d=drag.current;if(d?.id===e.pointerId)setPan({x:d.px+e.clientX-d.x,y:d.py+e.clientY-d.y});}} onPointerUp={()=>{drag.current=null;}} onPointerCancel={()=>{drag.current=null;}} style={{cursor:zoom>1?'grab':'default'}}><div className="ha-view-transform" style={{transform:`translate(${pan.x}px,${pan.y}px) scale(${zoom})`}}><WatermarkedImage src={src} alt={alt}/></div></div><div className="ha-view-toolbar"><button type="button" onClick={()=>change(-.25)} disabled={zoom<=1} aria-label="Zoom out">−</button><output>{Math.round(zoom*100)}%</output><button type="button" onClick={()=>change(.25)} disabled={zoom>=5} aria-label="Zoom in">+</button><input aria-label="Zoom level" type="range" min={1} max={5} step={.05} value={zoom} onChange={e=>setZoom(Number(e.target.value))}/><button type="button" onClick={reset}>Fit / Reset</button><button type="button" onClick={fullscreen}>Fullscreen</button></div><p className="ha-view-hint">Scroll to zoom · Drag to pan · Arrow keys to pan · 0 to reset</p></div>;
}
