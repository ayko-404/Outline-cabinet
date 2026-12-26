;(() => {

  const lb = document.createElement('div'); lb.className = 'cs-lb'; lb.setAttribute('role', 'dialog'); lb.setAttribute('aria-modal', 'true'); lb.setAttribute('aria-hidden', 'true');
  lb.innerHTML = '<div class="cs-lb__in"><div class="cs-lb__ph"></div><p class="cs-lb__cap"></p><button class="cs-lb__x" type="button" aria-label="Закрыть"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6 6 18"/></svg></button></div>';
  document.body.append(lb);
  const lbPh = lb.querySelector('.cs-lb__ph'), lbCap = lb.querySelector('.cs-lb__cap'), lbX = lb.querySelector('.cs-lb__x'); let lbFrom = null, lbSrc = null, lbAnim = [];

  const fromSrc = (src, dst) => { const a = src.getBoundingClientRect(), b = dst.getBoundingClientRect();
    return `translate(${a.left + a.width / 2 - b.left - b.width / 2}px, ${a.top + a.height / 2 - b.top - b.height / 2}px) scale(${a.width / b.width})`; };
  const onScreen = el => { const r = el.getBoundingClientRect(); return r.bottom > 0 && r.top < innerHeight && r.width > 0; };
  const lbOpen = shot => {
    const c = {name:shot.dataset.title}
    smooth?.stop()
    lb.setAttribute('aria-label',c.name)
    lbSrc = shot.querySelector('.csv__dev');
    const dev = lbSrc ? lbSrc.cloneNode(true) : null;
    if (dev) { const view = dev.querySelector('.mph__view'), imgs = [...view.querySelectorAll('img')], im = imgs.pop();
      imgs.forEach(x => x.remove()); im.loading = 'eager'; im.alt = `Карточка ${c.name} в Яндекс Картах`;
      const g = document.createElement('span'); g.className = 'cs-lb__glare'; dev.querySelector('.mph__scr').append(g); }
    lbPh.replaceChildren(...(dev ? [dev] : []));
    lbCap.innerHTML = `${c.name}<small>Карточка в Яндекс Картах</small>`;
    lbFrom = shot; lb.classList.remove('is-closing'); lb.classList.add('is-open'); lb.setAttribute('aria-hidden', 'false'); lbX.focus({ preventScroll: true });
    for(const n of all('body > :is(main,header,footer,aside,nav)')) n.inert = true
    if (!dev || reduced.matches) return;
    lbAnim.forEach(a => a.cancel());
    const fly = onScreen(lbSrc);
    if (matchMedia('(max-width: 760px)').matches) {
      lbAnim = [lbPh.animate(fly ? [{ transform: fromSrc(lbSrc, lbPh) }, { transform: 'none' }] : [{ transform: 'translateY(24px) scale(.96)', opacity: 0 }, { transform: 'none', opacity: 1 }], { duration: 440, easing: 'cubic-bezier(0.22, 1, 0.36, 1)' })];
      if (fly) lbSrc.style.visibility = 'hidden';
      lbAnim[0].finished.then(() => { if (lbSrc) lbSrc.style.visibility = ''; }, () => {});
      return; }
    lbAnim = [

      lbPh.animate(fly ? [{ transform: fromSrc(lbSrc, lbPh) }, { transform: 'none' }] : [{ transform: 'translateY(40px) scale(.9)', opacity: 0 }, { transform: 'none', opacity: 1 }], { duration: 560, easing: 'cubic-bezier(0.22, 1, 0.36, 1)' }),

      dev.animate([{ transform: 'rotateY(0) rotateX(0)' }, { transform: 'rotateY(-7deg) rotateX(3deg)', offset: .4 }, { transform: 'rotateY(0) rotateX(0)' }], { duration: 560, easing: 'cubic-bezier(0.45, 0, 0.55, 1)' }),

      dev.querySelector('.cs-lb__glare').animate([{ transform: 'translateX(-55%)', opacity: 0 }, { opacity: 1, offset: .2 }, { opacity: 1, offset: .75 }, { transform: 'translateX(55%)', opacity: 0 }], { duration: 700, delay: 400, easing: 'cubic-bezier(0.77, 0, 0.175, 1)', fill: 'both' }),
    ];
    if (fly) lbSrc.style.visibility = 'hidden';
    lbAnim[0].finished.then(() => { if (lbSrc) lbSrc.style.visibility = ''; }, () => {});
  };
  for (const shot of all('.phone')) shot.onclick = () => lbOpen(shot)
  lb.addEventListener('keydown', e => { if (e.key === 'Tab') e.preventDefault() })
  const lbDone = () => { lb.classList.remove('is-open', 'is-closing'); lb.setAttribute('aria-hidden', 'true'); if (lbSrc) lbSrc.style.visibility = ''; lbPh.getAnimations().forEach(a => a.cancel());
    smooth?.start()
    for(const n of all('body > :is(main,header,footer,aside,nav)')) n.inert = false
    lbFrom && lbFrom.focus && lbFrom.focus({ preventScroll: true }); };
  const lbClose = () => { if (!lb.classList.contains('is-open') || lb.classList.contains('is-closing')) return;
    lb.classList.add('is-closing'); lb.classList.remove('is-open'); lbAnim.forEach(a => a.cancel());
    const dev = lbPh.firstElementChild;
    if (!dev || reduced.matches || !lbSrc || !onScreen(lbSrc)) { if (dev && !reduced.matches) lbPh.animate([{ opacity: 1 }, { opacity: 0, transform: 'scale(.94)' }], { duration: 220, easing: 'cubic-bezier(0.23, 1, 0.32, 1)', fill: 'forwards' });
      setTimeout(lbDone, reduced.matches ? 0 : 300); return; }

    const back = lbPh.animate([{ transform: 'none' }, { transform: fromSrc(lbSrc, lbPh) }], { duration: 400, easing: 'cubic-bezier(0.65, 0, 0.35, 1)', fill: 'forwards' });
    lbAnim = [back];
    back.finished.then(lbDone, () => {});
    setTimeout(() => { lbSrc.style.visibility = 'hidden'; }, 0); };
  lb.addEventListener('click', e => { if (e.target === lb || e.target.closest('.cs-lb__x')) lbClose(); });
  addEventListener('keydown', e => { if (e.key === 'Escape' && lb.classList.contains('is-open')) lbClose(); });
})();
;(() => {
  /* FAQ: один открытый вопрос, плавная высота (WAAPI). Закрытие: анимируем до высоты заголовка, потом снимаем open */
  const items = [...document.querySelectorAll('#faq .fq__it')]; if (!items.length) return;
  const EASE = 'cubic-bezier(0.22, 1, 0.36, 1)', DUR = 480;
  /* высоты дробные (getBoundingClientRect) — с целыми пикселями в конце анимации карточка «доскакивала» */
  const H = el => el.getBoundingClientRect().height, head = d => H(d.querySelector('summary'));
  const close = d => { if (!d.open || d.classList.contains('is-closing')) return;
    if (reduced.matches) { d.open = false; return; }
    d.classList.add('is-closing'); d._a && d._a.cancel();
    d._a = d.animate({ height: [H(d) + 'px', head(d) + 'px'] }, { duration: DUR, easing: EASE });
    d._a.onfinish = () => { d.open = false; d.classList.remove('is-closing'); d._a = null; };
    d._a.oncancel = () => d.classList.remove('is-closing'); };
  const open = d => { items.forEach(x => x !== d && close(x));
    if (reduced.matches) { d.open = true; return; }
    const from = H(d); d._a && d._a.cancel(); d.classList.remove('is-closing'); d.open = true;
    const to = H(d); d._a = d.animate({ height: [from + 'px', to + 'px'] }, { duration: DUR, easing: EASE });
    d._a.onfinish = () => { d._a = null; };
  };
  items.forEach(d => d.querySelector('summary').addEventListener('click', e => { e.preventDefault();
    if (d.open && !d.classList.contains('is-closing')) close(d); else open(d); }));
})();
;(() => {
  const wrap = document.getElementById('wavex'), paths = [...wrap.querySelectorAll('path')];
  // плавный шум вместо случайных скачков: соседние точки задерживаются почти одинаково — получаются волны, а не «столбы»
  const P = 10, noise = (i, L) => (Math.sin(i * .9 + L * 1.7) + Math.sin(i * .37 + L * 2.9 + 1)) / 4 + .5;
  const delays = paths.map((_, L) => Array.from({ length: P }, (_, i) => L * .13 + noise(i, L) * .1));

  const BASE = 0, smooth = t => t * t * (3 - 2 * t);
  const draw = prog => paths.forEach((p, L) => {
    const ys = delays[L].map(d => { const e = smooth(Math.min(1, Math.max(0, (prog - d) / .5))); return L === paths.length - 1 ? 100 - (BASE + (100 - BASE) * e) : 100 * (1 - e); });
    const step = 100 / (P - 1); let d = `M0 ${ys[0].toFixed(3)} C`;
    for (let i = 1; i < P; i++) { const x0 = (i - 1) * step, x1 = i * step, h = step / 2; d += ` ${(x0 + h).toFixed(3)} ${ys[i - 1].toFixed(3)} ${(x0 + h).toFixed(3)} ${ys[i].toFixed(3)} ${x1.toFixed(3)} ${ys[i].toFixed(3)}`; }
    p.setAttribute('d', d + ' L100 100 L0 100 Z');
  });

  // прогресс по прокрутке + мягкое догоняние (без рывков между кадрами колеса)
  let cur = 0, tgt = 0, raf = 0;
  const target = () => { const r = wrap.getBoundingClientRect();   const st = .98;    return Math.min(1, Math.max(0, (innerHeight * st - r.top) / (innerHeight * (st - .1)))); };
  const nwSec = document.getElementById('night');
  const ready = v => nwSec && nwSec.classList.toggle('is-ready', v >= .97);
  const tick = () => { cur += (tgt - cur) * .16; if (Math.abs(tgt - cur) < .001) cur = tgt; draw(cur); ready(cur); raf = cur === tgt ? 0 : requestAnimationFrame(tick); };
  const onScroll = () => { tgt = reduced.matches ? 1 : target(); if(tgt===cur)return; if (reduced.matches) { ready(1); return draw(1); } if (!raf) raf = requestAnimationFrame(tick); };
  addEventListener('scroll', onScroll, { passive: true }); addEventListener('resize', onScroll); reduced.addEventListener('change',onScroll); cur = tgt = reduced.matches ? 1 : target(); draw(cur); ready(cur);
})();
;(() => {


  const wrap = document.getElementById('wavel'), paths = [...wrap.querySelectorAll('path')], sec6 = document.getElementById('day');
  const P = 10, noise = (i, L) => (Math.sin(i * .9 + L * 1.3 + 2) + Math.sin(i * .37 + L * 2.1)) / 4 + .5;
  const delays = paths.map((_, L) => Array.from({ length: P }, (_, i) => L * .13 + noise(i, L) * .1));
  const smooth = t => t * t * (3 - 2 * t);
  const draw = prog => paths.forEach((p, L) => {
    const ys = delays[L].map(d => 100 * (1 - smooth(Math.min(1, Math.max(0, (prog - d) / .5)))));
    const step = 100 / (P - 1); let d = `M0 ${ys[0].toFixed(3)} C`;
    for (let i = 1; i < P; i++) { const x0 = (i - 1) * step, x1 = i * step, h = step / 2; d += ` ${(x0 + h).toFixed(3)} ${ys[i - 1].toFixed(3)} ${(x0 + h).toFixed(3)} ${ys[i].toFixed(3)} ${x1.toFixed(3)} ${ys[i].toFixed(3)}`; }
    p.setAttribute('d', d + ' L100 100 L0 100 Z');
  });
  // нижний край перехода (светлый блок) выходит на экран, когда светлый слой уже поднялся снизу
  const target = () => { const r = wrap.getBoundingClientRect();  return Math.min(1, Math.max(0, (innerHeight * .98 - r.top) / (innerHeight * 1.06))); };
  const ready = v => { sec6.classList.toggle('is-ready', v >= .8); wrap.dataset.done = v >= .8 ? '1' : ''; };
  let cur = 0, tgt = 0, raf = 0;
  const tick = () => { cur += (tgt - cur) * .16; if (Math.abs(tgt - cur) < .001) cur = tgt; draw(cur); ready(cur); raf = cur === tgt ? 0 : requestAnimationFrame(tick); };
  const onScroll = () => { tgt = reduced.matches ? 1 : target(); if(tgt===cur)return; if (reduced.matches) { draw(1); ready(1); return; } if (!raf) raf = requestAnimationFrame(tick); };
  addEventListener('scroll', onScroll, { passive: true }); addEventListener('resize', onScroll); reduced.addEventListener('change',onScroll); cur = tgt = reduced.matches ? 1 : target(); draw(cur); ready(cur);
})();
;(() => {
  const darks = [...document.querySelectorAll('.nw, #wavex, #wavel')], B = document.body;
  const check = () => { const y = 32; let dark = false;
    for (const el of darks) { const r = el.getBoundingClientRect(); if (el.id === 'wavex') { if (r.top < innerHeight * .1 && r.bottom > y) dark = true; } else if (el.id === 'wavel') { if (r.top <= y && r.bottom > y && el.dataset.done !== '1') dark = true; }
      else if (r.top <= y && r.bottom > y) dark = true; }
    B.classList.toggle('hdr-dark', dark); };
  addEventListener('scroll', check, { passive: true }); addEventListener('resize', check); check();
})();

