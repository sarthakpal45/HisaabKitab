// Firestore data layer: users/{uid}, users/{uid}/transactions/{id}, users/{uid}/budgets/{category}. No UI code here.
import {collection,doc,onSnapshot,setDoc,deleteDoc,writeBatch,getDocs,getDoc,serverTimestamp} from 'firebase/firestore';
import {db} from './firebase.js';
import {DEFAULT_BUDGETS,DEMO_OPEN,normEmail} from './util.js';
const U=uid=>doc(db,'users',uid),TX=uid=>collection(db,'users',uid,'transactions'),BU=uid=>collection(db,'users',uid,'budgets');
const EXP=['Food & Dining','Transportation','Shopping','Entertainment','Bills & Utilities','Other'],INC=['Salary','Freelance','Investments'],PAY=['UPI','Debit Card','Credit Card','Net Banking','Cash','Bank Transfer'];
export const msg=e=>({'permission-denied':'Access was denied. Make sure you are signed in and that firestore.rules has been published to your Firebase project.',unauthenticated:'Your session has expired. Please sign in again.','failed-precondition':"Cloud Firestore isn't set up for this project yet. Create the database in the Firebase console, then reload.",'not-found':"Cloud Firestore isn't set up for this project yet. Create the database in the Firebase console, then reload.",'resource-exhausted':'The free daily Firebase quota has been reached. Try again tomorrow.',unavailable:"Can't reach the server. Check your connection and try again.",'deadline-exceeded':"Can't reach the server. Check your connection and try again.",'already-migrated':'This account has already imported browser data.','not-empty':'Your account already has other transactions, so nothing was imported.'}[e&&e.code]||'Something went wrong. Please try again.');
// Live listeners; onChange fires once all three have loaded, then on every change (charts and totals re-render from it).
export function subscribe(uid,onChange,onErr){const st={u:undefined,tx:undefined,b:undefined},fire=()=>{if(st.u!==undefined&&st.tx&&st.b)onChange(st)};
  const off=[onSnapshot(U(uid),s=>{st.u=s.exists()?s.data():null;fire()},onErr),
  onSnapshot(TX(uid),s=>{st.tx=s.docs.map(d=>({id:d.id,...d.data()}));fire()},onErr),
  onSnapshot(BU(uid),s=>{st.b=Object.fromEntries(s.docs.map(d=>[d.id,d.data().limit]));fire()},onErr)];return()=>off.forEach(f=>f())}
export const saveTx=(uid,id,o)=>{const b={...o,updatedAt:serverTimestamp()};
  return id?setDoc(doc(TX(uid),id),b,{merge:true}):setDoc(doc(TX(uid)),{...b,status:'Completed',createdAt:serverTimestamp()})};
export const delTx=(uid,id)=>deleteDoc(doc(TX(uid),id));
export const setBudget=(uid,c,limit)=>setDoc(doc(BU(uid),c),{category:c,limit});
export const saveUser=(uid,part)=>setDoc(U(uid),part,{merge:true});
export async function wipe(uid){const s=await getDocs(TX(uid));for(let i=0;i<s.docs.length;i+=400){const b=writeBatch(db);s.docs.slice(i,i+400).forEach(d=>b.delete(d.ref));await b.commit()}}
/* One-time import of the old localStorage data. Sample records (ids like s0_3) and invalid rows are skipped.
   Same ids are reused, so running it twice cannot duplicate; it also refuses if the account already has data. */
const SAMPLE=/^s\d+_\d+$/;
export const userTx=L=>(L.tx||[]).filter(t=>t&&/^[\w-]{1,60}$/.test(t.id)&&!SAMPLE.test(t.id)&&['income','expense'].includes(t.type)&&(t.type=='income'?INC:EXP).includes(t.category)&&t.amount>=0.01&&t.amount<=1e9&&/^20\d\d-(0[1-9]|1[0-2])-(0[1-9]|[12]\d|3[01])$/.test(t.date)&&PAY.includes(t.method)&&typeof t.title=='string'&&t.title.trim().length>=2);
export async function migrate(uid,L){
  const u=await getDoc(U(uid));if(u.exists()&&u.data().migratedAt)throw{code:'already-migrated'};
  const all=userTx(L),skip=(L.tx||[]).filter(t=>t&&!SAMPLE.test(t.id)).length-all.length,ids=new Set(all.map(t=>t.id));
  const have=await getDocs(TX(uid));
  if(have.docs.some(d=>!ids.has(d.id)))throw{code:'not-empty'};// the account has other data: never mix it
  const done=new Set(have.docs.map(d=>d.id)),todo=all.filter(t=>!done.has(t.id));// a half-finished import resumes without duplicates
  for(let i=0;i<todo.length;i+=400){const b=writeBatch(db);todo.slice(i,i+400).forEach(t=>b.set(doc(TX(uid),t.id),{title:t.title.trim().slice(0,60),amount:Math.round(t.amount*100)/100,type:t.type,category:t.category,date:t.date,method:t.method,note:String(t.note||'').slice(0,200),status:t.status=='Pending'?'Pending':'Completed',createdAt:serverTimestamp(),updatedAt:serverTimestamp()}));await b.commit()}
  const b=writeBatch(db),s=L.s||{},st={},part={migratedAt:serverTimestamp()};
  EXP.forEach(c=>{const v=Math.round((L.budgets||{})[c]);if(v>0&&v<=1e10)b.set(doc(BU(uid),c),{category:c,limit:v})});
  if(['INR','USD','EUR'].includes(s.cur))st.currency=s.cur;if(['light','dark','system'].includes(s.theme))st.theme=s.theme;if(Object.keys(st).length)part.settings=st;
  if(+L.open>=0&&+L.open<=1e12&&+L.open!==DEMO_OPEN)part.openingBalance=+L.open;
  b.set(U(uid),part,{merge:true});await b.commit();return{n:all.length,skip}}
/* Repairs an account whose profile/budgets were never saved (for example if the rules were not published yet at sign-up).
   Reads from the server first and only creates what is missing, so it can never overwrite existing data. */
export async function ensureProfile(user){
  const uid=user.uid,s=await getDoc(U(uid));if(s.exists())return;
  const email=normEmail(user.email),name=(user.displayName||email.split('@')[0]||'User').slice(0,50),b=writeBatch(db);
  b.set(U(uid),{profile:{name,email},settings:{currency:'INR',theme:'light'},openingBalance:0,createdAt:serverTimestamp()});
  if((await getDocs(BU(uid))).empty)Object.entries(DEFAULT_BUDGETS).forEach(([c,l])=>b.set(doc(BU(uid),c),{category:c,limit:l}));
  await b.commit()}
