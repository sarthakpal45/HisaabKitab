
import * as DB from './db.js';
import {requireUser,logout} from './auth.js';
import {auth} from './firebase.js';
(()=>{
const $=id=>document.getElementById(id);
const P={grid:'<rect x="3" y="3" width="7" height="9" rx="1"/><rect x="14" y="3" width="7" height="5" rx="1"/><rect x="14" y="12" width="7" height="9" rx="1"/><rect x="3" y="16" width="7" height="5" rx="1"/>',
swap:'<path d="M7 7h13M16 3l4 4-4 4M17 17H4M8 13l-4 4 4 4"/>',chart:'<path d="M4 20V10M10 20V4M16 20v-7M22 20H2"/>',
target:'<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="4"/>',
sliders:'<path d="M4 6h9M17 6h3M4 12h3M11 12h9M4 18h11M19 18h1"/><circle cx="15" cy="6" r="2"/><circle cx="9" cy="12" r="2"/><circle cx="17" cy="18" r="2"/>',
search:'<circle cx="11" cy="11" r="7"/><path d="m20 20-4-4"/>',bell:'<path d="M6 16v-5a6 6 0 0 1 12 0v5l2 2H4zM10 21h4"/>',
plus:'<path d="M12 5v14M5 12h14"/>',edit:'<path d="M4 20h4L19 9l-4-4L4 16z"/>',trash:'<path d="M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13"/>',
menu:'<path d="M4 7h16M4 12h16M4 17h16"/>',x:'<path d="M6 6l12 12M18 6L6 18"/>',
food:'<path d="M6 3v7a2 2 0 0 0 4 0V3M8 3v18M17 3c-2 1-3 4-3 7 0 2 1 3 3 3v8"/>',car:'<path d="M4 17v-5l2-5h12l2 5v5zM4 12h16M7 17v2M17 17v2"/>',
bag:'<path d="M5 8h14l-1 12H6zM9 8a3 3 0 0 1 6 0"/>',film:'<rect x="3" y="5" width="18" height="14" rx="2"/><path d="m10 9 5 3-5 3z"/>',
bolt:'<path d="M13 2 5 14h6l-1 8 8-12h-6z"/>',dots:'<circle cx="6" cy="12" r="1"/><circle cx="12" cy="12" r="1"/><circle cx="18" cy="12" r="1"/>',
cash:'<rect x="3" y="7" width="18" height="12" rx="2"/><path d="M8 7V5h8v2M3 12h18"/>',
wallet:'<path d="M3 7h16a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2zM3 7l12-3v3M16 13h3"/>',
down:'<path d="M12 5v14M6 13l6 6 6-6"/>',up:'<path d="M12 19V5M6 11l6-6 6 6"/>',save:'<path d="M12 3v18M16 7h-6a3 3 0 0 0 0 6h4a3 3 0 0 1 0 6H7"/>'};
const I=(n,c='')=>`<svg class="i ${c}" viewBox="0 0 24 24">${P[n]||''}</svg>`;
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const iso=d=>`${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`;
const CATS={'Food & Dining':'food',Transportation:'car',Shopping:'bag',Entertainment:'film','Bills & Utilities':'bolt',Other:'dots',Salary:'cash',Freelance:'cash',Investments:'cash'};
const EXP=['Food & Dining','Transportation','Shopping','Entertainment','Bills & Utilities','Other'],INC=['Salary','Freelance','Investments'];
const PAY=['UPI','Debit Card','Credit Card','Net Banking','Cash','Bank Transfer'];
const F='Food & Dining',TR='Transportation',SH='Shopping',EN='Entertainment',BU='Bills & Utilities';
const D={tx:[],budgets:{},open:0,s:{name:'',email:'',cur:'INR',theme:'light'}};
const SW=window.SW={D,CATS,EXP,INC,PAY,I,esc,iso,ch:{},cbs:[],
cc:{[F]:'#176B50',[TR]:'#4F9D80',[SH]:'#9CCDB8',[EN]:'#C8A96A',[BU]:'#7C8A99',Other:'#C9CED4'}};
const nf=()=>new Intl.NumberFormat(D.s.cur=='INR'?'en-IN':'en-US',{style:'currency',currency:D.s.cur,maximumFractionDigits:0});
SW.fmt=n=>nf().format(n);SW.sym=()=>nf().formatToParts(0).find(p=>p.type=='currency').value;
SW.k=v=>SW.sym()+(v>=1e5&&D.s.cur=='INR'?+(v/1e5).toFixed(1)+'L':v>=1000?+(v/1000).toFixed(1)+'k':v);
SW.shift=(k,o)=>{const[y,m]=k.split('-').map(Number);return iso(new Date(y,m-1+o,1)).slice(0,7)};
SW.mkey=o=>SW.shift(iso(new Date()).slice(0,7),o);
SW.mshort=k=>new Date(k+'-01T00:00:00').toLocaleDateString('en-IN',{month:'short'});
SW.mlong=k=>new Date(k+'-01T00:00:00').toLocaleDateString('en-IN',{month:'long',year:'numeric'});
SW.dt=s=>new Date(s+'T00:00:00').toLocaleDateString('en-IN',{day:'numeric',month:'short',year:'numeric'});
const S=(k,ty,c)=>D.tx.reduce((a,t)=>a+(t.type==ty&&t.date.startsWith(k)&&(!c||t.category==c)?t.amount:0),0);
SW.inc=k=>S(k,'income');SW.exp=(k,c)=>S(k,'expense',c);SW.spent=c=>S(SW.mkey(0),'expense',c);
SW.bal=k=>D.open+D.tx.reduce((a,t)=>a+(t.date.slice(0,7)<=k?(t.type=='income'?t.amount:-t.amount):0),0);
SW.sorted=()=>[...D.tx].sort((a,b)=>b.date.localeCompare(a.date)||b.id.localeCompare(a.id));
SW.delta=(c,p,inv)=>{if(!p)return'<span class=d>No data for last month</span>';const x=(c-p)/Math.abs(p)*100,g=inv?x<=0:x>=0;return`<span class=d><b class="${g?'up':'dn'}">${x>=0?'+':'−'}${Math.abs(x).toFixed(1)}%</b> vs last month</span>`};
SW.stat=(l,v,s,ic)=>`<div class="card"><div class=sh><span class=l>${l}</span><span class=si>${I(ic)}</span></div><div class=v>${v}</div>${s}</div>`;
SW.alerts=()=>EXP.filter(c=>D.budgets[c]).map(c=>{const s=SW.spent(c),l=D.budgets[c];return s>=l?{o:1,t:`${c} is over budget by ${SW.fmt(s-l)}`}:s>=l*.85?{t:`${c} has used ${Math.round(s/l*100)}% of its budget`}:null}).filter(Boolean);
SW.row=(t,act)=>{const i=t.type=='income';return`<tr><td><div class=n><span class=ci>${I(CATS[t.category]||'dots')}<b class="st ${t.status=='Pending'?'p':''}" title="${t.status}"></b></span><div><div>${esc(t.title)}</div><div class=sub>${t.category}, ${SW.dt(t.date)}</div></div></div></td><td class=hm>${t.category}</td><td class=hm>${SW.dt(t.date)}</td><td class=hm>${t.method}</td><td class=hm><span class="badge ${t.type}">${i?'Income':'Expense'}</span></td><td class="amt ${i?'inc':'exp'}">${i?'+':'−'}${SW.fmt(t.amount)}</td>${act?`<td class=ac><button class="ib sm" data-edit="${t.id}" title=Edit aria-label=Edit>${I('edit')}</button><button class="ib sm" data-del="${t.id}" title=Delete aria-label=Delete>${I('trash')}</button></td>`:''}</tr>`};
SW.bud=(c,x='')=>{const s=SW.spent(c),l=D.budgets[c]||0,p=l?s/l:0,k=p>=1?'o':p>=.85?'w':'';return`<div class=bi><div class=bh><span class=n><span class=ci>${I(CATS[c])}</span>${c}</span><span class=r><span class=mutd><b style="color:var(--tx)">${SW.fmt(s)}</b> of ${SW.fmt(l)}</span>${x}</span></div><div class=bar><i class="${k}" style="width:${Math.min(p*100,100)}%"></i></div><div class=bf><span>${p>=1?`<b class=exp>Over by ${SW.fmt(s-l)}</b>`:`${SW.fmt(l-s)} left`}</span><span>${Math.round(p*100)}% used</span></div></div>`};
SW.css=v=>getComputedStyle(document.documentElement).getPropertyValue(v).trim();
SW.chart=(id,cfg)=>{const c=$(id);if(!c||typeof Chart=='undefined')return;if(SW.ch[id])SW.ch[id].destroy();Chart.defaults.color=SW.css('--mut');Chart.defaults.borderColor=SW.css('--bd');Chart.defaults.font.family='Inter,-apple-system,"Segoe UI",Roboto,sans-serif';SW.ch[id]=new Chart(c,cfg)};
SW.bo=()=>({maintainAspectRatio:false,scales:{x:{grid:{display:false}},y:{beginAtZero:true,border:{display:false},ticks:{callback:v=>SW.k(v)}}},plugins:{legend:{position:'bottom',labels:{usePointStyle:true,boxWidth:8,padding:16}},tooltip:{callbacks:{label:c=>` ${c.dataset.label}: ${SW.fmt(c.parsed.y)}`}}}});
SW.toast=m=>{const t=document.createElement('div');t.className='toast';t.textContent=m;document.body.appendChild(t);setTimeout(()=>t.remove(),2200)};
SW.on=f=>SW.cbs.push(f);
SW.modal=(title,body,save,label='Save',cls='')=>{const o=document.createElement('div');o.className='overlay';
o.innerHTML=`<form class=modal novalidate role=dialog aria-label="${esc(title)}"><div class=mh><h3>${esc(title)}</h3><button type=button class="ib sm x" aria-label=Close>${I('x')}</button></div><div class=mb>${body}</div><div class=mf><button type=button class="btn ghost x">Cancel</button><button class="btn ${cls}">${label}</button></div></form>`;
document.body.appendChild(o);const k=e=>{if(e.key=='Escape')close()},close=()=>{o.remove();document.removeEventListener('keydown',k)};document.addEventListener('keydown',k);
o.querySelectorAll('.x').forEach(b=>b.onclick=close);o.onmousedown=e=>{if(e.target==o)close()};
const f=o.firstChild;f.onsubmit=e=>{e.preventDefault();f.querySelectorAll('.err').forEach(x=>x.textContent='');const er=save(Object.fromEntries(new FormData(f)));
if(er&&Object.keys(er).length){for(const n in er){const el=f.querySelector(`[data-e="${n}"]`);if(el)el.textContent=er[n]}}else close()};
const first=f.querySelector('input:not([type=radio]),select');if(first)first.focus();return f};
SW.txForm=id=>{const t=D.tx.find(x=>x.id==id),v=t||{type:'expense',date:iso(new Date()),method:'UPI'},ty=r=>v.type==r?'checked':'';
const f=SW.modal(t?'Edit transaction':'Add transaction',`
<label>Title<input name=title value="${esc(v.title||'')}" placeholder="e.g. Zomato order" maxlength=60><small class=err data-e=title></small></label>
<div class=r2><label>Amount (${SW.sym()})<input name=amount type=number step=any min=0 inputmode=decimal value="${v.amount||''}" placeholder="0"><small class=err data-e=amount></small></label>
<label>Date<input name=date type=date value="${v.date}"><small class=err data-e=date></small></label></div>
<div class=seg><label><input type=radio name=type value=expense ${ty('expense')}><span>Expense</span></label><label><input type=radio name=type value=income ${ty('income')}><span>Income</span></label></div>
<div class=r2><label>Category<select name=category></select><small class=err data-e=category></small></label>
<label>Payment method<select name=method>${PAY.map(p=>`<option${p==v.method?' selected':''}>${p}</option>`).join('')}</select></label></div>
<label>Description (optional)<textarea name=note rows=2 maxlength=200>${esc(v.note||'')}</textarea></label>`,d=>{
const e={},title=d.title.trim(),a=parseFloat(d.amount);
if(title.length<2)e.title='Enter a title of at least 2 characters.';
if(!(a>=0.01))e.amount='Enter an amount of 0.01 or more.';else if(a>1e9)e.amount='That amount is too large.';
if(!d.date)e.date='Pick a date.';else if(d.date>iso(new Date()))e.date="The date can't be in the future.";
if(!(d.type=='income'?INC:EXP).includes(d.category))e.category='Choose a category.';
if(Object.keys(e).length)return e;
const o={title,amount:Math.round(a*100)/100,type:d.type,category:d.category,date:d.date,method:d.method,note:d.note.trim()};
DB.saveTx(D.uid,t&&t.id,o).then(()=>SW.toast(t?'Transaction updated':'Transaction added')).catch(SW.fail)},'Save transaction');
const fill=()=>{f.elements.category.innerHTML=(f.elements.type.value=='income'?INC:EXP).map(c=>`<option${c==v.category?' selected':''}>${c}</option>`).join('')};
fill();f.querySelectorAll('[name=type]').forEach(r=>r.onchange=fill)};
SW.delTx=id=>{const t=D.tx.find(x=>x.id==id);if(t)SW.modal('Delete transaction',`<p>Delete “${esc(t.title)}” for ${SW.fmt(t.amount)}? This can't be undone.</p>`,()=>{DB.delTx(D.uid,id).then(()=>SW.toast('Transaction deleted')).catch(SW.fail)},'Delete','danger')};
const theme=()=>{const t=D.s.theme;document.documentElement.dataset.theme=t=='dark'||(t=='system'&&matchMedia('(prefers-color-scheme:dark)').matches)?'dark':'light'};
SW.theme=theme;
const pg=document.body.dataset.page,main=$('main'),sh=document.createElement('div');sh.className='shell';
sh.innerHTML=`<div class=scrim id=sc></div><aside id=sd><div class=brand><img src="/assets/icons/logo.svg" width=28 height=28 alt="">HisaabKitab</div><nav>${[['index','Overview','grid'],['transactions','Transactions','swap'],['analytics','Analytics','chart'],['budgets','Budgets','target'],['settings','Settings','sliders']].map(n=>`<a href="${n[0]}.html" class="${n[0]==pg?'on':''}">${I(n[2])}${n[1]}</a>`).join('')}</nav><a class=me href="settings.html"><span class="av avi"></span><span><b id=un></b><small id=ue></small></span></a><button class="btn ghost" id=out style="margin-top:10px">Sign out</button></aside>
<div class=content><header class=top><button class="ib menu" id=mn aria-label="Open menu">${I('menu')}</button><div><h1 id=gr></h1><p>${new Date().toLocaleDateString('en-IN',{weekday:'long',day:'numeric',month:'long',year:'numeric'})}</p></div><span class=sp></span><a class=ib href="transactions.html?focus=1" aria-label=Search title=Search>${I('search')}</a><div class=rel><button class=ib id=bell aria-label=Notifications>${I('bell')}<i class=nd id=nd hidden></i></button><div class=pop id=pop hidden></div></div><a class="av avi" href="settings.html" title=Profile></a></header></div>`;
document.body.prepend(sh);sh.querySelector('.content').appendChild(main);
const tog=()=>{$('sd').classList.toggle('open');$('sc').classList.toggle('on')};$('mn').onclick=tog;$('out').onclick=()=>logout();$('sc').onclick=tog;
$('bell').onclick=()=>{$('pop').hidden=!$('pop').hidden};document.addEventListener('click',e=>{if(!e.target.closest('.rel'))$('pop').hidden=true});
document.querySelectorAll('[data-add]').forEach(b=>b.insertAdjacentHTML('afterbegin',I('plus')));
document.addEventListener('click',e=>{if(e.target.closest('[data-add]'))SW.txForm()});
const ref=()=>{theme();const n=D.s.name||'there',h=new Date().getHours();
$('gr').textContent=`${h<12?'Good morning':h<17?'Good afternoon':'Good evening'}, ${n.trim().split(/\s+/)[0]}!`;
document.querySelectorAll('.avi').forEach(e=>e.textContent=n.trim().split(/\s+/).map(w=>w[0]).slice(0,2).join('').toUpperCase());
$('un').textContent=n;$('ue').textContent=D.s.email||'';const a=SW.alerts();$('nd').hidden=!a.length;
$('pop').innerHTML='<h4>Notifications</h4>'+(a.length?a.map(x=>`<a href="budgets.html" class="${x.o?'o':''}">${esc(x.t)}</a>`).join(''):'<p class=mutd>You\'re all caught up.</p>')};
SW.emit=()=>{SW.cbs.forEach(f=>f());ref()};
ref();
SW.fail=e=>{console.error(e);SW.toast(DB.msg(e))};
SW.banner=t=>{if($('bn'))return;main.insertAdjacentHTML('afterbegin',`<div id=bn class=card role=alert style="border-left:3px solid var(--exp);margin-bottom:16px">${esc(t)}</div>`)};
SW.ready=new Promise(r=>{requireUser().then(u=>{D.uid=u.uid;D.s.email=u.email||'';let first=1;const go=()=>{if(first){first=0;ref();document.body.classList.add('rdy');r()}};
setTimeout(()=>{if(first){go();SW.banner("Still can't reach Firebase. Check your internet connection, then reload the page.")}},10000);
DB.subscribe(u.uid,st=>{const x=st.u||{},p=x.profile||{},s=x.settings||{};
D.tx=st.tx;D.budgets=st.b;D.open=x.openingBalance||0;D.migrated=!!x.migratedAt;
Object.assign(D.s,{name:p.name||u.displayName||'',cur:s.currency||'INR',theme:s.theme||'light'});
if(first&&!st.u)DB.ensureProfile(u).catch(console.error);if(first)go();else SW.emit()},e=>{if(!auth||!auth.currentUser)return;console.error(e);go();SW.banner(DB.msg(e))})})});
})();
