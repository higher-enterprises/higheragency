import './style.css';import type {ReactNode} from 'react';
export const metadata={title:'Higher Agency | Client Portal',robots:{index:false,follow:false}};
export default function Layout({children}:{children:ReactNode}){return <html lang="en"><body>{children}</body></html>}
