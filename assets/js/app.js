/* seory0.github.io: what the chat-app shell does. The pages are plain HTML
   with real links (_layouts/app.html); this adds the menu sheet, settings,
   the site search in the menu, and the bar at the foot of the page, which
   <body data-bar> sets to one of:
     chat    Home: a prompt answered from this site's own data
     filter  filters the page's [data-f] rows as you type
     find    finds text in the page's #read-body; Enter steps through it
     site    searches every writing's full text and the achievements
   Pages that list their sections (posts, guides) also get a scroll-following
   table of contents in the sidebar. */
(function(){
'use strict';
var $ = function(s, r){ return (r || document).querySelector(s); };
var $$ = function(s, r){ return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
var esc = function(s){ return String(s == null ? '' : s).replace(/[&<>"]/g, function(c){ return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]; }); };
var root = document.documentElement, body = document.body;
var reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
var wide = matchMedia('(min-width:1024px)');
var D = {};
try { D = JSON.parse($('#data').textContent); } catch(e){}
var A = D.achievements || [], P = D.posts || [], CV = D.cv || {};
var BAR = body.getAttribute('data-bar');
var ICON = {
  down: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 3h8.5L18 6.5V21H6z"/><path d="M12 9v7M9 13l3 3 3-3"/></svg>'
};
var PLACE = /^(\d+(st|nd|rd|th)|Finalist)$/;
function kind(a){ var r = String(a.result); if (r === 'CVE') return 'cve'; if (r === 'Press') return 'press'; if (/Award|Best Paper/.test(r)) return 'award'; if (PLACE.test(r)) return 'ctf'; return 'other'; }
function win(a){ return PLACE.test(String(a.result)) || /%|bugs|Best/.test(String(a.result)); }
function title(a){ var l = a.lang ? ' lang="' + esc(a.lang) + '"' : ''; return a.url ? '<a href="' + esc(a.url) + '" target="_blank" rel="noopener"' + l + '>' + esc(a.title) + '</a>' : (l ? '<span' + l + '>' + esc(a.title) + '</span>' : esc(a.title)); }
function terms(q){ return String(q).toLowerCase().split(/\s+/).filter(Boolean); }
function match(ts, s){ s = String(s).toLowerCase(); return ts.every(function(w){ return s.indexOf(w) > -1; }); }
function askUrl(q){ return '/?q=' + encodeURIComponent(q); }
function noneFor(q){
  return q ? '<p>Nothing here matches “' + esc(q) + '”.</p><button class="pill" type="button" data-ask="' + esc(q) + '">Ask about it instead</button>' : '<p>Nothing here.</p>';
}

/* ---- appearance: light, dark, or follow the system ---- */
var mq = matchMedia('(prefers-color-scheme: dark)');
function mode(){ try { return localStorage.getItem('theme') || 'system'; } catch(e){ return 'system'; } }
function applyMode(m){
  try { if (m === 'system') localStorage.removeItem('theme'); else localStorage.setItem('theme', m); } catch(e){}
  root.classList.toggle('theme-dark', m === 'dark' || (m === 'system' && mq.matches));
  $$('[data-mode]').forEach(function(b){ b.setAttribute('aria-checked', String(b.getAttribute('data-mode') === m)); });
}
if (mq.addEventListener) mq.addEventListener('change', function(){ if (mode() === 'system') applyMode('system'); });
$$('[data-mode]').forEach(function(b){ b.addEventListener('click', function(){ applyMode(b.getAttribute('data-mode')); }); });
applyMode(mode());
/* another tab changed it */
window.addEventListener('storage', function(e){ if (e.key === 'theme') applyMode(mode()); });

/* ---- the menu: a full-screen sheet on phones, a column on desktops ---- */
var side = $('#side'), menu = $('#menu'), sideScroll = $('.side-scroll');
function openSide(){
  side.classList.add('open'); menu.setAttribute('aria-expanded', 'true'); root.style.overflow = 'hidden';
  setTimeout(function(){ $('#side-close').focus(); keepInView(); }, 40);
}
function closeSide(){
  if (!side.classList.contains('open')) return false;
  side.classList.remove('open'); menu.setAttribute('aria-expanded', 'false'); root.style.overflow = '';
  endSearch(); if (!wide.matches) menu.focus({ preventScroll: true }); return true;
}
menu.addEventListener('click', openSide);
$('#side-close').addEventListener('click', closeSide);
side.addEventListener('click', function(e){ if (e.target.closest('a')) closeSide(); });
wide.addEventListener && wide.addEventListener('change', function(){ if (wide.matches) closeSide(); });

/* search in the menu: writings and achievements by title */
var sBox = $('#side-search'), sIn = $('#side-q'), sRes = $('#side-results'), sMain = $('#side-main');
function startSearch(){ if (!wide.matches && !side.classList.contains('open')) openSide(); sBox.hidden = false; setTimeout(function(){ sIn.focus(); }, 50); }
function endSearch(){ sBox.hidden = true; sIn.value = ''; sRes.hidden = true; sMain.hidden = false; }
$('#side-search-btn').addEventListener('click', startSearch);
$('#side-q-clear').addEventListener('click', function(){ endSearch(); $('#side-search-btn').focus(); });
sIn.addEventListener('input', function(){
  var ts = terms(sIn.value);
  if (!ts.length){ sRes.hidden = true; sMain.hidden = false; return; }
  var ps = P.filter(function(p){ return match(ts, p.title + ' ' + (p.summary || '') + ' ' + (p.tags || []).join(' ')); });
  var as = A.filter(function(a){ return match(ts, a.title + ' ' + (a.detail || '') + ' ' + a.result + ' ' + a.date); });
  var out = '';
  if (ps.length) out += '<p class="sec-h">Writings</p><ul>' + ps.map(function(p){ return '<li><a class="li" href="' + esc(p.url) + '">' + esc(p.title) + '</a></li>'; }).join('') + '</ul>';
  if (as.length) out += '<p class="sec-h">Achievements</p><ul>' + as.slice(0, 12).map(function(a){ return '<li><a class="li" href="' + (a.url ? esc(a.url) + '" target="_blank" rel="noopener' : '/achievements/') + '">' + esc(a.title) + '<small>' + esc(a.result) + '</small></a></li>'; }).join('') + '</ul>';
  if (ps.length || as.length) out += '<a class="li" href="/search/?q=' + encodeURIComponent(sIn.value.trim()) + '">Search the full text<small>all writings</small></a>';
  sRes.innerHTML = out || '<p class="none">Nothing on this site matches that.</p>';
  sRes.hidden = false; sMain.hidden = true;
});
sIn.addEventListener('keydown', function(e){
  if (e.key === 'Enter' && !e.isComposing){ var first = $('a', sRes); if (first && !sRes.hidden){ e.preventDefault(); first.click(); } }
});

/* settings: a sheet with the appearance switch and the links */
var sheet = $('#settings'), sScrim = $('#sheet-scrim'), gear = $('#settings-btn');
function openSheet(){
  sheet.hidden = false; sScrim.hidden = false; gear.setAttribute('aria-expanded', 'true');
  requestAnimationFrame(function(){ requestAnimationFrame(function(){ sheet.classList.add('up'); }); });
  setTimeout(function(){ ($('[aria-checked="true"]', sheet) || sheet).focus(); }, 60);
}
function closeSheet(){
  if (sheet.hidden) return false;
  sheet.classList.remove('up'); sScrim.hidden = true; gear.setAttribute('aria-expanded', 'false');
  setTimeout(function(){ sheet.hidden = true; }, reduce ? 0 : 260); gear.focus(); return true;
}
gear.addEventListener('click', openSheet); sScrim.addEventListener('click', closeSheet); $('#sheet-done').addEventListener('click', closeSheet);
sheet.addEventListener('keydown', function(e){
  /* keep Tab inside the open sheet */
  if (e.key !== 'Tab') return;
  var f = $$('button, a[href]', sheet), a = f[0], z = f[f.length - 1];
  if (e.shiftKey && document.activeElement === a){ e.preventDefault(); z.focus(); }
  else if (!e.shiftKey && document.activeElement === z){ e.preventDefault(); a.focus(); }
});
document.addEventListener('keydown', function(e){
  if (e.key !== 'Escape') return;
  closePlus();
  if (closeSheet()) return;
  if (!sBox.hidden && document.activeElement === sIn){ endSearch(); $('#side-search-btn').focus(); return; }
  closeSide();
});

/* ---- the dock's height, so nothing hides under it ---- */
var dock = $('#dock');
function fitDock(){ root.style.setProperty('--dock-h', dock.offsetHeight + 'px'); }
fitDock();
if (window.ResizeObserver) new ResizeObserver(fitDock).observe(dock);

/* ---- asking: on Home the answer comes in place; elsewhere a question goes
   to Home as /?q=..., which asks it on load ---- */
var plus = $('#plus'), plusmenu = $('#plusmenu');
function closePlus(){ if (!plus) return; plusmenu.hidden = true; plus.setAttribute('aria-expanded', 'false'); }
document.addEventListener('click', function(e){
  var b = e.target.closest('[data-ask]');
  if (!b || e.button > 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
  var q = b.getAttribute('data-ask');
  if (BAR === 'chat'){ e.preventDefault(); ask(q); return; }
  if (b.tagName !== 'A'){ e.preventDefault(); location.href = askUrl(q); }
});

var ask = function(){};
if (BAR === 'chat') (function(){
  var thread = $('#thread'), empty = $('#empty'), topNew = $('#top-new');
  var ctf = A.filter(function(a){ return kind(a) === 'ctf'; });
  var catHTML = $('#cat') ? $('#cat').outerHTML.replace(' id="cat"', '') : '';
  var ABOUT = 'Offensive security researcher and CTF player focused on AI Security, Windows Kernel Exploitation, and Reverse Engineering, with vulnerability discovery across AI/ML frameworks and AI agent platforms (vLLM, OpenClaw, Flowise) and LLM-based multi-agent systems for automated vulnerability research.';
  var MUTE = '<span style="color:var(--mute)">';
  var FACTS = {
    work: '<dt>Work</dt><dd><a href="https://aim-intelligence.com/" target="_blank" rel="noopener">AIM Intelligence</a><br>' + MUTE + 'Research Intern, Offensive Security Team · since Dec 2026</span><br><a href="https://aisc.ssu.ac.kr/" target="_blank" rel="noopener">AI Safety Center</a>, Soongsil University<br>' + MUTE + 'Undergraduate Research Intern, AI for Security · Jan to Dec 2026</span></dd>',
    edu: '<dt>Education</dt><dd>Soongsil University, School of Electronic Engineering · since 2022<br>KITRI WhiteHat School, 3rd cohort · 2025</dd>',
    teams: '<dt>Teams</dt><dd><a href="https://ssu-asc.com/" target="_blank" rel="noopener">ASC</a> ' + MUTE + 'executive member</span><br><a href="https://project-plasma.org/" target="_blank" rel="noopener">Fermion</a> ' + MUTE + 'CTF player</span><br><a href="https://phylab.space/" target="_blank" rel="noopener">Physical Lab</a> ' + MUTE + 'researcher</span></dd>'
  };
  function miniRows(list){
    return '<ul class="mini">' + list.map(function(a){
      return '<li><span>' + title(a) + '<small>' + esc(a.date) + (a.detail ? ' · ' + esc(a.detail) : '') + '</small></span><span class="r"' + (win(a) ? '' : ' style="color:var(--mute)"') + '>' + esc(a.result) + '</span></li>';
    }).join('') + '</ul>';
  }
  function postRows(list){
    return '<ul class="mini">' + list.map(function(p){
      return '<li><span><a href="' + esc(p.url) + '">' + esc(p.title) + '</a><small>' + esc(p.date) + (p.tags && p.tags.length ? ' · ' + esc(p.tags.join(', ')) : '') + '</small></span></li>';
    }).join('') + '</ul>';
  }
  var fileCard = '<a class="file" href="' + esc(CV.url) + '" target="_blank" rel="noopener"><span class="sg-i">' + ICON.down + '</span><span><b>cv.pdf</b><small>PDF · ' + esc(CV.date) + ' · ' + esc(CV.size) + '</small></span></a>';
  var cvDate = new Date(CV.date + 'T00:00:00').toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' });
  var INTENTS = [
    { k: /\b(cv|resume|r[eé]sum[eé])\b|이력서/i, a: function(){ return '<p>Here is the CV, updated on ' + esc(cvDate) + '.</p>' + fileCard; } },
    { k: /\bpress|news|media|interview|\btv\b|기사|뉴스|언론|보도|인터뷰|방송/i, a: function(){ var c = A.filter(function(a){ return kind(a) === 'press'; }); return '<p>My work has been in the news ' + c.length + ' times, on SBS 8 News, ZDNet Korea and Boannews:</p>' + miniRows(c) + '<a class="pill" href="/achievements/?k=press">Press on Achievements</a>'; } },
    { k: /achiev|award|result|\bctf\b|placing|rank|\bwins?\b|수상|성과|대회|등수/i, a: function(){ return '<p>The most recent results:</p>' + miniRows(A.filter(function(a){ return kind(a) !== 'press'; }).slice(0, 6)) + '<a class="pill" href="/achievements/">See all ' + A.length + '</a>'; } },
    { k: /\bcve|vuln|advisor|bug|취약점/i, a: function(){ var c = A.filter(function(a){ return kind(a) === 'cve'; }); return '<p>' + c.length + ' CVEs so far, through GitHub security advisories and huntr:</p>' + miniRows(c) + '<a class="pill" href="/achievements/">All achievements</a>'; } },
    { k: /writ|post|blog|article|write-?up|글|블로그|롸업/i, a: function(){ return '<p>The latest writing:</p>' + postRows(P.slice(0, 4)) + '<a class="pill" href="/writing/">All writings</a>'; } },
    { k: /work|job|intern|employ|일|경력|인턴|직장/i, a: function(){ return '<p>Right now I am a research intern on the offensive security team at AIM Intelligence.</p><dl class="facts">' + FACTS.work + '</dl>'; } },
    { k: /edu|school|universit|stud(y|ies) at|학교|학력|대학/i, a: function(){ return '<dl class="facts">' + FACTS.edu + '</dl>'; } },
    { k: /team|club|팀|동아리/i, a: function(){ return '<p>I play CTFs with three teams.</p><dl class="facts">' + FACTS.teams + '</dl>'; } },
    { k: /contact|mail|email|reach|연락|메일/i, a: function(){ return '<p>Mail is the best way to reach me.</p><a class="pill" href="mailto:' + esc(D.mail) + '">Write a mail</a><a class="pill" href="https://github.com/SEORY0" target="_blank" rel="noopener">GitHub</a>'; } },
    { k: /study|note|공부|노트/i, a: function(){ return '<p>Study notes live on their own site.</p><a class="pill" href="/study/">Open study</a>'; } },
    { k: /who|about|yourself|seory0|intro|소개|누구/i, a: function(){ return catHTML + '<p>' + ABOUT + '</p><dl class="facts">' + FACTS.work + FACTS.edu + FACTS.teams + '</dl><a class="pill" href="/achievements/">Achievements</a><a class="pill" href="' + esc(CV.url) + '" target="_blank" rel="noopener">cv.pdf</a>'; } }
  ];
  function answer(q){
    if (/^latest write-?up$/i.test(q) && P[0]) return '<p>The latest write-up, from ' + esc(P[0].date) + ':</p>' + postRows([P[0]]) + (P[0].summary ? '<p style="color:var(--mute)">' + esc(P[0].summary) + '</p>' : '') + '<a class="pill" href="' + esc(P[0].url) + '">Read it</a>';
    for (var i = 0; i < INTENTS.length; i++) if (INTENTS[i].k.test(q)) return INTENTS[i].a();
    var words = q.toLowerCase().split(/[^a-z0-9가-힣.+-]+/).filter(function(w){ return w.length > 1; });
    var hitA = A.filter(function(a){ var t = (a.title + ' ' + (a.detail || '') + ' ' + a.result).toLowerCase(); return words.some(function(w){ return t.indexOf(w) > -1; }); });
    var hitP = P.filter(function(p){ var t = (p.title + ' ' + (p.summary || '') + ' ' + (p.tags || []).join(' ')).toLowerCase(); return words.some(function(w){ return t.indexOf(w) > -1; }); });
    if (hitA.length || hitP.length) return '<p>From this site:</p>' + (hitA.length ? miniRows(hitA.slice(0, 6)) : '') + (hitP.length ? postRows(hitP.slice(0, 4)) : '');
    return '<p>I only know what is on this site. Try one of these:</p>' + ['Who is SEORY0?', 'Recent achievements', 'CVEs', 'Latest write-up', 'Contact'].map(function(s){ return '<button class="pill" type="button" data-ask="' + s + '">' + s + '</button>'; }).join('');
  }
  /* the answer streams in like a model's reply: a pulsing dot while it
     "thinks", then the text types out letter by letter behind the dot.
     Links, lists and rows keep their shape and appear as the text reaches
     them; the cat, the file card and the pills arrive whole. A new question
     finishes the one still typing. Screen readers get the whole answer once
     it is done (#say); with reduced motion it appears at once. */
  var say = $('#say'), typing = null, stick = true;
  var WHOLE = '.pill, .file, .cat, svg, img';
  function nearBottom(){ return innerHeight + window.scrollY >= root.scrollHeight - 80; }
  window.addEventListener('scroll', function(){ if (typing) stick = nearBottom(); }, { passive: true });
  function follow(){ if (stick) window.scrollTo(0, root.scrollHeight); }
  function stream(msg){
    var steps = [], total = 0, caret = document.createElement('span');
    caret.className = 'caret'; caret.setAttribute('aria-hidden', 'true');
    (function walk(node){
      for (var c = node.firstChild; c; c = c.nextSibling){
        if (c.nodeType === 3){ if (c.nodeValue){ steps.push({ n: c, s: c.nodeValue }); total += c.nodeValue.length; c.nodeValue = ''; } }
        else if (c.nodeType === 1){
          var whole = c.matches(WHOLE);
          steps.push({ e: c, w: whole }); c.classList.add('tw-wait');
          if (whole) total += 14; else walk(c);
        }
      }
    })(msg);
    msg.appendChild(caret);
    var cps = Math.max(90, total / 2.8), i = 0, pos = 0, typed = 0, t0 = 0, raf = 0, wait = 0, over = false;
    function reveal(st){ st.e.classList.remove('tw-wait'); if (st.w) st.e.classList.add('tw-in'); }
    function finish(){
      if (over) return; over = true;
      cancelAnimationFrame(raf); clearTimeout(wait);
      steps.forEach(function(st){ if (st.e) st.e.classList.remove('tw-wait'); else st.n.nodeValue = st.s; });
      if (caret.parentNode) caret.parentNode.removeChild(caret);
      msg.removeAttribute('aria-busy'); typing = null;
      var art = $$('[aria-hidden="true"]', msg);
      art.forEach(function(x){ x.hidden = true; });
      say.textContent = ''; say.textContent = msg.innerText;
      art.forEach(function(x){ x.hidden = false; });
      follow();
    }
    function frame(t){
      if (!t0) t0 = t;
      var want = (t - t0) / 1000 * cps;
      while (i < steps.length){
        var st = steps[i];
        if (st.e){
          if (st.w){ if (want - typed < 14) break; typed += 14; }
          reveal(st); i++; continue;
        }
        var take = Math.min(Math.floor(want - typed), st.s.length - pos);
        if (take <= 0) break;
        pos += take; typed += take;
        st.n.nodeValue = st.s.slice(0, pos);
        st.n.parentNode.insertBefore(caret, st.n.nextSibling);
        if (pos < st.s.length) break;
        i++; pos = 0;
      }
      follow();
      if (i < steps.length) raf = requestAnimationFrame(frame); else finish();
    }
    msg.setAttribute('aria-busy', 'true');
    if (reduce) finish(); else wait = setTimeout(function(){ raf = requestAnimationFrame(frame); }, 420);
    return { finish: finish };
  }
  /* on desktops, before the first question, the bar sits under the greeting
     as a fresh chat's does; the first question sends it down to the foot
     (and New chat brings it back up), gliding between the two */
  var composer = $('#composer'), heroSlot = $('#hero-bar');
  function place(change){
    var r0 = composer.getBoundingClientRect(), had = composer.contains(document.activeElement) ? document.activeElement : null;
    if (change) change();
    var up = wide.matches && thread.hidden;
    if (up === (composer.parentNode === heroSlot)) return;
    if (up) heroSlot.appendChild(composer); else dock.insertBefore(composer, dock.firstChild);
    root.classList.toggle('hero', up); fitDock();
    if (had) had.focus({ preventScroll: true });
    var r1 = composer.getBoundingClientRect();
    if (change && !reduce && r0.height && composer.animate) composer.animate(
      [{ transform: 'translateY(' + (r0.top - r1.top) + 'px)' }, { transform: 'none' }],
      { duration: 420, easing: 'cubic-bezier(.2,.8,.2,1)' });
  }
  ask = function(q){
    q = String(q || '').trim(); if (!q) return;
    closeSide();
    if (typing) typing.finish();
    place(function(){ empty.hidden = true; thread.hidden = false; topNew.hidden = false; });
    thread.insertAdjacentHTML('beforeend', '<div class="msg you">' + esc(q) + '</div>');
    var bot = document.createElement('div');
    bot.className = 'msg bot'; bot.innerHTML = answer(q);
    thread.appendChild(bot);
    stick = true; typing = stream(bot); follow();
  };
  topNew.addEventListener('click', function(){
    if (typing) typing.finish();
    place(function(){ thread.innerHTML = ''; thread.hidden = true; empty.hidden = false; topNew.hidden = true; window.scrollTo(0, 0); });
    ta.focus({ preventScroll: true });
  });
  if (wide.addEventListener) wide.addEventListener('change', function(){ place(); });

  var ta = $('#ask'), send = $('#send');
  function grow(){ ta.style.height = '40px'; ta.style.height = Math.min(ta.scrollHeight, 160) + 'px'; send.disabled = !ta.value.trim(); fitDock(); }
  ta.addEventListener('input', grow);
  ta.addEventListener('keydown', function(e){ if (e.key === 'Enter' && !e.shiftKey && !e.isComposing){ e.preventDefault(); if (ta.value.trim()) $('#composer').requestSubmit(); } });
  $('#composer').addEventListener('submit', function(e){ e.preventDefault(); var q = ta.value; ta.value = ''; grow(); ask(q); });
  plus.addEventListener('click', function(e){ e.stopPropagation(); var open = plusmenu.hidden; plusmenu.hidden = !open; plus.setAttribute('aria-expanded', String(open)); });
  document.addEventListener('click', function(e){ if (!e.target.closest('.plus-wrap')) closePlus(); });

  var q0 = new URLSearchParams(location.search).get('q');
  if (q0){ history.replaceState(null, '', location.pathname + location.hash); ask(q0); }
  else {
    place();
    if (wide.matches && matchMedia('(pointer:fine)').matches) ta.focus({ preventScroll: true });
  }
})();

/* ---- the bar outside Home: a search ---- */
var find = $('#find'), fclear = $('#find-clear'), fn = $('#find-n');
var onFind = function(){}, onEnter = function(){ find.blur(); };
if (find){
  find.addEventListener('input', function(){ fclear.hidden = !find.value; onFind(); });
  find.addEventListener('keydown', function(e){
    if (e.key === 'Enter' && !e.isComposing){ e.preventDefault(); onEnter(e.shiftKey ? -1 : 1); }
    if (e.key === 'Escape' && find.value){ e.stopPropagation(); find.value = ''; find.dispatchEvent(new Event('input')); }
  });
  fclear.addEventListener('click', function(){ find.value = ''; find.dispatchEvent(new Event('input')); find.focus(); });
  $('#composer').addEventListener('submit', function(e){ e.preventDefault(); });
}

/* filter: hide the rows that miss a word, and groups left empty */
if (BAR === 'filter') (function(){
  var items = $$('[data-f]'), groups = $$('[data-grp]'), sub = $('#list-sub'), none = $('#list-none'), chip = 'all';
  function apply(){
    var q = find.value.trim(), ts = terms(q), shown = 0;
    items.forEach(function(it){
      var ok = (chip === 'all' || it.getAttribute('data-k') === chip) && match(ts, it.getAttribute('data-f'));
      it.hidden = !ok; if (ok) shown++;
    });
    groups.forEach(function(g){ g.hidden = !$$('[data-f]', g).some(function(x){ return !x.hidden; }); });
    if (sub && sub.getAttribute('data-unit')) sub.textContent = shown === items.length ? sub.getAttribute('data-all') : shown + ' of ' + items.length + ' ' + sub.getAttribute('data-unit') + '.';
    if (none){ none.className = 'none-v'; none.innerHTML = shown ? '' : noneFor(q); none.hidden = !!shown; }
  }
  onFind = apply;
  var chips = $('#chips');
  function pick(b){
    chip = b.getAttribute('data-k');
    $$('[data-k]', chips).forEach(function(x){ x.setAttribute('aria-pressed', String(x === b)); });
    apply();
  }
  if (chips) chips.addEventListener('click', function(e){ var b = e.target.closest('[data-k]'); if (b) pick(b); });
  var sp = new URLSearchParams(location.search), q0 = sp.get('q'), k0 = (sp.get('k') || '').replace(/[^a-z]/g, '');
  var b0 = chips && k0 && chips.querySelector('[data-k="' + k0 + '"]');
  if (b0) pick(b0);
  if (q0){ find.value = q0; fclear.hidden = false; apply(); }
})();

/* site: every writing's full text (search.json, fetched once) and the achievements */
if (BAR === 'site') (function(){
  var out = $('#results'), sub = $('#list-sub'), subText = sub ? sub.textContent : '', idx = null, loading = null;
  function load(){
    if (!loading) loading = fetch(D.search).then(function(r){ if (!r.ok) throw new Error(r.status); return r.json(); })
      .then(function(d){ idx = d; }).catch(function(){ idx = []; });
    return loading;
  }
  /* the text around the first match, with every match marked */
  function snippet(text, ts){
    var low = text.toLowerCase(), at = -1;
    ts.forEach(function(t){ var i = low.indexOf(t); if (i > -1 && (at < 0 || i < at)) at = i; });
    if (at < 0) return '';
    var a = Math.max(0, at - 50), z = Math.min(text.length, at + 150);
    return (a > 0 ? '…' : '') + mark(text.slice(a, z), ts) + (z < text.length ? '…' : '');
  }
  function mark(s, ts){
    var low = s.toLowerCase(), on = [];
    ts.forEach(function(t){ for (var i = low.indexOf(t); i > -1; i = low.indexOf(t, i + 1)) for (var j = i; j < i + t.length; j++) on[j] = 1; });
    var html = '', open = false;
    for (var k = 0; k < s.length; k++){
      if (on[k] && !open){ html += '<mark>'; open = true; }
      if (!on[k] && open){ html += '</mark>'; open = false; }
      html += esc(s[k]);
    }
    return html + (open ? '</mark>' : '');
  }
  function render(){
    var q = find.value.trim(), ts = terms(q);
    if (!ts.length){ out.innerHTML = ''; if (sub) sub.textContent = subText; return; }
    var ps = (idx || []).filter(function(p){ return match(ts, p.title + ' ' + p.tags + ' ' + p.content); });
    var as = A.filter(function(a){ return match(ts, a.title + ' ' + (a.detail || '') + ' ' + a.result + ' ' + a.date); });
    var html = '';
    if (ps.length) html += '<h2 class="yr">Writings</h2><ul class="rows posts">' + ps.map(function(p){
      var s = snippet(p.content || '', ts);
      return '<li><a href="' + esc(p.url) + '"><span class="t">' + mark(p.title, ts) + '</span>' + (s ? '<span class="s clamp">' + s + '</span>' : '') + '<span class="s">' + esc(p.date) + (p.tags ? ' · ' + esc(p.tags) : '') + '</span></a></li>';
    }).join('') + '</ul>';
    if (as.length) html += '<h2 class="yr">Achievements</h2><ul class="rows">' + as.map(function(a){
      return '<li><span><span class="t">' + title(a) + '</span><span class="s">' + esc(a.date) + (a.detail ? ' · ' + esc(a.detail) : '') + '</span></span><span class="r' + (win(a) ? ' win' : '') + '">' + esc(a.result) + '</span></li>';
    }).join('') + '</ul>';
    out.innerHTML = html || '<div class="none-v">' + noneFor(q) + '</div>';
    if (sub) sub.textContent = (ps.length + as.length) + ' match' + (ps.length + as.length === 1 ? '' : 'es') + ' for “' + q + '”.';
  }
  onFind = function(){
    if (idx) return render();
    if (find.value.trim()) out.innerHTML = '<p class="status">Loading the writings…</p>';
    load().then(render);
  };
  find.addEventListener('focus', load, { once: true });
  var q0 = new URLSearchParams(location.search).get('q');
  if (q0){ find.value = q0; fclear.hidden = false; onFind(); }
  else if (matchMedia('(pointer:fine)').matches && location.pathname.indexOf('/search') === 0) find.focus({ preventScroll: true });
})();

/* ---- reading: code blocks, the sidebar's contents, find in the page ---- */
var rbody = $('#read-body'), toc = $('#side-toc'), heads = [];
if (rbody){
  $$('div.highlighter-rouge', rbody).forEach(function(box){
    var m = box.className.match(/language-([\w+#-]+)/), lang = m ? m[1] : 'code';
    if (lang === 'plaintext') lang = 'text';
    box.insertAdjacentHTML('afterbegin', '<div class="code-h"><span>' + esc(lang) + '</span><button type="button" data-copy>Copy</button></div>');
    var pre = $('pre', box); if (pre) pre.tabIndex = 0;
  });
  $$('a[href]', rbody).forEach(function(a){
    if (/^https?:/.test(a.getAttribute('href')) || a.querySelector('img')){ a.target = '_blank'; a.rel = 'noopener'; }
  });
  rbody.addEventListener('click', function(e){
    var c = e.target.closest('[data-copy]'); if (!c) return;
    var pre = $('pre', c.closest('.highlighter-rouge'));
    if (navigator.clipboard && pre) navigator.clipboard.writeText(pre.innerText).then(function(){
      c.textContent = 'Copied'; setTimeout(function(){ c.textContent = 'Copy'; }, 1400);
    });
  });
}
if (rbody && toc){
  heads = $$('h2[id], h3[id]', rbody).filter(function(h){ return h.textContent.trim() && !h.closest('pre, code, .highlight'); });
  toc.innerHTML = heads.length ? heads.map(function(h, i){
    var x = h.textContent.trim();
    return '<li><a class="li' + (h.tagName === 'H3' ? ' sub' : '') + '" href="#' + encodeURIComponent(h.id) + '" data-to="' + i + '" title="' + esc(x) + '">' + esc(x) + '</a></li>';
  }).join('') : '<li class="none">No sections.</li>';
  $('#sec-toc').hidden = false;
  var spyQ = false;
  var spy = function(){
    spyQ = false; if (!heads.length) return;
    var cur = -1;
    heads.forEach(function(h, i){ if (h.getBoundingClientRect().top <= 96) cur = i; });
    $$('[data-to]', toc).forEach(function(b){ if (+b.getAttribute('data-to') === cur) b.setAttribute('aria-current', 'location'); else b.removeAttribute('aria-current'); });
    keepInView();
  };
  window.addEventListener('scroll', function(){ if (!spyQ){ spyQ = true; requestAnimationFrame(spy); } }, { passive: true });
  spy();
}
function keepInView(){
  var b = toc && $('[aria-current]', toc); if (!b || !(wide.matches || side.classList.contains('open'))) return;
  var r = b.getBoundingClientRect(), s = sideScroll.getBoundingClientRect();
  if (r.top < s.top + 48) sideScroll.scrollTop -= s.top + 48 - r.top;
  else if (r.bottom > s.bottom - 112) sideScroll.scrollTop += r.bottom - (s.bottom - 112);
}

/* find in the page: marks every match; Enter steps through them */
if (BAR === 'find') (function(){
  var scope = rbody || $('#main'), hits = [], hitI = -1;
  function unmark(){
    $$('mark.hit', scope).forEach(function(m){ m.parentNode.replaceChild(document.createTextNode(m.textContent), m); });
    scope.normalize(); hits = []; hitI = -1;
  }
  function goHit(i){
    if (!hits.length) return;
    if (hits[hitI]) hits[hitI].classList.remove('cur');
    hitI = (i + hits.length) % hits.length;
    hits[hitI].classList.add('cur'); hits[hitI].scrollIntoView({ block: 'center', inline: 'nearest' });
    fn.textContent = (hitI + 1) + '/' + hits.length;
  }
  onFind = function(){
    unmark();
    var q = find.value.trim().toLowerCase();
    fn.hidden = !q; if (!q) return;
    var w = document.createTreeWalker(scope, NodeFilter.SHOW_TEXT, null), nodes = [], x;
    while ((x = w.nextNode())) if (x.nodeValue.toLowerCase().indexOf(q) > -1 && !x.parentNode.closest('.code-h, script, style')) nodes.push(x);
    nodes.forEach(function(node){
      var s = node.nodeValue, low = s.toLowerCase(), i = 0, j, f = document.createDocumentFragment();
      while ((j = low.indexOf(q, i)) > -1){
        if (j > i) f.appendChild(document.createTextNode(s.slice(i, j)));
        var m = document.createElement('mark'); m.className = 'hit'; m.textContent = s.slice(j, j + q.length); f.appendChild(m);
        i = j + q.length;
      }
      if (i < s.length) f.appendChild(document.createTextNode(s.slice(i)));
      node.parentNode.replaceChild(f, node);
    });
    hits = $$('mark.hit', scope);
    if (hits.length) goHit(0); else fn.textContent = '0/0';
  };
  onEnter = function(step){ if (hits.length) goHit(hitI + step); else find.blur(); };
})();
})();
