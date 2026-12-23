import * as DB from './db.js';
import {DEMO_OPEN} from './util.js';
(async()=>{await SW.ready;const $=id=>document.getElementById(id),D=SW.D,pf=$('pf'),pr=$('pr'),pe=pf.elements,qe=pr.elements,LEGACY='spendwise.v1';
pe.name.value=D.s.name;pe.email.value=D.s.email;pe.email.readOnly=true;qe.cur.value=D.s.cur;qe.theme.value=D.s.theme;qe.open.value=D.open||'';
pf.onsubmit=e=>{e.preventDefault();const n=pe.name.value.trim(),bad=n.length<2||n.length>50;$('e-name').textContent=bad?'Enter a name of 2 to 50 characters.':'';$('e-email').textContent='';if(bad)return;
DB.saveUser(D.uid,{profile:{name:n}}).then(()=>SW.toast('Profile saved')).catch(SW.fail)};
pr.onsubmit=e=>{e.preventDefault();const o=parseFloat(qe.open.value||0);if(!(o>=0&&o<=1e12))return SW.toast('Enter a valid opening balance.');
DB.saveUser(D.uid,{settings:{currency:qe.cur.value,theme:qe.theme.value},openingBalance:o}).then(()=>SW.toast('Preferences saved')).catch(SW.fail)};
const ts=v=>v&&v.toDate?v.toDate().toISOString():v||null;// Firestore Timestamps become ISO strings in the export
$('exp').onclick=()=>{const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([JSON.stringify({profile:D.s,openingBalance:D.open,budgets:D.budgets,transactions:D.tx.map(t=>({...t,createdAt:ts(t.createdAt),updatedAt:ts(t.updatedAt)}))},null,2)],{type:'application/json'}));a.download='spendwise-data.json';a.click()};
let L=null;try{L=JSON.parse(localStorage.getItem(LEGACY))}catch(e){}
const gone=()=>{try{localStorage.removeItem(LEGACY)}catch(e){}$('imr').hidden=true};
$('imr').hidden=!L;$('im').hidden=!L||D.migrated||!DB.userTx(L).length;
$('im').onclick=()=>{const n=DB.userTx(L).length;
const ob=+L.open,obt=ob===DEMO_OPEN?`not imported (${SW.fmt(DEMO_OPEN)} was the sample starting balance; set your real one under Preferences)`:SW.fmt(ob||0);
SW.modal('Import data from this browser',`<p>This adds ${n} of your own transactions plus the budgets, currency and theme saved in this browser. Sample records are skipped, your current budgets are replaced, and the old browser copy is removed afterwards.</p><p class=mutd>Opening balance: ${obt}.</p>`,
()=>{DB.migrate(D.uid,L).then(r=>{gone();SW.toast(`Imported ${r.n} transactions${r.skip?`, ${r.skip} skipped as invalid`:''}`)}).catch(e=>{console.error(e);SW.toast('Import failed. '+DB.msg(e))})},'Import')};
$('dc').onclick=()=>SW.modal('Remove data from this browser','<p>This deletes the old SpendWise data stored in this browser without importing it. This can\'t be undone.</p>',()=>{gone();SW.toast('Browser data removed')},'Remove','danger');
$('cl').onclick=()=>SW.modal('Delete all transactions','<p>This permanently deletes every transaction in your account. This can\'t be undone.</p>',()=>{DB.wipe(D.uid).then(()=>SW.toast('All transactions deleted')).catch(SW.fail)},'Delete everything','danger')})();
