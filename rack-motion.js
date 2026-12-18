(() => {
 const figure=document.querySelector('.capability-map'),stage=document.getElementById('rack-stage'),visual=document.getElementById('rack-visual');
 if(!figure||!stage||!visual)return;
 const reduced=matchMedia('(prefers-reduced-motion: reduce)'),fine=matchMedia('(hover: hover) and (pointer: fine)');
 let tx=0,ty=0,x=0,y=0,frame=0;
 const reset=()=>{tx=ty=0;wake()};
 function draw(){frame=0;x+=(tx-x)*.14;y+=(ty-y)*.14;
  if(reduced.matches){x=y=0}
  visual.style.setProperty('--rx',x.toFixed(3)+'deg');
  visual.style.setProperty('--ry',y.toFixed(3)+'deg');
  stage.style.setProperty('--lx',(y*.8).toFixed(2)+'px');
  stage.style.setProperty('--ly',(-x*.8).toFixed(2)+'px');
  if(!reduced.matches&&Math.abs(tx-x)+Math.abs(ty-y)>.04)frame=requestAnimationFrame(draw);
 }
 function wake(){if(!frame)frame=requestAnimationFrame(draw)}
 stage.addEventListener('pointermove',e=>{
  if(!fine.matches||reduced.matches||e.pointerType==='touch')return;
  const b=stage.getBoundingClientRect();tx=(.5-(e.clientY-b.top)/b.height)*6;ty=((e.clientX-b.left)/b.width-.5)*8;wake();
 });
 stage.addEventListener('pointerleave',reset);
 reduced.addEventListener('change',reset);
 function select(choice){
  stage.dataset.active=choice;
  stage.querySelectorAll('[data-rack-select]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.rackSelect===choice)));
 }
 stage.querySelectorAll('[data-rack-select]').forEach(b=>b.addEventListener('click',()=>figure.querySelector('[data-select="'+b.dataset.rackSelect+'"]')?.click()));
 figure.addEventListener('capabilitychange',e=>select(e.detail));
 select(figure.dataset.active);
})();