;(() => {
  const logo = $('.signature-logo')
  const letters = all('.signature-logo path')
  const track = (event) => {
    if(reduced.matches || event.pointerType === 'touch') return
    const box=logo.getBoundingClientRect()
    const x=(event.clientX-box.left)/box.width
    logo.style.setProperty('--beam', (100*x)+'%')
    letters.forEach((letter,i)=>{
      const strength=Math.max(0,1-Math.abs(x-[.12,.25,.32,.47,.61,.77,.93][i])/.26)
      letter.style.translate='0 '+(-strength*(i===1?35:18))+'%'
    })
  }
  logo.onpointermove=track
  logo.onpointerleave=()=>{ for(const letter of letters) letter.style.translate='' }
  new IntersectionObserver(([entry])=>logo.classList.toggle('visible',entry.isIntersecting)).observe(logo)
  const panel=$('#options')
  panel.hidden = params.get('variants')!=='1'
  for(const select of panel.querySelectorAll('select')){
    const {key,to}=select.dataset
    const apply=()=>{
      document.documentElement.dataset[key]=select.value
      const bar=$('.walkbar .tabs')
      bar.ariaOrientation=getComputedStyle(bar).flexDirection==='column'?'vertical':'horizontal'
    }
    if([...select.options].some(o=>o.value===params.get(key))) select.value=params.get(key)
    apply()
    select.onchange=()=>{
      const url=new URL(location.href)
      url.searchParams.set(key,select.value)
      url.hash=to==='walkthrough' ? $('.tabs [aria-selected=true]').hash : to
      history.replaceState(null,'',url)
      apply()
      scrollSection($('#'+to),true)
    }
  }
  panel.querySelector('button').onclick=()=>{
    panel.hidden=true
    const url=new URL(location.href)
    url.searchParams.delete('variants')
    history.replaceState(null,'',url)
  }
  // Раскладка меняется после загрузки шрифтов и выбора варианта.
  document.fonts.ready.then(()=>{
    if(location.hash) navigate(location.hash)
  })
})()
