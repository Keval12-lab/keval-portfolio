/* Local GSAP, original vector artwork, native keyboard and touch activation. */
(() => {
  const g = window.gsap;
  if (!g) return;
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const fine = matchMedia('(hover: hover) and (pointer: fine)');
  document.querySelectorAll('[data-emblem]').forEach(stage => {
    const volume = stage.querySelector('.emblem-volume');
    const shine = stage.querySelector('.emblem-shine');
    if (!volume || !shine) return;
    let sequence = null, active = false, hover = null;
    stage.dataset.motion = 'idle';
    const setNeutral = () => {
      sequence?.kill(); sequence = null; active = false; hover = null;
      g.killTweensOf([volume, shine]);
      g.set(volume, {rotationX:0, rotationY:0, rotationZ:0, y:0, scale:1});
      g.set(shine, {opacity:0,backgroundPosition:'120% center'});
      stage.dataset.motion = 'idle';
    };
    const settle = () => {
      if (active || reduced.matches) return;
      stage.dataset.motion = hover ? 'hover' : 'idle';
      g.to(volume,{rotationX:hover?.rx ?? 0,rotationY:hover?.ry ?? 0,rotationZ:0,y:hover?-1:0,scale:hover?1.025:1,duration:.44,ease:'power3.out',overwrite:'auto'});
      if (!hover) g.to(shine,{opacity:0,duration:.24,overwrite:'auto'});
    };
    const animate = (intro = false) => {
      if (reduced.matches) { setNeutral(); return; }
      sequence?.kill();
      g.killTweensOf([volume,shine]);
      active=true; stage.dataset.motion=intro?'intro':'pulse';
      g.set(shine,{backgroundPosition:'120% center',opacity:0});
      sequence=g.timeline({onComplete:()=>{active=false;sequence=null;settle();}});
      sequence.to(volume,{rotationX:intro?7:-13,rotationY:intro?-18:23,rotationZ:intro?-2:2,y:intro?-3:-4,scale:intro?1.04:1.09,duration:.34,ease:'power3.out'},0)
        .to(shine,{opacity:.68,duration:.19,ease:'power1.out'},.08)
        .to(shine,{backgroundPosition:'-25% center',duration:.77,ease:'power2.inOut'},.1)
        .to(volume,{rotationX:-4,rotationY:-9,rotationZ:0,y:-1,scale:1.015,duration:.42,ease:'power2.inOut'},.34)
        .to(volume,{rotationX:0,rotationY:0,rotationZ:0,y:0,scale:1,duration:.40,ease:'power3.out'},.76)
        .to(shine,{opacity:0,duration:.35,ease:'power2.out'},.74);
    };
    stage.addEventListener('pointermove',e=>{
      if(!fine.matches || reduced.matches || e.pointerType!=='mouse') return;
      const b=stage.getBoundingClientRect();
      hover={rx:(.5-(e.clientY-b.top)/b.height)*24,ry:((e.clientX-b.left)/b.width-.5)*34};
      if(!active) settle();
    },{passive:true});
    stage.addEventListener('pointerleave',()=>{hover=null;settle();},{passive:true});
    stage.addEventListener('pointercancel',()=>{hover=null;settle();},{passive:true});
    // Native click fires for actual taps and Enter/Space, not a scrolling gesture.
    stage.addEventListener('click',()=>animate(false));
    reduced.addEventListener?.('change',setNeutral);
    fine.addEventListener?.('change',setNeutral);
    if (!reduced.matches && 'IntersectionObserver' in window) {
      const observer=new IntersectionObserver(entries=>{
        if(entries.some(e=>e.isIntersecting)){
          observer.disconnect();
          if(!active) animate(true);
        }
      },{threshold:.75});
      observer.observe(stage);
    }
  });
})();
