// Authentication only: no page UI here. Emails are normalised (trimmed, lower-case) in every entry point.
import {createUserWithEmailAndPassword,signInWithEmailAndPassword,signOut,sendPasswordResetEmail,updateProfile,onAuthStateChanged} from 'firebase/auth';
import {doc,setDoc,writeBatch,serverTimestamp} from 'firebase/firestore';
import {auth,db,configError} from './firebase.js';
import {showFatal} from './fatal.js';
import {normEmail,DEFAULT_BUDGETS} from './util.js';
export async function register(name,email,pw){
  email=normEmail(email);
  const {user}=await createUserWithEmailAndPassword(auth,email,pw);
  await updateProfile(user,{displayName:name});
  await setDoc(doc(db,'users',user.uid),{profile:{name,email},settings:{currency:'INR',theme:'light'},openingBalance:0,createdAt:serverTimestamp()});
  const b=writeBatch(db);// starting budgets, editable on the Budgets page
  Object.entries(DEFAULT_BUDGETS).forEach(([c,l])=>b.set(doc(db,'users',user.uid,'budgets',c),{category:c,limit:l}));
  await b.commit();
}
export const login=(email,pw)=>signInWithEmailAndPassword(auth,normEmail(email),pw);
export const resetPassword=email=>sendPasswordResetEmail(auth,normEmail(email));
export const logout=()=>signOut(auth);
export const onUser=cb=>onAuthStateChanged(auth,cb);
// Resolves with the signed-in user; sends visitors to login.html otherwise (also after sign-out).
export const requireUser=()=>{if(configError){showFatal('Firebase is not configured',configError);return new Promise(()=>{})}
  return new Promise(res=>onAuthStateChanged(auth,u=>u?res(u):location.replace('login.html')))};
export const authMsg=e=>({'auth/invalid-credential':'Incorrect email or password.','auth/wrong-password':'Incorrect email or password.','auth/user-not-found':'Incorrect email or password.',
'auth/email-already-in-use':'An account with this email already exists. Try signing in.','auth/weak-password':'Choose a stronger password (at least 8 characters).',
'auth/invalid-email':'Enter a valid email address.','auth/missing-email':'Enter your email address.','auth/user-disabled':'This account has been disabled.',
'auth/too-many-requests':'Too many attempts. Wait a few minutes or reset your password.','auth/network-request-failed':'Network error. Check your connection and try again.',
'auth/operation-not-allowed':'Email/Password sign-in is not enabled in your Firebase project (Authentication > Sign-in method).',
'auth/configuration-not-found':'Firebase Authentication is not set up for this project yet (Authentication > Get started).',
'auth/invalid-api-key':'The Firebase API key in .env is not valid.','auth/api-key-not-valid.-please-pass-a-valid-api-key.':'The Firebase API key in .env is not valid.',
'permission-denied':'Your account was created but your profile could not be saved. Make sure firestore.rules is published, then sign in again.'}[e.code]||'Something went wrong. Please try again.');
