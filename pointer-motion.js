/* Network-inspired pointer accents. Native cursor remains available at all times. */
(() => {
  const animate = window.gsap;
  if (!animate || !window.PointerEvent) return;

  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)');
  const anyFine = window.matchMedia('(any-hover: hover) and (any-pointer: fine)');
  const interactive = 'a[href], button:not([disabled]), summary, input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [role="button"], [tabindex]:not([tabindex="-1"])';
  const editable = 'input, textarea, select, [contenteditable]:not([contenteditable="false"])';

  const layer = document.createElement('div');
  layer.className = 'pointer-effects';
  layer.setAttribute('aria-hidden', 'true');
  const lens = document.createElement('div');
  lens.className = 'pointer-lens';
  lens.innerHTML = '<span class="pointer-lens-ring"></span><span class="pointer-lens-tick"></span>';
  layer.append(lens);
  document.body.append(layer);

  animate.set(lens, { x: -100, y: -100, xPercent: -50, yPercent: -50, opacity: 0 });
  const xTo = animate.quickTo(lens, 'x', { duration: .23, ease: 'power3.out' });
  const yTo = animate.quickTo(lens, 'y', { duration: .23, ease: 'power3.out' });
  let visible = false, focused = false, pending = null, lastPulse = -Infinity;
  const livePulses = new Set();

  function hideLens() {
    if (!visible) return;
    visible = false;
    focused = false;
    lens.classList.remove('is-action', 'is-down');
    animate.to(lens, { opacity: 0, duration: .15, overwrite: 'auto' });
  }

  function showLens(event) {
    if (reduce.matches || !anyFine.matches || event.pointerType === 'touch' || event.pointerType === 'pen') {
      hideLens();
      return;
    }
    const target = event.target instanceof Element ? event.target : null;
    if (target?.closest(editable)) {
      hideLens();
      return;
    }
    if (!visible) {
      animate.set(lens, { x: event.clientX, y: event.clientY, scale: 1 });
      // Reset the quickTo interpolation after the pointer enters from elsewhere.
      xTo(event.clientX, event.clientX); yTo(event.clientY, event.clientY);
      animate.to(lens, { opacity: .92, duration: .16, overwrite: 'auto' });
      visible = true;
    } else {
      xTo(event.clientX); yTo(event.clientY);
    }
    const action = !!target?.closest(interactive);
    if (action !== focused) {
      focused = action;
      lens.classList.toggle('is-action', action);
      animate.to(lens, { scale: action ? 1.25 : 1, duration: .26, ease: 'power2.out', overwrite: 'auto' });
    }
  }

  function pulse(event) {
    if (reduce.matches || performance.now() - lastPulse < 85) return;
    lastPulse = performance.now();
    const touch = event.pointerType !== 'mouse';
    // A single transient pulse; decorative elements never consume pointer events.
    if (livePulses.size >= 3) {
      const oldest = livePulses.values().next().value;
      animate.killTweensOf(oldest.children); oldest.remove(); livePulses.delete(oldest);
    }
    const el = document.createElement('div');
    el.className = 'pointer-pulse';
    el.dataset.kind = touch ? 'touch' : 'mouse';
    el.style.left = event.clientX + 'px';
    el.style.top = event.clientY + 'px';
    el.innerHTML = '<span class="pointer-wave"></span><span class="pointer-wave secondary"></span><span class="pointer-spark"></span>';
    layer.append(el); livePulses.add(el);
    const wave = el.querySelector('.pointer-wave');
    const secondary = el.querySelector('.secondary');
    const spark = el.querySelector('.pointer-spark');
    const size = touch ? 2.25 : 1.6;
    const timeline = animate.timeline({ onComplete: () => {el.remove(); livePulses.delete(el);} });
    timeline.fromTo(wave, { scale: .27, opacity: .75 }, { scale: size, opacity: 0, duration: .57, ease: 'power2.out' }, 0);
    timeline.fromTo(secondary, {scale: .22, opacity: .42}, { scale: size * .72, opacity: 0, duration: .49, ease: 'power2.out' }, .065);
    timeline.fromTo(spark, {scale: .8, opacity: .86}, {scale: .15, opacity: 0, duration: .28, ease: 'power2.out'}, 0);
  }

  document.addEventListener('pointermove', event => {
    if (pending && event.pointerId === pending.id && Math.hypot(event.clientX - pending.x, event.clientY - pending.y) > 10) pending = null;
    showLens(event);
  }, {passive:true});

  document.addEventListener('pointerdown', event => {
    if (reduce.matches || !event.isPrimary || event.button !== 0) return;
    pending = {id:event.pointerId, x:event.clientX, y:event.clientY, started:performance.now()};
    if (event.pointerType === 'mouse' && visible) lens.classList.add('is-down');
    else hideLens();
  }, {passive:true});

  document.addEventListener('pointerup', event => {
    lens.classList.remove('is-down');
    if (pending && event.pointerId === pending.id && performance.now() - pending.started < 650 && Math.hypot(event.clientX - pending.x, event.clientY - pending.y) <= 10) {
      pulse(event);
    }
    pending = null;
  }, {passive:true});

  document.addEventListener('pointercancel', () => {pending = null; lens.classList.remove('is-down');}, {passive:true});
  document.documentElement.addEventListener('pointerleave', hideLens);
  window.addEventListener('blur', () => {pending=null; hideLens();});
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) {pending=null; hideLens();}
  });
  function reset() {
    pending = null; hideLens();
    if (reduce.matches) {
      livePulses.forEach(el=>{animate.killTweensOf(el.children);el.remove();});
      livePulses.clear();
      animate.set(lens,{opacity:0});
    }
  }
  reduce.addEventListener?.('change', reset);
  anyFine.addEventListener?.('change', reset);

  // Keep the information panel calm but clearly confirm a capability change.
  const figure = document.querySelector('.capability-map');
  const detail = figure?.querySelector('.capability-detail');
  figure?.addEventListener('capabilitychange', () => {
    if (!detail || reduce.matches) return;
    animate.fromTo(detail, { opacity:.75, y:3 }, {opacity:1, y:0, duration:.24, ease:'power2.out', overwrite:'auto'});
  });
})();
