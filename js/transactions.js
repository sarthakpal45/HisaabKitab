(async()=>{await SW.ready;const $=id=>document.getElementById(id),{fmt}=SW;let lim=25;
$('cat').innerHTML='<option value="">All categories</option>'+[...SW.EXP,...SW.INC].map(c=>`<option>${c}</option>`).join('');
$('sb').insertAdjacentHTML('afterbegin',SW.I('search'));
const flt=()=>{const s=$('s').value.trim().toLowerCase(),c=$('cat').value,ty=$('ty').value,a=$('from').value,b=$('to').value;
return SW.sorted().filter(t=>(!s||`${t.title} ${t.category} ${t.method} ${t.note||''} ${t.amount}`.toLowerCase().includes(s))&&(!c||t.category==c)&&(!ty||t.type==ty)&&(!a||t.date>=a)&&(!b||t.date<=b))};
function render(){const L=flt(),v=L.slice(0,lim),sum=ty=>L.filter(t=>t.type==ty).reduce((a,t)=>a+t.amount,0);
$('rows').innerHTML=v.map(t=>SW.row(t,1)).join('')||'<tr><td colspan=7 class=empty>No transactions match these filters.</td></tr>';
$('more').hidden=L.length<=lim;$('sum').textContent=`Showing ${v.length} of ${L.length}. Income ${fmt(sum('income'))}, expenses ${fmt(sum('expense'))}.`}
['s','cat','ty','from','to'].forEach(i=>$(i).oninput=()=>{lim=25;render()});
$('clr').onclick=()=>{['s','cat','ty','from','to'].forEach(i=>$(i).value='');lim=25;render()};
$('more').firstChild.onclick=()=>{lim+=25;render()};
$('rows').onclick=e=>{const b=e.target.closest('button');if(!b)return;b.dataset.edit?SW.txForm(b.dataset.edit):SW.delTx(b.dataset.del)};
if(location.search.includes('focus'))$('s').focus();
SW.on(render);render()})();
