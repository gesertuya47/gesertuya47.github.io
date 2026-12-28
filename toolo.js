// Хичээл бүр дээрх үйлдлийн ТОО-г GoatCounter самбарт нэмнэ (хуулах, татах, хэвлэх, хуваалцах, товч дарах).
// Хэн болохыг болон хуулсан бичвэрийг илгээдэггүй. Шинэ хуудсанд </body>-ийн өмнө ингэж нэмнэ:
//   <script src="/toolo.js" defer></script>
// Самбарт «Пирамидын огтлол: хуулах гэсэн» гэх мэтээр гарна.
(function () {
  'use strict';

  // хуудас: [самбарт гарах нэр, {товчны selector: юу хийснийг нь}, 'noshare' бол хуваалцах товчгүй]
  var PAGES = {
    '': ['Нүүр хуудас', {'#gerBtn': '3D гэр задалсан', '#ger canvas': '3D гэр эргүүлсэн', '[data-slaid=ongo]': 'Өнгөний ертөнц слайд нээсэн', '[data-slaid=botgo]': 'Ботготой аялъя слайд нээсэн', '[data-slaid=tsahim]': 'Цахим хичээл слайд нээсэн', '[data-slaid=chatgpt]': 'ChatGPT ном нээсэн', '[data-slaid=temdeglel]': 'Сурагчийн тэмдэглэл нээсэн'}, 'noshare'],
    'akhromat-khromat.html': ['Ахромат ба хромат өнгө', {'#gRe': 'тоглоом дахин эхлүүлсэн'}],
    'bairny-plan-3d/': ['Байрны план 3D', {'#play': '3D болгож үзсэн', '#quiz': 'даалгавар эхлүүлсэн'}, 'noshare'],
    'bairny-plan-zurah/': ['Байрны план зурах', {'#next': 'дараагийн алхам үзсэн', '#body [data-o]': 'асуултад хариулсан'}, 'noshare'],
    'buteelch-devter/': ['Миний бүтээлч дэвтэр', {'#download': 'зургаа татсан', '#start': 'хичээл эхлүүлсэн'}],
    'durs-hemjee.html': ['Дүрс, хэлбэр, хэмжээ', {'.say': 'дуудлага сонссон', '#reset': 'дахин шалгасан'}],
    'duu-hugjim/': ['Дуу хөгжим', {}],
    'duu-hugjim/bombor/': ['Бөмбөрийн дасгал', {'#play': 'тоглуулсан'}],
    'duu-hugjim/zurgaar-ug/': ['Зургаар үг сурах', {'#mode': 'тоглоом эхлүүлсэн'}, 'noshare'],
    'esguur/': ['Хувцасны эсгүүр', {'#plan': 'Word төлөвлөгөө татсан', '#cp': 'холбоос хуулсан', '#play': 'зурахыг тоглуулсан', '[data-p]': 'эсгүүрийн PDF авсан'}, 'noshare'],
    'gatsuur-3d/': ['Сурагчийн гацуур 3D', {}, 'noshare'],
    'gatsuur-buteel.html': ['Зураачийн гацуур', {'#d3 button': '3D модыг нээсэн', '.im': 'төлөвлөгөөг томруулж үзсэн'}],
    'ger-3d/': ['3D монгол гэр', {'#roofBtn': 'дээвэр өргөсөн', '#wallBtn': 'туурга авсан'}, 'noshare'],
    'ger-hairtsag/': ['Гэр хайрцаг', {'#lift': 'дээвэр өргөсөн'}, 'noshare'],
    'ger-parabol.html': ['Гэрийн дээвэр дэх парабол', {'#cutBtn': 'огтолж үзсэн', '#checkBtn': 'хариугаа шалгасан'}],
    'gerel-suuder.html': ['Гэрэл сүүдэр', {'#lbl': 'хэсгүүдийг харсан'}],
    'logo-zohioh.html': ['Лого зохиох', {'#dl': 'логогоо татсан'}],
    'nuuts-ovgon.html': ['Нууц Өвлийн өвгөн', {'#draw': 'сугалаа явуулсан', '#spin,#auto': 'хүрд эргүүлсэн'}],
    'ogtlogdson-prizm.html': ['Огтлогдсон призм', {'#next': 'дараагийн алхам үзсэн'}],
    'oi/': ['Нэг навчнаас бүтэн ой', {'[onclick^="start("]': 'зурж эхэлсэн', '[onclick^="plant("]': 'модоо тарьсан', '[onclick^="save("]': 'зургаа хадгалсан'}],
    'oi/angiin-oi.html': ['Ангийн ой', {'[onclick^="savePng"]': 'зураг хадгалсан', '[onclick^="full"]': 'самбарт дэлгэсэн'}, 'noshare'],
    'oi/unelgee.html': ['Ойн үнэлгээ', {'[onclick^="csv"]': 'Excel татсан'}, 'noshare'],
    'ongiin-belgedel-test.html': ['Өнгийн бэлгэдлийн тест', {'#send': 'тест илгээх дарсан'}],
    'ongiin-belgedel.html': ['Өнгийн бэлгэдэл', {'#save': 'зураг хадгалсан', '#again': 'дахин тоглосон'}],
    'ongiin-dugui.html': ['Өнгийн дугуй', {'#start': 'тоглоом эхлүүлсэн', '#again': 'дахин тоглосон'}],
    'piramid-ogtlol.html': ['Пирамидын огтлол', {'#play': 'тоглуулсан', '#chk': 'хариугаа шалгасан'}],
    'shud-yaridag-bol.html': ['Шүд маань ярьдаг бол', {'#sb': 'цаг эхлүүлсэн', '.im': 'төлөвлөгөөг томруулж үзсэн'}],
    'slaid-botgo.html': ['Слайд: Ботготой аялъя', {}],
    'slaid-ongo.html': ['Слайд: Өнгөний ертөнц', {}],
    'slaid-tsahim.html': ['Слайд: Цахим хичээл', {}],
    'suld-mod.html': ['Сүлд мод 3D', {'#bLight': 'гэрэл асааж унтраасан', '#bRot': 'эргэлт зогсоосон'}, 'noshare'],
    'tushaal-nom/': ['Тушаалын ном', {'#find': 'хайлт хийсэн'}, 'noshare'],
    'uhaalag-bagsh/': ['Ухаалаг багш', {'[onclick*="openBook"]': 'ном нээсэн', '#sanalForm button': 'санал илгээх дарсан'}],
    'zurag-hemnel.html': ['Хэмнэлээр зурцгаая', {'#tap': 'алга ташсан', '#playSeq': 'хэмнэл тоглуулсан', '#save': 'зургаа хадгалсан'}, 'noshare'],
    'zurgiin-devter/': ['Зургийн дэвтэр', {'#share': 'линк хуулсан', 'button.qcard': 'тест эхлүүлсэн', 'button.card': 'хичээл нээсэн', '[data-slaid]': 'слайд нээсэн'}, 'noshare'],
    'zuselt-1-18.html': ['Нүүрний зүсэлт 1.18', {'#play': 'тоглуулсан', '#next': 'дараагийн алхам үзсэн'}]
  };
  var FORMS = {
    kbEkxo: 'ChatGPT ном захиалах дарсан', Vp8OYE: 'слайд захиалах дарсан', '7Xxp50': 'бүтээл илгээх дарсан', '4aj4MB': 'даалгавар бөглөх дарсан',
    e5RYPl: 'хичээлийн дүгнэлт нээсэн', '2jPD5e': 'онлайн тест нээсэн', OQA8A8: 'санал асуулга нээсэн'
  };

  var key = location.pathname.replace(/^\/+/, '').replace(/index\.html$/, '');
  var page = PAGES[key] || PAGES[key + '/'] || PAGES[key + '.html'] ||
    [document.title.split(/ [—|·•] |: /)[0].trim() || key, {}];
  var name = page[0], buttons = page[1], done = {};

  // Нэг хуудсыг нээсэн хугацаанд нэг үйлдлийг нэг л удаа тоолно.
  function count(what) {
    if (done[what]) return;
    done[what] = 1;
    send({path: name + ': ' + what, title: name, referrer: 'tovch-darsan', event: true}, 0);
  }
  function send(hit, tries) {
    if (window.goatcounter && goatcounter.count) goatcounter.count(hit);
    else if (tries < 20) setTimeout(function () { send(hit, tries + 1); }, 500);
  }
  function typing(t) { return !!(t && t.closest && t.closest('input,textarea,[contenteditable]')); }
  function short(s) { return s.replace(/\s+/g, ' ').trim().slice(0, 70); }

  // Хуулах, хадгалах, хэвлэх. Хуудас өөрөө хориглосон бол «гэсэн» гэж тоолно.
  addEventListener('copy', function (e) {
    if (typing(e.target)) return;
    var text = String(getSelection());
    setTimeout(function () {
      if (e.defaultPrevented) count('хуулах гэсэн');
      else if (text.trim()) count('бичвэр хуулсан');
    });
  }, true);
  addEventListener('keydown', function (e) {
    if (!e.ctrlKey && !e.metaKey || typing(e.target)) return;
    var what = {KeyC: 'хуулах гэсэн', KeyS: 'хадгалах гэсэн', KeyP: 'хэвлэх гэсэн'}[e.code];
    if (what) setTimeout(function () { if (e.defaultPrevented) count(what); });
  }, true);
  addEventListener('contextmenu', function (e) {
    if (!typing(e.target)) count('удаан дарсан (хуулах, хадгалах гэсэн байж магадгүй)');
  }, true);
  addEventListener('beforeprint', function () { count('хэвлэсэн'); });

  // Видео
  addEventListener('play', function (e) {
    if (e.target.controls) count('видео тоглуулсан');
  }, true);

  // Товч, холбоос
  addEventListener('click', function (e) {
    var t = e.target;
    if (!e.isTrusted || !t.closest || t.closest('.huvaaltsah')) return;
    for (var sel in buttons) if (t.closest(sel)) count(buttons[sel]);
    var a = t.closest('a[href]');
    if (a && a.dataset.slaid && window.slaidNom && window.HTMLDialogElement) return; // хавтас: ном нээгдэнэ, захиалга биш
    if (a) link(a); else used(t);
  }, true);
  addEventListener('auxclick', function (e) {
    var a = e.button === 1 && e.target.closest && e.target.closest('a[href]');
    if (a) link(a);
  }, true);
  addEventListener('pointerup', function (e) {
    if (e.isTrusted && e.target.tagName === 'CANVAS') used(e.target);
  }, true);
  function used(t) {
    if (key && t.closest('button,canvas,input,select,textarea,summary,label,[role=button],[onclick]')) count('ашигласан');
  }
  function link(a) {
    var url = a.href, head = a.querySelector('b,h2,h3,strong'),
      label = short((head || a).textContent), form = /tally\.so\/r\/(\w+)/.exec(url);
    if (form) count(FORMS[form[1]] || 'маягт нээсэн');
    else if (/\.(pdf|docx?|pptx?|xlsx?|zip|png|jpe?g)([?#]|$)/i.test(url)) count('татсан, нээсэн «' + label + '»');
    else if (/\.mp4([?#]|$)/i.test(url)) count('видео үзсэн «' + label + '»');
    else if (/facebook\.com/.test(url)) count('Facebook нээсэн');
    else if (/youtube\.com|youtu\.be/.test(url)) count('YouTube нээсэн');
    else if (a.host !== location.host && /^http/.test(url)) count('өөр сайт нээсэн «' + label + '»');
  }

  // «Хуваалцах» товч: хуудасны доод талын зохиогчийн эрхийн мөрийн өмнө.
  function shareButton() {
    if (page[2] || parent !== window) return;
    var spot = [].filter.call(document.querySelectorAll('footer,footer *,body>div,body>div *,body>p,main *'), function (el) {
      return [].some.call(el.childNodes, function (n) { return n.nodeType === 3 && /хориглоно/.test(n.data); });
    }).pop();
    if (spot) while (/^(B|BR|SPAN|SMALL|STRONG|A)$/.test(spot.tagName)) spot = spot.parentNode;
    var box = document.createElement('div'), b = document.createElement('button');
    box.className = 'huvaaltsah';
    box.style.cssText = 'text-align:center;padding:12px 0;width:100%;grid-column:1/-1;position:relative';
    b.type = 'button';
    b.style.cssText = 'all:unset;box-sizing:border-box;cursor:pointer;display:inline-flex;align-items:center;gap:8px;' +
      'min-height:44px;padding:0 20px;border:1px solid currentColor;border-radius:22px;font-family:inherit;font-size:16px;font-weight:600;line-height:1;color:inherit';
    b.innerHTML = '<svg style="all:unset;width:18px;height:18px;flex:none" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" ' +
      'stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 15V3M7 8l5-5 5 5M5 13v7h14v-7"/></svg><span>Хуваалцах</span>';
    b.onfocus = function () { b.style.outline = b.matches(':focus-visible') ? '3px solid currentColor' : ''; b.style.outlineOffset = '2px'; };
    b.onblur = function () { b.style.outline = ''; };
    b.onclick = function () {
      var url = location.origin + location.pathname + '?ref=huvaaltsah', text = b.lastChild;
      function ok() { count('линк хуваалцсан'); }
      if (navigator.share) navigator.share({title: document.title, url: url}).then(ok, function () {});
      else if (navigator.clipboard) navigator.clipboard.writeText(url).then(function () {
        ok();
        text.textContent = 'Линк хуулагдлаа';
        setTimeout(function () { text.textContent = 'Хуваалцах'; }, 2500);
      }, function () { prompt('Линк:', url); });
      else prompt('Линк:', url);
    };
    box.appendChild(b);
    if (spot && spot.parentNode) spot.parentNode.insertBefore(box, spot);
    else document.body.appendChild(box);
  }
  shareButton();
})();
