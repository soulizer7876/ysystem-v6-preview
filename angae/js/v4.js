/* ─────────────────────────────────────────────────────────────────────────────
   별빛 항해록 — 여덟 성좌의 기억 (v4) 연출 레이어
   · 4.5초 영화형 오프닝(자동 소멸 없음 · 탭으로 진입)
   · 팬시 성좌 홈 장식(히어로 키아트 + 성좌 카드 썸네일) — 엔진 renderLobby 뒤에 덧붙인다
   · 44:56 무대 — 주인공 아바타 ↔ 문지기 실시간 반응
   · 보상 "짠!" 리빌(받침대·오라 + 해결/획득/쓰임 + 차임)
   · 2.8초 금빛 빛줄기 이동 + 도착 카드 대등 2버튼
   · 스토리 원문은 app.js 엔진이 그대로 렌더한다. 이 파일은 연출·장식만 담당(문장 생성·삭제 0).
   ───────────────────────────────────────────────────────────────────────────── */
(function () {
  'use strict';

  var V4 = window.ANGAE_V4 = window.ANGAE_V4 || {};
  V4.version = 'starlight-chronicle-v4';

  function $(s, r) { return (r || document).querySelector(s); }
  function $$(s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); }
  function esc(s) { return String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'); }
  function pad2(n) { return n < 10 ? '0' + n : String(n); }
  function reduceMotion() { return !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches); }
  function H() { return (window.ANGAE_ENGINE && window.ANGAE_ENGINE.v4) || null; }
  function ST() { var e = window.ANGAE_ENGINE; return (e && e.state) ? e.state() : null; }
  function PK() { var e = window.ANGAE_ENGINE; return (e && e.pack) ? e.pack() : null; }
  function root() { return document.getElementById('v4-root') || document.body; }
  function lock(on) { document.documentElement.classList.toggle('v4-lock', !!on); }

  /* ── ① 주인공 아바타 계약 ─────────────────────────────────────────────────
     ANGAE_V4.renderHeroAvatar({ img, name, sizePx, fullBody })
     · img  : 투명 PNG Data URL(픽셀 아바타) 또는 이미지 경로 | null → 기본 수채화 여행자
     · name : 이름표(기본 '나') · sizePx : 32~128(0/생략 = 반응형 기본 크기)
     · 호스트(본체 #roomModule iframe · towerAvatarInfo() · Y6_OUR_HOST)가 같은 출처면 자동 연동 */
  var AXIS_ICON = { observe: 'icon_observe.webp', talk: 'icon_talk.webp', action: 'icon_action.webp', wit: 'icon_wit.webp' };
  var AVATAR_DEFAULT = { img: 'img/v4/avatar_wanderer.webp', name: '나', sizePx: 0, fullBody: true, pix: false, stock: true };
  var avatarInfo = null;

  function normAvatar(info) {
    if (!info) return null;
    var img = info.img || null;
    var isData = !!img && /^data:image\//.test(img);
    return {
      img: img || AVATAR_DEFAULT.img,
      name: info.name || AVATAR_DEFAULT.name,
      sizePx: (typeof info.sizePx === 'number' && info.sizePx >= 32) ? Math.min(128, info.sizePx) : 0,
      fullBody: info.fullBody !== false,
      pix: isData,
      stock: !img
    };
  }
  function curAvatar() {
    if (!avatarInfo) {
      avatarInfo = (window.ANGAE_V4_AVATAR && normAvatar(window.ANGAE_V4_AVATAR)) || {
        img: AVATAR_DEFAULT.img, name: AVATAR_DEFAULT.name, sizePx: 0, fullBody: true, pix: false, stock: true
      };
    }
    return avatarInfo;
  }
  V4.renderHeroAvatar = function (info) {
    avatarInfo = normAvatar(info);
    var host = $('#v4-av');
    if (host) host.innerHTML = V4.avatarHtml();
    return V4.currentAvatar();
  };
  V4.currentAvatar = function () {
    var a = curAvatar();
    return { img: a.img, name: a.name, sizePx: a.sizePx || 0, fullBody: a.fullBody, stock: a.stock, pixelated: a.pix };
  };
  V4.avatarHtml = function () {
    var a = curAvatar();
    var st = a.sizePx ? (' style="width:' + a.sizePx + 'px;height:auto"') : '';
    return '<span class="v4-av-ring" aria-hidden="true"></span>' +
      '<img class="v4-av-img' + (a.pix ? ' pix' : '') + '" src="' + esc(a.img) + '" alt="" draggable="false"' + st + '>' +
      '<img class="v4-av-act" id="v4-av-act" alt="" aria-hidden="true" hidden draggable="false">' +
      '<span class="v4-av-name" aria-label="' + esc(a.name) + ' 탐험가">' + esc(a.name) + '</span>';
  };
  function tryHostAvatar() {
    try {
      var A = window.ANGAE || {};
      /* 본체 어댑터 훅(있으면 최우선): ANGAE.adapter.heroAvatar(size) → { img, name, sizePx, fullBody } */
      if (A.adapter && typeof A.adapter.heroAvatar === 'function') {
        var ai = A.adapter.heroAvatar(96);
        if (ai && ai.img) { V4.renderHeroAvatar(ai); return; }
      }
      if (window.parent && window.parent !== window) {
        var p = window.parent, info = null;
        if (typeof p.towerAvatarInfo === 'function') info = p.towerAvatarInfo();
        else if (p.Y6_OUR_HOST && p.Y6_OUR_HOST.avatar && typeof p.Y6_OUR_HOST.avatar.fullAvatar === 'function') {
          info = { img: p.Y6_OUR_HOST.avatar.fullAvatar(96), name: (p.Y6_OUR_HOST.student && p.Y6_OUR_HOST.student.name) || '나', sizePx: 96, fullBody: true };
        }
        if (info && info.img) V4.renderHeroAvatar(info);
      }
    } catch (e) { }
  }

  /* ── ② 오프닝 (4.5초 호흡 · 자동 소멸 금지 · 탭으로 진입) ───────────────── */
  var OPEN_KEY = 'v4_open_seen_v1';
  var openingTimer = null;

  function buildOpening() {
    var el = document.createElement('section');
    el.id = 'v4-open'; el.className = 'v4-open';
    el.setAttribute('role', 'dialog'); el.setAttribute('aria-modal', 'true');
    el.setAttribute('aria-label', '별빛 항해록 — 여덟 성좌의 기억 오프닝');
    var stars = '';
    for (var i = 0; i < 18; i++) {
      stars += '<i style="--x:' + (4 + Math.random() * 92).toFixed(1) + '%;--y:' + (5 + Math.random() * 72).toFixed(1) + '%;--s:' + (2 + Math.random() * 3).toFixed(1) + 'px;--dl:' + (Math.random() * 4).toFixed(1) + 's;--du:' + (2.6 + Math.random() * 2.4).toFixed(1) + 's"></i>';
    }
    el.innerHTML =
      '<div class="v4o-bg" aria-hidden="true"></div>' +
      '<div class="v4o-fog" aria-hidden="true"></div>' +
      '<div class="v4o-stars" aria-hidden="true">' + stars + '</div>' +
      '<div class="v4o-top"><span class="v4o-crumb">✦ 별빛 항해록</span><button type="button" class="v4o-skip" id="v4o-skip">건너뛰기 ›</button></div>' +
      '<div class="v4o-mid">' +
      '<div class="v4o-logo"><img src="img/v4/logo_starlight.webp" alt="별빛 항해록" draggable="false"></div>' +
      '<div class="v4o-sub">여덟 성좌의 기억</div>' +
      '<div class="v4o-div" aria-hidden="true"><i></i><b>✦</b><i></i></div>' +
      '<p class="v4o-tag">잃어버린 별들의 소리를 찾아 떠나는 모험</p>' +
      '<button type="button" class="v4o-cta" id="v4o-go">모험 떠나기 →</button>' +
      '</div>' +
      '<div class="v4o-foot" aria-hidden="true">✦ 여덟 성좌 · 마흔 개의 기억 ✦</div>';
    el.addEventListener('click', function () { closeOpening(); });
    return el;
  }
  function showOpening() {
    var el = document.getElementById('v4-open');
    if (!el) { el = buildOpening(); root().appendChild(el); }
    el.hidden = false; el.classList.remove('out');
    lock(true);
    document.body.classList.add('v4-opening');
  }
  function closeOpening() {
    var el = document.getElementById('v4-open'); if (!el) return;
    try { sessionStorage.setItem(OPEN_KEY, '1'); } catch (e) { }
    el.classList.add('out');
    document.body.classList.remove('v4-opening');
    var finish = function () {
      if (el && el.parentNode) el.parentNode.removeChild(el);
      if (!$('#v4-reward') && !$('#v4-travel')) lock(false);
    };
    if (reduceMotion()) finish(); else setTimeout(finish, 480);
  }
  V4.showOpening = showOpening;
  V4.closeOpening = closeOpening;

  /* ── ③ 성좌 홈 장식 (엔진 renderLobby 뒤) ───────────────────────────────── */
  V4.decorateLobby = function (el) {
    if (!el) return;
    el.classList.add('v4-lobby');
    $$('.cons-tab', el).forEach(function (b) {
      var id = b.getAttribute('data-cons') || '';
      var f = id.indexOf('constellation_') === 0 ? id : ('constellation_' + id);
      var bgp = 'img/constellations/bg_' + f + '.webp' + (window.ANGAE_ASSET_V ? '?v=' + encodeURIComponent(window.ANGAE_ASSET_V) : '');
      var u; try { u = new URL(bgp, document.baseURI).href; } catch (e) { u = bgp; }
      b.style.setProperty('--cbg', 'url("' + u + '")');
    });
    if ($('.v4l-hero', el)) return;
    var A = window.ANGAE || {};
    var P = A.profile ? A.profile() : null;
    var cont = null;
    if (P && P.activeSlot && A.entry) { var e = A.entry(P.activeSlot); if (e && e.enabled !== false) cont = e; }
    var hero = document.createElement('header');
    hero.className = 'v4l-hero';
    hero.innerHTML =
      '<div class="v4l-hero-bg" aria-hidden="true"></div>' +
      '<div class="v4l-hero-in">' +
      '<img class="v4l-logo" src="img/v4/logo_starlight.webp" alt="별빛 항해록 — 여덟 성좌의 기억" draggable="false">' +
      '<div class="v4l-sub">여덟 성좌의 기억</div>' +
      '<p class="v4l-tag">별빛을 따라, 여덟 성좌에 잠든 마흔 개의 이야기를 깨워요</p>' +
      '<div class="v4l-cta">' +
      (cont ? '<button type="button" class="v4l-btn primary" id="v4l-cont">이어서 항해하기 · ' + (String(cont.slot).length < 2 ? '0' + cont.slot : cont.slot) + ' ' + esc(cont.label) + ' →</button>' : '') +
      '<button type="button" class="v4l-btn" id="v4l-open">🎬 오프닝 다시 보기</button>' +
      '</div></div>';
    /* 1화면(성좌 선택) 안 맨 위에 히어로 — 2화면(항해도·테마)에서는 히어로 없이 '← 성좌 선택'부터 */
    var host = $('#lobby-step1', el) || el;
    host.insertBefore(hero, host.firstChild);
    var ob = $('#v4l-open', hero); if (ob) ob.addEventListener('click', function () { showOpening(); });
    var cb = $('#v4l-cont', hero); if (cb) cb.addEventListener('click', function () {
      if (!cont || !A.enter) return;
      cb.disabled = true;
      A.enter(String(cont.slot)).catch(function () { cb.disabled = false; });
    });
  };

  /* ── ④ 무대 반응 (선택지 호버/포커스 → 아바타 기웃 · 행동 아이콘 점등 · 문지기 바운스) ── */
  function bindReactions(el, stage) {
    var avAct = $('#v4-av-act', el);
    var keeper = $('.keeper', el);
    var items = $$('.v4-choice, .qopt, [data-fork], [data-v5], .mem-fold-btn', el);
    function hop() {
      if (!keeper || reduceMotion()) return;
      keeper.classList.remove('hop'); void keeper.offsetWidth; keeper.classList.add('hop');
    }
    items.forEach(function (b) {
      var on = function () {
        stage.classList.add('react');
        var ax = b.getAttribute('data-axis') || '';
        if (avAct) {
          if (ax && AXIS_ICON[ax]) { avAct.src = 'img/v4/' + AXIS_ICON[ax]; avAct.hidden = false; }
          else avAct.hidden = true;
        }
        hop();
      };
      var off = function () { stage.classList.remove('react'); if (avAct) avAct.hidden = true; };
      b.addEventListener('pointerenter', on); b.addEventListener('pointerleave', off);
      b.addEventListener('focus', on); b.addEventListener('blur', off);
    });
  }

  /* ── ⑤ 보상 "짠!" 리빌 ─────────────────────────────────────────────────── */
  var AC = null;
  function chime() {
    var S = ST(); if (S && S.sound === false) return;
    try {
      var C = window.AudioContext || window.webkitAudioContext; if (!C) return;
      if (!AC) AC = new C();
      if (AC.state === 'suspended') AC.resume();
      var t0 = AC.currentTime, notes = [523.25, 659.25, 783.99, 1046.5, 1318.51];
      notes.forEach(function (f, i) {
        var o = AC.createOscillator(), g = AC.createGain();
        o.type = 'triangle'; o.frequency.value = f;
        var t = t0 + i * 0.09;
        g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(0.07, t + 0.02); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.5);
        o.connect(g); g.connect(AC.destination); o.start(t); o.stop(t + 0.55);
      });
    } catch (e) { }
  }
  var TIER = { normal: '일반 결말', hidden: '숨은 결말', quirky: '엉뚱 결말', special: '특별 결말' };
  /* 원문 마크업(**굵게** · `단서`)만 HTML로 — 글자 수정 0 */
  function md(s) {
    return esc(s).replace(/\*\*([^*]+)\*\*/g, '<b>$1</b>').replace(/`([^`]+)`/g, '<span class="tick">$1</span>');
  }

  function useText(G, g) {
    var nx = (G.gates || [])[g.no]; /* g.no(1-based) 다음 관문은 0-based 인덱스 g.no */
    if (!nx) return '마지막 관문을 지켜 냈어요 — 여정 기록에서 대결말을 확인해요!';
    var hay = String(nx.link || '') + ' ' + String((nx.memory && nx.memory.cond) || '') + ' ' + JSON.stringify((nx.memory && nx.memory.open) || {});
    if (hay.indexOf(g.souvenir.id) >= 0 || hay.indexOf(g.souvenir.name) >= 0) {
      return pad2(nx.no) + '관문 ‘' + nx.place + '’의 ✨ 기억의 문을 열 때 써요!';
    }
    return pad2(nx.no) + '관문 ‘' + nx.place + '’으로 이어지는 항해의 증표가 돼요!';
  }

  function showReward(g, e) {
    var G = PK(); if (!G || !e) return;
    var old = document.getElementById('v4-reward'); if (old) old.remove();
    var S = ST();
    var sp = '';
    for (var i = 0; i < 14; i++) {
      var ang = (i / 14) * Math.PI * 2;
      sp += '<i style="--a:' + ang.toFixed(2) + 'rad;--d:' + (74 + (i % 4) * 20) + 'px;--dl:' + ((i % 5) * 0.07).toFixed(2) + 's"></i>';
    }
    var tierTxt = (TIER[e.tier] || e.tier) + (g.no === 10 && G.meta.chapterLabel ? ' · ' + G.meta.chapterLabel + ' 대결말' : '');
    var el = document.createElement('section');
    el.id = 'v4-reward'; el.className = 'v4-reward';
    el.setAttribute('role', 'dialog'); el.setAttribute('aria-modal', 'true');
    el.setAttribute('aria-label', '관문 ' + pad2(g.no) + ' 클리어 보상');
    el.innerHTML =
      '<div class="v4r-in">' +
      '<div class="v4r-kicker">✦ 관문 ' + pad2(g.no) + ' 클리어! ✦</div>' +
      '<div class="v4r-stage">' +
      '<img class="v4r-ped" src="img/v4/pedestal.webp" alt="" aria-hidden="true" draggable="false">' +
      '<img class="v4r-item" src="' + esc(G.images.base + g.souvenir.img) + '" alt="' + esc(g.souvenir.name) + '" draggable="false">' +
      '<div class="v4r-sp" aria-hidden="true">' + sp + '</div>' +
      '<div class="v4r-jjan" aria-hidden="true">짠!</div>' +
      '</div>' +
      '<div class="v4r-tier">' + esc(tierTxt) + '</div>' +
      '<div class="v4r-title">' + esc(e.title) + '</div>' +
      (e.bookLine ? '<div class="v4r-book">모험 일지 · ' + md(e.bookLine) + '</div>' : '') +
      '<ul class="v4r-rows">' +
      '<li><span class="rk">해결</span><span class="rv">' + md(e.summary || e.title) + '</span></li>' +
      '<li><span class="rk">획득</span><span class="rv"><b>' + esc(g.souvenir.name) + '</b>' +
      (S && g.no <= 9 && (S.sheet.companions || []).indexOf(g.no) >= 0 ? ' <span class="v4r-chip">동료 합류 · ' + esc(g.keeper.short) + '</span>' : '') + '</span></li>' +
      '<li><span class="rk">쓰임</span><span class="rv">' + esc(useText(G, g)) + '</span></li>' +
      '</ul>' +
      '<button type="button" class="v4r-ok" id="v4r-ok">확인 →</button>' +
      '</div>';
    root().appendChild(el);
    lock(true);
    chime();
    var ok = $('#v4r-ok', el);
    ok.addEventListener('click', function () {
      el.classList.add('out');
      setTimeout(function () {
        el.remove();
        if (!$('#v4-reward') && !$('#v4-travel')) lock(false);
      }, reduceMotion() ? 10 : 340);
    });
  }

  V4.afterStoryRender = function (el, g, ph) {
    var stage = $('.v4-stage', el); if (!stage) return;
    bindReactions(el, stage);
    var S = ST(), r = S && S.run;
    if (!r || !r.ending || r.bad) return;
    var done = (ph === 'B7' || ph === 'DONE' || r.step >= g.rhythm.length);
    if (!done || r.v4RewardShown) return;
    r.v4RewardShown = true;
    var h = H(); if (h && h.save) h.save();
    showReward(g, r.ending);
  };

  /* ── ⑥ 2.8초 금빛 빛줄기 이동 + 도착 카드 대등 2버튼 ─────────────────────── */
  V4.travel = function (fromNo, toNo, cb) {
    var G = PK();
    if (!G) { if (cb) cb(); return; }
    var gg = (G.graph && G.graph.gates) || [];
    var cur = gg[fromNo - 1] || {}, nxt = gg[toNo - 1] || {};
    var ng = (G.gates || [])[toNo - 1] || {};
    var base = G.images.base;
    var old = document.getElementById('v4-travel'); if (old) old.remove();
    var el = document.createElement('section');
    el.id = 'v4-travel'; el.className = 'v4-travel';
    el.setAttribute('role', 'dialog'); el.setAttribute('aria-modal', 'true');
    el.setAttribute('aria-label', '다음 관문으로 이동');
    el.innerHTML =
      '<div class="v4t-sky" aria-hidden="true"></div>' +
      '<div class="v4t-kicker">✦ 별빛 항로를 따라 ✦</div>' +
      '<div class="v4t-route">' +
      '<div class="v4t-isle from"><img src="' + esc(base + (cur.marker || '')) + '" alt="" draggable="false"><span>' + pad2(fromNo) + ' ' + esc(cur.place || '') + '</span></div>' +
      '<div class="v4t-path" aria-hidden="true"><svg viewBox="0 0 100 30" preserveAspectRatio="none"><path d="M4 22 C 30 4, 70 26, 96 8"/></svg><i class="v4t-beam"></i></div>' +
      '<div class="v4t-isle to"><img src="' + esc(base + (nxt.marker || '')) + '" alt="" draggable="false"><span>' + pad2(toNo) + ' ' + esc(nxt.place || '') + '</span></div>' +
      '</div>' +
      '<div class="v4t-cap" id="v4t-cap">금빛 빛줄기를 따라 다음 섬으로—</div>' +
      '<button type="button" class="v4t-skip" id="v4t-skip">건너뛰기 ›</button>' +
      '<div class="v4t-arrive" id="v4t-arr" hidden>' +
      '<div class="v4t-arr-k">도착!</div>' +
      '<div class="v4t-arr-t">' + pad2(toNo) + '관문 · ' + esc(nxt.place || '') + '</div>' +
      '<div class="v4t-arr-s">《' + esc(ng.title || '') + '》</div>' +
      '<div class="v4t-arr-g">' + esc((ng.genre || '') + (ng.keeper ? ' — ' + ng.keeper.name + '가 기다리고 있어요.' : '')) + '</div>' +
      '<div class="v4t-btns">' +
      '<button type="button" class="v4t-go" id="v4t-go">' + pad2(toNo) + '관문으로 출발 →</button>' +
      '<button type="button" class="v4t-map" id="v4t-map">잠깐 지도로</button>' +
      '</div></div>';
    root().appendChild(el);
    lock(true);
    var done = false, arrived = false;
    function arrive() {
      if (arrived) return; arrived = true;
      el.classList.add('arrived');
      var a = document.getElementById('v4t-arr'); if (a) a.hidden = false;
      var c = document.getElementById('v4t-cap'); if (c) c.textContent = '도착! 다음 관문이 기다려요';
      var sk = document.getElementById('v4t-skip'); if (sk) sk.hidden = true;
    }
    if (reduceMotion()) { el.classList.add('reduced'); arrive(); }
    else setTimeout(arrive, 2100);
    var skip = document.getElementById('v4t-skip');
    if (skip) skip.addEventListener('click', function (ev) { ev.stopPropagation(); arrive(); });
    function close() {
      if (done) return; done = true;
      el.classList.add('out');
      setTimeout(function () {
        el.remove();
        if (!document.getElementById('v4-reward') && !document.getElementById('v4-travel')) lock(false);
      }, 10);
    }
    var go = document.getElementById('v4t-go');
    if (go) go.addEventListener('click', function () { if (!arrived) return; close(); if (cb) cb(); });
    var map = document.getElementById('v4t-map');
    if (map) map.addEventListener('click', function () { if (!arrived) return; close(); var h = H(); if (h) h.leaveMap(); });
  };

  /* ── 부팅 ─────────────────────────────────────────────────────────────── */
  function init() {
    tryHostAvatar();
    /* 첫 렌더(app.js boot)는 v4.js 로드 전에 끝나므로 로비 장식을 한 번 더 보장 */
    var lob = document.getElementById('scr-lobby');
    if (lob && !lob.hidden && lob.firstChild) V4.decorateLobby(lob);
    var skip = /[?&]skipopen=1/.test(location.search);
    var seen = false;
    try { seen = sessionStorage.getItem(OPEN_KEY) === '1'; } catch (e) { }
    if (!seen && !skip) showOpening();
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
