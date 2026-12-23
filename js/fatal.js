// Full-page error for problems the app cannot recover from (e.g. missing Firebase config).
export function showFatal(title,detail){document.body.removeAttribute('style');document.body.innerHTML='';
const c=document.createElement('div'),h=document.createElement('h2'),p=document.createElement('p');
c.className='card';c.style.cssText='max-width:480px;margin:12vh auto;padding:24px';c.setAttribute('role','alert');
h.textContent=title;p.className='mutd';p.style.marginTop='8px';p.textContent=detail;c.append(h,p);document.body.append(c)}
