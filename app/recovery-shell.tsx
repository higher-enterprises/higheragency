import type {ReactNode} from 'react';
import Link from 'next/link';
import styles from './agency-login.module.css';
export default function RecoveryShell({title,description,children}:{title:string;description:string;children:ReactNode}){return <main className={styles.page}><section className={styles.panel}><img className={styles.logo} src="/agency/higher-agency-primary.png" alt="Higher Agency"/><div className={styles.kicker}>ACCOUNT RECOVERY</div><h1>{title}</h1><p>{description}</p>{children}<div className="ha-recovery-links"><Link href="/">Return to portal</Link></div></section></main>}
