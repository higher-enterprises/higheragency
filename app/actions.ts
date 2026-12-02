'use server';
import {db} from '../lib/db';import {redirect} from 'next/navigation';
export async function login(form:FormData){const s=await db();const {error}=await s.auth.signInWithPassword({email:String(form.get('email')),password:String(form.get('password'))});if(error)redirect('/?error=login');redirect('/');}
export async function logout(){const s=await db();await s.auth.signOut();redirect('/');}
