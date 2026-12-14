{
const topbar=document.getElementById('top'),sheet=document.getElementById('sheet'),menuBtn=document.getElementById('menuBtn');
const still=matchMedia('(prefers-reduced-motion: reduce)').matches;

/* menu sheet on phones */
const setMenu=open=>{sheet.classList.toggle('open',open);menuBtn.setAttribute('aria-expanded',open);menuBtn.setAttribute('aria-label',open?'Close menu':'Open menu')};
menuBtn.addEventListener('click',()=>setMenu(!sheet.classList.contains('open')));
sheet.addEventListener('click',e=>{if(e.target.closest('a'))setMenu(false)});
document.addEventListener('keydown',e=>{if(e.key==='Escape')setMenu(false)});
document.addEventListener('click',e=>{if(!sheet.contains(e.target)&&!menuBtn.contains(e.target))setMenu(false)});

/* bar rises to the top and firms up once scrolled */
const onScroll=()=>topbar.classList.toggle('scrolled',scrollY>24);
addEventListener('scroll',onScroll,{passive:true});onScroll();

/* sections fade up as they come into view */
if(!still&&'IntersectionObserver' in window){
  const rise=new IntersectionObserver(es=>{for(const e of es)if(e.isIntersecting){e.target.classList.add('shown');rise.unobserve(e.target)}},{rootMargin:'0px 0px -6% 0px'});
  for(const el of document.querySelectorAll('main>section:not(.hero):not(.page-head),footer')){el.classList.add('rise');rise.observe(el)}
}
document.documentElement.classList.remove('prerise');

/* the courtyard sign: rows arrive one at a time once the sign itself is in view */
const sign=document.querySelector('.sign');
if(sign&&!still&&'IntersectionObserver' in window){
  for(const p of sign.querySelectorAll('li svg path')){const l=Math.ceil(p.getTotalLength?p.getTotalLength():60);p.style.setProperty('--len',l)}
  sign.classList.add('wait');
  const o=new IntersectionObserver(es=>{for(const e of es)if(e.isIntersecting){requestAnimationFrame(()=>sign.classList.remove('wait'));o.disconnect()}},{threshold:.5});
  o.observe(sign.querySelector('.board'));
}

/* phone bar: hidden while the hero's own buttons show, stays on the visible bottom, hides while typing */
const dock=document.querySelector('.dock'),vv=window.visualViewport;
let heroShowing=false;
const heroActs=document.querySelector('.hero .actions, .page-head .actions');
if(heroActs&&'IntersectionObserver' in window){heroShowing=true;new IntersectionObserver(es=>{heroShowing=es[0].isIntersecting;placeDock()}).observe(heroActs)}
const typing=()=>{const a=document.activeElement;return !!(a&&a.matches('input,textarea,select'))};
function placeDock(){if(!dock)return;let y=0;if(vv&&vv.scale<1.02){const gap=Math.round(innerHeight-vv.height-vv.offsetTop);if(Math.abs(gap)>2&&Math.abs(gap)<innerHeight/2)y=-gap}dock.style.setProperty('--dock-y',y+'px');dock.classList.toggle('away',typing()||heroShowing||sheet.classList.contains('open'))}
if(vv){vv.addEventListener('resize',placeDock);vv.addEventListener('scroll',placeDock)}
addEventListener('scroll',placeDock,{passive:true});addEventListener('focusin',placeDock);addEventListener('focusout',()=>setTimeout(placeDock,260));menuBtn.addEventListener('click',()=>setTimeout(placeDock,0));placeDock();

/* the guest card is a preview: it never sends anything */
const card=document.getElementById('guestCard');
if(card){card.addEventListener('submit',e=>{e.preventDefault();const s=document.getElementById('sent');s.classList.add('show');s.focus()})}
}
