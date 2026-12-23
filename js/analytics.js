(async()=>{await SW.ready;const $=id=>document.getElementById(id),{fmt}=SW;
function render(){
const n=+$('pr').value,ks=[...Array(n)].map((_,i)=>SW.mkey(-i)),L=SW.D.tx.filter(t=>ks.includes(t.date.slice(0,7))),ex=L.filter(t=>t.type=='expense');
const tot=ex.reduce((a,t)=>a+t.amount,0),inc=L.filter(t=>t.type=='income').reduce((a,t)=>a+t.amount,0),by={};
ex.forEach(t=>by[t.category]=(by[t.category]||0)+t.amount);const e=Object.entries(by).sort((a,b)=>b[1]-a[1]);
const now=new Date(),td=new Date(now.getFullYear(),now.getMonth(),now.getDate()),days=Math.round((td-new Date(now.getFullYear(),now.getMonth()-n+1,1))/864e5)+1;
$('st').innerHTML=SW.stat('Total spent',fmt(tot),`<span class=d>${inc?`from ${fmt(inc)} earned`:'No income recorded'}</span>`,'up')
+SW.stat('Highest spending category',e[0]?e[0][0]:'None',`<span class=d>${e[0]?`${fmt(e[0][1])}, ${Math.round(e[0][1]/tot*100)}% of spending`:'No expenses yet'}</span>`,'target')
+SW.stat('Average daily expenses',fmt(tot/days),`<span class=d>Across ${days} days</span>`,'chart')
+SW.stat('Savings rate',inc?`${((inc-tot)/inc*100).toFixed(1)}%`:'None',`<span class=d>${fmt(inc-tot)} saved</span>`,'save');
const six=[5,4,3,2,1,0].map(i=>SW.mkey(-i)),lb=six.map(SW.mshort),o=SW.bo();o.plugins.legend.display=false;
SW.chart('tr',{type:'line',data:{labels:lb,datasets:[{label:'Expenses',data:six.map(k=>SW.exp(k)),borderColor:SW.css('--pri'),backgroundColor:SW.css('--mint'),fill:true,tension:.3,pointRadius:4,pointBackgroundColor:SW.css('--pri')}]},options:o});
const o2=SW.bo();o2.indexAxis='y';o2.plugins.legend.display=false;o2.scales={x:{beginAtZero:true,border:{display:false},ticks:{callback:v=>SW.k(v)}},y:{grid:{display:false}}};o2.plugins.tooltip.callbacks.label=c=>` ${fmt(c.parsed.x)}`;
SW.chart('cat',{type:'bar',data:{labels:e.map(x=>x[0]),datasets:[{data:e.map(x=>x[1]),backgroundColor:e.map(x=>SW.cc[x[0]]),borderRadius:4}]},options:o2});
SW.chart('cmp',{type:'bar',data:{labels:lb,datasets:[{label:'Income',data:six.map(k=>SW.inc(k)),backgroundColor:SW.css('--inc'),borderRadius:4},{label:'Expenses',data:six.map(k=>SW.exp(k)),backgroundColor:SW.css('--exp'),borderRadius:4}]},options:SW.bo()});
$('mt').innerHTML=[...six].reverse().map(k=>{const i=SW.inc(k),x=SW.exp(k),r=i?(i-x)/i*100:null;return`<tr><td>${SW.mlong(k)}</td><td class=amt>${fmt(i)}</td><td class=amt>${fmt(x)}</td><td class="amt ${r<0?'exp':'inc'}">${r==null?'None':r.toFixed(1)+'%'}</td></tr>`}).join('')}
$('pr').onchange=render;SW.on(render);render()})();
