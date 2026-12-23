// Firebase setup. Values come from .env (see .env.example). They are public web config values, not secrets;
// access is protected by Authentication + firestore.rules. Vite inlines them at dev/build time.
import {initializeApp} from 'firebase/app';
import {getAuth} from 'firebase/auth';
import {getFirestore} from 'firebase/firestore';
const e=import.meta.env||{},keys=['VITE_FIREBASE_API_KEY','VITE_FIREBASE_AUTH_DOMAIN','VITE_FIREBASE_PROJECT_ID','VITE_FIREBASE_APP_ID'];
const missing=keys.filter(k=>!String(e[k]||'').trim()||/^your-/.test(String(e[k]).trim()));
// Non-null when setup is incomplete; pages show it instead of failing silently.
export const configError=missing.length?`Missing or placeholder values in .env: ${missing.join(', ')}. Copy .env.example to .env, fill it in from the Firebase console, then restart "npm run dev" (or rebuild before deploying).`:null;
const app=configError?null:initializeApp({apiKey:e.VITE_FIREBASE_API_KEY,authDomain:e.VITE_FIREBASE_AUTH_DOMAIN,projectId:e.VITE_FIREBASE_PROJECT_ID,appId:e.VITE_FIREBASE_APP_ID});
export const auth=app?getAuth(app):null;
export const db=app?getFirestore(app):null;
