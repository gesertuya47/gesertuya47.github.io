// Слайдын ном: хавтас дээр дарахад слайдууд нь ном шиг нээгдэнэ (усан тэмдэгтэй үзүүлэн, slaid/<нэр>-<дугаар>.webp).
// Хуудсанд: slaidNom.cover('ongo') хавтас зурна. data-slaid="ongo" гэсэн холбоос бүр номыг нээнэ.
// Шинэ слайд нэмэх: доорх жагсаалтад нэг мөр нэмнэ. order нь захиалгын маягт дахь сонголтын нэртэй яг адилхан байна.
// Жинхэнэ ном нэмэх: BOOKS-д нэг мөр. Зураг нь nom/<нэр>-0.webp (хавтас), -1, -2 (үзүүлэх эхний хуудсууд). Номын бүтэн файлыг энд бүү тавь.
(function () {
  'use strict';
  var BOOKS = {
    chatgpt: {t: 'ChatGPT-г багшийн ажилд ашиглах нь', n: 2, nom: 1, c: '#1a1e5c', buy: 'https://tally.so/r/kbEkxo'},
    temdeglel: {t: 'AI-тай хамт бүтээе', n: 2, nom: 1, c: '#232a80'}
  };
  var DECKS = {
    ongo: {t: 'Өнгөний ертөнц', n: 13, c: '#d6003f', s: ['#ffc928', '#18a0dc'], order: 'Өнгөний ертөнц · 4000₮'},
    botgo: {t: 'Ботготой аялъя', n: 20, c: '#7b2a9e', s: ['#ff8a2b', '#ffd23f'], order: 'Ботготой аялъя · 5000₮'},
    tsahim: {t: 'Цахим хичээл', n: 7, c: '#1b7a3d', s: ['#ffc928', '#ff5a7a'], order: 'Цахим хичээл · 3000₮'}
  };
  var UZEH = 3; // слайдын эхний хэдийг үзүүлэх. n нь файлд байгаа нийт тоо. Үлдсэн слайдын зургийг энд бүү тавь.
  for (var bk in BOOKS) DECKS[bk] = BOOKS[bk];
  var FORM = 'https://tally.so/r/Vp8OYE?slaid=';
  var SPLAT = 'M50 18c6 0 5-14 10-14s4 13 9 17 15-7 18-3-8 11-7 17 16 5 16 11-15 3-18 9 9 15 5 19-12-8-18-6-4 18-10 18-3-15-9-18-16 10-20 6 7-13 5-19-19-3-19-9 15-4 18-9-9-14-5-18 12 7 17 4 3-5 8-5Z';

  var css = document.createElement('style');
  css.textContent =
    '.sn-c{display:block;position:relative;aspect-ratio:4/5;container-type:inline-size;border-radius:3px 9px 9px 3px;color:#fff;background:var(--c);margin:0 6px 7px 0;' +
    'box-shadow:1px 1px 0 #fff,2px 2px 0 #cfc9bd,4px 4px 0 #fff,5px 5px 0 #cfc9bd,6px 6px 0 var(--c),0 12px 20px -6px #1f2a4466;transform-origin:left;transition:transform .3s}' +
    '.sn-in{position:absolute;inset:0;overflow:hidden;border-radius:inherit}' +
    '.sn-in svg{position:absolute;width:62%;height:auto;aspect-ratio:1}.sn-in svg:nth-of-type(1){right:-20%;bottom:-13%}.sn-in svg:nth-of-type(2){right:26%;bottom:-20%;width:36%}' +
    '.sn-sp{position:absolute;inset:0 auto 0 0;width:9%;background:linear-gradient(#ffc928 0 20%,#ff8a2b 0 40%,#ff5a7a 0 60%,#18a0dc 0 80%,#5cc04a 0);box-shadow:2px 0 5px #0005}' +
    '.sn-c img{position:absolute;left:16%;top:8%;width:77%;height:auto;aspect-ratio:16/9;object-fit:cover;border:2px solid #fff;border-radius:4px;box-sizing:border-box}' +
    '.sn-c b.sn-t{position:absolute;left:16%;right:7%;top:48%;margin:0;color:#fff;font-size:12.5cqw;line-height:1.08;font-weight:700;letter-spacing:-.01em}' +
    '.sn-n{position:absolute;left:16%;bottom:7%;color:#1f2a44;background:#fff;border-radius:99px;padding:.3em .75em;font-size:max(12px,6.4cqw);font-weight:700;line-height:1.2;font-style:normal}' +
    '@media(hover:hover){a:hover>.sn-c{transform:perspective(900px) rotateY(-14deg)}a:hover>.sn-c b.sn-t{color:#fff}}' +
    '.sn-v{border:0;padding:0;margin:0;width:100vw;height:100vh;height:100dvh;max-width:none;max-height:none;overflow:hidden;color:#fff;background:var(--c);font:600 16px/1.3 inherit;-webkit-user-select:none;user-select:none;overscroll-behavior:contain}' +
    '.sn-v[open]{display:grid;grid-template-rows:auto minmax(0,1fr) auto}.sn-v::backdrop{background:var(--c)}' +
    '.sn-v>svg{position:absolute;width:min(62vw,460px);height:auto;aspect-ratio:1;pointer-events:none}.sn-v>svg:nth-of-type(1){left:-14vw;top:-9vh}.sn-v>svg:nth-of-type(2){right:-14vw;bottom:-9vh}' +
    '.sn-h,.sn-f{position:relative;display:flex;align-items:center;gap:10px;padding:12px max(14px,3vw)}.sn-h{justify-content:space-between;font-size:18px}.sn-f{justify-content:center;flex-wrap:wrap;padding-bottom:max(16px,env(safe-area-inset-bottom))}' +
    '.sn-v button,.sn-v .sn-buy{all:unset;box-sizing:border-box;cursor:pointer;min-width:48px;height:48px;padding:0 14px;border-radius:24px;background:#fff;color:#1f2a44;font-weight:700;font-size:16px;display:inline-flex;align-items:center;justify-content:center}' +
    '.sn-v button:focus-visible,.sn-v .sn-buy:focus-visible{outline:3px solid #fff;outline-offset:2px}.sn-v button:disabled{opacity:.4;cursor:default}.sn-v .sn-buy{background:#1f2a44;color:#fff;padding:0 22px}.sn-h span{background:#fff;color:#1f2a44;font-weight:700;border-radius:24px;padding:11px 18px}' +
    '.sn-k{min-width:64px;font-weight:700;text-align:center;font-variant-numeric:tabular-nums}' +
    '.sn-s{position:relative;display:grid;place-items:center;touch-action:pan-y pinch-zoom}' +
    '.sn-p{position:relative;perspective:max(1500px,300vw);width:min(94vw,calc((100vh - 170px)*16/9),1200px);aspect-ratio:16/9;background:#fff;border-radius:4px 8px 8px 4px;box-shadow:3px 3px 0 #fff,4px 4px 0 #0003,7px 7px 0 #fff,8px 8px 0 #0003,0 18px 40px #0006}' +
    '.sn-p img,.sn-p .sn-b{position:absolute;inset:0;width:100%;height:100%;border-radius:inherit;display:block;transform-origin:left;backface-visibility:hidden;-webkit-touch-callout:none}' +
    '.sn-p .sn-b{background:var(--c);display:grid;place-items:center;font-size:clamp(28px,7vw,72px);font-weight:700;text-align:center;border-left:4vw solid #ffc928;box-sizing:border-box}' +
    '.sn-c.sn-nom{aspect-ratio:.707;border-radius:2px 5px 5px 2px;margin:0 9px 10px 0;' +
    'box-shadow:1px 1px 0 #fff,2px 2px 0 #cfc9bd,3px 3px 0 #fff,4px 4px 0 #cfc9bd,5px 5px 0 #fff,6px 6px 0 #cfc9bd,7px 7px 0 #fff,8px 8px 0 var(--c),0 16px 24px -6px #1f2a4477}' +
    '.sn-c.sn-nom img{inset:0;width:100%;height:100%;aspect-ratio:auto;border:0;border-radius:inherit}' +
    '.sn-c.sn-nom:after,.sn-nomv .sn-p:after{content:"";position:absolute;inset:0;border-radius:inherit;pointer-events:none;background:linear-gradient(90deg,#0003 0,#fff4 1.5%,#0002 4%,#0000 8%)}' +
    '.sn-nomv .sn-p{width:min(92vw,calc((100vh - 170px)*.707));width:min(92vw,calc((100dvh - 170px)*.707));aspect-ratio:.707;border-radius:2px 5px 5px 2px}' +
    '.sn-nomv .sn-h span{overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.sn-nomv .sn-x{flex:none}';
  document.head.appendChild(css);

  function shown(k) { return DECKS[k].nom ? DECKS[k].n : UZEH; }
  function splat(color) { return '<svg viewBox="0 0 100 100" aria-hidden="true"><path fill="' + color + '" d="' + SPLAT + '"/></svg>'; }
  function src(k, i) { return (DECKS[k].nom ? '/nom/' : '/slaid/') + k + '-' + i + '.webp'; }

  function cover(k) {
    var d = DECKS[k];
    if (d.nom) return '<span class="sn-c sn-nom" style="--c:' + d.c + '"><img src="' + src(k, 0) + '" alt="" width="900" height="1273" draggable="false"></span>';
    return '<span class="sn-c" style="--c:' + d.c + '"><span class="sn-in">' + splat(d.s[0]) + splat(d.s[1]) + '<span class="sn-sp"></span></span>' +
      '<img src="' + src(k, 1) + '" alt="" width="1200" height="675" loading="lazy" draggable="false">' +
      '<b class="sn-t">' + d.t + '</b><span class="sn-n">' + d.n + ' слайд</span></span>';
  }

  var dlg, key, at, pageEl, still = matchMedia('(prefers-reduced-motion:reduce)');
  function $(s) { return dlg.querySelector(s); }
  function img(i) {
    var m = new Image();
    m.src = src(key, i); m.alt = DECKS[key].t + ', ' + i + (DECKS[key].nom ? '-р хуудас' : '-р слайд'); m.draggable = false;
    return m;
  }
  // Хуудсыг зүүн ирмэгээр нь эргүүлнэ. back бол буцааж хаана.
  function turn(el, back, ms) {
    if (still.matches || !el.animate) { if (!back) el.remove(); return; }
    var k = [{transform: 'rotateY(0)'}, {transform: 'rotateY(-100deg)'}];
    var a = el.animate(back ? k.reverse() : k, {duration: ms, easing: 'ease-in-out', fill: 'both'});
    a.onfinish = function () { if (back) a.cancel(); else el.remove(); };
  }
  function label() {
    var n = shown(key);
    $('.sn-k').textContent = at + ' / ' + n;
    $('.sn-prev').disabled = at === 1;
    $('.sn-next').disabled = at === n;
    if (at < n) new Image().src = src(key, at + 1);
  }
  function go(step) {
    var to = at + step;
    if (to < 1 || to > shown(key)) return;
    var old = [].slice.call(pageEl.children), last = old[old.length - 1], m = img(to);
    old.slice(0, -1).forEach(function (x) { x.remove(); });
    at = to;
    if (step > 0) { pageEl.insertBefore(m, last); turn(last, false, 450); }
    else { pageEl.appendChild(m); turn(m, true, 450); }
    label();
  }
  function build() {
    dlg = document.createElement('dialog');
    dlg.className = 'sn-v';
    document.body.appendChild(dlg);
    dlg.addEventListener('contextmenu', function (e) { e.preventDefault(); });
    dlg.addEventListener('cancel', function (e) { e.preventDefault(); history.back(); });
    dlg.addEventListener('click', function (e) {
      if (e.target.closest('.sn-x')) history.back();
      else if (e.target.closest('.sn-prev')) go(-1);
      else if (e.target.closest('.sn-next')) go(1);
      else if (e.target.closest('.sn-p')) go(e.clientX < innerWidth / 3 ? -1 : 1);
    });
    dlg.addEventListener('keydown', function (e) {
      if (e.key === 'ArrowRight') go(1);
      if (e.key === 'ArrowLeft') go(-1);
    });
    var x0 = null;
    dlg.addEventListener('touchstart', function (e) { x0 = e.touches.length === 1 ? e.touches[0].clientX : null; }, {passive: true});
    dlg.addEventListener('touchend', function (e) {
      if (x0 === null || visualViewport && visualViewport.scale > 1.05) return;
      var dx = e.changedTouches[0].clientX - x0;
      if (Math.abs(dx) > 45) go(dx < 0 ? 1 : -1);
    }, {passive: true});
  }
  function open(k) {
    if (!dlg) build();
    var d = DECKS[k];
    key = k; at = 1;
    dlg.style.setProperty('--c', d.c);
    dlg.setAttribute('aria-label', d.t);
    dlg.classList.toggle('sn-nomv', !!d.nom);
    var buy = d.nom ? d.buy : FORM + encodeURIComponent(d.order), w = d.nom ? 'хуудас' : 'слайд';
    dlg.innerHTML = (d.nom ? '' : splat(d.s[0]) + splat(d.s[1])) +
      '<div class="sn-h"><span>' + d.t + '</span><button type="button" class="sn-x">Хаах</button></div>' +
      '<div class="sn-s"><div class="sn-p"></div></div>' +
      '<div class="sn-f"><button type="button" class="sn-prev" aria-label="Өмнөх ' + w + '">←</button><span class="sn-k" aria-live="polite"></span>' +
      '<button type="button" class="sn-next" aria-label="Дараагийн ' + w + '">→</button>' + (buy ? '<a class="sn-buy" href="' + buy + '" target="_blank" rel="noopener">Захиалах</a>' : '') + '</div>';
    pageEl = $('.sn-p');
    pageEl.appendChild(img(1));
    label();
    document.documentElement.style.overflow = 'hidden';
    dlg.showModal();
    $('.sn-next').focus({preventScroll: true});
    if (!still.matches) {
      var b;
      if (d.nom) { b = new Image(); b.src = src(k, 0); b.alt = ''; b.draggable = false; }
      else { b = document.createElement('div'); b.className = 'sn-b'; b.textContent = d.t; }
      pageEl.appendChild(b);
      setTimeout(function () { turn(b, false, 800); }, 350);
    }
    history.pushState({slaidNom: k}, ''); // утасны «буцах» товч номыг хаана
  }
  addEventListener('popstate', function () {
    if (dlg && dlg.open) { dlg.close(); document.documentElement.style.overflow = ''; }
  });
  document.addEventListener('click', function (e) {
    var a = e.target.closest && e.target.closest('a[data-slaid]');
    if (!a || e.ctrlKey || e.metaKey || e.shiftKey || !window.HTMLDialogElement) return;
    e.preventDefault();
    open(a.dataset.slaid);
  });
  window.slaidNom = {cover: cover};
})();
