import * as DB from './db.js';
(async()=>{await SW.ready;const $=id=>document.getElementById(id),{fmt,D}=SW;
function render(){const tl=SW.EXP.reduce((a,c)=>a+(D.budgets[c]||0),0),sp=SW.EXP.reduce((a,c)=>a+SW.spent(c),0),p=tl?sp/tl:0,over=SW.EXP.filter(c=>D.budgets[c]&&SW.spent(c)>=D.budgets[c]);
$('mo').textContent=`Limits for ${SW.mlong(SW.mkey(0))}`;
$('sm').innerHTML=`<div class=bh><h3>All categories</h3><span class=mutd>${over.length?`<b class=exp>${over.length} over budget</b>`:'Nothing over budget'}</span></div><div class=bar><i class="${p>=1?'o':p>=.85?'w':''}" style="width:${Math.min(p*100,100)}%"></i></div><div class=bf><span>${fmt(sp)} spent of ${fmt(tl)}</span><span>${tl>=sp?fmt(tl-sp)+' left':'Over by '+fmt(sp-tl)}</span></div>`;
$('bl').innerHTML=SW.EXP.map(c=>{const s=SW.spent(c),l=D.budgets[c]||0,tag=l&&s>=l?'<span class="badge o">Exceeded</span>':l&&s>=l*.85?'<span class="badge w">Near limit</span>':'';
return`<div class="card bc">${SW.bud(c,`${tag}<button class="ib sm" data-c="${c}" title="Edit budget" aria-label="Edit ${c} budget">${SW.I('edit')}</button>`)}</div>`}).join('')}
$('bl').onclick=e=>{const b=e.target.closest('button');if(!b)return;const c=b.dataset.c;
SW.modal(`Edit budget: ${c}`,`<label>Monthly limit (${SW.sym()})<input name=limit type=number min=1 step=any inputmode=decimal value="${D.budgets[c]||''}"><small class=err data-e=limit></small></label><p class=mutd>Spent so far this month: ${fmt(SW.spent(c))}</p>`,d=>{const v=parseFloat(d.limit);if(!(v>0))return{limit:'Enter a limit greater than 0.'};DB.setBudget(D.uid,c,Math.round(v)).then(()=>SW.toast('Budget updated')).catch(SW.fail)},'Save budget')};
SW.on(render);render()})();
