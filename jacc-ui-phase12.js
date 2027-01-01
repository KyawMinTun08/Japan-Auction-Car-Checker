/* JACC Phase 1+2 UI — additive layer.
   - Language toggle (Myanmar / English / Chinese) for main UI labels only.
     Long payment/legal text is intentionally left untouched.
   - Bottom-nav active state, grade badges, compare 2-3 cars from loaded data.
   No backend calls. Existing functions/IDs are not modified. */
(function () {
  'use strict';

  var I18N = {
    my: { home:'Home', cars:'Cars', search:'Search', member:'Member', more:'More',
      dashboard:'Dashboard', explorer:'Explorer', pricing:'Pricing', chassis:'Chassis',
      trends:'Trends', locations:'Locations', compare:'နှိုင်းယှဉ်ရန်', selected:'စီး ရွေးထားတယ်',
      need:'နှိုင်းယှဉ်ဖို့ ကား 2 စီး ရွေးပါ', max:'အများဆုံး 3 စီးပဲ ရွေးလို့ရတယ်',
      close:'ပိတ်ရန်', compareTitle:'ကားနှိုင်းယှဉ်ရန်', grade:'Grade' },
    en: { home:'Home', cars:'Cars', search:'Search', member:'Member', more:'More',
      dashboard:'Dashboard', explorer:'Explorer', pricing:'Pricing', chassis:'Chassis',
      trends:'Trends', locations:'Locations', compare:'Compare', selected:'cars selected',
      need:'Select 2 cars to compare', max:'Select up to 3 cars',
      close:'Close', compareTitle:'Compare cars', grade:'Grade' },
    zh: { home:'首页', cars:'车辆', search:'搜索', member:'会员', more:'更多',
      dashboard:'仪表盘', explorer:'车辆浏览', pricing:'价格', chassis:'车架号',
      trends:'趋势', locations:'地点', compare:'对比', selected:'辆已选',
      need:'请选择2辆车进行对比', max:'最多选择3辆车',
      close:'关闭', compareTitle:'车辆对比', grade:'等级' }
  };
  /* Exact-text label map for existing nav/tab headings (short labels only). */
  var LABELS = {
    'Dashboard':'dashboard', 'Explorer':'explorer', 'Pricing':'pricing',
    'Chassis Lookup':'chassis', 'Chassis':'chassis', 'Trends':'trends',
    'Member Account':'member', 'Locations':'locations', 'Home':'home',
    'Cars':'cars', 'Search':'search', 'Member':'member', 'More':'more'
  };
  var lang = 'my';
  try { lang = localStorage.getItem('jacc_lang') || 'my'; } catch (e) {}
  if (!I18N[lang]) lang = 'my';
  function t(k) { return (I18N[lang] && I18N[lang][k]) || I18N.en[k] || k; }

  function applyLang() {
    document.documentElement.lang = lang === 'zh' ? 'zh' : (lang === 'en' ? 'en' : 'my');
    document.querySelectorAll('[data-jacc-i18n]').forEach(function (el) {
      el.textContent = t(el.getAttribute('data-jacc-i18n'));
    });
    document.querySelectorAll('.jacc-lang button').forEach(function (b) {
      b.classList.toggle('on', b.getAttribute('data-lang') === lang);
    });
    updateTray();
  }
  function setLang(l) {
    if (!I18N[l]) return;
    lang = l;
    try { localStorage.setItem('jacc_lang', l); } catch (e) {}
    applyLang();
  }
  function langSwitcher(extraClass) {
    var wrap = document.createElement('div');
    wrap.className = 'jacc-lang' + (extraClass ? ' ' + extraClass : '');
    wrap.setAttribute('role', 'group');
    wrap.setAttribute('aria-label', 'Language');
    [['my','မြန်မာ'],['en','EN'],['zh','中文']].forEach(function (pair) {
      var b = document.createElement('button');
      b.type = 'button'; b.textContent = pair[1];
      b.setAttribute('data-lang', pair[0]);
      b.addEventListener('click', function () { setLang(pair[0]); });
      wrap.appendChild(b);
    });
    return wrap;
  }
  function tagLabels() {
    document.querySelectorAll('.nav-item,.tab,.mobile-nav-item span:last-child').forEach(function (el) {
      if (el.getAttribute('data-jacc-i18n')) return;
      var text = (el.textContent || '').replace(/[^\p{L}\p{N} ]/gu, '').trim();
      /* Nav items contain icon + label; match on the label portion. */
      Object.keys(LABELS).forEach(function (label) {
        if (text === label || text.endsWith(' ' + label) || text.endsWith(label)) {
          /* Only tag leaf label spans to avoid wiping icons/badges. */
          if (el.children.length === 0) el.setAttribute('data-jacc-i18n', LABELS[label]);
        }
      });
    });
  }

  /* ---- Compare (Phase 2, existing loaded data only) ---- */
  var selected = new Map(); /* chassis -> car snapshot */
  function carsData() {
    try { return Array.isArray(allCars) ? allCars : []; } catch (e) { return []; }
  }
  function findCar(chassis) {
    return carsData().find(function (c) {
      return String(c.chassis || '').toUpperCase() === String(chassis || '').toUpperCase();
    }) || null;
  }
  function gradeClass(g) {
    var s = String(g || '').trim().toUpperCase();
    if (!s) return 'none';
    if (/^(R|RA|RB|RC)/.test(s)) return 'bad';
    var n = parseFloat(s);
    if (!isNaN(n)) return n >= 4 ? 'good' : (n >= 3.5 ? 'warn' : 'bad');
    if (/^(S|A|B)$/.test(s)) return 'good';
    return 'none';
  }
  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c];
    });
  }
  var tray, modal;
  function buildTrayModal() {
    tray = document.createElement('div');
    tray.className = 'jacc-tray';
    tray.innerHTML = '<span class="jacc-tray-text"></span>' +
      '<button type="button" data-jacc-i18n="compare">Compare</button>';
    tray.querySelector('button').addEventListener('click', showCompare);
    document.body.appendChild(tray);

    modal = document.createElement('div');
    modal.className = 'jacc-modal';
    modal.innerHTML = '<div class="jacc-sheet" role="dialog" aria-modal="true">' +
      '<h2 data-jacc-i18n="compareTitle">Compare cars</h2><div class="jacc-compare-body"></div>' +
      '<button type="button" class="jacc-close" data-jacc-i18n="close">Close</button></div>';
    modal.addEventListener('click', function (e) { if (e.target === modal) modal.classList.remove('on'); });
    modal.querySelector('.jacc-close').addEventListener('click', function () { modal.classList.remove('on'); });
    document.body.appendChild(modal);
  }
  function updateTray() {
    if (!tray) return;
    tray.classList.toggle('on', selected.size > 0);
    var el = tray.querySelector('.jacc-tray-text');
    if (el) el.textContent = selected.size + ' ' + t('selected');
  }
  function showCompare() {
    if (selected.size < 2) {
      if (typeof showToast === 'function') showToast(t('need'), 'warn');
      return;
    }
    var list = Array.from(selected.values());
    var rows = [
      ['Model', function (c) { return c.model; }],
      ['Chassis', function (c) { return c.chassis; }],
      ['Year', function (c) { return c.year > 0 ? c.year : '-'; }],
      [t('grade'), function (c) { return c.auctionGrade || '-'; }],
      ['Price', function (c) { return c.price > 0 ? '฿' + Number(c.price).toLocaleString() : '-'; }],
      ['Color', function (c) { return c.color || '-'; }],
      ['Location', function (c) { return c.location || '-'; }],
      ['Date', function (c) { return c.date || '-'; }]
    ];
    var html = '<table><tr><th></th>' + list.map(function (c) {
      return '<th>' + esc(c.model) + '</th>';
    }).join('') + '</tr>' + rows.map(function (r) {
      return '<tr><td><strong>' + esc(r[0]) + '</strong></td>' +
        list.map(function (c) { return '<td>' + esc(r[1](c)) + '</td>'; }).join('') + '</tr>';
    }).join('') + '</table>';
    modal.querySelector('.jacc-compare-body').innerHTML = html;
    modal.classList.add('on');
  }

  /* Enhance rendered car cards: grade badge + compare checkbox.
     Chassis is read from the existing View button's goLookup('...') handler,
     so no existing markup/function needs to change. */
  function enhanceCards(root) {
    (root || document).querySelectorAll('.car-card:not([data-jacc-enhanced])').forEach(function (card) {
      var btn = card.querySelector('[onclick*="goLookup"]');
      if (!btn) return;
      var m = String(btn.getAttribute('onclick') || '').match(/goLookup\('([^']*)'\)/);
      if (!m) return;
      var chassis = m[1];
      card.setAttribute('data-jacc-enhanced', '1');
      var car = findCar(chassis);
      var body = card.querySelector('.car-body') || card;
      if (car && car.auctionGrade) {
        var badge = document.createElement('span');
        badge.className = 'jacc-grade ' + gradeClass(car.auctionGrade);
        badge.textContent = t('grade') + ' ' + car.auctionGrade;
        var model = body.querySelector('.car-model');
        if (model && model.parentNode) model.parentNode.insertBefore(badge, model.nextSibling);
        else body.appendChild(badge);
      }
      var label = document.createElement('label');
      label.className = 'jacc-compare-check';
      var input = document.createElement('input');
      input.type = 'checkbox';
      input.checked = selected.has(chassis);
      input.setAttribute('aria-label', 'Compare ' + chassis);
      input.addEventListener('change', function () {
        if (input.checked) {
          if (selected.size >= 3) {
            input.checked = false;
            if (typeof showToast === 'function') showToast(t('max'), 'warn');
            return;
          }
          selected.set(chassis, car || { chassis: chassis, model: chassis });
        } else {
          selected.delete(chassis);
        }
        updateTray();
      });
      label.appendChild(input);
      label.appendChild(document.createTextNode(t('compare')));
      body.appendChild(label);
    });
  }

  function init() {
    var actions = document.querySelector('.header-actions');
    if (actions && !actions.querySelector('.jacc-lang')) {
      actions.insertBefore(langSwitcher(''), actions.firstChild);
    }
    var loginCard = document.querySelector('.login-card');
    if (loginCard && !loginCard.querySelector('.jacc-lang')) {
      loginCard.appendChild(langSwitcher('jacc-lang-login'));
    }
    buildTrayModal();
    tagLabels();
    applyLang();
    enhanceCards(document);
    var grid = document.getElementById('carGrid');
    if (grid && window.MutationObserver) {
      new MutationObserver(function () { enhanceCards(grid); })
        .observe(grid, { childList: true });
    }
    /* Deferred heavy sections: charts render only when their tab is opened
       by existing switchTab flow; nothing extra is fetched here. */
  }
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else { init(); }
})();
