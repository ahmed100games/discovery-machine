/* ------------------------------------------------------------------
   search-adapter.js
   مسار موثّق لمحرك بحث حقيقي — غير مفعّل، ومش بيدّعي إنه مفعّل.

   التطبيق بيشتغل على كورس متحقق منه في data.js. الملف ده بيوصف
   إزاي تضيف بحث حي بعدين، وبيمنع أي مسار بيحوّل نتيجة بحث لاكتشاف
   من غير تحقق بشري من المصدر.

   الاستخدام:
     window.SearchAdapter.configure({ engine:'brave', key:'...' });
     await window.SearchAdapter.search('strange scientific phenomena');
     // → [{title, url, snippet, verified:false}, ...]  ← مرشحات فقط

   ملاحظة أمنية: أي مفتاح بتحطه هنا بيتحفظ في localStorage على
   الجهاز، وبيتبعت من المتصفح مباشرة لمحرك البحث. لو عايز مفتاح
   مخفي، لازم تعمل وسيط (proxy) على سيرفر بتاعك — التطبيق ثابت
   (static) ومفيش سيرفر.
------------------------------------------------------------------ */
(function () {
  'use strict';
  var KEY = 'rdm.search.v1';
  var cfg = null;
  try { cfg = JSON.parse(localStorage.getItem(KEY) || 'null'); } catch (e) { cfg = null; }

  var ENGINES = {
    brave: {
      url: function (q) { return 'https://api.search.brave.com/res/v1/web/search?q=' + encodeURIComponent(q) + '&count=10'; },
      headers: function (k) { return { 'Accept': 'application/json', 'X-Subscription-Token': k }; },
      parse: function (j) {
        return ((j.web && j.web.results) || []).map(function (r) {
          return { title: r.title, url: r.url, snippet: r.description };
        });
      }
    },
    google_cse: {
      url: function (q) {
        return 'https://www.googleapis.com/customsearch/v1?q=' + encodeURIComponent(q) +
          '&key=' + encodeURIComponent(cfg.key) + '&cx=' + encodeURIComponent(cfg.cx || '');
      },
      headers: function () { return { 'Accept': 'application/json' }; },
      parse: function (j) {
        return (j.items || []).map(function (r) {
          return { title: r.title, url: r.link, snippet: r.snippet };
        });
      }
    },
    serpapi: {
      url: function (q) {
        return 'https://serpapi.com/search.json?engine=google&q=' + encodeURIComponent(q) +
          '&api_key=' + encodeURIComponent(cfg.key);
      },
      headers: function () { return { 'Accept': 'application/json' }; },
      parse: function (j) {
        return (j.organic_results || []).map(function (r) {
          return { title: r.title, url: r.link, snippet: r.snippet };
        });
      }
    }
  };

  var api = {
    /* هل فيه محرك بحث متصل؟ */
    status: function () {
      if (!cfg || !cfg.key || !cfg.engine) {
        return { enabled: false, reason: 'no key', note: 'التطبيق شغال على الكورس المتحقق منه بس. مفيش بحث حي.' };
      }
      return { enabled: true, engine: cfg.engine, note: 'البحث بيرجع مرشحات غير متحققة — مش اكتشافات.' };
    },
    configure: function (o) {
      cfg = { engine: o.engine, key: o.key, cx: o.cx || '' };
      localStorage.setItem(KEY, JSON.stringify(cfg));
      return api.status();
    },
    clear: function () { cfg = null; localStorage.removeItem(KEY); return api.status(); },

    /* بيرجع مرشحات. كل نتيجة verified:false دايمًا — التحقق بيحصل بشريًا
       (فتح المصدر وقراءته) قبل ما تتحول لاكتشاف في data.js. */
    search: async function (q) {
      var s = api.status();
      if (!s.enabled) throw new Error('مفيش محرك بحث متصل (' + s.reason + ')');
      var eng = ENGINES[cfg.engine];
      if (!eng) throw new Error('محرك غير معروف: ' + cfg.engine);
      var res = await fetch(eng.url(q), { headers: eng.headers(cfg.key) });
      if (!res.ok) throw new Error('المحرك رد بـ' + res.status);
      var items = eng.parse(await res.json());
      return items.map(function (r) {
        return { title: r.title, url: r.url, snippet: r.snippet, verified: false };
      });
    }
  };

  window.SearchAdapter = api;
})();
