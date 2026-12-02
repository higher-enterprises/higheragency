'use client';
import {useEffect,useRef,type ReactNode} from 'react';
export default function DashboardSwitch({className,children}:{className:string;children:ReactNode}) {
 const ref=useRef<HTMLDetailsElement>(null);
 useEffect(()=>{
  const el=ref.current;if(!el)return;
  const close=()=>{el.open=false};
  const outside=(e:PointerEvent)=>{if(e.target instanceof Node&&!el.contains(e.target))close()};
  const key=(e:KeyboardEvent)=>{if(e.key==='Escape'&&el.open){close();el.querySelector('summary')?.focus()}};
  const toggle=()=>{if(el.open)document.querySelectorAll<HTMLDetailsElement>('.had-top details.had-switch[open]').forEach(other=>{if(other!==el)other.open=false})};
  const click=(e:MouseEvent)=>{if(e.target instanceof Element&&e.target.closest('.had-options a'))close()};
  document.addEventListener('pointerdown',outside);document.addEventListener('keydown',key);el.addEventListener('toggle',toggle);el.addEventListener('click',click);
  return()=>{document.removeEventListener('pointerdown',outside);document.removeEventListener('keydown',key);el.removeEventListener('toggle',toggle);el.removeEventListener('click',click)};
 },[]);
 return <details ref={ref} className={className}>{children}</details>;
}
