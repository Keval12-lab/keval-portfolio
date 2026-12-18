const menu=document.querySelector('.mobile-nav');
if(menu){
 menu.querySelectorAll('a').forEach(a=>a.addEventListener('click',()=>{menu.open=false;}));
 document.addEventListener('keydown',e=>{if(e.key==='Escape'&&menu.open){menu.open=false;menu.querySelector('summary').focus();}});
 document.addEventListener('pointerdown',e=>{if(menu.open&&!menu.contains(e.target))menu.open=false;});
}
const scenarioData={
 network:{label:'Network & DNS',title:'Internal application unavailable',steps:[['Identify scope','Confirm whether one device, one subnet or multiple locations are affected.'],['Isolate connectivity','Review IP configuration, gateway reachability and DNS using ipconfig /all and nslookup.'],['Check access policy','Coordinate any required rule or access changes with the responsible team.'],['Verify and document','Re-test with the user and record the resolution.']]},
 storage:{label:'NAS & identity',title:'Shared folder access denied',steps:[['Confirm reachability','Check whether the share is reachable and whether other authorized users are affected.'],['Inspect identity','Confirm authentication, group membership and share/folder permissions.'],['Apply approved change','Use approved least-privilege access changes when required.'],['Verify and document','Check access to the intended files with the user; update the support record.']]},
 endpoint:{label:'Endpoint support',title:'Printer not responding',steps:[['Identify scope','Check whether one user or everyone is affected; confirm power and the printer status.'],['Check connectivity','Verify the USB or network connection and printer IP where applicable.'],['Review software','Inspect the print queue, driver and spooler through the organization’s approved support process.'],['Validate','Print a test page with the user and document the resolution.']]}
};
const cases=[...document.querySelectorAll('[data-case]')];
cases.forEach(b=>b.addEventListener('click',()=>{
 const cfg=scenarioData[b.dataset.case];if(!cfg)return;
 cases.forEach(x=>x.setAttribute('aria-pressed',String(x===b)));
 document.getElementById('case-category').textContent=cfg.label;
 document.getElementById('case-title').textContent=cfg.title;
 document.getElementById('case-steps').replaceChildren(...cfg.steps.map(([a,b])=>{
  const li=document.createElement('li'),strong=document.createElement('strong'),span=document.createElement('span');strong.textContent=a;span.textContent=b;li.append(strong,span);return li;
 }));
}));
const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
if(!reduced && 'IntersectionObserver' in window){
 const observer=new IntersectionObserver(entries=>entries.forEach(entry=>{
  if(entry.isIntersecting){entry.target.classList.add('entered');observer.unobserve(entry.target);}
 }),{threshold:0.12});
 document.querySelectorAll('.heading,.job,.infra-map,.case-lab,.project').forEach(el=>observer.observe(el));
}

// Consistent keyboard selection for the scenario and development controls.
for (const selector of ['[data-case]', '[data-arch]']) {
 const items = [...document.querySelectorAll(selector)];
 items.forEach((item, index) => item.addEventListener('keydown', event => {
  let nextIndex;
  if (event.key === 'Home') nextIndex = 0;
  else if (event.key === 'End') nextIndex = items.length - 1;
  else if (['ArrowRight', 'ArrowDown', 'ArrowLeft', 'ArrowUp'].includes(event.key)) {
   const direction = ['ArrowRight', 'ArrowDown'].includes(event.key) ? 1 : -1;
   nextIndex = (index + direction + items.length) % items.length;
  } else return;
  event.preventDefault();
  items[nextIndex].focus();
  items[nextIndex].click();
 }));
}
