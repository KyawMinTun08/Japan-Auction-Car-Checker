/* JACC Phase 3 — additive layer. Client-side only, no backend calls.
   Price insight from loaded allCars, Request-this-car (clipboard + bot),
   saved-search in-page alert check, calculator prefill, member expiry badge.
   Existing functions/IDs/data are not modified. */
(function () {
  'use strict';
  var BOT = 'https://t.me/JapanAuctionCar_Bot';
  var T = {
    my: { insight:'ဈေးနှုန်း သုံးသပ်ချက်', similar:'အလားတူကား', median:'Median', range:'အနိမ့်–အမြင့်',
      last90:'နောက်ဆုံး 90 ရက်', allRecords:'record အားလုံး', yearNear:'year ±2',
      strong:'ခန့်မှန်းချက် အားကောင်း', medium:'ခန့်မှန်းချက် အလယ်အလတ်', weak:'ခန့်မှန်းချက် အားနည်း',
      insufficient:'အလားတူ data မလုံလောက်ပါ — ဈေးခန့်မှန်း မပြပါ',
      request:'ဒီကားကို Request တင်မယ်', calc:'Total cost ခန့်မှန်းရန်',
      estimateNote:'Planning estimate သာဖြစ်ပြီး final quote မဟုတ်ပါ။',
      copied:'Request စာကို copy လုပ်ပြီးပြီ — Bot မှာ paste လုပ်ပါ',
      copyFail:'Request စာကို copy လုပ်ပါ',
      alertToggle:'ကားအသစ် in-page alert', alertNote:'JACC ဖွင့်ချိန်မှာပဲ စစ်ပြမယ် (push notification မဟုတ်ပါ)',
      newMatch:'Saved search နဲ့ ကိုက်တဲ့ ကားအသစ်', cars:'စီး',
      expiry:'Member ကျန်', days:'ရက်', expired:'Member ကုန်ဆုံးပြီ',
      reqNav:'Car Request', reqTitle:'More › ကား Request တင်ရန်',
      reqSub:'ကားတွေ့ပြီးသားဖြစ်ဖြစ်၊ မတွေ့သေးဖြစ်ဖြစ် ဒီကနေ တိုက်ရိုက်တင်နိုင်ပါတယ်။',
      reqFound:'ကားတွေ့ပြီးသား', reqWant:'ကားရှာပေးရန်',
      reqChassis:'Chassis / Model', reqCity:'ပို့ရမယ့်မြို့',
      reqWanted:'လိုချင်တဲ့ကား', reqBudgetCity:'Budget + မြို့',
      reqSubmit:'Telegram Bot မှာ Request တင်ရန် →',
      reqNote:'နှိပ်လိုက်ရင် အချက်အလက် copy ကူးပြီး bot ပွင့်လာမယ်။ Bot ထဲမှာ paste လုပ်ပြီး ပို့ရုံပဲ။',
      reqNeedFound:'Chassis / Model အရင် ထည့်ပါ', reqNeedWant:'လိုချင်တဲ့ကား အရင် ထည့်ပါ' },
    en: { insight:'Price insight', similar:'similar cars', median:'Median', range:'Range',
      last90:'last 90 days', allRecords:'all records', yearNear:'year ±2',
      strong:'Strong estimate', medium:'Medium estimate', weak:'Weak estimate',
      insufficient:'Not enough similar data — no price estimate shown',
      request:'Request this car', calc:'Estimate total cost',
      estimateNote:'Planning estimate only, not a final quote.',
      copied:'Request text copied — paste it in the Bot',
      copyFail:'Copy this request text',
      alertToggle:'New-car in-page alert', alertNote:'Checked when you open JACC (not a push notification)',
      newMatch:'New cars matching your saved search', cars:'cars',
      expiry:'Member', days:'days left', expired:'Membership expired',
      reqNav:'Car Request', reqTitle:'More › Request a car',
      reqSub:'Request a car you found, or tell us the car you want us to find.',
      reqFound:'I found a car', reqWant:'Find me a car',
      reqChassis:'Chassis / Model', reqCity:'Delivery city',
      reqWanted:'Car you want', reqBudgetCity:'Budget + city',
      reqSubmit:'Submit request in Telegram Bot →',
      reqNote:'This copies your request and opens the bot. Paste it there and send.',
      reqNeedFound:'Enter the chassis / model first', reqNeedWant:'Enter the car you want first' },
    zh: { insight:'价格分析', similar:'同类车', median:'中位价', range:'区间',
      last90:'最近90天', allRecords:'全部记录', yearNear:'年份 ±2',
      strong:'估算可靠', medium:'估算中等', weak:'估算较弱',
      insufficient:'同类数据不足 — 不显示价格估算',
      request:'申请这辆车', calc:'估算总费用',
      estimateNote:'仅为预算估算，不是最终报价。',
      copied:'申请文本已复制 — 请粘贴到机器人',
      copyFail:'请复制此申请文本',
      alertToggle:'新车页面内提醒', alertNote:'打开 JACC 时检查（不是推送通知）',
      newMatch:'符合收藏搜索的新车', cars:'辆',
      expiry:'会员剩余', days:'天', expired:'会员已过期',
      reqNav:'申请车辆', reqTitle:'更多 › 申请车辆',
      reqSub:'已找到车辆，或告诉我们您想找的车，都可在此提交。',
      reqFound:'已找到车辆', reqWant:'帮我找车',
      reqChassis:'车架号 / 车型', reqCity:'送达城市',
      reqWanted:'想要的车辆', reqBudgetCity:'预算 + 城市',
      reqSubmit:'在 Telegram 机器人提交 →',
      reqNote:'点击后将复制申请并打开机器人，粘贴后发送即可。',
      reqNeedFound:'请先输入车架号 / 车型', reqNeedWant:'请先输入想要的车辆' }
  };
  function lang() {
    var l = 'my';
    try { l = localStorage.getItem('jacc_lang') || 'my'; } catch (e) {}
    return T[l] ? l : 'my';
  }
  function t(k) { return T[lang()][k] || T.en[k] || k; }
  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c];
    });
  }
  function carsData() { try { return Array.isArray(allCars) ? allCars : []; } catch (e) { return []; } }
  function parseCarDate(s) {
    var str = String(s || '').trim(); if (!str) return null;
    var p = str.split(/[\/\-]/);
    if (p.length === 3 && p[2].length === 4) {
      var d = new Date(+p[2], +p[1] - 1, +p[0]);
      return isNaN(d) ? null : d;
    }
    var d2 = new Date(str); return isNaN(d2) ? null : d2;
  }
  function median(nums) {
    if (!nums.length) return 0;
    var a = nums.slice().sort(function (x, y) { return x - y; });
    var m = Math.floor(a.length / 2);
    return a.length % 2 ? a[m] : Math.round((a[m - 1] + a[m]) / 2);
  }
  /* Pure: price insight for car from list. Never fabricates. */
  function insight(car, list, now) {
    if (!car || !car.model) return { count: 0, level: 'insufficient' };
    var model = String(car.model).trim().toUpperCase();
    var pool = (list || []).filter(function (c) {
      return c && c.price > 0 && String(c.model || '').trim().toUpperCase() === model &&
        String(c.chassis || '').toUpperCase() !== String(car.chassis || '').toUpperCase();
    });
    var basis = 'allRecords';
    if (car.year > 0) {
      var near = pool.filter(function (c) { return c.year > 0 && Math.abs(c.year - car.year) <= 2; });
      if (near.length >= 3) { pool = near; basis = 'yearNear'; }
    }
    var cutoff = (now || Date.now()) - 90 * 86400000;
    var recent = pool.filter(function (c) {
      var d = parseCarDate(c.date); return d && d.getTime() >= cutoff;
    });
    if (recent.length >= 3) { pool = recent; basis += '+last90'; }
    var prices = pool.map(function (c) { return c.price; });
    if (prices.length < 3) return { count: prices.length, level: 'insufficient', basis: basis };
    return {
      count: prices.length, basis: basis,
      median: median(prices),
      min: Math.min.apply(null, prices), max: Math.max.apply(null, prices),
      level: prices.length >= 10 ? 'strong' : (prices.length >= 5 ? 'medium' : 'weak')
    };
  }
  function requestText(car) {
    if (!car) return '/carrequest';
    return ['/carrequest',
      'Model: ' + (car.model || '-'),
      'Year: ' + (car.year > 0 ? car.year : '-'),
      'Chassis: ' + (car.chassis || '-'),
      'Grade: ' + (car.auctionGrade || '-'),
      'Price: ' + (car.price > 0 ? '฿' + Number(car.price).toLocaleString() : '-'),
      'Color: ' + (car.color || '-'),
      'Location: ' + (car.location || '-')].join('\n');
  }
  function toast(msg, type) {
    try { if (typeof showToast === 'function') { showToast(msg, type || 'ok'); return; } } catch (e) {}
    var el = document.createElement('div'); el.className = 'jacc3-toast'; el.textContent = msg;
    document.body.appendChild(el); setTimeout(function () { el.remove(); }, 3200);
  }
  function copyAndOpen(text) {
    function open() { window.open(BOT, '_blank', 'noopener'); }
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(function () { toast(t('copied')); open(); },
        function () { window.prompt(t('copyFail'), text); open(); });
    } else { window.prompt(t('copyFail'), text); open(); }
  }
  function requestCar(car) { copyAndOpen(requestText(car)); }
  /* ---- Request panel under More (sidebar) ---- */
  /* Pure: build /carrequest text. mode 'found'|'want'; returns null if main field empty. */
  function buildRequestText(mode, main, extra) {
    main = String(main || '').trim(); extra = String(extra || '').trim();
    if (!main) return null;
    var lines = ['/carrequest'];
    if (mode === 'want') {
      lines.push('Wanted: ' + main);
      if (extra) lines.push('Budget/City: ' + extra);
    } else {
      lines.push('Chassis/Model: ' + main);
      if (extra) lines.push('City: ' + extra);
    }
    return lines.join('\n');
  }
  function requestPanelHtml(state) {
    state = state || {};
    var mode = state.mode === 'want' ? 'want' : 'found';
    function field(id, label, val, ph) {
      return '<label class="jacc3-req-label" for="' + id + '">' + esc(label) + '</label>' +
        '<input class="jacc3-req-input" id="' + id + '" type="text" value="' + esc(val || '') +
        '" placeholder="' + esc(ph || '') + '" autocomplete="off">';
    }
    return '<div class="jacc3-req-card">' +
      '<h2 class="jacc3-req-title">' + esc(t('reqTitle')) + '</h2>' +
      '<p class="jacc3-req-sub">' + esc(t('reqSub')) + '</p>' +
      '<div class="jacc3-req-modes">' +
      '<button type="button" class="jacc3-req-mode' + (mode === 'found' ? ' on' : '') +
        '" data-jacc3-req-mode="found">' + esc(t('reqFound')) + '</button>' +
      '<button type="button" class="jacc3-req-mode' + (mode === 'want' ? ' on' : '') +
        '" data-jacc3-req-mode="want">' + esc(t('reqWant')) + '</button></div>' +
      '<div data-jacc3-req-pane="found"' + (mode === 'found' ? '' : ' hidden') + '>' +
        field('jacc3ReqFoundMain', t('reqChassis'), state.foundMain, 'GRS210-6007724 · Crown 2014') +
        field('jacc3ReqFoundCity', t('reqCity'), state.foundCity, '') +
        '<button type="button" class="jacc3-req-submit" data-jacc3-req-submit="found">' +
          esc(t('reqSubmit')) + '</button></div>' +
      '<div data-jacc3-req-pane="want"' + (mode === 'want' ? '' : ' hidden') + '>' +
        field('jacc3ReqWantMain', t('reqWanted'), state.wantMain, 'Alphard 2002–2004 · Pearl White · 3.0') +
        field('jacc3ReqWantExtra', t('reqBudgetCity'), state.wantExtra, '') +
        '<button type="button" class="jacc3-req-submit" data-jacc3-req-submit="want">' +
          esc(t('reqSubmit')) + '</button></div>' +
      '<p class="jacc3-req-note">' + esc(t('reqNote')) + '</p></div>';
  }
  function readRequestState(panel) {
    function v(id) { var el = panel.querySelector('#' + id); return el ? el.value : ''; }
    var on = panel.querySelector('[data-jacc3-req-mode].on');
    return { mode: on ? on.getAttribute('data-jacc3-req-mode') : 'found',
      foundMain: v('jacc3ReqFoundMain'), foundCity: v('jacc3ReqFoundCity'),
      wantMain: v('jacc3ReqWantMain'), wantExtra: v('jacc3ReqWantExtra') };
  }
  function wireRequestPanel(panel) {
    panel.querySelectorAll('[data-jacc3-req-mode]').forEach(function (b) {
      b.addEventListener('click', function () {
        var mode = b.getAttribute('data-jacc3-req-mode');
        panel.querySelectorAll('[data-jacc3-req-mode]').forEach(function (x) {
          x.classList.toggle('on', x === b);
        });
        panel.querySelectorAll('[data-jacc3-req-pane]').forEach(function (pane) {
          pane.hidden = pane.getAttribute('data-jacc3-req-pane') !== mode;
        });
      });
    });
    panel.querySelectorAll('[data-jacc3-req-submit]').forEach(function (b) {
      b.addEventListener('click', function () {
        var mode = b.getAttribute('data-jacc3-req-submit');
        var st = readRequestState(panel);
        var main = mode === 'want' ? st.wantMain : st.foundMain;
        var extra = mode === 'want' ? st.wantExtra : st.foundCity;
        var text = buildRequestText(mode, main, extra);
        if (!text) {
          var input = panel.querySelector(mode === 'want' ? '#jacc3ReqWantMain' : '#jacc3ReqFoundMain');
          if (input) { input.classList.add('invalid'); input.setAttribute('aria-invalid', 'true'); input.focus(); }
          toast(t(mode === 'want' ? 'reqNeedWant' : 'reqNeedFound'), 'err');
          return;
        }
        copyAndOpen(text);
      });
    });
    panel.querySelectorAll('.jacc3-req-input').forEach(function (input) {
      input.addEventListener('input', function () {
        input.classList.remove('invalid'); input.removeAttribute('aria-invalid');
      });
    });
  }
  function openRequest() {
    if (typeof switchTab === 'function') switchTab('request');
    var more = document.querySelector('[data-mobile-more]');
    if (more) { more.classList.add('active'); more.setAttribute('aria-current', 'page'); }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }
  function injectRequest() {
    var sidebar = document.getElementById('sidebar');
    var content = document.querySelector('.content');
    if (!sidebar || !content) return;
    var nav = document.getElementById('nav-request');
    if (!nav) {
      nav = document.createElement('div');
      nav.className = 'nav-item'; nav.id = 'nav-request';
      nav.setAttribute('role', 'button'); nav.setAttribute('tabindex', '0');
      var places = document.getElementById('nav-places');
      if (places && places.parentNode) places.parentNode.insertBefore(nav, places.nextSibling);
      else sidebar.appendChild(nav);
      nav.addEventListener('click', openRequest);
      nav.addEventListener('keydown', function (e) {
        if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); openRequest(); }
      });
    }
    var navLabel = '📩 ' + t('reqNav');
    if (nav.getAttribute('data-lang') !== lang()) {
      nav.innerHTML = '<span class="icon">📩</span><span>' + esc(t('reqNav')) + '</span>';
      nav.setAttribute('data-lang', lang());
      nav.setAttribute('aria-label', navLabel);
    }
    var panel = document.getElementById('tab-request');
    if (!panel) {
      panel = document.createElement('div');
      panel.className = 'tab-content'; panel.id = 'tab-request';
      content.appendChild(panel);
    }
    if (panel.getAttribute('data-lang') !== lang()) {
      var state = panel.querySelector('.jacc3-req-card') ? readRequestState(panel) : {};
      panel.innerHTML = requestPanelHtml(state);
      panel.setAttribute('data-lang', lang());
      wireRequestPanel(panel);
    }
  }
  function openCalc(car) {
    var input = document.getElementById('estimatePrice');
    if (input && car && car.price > 0) {
      input.value = String(car.price);
      input.dispatchEvent(new Event('input', { bubbles: true }));
      input.dispatchEvent(new Event('change', { bubbles: true }));
    }
    try { if (typeof calculateCostEstimate === 'function') calculateCostEstimate(); } catch (e) {}
    var card = document.getElementById('costEstimateCard');
    if (card) card.scrollIntoView({ behavior: 'smooth', block: 'start' });
    toast(t('estimateNote'));
  }
  function currentCar() {
    try { if (typeof currentCarResult !== 'undefined' && currentCarResult) return currentCarResult; } catch (e) {}
    var input = document.getElementById('chassisInput');
    var v = input ? input.value.trim().toUpperCase() : '';
    if (!v) return null;
    return carsData().find(function (c) {
      return String(c.chassis || '').toUpperCase().indexOf(v) !== -1;
    }) || null;
  }
  function fmt(n) { return '฿' + Number(n).toLocaleString(); }
  function panelHtml(car) {
    var ins = insight(car, carsData());
    var body;
    if (ins.level === 'insufficient') {
      body = '<div class="jacc3-meta">' + esc(t('insufficient')) +
        ' (' + ins.count + ' ' + esc(t('similar')) + ')</div>';
    } else {
      var basis = ins.basis.split('+').map(function (b) { return t(b); }).join(' · ');
      body = '<div class="jacc3-grid">' +
        '<div><span>' + esc(t('median')) + '</span><strong>' + fmt(ins.median) + '</strong></div>' +
        '<div><span>' + esc(t('range')) + '</span><strong>' + fmt(ins.min) + '–' + fmt(ins.max) + '</strong></div>' +
        '<div><span>' + esc(t('similar')) + '</span><strong>' + ins.count + '</strong></div></div>' +
        '<div class="jacc3-meta">' + esc(basis) + ' · <span class="jacc3-conf ' + ins.level + '">' +
        esc(t(ins.level)) + '</span></div>';
    }
    return '<div class="jacc3-head">' + esc(t('insight')) + '</div>' + body +
      '<div class="jacc3-actions">' +
      '<button type="button" class="jacc3-btn primary" data-jacc3="request">' + esc(t('request')) + '</button>' +
      '<button type="button" class="jacc3-btn" data-jacc3="calc">' + esc(t('calc')) + '</button></div>' +
      '<div class="jacc3-meta">' + esc(t('estimateNote')) + '</div>';
  }
  function enhanceDetail() {
    var result = document.getElementById('chassisResult');
    if (!result || !result.querySelector('.premium-detail-shell')) return;
    var car = currentCar(); if (!car) return;
    var key = String(car.chassis || '');
    var existing = result.querySelector('.jacc3-panel');
    if (existing && existing.getAttribute('data-chassis') === key &&
        existing.getAttribute('data-lang') === lang()) return;
    if (existing) existing.remove();
    var panel = document.createElement('section');
    panel.className = 'jacc3-panel';
    panel.setAttribute('data-chassis', key);
    panel.setAttribute('data-lang', lang());
    panel.innerHTML = panelHtml(car);
    panel.querySelector('[data-jacc3="request"]').addEventListener('click', function () { requestCar(car); });
    panel.querySelector('[data-jacc3="calc"]').addEventListener('click', function () { openCalc(car); });
    result.appendChild(panel);
  }
  function enhanceCards(root) {
    (root || document).querySelectorAll('.car-card:not([data-jacc3])').forEach(function (card) {
      var btn = card.querySelector('[onclick*="goLookup"]');
      if (!btn) return;
      var m = String(btn.getAttribute('onclick') || '').match(/goLookup\('([^']*)'\)/);
      if (!m) return;
      card.setAttribute('data-jacc3', '1');
      var chassis = m[1];
      var b = document.createElement('button');
      b.type = 'button'; b.className = 'jacc3-btn primary jacc3-card-btn';
      b.textContent = t('request');
      b.setAttribute('data-jacc3-request', chassis);
      b.addEventListener('click', function (ev) {
        ev.stopPropagation();
        var car = carsData().find(function (c) {
          return String(c.chassis || '').toUpperCase() === chassis.toUpperCase();
        }) || { chassis: chassis };
        requestCar(car);
      });
      (card.querySelector('.car-body') || card).appendChild(b);
    });
  }
  /* ---- Saved-search in-page alert (local only) ---- */
  function userKey() {
    try { return String((typeof SESSION !== 'undefined' && SESSION && SESSION.userId) || 'guest'); }
    catch (e) { return 'guest'; }
  }
  function readSaved() {
    try {
      var raw = localStorage.getItem('jacc_saved_searches_v1_' + userKey());
      var list = raw ? JSON.parse(raw) : [];
      return Array.isArray(list) ? list.filter(function (i) { return i && i.filters; }) : [];
    } catch (e) { return []; }
  }
  function matchSaved(car, filters) {
    if (!car || !filters) return false;
    if (filters.model && car.model !== filters.model) return false;
    if (filters.color && car.color !== filters.color) return false;
    if (filters.year && String(car.year) !== String(filters.year)) return false;
    if (filters.loc && car.location !== filters.loc) return false;
    var min = parseInt(filters.priceMin || 0, 10) || 0;
    var max = parseInt(filters.priceMax || 0, 10) || 0;
    if (min && !(car.price >= min)) return false;
    if (max && !(car.price > 0 && car.price <= max)) return false;
    return true;
  }
  function alertOn() {
    try { return localStorage.getItem('jacc_phase3_alert_' + userKey()) === '1'; } catch (e) { return false; }
  }
  function checkAlerts() {
    if (!alertOn()) return 0;
    var saved = readSaved(); if (!saved.length) return 0;
    var lastKey = 'jacc_phase3_alert_last_' + userKey();
    var last = 0;
    try { last = +localStorage.getItem(lastKey) || 0; } catch (e) {}
    if (!last) { /* first enable: start from now, no flood */
      try { localStorage.setItem(lastKey, String(Date.now())); } catch (e) {}
      return 0;
    }
    var seen = {};
    var fresh = carsData().filter(function (car) {
      var d = parseCarDate(car.date);
      if (!d || d.getTime() <= last) return false;
      var id = String(car.chassis || '');
      if (seen[id]) return false;
      var hit = saved.some(function (s) { return matchSaved(car, s.filters); });
      if (hit) seen[id] = 1;
      return hit;
    });
    try { localStorage.setItem(lastKey, String(Date.now())); } catch (e) {}
    if (fresh.length) {
      toast('🔔 ' + t('newMatch') + ': ' + fresh.length + ' ' + t('cars'));
      var card = document.getElementById('savedSearchCard');
      if (card && !card.querySelector('.jacc3-alert-badge')) {
        var badge = document.createElement('div');
        badge.className = 'jacc3-alert-badge';
        badge.textContent = '🔔 ' + t('newMatch') + ': ' + fresh.length + ' ' + t('cars') +
          ' — ' + fresh.slice(0, 3).map(function (c) { return c.model; }).join(', ');
        card.appendChild(badge);
      }
    }
    return fresh.length;
  }
  function injectAlertToggle() {
    var card = document.getElementById('savedSearchCard');
    if (!card || card.querySelector('.jacc3-alert-toggle')) return;
    var wrap = document.createElement('label');
    wrap.className = 'jacc3-alert-toggle';
    var input = document.createElement('input');
    input.type = 'checkbox'; input.checked = alertOn();
    input.addEventListener('change', function () {
      try {
        localStorage.setItem('jacc_phase3_alert_' + userKey(), input.checked ? '1' : '0');
        if (input.checked) localStorage.setItem('jacc_phase3_alert_last_' + userKey(), String(Date.now()));
      } catch (e) {}
      if (input.checked) toast(t('alertNote'));
    });
    var span = document.createElement('span');
    span.innerHTML = '<strong>' + esc(t('alertToggle')) + '</strong><br><small>' + esc(t('alertNote')) + '</small>';
    wrap.appendChild(input); wrap.appendChild(span);
    card.appendChild(wrap);
  }
  /* ---- Member expiry badge ---- */
  function injectExpiry() {
    var daysEl = document.getElementById('memberDetailDays');
    var days = daysEl ? String(daysEl.textContent || '').trim() : '';
    if (!days || days === '—' || isNaN(+days)) return;
    var text = +days > 0 ? (t('expiry') + ' ' + days + ' ' + t('days')) : t('expired');
    ['.header-actions', '.member-status-stack'].forEach(function (sel) {
      var host = document.querySelector(sel);
      if (!host) return;
      var badge = host.querySelector('.jacc3-expiry');
      if (!badge) {
        badge = document.createElement('span');
        badge.className = 'jacc3-expiry';
        host.appendChild(badge);
      }
      badge.textContent = text;
      badge.classList.toggle('urgent', +days <= 7);
    });
  }
  var lastCarsLen = -1;
  function tick() {
    enhanceDetail(); enhanceCards(document); injectAlertToggle(); injectExpiry(); injectRequest();
    var n = carsData().length;
    if (n !== lastCarsLen) { lastCarsLen = n; if (n > 0) checkAlerts(); }
  }
  function init() {
    tick();
    var result = document.getElementById('chassisResult');
    if (result && window.MutationObserver) {
      new MutationObserver(function () { enhanceDetail(); })
        .observe(result, { childList: true });
    }
    document.addEventListener('click', function (e) {
      if (e.target && e.target.closest && e.target.closest('.jacc-lang button')) {
        setTimeout(function () {
          document.querySelectorAll('.jacc3-panel').forEach(function (p) { p.remove(); });
          document.querySelectorAll('[data-jacc3-request]').forEach(function (b) { b.textContent = t('request'); });
          var tg = document.querySelector('.jacc3-alert-toggle');
          if (tg) tg.remove();
          tick();
        }, 60);
      }
    });
    setInterval(tick, 4000);
  }
  window.JACCPhase3 = { insight: insight, requestText: requestText, matchSaved: matchSaved, median: median, buildRequestText: buildRequestText };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();

