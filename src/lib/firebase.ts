import { initializeApp, type FirebaseApp } from 'firebase/app';
import { getAuth, signInAnonymously, type Auth } from 'firebase/auth';
import { doc, getFirestore, setDoc, type Firestore } from 'firebase/firestore';
const config={apiKey:import.meta.env.VITE_FIREBASE_API_KEY,authDomain:import.meta.env.VITE_FIREBASE_AUTH_DOMAIN,projectId:import.meta.env.VITE_FIREBASE_PROJECT_ID,storageBucket:import.meta.env.VITE_FIREBASE_STORAGE_BUCKET,messagingSenderId:import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID,appId:import.meta.env.VITE_FIREBASE_APP_ID};
const configured=Boolean(config.apiKey&&config.projectId&&config.apiKey!=='your_firebase_api_key');
let app:FirebaseApp|undefined;let auth:Auth|undefined;let db:Firestore|undefined;
if(configured){app=initializeApp(config);auth=getAuth(app);db=getFirestore(app)}
export const cloudEnabled=configured;
export async function connectGuest(){if(!auth)return null;return (await signInAnonymously(auth)).user.uid}
export async function saveCloud(uid:string,data:unknown){if(db)await setDoc(doc(db,'players',uid),{data,updatedAt:new Date().toISOString()},{merge:true})}
