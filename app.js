/* آلة الاكتشاف العشوائي — واجهة كروت */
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
  var CAT_LABEL = {}; CATS.forEach(function (c) { CAT_LABEL[c.id] = c.label; });
  var CHECKED_AT = '٢٥ ديسمبر ٢٠٢٦';
  var ACCENT = {
    science: '#4fb3ff', inventions: '#f5b942', websites: '#45d0c0', history: '#c78bff',
    tools: '#6ee7a8', oss: '#ff9a6c', data: '#8fb6ff', eng: '#ffd166', human: '#ff8fb1', projects: '#7fd1c1'
  };

  var S = { seen: [], saved: [], tried: [], cat: 'all', deck: [], idx: -1 };
  try {
    var raw = localStorage.getItem(KEY);
    if (raw) { var p = JSON.parse(raw); S.seen = p.seen || []; S.saved = p.saved || []; S.tried = p.tried || []; }
  } catch (e) {}

  function save() { try { localStorage.setItem(KEY, JSON.stringify({ seen: S.seen, saved: S.saved, tried: S.tried })); } catch (e) {} }
  function ar(n) { return String(n).replace(/[0-9]/g, function (d) { return '٠١٢٣٤٥٦٧٨٩'[+d]; }); }
  function $(s) { return document.querySelector(s); }
  function el(t, c, txt) { var n = document.createElement(t); if (c) n.className = c; if (txt != null) n.textContent = txt; return n; }
  function byId(id) { for (var i = 0; i < DATA.length; i++) if (DATA[i].id === id) return DATA[i]; return null; }
  function shuffle(a) { for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)); var t = a[i]; a[i] = a[j]; a[j] = t; } return a; }

  /* ---------- رسومات البطاقة ---------- */
  function art(cat) {
    var c = ACCENT[cat] || '#f5b942';
    var head = '<svg viewBox="0 0 400 200" preserveAspectRatio="xMidYMid slice" xmlns="http://www.w3.org/2000/svg">' +
      '<defs><radialGradient id="glow" cx="50%" cy="60%" r="60%">' +
      '<stop offset="0" stop-color="' + c + '" stop-opacity=".38"/><stop offset="1" stop-color="' + c + '" stop-opacity="0"/></radialGradient></defs>' +
      '<rect width="400" height="200" fill="#0a1322"/><circle cx="200" cy="118" r="120" fill="url(#glow)"/>';
    var g = '';
    if (cat === 'science') {
      for (var i = 1; i <= 5; i++) g += '<circle cx="200" cy="150" r="' + (i * 26) + '" fill="none" stroke="' + c + '" stroke-opacity="' + (0.55 - i * 0.08) + '" stroke-width="1.4"/>';
      g += '<circle cx="200" cy="150" r="5" fill="' + c + '"/><circle cx="286" cy="86" r="3" fill="' + c + '" opacity=".8"/><circle cx="122" cy="72" r="2.4" fill="#fff" opacity=".55"/>';
    } else if (cat === 'inventions') {
      for (var x = 0; x <= 400; x += 25) g += '<line x1="' + x + '" y1="0" x2="' + x + '" y2="200" stroke="' + c + '" stroke-opacity=".10" stroke-width="1"/>';
      for (var y = 0; y <= 200; y += 25) g += '<line x1="0" y1="' + y + '" x2="400" y2="' + y + '" stroke="' + c + '" stroke-opacity=".10" stroke-width="1"/>';
      g += '<circle cx="200" cy="110" r="52" fill="none" stroke="' + c + '" stroke-width="2" stroke-opacity=".8"/>' +
           '<circle cx="200" cy="110" r="20" fill="none" stroke="' + c + '" stroke-width="1.6" stroke-opacity=".7"/>';
      for (var a = 0; a < 12; a++) { var ang = a * Math.PI / 6; g += '<line x1="' + (200 + Math.cos(ang) * 52) + '" y1="' + (110 + Math.sin(ang) * 52) + '" x2="' + (200 + Math.cos(ang) * 66) + '" y2="' + (110 + Math.sin(ang) * 66) + '" stroke="' + c + '" stroke-width="2" stroke-opacity=".6"/>'; }
    } else if (cat === 'websites') {
      g += '<circle cx="200" cy="108" r="62" fill="none" stroke="' + c + '" stroke-width="1.8" stroke-opacity=".8"/>' +
           '<ellipse cx="200" cy="108" rx="26" ry="62" fill="none" stroke="' + c + '" stroke-width="1.2" stroke-opacity=".55"/>' +
           '<ellipse cx="200" cy="108" rx="62" ry="22" fill="none" stroke="' + c + '" stroke-width="1.2" stroke-opacity=".55"/>' +
           '<line x1="138" y1="108" x2="262" y2="108" stroke="' + c + '" stroke-width="1.2" stroke-opacity=".45"/>' +
           '<circle cx="248" cy="70" r="4" fill="' + c + '"/><circle cx="160" cy="140" r="3" fill="#fff" opacity=".6"/>';
    } else if (cat === 'history') {
      g += '<circle cx="200" cy="120" r="58" fill="none" stroke="' + c + '" stroke-width="1.8" stroke-opacity=".75"/>' +
           '<circle cx="200" cy="120" r="44" fill="none" stroke="' + c + '" stroke-width="1" stroke-opacity=".4"/>' +
           '<line x1="200" y1="120" x2="200" y2="78" stroke="' + c + '" stroke-width="2.4" stroke-linecap="round"/>' +
           '<line x1="200" y1="120" x2="232" y2="136" stroke="' + c + '" stroke-width="2.4" stroke-linecap="round"/>' +
           '<circle cx="200" cy="120" r="4" fill="' + c + '"/>';
      for (var k = 0; k < 12; k++) { var a2 = k * Math.PI / 6; g += '<circle cx="' + (200 + Math.cos(a2) * 58) + '" cy="' + (120 + Math.sin(a2) * 58) + '" r="1.6" fill="' + c + '" opacity=".7"/>'; }
    } else if (cat === 'tools') {
      for (var r = 0; r < 3; r++) for (var q = 0; q < 6; q++) {
        var cx = 90 + q * 45 + (r % 2 ? 22 : 0), cy = 60 + r * 45;
        g += '<polygon points="' + [0,1,2,3,4,5].map(function (i) { var aa = Math.PI/3*i; return (cx+Math.cos(aa)*14).toFixed(1)+','+(cy+Math.sin(aa)*14).toFixed(1); }).join(' ') + '" fill="none" stroke="' + c + '" stroke-opacity=".45" stroke-width="1.2"/>';
      }
    } else if (cat === 'oss') {
      g += '<path d="M60 160 C110 160 110 100 160 100 C210 100 210 60 260 60 C310 60 310 110 350 110" fill="none" stroke="' + c + '" stroke-width="1.8" stroke-opacity=".75"/>' +
           '<path d="M160 100 C200 100 200 150 250 150" fill="none" stroke="' + c + '" stroke-width="1.4" stroke-opacity=".45"/>';
      [[60,160],[160,100],[260,60],[350,110],[250,150]].forEach(function (pt) { g += '<circle cx="' + pt[0] + '" cy="' + pt[1] + '" r="5" fill="' + c + '"/>'; });
    } else if (cat === 'data') {
      var hs = [40, 78, 56, 96, 66, 118, 84];
      hs.forEach(function (h, i) { g += '<rect x="' + (88 + i * 32) + '" y="' + (170 - h) + '" width="18" height="' + h + '" rx="3" fill="' + c + '" fill-opacity="' + (0.25 + i * 0.08) + '"/>'; });
      g += '<line x1="80" y1="170" x2="322" y2="170" stroke="' + c + '" stroke-opacity=".5" stroke-width="1.4"/>';
    } else if (cat === 'eng') {
      g += '<path d="M70 165 L150 55 L230 165 Z" fill="none" stroke="' + c + '" stroke-width="1.8" stroke-opacity=".7"/>' +
           '<path d="M150 55 L310 120 L230 165" fill="none" stroke="' + c + '" stroke-width="1.6" stroke-opacity=".5"/>' +
           '<line x1="70" y1="165" x2="330" y2="165" stroke="' + c + '" stroke-width="2" stroke-opacity=".6"/>';
      [[70,165],[150,55],[230,165],[310,120]].forEach(function (p2) { g += '<circle cx="' + p2[0] + '" cy="' + p2[1] + '" r="4" fill="' + c + '"/>'; });
    } else if (cat === 'human') {
      g += '<path d="M60 170 C120 170 120 120 180 120 C240 120 240 70 300 70" fill="none" stroke="' + c + '" stroke-width="2" stroke-dasharray="4 7" stroke-opacity=".8"/>' +
           '<circle cx="300" cy="70" r="9" fill="none" stroke="' + c + '" stroke-width="2"/>' +
           '<circle cx="60" cy="170" r="5" fill="' + c + '"/>';
    } else {
      for (var bi = 0; bi < 9; bi++) {
        var bx = 96 + (bi % 3) * 72, byy = 46 + Math.floor(bi / 3) * 44;
        g += '<rect x="' + bx + '" y="' + byy + '" width="56" height="32" rx="6" fill="none" stroke="' + c + '" stroke-opacity="' + (bi % 2 ? .35 : .65) + '" stroke-width="1.4"/>';
      }
    }
    return head + g + '</svg>';
  }

  /* ---------- deck ---------- */
  function remaining() { return DATA.filter(function (d) { return (S.cat === 'all' || d.cat === S.cat) && S.seen.indexOf(d.id) === -1; }); }
  function buildDeck() { S.deck = shuffle(remaining().map(function (d) { return d.id; })); S.idx = -1; }
  function current() { return S.deck[S.idx] ? byId(S.deck[S.idx]) : null; }

  function show(dir) {
    var d = current();
    var slot = $('#cardSlot');
    if (!d) { renderEmpty(); updateBar(); return; }
    if (S.seen.indexOf(d.id) === -1) { S.seen.push(d.id); save(); }
    stopSpeech();
    slot.innerHTML = '';
    slot.appendChild(renderCard(d, dir));
    updateBar();
    updateMeta();
    try { history.replaceState(null, '', '#/d/' + d.id); } catch (e) {}
  }

  function next() {
    if (S.idx + 1 < S.deck.length) { S.idx++; show('next'); }
    else { renderEmpty(); updateBar(); }
  }
  function prev() {
    if (S.idx > 0) { S.idx--; show('prev'); }
  }
  function surprise() {
    if (S.idx + 1 < S.deck.length) { S.idx++; show('next'); return; }
    buildDeck();
    if (!S.deck.length) { renderEmpty(); updateBar(); return; }
    S.idx = Math.floor(Math.random() * S.deck.length);
    show('next');
  }

  /* ---------- card ---------- */
  function hasArabic(t) { return /[\u0600-\u06FF]/.test(t || ''); }
  function splitName(name) {
    var parts = String(name).split('—').map(function (s) { return s.trim(); }).filter(Boolean);
    if (parts.length < 2) return { title: parts[0] || '', tag: '' };
    /* العنوان العربي الأول: لو الجزء الأول لاتيني والجزء التاني عربي، نبدّلهم */
    if (!hasArabic(parts[0]) && hasArabic(parts[1])) return { title: parts[1], tag: parts[0] };
    return { title: parts[0], tag: parts.slice(1).join(' — ') };
  }
  function firstSentence(t) {
    if (!t) return '';
    var s = String(t).replace(/\s+/g, ' ').trim();
    var inQ = false, out = '';
    for (var i = 0; i < s.length; i++) {
      var ch = s[i];
      if (ch === '«') inQ = true;
      if (ch === '»') inQ = false;
      out += ch;
      if (!inQ && (ch === '.' || ch === '!' || ch === '؟') && out.trim().length > 14) break;
    }
    out = out.trim();
    if (out.length > 150) {
      out = out.slice(0, 147);
      var cut = out.lastIndexOf(' ');
      out = (cut > 80 ? out.slice(0, cut) : out) + '…';
    }
    return out;
  }

  function renderCard(d, dir) {
    var card = el('article', 'card' + (dir === 'prev' ? ' slide-prev' : dir === 'next' ? ' slide-next' : ''));
    var nm = splitName(d.name);

    var artBox = el('div', 'art');
    artBox.innerHTML = art(d.cat);
    var tag = el('span', 'cat-tag', CAT_LABEL[d.cat] || '');
    artBox.appendChild(tag);
    card.appendChild(artBox);

    var face = el('div', 'face');
    face.appendChild(el('h1', null, nm.title));
    if (nm.tag) face.appendChild(el('p', 'tag', nm.tag));
    face.appendChild(el('p', 'one', firstSentence(d.hook)));

    var acts = el('div', 'face-actions');
    var moreBtn = el('button', 'btn more', 'اقرأ أكتر');
    moreBtn.type = 'button';
    acts.appendChild(moreBtn);

    var listenBtn = el('button', 'btn listen', 'اسمعها');
    listenBtn.type = 'button';
    if (!speechAvailable()) listenBtn.hidden = true;
    acts.appendChild(listenBtn);

    var saveBtn = el('button', 'btn' + (S.saved.indexOf(d.id) > -1 ? ' on' : ''), S.saved.indexOf(d.id) > -1 ? 'محفوظة ✓' : 'حفظ');
    saveBtn.type = 'button';
    acts.appendChild(saveBtn);
    face.appendChild(acts);
    card.appendChild(face);

    /* التفاصيل */
    var detail = el('div', 'detail');
    detail.hidden = true;
    [['إيه هي بالظبط؟', d.what], ['إزاي بتشتغل وليه مهمة؟', d.how], ['ليه معظم الناس مايعرفوهاش؟', d.why]]
      .forEach(function (row) {
        if (!row[1]) return;
        detail.appendChild(el('h3', null, row[0]));
        detail.appendChild(el('p', null, row[1]));
      });

    if (d.explore) {
      var ex = el('div', 'explore');
      ex.appendChild(el('h3', null, 'جرّبها بنفسك — ' + d.explore.label));
      var ol = el('ol');
      (d.explore.steps || []).forEach(function (st) { ol.appendChild(el('li', null, st)); });
      ex.appendChild(ol);
      if (d.explore.url) {
        var shortLabel = d.explore.label.length > 30 ? d.explore.label.slice(0, 28) + '…' : d.explore.label;
        var a = el('a', 'go', 'افتح: ' + shortLabel);
        a.href = d.explore.url; a.target = '_blank'; a.rel = 'noopener noreferrer'; a.title = d.explore.label;
        ex.appendChild(a);
      }
      detail.appendChild(ex);
    }

    var srcBox = el('div', 'sources');
    srcBox.appendChild(el('h3', null, 'المصادر (' + ar((d.sources || []).length) + ')'));
    (d.sources || []).forEach(function (s) {
      var a = el('a', 'src');
      a.href = s.u; a.target = '_blank'; a.rel = 'noopener noreferrer';
      var tt = el('span', 't', s.t);
      if (!/[\u0600-\u06FF]/.test(s.t)) tt.setAttribute('dir', 'ltr');
      a.appendChild(tt);
      var m = el('span', 'm', (s.p || '') + (s.d ? ' · ' + s.d : ''));
      a.appendChild(m);
      srcBox.appendChild(a);
    });
    detail.appendChild(srcBox);

    var v = el('div', 'verify' + (d.tested ? ' full' : ''));
    v.innerHTML = '<b>' + (d.tested ? 'متحقق منها بالكامل' : 'المصادر مفتوحة ومُتحقَّق منها') + '</b> — آخر تحقق: ' + CHECKED_AT + '.<br>';
    v.appendChild(document.createTextNode(d.tested
      ? 'المصادر الرئيسية اتفتحت واتقرأت، والشرح مطابق لها، والخطوة العملية اتأكد إنها شغالة (أداة بتفتح، أو استعلام بيرجع نتيجة).'
      : 'كل المصادر بتفتح، والشرح مبني على محتواها؛ الخطوة العملية مبنية على تعليمات المصدر.'));
    if (d.tested_note) {
      var note = el('div', null, 'ملاحظة التحقق: ' + d.tested_note);
      note.style.marginTop = '6px'; note.style.opacity = '.85';
      v.appendChild(note);
    }
    detail.appendChild(v);

    var dacts = el('div', 'detail-actions');
    var rel = d.related && d.related.length ? byId(d.related[0]) : null;
    if (rel) {
      var bRel = el('button', 'btn', 'اكتشاف مرتبط: ' + splitName(rel.name).title);
      bRel.type = 'button';
      bRel.onclick = function () { jumpTo(rel.id); };
      dacts.appendChild(bRel);
    }
    var triedBtn = el('button', 'btn' + (S.tried.indexOf(d.id) > -1 ? ' on' : ''), S.tried.indexOf(d.id) > -1 ? 'جربتها ✓' : 'علّم إنك جربتها');
    triedBtn.type = 'button';
    triedBtn.onclick = function () {
      var i = S.tried.indexOf(d.id);
      if (i > -1) { S.tried.splice(i, 1); toast('اتشالت علامة التجربة'); }
      else { S.tried.push(d.id); toast('تمام — اتسجلت إنك جربتها'); }
      save();
      triedBtn.classList.toggle('on', S.tried.indexOf(d.id) > -1);
      triedBtn.textContent = S.tried.indexOf(d.id) > -1 ? 'جربتها ✓' : 'علّم إنك جربتها';
    };
    dacts.appendChild(triedBtn);
    detail.appendChild(dacts);
    card.appendChild(detail);

    moreBtn.onclick = function () {
      detail.hidden = !detail.hidden;
      moreBtn.textContent = detail.hidden ? 'اقرأ أكتر' : 'اقفل التفاصيل';
      if (!detail.hidden) setTimeout(function () { card.scrollIntoView({ behavior: 'smooth', block: 'start' }); }, 30);
    };
    listenBtn.onclick = function () { speak(d, listenBtn); };
    saveBtn.onclick = function () {
      var i = S.saved.indexOf(d.id);
      if (i > -1) { S.saved.splice(i, 1); toast('اتشالت من المحفوظات'); }
      else { S.saved.push(d.id); toast('اتحفظت'); }
      save(); updateMeta();
      saveBtn.classList.toggle('on', S.saved.indexOf(d.id) > -1);
      saveBtn.textContent = S.saved.indexOf(d.id) > -1 ? 'محفوظة ✓' : 'حفظ';
    };

    attachSwipe(card);
    return card;
  }

  function jumpTo(id) {
    var pos = S.deck.indexOf(id);
    if (pos > -1) { S.idx = pos; show('next'); return; }
    S.deck.splice(S.idx + 1, 0, id);
    S.idx = S.idx + 1;
    show('next');
  }

  function renderEmpty() {
    var slot = $('#cardSlot');
    slot.innerHTML = '';
    var box = el('div', 'empty');
    if (S.cat === 'all') {
      box.appendChild(el('b', null, 'خلصت كل الاكتشافات'));
      box.appendChild(document.createTextNode('شفت ' + ar(DATA.length) + ' اكتشاف من ' + ar(DATA.length) + '. تقدر تصفّر السجل وتلف تاني.'));
      var b = el('button', 'ghost-btn', 'صفّر السجل وابدأ من الأول');
      b.type = 'button'; b.onclick = resetHistory; box.appendChild(b);
    } else {
      box.appendChild(el('b', null, 'خلصت اكتشافات «' + CAT_LABEL[S.cat] + '»'));
      box.appendChild(document.createTextNode('شفت كل اللي في التصنيف ده. جرّب تصنيف تاني.'));
      var b2 = el('button', 'ghost-btn', 'كل التصنيفات');
      b2.type = 'button';
      b2.onclick = function () { S.cat = 'all'; renderChips(); buildDeck(); next(); };
      box.appendChild(b2);
    }
    slot.appendChild(box);
  }

  function updateBar() {
    var total = S.deck.length;
    var pos = S.idx + 1;
    $('#counter').textContent = total ? ar(pos) + ' من ' + ar(total) : '٠ من ' + ar(total);
    $('#progressFill').style.width = total ? Math.round(pos / total * 100) + '%' : '0%';
    $('#prevBtn').disabled = S.idx <= 0;
    $('#nextBtn').disabled = !total || S.idx + 1 >= total;
  }

  /* ---------- swipe ---------- */
  function attachSwipe(card) {
    var sx = 0, sy = 0, dx = 0, active = false;
    card.addEventListener('pointerdown', function (e) {
      if (e.target.closest('button, a')) return;
      active = true; sx = e.clientX; sy = e.clientY; dx = 0;
      card.style.transition = 'none';
    });
    card.addEventListener('pointermove', function (e) {
      if (!active) return;
      dx = e.clientX - sx;
      var dy = e.clientY - sy;
      if (Math.abs(dy) > Math.abs(dx)) return;
      card.style.transform = 'translateX(' + (dx * 0.6) + 'px)';
      card.style.opacity = String(Math.max(0.6, 1 - Math.abs(dx) / 500));
    });
    function end() {
      if (!active) return;
      active = false;
      card.style.transition = 'transform .2s ease, opacity .2s ease';
      card.style.transform = ''; card.style.opacity = '';
      if (Math.abs(dx) > 60) { if (dx < 0) next(); else prev(); }
      dx = 0;
    }
    card.addEventListener('pointerup', end);
    card.addEventListener('pointercancel', end);
    card.addEventListener('pointerleave', end);
  }

  /* ---------- صوت ---------- */
  var speechOK = ('speechSynthesis' in window) && ('SpeechSynthesisUtterance' in window);
  var arVoice = null, voicesChecked = false;
  function pickVoice() {
    if (!speechOK) return;
    var vs = speechSynthesis.getVoices() || [];
    if (!vs.length) return;
    voicesChecked = true;
    for (var i = 0; i < vs.length; i++) { if (/^ar/i.test(vs[i].lang)) { arVoice = vs[i]; break; } }
    refreshListenButtons();
  }
  function speechAvailable() {
    if (!speechOK) return false;
    if (!voicesChecked) return true;      /* لسه بتحمّل — نعرض الزرار مؤقتًا */
    return !!arVoice;                     /* مفيش صوت عربي → نخفيه بهدوء */
  }
  function refreshListenButtons() {
    var b = document.querySelector('.btn.listen');
    if (b) b.hidden = !speechAvailable();
  }
  if (speechOK) {
    pickVoice();
    if (typeof speechSynthesis.addEventListener === 'function') speechSynthesis.addEventListener('voiceschanged', pickVoice);
    else speechSynthesis.onvoiceschanged = pickVoice;
    /* لو مفيش أي صوت بعد ثانية ونص، يبقى الصوت مش متاح فعلًا — نخفي الزرار بهدوء */
    setTimeout(function () {
      if (!voicesChecked) { voicesChecked = true; arVoice = null; refreshListenButtons(); }
    }, 1500);
  }
  function stopSpeech() { if (speechOK) { try { speechSynthesis.cancel(); } catch (e) {} } }
  function speak(d, btn) {
    if (!speechOK) return;
    if (speechSynthesis.speaking) { stopSpeech(); btn.textContent = 'اسمعها'; return; }
    var nm = splitName(d.name);
    var text = nm.title + '. ' + firstSentence(d.hook) + ' ' + (d.what || '');
    var u = new SpeechSynthesisUtterance(text);
    u.lang = 'ar-EG';
    if (arVoice) u.voice = arVoice;
    u.rate = 0.95;
    u.onend = function () { btn.textContent = 'اسمعها'; };
    u.onerror = function () { btn.textContent = 'اسمعها'; };
    btn.textContent = 'إيقاف';
    speechSynthesis.speak(u);
  }

  /* ---------- تصنيفات / شاشات ---------- */
  function countIn(cat) { return DATA.filter(function (d) { return cat === 'all' || d.cat === cat; }).length; }
  function renderChips() {
    var wrap = $('#chips'); wrap.innerHTML = '';
    CATS.forEach(function (c) {
      if (c.id !== 'all' && countIn(c.id) === 0) return;
      var b = el('button', 'chip' + (S.cat === c.id ? ' on' : ''), c.label);
      b.type = 'button';
      b.setAttribute('aria-pressed', S.cat === c.id ? 'true' : 'false');
      b.onclick = function () { S.cat = c.id; renderChips(); buildDeck(); next(); };
      wrap.appendChild(b);
    });
  }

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
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  function renderSaved() {
    var box = $('#savedList'); box.innerHTML = '';
    $('#savedSub').textContent = S.saved.length
      ? ar(S.saved.length) + ' اكتشاف محفوظ — اضغط على أي واحد تفتحه.'
      : 'لسه ما حفظتش حاجة. اضغط «حفظ» في أي كارت.';
    S.saved.forEach(function (id) {
      var d = byId(id); if (!d) return;
      var row = el('button', 'mini'); row.type = 'button';
      var txt = el('span');
      txt.appendChild(el('span', null, splitName(d.name).title));
      txt.appendChild(el('span', 'm', CAT_LABEL[d.cat] || ''));
      row.appendChild(txt);
      var x = el('span', 'x', '×');
      x.setAttribute('role', 'button'); x.setAttribute('aria-label', 'شيل من المحفوظات');
      x.onclick = function (ev) { ev.stopPropagation(); var i = S.saved.indexOf(id); if (i > -1) S.saved.splice(i, 1); save(); updateMeta(); renderSaved(); };
      row.appendChild(x);
      row.onclick = function () { setView('home'); jumpTo(d.id); };
      box.appendChild(row);
    });
  }

  function renderHistory() {
    var box = $('#historyList'); box.innerHTML = '';
    $('#historySub').textContent = 'شفت ' + ar(S.seen.length) + ' من ' + ar(DATA.length) +
      ' · جربت ' + ar(S.tried.length) + ' · الباقي ' + ar(DATA.length - S.seen.length);
    if (!S.seen.length) { box.appendChild(el('div', 'empty', 'السجل فاضي. ابدأ بالسحب أو «فاجئني».')); return; }
    S.seen.slice().reverse().forEach(function (id) {
      var d = byId(id); if (!d) return;
      var row = el('button', 'mini'); row.type = 'button';
      var txt = el('span');
      txt.appendChild(el('span', null, splitName(d.name).title));
      txt.appendChild(el('span', 'm', (CAT_LABEL[d.cat] || '') + (S.tried.indexOf(id) > -1 ? ' · جربتها' : '')));
      row.appendChild(txt);
      row.appendChild(el('span', 'x', '›'));
      row.onclick = function () { setView('home'); jumpTo(d.id); };
      box.appendChild(row);
    });
  }

  function resetHistory() {
    S.seen = []; save(); buildDeck(); next(); updateMeta(); renderHistory(); toast('السجل اتصفّر');
  }

  function renderAbout() {
    var tested = DATA.filter(function (d) { return d.tested; }).length;
    var srcs = DATA.reduce(function (a, d) { return a + (d.sources || []).length; }, 0);
    var cats = CATS.filter(function (c) { return c.id !== 'all' && countIn(c.id) > 0; }).length;
    var b = $('#aboutBody'); b.innerHTML = '';
    function h3(t) { b.appendChild(el('h3', null, t)); }
    function p(t) { b.appendChild(el('p', null, t)); }

    p('تطبيق بيعرض اكتشافات حقيقية من الإنترنت: ظواهر، اختراعات، مواقع، تجارب، أدوات، قواعد بيانات. كل اكتشاف متحقق منه بمصادره، ومعاه خطوة تعملها بنفسك.');

    var st = el('div', 'stat');
    [[ar(DATA.length), 'اكتشافًا'], [ar(cats), 'تصنيفًا'], [ar(tested), 'متحقق بالكامل'], [ar(srcs), 'مصدرًا']].forEach(function (x) {
      var d = el('div'); d.appendChild(el('b', null, x[0])); d.appendChild(document.createTextNode(x[1])); st.appendChild(d);
    });
    b.appendChild(st);

    h3('إزاي بتقرا');
    p('كل اكتشاف بيظهر كارت: عنوان قصير، وجملة واحدة، وزرار «اقرأ أكتر» بيفتح الشرح الكامل والمصادر والاستكشاف جوه نفس الكارت. تقدر تسحب يمين/شمال أو تستخدم أزرار «التالي» و«السابق»، والعدّاد بيعرض مكانك في الدفعة.');
    p('زرار «اسمعها» بيقرا الكارت بصوت عربي من المتصفح (Web Speech API). لو المتصفح مش بيدعم الصوت العربي، الزرار بيختفي لوحده.');

    h3('إزاي اتبنى الكورس');
    p('الكورس مش توليد آلي. كل اكتشاف اتبحث عنه، والمصادر اتفتحت واتقرأت واحد واحد، والشرح مكتوب من المحتوى اللي في المصدر مش من الذاكرة. المصادر اللي مش بتفتح اتشالت مع الاكتشاف بتاعها. تاريخ آخر تحقق: ' + CHECKED_AT + '.');

    h3('الحدود — اقرأها قبل ما تعتمد على أي حاجة');
    var ul = el('ul');
    [
      'التطبيق ما بيعملش بحث حي. الكورس ثابت ومتحقق منه بتاريخ ' + CHECKED_AT + '، ومفيش محرك بحث متصل بيه.',
      'المواقع بتتغير. لو مصدر أو أداة بقت مش شغالة، ده مش معناه إن الاكتشاف غلط، لكنه معناه إن المصدر محتاج مراجعة.',
      'الاستكشافات اللي فيها تجربة منزلية (زي تجربة مبيمبا) نتيجتها مش مضمونة — وده جزء من الموضوع نفسه.',
      'الاكتشافات المعلّمة «متحقق بالكامل» اتأكد إن خطوة الاستكشاف بتاعتها شغالة؛ الباقي كل مصادره بتفتح والشرح مبني عليها، لكن الخطوة العملية ما اتنفذتش هنا.',
      'الأسعار والخدمات والمواقع بتتغير من غير إشعار، فمفيش ضمان إن كل أداة مجانية هتفضل مجانية.'
    ].forEach(function (t) { ul.appendChild(el('li', null, t)); });
    b.appendChild(ul);

    h3('إزاي تضيف بحث حي بعدين');
    p('فيه ملف اسمه search-adapter.js فيه واجهة جاهزة: لو حطيت مفتاح محرك بحث (Brave Search API أو Google Programmable Search أو SerpAPI)، الأدوات بترجع نتائج كـ«مرشحات غير متحققة» بس — مش اكتشافات.');
    b.appendChild(el('code', null, "window.SearchAdapter.status()  // {enabled:false, reason:'no key'}"));

    h3('الخصوصية');
    p('كل حاجة محفوظة على جهازك (المحفوظات والسجل) — مفيش حساب، مفيش تتبع، مفيش سيرفر بيستقبل بياناتك. التطبيق بيشتغل من غير إنترنت بعد أول تحميل.');
  }

  function updateMeta() {
    var testedN = DATA.filter(function (d) { return d.tested; }).length;
    var meta = $('#topMeta');
    meta.innerHTML = '';
    var b1 = document.createElement('b'); b1.textContent = ar(DATA.length) + ' اكتشافًا';
    meta.appendChild(b1);
    meta.appendChild(document.createTextNode(' · ' + ar(testedN) + ' متحقق بالكامل · آخر تحقق ' + CHECKED_AT));
    var badge = $('#savedBadge');
    if (S.saved.length) { badge.hidden = false; badge.textContent = ar(S.saved.length); } else badge.hidden = true;
    var note = $('#heroNote');
    if (note) {
      var left = remaining().length;
      note.textContent = left ? 'فاضل ' + ar(left) + ' في ' + (S.cat === 'all' ? 'كل التصنيفات' : '«' + CAT_LABEL[S.cat] + '»')
        : 'خلصت اللي في التصنيف ده — صفّر السجل أو غيّر التصنيف.';
    }
  }

  var toastTimer = null;
  function toast(msg) {
    var t = document.querySelector('.toast'); if (t) t.remove();
    t = el('div', 'toast', msg); document.body.appendChild(t);
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { t.remove(); }, 1900);
  }

  function boot() {
    renderChips(); updateMeta(); buildDeck();

    $('#nextBtn').addEventListener('click', next);
    $('#prevBtn').addEventListener('click', prev);
    $('#surprise').addEventListener('click', surprise);
    document.querySelectorAll('.tab').forEach(function (t) {
      t.addEventListener('click', function () { setView(t.getAttribute('data-view')); });
    });
    $('#resetHistory').addEventListener('click', resetHistory);
    document.addEventListener('keydown', function (e) {
      if (document.activeElement && /input|textarea/i.test(document.activeElement.tagName)) return;
      if (e.key === 'ArrowLeft') next();
      if (e.key === 'ArrowRight') prev();
    });

    var hash = location.hash || '';
    if (hash.indexOf('#/d/') === 0) {
      var d = byId(hash.slice(4));
      if (d) { S.cat = 'all'; renderChips(); buildDeck(); jumpTo(d.id); }
      else next();
    } else if (hash === '#/saved') { setView('saved'); }
    else if (hash === '#/history') { setView('history'); }
    else if (hash === '#/about') { setView('about'); }
    else next();

    if ('serviceWorker' in navigator) {
      window.addEventListener('load', function () { navigator.serviceWorker.register('sw.js').catch(function () {}); });
    }
  }
  document.addEventListener('DOMContentLoaded', boot);
})();
