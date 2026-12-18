const figure=document.querySelector('.capability-map');
if(figure){
 const buttons=[...figure.querySelectorAll('[data-select]')];
 const info={
  network:{stat:'10+',label:'Networking devices',name:'Network infrastructure',desc:'Configured and supported routers, managed switches and firewalls.',href:'#experience',link:'View professional experience'},
  server:{stat:'3',label:'Server brands',name:'Server & systems support',desc:'Lenovo, Dell and HP installs; Windows Server, Active Directory, VMware and Hyper-V.',href:'#hardware',link:'Explore hardware experience'},
  storage:{stat:'8+',label:'NAS systems configured',name:'Storage & backup',desc:'QNAP and Synology, RAID, storage pools, permissions, backups and restoration.',href:'#experience',link:'View storage experience'},
  development:{stat:'Web',label:'Application projects',name:'Web application development',desc:'React, TypeScript, HTML/CSS, Python, Flask, Supabase and Node.js familiarity.',href:'development.html',link:'Open development portfolio'}
 };
 const stat=document.getElementById('capability-stat'),label=document.getElementById('capability-stat-label'),name=document.getElementById('capability-name'),desc=document.getElementById('capability-desc'),link=document.getElementById('capability-link');
 function select(choice){
  const data=info[choice];if(!data)return;
  figure.dataset.active=choice;
  buttons.forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.select===choice)));
  stat.textContent=data.stat;label.textContent=data.label;name.textContent=data.name;desc.textContent=data.desc;link.textContent=data.link;link.href=data.href;
  figure.dispatchEvent(new CustomEvent("capabilitychange",{detail:choice}));
 }
 buttons.forEach((b,i)=>{
  b.addEventListener('click',()=>select(b.dataset.select));
  b.addEventListener('keydown',e=>{
   const delta={ArrowRight:1,ArrowLeft:-1,ArrowDown:2,ArrowUp:-2}[e.key];
   if(delta!==undefined){e.preventDefault();const next=buttons[(i+delta+buttons.length)%buttons.length];next.focus();select(next.dataset.select);}
  });
 });
}
