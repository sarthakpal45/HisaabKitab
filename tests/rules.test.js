// Firestore security rules tests. Run with: npm test  (needs Java 11+; uses the local Firestore emulator, no cloud access)
import {initializeTestEnvironment,assertFails,assertSucceeds} from '@firebase/rules-unit-testing';
import {doc,setDoc,getDoc,getDocs,deleteDoc,collection,collectionGroup,query,serverTimestamp} from 'firebase/firestore';
import {readFileSync} from 'node:fs';
import {test,before,after,beforeEach} from 'node:test';
let env;const ok=assertSucceeds,no=assertFails;
before(async()=>{env=await initializeTestEnvironment({projectId:'demo-spendwise',firestore:{rules:readFileSync('firestore.rules','utf8')}})});
after(()=>env.cleanup());beforeEach(()=>env.clearFirestore());
const as=(u,email=u+'@example.com')=>env.authenticatedContext(u,{email}).firestore(),anon=()=>env.unauthenticatedContext().firestore();
const T=(o={})=>({title:'Chai',amount:30,type:'expense',category:'Food & Dining',date:'2026-11-20',method:'UPI',note:'',status:'Completed',createdAt:serverTimestamp(),updatedAt:serverTimestamp(),...o});
const U=(o={})=>({profile:{name:'Alice',email:'alice@example.com'},settings:{currency:'INR',theme:'light'},openingBalance:0,createdAt:serverTimestamp(),...o});
const seed=()=>env.withSecurityRulesDisabled(async c=>{const d=c.firestore(),n=new Date();
  await setDoc(doc(d,'users/alice'),{profile:{name:'Alice',email:'alice@example.com'},settings:{currency:'INR',theme:'light'},openingBalance:0,createdAt:n});
  await setDoc(doc(d,'users/alice/transactions/t1'),T({createdAt:n,updatedAt:n}));
  await setDoc(doc(d,'users/alice/budgets/Shopping'),{category:'Shopping',limit:8000})});
const txRef=(db,id='n1')=>doc(db,'users/alice/transactions/'+id);

test('data isolation: another user or a visitor cannot read, list, write or delete',async()=>{await seed();const bob=as('bob');
  for(const p of ['users/alice','users/alice/transactions/t1','users/alice/budgets/Shopping'])await no(getDoc(doc(bob,p)));
  await no(getDocs(collection(bob,'users/alice/transactions')));await no(getDocs(collection(bob,'users/alice/budgets')));
  await no(setDoc(txRef(bob),T()));await no(deleteDoc(doc(bob,'users/alice/transactions/t1')));await no(setDoc(doc(bob,'users/alice'),U()));
  await no(getDoc(doc(anon(),'users/alice')));await no(getDocs(collection(anon(),'users/alice/transactions')));await no(setDoc(txRef(anon()),T()));
  const a=as('alice');await ok(getDoc(doc(a,'users/alice')));await ok(getDocs(collection(a,'users/alice/transactions')));await ok(getDocs(collection(a,'users/alice/budgets')))});
test('collection group queries are denied',async()=>{await seed();await no(getDocs(query(collectionGroup(as('alice'),'transactions'))))});
test('unknown paths are denied even for a signed-in user',async()=>{await no(setDoc(doc(as('alice'),'other/x'),{a:1}));await no(getDoc(doc(as('alice'),'other/x')))});
test('valid transaction can be created; invalid ones are rejected',async()=>{const a=as('alice');await ok(setDoc(txRef(a),T()));
  const bad={amount0:{amount:0},negative:{amount:-5},huge:{amount:1e10},strAmount:{amount:'30'},type:{type:'transfer'},catForType:{type:'income',category:'Shopping'},
   short:{title:'x'},long:{title:'x'.repeat(61)},note:{note:'n'.repeat(201)},date:{date:'2026-13-40'},word:{date:'yesterday'},method:{method:'Bitcoin'},status:{status:'Hacked'},
   extra:{admin:true},noMethod:{method:undefined},clientCreated:{createdAt:new Date()},clientUpdated:{updatedAt:new Date()}};
  for(const [k,o] of Object.entries(bad)){const t=T(o);if(o.method===undefined&&'method' in o)delete t.method;await no(setDoc(txRef(a,'b_'+k),t))}});
test('transaction edits: allowed via merge; createdAt and stale updatedAt are not',async()=>{await seed();const a=as('alice'),r=doc(a,'users/alice/transactions/t1');
  await ok(setDoc(r,{amount:99,updatedAt:serverTimestamp()},{merge:true}));
  await no(setDoc(r,{amount:5,updatedAt:new Date()},{merge:true}));await no(setDoc(r,{createdAt:serverTimestamp(),updatedAt:serverTimestamp()},{merge:true}));
  await no(setDoc(r,{amount:-1,updatedAt:serverTimestamp()},{merge:true}));await ok(deleteDoc(r))});
test('budgets: valid limits only, document id must match the category',async()=>{const a=as('alice');
  await ok(setDoc(doc(a,'users/alice/budgets/Food & Dining'),{category:'Food & Dining',limit:12000}));
  await no(setDoc(doc(a,'users/alice/budgets/Food & Dining'),{category:'Food & Dining',limit:0}));
  await no(setDoc(doc(a,'users/alice/budgets/Food & Dining'),{category:'Shopping',limit:5}));
  await no(setDoc(doc(a,'users/alice/budgets/Crypto'),{category:'Crypto',limit:5}));
  await no(setDoc(doc(a,'users/alice/budgets/Shopping'),{category:'Shopping',limit:5,extra:1}))});
test('profile: email must match the account (case-insensitive); field values are validated',async()=>{const a=as('alice'),r=doc(a,'users/alice');
  await ok(setDoc(r,U({profile:{name:'Alice',email:'Alice@Example.COM'}})));await env.clearFirestore();
  await no(setDoc(r,U({profile:{name:'Alice',email:'eve@example.com'}})));await no(setDoc(r,U({admin:true})));
  await no(setDoc(r,U({settings:{currency:'BTC',theme:'light'}})));await no(setDoc(r,U({openingBalance:-1})));await no(setDoc(r,U({createdAt:new Date()})));
  await no(setDoc(doc(as('bob'),'users/alice'),U()))});
test('profile: createdAt is immutable, migratedAt can be set once, the document cannot be deleted',async()=>{const a=as('alice'),r=doc(a,'users/alice');
  await ok(setDoc(r,U()));await no(setDoc(r,{createdAt:serverTimestamp()},{merge:true}));
  await ok(setDoc(r,{migratedAt:serverTimestamp()},{merge:true}));await no(setDoc(r,{migratedAt:serverTimestamp()},{merge:true}));
  await ok(setDoc(r,{openingBalance:500,settings:{currency:'USD',theme:'dark'}},{merge:true}));await no(deleteDoc(r))});
