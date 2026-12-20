/* آلة الاكتشاف العشوائي — منطق التطبيق */
(function () {
  'use strict';
  var KEY = 'rdm.v1';
  var DATA = window.DISCOVERIES || [];
  var CATS = [
    { id: 'all', label: 'كل التصنيفات' },
    { id: 'science', label: 'ظواهر علمية' },
    { id: 'inventions', label: 'اختراعات منسية' },
    { id: 'websites', label: 'مواقع غير عادية' },
    { id: 'history', label: 'تاريخ وتجارب' },
    { id: 'tools', label: 'أدوات مجانية' },
    { id: 'oss', label: 'مفتوح المصدر' },
    { id: 'data', label: 'قواعد بيانات' },
    { id: 'eng', label: 'هندسة غير متوقعة' },
    { id: 'human', label: 'إنجازات بشرية' },
    { id: 'projects', label: 'أفكار مشاريع' }
  ];
  var CAT_LABEL = {};
  CATS.forEach(function (c) { CAT_LABEL[c.id] = c.label; });
  var CHECKED_AT = '٢٠ ديسمبر ٢٠٢٦';

  var S = { seen: [], saved: [], tried: [], cat: 'all', current: null };
  try {
    var raw = localStorage.getItem(KEY);
    if (raw) {
      var p = JSON.parse(raw);
      S.seen = p.seen || []; S.saved = p.saved || []; S.tried = p.tried || [];
    }
  } catch (e) { /* تجاهل */ }

  function save() {
    try { localStorage.setItem(KEY, JSON.stringify({ seen: S.seen, saved: S.saved, tried: S.tried })); } catch (e) {}
  }
  function ar(n) {
    return String(n).replace(/[0-9]/g, function (d) { return '٠١٢٣٤٥٦٧٨٩'[+d]; });
  }
  function $(sel) { return document.querySelector(sel); }
  function el(tag, cls, text) {
    var n = document.createElement(tag);
    if (cls) n.className = cls;
    if (text != null) n.textContent = text;
    return n;
  }
  function byId(id) { for (var i = 0; i < DATA.length; i++) if (DATA[i].id === id) return DATA[i]; return null; }

  /* ---------- التصنيفات ---------- */
  function countIn(cat) {
    return DATA.filter(function (d) { return cat === 'all' || d.cat === cat; }).length;
  }
  function renderChips() {
    var wrap = $('#chips');
    wrap.innerHTML = '';
    CATS.forEach(function (c) {
      if (c.id !== 'all' && countIn(c.id) === 0) return;
      var b = el('button', 'chip' + (S.cat === c.id ? ' on' : ''), c.label);
      b.type = 'button';
      b.setAttribute('aria-pressed', S.cat === c.id ? 'true' : 'false');
      b.onclick = function () { S.cat = c.id; renderChips(); toast('التصنيف: ' + c.label); };
      wrap.appendChild(b);
    });
  }

  /* ---------- الاختيار ---------- */
  function pool() {
    return DATA.filter(function (d) {
      var okCat = S.cat === 'all' || d.cat === S.cat;
      return okCat && S.seen.indexOf(d.id) === -1;
    });
  }
  function pick() {
    var p = pool();
    if (!p.length) { showExhausted(); return; }
    var d = p[Math.floor(Math.random() * p.length)];
    show(d, true);
  }

  /* ---------- عرض الكارت ---------- */
  function show(d, markSeen) {
    S.current = d.id;
    if (markSeen && S.seen.indexOf(d.id) === -1) { S.seen.push(d.id); save(); }
    var strip = document.querySelector('.intro-strip');
    if (strip) strip.remove();
    renderCard(d);
    if (markSeen) { try { history.replaceState(null, '', '#/d/' + d.id); } catch (e) {} }
    var area = $('#cardArea');
    area.scrollIntoView({ behavior: 'smooth', block: 'start' });
    updateMeta();
  }

  function renderCard(d) {
    var area = $('#cardArea');
    area.innerHTML = '';
    var card = el('article', 'card');

    var head = el('div', 'card-head');
    var top = el('div', 'card-top');
    top.appendChild(el('span', 'pill', CAT_LABEL[d.cat] || d.cat));
    var seenCount = S.seen.length || 1;
    top.appendChild(el('span', 'counter', 'شفت ' + ar(seenCount) + ' من ' + ar(DATA.length)));
    head.appendChild(top);
    head.appendChild(el('h1', null, d.name));
    if (d.name_en) {
      var en = el('div', 'en', d.name_en);
      head.appendChild(en);
    }
    head.appendChild(el('p', 'hook', d.hook));
    card.appendChild(head);

    [['إيه هي بالظبط؟', d.what], ['إزاي بتشتغل وليه مهمة؟', d.how], ['ليه معظم الناس مايعرفوهاش؟', d.why]]
      .forEach(function (row) {
        if (!row[1]) return;
        var s = el('div', 'sect');
        s.appendChild(el('h3', null, row[0]));
        s.appendChild(el('p', null, row[1]));
        card.appendChild(s);
      });

    /* الاستكشاف */
    if (d.explore) {
      var ex = el('div', 'explore');
      ex.appendChild(el('h3', null, 'جرّبها بنفسك — ' + d.explore.label));
      var ol = el('ol');
      (d.explore.steps || []).forEach(function (st) { ol.appendChild(el('li', null, st)); });
      ex.appendChild(ol);
      if (d.explore.url) {
        var shortLabel = d.explore.label.length > 30 ? d.explore.label.slice(0, 28) + '…' : d.explore.label;
      var a = el('a', 'go', 'افتح: ' + shortLabel);
      a.title = d.explore.label;
        a.href = d.explore.url; a.target = '_blank'; a.rel = 'noopener noreferrer';
        ex.appendChild(a);
      }
      card.appendChild(ex);
    }

    /* المصادر */
    var srcBox = el('div', 'sources');
    srcBox.appendChild(el('h3', null, 'المصادر (' + ar((d.sources || []).length) + ')'));
    (d.sources || []).forEach(function (s) {
      var a = el('a', 'src');
      a.href = s.u; a.target = '_blank'; a.rel = 'noopener noreferrer';
      var tt = el('span', 't', s.t);
      if (!/[\u0600-\u06FF]/.test(s.t)) tt.setAttribute('dir', 'ltr');
      a.appendChild(tt);
      var m = el('span', 'm');
      m.appendChild(document.createTextNode((s.p || '') + ' '));
      if (s.d) { var dd = el('span', 'd', '· ' + s.d); m.appendChild(dd); }
      a.appendChild(m);
      srcBox.appendChild(a);
    });
    card.appendChild(srcBox);

    /* حالة التحقق */
    var v = el('div', 'verify' + (d.tested ? ' full' : ''));
    var label = d.tested ? 'متحقق منها بالكامل' : 'المصادر مفتوحة ومُتحقَّق منها';
    v.innerHTML = '<b>' + label + '</b> — آخر تحقق: ' + CHECKED_AT + '.<br>';
    v.appendChild(document.createTextNode(
      d.tested
        ? 'المصادر الرئيسية اتفتحت واتقرأت، والشرح مطابق لها، والخطوة العملية اتأكد إنها شغالة (أداة بتفتح، أو استعلام بيرجع نتيجة).'
        : 'كل المصادر بتفتح، والشرح مبني على محتواها؛ الخطوة العملية مبنية على تعليمات المصدر.'
    ));
    if (d.tested_note) {
      var note = el('div', null, 'ملاحظة التحقق: ' + d.tested_note);
      note.style.marginTop = '6px';
      note.style.opacity = '.85';
      v.appendChild(note);
    }
    card.appendChild(v);

    /* الأزرار */
    var acts = el('div', 'actions');
    var bNext0 = el('button', 'act primary', 'واحد تاني');
    bNext0.type = 'button';
    bNext0.onclick = pick;
    acts.appendChild(bNext0);
    var bSave = el('button', 'act' + (S.saved.indexOf(d.id) > -1 ? ' on' : ''), S.saved.indexOf(d.id) > -1 ? 'محفوظة ✓' : 'احفظها');
    bSave.type = 'button';
    bSave.onclick = function () { toggleSave(d.id); };
    acts.appendChild(bSave);

    var rel = d.related && d.related.length ? byId(d.related[0]) : null;
    if (rel) {
      var bRel = el('button', 'act', 'اكتشاف مرتبط: ' + rel.name.split('—')[0].trim());
      bRel.type = 'button';
      bRel.onclick = function () { show(rel, true); };
      acts.appendChild(bRel);
    }

    var bTried = el('button', 'act' + (S.tried.indexOf(d.id) > -1 ? ' on' : ''), S.tried.indexOf(d.id) > -1 ? 'جربتها ✓' : 'علّم إنك جربتها');
    bTried.type = 'button';
    bTried.onclick = function () { toggleTried(d.id); };
    acts.appendChild(bTried);

    card.appendChild(acts);

    $('#cardArea').appendChild(card);
  }

  function showExhausted() {
    var area = $('#cardArea');
    area.innerHTML = '';
    var box = el('div', 'empty');
    if (S.cat === 'all') {
      box.appendChild(el('b', null, 'خلصت كل الاكتشافات'));
      box.appendChild(document.createTextNode('شفت ' + ar(DATA.length) + ' اكتشاف من ' + ar(DATA.length) + '. تقدر تصفّر السجل وتلف تاني، أو تروح للمحفوظات.'));
      var b = el('button', 'ghost-btn', 'صفّر السجل وابدأ من الأول');
      b.type = 'button';
      b.onclick = resetHistory;
      box.appendChild(b);
    } else {
      box.appendChild(el('b', null, 'خلصت اكتشافات «' + CAT_LABEL[S.cat] + '»'));
      box.appendChild(document.createTextNode('شفت كل اللي في التصنيف ده. جرّب تصنيف تاني، أو شوف كل التصنيفات.'));
      var b2 = el('button', 'ghost-btn', 'كل التصنيفات');
      b2.type = 'button';
      b2.onclick = function () { S.cat = 'all'; renderChips(); pick(); };
      box.appendChild(b2);
    }
    area.appendChild(box);
  }

  function toggleSave(id) {
    var i = S.saved.indexOf(id);
    if (i > -1) { S.saved.splice(i, 1); toast('اتشالت من المحفوظات'); }
    else { S.saved.push(id); toast('اتحفظت'); }
    save(); updateMeta();
    if (S.current === id) renderCard(byId(id));
    renderSaved();
  }
  function toggleTried(id) {
    var i = S.tried.indexOf(id);
    if (i > -1) { S.tried.splice(i, 1); toast('اتشالت علامة التجربة'); }
    else { S.tried.push(id); toast('تمام — اتسجلت إنك جربتها'); }
    save();
    if (S.current === id) renderCard(byId(id));
  }

  function resetHistory() {
    S.seen = []; save(); updateMeta();
    $('#cardArea').innerHTML = '';
    renderHistory();
    toast('السجل اتصفّر');
  }

  /* ---------- الشاشات ---------- */
  function setView(name) {
    ['home', 'saved', 'history', 'about'].forEach(function (v) {
      var n = document.getElementById('view-' + v);
      if (n) n.classList.toggle('hidden', v !== name);
    });
    document.querySelectorAll('.tab').forEach(function (t) {
      t.classList.toggle('active', t.getAttribute('data-view') === name);
    });
    if (name === 'saved') renderSaved();
    if (name === 'history') renderHistory();
    if (name === 'about') renderAbout();
    if (name === 'home') updateMeta();
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  function renderSaved() {
    var box = $('#savedList');
    box.innerHTML = '';
    $('#savedSub').textContent = S.saved.length
      ? ar(S.saved.length) + ' اكتشاف محفوظ — اضغط على أي واحد تفتحه تاني.'
      : 'لسه ما حفظتش حاجة. اضغط «احفظها» في أي اكتشاف.';
    S.saved.forEach(function (id) {
      var d = byId(id); if (!d) return;
      var row = el('button', 'mini');
      row.type = 'button';
      var txt = el('span');
      txt.appendChild(el('span', null, d.name));
      txt.appendChild(el('span', 'm', CAT_LABEL[d.cat] || ''));
      row.appendChild(txt);
      var x = el('span', 'x', '×');
      x.setAttribute('role', 'button');
      x.setAttribute('aria-label', 'شيل من المحفوظات');
      x.onclick = function (ev) { ev.stopPropagation(); toggleSave(id); };
      row.appendChild(x);
      row.onclick = function () { setView('home'); show(d, false); };
      box.appendChild(row);
    });
  }

  function renderHistory() {
    var box = $('#historyList');
    box.innerHTML = '';
    var tried = S.tried.length;
    $('#historySub').textContent = 'شفت ' + ar(S.seen.length) + ' من ' + ar(DATA.length) +
      ' · جربت ' + ar(tried) + ' · الباقي ' + ar(DATA.length - S.seen.length);
    if (!S.seen.length) {
      box.appendChild(el('div', 'empty', 'السجل فاضي. ابدأ بـ«فاجئني».'));
      return;
    }
    S.seen.slice().reverse().forEach(function (id) {
      var d = byId(id); if (!d) return;
      var row = el('button', 'mini');
      row.type = 'button';
      var txt = el('span');
      txt.appendChild(el('span', null, d.name));
      txt.appendChild(el('span', 'm', (CAT_LABEL[d.cat] || '') + (S.tried.indexOf(id) > -1 ? ' · جربتها' : '')));
      row.appendChild(txt);
      row.appendChild(el('span', 'x', '›'));
      row.onclick = function () { setView('home'); show(d, false); };
      box.appendChild(row);
    });
  }

  function renderAbout() {
    var tested = DATA.filter(function (d) { return d.tested; }).length;
    var srcs = DATA.reduce(function (a, d) { return a + (d.sources || []).length; }, 0);
    var cats = CATS.filter(function (c) { return c.id !== 'all' && countIn(c.id) > 0; }).length;
    var b = $('#aboutBody');
    b.innerHTML = '';
    function h3(t) { b.appendChild(el('h3', null, t)); }
    function p(t) { b.appendChild(el('p', null, t)); }

    p('تطبيق بيعرض اكتشافات حقيقية من الإنترنت: ظواهر، اختراعات، مواقع، تجارب، أدوات، قواعد بيانات. كل اكتشاف متحقق منه بمصادره، ومعاه خطوة تعملها بنفسك.');

    var st = el('div', 'stat');
    [[ar(DATA.length), 'اكتشافًا'], [ar(cats), 'تصنيفًا'], [ar(tested), 'متحقق بالكامل'], [ar(srcs), 'مصدرًا']].forEach(function (x) {
      var d = el('div');
      d.appendChild(el('b', null, x[0]));
      d.appendChild(document.createTextNode(x[1]));
      st.appendChild(d);
    });
    b.appendChild(st);

    h3('إزاي اتبنى الكورس');
    p('الكورس مش توليد آلي. كل اكتشاف اتبحث عنه، والمصادر اتفتحت واتقرأت واحد واحد، والشرح مكتوب من المحتوى اللي في المصدر مش من الذاكرة. المصادر اللي مش بتفتح اتشالت مع الاكتشاف بتاعها. تاريخ آخر تحقق: ' + CHECKED_AT + '.');

    h3('الحدود — اقرأها قبل ما تعتمد على أي حاجة');
    var ul = el('ul');
    [
      'التطبيق ما بيعملش بحث حي. الكورس ثابت ومتحقق منه بتاريخ ' + CHECKED_AT + '، ومفيش محرك بحث متصل بيه.',
      'المواقع بتتغير. لو مصدر أو أداة بقت مش شغالة، ده مش معناه إن الاكتشاف غلط، لكنه معناه إن المصدر محتاج مراجعة.',
      'الاستكشافات اللي فيها تجربة منزلية (زي تجربة مبيمبا) نتيجتها مش مضمونة — وده جزء من الموضوع نفسه.',
      'الاكتشافات المعلّمة «متحقق بالكامل» اتأكد إن خطوة الاستكشاف بتاعتها شغالة (أداة بتفتح، استعلام بيرجع نتيجة، أو ملف صوتي موجود)؛ الباقي كل مصادره بتفتح والشرح مبني عليها، لكن الخطوة العملية ما اتنفذتش هنا.',
      'الأسعار والخدمات والمواقع بتتغير من غير إشعار، فمفيش ضمان إن كل أداة مجانية هتفضل مجانية.'
    ].forEach(function (t) { ul.appendChild(el('li', null, t)); });
    b.appendChild(ul);

    h3('إزاي تضيف بحث حي بعدين');
    p('فيه ملف اسمه search-adapter.js فيه واجهة جاهزة: لو حطيت مفتاح محرك بحث (Brave Search API أو Google Programmable Search أو SerpAPI)، الأدوات بترجع نتائج كـ«مرشحات غير متحققة» بس — مش اكتشافات. مفيش أي مسار في التطبيق بيحوّل نتيجة بحث لاكتشاف من غير تحقق بشري من المصدر، وده مقصود.');
    var code = el('code', null, "window.SearchAdapter.status()  // {enabled:false, reason:'no key'}");
    b.appendChild(code);

    h3('الخصوصية');
    p('كل حاجة محفوظة على جهازك (المحفوظات والسجل) — مفيش حساب، مفيش تتبع، مفيش سيرفر بيستقبل بياناتك. التطبيق بيشتغل من غير إنترنت بعد أول تحميل.');
  }

  function renderIntro() {
    if (document.querySelector('.intro-strip')) return;
    var strip = el('div', 'intro-strip');
    [
      ['◈', 'كل اكتشاف بمصادره', 'مصدرين على الأقل، بعنوانهم وتاريخهم. لو مصدر مش بيفتح، الاكتشاف بيتشال.'],
      ['✳', 'ومعاه حاجة تعملها', 'مش «اقرأ أكثر». خطوات محددة: جرّب أداة، شغّل استعلام، اعمل تجربة.'],
      ['✓', 'ومفيش حاجة مش متحققة', 'الكورس مبني ومتحقق منه يدويًا، مش توليد آلي.']
    ].forEach(function (r) {
      var row = el('div', 'row');
      row.appendChild(el('span', 'ico', r[0]));
      var t = el('div', 'txt');
      t.appendChild(el('b', null, r[1]));
      t.appendChild(document.createTextNode(r[2]));
      row.appendChild(t);
      strip.appendChild(row);
    });
    var area = document.querySelector('#cardArea');
    area.parentNode.insertBefore(strip, area);
  }

  function updateMeta() {
    var meta = $('#topMeta');
    var testedN = DATA.filter(function (d) { return d.tested; }).length;
    meta.innerHTML = '';
    var b1 = document.createElement('b'); b1.textContent = ar(DATA.length) + ' اكتشافًا';
    meta.appendChild(b1);
    meta.appendChild(document.createTextNode(' · ' + ar(testedN) + ' متحقق بالكامل · آخر تحقق ' + CHECKED_AT));
    var badge = $('#savedBadge');
    if (S.saved.length) { badge.hidden = false; badge.textContent = ar(S.saved.length); }
    else badge.hidden = true;
    var note = $('#heroNote');
    if (note) {
      var left = DATA.filter(function (d) {
        return (S.cat === 'all' || d.cat === S.cat) && S.seen.indexOf(d.id) === -1;
      }).length;
      note.textContent = left ? 'فاضل ' + ar(left) + ' في ' + (S.cat === 'all' ? 'كل التصنيفات' : '«' + CAT_LABEL[S.cat] + '»') : '';
    }
  }

  var toastTimer = null;
  function toast(msg) {
    var t = document.querySelector('.toast');
    if (t) t.remove();
    t = el('div', 'toast', msg);
    document.body.appendChild(t);
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { t.remove(); }, 1900);
  }

  /* ---------- التشغيل ---------- */
  function boot() {
    renderChips();
    updateMeta();
    renderIntro();
    $('#surprise').addEventListener('click', pick);
    document.querySelectorAll('.tab').forEach(function (t) {
      t.addEventListener('click', function () { setView(t.getAttribute('data-view')); });
    });
    $('#resetHistory').addEventListener('click', resetHistory);

    var hash = location.hash || '';
    if (hash.indexOf('#/d/') === 0) {
      var d = byId(hash.slice(4));
      if (d) { setView('home'); show(d, S.seen.indexOf(d.id) === -1); return; }
    }
    if (hash === '#/saved') return setView('saved');
    if (hash === '#/history') return setView('history');
    if (hash === '#/about') return setView('about');

    if ('serviceWorker' in navigator) {
      window.addEventListener('load', function () {
        navigator.serviceWorker.register('sw.js').catch(function () {});
      });
    }
  }
  document.addEventListener('DOMContentLoaded', boot);
})();