/* Payment cards: TapX-style redesign of existing KPay/Wave/CB methods.
   Logos are repo assets (assets/payment-logos/*.svg, embedded raster, no hotlink).
   Existing backend QR API + login-only flow untouched. AYA Pay + CB Bank
   Current Special (Bank section) added 2027-01-02 with SSB account data. */
(function () {
  'use strict';
  var PROVIDERS = {
    kpay: { name: 'KBZPay', logo: 'assets/payment-logos/kbzpay.svg' },
    wave: { name: 'WavePay', logo: 'assets/payment-logos/wavepay.svg' },
    cb: { name: 'CB Pay', logo: 'assets/payment-logos/cbpay.svg' },
    aya: { name: 'AYA Pay', logo: 'assets/payment-logos/ayapay.svg' },
    cbspecial: { name: 'CB Bank Current Special', logo: 'assets/payment-logos/cbpay.svg', bank: true }
  };
  var T = {
    my: { account: 'ACCOUNT NAME', scan: 'Scan QR', share: 'Share', copied: 'Copy လုပ်ပြီးပြီ', tap: 'QR ကြည့်ရန် နှိပ်ပါ', bank: 'Bank' },
    en: { account: 'ACCOUNT NAME', scan: 'Scan QR', share: 'Share', copied: 'Copied', tap: 'Tap to view QR', bank: 'Bank' },
    zh: { account: '账户名称', scan: '扫码', share: '分享', copied: '已复制', tap: '点击查看二维码', bank: '银行' }
  };
  function lang() { var l = 'my'; try { l = localStorage.getItem('jacc_lang') || 'my'; } catch (e) {} return T[l] ? l : 'my'; }
  function t(k) { return T[lang()][k] || T.en[k] || k; }
  function methodsFor(container) {
    try {
      if (container.closest && container.closest('#googlePendingOverlay')) return (typeof googlePaymentMethods !== 'undefined' && Array.isArray(googlePaymentMethods)) ? googlePaymentMethods : [];
      return (typeof memberPaymentMethods !== 'undefined' && Array.isArray(memberPaymentMethods)) ? memberPaymentMethods : [];
    } catch (e) { return []; }
  }
  function enhance() {
    document.querySelectorAll('.member-payment-methods').forEach(function (container) {
      container.classList.add('jacc-pay-cards');
      var methods = methodsFor(container);
      container.querySelectorAll('[data-payment-method]').forEach(function (btn) {
        var key = String(btn.getAttribute('data-payment-method') || '').toLowerCase();
        var prov = PROVIDERS[key];
        if (!prov) return;
        btn.classList.add('jacc-pay-card', key);
        var info = methods.find(function (m) { return String(m.key || '').toLowerCase() === key; });
        var acct = info ? (info.owner || info.name || '') : '';
        if (!btn.dataset.jaccPayCard) {
          btn.dataset.jaccPayCard = '1';
          btn.innerHTML = '<span class="jacc-pay-top"><img class="jacc-pay-logo" alt="' + prov.name + ' logo" src="' + prov.logo + '"><span class="jacc-pay-name">' + prov.name + '</span></span>' +
            '<span class="jacc-pay-bottom"><span class="jacc-pay-acct"><small data-jacc-pay-account-label></small><strong data-jacc-pay-account></strong></span><span class="jacc-pay-scan" data-jacc-pay-scan></span></span>';
          btn.addEventListener('click', function () {
            setTimeout(function () {
              var details = container.parentElement && container.parentElement.querySelector('.member-payment-details');
              if (details && !details.hidden && details.scrollIntoView) details.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
            }, 350);
          });
        }
        var label = btn.querySelector('[data-jacc-pay-account-label]');
        var acctEl = btn.querySelector('[data-jacc-pay-account]');
        var scan = btn.querySelector('[data-jacc-pay-scan]');
        if (prov.bank && !btn.previousElementSibling?.classList?.contains('jacc-pay-bank-head')) {
          var head = document.createElement('div');
          head.className = 'jacc-pay-bank-head';
          head.textContent = t('bank');
          container.insertBefore(head, btn);
        }
        if (label) label.textContent = t('account');
        if (acctEl) acctEl.textContent = acct || t('tap');
        if (scan) scan.textContent = t('scan');
      });
    });
    addShare('memberPaymentQrSave', 'member');
    addShare('googlePaymentQrSave', 'google');
  }
  function shareQr(kind) {
    var blob = null, numberEl = null, statusFn = null;
    try {
      if (kind === 'google') { blob = (typeof googlePaymentQrBlob !== 'undefined') ? googlePaymentQrBlob : null; numberEl = document.getElementById('googlePaymentNumber'); statusFn = (typeof setGooglePaymentQrStatus === 'function') ? setGooglePaymentQrStatus : null; }
      else { blob = (typeof memberPaymentQrBlob !== 'undefined') ? memberPaymentQrBlob : null; numberEl = document.getElementById('memberPaymentNumber'); statusFn = (typeof setMemberPaymentQrStatus === 'function') ? setMemberPaymentQrStatus : null; }
    } catch (e) {}
    var number = numberEl ? String(numberEl.textContent || '').trim() : '';
    function fallbackCopy() {
      if (number && number !== '—' && navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(number).then(function () { if (statusFn) statusFn(t('copied'), 'ok'); }).catch(function () {});
      }
    }
    if (blob && navigator.share) {
      var ext = String(blob.type || 'image/jpeg').split('/')[1] || 'jpg';
      var file = null;
      try { file = new File([blob], 'jacc-payment-qr.' + ext, { type: blob.type || 'image/jpeg' }); } catch (e) {}
      if (file && navigator.canShare && navigator.canShare({ files: [file] })) {
        navigator.share({ files: [file], title: 'JACC Payment QR' }).catch(function () {});
        return;
      }
      navigator.share({ title: 'JACC Payment', text: number }).catch(function () { fallbackCopy(); });
      return;
    }
    fallbackCopy();
  }
  function addShare(saveId, kind) {
    var save = document.getElementById(saveId);
    if (!save || !save.parentElement) return;
    var id = saveId + 'Share';
    var btn = document.getElementById(id);
    if (!btn) {
      btn = document.createElement('button');
      btn.type = 'button'; btn.id = id;
      btn.className = 'btn btn-outline btn-sm jacc-pay-share';
      btn.addEventListener('click', function () { shareQr(kind); });
      save.parentElement.insertBefore(btn, save.nextSibling);
    }
    btn.textContent = t('share');
    btn.disabled = !!save.disabled;
  }
  function init() { enhance(); setInterval(enhance, 2000); }
  window.JACCPaymentCards = { enhance: enhance, shareQr: shareQr, providers: PROVIDERS };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
