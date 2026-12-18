const data={
 mandir:{front:['React + TypeScript','Booking, calendar & invoices'],data:['IndexedDB + Supabase','Offline storage and shared records'],delivery:['PWA · Vercel','Installable browser application']},
 ledger:{front:['React + Material UI','Attendance, advances and worker balances'],data:['TypeScript + Supabase','Wage calculations and ledger persistence'],delivery:['Vite · Vercel','Web application and business website']},
 recon:{front:['React + Vis.js','Security dashboard and network graphs'],data:['Python · Flask · SQLite','Scan results and AI-assisted analysis'],delivery:['Nmap · Nuclei · Gemini','Authorized assessment workflow']}
};
const buttons=[...document.querySelectorAll('[data-arch]')];
buttons.forEach(button=>button.addEventListener('click',()=>{
 const config=data[button.dataset.arch];
 buttons.forEach(b=>b.setAttribute('aria-pressed',String(b===button)));
 for(const key of ['front','data','delivery']){
  document.getElementById('arch-'+key).textContent=config[key][0];
  document.getElementById('arch-'+key+'-desc').textContent=config[key][1];
 }
}));
