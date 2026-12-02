'use server';
import {db} from '../lib/db';
import {redirect} from 'next/navigation';
export type RecoveryState={error?:string};
export async function requestRecovery(_:RecoveryState,form:FormData):Promise<RecoveryState>{
 const email=String(form.get('email')||'').trim();
 if(!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)||email.length>254)return {error:'Enter a valid email address.'};
 const origin=process.env.NEXT_PUBLIC_SITE_URL;
 if(!origin)return {error:'Recovery is not configured. Contact your administrator.'};
 let target:URL;try{target=new URL('/reset-password',origin);if(target.protocol!=='https:'&&!(target.protocol==='http:'&&['localhost','127.0.0.1'].includes(target.hostname)))throw Error();}catch{return {error:'Recovery URL is not configured correctly.'};}
 const s=await db();const {error}=await s.auth.resetPasswordForEmail(email,{redirectTo:target.toString()});
 if(error)console.error('Recovery request:',error.code);
 redirect('/check-email');
}
export async function changePassword(_:RecoveryState,form:FormData):Promise<RecoveryState>{
 const token=String(form.get('token_hash')||'');const password=String(form.get('password')||'');const confirm=String(form.get('confirm')||'');
 if(!token||token.length>512)return {error:'Invalid recovery link. Request a new one.'};
 if(password.length<12||password.length>72||new TextEncoder().encode(password).length>72)return {error:'Use at least 12 characters and no more than 72 UTF-8 bytes.'};
 if(password!==confirm)return {error:'Passwords do not match.'};
 const s=await db();const {error:verifyError}=await s.auth.verifyOtp({token_hash:token,type:'recovery'});
 if(verifyError)return {error:'This link is expired, invalid or already used. Request a new link.'};
 const {error}=await s.auth.updateUser({password});
 if(error){await s.auth.signOut({scope:'local'});return {error:'Password update failed. Request a new link and choose a different password.'};}
 const {error:signOutError}=await s.auth.signOut({scope:'global'});
 if(signOutError){await s.auth.signOut({scope:'local'});return {error:'Password changed, but session sign-out could not be confirmed. Return to sign in or contact your administrator.'};}
 redirect('/reset-success');
}
