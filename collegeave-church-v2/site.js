(function(){
  var reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  // compact bar settles in once the masthead has scrolled away
  var mast = document.getElementById('masthead'), bar = document.getElementById('bar');
  if (mast && bar && 'IntersectionObserver' in window) {
    new IntersectionObserver(function(e){ bar.classList.toggle('on', !e[0].isIntersecting); }).observe(mast);
  }
  // menu sheet (phones)
  var btn = document.getElementById('menuBtn'), sheet = document.getElementById('sheet');
  if (btn && sheet) {
    btn.addEventListener('click', function(){
      var open = sheet.hidden; sheet.style.top = bar.getBoundingClientRect().bottom + 'px';
      sheet.hidden = !open; btn.setAttribute('aria-expanded', open); btn.textContent = open ? 'Close' : 'Menu';
      document.body.style.overflow = open ? 'hidden' : '';
    });
    sheet.addEventListener('click', function(e){ if (e.target.tagName === 'A') { sheet.hidden = true; btn.setAttribute('aria-expanded', false); btn.textContent = 'Menu'; document.body.style.overflow = ''; } });
  }
  // phone action bar: hidden while the first screen's own actions are in view
  var dock = document.getElementById('dock'), acts = document.getElementById('heroActions');
  if (dock) {
    document.body.classList.add('has-dock');
    if (acts && 'IntersectionObserver' in window) {
      dock.classList.add('away');
      new IntersectionObserver(function(e){ dock.classList.toggle('away', e[0].isIntersecting || e[0].boundingClientRect.top > 0); }).observe(acts);
    }
    // and out of the way while someone types in a form
    var fld = function(t){ return t && /^(INPUT|SELECT|TEXTAREA)$/.test(t.tagName); };
    document.addEventListener('focusin', function(e){ if (fld(e.target)) document.body.classList.add('typing'); });
    document.addEventListener('focusout', function(e){ if (fld(e.target)) document.body.classList.remove('typing'); });
  }
  // reveal the parts inside each section as it comes into view
  var secs = document.querySelectorAll('.part, .sec, .strip');
  if (document.documentElement.classList.contains('prerise')) {
    var io = new IntersectionObserver(function(es){ es.forEach(function(e){ if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } }); }, {rootMargin:'0px 0px -12% 0px'});
    secs.forEach(function(s){ io.observe(s); });
  }
  // the board: times slot in once, after the type has loaded
  var board = document.getElementById('board');
  if (board) {
    var go = function(){ requestAnimationFrame(function(){ board.classList.add('play'); }); };
    if (reduce || !document.fonts) go(); else document.fonts.ready.then(function(){ setTimeout(go, 150); });
  }
  // the order rail: which part you're in, and how far through. A pure function of scroll position.
  var rail = document.querySelector('.rail');
  if (rail) {
    var links = rail.querySelectorAll('li'), parts = Array.prototype.map.call(rail.querySelectorAll('a'), function(a){ return document.querySelector(a.getAttribute('href')); });
    var fill = document.getElementById('railFill'), tick = false;
    var draw = function(){
      tick = false;
      var mid = innerHeight * 0.4, cur = 0;
      parts.forEach(function(p, i){ if (p.getBoundingClientRect().top <= mid) cur = i; });
      links.forEach(function(l, i){ l.classList.toggle('on', i === cur); });
      var pr = parts[cur].getBoundingClientRect(), f = Math.max(0, Math.min(1, (mid - pr.top) / pr.height)), li = links[cur];
      fill.style.setProperty('--p', (li.offsetTop + f * li.offsetHeight).toFixed(1) + 'px');
      var rr = rail.getBoundingClientRect(), dk = parts[parts.length - 1].getBoundingClientRect().top <= rr.top + rr.height / 2;
      rail.classList.toggle('dark', dk);
    };
    addEventListener('scroll', function(){ if (!tick) { tick = true; requestAnimationFrame(draw); } }, {passive:true});
    addEventListener('resize', draw); draw();
  }
  // guest card is a preview: nothing is sent
  var form = document.getElementById('guestCard');
  if (form) form.addEventListener('submit', function(e){ e.preventDefault(); var s = document.getElementById('sent'); s.classList.add('on'); s.focus(); });
})();
