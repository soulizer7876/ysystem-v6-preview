/* 「별빛 항해록」 고정 엔진 (테마 중립) — 데이터 기반 D&D/게임북 엔진
   구조: 테마 선택 → 표지 → 항해도 → 관문 게임북(가변 7비트) → 엔딩 카드 → 여정 기록 / 거점 의뢰소
   · 테마 데이터는 window.ANGAE_THEMES[slot] (angae.theme-pack/v1)에서 Lazy-Load된다. 이 파일은 특정 테마를 모른다.
   · mount(pack)이 G=pack · IT=pack.items · GR=pack.graph · IMG=pack.images를 바인딩한다.
   · 이야기 원문 문장은 무수정, 규칙 층(배지·확률·효과)만 이 엔진이 덧붙인다.
   · 문항은 ‘교양·문화·상식’ 고정 — 객관식 70% · OX 30% 은행(FACT_BANK)과 마음 거울(V5_BANK). */
(function () {
  'use strict';

  /* ────────────────────────────── 유틸 ────────────────────────────── */
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  function esc(s) {
    return String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  }
  /* **굵게** · *기울임* (원문 강조 유지) + 줄바꿈 */
  function storyHtml(text) {
    /* Phase 2 §5.4 런타임 새니타이저 — 제작자 메타 주석·[[메타…]]·메타 패턴 줄은 화면에 렌더하지 않는다 */
    var raw = String(text == null ? '' : text);
    raw = raw.replace(/\/\*![\s\S]*?\*\//g, '').replace(/\[\[\s*메타[^\]]*\]\]/g, '');
    raw = raw.split('\n').filter(function (line) { return !/비밀\s*설계도|수술\s*메모|바로\s*이어서|chapter[_]hook/.test(line); }).join('\n');
    var s = esc(raw);
    s = s.replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>');
    s = s.replace(/\*([^*\n]+)\*/g, '<em>$1</em>');
    s = s.replace(/`([^`]+)`/g, '<span class="tick">$1</span>');
    return s.replace(/\n/g, '<br>');
  }
  /* 세로 분수 렌더러 — 별빛 우편선 v2.3 fmtMathHtml 계승 (HTML escape 후 치환, XSS 안전) */
  function fracHtml(num, den) {
    return '<span class="frac"><span class="num">' + esc(num) + '</span><span class="den">' + esc(den) + '</span></span>';
  }
  var FRAC_RX = /(?:\d+(?:과|와)\s*\d+\s*\/\s*\d+|\d+ +\d+\s*\/\s*\d+|\([^()]+\)\s*\/\s*\([^()]+\)|\([^()]+\)\s*\/\s*\d+|\d+\s*\/\s*\([^()]+\)|□\s*\/\s*\d+|\d+\s*\/\s*□|\d+\s*\/\s*\d+)/g;
  var FRAC_MIXJ = /^(\d+)(과|와)\s*(\d+)\s*\/\s*(\d+)$/;
  var FRAC_MIXS = /^(\d+) +(\d+)\s*\/\s*(\d+)$/;
  var FRAC_PAREN = /^\(([^()]+)\)\s*\/\s*\(([^()]+)\)$/;
  var FRAC_PN = /^\(([^()]+)\)\s*\/\s*(\d+)$/;
  var FRAC_PD = /^(\d+)\s*\/\s*\(([^()]+)\)$/;
  var FRAC_BN = /^□\s*\/\s*(\d+)$/;
  var FRAC_BD = /^(\d+)\s*\/\s*□$/;
  var FRAC_PLAIN = /^(\d+)\s*\/\s*(\d+)$/;
  function fracTokenHtml(tok) {
    var m;
    if ((m = FRAC_MIXJ.exec(tok))) return '<span class="mix"><span>' + esc(m[1] + m[2]) + '</span>' + fracHtml(m[3], m[4]) + '</span>';
    if ((m = FRAC_MIXS.exec(tok))) return '<span class="mix"><span>' + esc(m[1]) + '</span>' + fracHtml(m[2], m[3]) + '</span>';
    if ((m = FRAC_PAREN.exec(tok))) return fracHtml(m[1], m[2]);
    if ((m = FRAC_PN.exec(tok))) return fracHtml(m[1], m[2]);
    if ((m = FRAC_PD.exec(tok))) return fracHtml(m[1], m[2]);
    if ((m = FRAC_BN.exec(tok))) return fracHtml('□', m[1]);
    if ((m = FRAC_BD.exec(tok))) return fracHtml(m[1], '□');
    if ((m = FRAC_PLAIN.exec(tok))) return fracHtml(m[1], m[2]);
    return esc(tok);
  }
  function fmtMathHtml(text) {
    var s = String(text == null ? '' : text), out = '', last = 0, m;
    FRAC_RX.lastIndex = 0;
    while ((m = FRAC_RX.exec(s))) {
      out += esc(s.slice(last, m.index)) + fracTokenHtml(m[0]);
      last = FRAC_RX.lastIndex;
    }
    out += esc(s.slice(last));
    return out.replace(/\n/g, '<br>');
  }
  function clamp(v, a, b) { return Math.max(a, Math.min(b, v)); }
  function reduceMotion() { return !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches); }
  function shuffle(arr) { for (var i = arr.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)); var t = arr[i]; arr[i] = arr[j]; arr[j] = t; } return arr; }
  function todayKey() { var d = new Date(); var p = function (n) { return (n < 10 ? '0' : '') + n; }; return d.getFullYear() + '-' + p(d.getMonth() + 1) + '-' + p(d.getDate()); }
  function dayIndex() { var d = new Date(); return Math.floor(d.getTime() / 86400000); }

  /* 저장 — 테마별 진행은 ANGAE.adapter.loadTheme/saveTheme (meta.saveKey) · 성좌 공용은 registry PROFILE */
  /* 문항 은행은 첫 테마 입장 시 registry.ensureBanks()가 지연 로드한다 — 스크립트 실행 시점에 캡처하지 않고 쓸 때 읽는다
     (전역 window.V5_BANK · window.FACT_BANK 계약은 그대로) */
  function getV5() { return window.V5_BANK || null; }
  function getFact() { return window.FACT_BANK || null; }
  var G = null, IT = null, GR = null, IMG = null, IMG_ST = null, R = null, S = null;
  var SAVE_KEY = '', SLOT = '', PROFILE = null;
  var RARE_CLUES = [], WOUND_KEYS = [];
  /* ── Phase 2 — Y 시스템 호스트 브리지 헬퍼(설정·개방·입장 상한·학년 밴드) ── */
  function HOST() { try { return (window.ANGAE_HOST && typeof window.ANGAE_HOST === 'object') ? window.ANGAE_HOST : null; } catch (e) { return null; } }
  function hostCfg() { var h = HOST(); if (!h || typeof h.config !== 'function') return null; try { return h.config() || null; } catch (e) { return null; } }
  function hostEnabled() { var c = hostCfg(); return !c || c.enabled !== false; }
  function hostOpenInfo() { var h = HOST(); if (!h || typeof h.open !== 'function') return null; try { return h.open() || null; } catch (e) { return null; } }
  function hostThemeOpen(slot) { var o = hostOpenInfo(); if (!o) return true; if (!hostEnabled()) return false; if (o.beforeStart) return false; if (!o.openThemeSlots || !o.openThemeSlots.length) return false; var s = String(slot); if (s.length === 1) s = '0' + s; return o.openThemeSlots.indexOf(s) >= 0; }
  function hostDefaultBand() { var h = HOST(); var b = h && (h.band || h.gradeBand); return (b === '3-4' || b === '5-6') ? b : '3-4'; }
  function hostDayKey() { var h = HOST(); try { if (h && typeof h.dayKey === 'function') { var d = h.dayKey(); if (d) return d; } } catch (e) { } return todayKey(); }
  function hostAward(kind, key, meta) {
    var h = HOST(); if (!h || !h.stars) return null;
    try {
      var r = null, m = {}; for (var k in (meta || {})) m[k] = meta[k];
      if (kind === 'daily' && typeof h.stars.daily === 'function') r = h.stars.daily(key, m);
      else if (typeof h.stars.award === 'function') r = h.stars.award(key, undefined, m);
      if (r && r.awarded) { try { toast('별 +' + r.amount + (m.label ? ' · ' + m.label : '')); } catch (e2) { } }
      return r;
    } catch (e) { return null; }
  }


  function blankDex() { return { endingsSeen: [], v5Seen: [], runs: 0, answered: 0, correct: 0 }; }
  function blankSheet() { return { lantern: R.start.lantern, hp: R.start.hp, trust: 0, wounds: [], clues: [], companions: [], items: [], flags: [] }; }
  function blankMapshop() {
    return { stampsDate: '', stampsUsed: 0, stats: {}, success: 0, tries: 0, frags: {}, magnet: false, rumors: [], journals: [], jobs: {} };
  }
  function blankState(keepDex) {
    var s = {
      v: 1, sound: true,
      sheet: blankSheet(), gate: 1,
      cleared: [false, false, false, false, false, false, false, false, false, false],
      results: {}, run: null, asked: [], wrong: [],
      branches: {}, branchSuccess: 0, branchRisk: 0,
      themeEnding: null, themeCleared: false, revoyage: false, titles: [], mainTitle: null, history: [],
      mapshop: blankMapshop(),
      dex: keepDex || blankDex(),
      /* RENEWAL T01 — 학년 밴드 필터(3-4 / 5-6 / all) · 읽어주기 속도 */
      band: hostDefaultBand(), bandTouched: false, voiceRate: 1
    };
    return s;
  }
  function loadState() {
    var s = (window.ANGAE && ANGAE.adapter) ? ANGAE.adapter.loadTheme(SLOT, SAVE_KEY) : null;
    if (!s) return blankState();
    try {
      if (!s.sheet) return blankState();
      var d = blankState();
      for (var k in d) if (!(k in s)) s[k] = d[k];
      if (!s.dex) s.dex = blankDex();
      if (!s.mapshop) s.mapshop = blankMapshop();
      if (!s.band || !s.bandTouched) s.band = hostDefaultBand();
      if (!s.voiceRate) s.voiceRate = 1;
      return s;
    } catch (e) { return blankState(); }
  }
  function save() {
    try { if (S && window.ANGAE && ANGAE.adapter) ANGAE.adapter.saveTheme(SLOT, SAVE_KEY, S); } catch (e) { }
  }

  /* ────────────────────────────── 오디오 (0KB WebAudio) ────────────────────────────── */
  var AC = null;
  function audioPlay(kind) {
    if (!S || !S.sound) return;
    try {
      var C = window.AudioContext || window.webkitAudioContext; if (!C) return;
      if (!AC) AC = new C();
      if (AC.state === 'suspended') AC.resume();
      var now = AC.currentTime;
      if (kind === 'roll') {
        /* 주사위가 데구르르 — 짧은 딸깎·두드림 8연타 (0KB WebAudio) */
        var tr = now;
        for (var i = 0; i < 8; i++) {
          var ro = AC.createOscillator(), rg = AC.createGain();
          ro.type = (i % 2) ? 'square' : 'triangle';
          ro.frequency.value = 190 + Math.random() * 300;
          var rd = 0.04 + Math.random() * 0.02;
          rg.gain.setValueAtTime(0.0001, tr); rg.gain.exponentialRampToValueAtTime(0.05, tr + 0.006); rg.gain.exponentialRampToValueAtTime(0.0001, tr + rd);
          ro.connect(rg); rg.connect(AC.destination); ro.start(tr); ro.stop(tr + rd + 0.01);
          tr += 0.075 + Math.random() * 0.03;
        }
        return;
      }
      if (kind === 'land') {
        /* 착지 — 낮게 울리는 쿵 + 딸깎 */
        var lo = AC.createOscillator(), lg = AC.createGain();
        lo.type = 'sine'; lo.frequency.setValueAtTime(150, now); lo.frequency.exponentialRampToValueAtTime(70, now + 0.12);
        lg.gain.setValueAtTime(0.0001, now); lg.gain.exponentialRampToValueAtTime(0.15, now + 0.01); lg.gain.exponentialRampToValueAtTime(0.0001, now + 0.17);
        lo.connect(lg); lg.connect(AC.destination); lo.start(now); lo.stop(now + 0.2);
        var co = AC.createOscillator(), cg = AC.createGain();
        co.type = 'square'; co.frequency.setValueAtTime(880, now);
        cg.gain.setValueAtTime(0.0001, now); cg.gain.exponentialRampToValueAtTime(0.045, now + 0.004); cg.gain.exponentialRampToValueAtTime(0.0001, now + 0.03);
        co.connect(cg); cg.connect(AC.destination); co.start(now); co.stop(now + 0.04);
        return;
      }
      var seq = { click: [[520, 0.04]], ok: [[660, 0.07], [880, 0.09]], no: [[260, 0.12], [200, 0.14]], dice: [[300, 0.05], [420, 0.06], [560, 0.08]], win: [[523, 0.09], [659, 0.1], [784, 0.14]], clue: [[740, 0.08], [990, 0.08]],
        /* RENEWAL T01 사운드 큐 — 말풍선 탭/전환/해금 */
        tap: [[620, 0.035]], transition: [[392, 0.06], [523, 0.08]], unlock: [[659, 0.07], [880, 0.08], [1319, 0.12]] }[kind] || [[440, 0.05]];
      var t = now;
      seq.forEach(function (p) {
        var o = AC.createOscillator(), g = AC.createGain();
        o.type = 'triangle'; o.frequency.value = p[0];
        g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(0.09, t + 0.012); g.gain.exponentialRampToValueAtTime(0.0001, t + p[1]);
        o.connect(g); g.connect(AC.destination); o.start(t); o.stop(t + p[1] + 0.02);
        t += p[1] * 0.9;
      });
    } catch (e) { }
  }

  /* ────────────────────────────── RENEWAL T01 — TTS · 말풍선 · 밴드 (시안 부가 레이어) ────────────────────────────── */
  var BUB_TEXT = {};      /* key → 원문(분절 전) — 이번 렌더 기준 */
  var ttsActiveBtn = null, ttsGuard = null;
  function rnOn() { return !!(window.ANGAE_RENEWAL && window.ANGAE_RENEWAL.on); }
  function ttsSupported() { return !!(window.speechSynthesis && typeof window.SpeechSynthesisUtterance === 'function'); }
  function ttsClean(t) { return String(t == null ? '' : t).replace(/\*\*([^*]+)\*\*/g, '$1').replace(/\*([^*\n]+)\*/g, '$1').replace(/`([^`]+)`/g, '$1').replace(/\n/g, ' '); }
  function ttsRateNow() { return (S && S.voiceRate) || 1; }
  /* RENEWAL v2 — 표지 질문 카드의 작은 아이콘 버튼(data-tts-compact)은 글자 대신 🔊/■ 만 바꾼다 */
  function ttsLabel(btn, playing) {
    if (!btn) return;
    if (btn.getAttribute('data-tts-compact') === '1') { btn.textContent = playing ? '■' : '🔊'; }
    else { btn.textContent = playing ? '■ 멈춤' : '🔊 읽기'; }
  }
  function ttsStop() {
    if (ttsGuard) { clearTimeout(ttsGuard); ttsGuard = null; }
    try { if (window.speechSynthesis && speechSynthesis.cancel) speechSynthesis.cancel(); } catch (e) { }
    if (ttsActiveBtn) { ttsActiveBtn.classList.remove('on'); ttsLabel(ttsActiveBtn, false); ttsActiveBtn = null; }
  }
  function ttsSpeak(text, btn) {
    if (!ttsSupported()) { toast('이 브라우저에서는 읽어주기를 지원하지 않아요'); return; }
    var plain = ttsClean(text).trim(); if (!plain) return;
    if (ttsActiveBtn === btn) { ttsStop(); return; }
    ttsStop();
    try {
      var u = new SpeechSynthesisUtterance(plain);
      u.lang = 'ko-KR'; u.rate = ttsRateNow(); u.pitch = 1.04;
      var vs = (speechSynthesis.getVoices ? speechSynthesis.getVoices() : []) || [];
      var ko = vs.filter(function (v) { return /^ko(\b|_|-)/i.test(v.lang || ''); });
      var koKR = ko.filter(function (v) { return /^ko[-_]KR$/i.test(v.lang || ''); });
      var pick = koKR[0] || ko[0];
      if (pick) u.voice = pick;
      u.onend = function () { if (ttsActiveBtn === btn) { btn.classList.remove('on'); ttsLabel(btn, false); ttsActiveBtn = null; } };
      u.onerror = function () { if (ttsActiveBtn === btn) { btn.classList.remove('on'); ttsLabel(btn, false); ttsActiveBtn = null; } };
      ttsActiveBtn = btn; btn.classList.add('on'); ttsLabel(btn, true);
      if (ttsGuard) clearTimeout(ttsGuard);
      ttsGuard = setTimeout(function () { if (ttsActiveBtn === btn) { btn.classList.remove('on'); ttsLabel(btn, false); ttsActiveBtn = null; } }, Math.max(4000, plain.length * 220 / ttsRateNow()));
      speechSynthesis.speak(u);
    } catch (e) { ttsStop(); }
  }
  function ttsCycleRate() {
    var RN = window.ANGAE_RENEWAL; if (!RN) return;
    var rates = RN.rates, cur = ttsRateNow(), i = rates.indexOf(cur); if (i < 0) i = 1;
    var next = rates[(i + 1) % rates.length];
    if (S) { S.voiceRate = next; save(); }
    $$('[data-tts-rate]').forEach(function (b) { b.textContent = RN.rateLabel(next); });
    toast('읽어주기 속도 — ' + RN.rateLabel(next));
  }
  function bindTts(el) {
    $$('[data-tts]', el).forEach(function (b) {
      if (b.__ttsBound) return; b.__ttsBound = true;
      b.addEventListener('click', function (e) {
        e.stopPropagation();
        var key = b.getAttribute('data-tts-key');
        var txt = b.getAttribute('data-tts-text');
        if (!txt && key) txt = BUB_TEXT[key] || '';
        if (!txt) { var box = b.closest('.vn-bub'); if (box) txt = box.getAttribute('data-full') || ''; }
        ttsSpeak(txt, b);
      });
    });
    $$('[data-tts-rate]', el).forEach(function (b) {
      if (b.__rateBound) return; b.__rateBound = true;
      b.addEventListener('click', function (e) { e.stopPropagation(); ttsCycleRate(); });
    });
  }
  function bubChunks(key, text) {
    var RN = window.ANGAE_RENEWAL;
    if (!RN) return [String(text == null ? '' : text)];
    return RN.splitBubbles(text);
  }
  function bubState(key) {
    var r = S && S.run; if (!r) return { i: 0, all: false };
    r.bub = r.bub || {};
    if (!r.bub[key]) r.bub[key] = { i: 0, all: false };
    return r.bub[key];
  }
  function bubAtLast(key, text) {
    var chunks = bubChunks(key, text), st = bubState(key);
    return (st.i || 0) >= chunks.length - 1;
  }
  function bubStep(key, text, d) {
    var chunks = bubChunks(key, text), st = bubState(key);
    st.i = clamp((st.i || 0) + d, 0, chunks.length - 1);
    save();
  }
  function bubbleHtml(key, text, opt) {
    opt = opt || {};
    BUB_TEXT[key] = text;
    var RN = window.ANGAE_RENEWAL;
    var chunks = bubChunks(key, text);
    var st = bubState(key);
    var i = clamp(st.i || 0, 0, chunks.length - 1);
    var all = !!st.all;
    var h = '<div class="vn-bub ' + (opt.cls || '') + '" data-bub="' + esc(key) + '" data-full="' + esc(text) + '">';
    h += '<div class="vn-top">';
    h += '<span class="vn-who">' + (opt.avatar ? '<span class="vn-ava imgbox-host">' + imgBox(opt.avatar, 'vn-ava', opt.who || '') + '</span>' : '<span class="vn-star" aria-hidden="true">✦</span>') + esc(opt.who || '현장') + (opt.note ? ' <span class="note">· ' + esc(opt.note) + '</span>' : '') + '</span>';
    h += '<span class="vn-prog">' + (all ? '전체' : (i + 1) + ' / ' + chunks.length) + '</span>';
    h += '<button type="button" class="tts-btn" data-tts data-tts-key="' + esc(key) + '" aria-label="이 문단 읽어주기">🔊 읽기</button>';
    h += '<button type="button" class="tts-rate" data-tts-rate title="읽어주기 속도 바꾸기" aria-label="읽어주기 속도">' + esc(RN ? RN.rateLabel(ttsRateNow()) : '1.0×') + '</button>';
    h += '</div>';
    if (all) {
      h += '<div class="vn-all">' + chunks.map(function (c) { return '<p class="vn-line">' + storyHtml(c) + '</p>'; }).join('') + '</div>';
    } else {
      h += '<p class="vn-text" data-bub-tap="1" role="button" tabindex="0" aria-label="탭하면 다음 말풍선">' + storyHtml(chunks[i]) + '</p>';
      h += '<div class="vn-dots" aria-hidden="true">' + chunks.map(function (_, k) { return '<i class="' + (k === i ? 'on' : '') + '"></i>'; }).join('') + '</div>';
    }
    h += '<div class="vn-ctrl">';
    if (!all) {
      h += '<button type="button" class="vn-btn" data-bub-prev ' + (i <= 0 ? 'disabled' : '') + '>◀ 이전</button>';
      h += '<button type="button" class="vn-btn ghost" data-bub-next ' + (i >= chunks.length - 1 ? 'disabled' : '') + '>다음 ▶</button>';
    }
    h += '<button type="button" class="vn-btn" data-bub-all>' + (all ? '나눠 보기' : '전체 보기') + '</button>';
    h += '</div></div>';
    return h;
  }
  function bindBubbles(el, g, ph) {
    if (!rnOn()) return;
    $$('.vn-bub', el).forEach(function (box) {
      var key = box.getAttribute('data-bub');
      var text = BUB_TEXT[key] || box.getAttribute('data-full') || '';
      var st = bubState(key);
      var chunks = bubChunks(key, text);
      function nextAction() {
        if (st.all) return;
        if ((st.i || 0) < chunks.length - 1) { bubStep(key, text, 1); audioPlay('tap'); renderStory(); return; }
        var r = S.run;
        if (key === 'b1n') { if (isNarrow()) { r.b1Page = 1; save(); audioPlay('transition'); renderStory(); } }
        else if (key === 'b1k') { if (isNarrow() && (r.b1Page || 0) === 1) { r.b1Page = 2; save(); audioPlay('transition'); renderStory(); } }
        else if (key === 'b4t' && g.quote && !bubAtLast('b4q', g.quote)) { bubStep('b4q', g.quote, 1); audioPlay('tap'); renderStory(); }
      }
      var tap = $('[data-bub-tap]', box); if (tap) tap.addEventListener('click', nextAction);
      var pv = $('[data-bub-prev]', box); if (pv) pv.addEventListener('click', function () { if (pv.disabled) return; bubStep(key, text, -1); audioPlay('tap'); renderStory(); });
      var nx = $('[data-bub-next]', box); if (nx) nx.addEventListener('click', function () { if (nx.disabled) return; bubStep(key, text, 1); audioPlay('tap'); renderStory(); });
      var al = $('[data-bub-all]', box); if (al) al.addEventListener('click', function () { st.all = !st.all; save(); audioPlay('click'); renderStory(); });
    });
  }
  function bandCtrlHtml() {
    var RN = window.ANGAE_RENEWAL, cur = (S && S.band) || 'all';
    return ['3-4', '5-6', 'all'].map(function (b) {
      return '<button type="button" class="band-chip' + (cur === b ? ' on' : '') + '" data-band="' + b + '" aria-pressed="' + (cur === b) + '">' + esc(RN ? RN.bandLabel(b) : b) + '</button>';
    }).join('');
  }
  function bandPoolCount(band) {
    var FACT = getFact();
    if (!FACT || !FACT.q) return 0;
    if (band === 'all') return FACT.q.length;
    return FACT.q.filter(function (q) { return ((q && (q.vb || q.gb)) || null) === band; }).length;
  }
  function bindBandCtrl(el, after) {
    $$('[data-band]', el).forEach(function (b) {
      b.addEventListener('click', function (e) {
        e.stopPropagation();
        var v = b.getAttribute('data-band');
        if (S.band === v) return;
        S.band = v; S.bandTouched = true; save(); audioPlay('click');
        if (after) after(v);
      });
    });
  }
  function updateMuteBtn() {
    var b = $('#btn-mute'); if (!b) return;
    var on = !S || S.sound !== false;
    b.setAttribute('aria-pressed', on ? 'true' : 'false');
    b.classList.toggle('muted', !on);
    b.title = on ? '소리 끄기' : '소리 켜기';
    b.setAttribute('aria-label', b.title);
  }

  /* ────────────────────────────── 토스트 · 모달 ────────────────────────────── */
  function toast(msg) {
    var root = $('#toast-root'); if (!root) return;
    var el = document.createElement('div'); el.className = 'toast'; el.textContent = msg;
    root.appendChild(el);
    setTimeout(function () { el.remove(); }, 2400);
  }
  var modalOpen = false;
  function openModal(html, onMount) {
    var root = $('#modal-root');
    root.innerHTML = '<div class="modal-back" data-close="1"><div class="modal" role="dialog" aria-modal="true">' + html + '</div></div>';
    modalOpen = true;
    var back = $('.modal-back', root);
    back.addEventListener('click', function (e) { if (e.target === back) closeModal(); });
    $$('[data-close="1"]', root).forEach(function (b) { if (b.tagName === 'BUTTON') b.addEventListener('click', closeModal); });
    if (onMount) onMount($('.modal', root));
  }
  function closeModal() { var root = $('#modal-root'); root.innerHTML = ''; modalOpen = false; }
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && modalOpen) closeModal(); });

  /* ────────────────────────────── 문제 은행 지연 로드 실패 안내 ──────────────────────────────
     · registry.ensureBanks() 실패 시 registry가 'angae:bank-error' 이벤트를 보낸다(로비 카드 · v4 이어하기 등 모든 입장 경로 공통).
     · 학생 화면에 안내 문구와 재시도 버튼을 띄운다 — 재시도는 ANGAE.enter(slot)를 다시 호출한다. */
  function openBankErrorModal(slot) {
    openModal(
      '<div class="modal-h"><h3>문제 은행을 불러오지 못했어요 · 다시 시도</h3></div>' +
      '<p class="card-sub">인터넷 연결을 확인한 뒤 다시 시도해 주세요. 문제 은행은 테마에 들어갈 때 한 번만 불러와요.</p>' +
      '<div class="btn-row"><button type="button" class="btn primary block" id="bank-retry-btn">다시 시도</button></div>',
      function (m) {
        var btn = $('#bank-retry-btn', m);
        if (!btn) return;
        btn.addEventListener('click', function () {
          btn.disabled = true;
          closeModal();
          if (!(window.ANGAE && ANGAE.enter)) return;
          ANGAE.enter(slot).catch(function (err) {
            if (err && err.angaeBankLoad) return; /* registry가 이벤트를 다시 보내 안내 모달이 다시 열린다 */
            btn.disabled = false;
            toast((err && err.message) || '테마를 열지 못했어요');
          });
        });
      }
    );
  }
  window.addEventListener('angae:bank-error', function (e) {
    var d = (e && e.detail) || {};
    openBankErrorModal(d.slot != null ? String(d.slot) : '');
  });

  /* ────────────────────────────── 이미지 ────────────────────────────── */
  /* 이미지 경로 단일 규칙: pack.images.base + file · 팩 로드 시 빌드 스캔한 have로 폴백 판정 */
  function slotSrc(name) { return name ? (((IMG && IMG.base) || '') + name + (window.ANGAE_ASSET_V ? '?v=' + encodeURIComponent(window.ANGAE_ASSET_V) : '')) : ''; }
  function slotReady(name) {
    if (!name) return false;
    if (!IMG_ST || !IMG_ST.have) return true; /* 현황이 없으면 그대로 시도 */
    return IMG_ST.have.indexOf(name) >= 0;
  }
  function imgBox(name, cls, fb) {
    if (!slotReady(name)) return '<span class="imgbox broken ' + (cls || '') + '"><span class="imgph">' + esc(fb || '') + '</span></span>';
    var src = slotSrc(name);
    return '<span class="imgbox ' + (cls || '') + '"><img src="' + esc(src) + '" alt="" loading="lazy" onerror="this.parentNode.classList.add(\'broken\')"><span class="imgph">' + esc(fb || '') + '</span></span>';
  }

  /* ────────────────────────────── 상태 도우미 ────────────────────────────── */
  function gate(no) { return G.gates[(no || S.gate) - 1]; }
  function clearedCount() { return S.cleared.filter(Boolean).length; }
  function nextGateNo() { for (var i = 0; i < 10; i++) if (!S.cleared[i]) return i + 1; return 0; }
  function hasFlag(f) { return S.sheet.flags.indexOf(f) >= 0; }
  function addFlag(f) { if (f && S.sheet.flags.indexOf(f) < 0) S.sheet.flags.push(f); }
  function hasItem(id) { return S.sheet.items.indexOf(id) >= 0; }
  function addItem(id) { if (id && S.sheet.items.indexOf(id) < 0) { S.sheet.items.push(id); return true; } return false; }
  function addClue(id, label) {
    if (S.sheet.clues.some(function (c) { return c.id === id; })) return false;
    S.sheet.clues.push({ id: id, label: label }); return true;
  }
  function hasClue(id) { return S.sheet.clues.some(function (c) { return c.id === id; }); }
  function rareClueCount() { return RARE_CLUES.filter(hasClue).length; }
  function hasCompanion(no) { return S.sheet.companions.indexOf(no) >= 0; }
  function companionBonus() { return Math.min(R.start.companionBonusMax, S.sheet.companions.length); }
  function woundPenalty() { return S.sheet.wounds.length; }
  function addTrust(n) { S.sheet.trust = clamp(S.sheet.trust + n, 0, 5); }
  function addLantern(n) { S.sheet.lantern = clamp(S.sheet.lantern + n, 0, R.start.lanternMax); }
  function addHp(n) { S.sheet.hp = clamp(S.sheet.hp + n, 0, R.start.hpMax); }
  function addWound() {
    if (S.sheet.wounds.length < R.start.wounds) {
      var w = WOUND_KEYS.filter(function (k) { return S.sheet.wounds.indexOf(k) < 0; })[0] || WOUND_KEYS[0];
      S.sheet.wounds.push(w); return w;
    }
    addHp(-1); return null;
  }
  function woundName(k) { var w = IT.wounds.filter(function (x) { return x.key === k; })[0]; return w ? w.name : k; }
  function companionName(no) { var c = IT.companions.filter(function (x) { return x.no === no; })[0]; return c ? c.name : ''; }

  /* ────────────────────────────── 확률 · 성공 가능성 ────────────────────────────── */
  function pSuccess(target, bonus) {
    var n = 0;
    for (var d = 2; d <= 6; d++) if (d + bonus >= target) n++; /* 1은 무조건 실패(풍덩) */
    return Math.round((n / 6) * 100);
  }
  function pLabel(p) {
    if (p >= 100) return '딱 맞으면 성공';
    if (p >= 80) return '매우 높음';
    if (p >= 60) return '높음';
    if (p >= 40) return '반반';
    if (p >= 20) return '낮음';
    if (p > 0) return '매우 낮음';
    return '아직 불가능';
  }
  function pTone(p) { return p >= 80 ? 'great' : (p >= 50 ? 'good' : (p >= 30 ? 'low' : 'bad')); }
  /* 성공 가능성 게이지(수식 대신 직관 막대 + %) */
  function chanceHtml(target, bonus) {
    var p = pSuccess(target, bonus);
    return '<div class="chance ' + pTone(p) + '" role="img" aria-label="성공 가능성 ' + p + '%">' +
      '<div class="chance-head"><span class="ch-lbl">성공 가능성</span><b class="ch-val">' + pLabel(p) + ' <em>' + p + '%</em></b></div>' +
      '<div class="chance-bar"><i style="width:' + p + '%"></i></div></div>';
  }
  function isNarrow() { return !!(window.matchMedia && window.matchMedia('(max-width: 959px)').matches); }
  function isShortScreen() { return !!(window.matchMedia && window.matchMedia('(max-width: 959px) and (max-height: 640px)').matches); }
  function rollMs() { return reduceMotion() ? 60 : 800 + Math.floor(Math.random() * 140); } /* 0.80~0.94초 */

  /* ────────────────────────────── 화면 라우터 ────────────────────────────── */
  var curScreen = 'lobby';
  var recordReturn = 'map'; /* 여정 기록 뒤로가기 — 기록에 들어오기 직전 화면 */
  /* 상단 브랜드 · 문서 제목 — 로비는 성좌 중립, 테마 화면은 그 테마의 성좌·이름 (특정 성좌 고정 문구 0) */
  function emitHostStatus(name) {
    try {
      if (typeof window.ANGAE_STATUS_EMIT !== 'function') return;
      var m = G && G.meta, run = S && S.run;
      var ttl = (!m || name === 'lobby') ? '테마를 고르면 모험이 시작돼요' : (m.themeNo + ' ' + m.label + (run && run.gateNo ? ' · 관문 ' + run.gateNo : ''));
      window.ANGAE_STATUS_EMIT({ title: ttl, theme: m ? (m.themeNo + ' ' + m.label) : null, gate: (run && run.gateNo) ? run.gateNo : null, clearedCount: (G && S) ? clearedCount() : 0 });
    } catch (e) { }
  }
  function syncChrome(name) {
    var bt = $('#brand-title'), bs = $('#brand-sub');
    if (!G || name === 'lobby') {
      document.title = '별빛 항해록 — 여덟 성좌의 기억';
      if (bt) bt.textContent = '별빛 항해록 · 여덟 성좌의 기억';
      if (bs) bs.textContent = '성좌를 고르면 항해가 시작돼요';
      emitHostStatus(name);
      return;
    }
    var m = G.meta, cons = (window.ANGAE && ANGAE.constellations ? ANGAE.constellations() : []) || [];
    var c = cons.filter(function (x) { return x.id === m.constellationId; })[0];
    var cname = m.constellationName || (c && c.name) || '';
    document.title = '별빛 항해록' + (cname ? ' — ' + cname : '') + ' · ' + m.themeNo + ' ' + m.label;
    if (bt) bt.textContent = '별빛 항해록 · ' + m.themeNo + ' ' + m.label;
    if (bs) bs.textContent = m.chapterTitle;
    emitHostStatus(name);
  }
  function show(name) {
    if (!G && name !== 'lobby') name = 'lobby';
    if (name === 'record' && curScreen !== 'record') recordReturn = curScreen;
    if (name === 'lobby' && curScreen !== 'lobby') { lobbyConsSel = null; lobbyStep = 1; } /* 로비 재진입 = 1화면(성좌 선택)부터 */
    curScreen = name;
    syncChrome(name);
    ttsStop();
    updateMuteBtn();
    ['lobby', 'cover', 'map', 'story', 'record', 'mapshop'].forEach(function (n) {
      var el = $('#scr-' + n); if (el) el.hidden = n !== name;
    });
    document.body.dataset.screen = name;
    document.body.dataset.mounted = (name === 'lobby') ? '0' : '1';
    if (name === 'lobby') renderLobby();
    if (name === 'cover') renderCover();
    if (name === 'map') renderMap();
    if (name === 'story') renderStory();
    if (name === 'record') renderRecord();
    if (name === 'mapshop') renderMapshop();
    window.scrollTo(0, 0);
  }
  /* 진행 중인 관문(S.run)이 아직 중간 — 지도에서 이탈해도 그대로 이어서 걷는다 */
  function runActive() {
    var r = S && S.run;
    if (!r || !r.gateNo || S.cleared[r.gateNo - 1] || r.bad) return false;
    var g = gate(r.gateNo);
    return r.step < (g.rhythm ? g.rhythm.length : 7);
  }
  $$('.tabbar .tab').forEach(function (b) {
    b.addEventListener('click', function () {
      if (b.getAttribute('aria-disabled') === 'true') { toast('지금은 모험 탭만 열려 있어요'); return; }
      if (!G) { show('lobby'); return; }
      if (S.run && S.run.phase !== 'done' && !S.run.bad && S.run.step < 99) {
        /* 진행 중인 관문이 있으면 게임북으로 */
        show('story'); return;
      }
      show('map');
    });
  });
  $('#btn-sheetmap').addEventListener('click', function () { if (G) openSheetMap(); });
  $('#btn-settings').addEventListener('click', function () { if (G) openSettings(); });
  /* RENEWAL T01 — 음소거 버튼 (상단바): 소리 큐 + 읽어주기 구현함 */
  var muteBtn0 = $('#btn-mute');
  if (muteBtn0) muteBtn0.addEventListener('click', function () {
    if (!S) return;
    S.sound = !S.sound; save();
    if (!S.sound) ttsStop();
    updateMuteBtn();
    if (S.sound) audioPlay('click');
  });
  /* 왼쪽 위 나침반(.brand-mark) = 어느 화면에서든 성좌 홈(테마 목록)으로 — 이미 홈이면 맨 위로만 */
  var brandHome = $('#brand-home');
  if (brandHome) brandHome.addEventListener('click', function () {
    if (curScreen === 'lobby') {
      if (lobbyStep === 2) { audioPlay('click'); closeLobbyCons(); return; }
      window.scrollTo({ top: 0, behavior: reduceMotion() ? 'auto' : 'smooth' }); return;
    }
    audioPlay('click'); show('lobby');
  });
  /* 로비 2화면(선택 성좌 상세)에서 Esc → 1화면(성좌 선택) */
  document.addEventListener('keydown', function (ev) {
    if (ev.key !== 'Escape' || curScreen !== 'lobby' || lobbyStep !== 2) return;
    var mr = $('#modal-root'); if (mr && mr.children.length) return;
    closeLobbyCons();
  });

  /* ────────────────────────────── 테마 선택(로비 · 성좌 N개 자동) ────────────────────────────── */
  /* THEME_CONSTELLATIONS(N개) × THEME_INDEX 테마 목록으로 성좌 탭과 실시간 성좌 SVG 미니맵을 그린다.
     · 완주한 테마(slot)의 별은 금빛 점등 · 이웃한 두 별이 모두 켜지면 그 별자리 선이 빛난다
     · 전부 완주 시 성좌 전체 점등(정적 radial glow + 가벼운 opacity 호흡만 · 무한 blur 없음)
     · 중심 문양 = c.motif ('compass' 나침반 장미 · 'seed' 씨앗 별 · 'hourglass' 모래시계 별 · 'key' 열쇠 별 · 'gear' 톱니바퀴 별 · 'crown' 왕관 별 · 'lantern' 등불 별 · 'mirror' 거울 별) — 새 성좌는 THEME_CONSTELLATIONS에 한 줄 + motif */
  /* ── 성좌 대문 천문도 — 1536×864 수채화 천문도 배경 위에 금빛 보석 별·천문 궤적을 얹는다 (README_CONSTELLATION_ART §4 좌표) ── */
  var STAR_POS = [[430, 550], [600, 370], [768, 470], [936, 370], [1106, 550]];
  var CONS_BG = {
    constellation_01_compass: 'img/constellations/bg_constellation_01_compass.webp',
    constellation_02_seed: 'img/constellations/bg_constellation_02_seed.webp',
    constellation_03_hourglass: 'img/constellations/bg_constellation_03_hourglass.webp',
    constellation_04_key: 'img/constellations/bg_constellation_04_key.webp',
    constellation_05_gear: 'img/constellations/bg_constellation_05_gear.webp',
    constellation_06_crown: 'img/constellations/bg_constellation_06_crown.webp',
    constellation_07_lantern: 'img/constellations/bg_constellation_07_lantern.webp',
    constellation_08_mirror: 'img/constellations/bg_constellation_08_mirror.webp'
  };
  /* 천문도 배경 파일이 아직 없으면(병렬 생성 중 등) 카드·판을 .no-bg 별가루 폴백으로 되돌린다 — 실패는 경로별 한 번만 기억 */
  var CONS_BG_MISS = {};
  function consBgMiss(path) {
    if (!path || CONS_BG_MISS[path] !== undefined) return;
    CONS_BG_MISS[path] = null; /* 확인 중 */
    var im = new Image();
    im.onload = function () { CONS_BG_MISS[path] = false; };
    im.onerror = function () {
      CONS_BG_MISS[path] = true;
      $$('.starmap .starmap-plane').forEach(function (pl) {
        if (pl.style.backgroundImage && pl.style.backgroundImage.indexOf(path) >= 0) {
          pl.style.backgroundImage = '';
          pl.classList.add('no-bg');
          var card = pl.closest ? pl.closest('.starmap') : null;
          if (card) card.classList.remove('has-bg');
        }
      });
    };
    im.src = path + (window.ANGAE_ASSET_V ? '?v=' + encodeURIComponent(window.ANGAE_ASSET_V) : '');
  }
  function consBg(c) {
    var p = (c && (CONS_BG[c.id] || c.bg)) || '';
    if (!p) return '';
    if (CONS_BG_MISS[p] === true) return '';
    if (CONS_BG_MISS[p] === undefined) consBgMiss(p);
    return p + (window.ANGAE_ASSET_V ? '?v=' + encodeURIComponent(window.ANGAE_ASSET_V) : '');
  }
  /* 4각 별빛(✦) 실루엣 — 오목한 곡선 사이드 */
  function spark4Path(cx, cy, L, w) {
    var kx = w * 0.16, ky = w * 0.16;
    return 'M' + cx + ' ' + (cy - L) +
      ' Q' + (cx + kx).toFixed(1) + ' ' + (cy - ky).toFixed(1) + ' ' + (cx + w).toFixed(1) + ' ' + cy +
      ' Q' + (cx + kx).toFixed(1) + ' ' + (cy + ky).toFixed(1) + ' ' + cx + ' ' + (cy + L) +
      ' Q' + (cx - kx).toFixed(1) + ' ' + (cy + ky).toFixed(1) + ' ' + (cx - w).toFixed(1) + ' ' + cy +
      ' Q' + (cx - kx).toFixed(1) + ' ' + (cy - ky).toFixed(1) + ' ' + cx + ' ' + (cy - L) + ' Z';
  }
  function consStarCenter(c, cx, cy) {
    var motif = (c && c.motif) ? c.motif : 'compass';
    if (motif === 'hourglass') {
      /* 모래시계의 별 문양 — 위아래 황동 틀 막대(끝 장식 점) + 두 유리구(금선 X자 모래시계) ·
         위 구슬에서 목으로 흐르는 모래(깔때기·떨어지는 모래알·물줄기·아래 더미).
         가운데 별(03)이 목 부분을 덮으므로 위·아래 유리구와 틀 막대가 별 둘레로 읽히게 키웠다. */
      var hg = '<g class="sm-hourglass" aria-hidden="true">';
      hg += '<path class="sm-hg-frame" d="M' + (cx - 112) + ' ' + (cy - 164) + ' L' + (cx + 112) + ' ' + (cy - 164) + ' M' + (cx - 112) + ' ' + (cy + 164) + ' L' + (cx + 112) + ' ' + (cy + 164) + '"/>';
      hg += '<circle class="sm-hg-knob" cx="' + (cx - 121) + '" cy="' + (cy - 164) + '" r="7"/><circle class="sm-hg-knob" cx="' + (cx + 121) + '" cy="' + (cy - 164) + '" r="7"/><circle class="sm-hg-knob" cx="' + (cx - 121) + '" cy="' + (cy + 164) + '" r="7"/><circle class="sm-hg-knob" cx="' + (cx + 121) + '" cy="' + (cy + 164) + '" r="7"/>';
      hg += '<path class="sm-hg-glass" d="M' + (cx - 100) + ' ' + (cy - 152) + ' C' + (cx - 92) + ' ' + (cy - 112) + ' ' + (cx - 46) + ' ' + (cy - 56) + ' ' + (cx - 10) + ' ' + (cy - 14) + ' L' + (cx + 10) + ' ' + (cy - 14) + ' C' + (cx + 46) + ' ' + (cy - 56) + ' ' + (cx + 92) + ' ' + (cy - 112) + ' ' + (cx + 100) + ' ' + (cy - 152) + ' Z"/>';
      hg += '<path class="sm-hg-glass" d="M' + (cx - 10) + ' ' + (cy + 14) + ' C' + (cx - 46) + ' ' + (cy + 56) + ' ' + (cx - 92) + ' ' + (cy + 112) + ' ' + (cx - 100) + ' ' + (cy + 152) + ' L' + (cx + 100) + ' ' + (cy + 152) + ' C' + (cx + 92) + ' ' + (cy + 112) + ' ' + (cx + 46) + ' ' + (cy + 56) + ' ' + (cx + 10) + ' ' + (cy + 14) + ' Z"/>';
      hg += '<path class="sm-hg-neck" d="M' + (cx - 12) + ' ' + (cy - 18) + ' L' + (cx - 12) + ' ' + (cy + 18) + ' M' + (cx + 12) + ' ' + (cy - 18) + ' L' + (cx + 12) + ' ' + (cy + 18) + '"/>';
      hg += '<path class="sm-hg-sand" d="M' + (cx - 56) + ' ' + (cy - 132) + ' Q' + cx + ' ' + (cy - 120) + ' ' + (cx + 56) + ' ' + (cy - 132) + ' L' + (cx + 9) + ' ' + (cy - 16) + ' L' + (cx - 9) + ' ' + (cy - 16) + ' Z"/>';
      hg += '<path class="sm-hg-sand" d="M' + (cx - 84) + ' ' + (cy + 152) + ' Q' + cx + ' ' + (cy + 58) + ' ' + (cx + 84) + ' ' + (cy + 152) + ' Z"/>';
      hg += '<path class="sm-hg-stream" d="M' + cx + ' ' + (cy + 42) + ' L' + cx + ' ' + (cy + 64) + '"/>';
      hg += '<circle class="sm-hg-grain" cx="' + (cx - 34) + '" cy="' + (cy - 114) + '" r="4.4"/><circle class="sm-hg-grain" cx="' + (cx + 30) + '" cy="' + (cy - 124) + '" r="3.4"/><circle class="sm-hg-grain" cx="' + (cx + 4) + '" cy="' + (cy - 102) + '" r="2.8"/>';
      hg += '</g>';
      return hg;
    }
    if (motif === 'gear') {
      /* 톱니의 별 문양 — 가운데 별을 감싸 도는 황동 톱니바퀴(12니 · 바깥 r122 · 이뿌리 r90) + 이뿌리 안쪽 점선 테두리 링(r80) + 이 사이 리벳 점 12 +
         오른쪽 아래 기대 선 작은 톱니(8니 · 바깥 r40 · 이뿌리 r27 · 축 핀) + 4각 별가루·점.
         가운데 별(링 r66·눈금 r77)과 이름표 칩이 가운데를 덮으므로, 큰 톱니는 별 링 바깥 띠(90~122)로,
         작은 톱니는 가운데 칩 오른쪽 빈칸(칩 끝 907u ~ 이웃 별 링 1038u)에 읽히게 배치했다. */
      function cogPath(gx, gy, rTip, rRoot, teeth, tipHalf, rootHalf) {
        var st = 2 * Math.PI / teeth, d = '', i;
        function pt(r, ang) { return (gx + Math.cos(ang) * r).toFixed(1) + ' ' + (gy + Math.sin(ang) * r).toFixed(1); }
        for (i = 0; i < teeth; i++) {
          var b = i * st - Math.PI / 2, nb = (i + 1) * st - Math.PI / 2;
          if (i === 0) d += 'M' + pt(rRoot, b - rootHalf * st);
          d += ' L' + pt(rTip, b - tipHalf * st);
          d += ' A' + rTip + ' ' + rTip + ' 0 0 1 ' + pt(rTip, b + tipHalf * st);
          d += ' L' + pt(rRoot, b + rootHalf * st);
          d += ' A' + rRoot + ' ' + rRoot + ' 0 0 1 ' + pt(rRoot, nb - rootHalf * st);
        }
        return d + ' Z';
      }
      var sx2 = cx + 214, sy2 = cy + 96; /* 작은 톱니 중심 (982·566u) */
      var gr = '<g class="sm-gear" aria-hidden="true">';
      gr += '<path class="sm-gear-ring" d="' + cogPath(cx, cy, 122, 90, 12, 0.17, 0.29) + '"/>';
      gr += '<circle class="sm-gear-rim" cx="' + cx + '" cy="' + cy + '" r="80"/>';
      for (var ri = 0; ri < 12; ri++) {
        var ra = ri * Math.PI / 6 + Math.PI / 12;
        gr += '<circle class="sm-gear-rivet" cx="' + (cx + Math.cos(ra) * 85.3).toFixed(1) + '" cy="' + (cy + Math.sin(ra) * 85.3).toFixed(1) + '" r="2.6"/>';
      }
      gr += '<path class="sm-gear-small" d="' + cogPath(sx2, sy2, 40, 27, 8, 0.18, 0.31) + '"/>';
      gr += '<circle class="sm-gear-pin" cx="' + sx2 + '" cy="' + sy2 + '" r="11"/>';
      gr += '<circle class="sm-gear-pin-dot" cx="' + sx2 + '" cy="' + sy2 + '" r="4"/>';
      gr += '<path class="sm-gear-spark" d="' + spark4Path(sx2 - 26, sy2 - 58, 12, 7) + '"/>';
      gr += '<circle class="sm-gear-dot" cx="' + (cx - 28) + '" cy="' + (cy - 148) + '" r="4"/><circle class="sm-gear-dot" cx="' + (cx + 32) + '" cy="' + (cy - 144) + '" r="3"/><circle class="sm-gear-dot" cx="' + (sx2 + 44) + '" cy="' + (sy2 + 28) + '" r="3.6"/><circle class="sm-gear-dot" cx="' + (sx2 - 16) + '" cy="' + (sy2 + 50) + '" r="2.6"/>';
      gr += '</g>';
      return gr;
    }
    if (motif === 'crown') {
      /* 왕관의 별 문양 — 가운데 별을 감싸는 금선 왕관 둘레띠(밴드 r93 · 안쪽 점선 테두리 r81 · 보석 5 · 장식 점 4) +
         위로 솟는 뿔 다섯(바깥 뿔 2 · 안쪽 뿔 2 · 가운데 긴 첨탑 1, 끝마다 진주 알) + 4각 별가루 3 · 점 2.
         가운데 별(링 r66·눈금 r77)과 이름표 칩, 위쪽 이웃 별 두 개(600·370 / 936·370)의 이름표 칩(칩 27 오른끝 747~733u · 칩 29 왼끝 769~783u,
         y 231~300)이 위쪽을 막으므로, 둘레띠는 별 링 바깥 띠(81~99)로, 뿔은 이웃 별·칩과 닿지 않는 빈 통로(|dx|≤95 · y≥300)로 잡고,
         가운데 첨탑만 두 칩 사이 실제 틈(가운데 cx−10 = 758u · 폭 13u)을 지나 위로 길게(cx−10 · cy−248) 뻗게 했다. */
      var cr = '<g class="sm-crown" aria-hidden="true">';
      cr += '<circle class="sm-crown-band" cx="' + cx + '" cy="' + cy + '" r="93"/>';
      cr += '<circle class="sm-crown-rim" cx="' + cx + '" cy="' + cy + '" r="81"/>';
      cr += '<path class="sm-crown-spike" d="M' + (cx - 86) + ' ' + (cy - 56) + ' Q' + (cx - 84) + ' ' + (cy - 98) + ' ' + (cx - 84) + ' ' + (cy - 140) + ' Q' + (cx - 72) + ' ' + (cy - 98) + ' ' + (cx - 60) + ' ' + (cy - 58) + ' Z"/>';
      cr += '<path class="sm-crown-spike" d="M' + (cx + 86) + ' ' + (cy - 56) + ' Q' + (cx + 84) + ' ' + (cy - 98) + ' ' + (cx + 84) + ' ' + (cy - 140) + ' Q' + (cx + 72) + ' ' + (cy - 98) + ' ' + (cx + 60) + ' ' + (cy - 58) + ' Z"/>';
      cr += '<path class="sm-crown-spike" d="M' + (cx - 56) + ' ' + (cy - 82) + ' Q' + (cx - 52) + ' ' + (cy - 118) + ' ' + (cx - 54) + ' ' + (cy - 154) + ' Q' + (cx - 40) + ' ' + (cy - 118) + ' ' + (cx - 26) + ' ' + (cy - 84) + ' Z"/>';
      cr += '<path class="sm-crown-spike" d="M' + (cx + 56) + ' ' + (cy - 82) + ' Q' + (cx + 52) + ' ' + (cy - 118) + ' ' + (cx + 54) + ' ' + (cy - 154) + ' Q' + (cx + 40) + ' ' + (cy - 118) + ' ' + (cx + 26) + ' ' + (cy - 84) + ' Z"/>';
      cr += '<path class="sm-crown-spire" d="M' + (cx - 25) + ' ' + (cy - 84) + ' Q' + (cx - 19) + ' ' + (cy - 140) + ' ' + (cx - 10) + ' ' + (cy - 248) + ' Q' + (cx - 1) + ' ' + (cy - 140) + ' ' + (cx + 5) + ' ' + (cy - 84) + ' Z"/>';
      cr += '<circle class="sm-crown-gem" cx="' + cx + '" cy="' + (cy - 93) + '" r="5.8"/>';
      cr += '<circle class="sm-crown-gem" cx="' + (cx - 59) + '" cy="' + (cy - 72) + '" r="5.2"/><circle class="sm-crown-gem" cx="' + (cx + 59) + '" cy="' + (cy - 72) + '" r="5.2"/>';
      cr += '<circle class="sm-crown-gem" cx="' + (cx - 84) + '" cy="' + (cy - 39) + '" r="5.2"/><circle class="sm-crown-gem" cx="' + (cx + 84) + '" cy="' + (cy - 39) + '" r="5.2"/>';
      cr += '<circle class="sm-crown-gem" cx="' + (cx - 10) + '" cy="' + (cy - 252) + '" r="7"/>';
      cr += '<circle class="sm-crown-gem" cx="' + (cx - 54) + '" cy="' + (cy - 157) + '" r="4.8"/><circle class="sm-crown-gem" cx="' + (cx + 54) + '" cy="' + (cy - 157) + '" r="4.8"/>';
      cr += '<circle class="sm-crown-gem" cx="' + (cx - 84) + '" cy="' + (cy - 144) + '" r="5"/><circle class="sm-crown-gem" cx="' + (cx + 84) + '" cy="' + (cy - 144) + '" r="5"/>';
      cr += '<path class="sm-crown-spark" d="' + spark4Path(cx - 10, cy - 282, 13, 7) + '"/>';
      cr += '<path class="sm-crown-spark" d="' + spark4Path(cx - 116, cy - 264, 11, 6) + '"/><path class="sm-crown-spark" d="' + spark4Path(cx + 116, cy - 264, 11, 6) + '"/>';
      cr += '<circle class="sm-crown-dot" cx="' + (cx - 91) + '" cy="' + (cy - 19) + '" r="2.8"/><circle class="sm-crown-dot" cx="' + (cx + 91) + '" cy="' + (cy - 19) + '" r="2.8"/>';
      cr += '<circle class="sm-crown-dot" cx="' + (cx - 91) + '" cy="' + (cy + 19) + '" r="2.8"/><circle class="sm-crown-dot" cx="' + (cx + 91) + '" cy="' + (cy + 19) + '" r="2.8"/>';
      cr += '<circle class="sm-crown-dot" cx="' + (cx - 148) + '" cy="' + (cy - 286) + '" r="3.8"/><circle class="sm-crown-dot" cx="' + (cx + 148) + '" cy="' + (cy - 286) + '" r="3.8"/>';
      cr += '</g>';
      return cr;
    }
    if (motif === 'lantern') {
      /* 등불의 별 문양 — 가운데 별을 등불 심지로 품는 금선 등불: 고리(cy−131) + 줄 + 지붕(모자) + 유리 등몸통(둥근 사각) + 세로 살 2 + 빛살 6 + 4각 별가루 4 + 지붕 구슬 2.
         가운데 별(링 r66·눈금 r77)과 이름표 칩이 가운데를 덮으므로, 등몸통은 별 링 바깥 띠(최소 반경 85u)로 감싸고 아래 가장자리(cy+86)는 가운데 별 아래 칩 뒤로 숨는다.
         위쪽 이웃 별 두 개(600·370 / 936·370)와 위 칩(32·34, y 231~301) 사이 빈 통로에 고리를 두고(간극 ≥29u), 빛살은 좌우 12°·0°·−12°(r100→116~118), 별가루는 지붕 어깨(250°·290° r124)과 몸통 아래 양옆(205°·335° r104, 가운데 칩 위)에 놓았다. */
      var ln = '<g class="sm-lantern" aria-hidden="true">';
      ln += '<circle class="sm-lantern-hook" cx="' + cx + '" cy="' + (cy - 131) + '" r="9"/>';
      ln += '<path class="sm-lantern-cord" d="M' + cx + ' ' + (cy - 122) + ' V' + (cy - 112) + '"/>';
      ln += '<path class="sm-lantern-cap" d="M' + (cx - 36) + ' ' + (cy - 112) + ' Q' + cx + ' ' + (cy - 118) + ' ' + (cx + 36) + ' ' + (cy - 112) + ' L' + (cx + 62) + ' ' + (cy - 86) + ' Q' + cx + ' ' + (cy - 84) + ' ' + (cx - 62) + ' ' + (cy - 86) + ' Z"/>';
      ln += '<path class="sm-lantern-body" d="M' + (cx - 54) + ' ' + (cy - 86) + ' C' + (cx - 98) + ' ' + (cy - 56) + ' ' + (cx - 104) + ' ' + (cy + 56) + ' ' + (cx - 54) + ' ' + (cy + 86) + ' L' + (cx + 54) + ' ' + (cy + 86) + ' C' + (cx + 104) + ' ' + (cy + 56) + ' ' + (cx + 98) + ' ' + (cy - 56) + ' ' + (cx + 54) + ' ' + (cy - 86) + ' Z"/>';
      ln += '<path class="sm-lantern-rib" d="M' + (cx - 78) + ' ' + (cy - 44) + ' C' + (cx - 88) + ' ' + (cy - 18) + ' ' + (cx - 88) + ' ' + (cy + 18) + ' ' + (cx - 78) + ' ' + (cy + 44) + '"/>';
      ln += '<path class="sm-lantern-rib" d="M' + (cx + 78) + ' ' + (cy - 44) + ' C' + (cx + 88) + ' ' + (cy - 18) + ' ' + (cx + 88) + ' ' + (cy + 18) + ' ' + (cx + 78) + ' ' + (cy + 44) + '"/>';
      [-1, 1].forEach(function (sd) {
        [[12, 116], [0, 118], [-12, 116]].forEach(function (rd) {
          var a = rd[0] * Math.PI / 180, r0 = 100, r1 = rd[1];
          ln += '<path class="sm-lantern-ray" d="M' + (cx + sd * r0 * Math.cos(a)).toFixed(1) + ' ' + (cy + r0 * Math.sin(a)).toFixed(1) + ' L' + (cx + sd * r1 * Math.cos(a)).toFixed(1) + ' ' + (cy + r1 * Math.sin(a)).toFixed(1) + '"/>';
        });
      });
      [[250, 124, 8], [290, 124, 8], [205, 104, 9], [335, 104, 9]].forEach(function (sp) {
        var sa = sp[0] * Math.PI / 180, sr = sp[1], sL = sp[2];
        ln += '<path class="sm-lantern-spark" d="' + spark4Path(+(cx + sr * Math.cos(sa)).toFixed(1), +(cy + sr * Math.sin(sa)).toFixed(1), sL, +(sL * 0.56).toFixed(1)) + '"/>';
      });
      ln += '<circle class="sm-lantern-bead" cx="' + (cx - 38) + '" cy="' + (cy - 104) + '" r="4.2"/><circle class="sm-lantern-bead" cx="' + (cx + 38) + '" cy="' + (cy - 104) + '" r="4.2"/>';
      ln += '</g>';
      return ln;
    }
    if (motif === 'mirror') {
      /* 거울의 별 문양 — 가운데 별을 비추는 금선 손거울: 타원 테두리 띠(바깥 rx100·ry126 / 안 rx86·ry108 · evenodd) + 점선 띠(rx93·ry117) +
         유리 왼편 대각 반사광 2줄 + 꼭대기 보석 1 + 어깨 구슬 2 + 좌우 빛살 6(r108→120 · ±12°·0°) + 4각 별가루 4(좌우 r140 · 어깨 240°·300° r142) +
         좌우 점 2(r170) + 목 장식 + 손잡이(아래로 잦아드는 자루 · 마디 선 2 · 끝 구슬 · 매듭 점).
         가운데 별(링 r66·눈금 r77)은 유리 안에 들어가고, 위쪽 이웃 별 37·39(600·370 / 936·370) 눈금(r77)과의 간극 ≥10u — 타원 꼭대기(y=344)는 위 칩(y≈231~301) 아래 43u 여유.
         아래 타원 끝(cy+126)은 가운데 칩(38) 뒤로 숨고 손잡이(cy+146~250)는 칩 아래로 드러난다. */
      function ell(e2x, e2y, rx, ry) {
        return 'M' + (e2x - rx) + ' ' + e2y + ' A' + rx + ' ' + ry + ' 0 1 0 ' + (e2x + rx) + ' ' + e2y + ' A' + rx + ' ' + ry + ' 0 1 0 ' + (e2x - rx) + ' ' + e2y + ' Z';
      }
      var mr = '<g class="sm-mirror" aria-hidden="true">';
      mr += '<path class="sm-mirror-frame" fill-rule="evenodd" d="' + ell(cx, cy, 100, 126) + ' ' + ell(cx, cy, 86, 108) + '"/>';
      mr += '<ellipse class="sm-mirror-rim" cx="' + cx + '" cy="' + cy + '" rx="93" ry="117"/>';
      mr += '<path class="sm-mirror-glint" d="M' + (cx - 62) + ' ' + (cy - 60) + ' L' + (cx - 44) + ' ' + (cy - 78) + ' M' + (cx - 74) + ' ' + (cy - 44) + ' L' + (cx - 64) + ' ' + (cy - 54) + '"/>';
      mr += '<circle class="sm-mirror-gem" cx="' + cx + '" cy="' + (cy - 126) + '" r="5"/>';
      mr += '<circle class="sm-mirror-bead" cx="' + (cx - 40) + '" cy="' + (cy - 111) + '" r="4"/><circle class="sm-mirror-bead" cx="' + (cx + 40) + '" cy="' + (cy - 111) + '" r="4"/>';
      [-1, 1].forEach(function (sd) {
        [[12, 120], [0, 122], [-12, 120]].forEach(function (rd) {
          var a = rd[0] * Math.PI / 180, r0 = 108, r1 = rd[1];
          mr += '<path class="sm-mirror-ray" d="M' + (cx + sd * r0 * Math.cos(a)).toFixed(1) + ' ' + (cy + r0 * Math.sin(a)).toFixed(1) + ' L' + (cx + sd * r1 * Math.cos(a)).toFixed(1) + ' ' + (cy + r1 * Math.sin(a)).toFixed(1) + '"/>';
        });
      });
      [[180, 140, 12], [0, 140, 12], [240, 142, 9], [300, 142, 9]].forEach(function (sp) {
        var sa = sp[0] * Math.PI / 180, sr = sp[1], sL = sp[2];
        mr += '<path class="sm-mirror-spark" d="' + spark4Path(+(cx + sr * Math.cos(sa)).toFixed(1), +(cy + sr * Math.sin(sa)).toFixed(1), sL, +(sL * 0.56).toFixed(1)) + '"/>';
      });
      mr += '<circle class="sm-mirror-dot" cx="' + (cx - 170) + '" cy="' + cy + '" r="3.2"/><circle class="sm-mirror-dot" cx="' + (cx + 170) + '" cy="' + cy + '" r="3.2"/>';
      mr += '<rect class="sm-mirror-neck" x="' + (cx - 22) + '" y="' + (cy + 118) + '" width="44" height="28" rx="10"/>';
      mr += '<path class="sm-mirror-handle" d="M' + (cx - 16) + ' ' + (cy + 146) + ' L' + (cx + 16) + ' ' + (cy + 146) + ' L' + (cx + 11) + ' ' + (cy + 214) + ' Q' + cx + ' ' + (cy + 228) + ' ' + (cx - 11) + ' ' + (cy + 214) + ' Z"/>';
      mr += '<path class="sm-mirror-grip" d="M' + (cx - 14) + ' ' + (cy + 172) + ' H' + (cx + 14) + ' M' + (cx - 13) + ' ' + (cy + 186) + ' H' + (cx + 13) + '"/>';
      mr += '<circle class="sm-mirror-knob" cx="' + cx + '" cy="' + (cy + 238) + '" r="12"/>';
      mr += '<circle class="sm-mirror-dot" cx="' + cx + '" cy="' + (cy + 262) + '" r="3.6"/>';
      mr += '</g>';
      return mr;
    }
    if (motif === 'key') {
      /* 열쇠의 별 문양 — 가운데 별 위 둥근 고리(보우: 금선 고리 + 점선 안고리 + 4각 별빛 구슬 + 좌우 장식점)와
         별 아래로 내려온 황동 자루(칼라 마디 2줄) + 오른쪽 두 칸 이빨(비트) + 작은 별가루.
         가운데 별의 링(r66)과 이름표 칩이 가운데를 덮으므로, 고리는 별 위 빈 창(cy−116)에, 자루·이빨은 칩 아래(cy+146~+270)에 읽히게 배치했다. */
      var k = '<g class="sm-key" aria-hidden="true">';
      k += '<circle class="sm-key-bow" cx="' + cx + '" cy="' + (cy - 116) + '" r="46"/>';
      k += '<circle class="sm-key-bow-in" cx="' + cx + '" cy="' + (cy - 116) + '" r="23"/>';
      k += '<path class="sm-key-gem" d="' + spark4Path(cx, cy - 116, 14, 8) + '"/>';
      k += '<circle class="sm-key-knob" cx="' + (cx - 52) + '" cy="' + (cy - 116) + '" r="6.5"/><circle class="sm-key-knob" cx="' + (cx + 52) + '" cy="' + (cy - 116) + '" r="6.5"/>';
      k += '<rect class="sm-key-shaft" x="' + (cx - 7) + '" y="' + (cy - 74) + '" width="14" height="344" rx="7"/>';
      k += '<path class="sm-key-collar" d="M' + (cx - 21) + ' ' + (cy + 146) + ' H' + (cx + 21) + ' M' + (cx - 15) + ' ' + (cy + 160) + ' H' + (cx + 15) + '"/>';
      k += '<path class="sm-key-bit" d="M' + (cx + 7) + ' ' + (cy + 176) + ' H' + (cx + 68) + ' V' + (cy + 206) + ' H' + (cx + 44) + ' V' + (cy + 222) + ' H' + (cx + 68) + ' V' + (cy + 262) + ' H' + (cx + 7) + ' Z"/>';
      k += '<path class="sm-key-spark" d="' + spark4Path(cx - 76, cy - 144, 11, 6) + '"/>';
      k += '<circle class="sm-key-dot" cx="' + (cx + 74) + '" cy="' + (cy - 150) + '" r="4.4"/><circle class="sm-key-dot" cx="' + (cx - 64) + '" cy="' + (cy - 92) + '" r="3.2"/><circle class="sm-key-dot" cx="' + (cx - 46) + '" cy="' + (cy + 230) + '" r="4"/><circle class="sm-key-dot" cx="' + (cx - 60) + '" cy="' + (cy + 182) + '" r="2.8"/>';
      k += '</g>';
      return k;
    }
    if (motif === 'seed') {
      /* 씨앗의 별 문양 — 가운데 별을 감싸는 씨앗 껍질(금선) + 위로 돋는 새싹 잎 두 장 + 씨앗 점 */
      var s = '<g class="sm-seed" aria-hidden="true">';
      s += '<path class="sm-seed-body" d="M' + cx + ' ' + (cy - 110) + ' C' + (cx + 66) + ' ' + (cy - 64) + ' ' + (cx + 62) + ' ' + (cy + 32) + ' ' + cx + ' ' + (cy + 72) + ' C' + (cx - 62) + ' ' + (cy + 32) + ' ' + (cx - 66) + ' ' + (cy - 64) + ' ' + cx + ' ' + (cy - 110) + ' Z"/>';
      s += '<path class="sm-seed-core" d="M' + cx + ' ' + (cy - 80) + ' C' + (cx + 34) + ' ' + (cy - 50) + ' ' + (cx + 32) + ' ' + (cy + 24) + ' ' + cx + ' ' + (cy + 48) + ' C' + (cx - 32) + ' ' + (cy + 24) + ' ' + (cx - 34) + ' ' + (cy - 50) + ' ' + cx + ' ' + (cy - 80) + ' Z"/>';
      s += '<path class="sm-seed-leaf" d="M' + cx + ' ' + (cy - 110) + ' C' + (cx - 14) + ' ' + (cy - 124) + ' ' + (cx - 28) + ' ' + (cy - 142) + ' ' + (cx - 34) + ' ' + (cy - 162) + ' C' + (cx - 12) + ' ' + (cy - 150) + ' ' + (cx - 2) + ' ' + (cy - 130) + ' ' + cx + ' ' + (cy - 110) + ' Z"/>';
      s += '<path class="sm-seed-leaf" d="M' + cx + ' ' + (cy - 110) + ' C' + (cx + 14) + ' ' + (cy - 124) + ' ' + (cx + 28) + ' ' + (cy - 142) + ' ' + (cx + 34) + ' ' + (cy - 162) + ' C' + (cx + 12) + ' ' + (cy - 150) + ' ' + (cx + 2) + ' ' + (cy - 130) + ' ' + cx + ' ' + (cy - 110) + ' Z"/>';
      s += '<circle class="sm-seed-dot" cx="' + (cx - 100) + '" cy="' + (cy + 40) + '" r="5"/><circle class="sm-seed-dot" cx="' + (cx + 100) + '" cy="' + (cy + 40) + '" r="5"/>';
      s += '</g>';
      return s;
    }
    var rose = '';
    [0, 45, 90, 135, 180, 225, 270, 315].forEach(function (deg) {
      var a = deg * Math.PI / 180, L = (deg % 90 === 0) ? 142 : 96, t = (deg % 90 === 0) ? 24 : 17;
      var px = cx + Math.sin(a) * L, py = cy - Math.cos(a) * L;
      var sx = Math.sin(a + Math.PI / 2) * t, sy = -Math.cos(a + Math.PI / 2) * t;
      rose += '<path d="M' + px.toFixed(1) + ' ' + py.toFixed(1) + ' L' + (cx + sx).toFixed(1) + ' ' + (cy + sy).toFixed(1) + ' L' + (cx - sx).toFixed(1) + ' ' + (cy - sy).toFixed(1) + ' Z"/>';
    });
    return '<g class="sm-rose" aria-hidden="true"><circle class="sm-rose-ring" cx="' + cx + '" cy="' + cy + '" r="168"/>' + rose + '</g><circle class="sm-hub" cx="' + cx + '" cy="' + cy + '" r="7"/>';
  }
  function consShortName(c) { return String((c && c.name) || '').split(' ')[0] || '성좌'; }
  /* 이웃한 두 별을 잇는 천문 궤적 — 직선 대신 살짝 위로 휘는 2차 베지어 */
  function segCtrl(a, b) {
    var dx = b[0] - a[0], dy = b[1] - a[1], len = Math.sqrt(dx * dx + dy * dy) || 1;
    var bend = Math.min(len * 0.20, 46);
    return [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2 - bend];
  }
  function qPoint(a, c, b, t) {
    var u = 1 - t;
    return [u * u * a[0] + 2 * u * t * c[0] + t * t * b[0], u * u * a[1] + 2 * u * t * c[1] + t * t * b[1]];
  }
  function starMapHtml(c, items) {
    var P = (window.ANGAE && ANGAE.profile) ? ANGAE.profile() : null;
    var n = items.length; if (!n) return '';
    var on = items.map(function (t) { var ts = P && P.themes && P.themes[String(t.slot)]; return !!(ts && ts.cleared); });
    var lit = on.filter(Boolean).length;
    var full = lit === n;
    var pos = items.map(function (_, i) { return STAR_POS[i] || [Math.round(1536 / (n + 1) * (i + 1)), 470 + ((i % 2) ? -100 : 80)]; });
    var cx = 768, cy = 470, i;
    var svg = '<svg class="starmap-svg" viewBox="0 0 1536 864" role="group" aria-label="' + esc(c.name + ' — 별 ' + n + '개 중 ' + lit + '개가 켜졌어요') + '">';
    svg += '<defs>' +
      '<radialGradient id="smStarOn" cx="38%" cy="32%" r="78%"><stop offset="0" stop-color="#fffdf2"/><stop offset=".3" stop-color="#ffe9a8"/><stop offset=".62" stop-color="#f4c15c"/><stop offset=".88" stop-color="#d18a2a"/><stop offset="1" stop-color="#9c5a14"/></radialGradient>' +
      '<radialGradient id="smStarOff" cx="36%" cy="30%" r="80%"><stop offset="0" stop-color="#3f7e93" stop-opacity=".92"/><stop offset=".55" stop-color="#1a4356" stop-opacity=".92"/><stop offset="1" stop-color="#0a2230" stop-opacity=".96"/></radialGradient>' +
      '<radialGradient id="smHalo" cx="50%" cy="50%" r="50%"><stop offset="0" stop-color="#fff2c4" stop-opacity=".92"/><stop offset=".28" stop-color="#ffd57e" stop-opacity=".56"/><stop offset=".62" stop-color="#f2a93a" stop-opacity=".18"/><stop offset="1" stop-color="#f2a93a" stop-opacity="0"/></radialGradient>' +
      '<radialGradient id="smHaloWide" cx="50%" cy="50%" r="50%"><stop offset="0" stop-color="#ffd98a" stop-opacity=".34"/><stop offset=".55" stop-color="#f2a93a" stop-opacity=".12"/><stop offset="1" stop-color="#f2a93a" stop-opacity="0"/></radialGradient>' +
      '<radialGradient id="smGlowBg" cx="50%" cy="50%" r="50%"><stop offset="0" stop-color="#ffe2a0" stop-opacity=".24"/><stop offset=".55" stop-color="#f6c56b" stop-opacity=".10"/><stop offset="1" stop-color="#f6c56b" stop-opacity="0"/></radialGradient>' +
      '</defs>';
    svg += '<g class="sm-ornament" aria-hidden="true">';
    svg += '<circle class="sm-glowbg" cx="' + cx + '" cy="' + cy + '" r="360" fill="url(#smGlowBg)"/>';
    svg += consStarCenter(c, cx, cy);
    svg += '</g>';
    svg += '<g class="sm-segs" aria-hidden="true">';
    for (i = 0; i < n - 1; i++) {
      var a2 = pos[i], b2 = pos[i + 1], c2 = segCtrl(a2, b2), segOn = on[i] && on[i + 1];
      var dPath = 'M' + a2[0] + ' ' + a2[1] + ' Q' + c2[0].toFixed(1) + ' ' + c2[1].toFixed(1) + ' ' + b2[0] + ' ' + b2[1];
      svg += '<path class="sm-seg-glow' + (segOn ? ' on' : '') + '" d="' + dPath + '"/>';
      svg += '<path class="sm-seg' + (segOn ? ' on' : '') + '" d="' + dPath + '"/>';
      if (segOn) {
        svg += '<path class="sm-seg-hi" d="' + dPath + '"/>';
        var dustT = [0.2, 0.36, 0.5, 0.64, 0.8], dustOff = [11, -13, 15, -11, 9], dustR = [5, 3.8, 5.6, 4, 4.8];
        for (var di = 0; di < dustT.length; di++) {
          var q = qPoint(a2, c2, b2, dustT[di]);
          svg += '<circle class="sm-dust" cx="' + (q[0] + dustOff[di]).toFixed(1) + '" cy="' + (q[1] + (di % 2 ? -9 : 7)).toFixed(1) + '" r="' + dustR[di] + '" style="animation-delay:-' + ((i * 0.7 + di * 0.42) % 3).toFixed(2) + 's"/>';
        }
      }
    }
    svg += '</g>';
    var nodes = '', labels = '';
    items.forEach(function (t, k) {
      var p = pos[k], isOn = on[k];
      nodes += '<g class="sm-star ' + (isOn ? 'on' : 'off') + '" data-slot="' + esc(t.slot) + '" role="button" tabindex="0" aria-label="' + esc('테마 ' + t.slot + ' ' + t.label + (isOn ? ' — 별이 켜졌어요' : ' — 꺼진 별')) + '">';
      nodes += '<circle class="sm-hit" cx="' + p[0] + '" cy="' + p[1] + '" r="112"/>';
      if (isOn) {
        nodes += '<circle class="sm-halo-wide" cx="' + p[0] + '" cy="' + p[1] + '" r="196" fill="url(#smHaloWide)"/>';
        nodes += '<circle class="sm-halo" cx="' + p[0] + '" cy="' + p[1] + '" r="120" fill="url(#smHalo)"/>';
      }
      nodes += '<circle class="sm-ring-b" cx="' + p[0] + '" cy="' + p[1] + '" r="66"/><circle class="sm-ring-b in" cx="' + p[0] + '" cy="' + p[1] + '" r="55"/>';
      var tk = '';
      [0, 90, 180, 270].forEach(function (deg) {
        var a = deg * Math.PI / 180, sx = Math.sin(a), co = Math.cos(a);
        tk += '<line x1="' + (p[0] + sx * 66).toFixed(1) + '" y1="' + (p[1] - co * 66).toFixed(1) + '" x2="' + (p[0] + sx * 77).toFixed(1) + '" y2="' + (p[1] - co * 77).toFixed(1) + '"/>';
        tk += '<circle class="sm-tickdot" cx="' + (p[0] + sx * 60.5).toFixed(1) + '" cy="' + (p[1] - co * 60.5).toFixed(1) + '" r="2.8"/>';
      });
      [45, 135, 225, 315].forEach(function (deg) {
        var a = deg * Math.PI / 180, sx = Math.sin(a), co = Math.cos(a);
        tk += '<circle class="sm-tickdot dim" cx="' + (p[0] + sx * 60.5).toFixed(1) + '" cy="' + (p[1] - co * 60.5).toFixed(1) + '" r="1.9"/>';
      });
      nodes += '<g class="sm-tick">' + tk + '</g>';
      nodes += '<circle class="sm-jewel" cx="' + p[0] + '" cy="' + p[1] + '" r="45" fill="url(#' + (isOn ? 'smStarOn' : 'smStarOff') + ')"/>';
      nodes += '<path class="sm-shine" d="M' + (p[0] - 31) + ' ' + (p[1] - 13) + ' A 34 34 0 0 1 ' + (p[0] - 5) + ' ' + (p[1] - 35) + '"/>';
      nodes += '<path class="sm-spark sm-spark-diag" transform="rotate(45 ' + p[0] + ' ' + p[1] + ')" d="' + spark4Path(p[0], p[1], isOn ? 27 : 17, isOn ? 16 : 10) + '"/>';
      nodes += '<path class="sm-spark" d="' + spark4Path(p[0], p[1], isOn ? 43 : 31, isOn ? 27 : 18) + '"/>';
      nodes += '<circle class="sm-core" cx="' + p[0] + '" cy="' + p[1] + '" r="' + (isOn ? 6.5 : 4.2) + '"/>';
      if (isOn) {
        [[-72, -44, 5], [62, -60, 4], [80, 28, 4.6], [-64, 52, 3.8]].forEach(function (d, dk) {
          nodes += '<circle class="sm-dust" cx="' + (p[0] + d[0]) + '" cy="' + (p[1] + d[1]) + '" r="' + d[2] + '" style="animation-delay:-' + ((k * 0.6 + dk * 0.45) % 3).toFixed(2) + 's"/>';
        });
      }
      nodes += '</g>';
      var ly = p[1] + ((k === 1 || k === 3) ? -104 : 104);
      labels += '<span class="sm-chip' + (isOn ? ' on' : '') + '" data-slot="' + esc(t.slot) + '" style="left:' + (p[0] / 1536 * 100).toFixed(2) + '%;top:' + (ly / 864 * 100).toFixed(2) + '%"><b class="sm-chip-num">' + esc(t.slot) + '</b><span class="sm-chip-dot" aria-hidden="true">·</span><span class="sm-chip-txt">' + esc(t.label) + '</span></span>';
    });
    svg += '<g class="sm-nodes">' + nodes + '</g></svg>';
    var bg = consBg(c);
    var msg = full ? (c.name + ' 완성 — 모든 별이 깨어났어요 ✦') : (lit === 0 ? '테마를 완주하면 별이 하나씩 켜져요' : '별 ' + lit + '개가 켜졌어요 — 다음 별을 이어 가요');
    var h = '<div class="card starmap' + (full ? ' full' : '') + (bg ? ' has-bg' : '') + '" data-cons="' + esc(c.id || '') + '" data-lit="' + lit + '" data-total="' + n + '">';
    h += '<div class="section-h"><h3><span class="sm-star-glyph" aria-hidden="true">' + esc(c.star || '✦') + '</span>' + esc(c.name) + '</h3><span class="n sm-count">별 <b>' + lit + '</b> / ' + n + '</span></div>';
    h += '<div class="starmap-stage"><div class="starmap-plane' + (bg ? '' : ' no-bg') + '"' + (bg ? ' style="background-image:url(' + esc(bg) + ')"' : '') + '>' + svg + '<div class="sm-labels" aria-hidden="true">' + labels + '</div></div></div>';
    h += '<div class="sm-caption"><span class="sm-msg">' + esc(msg) + '</span>' + (full ? '<span class="chip gold sm">' + esc(consShortName(c)) + ' 점등</span>' : '') + '</div></div>';
    return h;
  }
  /* 성좌 미니맵 별 터치/클릭 → 해당 테마 카드로 스크롤 + 금빛 플래시 (열린 테마는 포커스, 준비 중이면 안내) */
  function bindStarmap(el) {
    $$('.starmap .sm-star', el).forEach(function (g) {
      function go() {
        var slot = g.getAttribute('data-slot'); if (!slot) return;
        var card = el.querySelector('.theme-card[data-slot="' + slot + '"]');
        if (!card) return;
        audioPlay('click');
        try { card.scrollIntoView({ behavior: reduceMotion() ? 'auto' : 'smooth', block: 'center' }); } catch (e) { card.scrollIntoView(); }
        $$('.theme-card.sm-flash', el).forEach(function (x) { x.classList.remove('sm-flash'); });
        void card.offsetWidth;
        card.classList.add('sm-flash');
        clearTimeout(card._smFlashT);
        card._smFlashT = setTimeout(function () { card.classList.remove('sm-flash'); }, 1700);
        if (card.disabled) toast('아직 준비 중인 테마예요 — 별이 깨어나면 열려요');
        else { try { card.focus({ preventScroll: true }); } catch (e2) { } }
      }
      g.addEventListener('click', go);
      g.addEventListener('keydown', function (ev) {
        if (ev.key === 'Enter' || ev.key === ' ' || ev.key === 'Spacebar') { ev.preventDefault(); go(); }
      });
    });
  }
  /* 성좌별 테마 묶음 · 상태 요약 — THEME_CONSTELLATIONS가 몇 개든 자동 */
  function consItems(c, list) {
    return list.filter(function (t) { return c.id == null || t.constellation === c.id; }).sort(function (a, b) { return (a.order || 0) - (b.order || 0); });
  }
  function consStats(c, items, P) {
    var lit = 0, openN = 0;
    items.forEach(function (t) {
      var ts = P && P.themes && P.themes[String(t.slot)];
      if (ts && ts.cleared) lit++;
      if (t.enabled !== false && hostThemeOpen(t.slot)) openN++;
    });
    return { lit: lit, n: items.length, openN: openN, open: c.state === 'open' && openN > 0, full: items.length > 0 && lit === items.length };
  }
  var lobbyConsSel = null;
  var lobbyStep = 1; /* 1 = 성좌 선택(키아트 히어로 + 8성좌 카드) · 2 = 선택 성좌 상세(항해도 + 테마 5 카드) — 2단계 전환 */
  function pickLobbyCons(cons, list, P) {
    var i, c, items, done;
    for (i = 0; i < cons.length; i++) { /* ① 아직 완주하지 않은 열린 테마가 있는 첫 성좌 */
      c = cons[i]; if (c.state !== 'open') continue;
      items = consItems(c, list);
      if (!items.some(function (t) { return t.enabled !== false && hostThemeOpen(t.slot); })) continue;
      done = items.every(function (t) { var ts = P && P.themes && P.themes[String(t.slot)]; return t.enabled === false || !!(ts && ts.cleared); });
      if (!done) return c.id;
    }
    for (i = 0; i < cons.length; i++) { /* ② 열린 성좌를 모두 완주했으면 다음(준비 중) 성좌 미리 보기 */
      if (cons[i].state !== 'open' && consItems(cons[i], list).length) return cons[i].id;
    }
    return cons.length ? cons[0].id : null;
  }
  function enterTheme(slot, btn) {
    if (!(window.ANGAE && ANGAE.enter)) return;
    var s = String(slot);
    var cards = $$('.theme-card.open[data-slot]', document).filter(function (c) { return String(c.dataset.slot) === s; });
    if (btn) btn.disabled = true;
    cards.forEach(function (c) { c.disabled = true; });
    ANGAE.enter(slot).then(function () { audioPlay('click'); }).catch(function (err) {
      if (btn) btn.disabled = false;
      cards.forEach(function (c) { c.disabled = false; });
      if (err && err.angaeBankLoad) return; /* registry의 'angae:bank-error' 이벤트가 재시도 모달을 띄운다 */
      toast((err && err.message) || '테마를 열지 못했어요');
    });
  }
  function bindLobbyCards(el) {
    $$('.theme-card.open', el).forEach(function (b) {
      b.addEventListener('click', function () {
        var slot = b.dataset.slot; if (!slot || b.disabled) return;
        enterTheme(slot, b);
      });
    });
  }
  /* 선택한 성좌 하나의 본문 = 성좌 미니맵 + 테마 카드 목록 */
  function lobbyConsHtml(c, list, P) {
    if (!c) return '';
    var items = consItems(c, list), st = consStats(c, items, P);
    var oInfo = hostOpenInfo(), hEnabled = hostEnabled();
    var h = starMapHtml(c, items);
    h += '<div class="card"><div class="section-h"><h3>' + esc(c.name) + '</h3><span class="n">' + (st.open ? '열린 테마 ' + st.openN + ' / ' + items.length : '준비 중 · 열린 테마 ' + st.openN + ' / ' + items.length) + '</span></div>';
    if (!st.open) h += '<div class="card-sub">이 성좌는 아직 준비 중이에요 — 별 다섯이 차례로 깨어나면 여기에서 모험을 시작할 수 있어요.</div>';
    h += '<div class="lobby-grid">';
    items.forEach(function (t) {
      var enabled = t.enabled !== false && hostThemeOpen(t.slot);
      var lockedOut = t.enabled !== false && !enabled;
      var ts = P && P.themes && P.themes[String(t.slot)];
      var cleared = !!(ts && ts.cleared);
      h += '<button type="button" class="theme-card ' + (enabled ? 'open' : 'soon') + (lockedOut ? ' locked' : '') + '" data-slot="' + esc(t.slot) + '" data-locked="' + (lockedOut ? '1' : '0') + '" ' + (enabled ? '' : 'disabled') + '>' +
        '<span class="tc-slot">' + esc(t.slot) + '</span>' +
        '<span class="tc-body"><span class="tc-no">테마 ' + esc(t.no) + ' · ' + esc(t.label) + '</span>' +
        '<span class="tc-title">' + ((enabled || lockedOut) ? '《' + esc(t.chapterTitle) + '》' : '???') + '</span>' +
        '<span class="tc-state">' + (enabled ? (cleared ? '완주 · 다시 보기' : '열림 · 바로 시작') : (lockedOut ? (oInfo && oInfo.beforeStart ? oInfo.startDate + '부터 열려요' : (!hEnabled ? '선생님이 잠시 쉬게 해 두었어요' : '아직 열리지 않았어요 — 여는 날이 되면 열려요')) : '준비 중 — 다음에 열려요')) + '</span></span>' +
        (enabled ? '<span class="tc-go" aria-hidden="true">→</span>' : '<span class="tc-lock" aria-hidden="true">✦</span>') + '</button>';
    });
    h += '</div></div>';
    return h;
  }
  /* ── 로비 2단계 전환 ─────────────────────────────────────────────────────
     1화면 = 키아트 히어로 + 성좌 카드 8장만 (항해도·테마 목록을 아래로 쌓지 않는다)
     2화면 = 상단 '← 성좌 선택' + 선택 성좌의 항해도(천문도) + 테마 카드만
     전환은 CSS 페이드/슬라이드 300ms (grid 한 칸에 겹쳐 교차 전환 · reduced-motion 즉시) */
  function lobbyData() {
    var A = window.ANGAE || {};
    var list = (A.index ? A.index() : []) || [];
    var cons = ((A.constellations ? A.constellations() : []) || []).slice();
    var P = (A.profile ? A.profile() : null);
    if (!cons.length) cons = [{ id: null, order: 1, name: '테마', star: '✦', state: 'open' }];
    cons = cons.sort(function (a, b) { return (a.order || 0) - (b.order || 0); }).filter(function (c) { return consItems(c, list).length; });
    return { list: list, cons: cons, P: P };
  }
  /* Phase 2 — 교사 설정(host.config/host.open)에 따른 잠금 안내 */
  function hostBannerHtml(list) {
    var oInfoR = hostOpenInfo();
    if (!hostEnabled()) return '<div class="card soft host-banner" data-host-banner="disabled">선생님이 별빛 항해록을 잠시 쉬게 해 두었어요. 다시 열릴 때까지 기다려 주세요.</div>';
    if (oInfoR && oInfoR.beforeStart) return '<div class="card soft host-banner" data-host-banner="before-start">모험은 ' + esc(oInfoR.startDate) + '부터 시작해요. 그날 첫 성좌가 열려요!</div>';
    if (oInfoR && oInfoR.openThemes < list.length) return '<div class="card soft host-banner" data-host-banner="limited">지금은 ' + esc(String(oInfoR.openThemes)) + '개 테마까지 열려 있어요. 나머지 테마는 차례로 열려요.</div>';
    return '';
  }
  function lobbyStep1Html(cons, list, P, recId) {
    var h = hostBannerHtml(list);
    h += '<div class="cons-tabs v4l-cons-tabs" role="group" aria-label="성좌 선택 — 성좌를 고르면 항해도와 테마가 열려요">';
    cons.forEach(function (c) {
      var st = consStats(c, consItems(c, list), P);
      h += '<button type="button" class="cons-tab v4-cons-card' + (c.id === recId ? ' rec' : '') + (st.full ? ' full' : '') + '" data-cons="' + esc(c.id == null ? '' : c.id) + '"' +
        ' aria-label="' + esc(c.name + ' — 별 ' + st.lit + ' / ' + st.n + ' · 항해도와 테마 보기') + '">' +
        '<span class="ct-star" aria-hidden="true">' + esc(c.star || '✦') + '</span>' +
        '<span class="ct-body"><span class="ct-name">' + esc(c.name) + '</span>' +
        '<span class="ct-meta">별 <b>' + st.lit + '</b> / ' + st.n + (st.open ? '' : ' · 준비 중') + '</span></span>' +
        '<span class="ct-arrow" aria-hidden="true">›</span></button>';
    });
    return h + '</div>';
  }
  function lobbyStep2Html(cur, list, P) {
    if (!cur) return '';
    return '<div class="v4l-backrow">' +
      '<button type="button" class="v4l-back" id="v4l-back">← 성좌 선택</button>' +
      '<span class="v4l-step-note" aria-hidden="true">항해도 · 테마</span>' +
      '</div>' +
      '<div class="lobby-cons" id="lobby-cons" data-cons="' + esc(cur.id == null ? '' : cur.id) + '">' + lobbyConsHtml(cur, list, P) + '</div>';
  }
  function bindLobbyStep2(el) {
    var s2 = $('#lobby-step2', el); if (!s2) return;
    var bk = $('#v4l-back', s2);
    if (bk) bk.addEventListener('click', function () { audioPlay('click'); closeLobbyCons(); });
    bindLobbyCards(s2); bindStarmap(s2);
  }
  function swapLobbyStep(step, dir) {
    var el = $('#scr-lobby'); if (!el) return;
    var s1 = $('#lobby-step1', el), s2 = $('#lobby-step2', el);
    if (!s1 || !s2) return;
    var from = step === 2 ? s1 : s2, to = step === 2 ? s2 : s1;
    lobbyStep = step; el.dataset.step = String(step);
    var instant = reduceMotion();
    clearTimeout(from._v4OutT); clearTimeout(to._v4InT);
    from.classList.remove('is-in', 'in-fwd', 'in-back');
    to.classList.remove('is-out', 'out-fwd', 'out-back', 'is-in', 'in-fwd', 'in-back');
    to.hidden = false;
    if (!instant) {
      void to.offsetWidth;
      from.classList.add('is-out', dir === 'back' ? 'out-back' : 'out-fwd');
      to.classList.add('is-in', dir === 'back' ? 'in-back' : 'in-fwd');
    }
    from._v4OutT = setTimeout(function () { from.hidden = true; from.classList.remove('is-out', 'out-fwd', 'out-back'); }, instant ? 0 : 320);
    to._v4InT = setTimeout(function () { to.classList.remove('is-in', 'in-fwd', 'in-back'); }, instant ? 0 : 360);
  }
  function openLobbyCons(id) {
    var el = $('#scr-lobby'); if (!el) return;
    var d = lobbyData(); if (!d.cons.length) return;
    var cur = d.cons.filter(function (c) { return (c.id == null ? null : c.id) === (id == null ? null : id); })[0] || d.cons[0];
    lobbyConsSel = cur.id == null ? null : cur.id;
    var s2 = $('#lobby-step2', el);
    if (s2) { s2.innerHTML = lobbyStep2Html(cur, d.list, d.P); bindLobbyStep2(el); }
    swapLobbyStep(2, 'fwd');
    try { window.scrollTo(0, 0); } catch (e) { }
  }
  function closeLobbyCons() {
    swapLobbyStep(1, 'back');
    try { window.scrollTo(0, 0); } catch (e) { }
  }
  window.ANGAE_LOBBY_STEP = function () { return lobbyStep; };

  function renderLobby() {
    var el = $('#scr-lobby'); if (!el) return;
    var d = lobbyData(), list = d.list, cons = d.cons, P = d.P;
    if (!cons.length) { el.innerHTML = ''; return; }
    var recId = pickLobbyCons(cons, list, P);
    if (lobbyConsSel == null || !cons.some(function (c) { return c.id === lobbyConsSel; })) lobbyConsSel = recId;
    if (lobbyStep !== 2) lobbyStep = 1;
    var cur = cons.filter(function (c) { return c.id === lobbyConsSel; })[0] || cons[0];
    var h = '<div class="lobby-steps">' +
      '<div class="lobby-step v4-lobby-step1" id="lobby-step1"' + (lobbyStep === 1 ? '' : ' hidden') + '>' + lobbyStep1Html(cons, list, P, recId) + '</div>' +
      '<div class="lobby-step v4-lobby-step2" id="lobby-step2"' + (lobbyStep === 2 ? '' : ' hidden') + '>' + lobbyStep2Html(cur, list, P) + '</div>' +
      '</div>';
    el.innerHTML = h;
    el.dataset.step = String(lobbyStep);
    $$('.cons-tab', el).forEach(function (b) {
      b.addEventListener('click', function () {
        audioPlay('click');
        openLobbyCons(b.dataset.cons || null);
      });
    });
    bindLobbyStep2(el);
    if (window.ANGAE_V4 && ANGAE_V4.decorateLobby) ANGAE_V4.decorateLobby(el);
  }

  /* ────────────────────────────── 표지 ────────────────────────────── */
  /* 표지 하단 4칩 — 390·360 폭에서도 1줄(nowrap)로 들어가도록 짧은 라벨과 여백 없는 숫자 표기를 쓴다.
     전체 라벨(결말 도감 등)은 title·aria-label 로 보존한다. */
  function coverStatsHTML() {
    var g = clearedCount(), en = S.dex.endingsSeen.length, et = IT.endings.length;
    var itc = S.sheet.items.length, is = IT.souvenirs.length, cn = S.sheet.companions.length, ct = IT.companions.length;
    return '<div class="cover-stats">' +
      '<span class="chip teal" title="관문 ' + g + ' / 10">관문 ' + g + '/10</span>' +
      '<span class="chip" title="결말 도감 ' + en + ' / ' + et + '" aria-label="결말 도감 ' + en + ' / ' + et + '">결말 ' + en + '/' + et + '</span>' +
      '<span class="chip" title="기념품 ' + itc + ' / ' + is + '">기념품 ' + itc + '/' + is + '</span>' +
      '<span class="chip" title="동료 ' + cn + ' / ' + ct + '">동료 ' + cn + '/' + ct + '</span>' +
      '</div>';
  }
  function renderCover() {
    if (rnOn()) { renderCoverRenewal(); return; }
    var el = $('#scr-cover');
    var hasRun = !!S.run || clearedCount() > 0;
    var m = G.meta, cp = m.copy || {};
    var ms = GR.mapshop;
    var ng = nextGateNo();
    var startLabel = hasRun ? ('이어서 모험하기' + (S.run ? ' — ' + gate(S.run.gateNo).place : (ng ? ' — ' + gate(ng).place : ' — 완주'))) : '모험을 시작한다';
    var seen = S.dex.endingsSeen.length;
    var coverLine = G.gates.length + '관문 · 관문 결말 ' + IT.endings.length + ' · 대결말 ' + IT.themeEndings.length + (ms ? ' · 거점 의뢰소 「' + ms.name + '」' : '');
    var html = '';
    html += '<div class="cover"><div class="cover-art"></div><div class="cover-inner">';
    html += '<div class="cover-kicker"><span class="chip gold">별빛 항해록</span><span class="chip">' + esc(m.constellationName || m.arc || '') + '</span><span class="chip">' + esc(m.themeNo + ' ' + m.label) + '</span></div>';
    html += '<h1 class="cover-title">' + (cp.coverTitleHtml || esc(m.chapterTitle)) + '</h1>';
    html += '<div class="cover-chapter">' + esc(coverLine) + '</div>';
    html += '<p class="cover-hook"><span class="hook-full">' + storyHtml(m.hook) + '</span><span class="hook-short">' + storyHtml(m.hook51 || m.hook) + '</span></p>';
    html += '<div class="cover-mode"><span class="mode-badge">교양·문화·상식 탐험</span><span class="mode-note">역사·세계 문화·생활 과학·가치 주제의 객관식·OX 문항</span></div>';
    html += '<div class="cover-actions">';
    html += '<button type="button" class="btn primary" id="btn-start">' + esc(startLabel) + ' →</button>';
    if (hasRun) html += '<button type="button" class="btn" id="btn-fresh">처음부터 새 모험</button>';
    if (S.themeCleared) html += '<button type="button" class="btn" id="btn-revoyage">' + esc(cp.revoyageLabel || '다시 걷기') + '</button>';
    html += '</div>';
    html += coverStatsHTML();
    /* 의뢰소 이름은 길 수 있어(예: 시계탑 역 소포 접수대) 좁은 폭 3열 버튼에 넣으면 잘린다 — 라벨은 짧은 고정 문구, 전체 이름은 aria-label·title로 */
    var msLbl = '의뢰소 ' + (S.themeCleared ? '열기' : '미리 보기');
    html += '<div class="cover-links"><button type="button" class="btn small cover-link" id="btn-go-record">여정 기록</button>' + (ms ? '<button type="button" class="btn small cover-link" id="btn-go-mapshop" aria-label="' + esc('거점 의뢰소 ' + ms.name + ' ' + (S.themeCleared ? '열기' : '미리 보기')) + '" title="' + esc('거점 의뢰소 · ' + ms.name) + '">' + esc(msLbl) + '</button>' : '') + '<button type="button" class="btn small cover-link" id="btn-go-lobby">테마 목록</button></div>';
    html += '</div></div>';
    el.innerHTML = html;

    $('#btn-start', el).addEventListener('click', function () { audioPlay('click'); continueVoyage(); });
    var fb = $('#btn-fresh', el); if (fb) fb.addEventListener('click', function () { confirmFresh(); });
    var rb = $('#btn-revoyage', el); if (rb) rb.addEventListener('click', function () { confirmRevoyage(); });
    $('#btn-go-record', el).addEventListener('click', function () { show('record'); });
    var gm = $('#btn-go-mapshop', el); if (gm) gm.addEventListener('click', function () { show('mapshop'); });
    $('#btn-go-lobby', el).addEventListener('click', function () { show('lobby'); });
  }
  /* RENEWAL v2 ① 표지 — 원본 표지 구도(그림 시원하게 + 제목·정보 아래쪽) 그대로,
     질문형 모바일 훅은 80~100자 컴팩트 카드(13px·2~4줄)로 얹고, 긴 hook 원문은 카드 하단 「원문 보기 ▾」를 펼치면 100% 보존된다.
     학년 밴드 선택은 표지 첫 화면에서 빼고 퀴즈(B3) 화면의 밴드 행에서 고른다. */
  function renderCoverRenewal() {
    var el = $('#scr-cover');
    var RN = window.ANGAE_RENEWAL;
    var hasRun = !!S.run || clearedCount() > 0;
    var m = G.meta, cp = m.copy || {};
    var ms = GR.mapshop;
    var ng = nextGateNo();
    var startLabel = hasRun ? ('이어서 모험하기' + (S.run ? ' — ' + gate(S.run.gateNo).place : (ng ? ' — ' + gate(ng).place : ' — 완주'))) : '모험을 시작한다';
    var seen = S.dex.endingsSeen.length;
    var coverLine = G.gates.length + '관문 · 관문 결말 ' + IT.endings.length + ' · 대결말 ' + IT.themeEndings.length + (ms ? ' · 거점 의뢰소 「' + ms.name + '」' : '');
    var qh = RN.hookFor(SLOT) || (m.hook51 || '');
    var html = '';
    html += '<div class="cover rn-cover"><div class="cover-art"></div><div class="cover-inner">';
    html += '<div class="cover-kicker"><span class="chip gold">별빛 항해록</span><span class="chip">' + esc(m.constellationName || m.arc || '') + '</span><span class="chip">' + esc(m.themeNo + ' ' + m.label) + '</span></div>';
    html += '<h1 class="cover-title">' + (cp.coverTitleHtml || esc(m.chapterTitle)) + '</h1>';
    html += '<div class="cover-chapter">' + esc(coverLine) + '</div>';
    html += '<div class="cover-question" id="cover-question">';
    html += '<p class="cq-text">' + storyHtml(qh) + '</p>';
    html += '<div class="cq-foot">';
    html += '<button type="button" class="cq-tts" data-tts data-tts-compact="1" data-tts-text="' + esc(qh) + '" aria-label="질문 읽어주기" title="질문 읽어주기">🔊</button>';
    html += '<button type="button" class="cq-rate" data-tts-rate title="읽어주기 속도 바꾸기" aria-label="읽어주기 속도">' + esc(RN.rateLabel(ttsRateNow())) + '</button>';
    html += '<button type="button" class="cq-more" id="cq-toggle" aria-expanded="false" aria-controls="cq-orig">원문 보기</button>';
    html += '</div>';
    html += '<div class="cq-orig" id="cq-orig" hidden>';
    html += '<p class="cover-hook"><span class="hook-full">' + storyHtml(m.hook) + '</span></p>';
    html += '<div class="cover-mode"><span class="mode-badge">교양·문화·상식 탐험</span><span class="mode-note">역사·세계 문화·생활 과학·가치 주제의 객관식·OX 문항</span></div>';
    html += '</div>';
    html += '</div>';
    html += '<div class="cover-actions">';
    html += '<button type="button" class="btn primary" id="btn-start">' + esc(startLabel) + ' →</button>';
    if (hasRun) html += '<button type="button" class="btn" id="btn-fresh">처음부터 새 모험</button>';
    if (S.themeCleared) html += '<button type="button" class="btn" id="btn-revoyage">' + esc(cp.revoyageLabel || '다시 걷기') + '</button>';
    html += '</div>';
    html += coverStatsHTML();
    var msLbl = '의뢰소 ' + (S.themeCleared ? '열기' : '미리 보기');
    html += '<div class="cover-links"><button type="button" class="btn small cover-link" id="btn-go-record">여정 기록</button>' + (ms ? '<button type="button" class="btn small cover-link" id="btn-go-mapshop" aria-label="' + esc('거점 의뢰소 ' + ms.name + ' ' + (S.themeCleared ? '열기' : '미리 보기')) + '" title="' + esc('거점 의뢰소 · ' + ms.name) + '">' + esc(msLbl) + '</button>' : '') + '<button type="button" class="btn small cover-link" id="btn-go-lobby">테마 목록</button></div>';
    html += '</div></div>';
    el.innerHTML = html;

    $('#btn-start', el).addEventListener('click', function () { audioPlay('click'); continueVoyage(); });
    var fb = $('#btn-fresh', el); if (fb) fb.addEventListener('click', function () { confirmFresh(); });
    var rb = $('#btn-revoyage', el); if (rb) rb.addEventListener('click', function () { confirmRevoyage(); });
    $('#btn-go-record', el).addEventListener('click', function () { show('record'); });
    var gm = $('#btn-go-mapshop', el); if (gm) gm.addEventListener('click', function () { show('mapshop'); });
    $('#btn-go-lobby', el).addEventListener('click', function () { show('lobby'); });
    var ct = $('#cq-toggle', el), co = $('#cq-orig', el);
    if (ct && co) ct.addEventListener('click', function () {
      var open = co.hasAttribute('hidden');
      if (open) co.removeAttribute('hidden'); else co.setAttribute('hidden', '');
      ct.setAttribute('aria-expanded', open ? 'true' : 'false');
      ct.textContent = open ? '원문 접기' : '원문 보기';
      audioPlay('click');
    });
    bindTts(el);
  }
  function continueVoyage() {
    if (S.run) { show('story'); return; }
    var ng = nextGateNo();
    if (ng === 0) { show('map'); return; }
    enterGate(ng);
  }
  function confirmFresh() {
    openModal('<div class="modal-h"><h3>처음부터 새 모험</h3><button class="btn small" data-close="1">닫기</button></div>' +
      '<p class="narr">지금 모험(등불·체력·단서·동료·관문 진행)을 새로 시작할 거예요. <b>여정 기록(결말 도감)은 그대로 남아요.</b></p>' +
      '<div class="btn-row"><button class="btn primary" id="m-yes">새 모험 시작</button><button class="btn" data-close="1">취소</button></div>', function (m) {
        $('#m-yes', m).addEventListener('click', function () {
          var dex = S.dex, sound = S.sound, ms = S.mapshop;
          S = blankState(dex); S.sound = sound; S.mapshop = ms;
          save(); closeModal(); show('cover'); toast('새 모험을 준비했어요');
        });
      });
  }
  function confirmRevoyage() {
    var m = G.meta;
    var wkn = m.worldKeyName || m.worldKey || '대륙 열쇠';
    openModal('<div class="modal-h"><h3>다시 걷기 — ' + esc(m.label) + '</h3><button class="btn small" data-close="1">닫기</button></div>' +
      '<p class="narr">대륙 열쇠 <b>' + esc(wkn) + '</b>을 품고 ' + esc(m.label) + '을 다시 걷습니다. 등불·체력·신뢰·단서·동료·기념품과 관문 진행은 새로 시작하고, <b>' + esc(G.meta.themeNo) + '-01의 잠긴 기억의 문</b>이 이번에는 대륙 열쇠로 열려요. 여정 기록' + (GR.mapshop ? '과 의뢰소' : '') + '는 그대로 남습니다.</p>' +
      '<div class="btn-row"><button class="btn primary" id="m-yes">다시 걷기 시작</button><button class="btn" data-close="1">취소</button></div>', function (m2) {
        $('#m-yes', m2).addEventListener('click', function () {
          var dex = S.dex, sound = S.sound, ms = S.mapshop;
          S = blankState(dex); S.sound = sound; S.mapshop = ms;
          S.themeCleared = true; S.revoyage = true;
          if (m.worldKey) { S.sheet.flags.push(m.worldKey); if (PROFILE) ANGAE.pushUnique(PROFILE.worldFlags, m.worldKey); }
          if (PROFILE && ANGAE.saveProfile) ANGAE.saveProfile();
          save(); closeModal(); show('map'); toast('다시 걷기 — ' + wkn + '을 품고 다시 출발!');
        });
      });
  }

  /* ────────────────────────────── 설정 ────────────────────────────── */
  function openSettings() {
    openModal('<div class="modal-h"><h3>설정</h3><button class="btn small" data-close="1">닫기</button></div>' +
      '<div class="cover-mode"><span class="mode-badge">교양·문화·상식 탐험</span><span class="mode-note">역사·세계 문화·생활 과학·가치 문항을 섞어 풀어요.</span></div>' +
      '<div class="setup-row"><div class="setup-label"><span>소리</span></div><div class="seg" id="set-sound"><button type="button" data-v="1" aria-pressed="' + (!!S.sound) + '">켜기</button><button type="button" data-v="0" aria-pressed="' + (!S.sound) + '">끄기</button></div></div>' +
      '<div class="btn-row"><button type="button" class="btn" id="set-fresh">처음부터 다시 모험</button>' +
      (S.themeCleared ? '<button type="button" class="btn" id="set-revoyage">다시 모험하기</button>' : '') + '<button type="button" class="btn" id="set-lobby">테마 목록으로</button></div>' +
      '<p class="card-sub">저장한 기록은 이 브라우저에만 남아요. 브라우저 기록을 지우면 함께 사라져요.</p>', function (m) {
        $$('#set-sound button', m).forEach(function (b) { b.addEventListener('click', function () { S.sound = b.dataset.v === '1'; save(); $$('#set-sound button', m).forEach(function (x) { x.setAttribute('aria-pressed', x === b ? 'true' : 'false'); }); }); });
        $('#set-fresh', m).addEventListener('click', function () { closeModal(); confirmFresh(); });
        var rv = $('#set-revoyage', m); if (rv) rv.addEventListener('click', function () { closeModal(); confirmRevoyage(); });
        var lb = $('#set-lobby', m); if (lb) lb.addEventListener('click', function () { closeModal(); show('lobby'); });
      });
  }

  /* ────────────────────────────── 별빛 항해도 (지도 렌더 공용) ────────────────────────────── */
  function mapMarkup(opts) {
    opts = opts || {};
    var big = !!opts.big;
    var w = GR.mapSize[0], h = GR.mapSize[1];
    var svg = '<svg class="maplayer" viewBox="0 0 ' + w + ' ' + h + '" preserveAspectRatio="none" aria-hidden="true">';
    /* 본선 간선: 지나온 길은 금빛 실선, 남은 길은 안개 점선 */
    GR.edges.forEach(function (e) {
      var a = gate(e[0]).map, b = gate(e[1]).map;
      var done = S.cleared[e[0] - 1];
      var cur = (S.run && S.run.gateNo === e[0]);
      if (done) svg += '<path d="M' + a[0] + ' ' + a[1] + ' L' + b[0] + ' ' + b[1] + '" stroke="#f2c56b" stroke-width="5" stroke-linecap="round" opacity=".9" filter="url(#glow)"/>';
      else svg += '<path d="M' + a[0] + ' ' + a[1] + ' L' + b[0] + ' ' + b[1] + '" stroke="#bfe3ff" stroke-width="2.5" stroke-dasharray="10 12" opacity="' + (cur ? '.75' : '.3') + '"/>';
    });
    /* 분기 거점 연결선 */
    GR.branches.forEach(function (br) {
      var a = gate(br.after).map, b = [br.x, br.y];
      var st = S.branches[br.id];
      if (S.cleared[br.after - 1]) {
        svg += '<path d="M' + a[0] + ' ' + a[1] + ' L' + b[0] + ' ' + b[1] + '" stroke="' + (st && st.ok ? '#8fe0b4' : '#ffd58f') + '" stroke-width="3" stroke-dasharray="' + (st && st.ok ? '0' : '5 7') + '" opacity=".8"/>';
      }
    });
    /* 의뢰소 연결 (mapshop === null 이면 탭·핀·연결선 모두 숨김) */
    var MS = GR.mapshop;
    var msp = MS ? (MS.pin || [1442, 344]) : null;
    if (MS) {
      var hb = gate(10).map;
      svg += '<path d="M' + hb[0] + ' ' + hb[1] + ' L' + msp[0] + ' ' + msp[1] + '" stroke="' + (S.themeCleared ? '#b9a8ff' : '#8fa6b8') + '" stroke-width="3" stroke-dasharray="' + (S.themeCleared ? '0' : '5 7') + '" opacity=".85"/>';
    }
    svg += '<defs><filter id="glow" x="-30%" y="-30%" width="160%" height="160%"><feGaussianBlur stdDeviation="4" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge></filter></defs></svg>';

    var pins = '';
    var ng = nextGateNo();
    G.gates.forEach(function (g) {
      var no = g.no, done = S.cleared[no - 1];
      var cls = 'pin gate-pin ' + (done ? 'done' : (no === ng ? 'avail' : 'locked'));
      if (S.run && S.run.gateNo === no && !done) cls += ' current';
      var p = gate(no).map;
      if (p[1] / h > 0.80) cls += ' lab-up'; /* 아래쪽 핀은 이름표를 위로 띄워 잘림 방지 */
      if (p[0] / w < 0.17) cls += ' lab-l'; /* 왼쪽 끝 핀은 이름표를 오른쪽으로 정렬 */
      else if (p[0] / w > 0.83) cls += ' lab-r';
      pins += '<button type="button" class="' + cls + '" data-gate="' + no + '" style="left:' + (p[0] / w * 100).toFixed(2) + '%;top:' + (p[1] / h * 100).toFixed(2) + '%" aria-label="' + no + '관문 ' + esc(g.place) + '">' +
        '<span class="num">' + no + '</span><span class="plabel">' + esc(g.place) + '</span></button>';
    });
    GR.branches.forEach(function (br) {
      if (!S.cleared[br.after - 1]) return; /* 앞 관문을 지나야 보인다 */
      var st = S.branches[br.id];
      var cls = 'pin branch ' + (st ? (st.ok ? 'done' : 'tried') : 'avail');
      if (br.y / h > 0.80) cls += ' lab-up';
      if (br.x / w < 0.17) cls += ' lab-l'; else if (br.x / w > 0.83) cls += ' lab-r';
      var ic = br.kind === 'risk' ? '!' : (br.kind === 'secret' ? '?' : '茶');
      pins += '<button type="button" class="' + cls + '" data-branch="' + br.id + '" style="left:' + (br.x / w * 100).toFixed(2) + '%;top:' + (br.y / h * 100).toFixed(2) + '%" aria-label="' + esc(br.name) + '">' +
        '<span class="pico">' + ic + '</span><span class="plabel">' + esc(br.name) + '</span></button>';
    });
    /* 거점 의뢰소 핀 (없는 테마는 mapshop === null → 숨김) */
    if (MS) {
      pins += '<button type="button" class="pin branch ' + (S.themeCleared ? 'avail' : 'locked') + (msp[1] / h > 0.80 ? ' lab-up' : '') + '" data-mapshop="1" style="left:' + (msp[0] / w * 100).toFixed(2) + '%;top:' + (msp[1] / h * 100).toFixed(2) + '%" aria-label="' + esc(MS.name) + '">' +
        '<span class="pico">' + (S.themeCleared ? '店' : '?') + '</span><span class="plabel">' + esc(MS.name) + '</span></button>';
    }

    var coverFile = (IMG && IMG.slots && IMG.slots.cover) || 'cover.webp';
    return '<div class="' + (big ? 'mapwrap' : 'sheetmap-wrap') + '"><img class="mapbg" src="' + esc(slotSrc(coverFile)) + '" alt="별빛 항해도"><span class="mapfallback" hidden></span>' + svg + pins + '</div>';
  }
  function bindMapPins(root, onInfo) {
    $$('[data-gate]', root).forEach(function (b) { b.addEventListener('click', function () { onGatePin(+b.dataset.gate); }); });
    $$('[data-branch]', root).forEach(function (b) { b.addEventListener('click', function () { onBranchPin(b.dataset.branch); }); });
    $$('[data-mapshop]', root).forEach(function (b) { b.addEventListener('click', function () { closeModal(); show('mapshop'); }); });
  }

  /* 비트 코드(B1~B7) → 플레이어용 장면 이름 — 개발용 코드는 화면에 내보내지 않는다 */
  var BEAT_LABEL = { B1: '현장', B2: '첫 판정', B3: '상식 결투', B4: '반전', B5: '이야기 갈림길', B6: '마음 거울', B7: '관문 결말' };
  function beatLabel(ph) { return BEAT_LABEL[ph] || ''; }
  /* ────────────────────────────── 모험 지도 화면 ────────────────────────────── */
  function renderMap() {
    var el = $('#scr-map');
    var ng = nextGateNo();
    var active = runActive();
    var runGate = active ? gate(S.run.gateNo) : null;
    var runPh = active ? runGate.rhythm[Math.min(S.run.step, runGate.rhythm.length - 1)] : '';
    var runPhLabel = beatLabel(runPh);
    var html = '';
    if (active) {
      html += '<div class="card inprog"><div class="section-h"><h3>진행 중 — ' + pad2(S.run.gateNo) + '. ' + esc(runGate.place) + '</h3><span class="n">' + esc(runPhLabel) + ' · ' + Math.min(S.run.step + 1, runGate.rhythm.length) + ' / ' + runGate.rhythm.length + '</span></div>' +
        '<div class="card-sub">지도를 잠깐 봐도 걷던 길(선택·단서·주사위)이 그대로 남아 있어요. 이어서 걸어가거나, 처음부터 다시 시작할 수 있어요.</div>' +
        '<div class="btn-row" style="margin-top:8px"><button class="btn primary" type="button" id="map-resume">이어서 하기 →</button><button class="btn" type="button" id="map-restart-gate">처음부터 다시</button></div></div>';
    }
    html += '<div class="card"><div class="section-h"><h3>별빛 항해도</h3><span class="n">관문 ' + clearedCount() + ' / 10 완주</span></div>';
    html += mapMarkup({ big: true });
    html += '<div class="map-legend" role="note" aria-label="지도 표시"><span class="legend-dot"><i style="background:#f2c56b"></i>지나온 길</span><span class="legend-dot"><i style="background:#bfe3ff;opacity:.5"></i>남은 길</span><span class="legend-dot"><i style="background:#ff9b7a"></i>위험</span><span class="legend-dot"><i style="background:#b9a8ff"></i>비밀</span><span class="legend-dot"><i style="background:#8fe0b4"></i>완료</span></div>';
    html += '<div class="btn-row" style="margin-top:8px"><button class="btn small" type="button" id="map-btn-record">여정 기록</button>' + (GR.mapshop ? '<button class="btn small" type="button" id="map-btn-mapshop">' + esc(GR.mapshop.name) + '</button>' : '') + '<button class="btn small" type="button" id="map-btn-cover">표지</button></div>';
    html += '</div>';

    if (S.themeCleared && S.themeEnding) {
      html += '<div class="card soft"><div class="card-title">' + esc(G.meta.chapterLabel + ' 대결말') + ' — ' + endingTitleHtml(S.themeEnding.title, true) + '</div><div class="card-sub">' + esc(S.themeEnding.summary) + '</div>' +
        '<div class="btn-row" style="margin-top:10px">' + (GR.mapshop ? '<button class="btn primary" type="button" id="map-goto-mapshop">' + esc(GR.mapshop.name) + ' 열기 →</button>' : '') +
        '<button class="btn" type="button" id="map-goto-revoyage">다시 걷기</button><button class="btn" type="button" id="map-goto-record">여정 기록</button></div></div>';
    }

    html += '<div class="section-h"><h3>관문 목록</h3><span class="n">' + esc(G.meta.label) + ' · ' + esc(G.meta.chapterTitle) + '</span></div>';
    html += '<div class="gate-list">';
    G.gates.forEach(function (g) {
      var no = g.no, done = S.cleared[no - 1], res = S.results[no];
      var avail = (no === ng);
      var inRun = active && S.run.gateNo === no;
      var cls = 'gate-row ' + (done ? 'done' : (avail ? 'avail' : 'locked')) + (inRun ? ' inprog' : '');
      /* 결말 점 — 이 관문에서 실제로 본 결말(id가 결말 도감에 남은 tier)만 켠다 (없으면 마지막 결과 tier 하나만) */
      var tierHtml = '';
      var TIERS = ['normal', 'hidden', 'quirky', 'special'];
      if (done) {
        var earned = {};
        (g.endings || []).forEach(function (e) { if (e && e.tier && S.dex.endingsSeen.indexOf(e.id) >= 0) earned[e.tier] = true; });
        if (!Object.keys(earned).length && res && res.tier) earned[res.tier] = true;
        tierHtml = '<span class="tierdots">' + TIERS.map(function (t) { return '<i class="tierdot ' + (earned[t] ? 'on ' : '') + t + '" title="' + tierLabel(t) + (earned[t] ? ' · 달성' : ' · 아직') + '"></i>'; }).join('') + '</span>';
      } else {
        tierHtml = '<span class="tierdots">' + TIERS.map(function (t) { return '<i class="tierdot ' + t + '" title="' + tierLabel(t) + ' · 아직"></i>'; }).join('') + '</span>';
      }
      var subState = done ? (res ? '완료 — ' + esc(endingTitlePlain(res.title)) : '완료') : (inRun ? '진행 중 — ' + esc(runPhLabel) + ' ' + Math.min(S.run.step + 1, g.rhythm.length) + '/' + g.rhythm.length : (avail ? '도전 가능' : '앞 관문을 지나야 열려요'));
      html += '<button type="button" class="' + cls + '" data-gate="' + no + '" ' + ((!done && !avail) ? 'disabled' : '') + '>' +
        '<span class="gnum">' + pad2(no) + '</span>' +
        '<span><span class="gname">' + esc(g.place) + ' <small style="font-weight:600;color:var(--shell-muted)">《' + esc(g.title) + '》</small></span>' +
        '<span class="gsub" style="display:block">' + esc(g.keeper.name) + ' · ' + esc(g.souvenir.name) + ' · ' + subState + '</span></span>' +
        '<span class="gright">' + tierHtml + (inRun ? '<span class="chip gold sm">이어서 하기 →</span>' : (avail ? '<span class="chip gold sm">도전하기 →</span>' : '')) + '</span></button>';
    });
    html += '</div>';
    el.innerHTML = html;

    bindMapPins(el, function (no) { onGatePin(no); });
    $$('.gate-row[data-gate]', el).forEach(function (b) { b.addEventListener('click', function () { if (!b.disabled) onGatePin(+b.dataset.gate); }); });
    var rsm = $('#map-resume', el); if (rsm) rsm.addEventListener('click', function () { audioPlay('click'); show('story'); });
    var rrs = $('#map-restart-gate', el); if (rrs) rrs.addEventListener('click', function () {
      var no = S.run.gateNo;
      openModal('<div class="modal-h"><h3>' + pad2(no) + '. ' + esc(gate(no).place) + ' 처음부터 다시</h3><button class="btn small" data-close="1">닫기</button></div>' +
        '<p class="narr">이 관문을 <b>처음부터 다시</b> 걸을까요? 이 관문에서 모은 선택·단서·주사위 기록이 새로 시작돼요.</p>' +
        '<div class="btn-row"><button class="btn primary" id="m-gate-restart">처음부터 다시 걷기</button><button class="btn" data-close="1">취소</button></div>', function (m) {
          $('#m-gate-restart', m).addEventListener('click', function () { closeModal(); enterGate(no, true); });
        });
    });
    $('#map-btn-record', el).addEventListener('click', function () { show('record'); });
    var mbm = $('#map-btn-mapshop', el); if (mbm) mbm.addEventListener('click', function () { show('mapshop'); });
    $('#map-btn-cover', el).addEventListener('click', function () { show('cover'); });
    var mm = $('#map-goto-mapshop', el); if (mm) mm.addEventListener('click', function () { show('mapshop'); });
    var mr = $('#map-goto-revoyage', el); if (mr) mr.addEventListener('click', confirmRevoyage);
    var md = $('#map-goto-record', el); if (md) md.addEventListener('click', function () { show('record'); });
  }

  function onGatePin(no) {
    var g = gate(no), done = S.cleared[no - 1], res = S.results[no];
    var ng = nextGateNo();
    if (runActive() && S.run.gateNo === no) { show('story'); return; } /* 진행 중인 관문은 처음부터가 아니라 이어서 */
    if (done) {
      var e = g.endings.filter(function (x) { return res && x.id === res.endingId; })[0] || g.endings[0];
      openModal('<div class="modal-h"><h3>' + no + '. ' + esc(g.place) + '</h3><button class="btn small" data-close="1">닫기</button></div>' +
        '<div class="ending-card ' + esc(res ? res.tier : 'normal') + '"><div class="ending-top"><span class="ending-tier tier-' + esc(res ? res.tier : 'normal') + '">' + tierLabel(res ? res.tier : 'normal') + '</span>' +
        (endingTitleParts(res ? res.title : e.title).chip ? '<span class="ending-prefix">✦ ' + esc(endingTitleParts(res ? res.title : e.title).chip) + '</span>' : '') + '</div>' +
        '<div class="ending-title">' + esc(endingTitlePlain(res ? res.title : e.title)) + '</div><div class="ending-sum">' + storyHtml(e.summary) + '</div></div>' +
        '<div class="card-sub">기념품 · ' + esc(g.souvenir.name) + ' · 문지기 ' + esc(g.keeper.name) + '</div>' +
        '<div class="btn-row"><button class="btn" id="m-replay" data-close="1">이 관문 다시 걸어보기</button><button class="btn primary" data-close="1">지도로</button></div>', function (m) {
          $('#m-replay', m).addEventListener('click', function () { closeModal(); enterGate(no, true); });
        });
      return;
    }
    if (no !== ng) { toast('앞 관문을 먼저 지나야 열려요'); return; }
    enterGate(no);
  }

  /* 분기 거점 조건 DSL: branch.need = {item?, companion?, lantern?} 또는 {any:[…], all:[…]} + why */
  function branchNeedOk(br) {
    var need = br.need || {};
    function test(n) {
      if (!n || typeof n !== 'object') return true;
      if (Array.isArray(n.any)) return n.any.some(test);
      if (Array.isArray(n.all)) return n.all.every(test);
      if (n.not) return !test(n.not);
      if (n.item && !hasItem(n.item)) return false;
      if (n.companion != null && !hasCompanion(n.companion)) return false;
      if (n.lantern != null && S.sheet.lantern < n.lantern) return false;
      return true;
    }
    return test(need);
  }
  function onBranchPin(id) {
    var br = GR.branches.filter(function (b) { return b.id === id; })[0]; if (!br) return;
    var st = S.branches[id];
    if (st) { toast(st.ok ? '이미 성공한 거점이에요 — ' + br.name : '이번 모험에서는 이미 지나간 거점이에요'); return; }
    /* 조건 확인 (팩 데이터 branch.need) */
    if (!branchNeedOk(br)) { toast((br.need && br.need.why) || br.needText || '아직 조건이 맞지 않아요'); return; }
    openBranch(br);
  }

  /* 분기 거점 모달 흐름 */
  function openBranch(br) {
    var state = { step: 0, pick: null, roll: null };
    function bonusOf() {
      var b = br.bonus || 0;
      if (br.bonusIf && hasItem(br.bonusIf.item)) b = br.bonusIf.bonus; /* 팩 데이터 bonusIf (01 b1: 종 보유 시 +1) */
      if (state.pick && state.pick.bonus) b += state.pick.bonus;
      return b + companionBonus() - woundPenalty();
    }
    function renderBranch() {
      var html = '<div class="modal-h"><h3>' + esc(br.name) + '</h3><button class="btn small" data-close="1">닫기</button></div>';
      if (br.kind === 'rest' && state.step === 0) {
        html += '<div class="bubble">' + esc(br.intro) + '</div><div class="btn-row"><button class="btn primary" id="br-rest">' + esc((br.rest && br.rest.label) || '쉼터에서 쉬기') + '</button><button class="btn" data-close="1">나중에</button></div>';
      } else if (br.pick && state.pick === null && state.step === 0) {
        html += '<div class="bubble">' + esc(br.intro) + '</div><div class="job-choices">' + br.pick.map(function (p, i) {
          return '<button type="button" class="job-choice" data-pick="' + i + '"><span class="pc-ico">瓶</span><span><span class="jl">' + esc(p.label) + '</span><span class="jd">' + esc(p.hint) + '</span></span></button>';
        }).join('') + '</div>';
      } else if (state.step === 0) {
        var b = bonusOf(), tgt = br.target;
        if (br.costLantern && !state.paid) { addLantern(-br.costLantern); state.paid = true; save(); }
        html += '<div class="bubble">' + esc(br.intro) + '</div>';
        html += '<div class="dice-box"><div class="dice-row"><div class="die" id="br-die" aria-hidden="true">' + dieFace(6) + '</div><div class="dice-side">' + chanceHtml(tgt, b) + '<div class="dice-tags" id="br-tags">' + branchTagsHtml(br, state, b) + '</div></div></div>' +
          '<div class="dice-sub dice-rule">6이 나오면 별빛 보너스 · 1이 나오면 풍덩!</div>' +
          '<div class="btn-row"><button class="btn primary" id="br-roll">주사위 굴리기</button><button class="btn" data-close="1">나중에</button></div></div>';
      } else {
        html += renderBranchResult(br, state.roll);
      }
      openModal(html, function (m) {
        var rest = $('#br-rest', m); if (rest) rest.addEventListener('click', function () {
          var rs = br.rest || {}; addLantern(rs.lantern || 0); addHp(rs.hp || 0); if (rs.clearWounds) S.sheet.wounds = []; S.branches[br.id] = { ok: true, rest: true };
          save(); audioPlay('ok'); state.step = 1; state.roll = { rest: true }; renderBranch();
        });
        $$('[data-pick]', m).forEach(function (b2) { b2.addEventListener('click', function () { state.pick = br.pick[+b2.dataset.pick]; state.step = 0; renderBranch(); }); });
        var roll = $('#br-roll', m); if (roll) roll.addEventListener('click', function () { doBranchRoll(br, state, bonusOf(), renderBranch); });
        var again = $('#br-done', m); if (again) again.addEventListener('click', function () { closeModal(); if (curScreen === 'story') renderStory(); if (curScreen === 'map') renderMap(); });
      });
    }
    renderBranch();
  }
  function dieFace(n) {
    var map = { 1: [4], 2: [0, 8], 3: [0, 4, 8], 4: [0, 2, 6, 8], 5: [0, 2, 4, 6, 8], 6: [0, 2, 3, 5, 6, 8] };
    var dots = map[n] || [];
    var out = '';
    for (var i = 0; i < 9; i++) out += dots.indexOf(i) >= 0 ? '<i></i>' : '<span></span>';
    return out;
  }
  function branchTagsHtml(br, state, b) {
    var out = [];
    var base = (br.bonus || 0) + ((state.pick && state.pick.bonus) || 0);
    if (base !== 0) out.push({ k: base > 0 ? 'up' : 'down', t: '거점의 도움 ' + (base > 0 ? '↑' : '↓') });
    if (companionBonus() > 0) out.push({ k: 'up', t: '동료 도움 ↑' });
    if (woundPenalty() > 0) out.push({ k: 'down', t: '상처 주의 ↓' });
    if (!out.length) return '<span class="mtag neutral">보너스 없음</span>';
    return out.map(function (x) { return '<span class="mtag ' + x.k + '">' + esc(x.t) + '</span>'; }).join('');
  }
  function doBranchRoll(br, state, bonus, rerender) {
    var die = $('#br-die');
    var dur = rollMs();
    var timer = null;
    if (die && !reduceMotion()) {
      die.classList.add('rolling');
      timer = setInterval(function () { die.innerHTML = dieFace(1 + Math.floor(Math.random() * 6)); }, 70);
    }
    audioPlay('roll');
    setTimeout(function () {
      if (timer) clearInterval(timer);
      if (die) die.classList.remove('rolling');
      var d = 1 + Math.floor(Math.random() * 6);
      var total = d + bonus, fumble = d === 1, crit = d === 6, success = !fumble && total >= br.target;
      var roll = { d: d, bonus: bonus, total: total, success: success, fumble: fumble, crit: crit, fresh: true };
      applyBranchEffects(br, roll);
      state.roll = roll; state.step = 1;
      audioPlay('land'); rerender(); audioPlay(success ? 'ok' : 'no');
    }, dur);
  }
  function applyBranchEffects(br, roll) {
    var ok = roll.success;
    if (ok) {
      S.branches[br.id] = { ok: true }; S.branchSuccess++;
      if (br.kind === 'risk') S.branchRisk++;
      if (br.success.clue) addClue(br.success.clue, br.success.clueLabel);
      if (br.success.trust) addTrust(br.success.trust);
      if (br.success.lantern) addLantern(br.success.lantern);
      if (br.success.hp) addHp(br.success.hp);
      if (roll.crit) addClue('starlight_dot_' + br.id, '별빛 한 점(' + br.name + ')');
    } else {
      S.branches[br.id] = { ok: false };
      var f = br.fail;
      if (f.wound || roll.fumble) { addWound(); } /* 풍덩이어도 상처는 1칸만 */
      if (f.lantern) addLantern(f.lantern);
      if (f.hp) addHp(f.hp);
    }
    save();
  }
  function renderBranchResult(br, roll) {
    if (roll.rest) {
      var re = '';
      if (br.rest && br.rest.lantern) re += '<span class="eff gain">등불 +' + br.rest.lantern + '</span>';
      if (br.rest && br.rest.hp) re += '<span class="eff gain">체력 +' + br.rest.hp + '</span>';
      if (br.rest && br.rest.clearWounds) re += '<span class="eff gain">상처 치료</span>';
      return '<div class="roll-result ok"><div class="ending-tier tier-hidden">쉼터</div><div class="narr">' + esc(br.rest ? br.rest.text : '') + '</div><div class="effects">' + re + '</div></div><div class="btn-row"><button class="btn primary" id="br-done">돌아가기</button></div>';
    }
    var ok = roll.success;
    var txt = ok ? br.success.text : br.fail.text;
    var effs = '';
    if (ok) {
      if (br.success.clueLabel) effs += '<span class="eff clue">단서 · ' + esc(br.success.clueLabel) + '</span>';
      if (br.success.trust) effs += '<span class="eff trust">신뢰 +' + br.success.trust + '</span>';
      if (br.success.lantern) effs += '<span class="eff gain">등불 +' + br.success.lantern + '</span>';
      if (br.success.hp) effs += '<span class="eff gain">체력 +' + br.success.hp + '</span>';
      if (roll.crit) effs += '<span class="eff clue">별빛 한 점 · 보너스 단서</span>';
    } else {
      if (br.fail.wound || roll.fumble) effs += '<span class="eff loss">' + (roll.fumble ? '주사위 1 · 풍덩! 상처 +1칸' : '상처 +1칸') + '</span>';
      if (br.fail.lantern) effs += '<span class="eff loss">등불 ' + br.fail.lantern + '</span>';
      if (br.fail.hp) effs += '<span class="eff loss">체력 ' + br.fail.hp + '</span>';
    }
    return '<div class="roll-result ' + (ok ? 'great' : 'mishap') + (roll.fresh ? (' fx-' + (ok ? (roll.crit ? 'crit' : 'ok') : (roll.fumble ? 'fumble' : 'no'))) : '') + '"><div class="dice-row"><div class="die' + (roll.fresh ? ' landed' : '') + '" aria-hidden="true">' + dieFace(roll.d) + '</div><div><div class="out-main ' + (ok ? 'ok' : 'no') + '">' + (ok ? (roll.crit ? '별빛이 번뜩! 성공!' : '성공!') : (roll.fumble ? '풍덩! 상처 1칸' : '아쉬워요')) + '</div><div class="dice-sub">주사위 ' + roll.d + '</div>' +
      (roll.crit ? '<span class="badge crit">6 · 별빛 한 점</span>' : '') + (roll.fumble ? '<span class="badge fumble">1 · 풍덩!</span>' : '') + '</div></div>' +
      '<div class="narr">' + storyHtml(txt) + '</div><div class="effects">' + effs + '</div></div>' +
      '<div class="btn-row"><button class="btn primary" id="br-done">돌아가기</button></div>';
  }

  /* ────────────────────────────── 관문 게임북 엔진 ────────────────────────────── */
  function travelFx(fromName, toName, n, cb) {
    /* v4 — 2.8초 금빛 빛줄기 이동 연출 + 도착 카드 대둥 2버튼 (ANGAE_V4.travel) */
    if (window.ANGAE_V4 && ANGAE_V4.travel) { ANGAE_V4.travel(n - 1, n, cb); return; }
    var d = document.createElement('div'); d.className = 'travelfx';
    d.innerHTML = '<div class="tf-kicker">길을 잇는다</div><svg class="tf-svg" viewBox="0 0 300 60" aria-hidden="true"><path class="tf-path" d="M14 46 C 80 10, 200 70, 286 16"/><circle class="tf-boat" r="6" cx="14" cy="46"/></svg><div class="tf-names">' + esc(fromName) + ' → ' + esc(toName) + '</div><div class="tf-sub">관문 ' + n + ' · 탭하면 건너뛰어요</div>';
    document.body.appendChild(d);
    var done = false;
    function finish() { if (done) return; done = true; d.remove(); if (cb) cb(); }
    d.addEventListener('click', finish);
    setTimeout(finish, reduceMotion() ? 60 : 1150);
  }
  function enterGate(no, replay) {
    var g = gate(no);
    /* Phase 2 — 하루 관문 입장 상한(host.entries.enter) · 이미 본 관문·재열람(replay)·검수는 세지 않음 · 검수 모드 무기록 */
    var hE = HOST();
    if (hE && hE.entries && typeof hE.entries.enter === 'function') {
      var eKey = 'theme' + SLOT + '-' + pad2(no), eRes = null;
      try { eRes = hE.entries.enter(eKey, { review: !!replay }); } catch (e) { eRes = null; }
      if (eRes && eRes.allowed === false) {
        if (eRes.reason === 'daily_entries') {
          openModal('<div class="modal-h"><h3>오늘의 관문 입장을 다 채웠어요</h3><button class="btn small" data-close="1">닫기</button></div>' +
            '<p class="narr">하루에 새로 들어갈 수 있는 관문은 <b>' + esc(String(eRes.limit || '')) + '개</b>예요. 오늘은 ' + esc(String(eRes.used || '')) + '개를 채웠으니 내일 다시 이어 가요. 이미 지나온 관문은 언제든 다시 볼 수 있어요.</p>' +
            '<div class="btn-row"><button class="btn primary" data-close="1">알겠어요</button></div>');
        } else if (eRes.reason === 'date_rollback') {
          toast('날짜가 맞지 않아 오늘의 입장을 기록할 수 없어요');
        }
        return false;
      }
    }
    S.run = {
      gateNo: no, step: 0, replay: !!replay, choiceKey: null, first: null, firstMod: 0, b1Page: 0, b6Page: 0,
      b1Pages: null, forkPage: 0, forkPages: null, endPage: 0, endPages: null,
      duel: null, duelBonus: 0, factPass: false, lanternBurn: false, lanternUsed: false,
      fork: null, mirror: null, memoryGate: false, bias: null, ending: null, bad: null, rewardsApplied: false
    };
    save();
    show('story');
  }
  function run() { return S.run; }
  function phase() { var g = gate(S.run.gateNo); return g.rhythm[Math.min(S.run.step, g.rhythm.length - 1)]; }
  function advance() { S.run.step++; save(); renderStory(); }

  /* HUD 6칸 아이콘 — 〈무한의 탑〉 수채화 UI 에셋팩(v1) 이미지로 통일(인라인 SVG 라인 아이콘 폐기)
     · 등불 icon_lantern.webp · 단서 icon_ticket_scroll.webp · 신뢰 icon_flag_safe.webp  ← 무한의 탑 팩 원본 그대로(MD5 동일)
     · 체력 icon_hp_heart.webp · 상처 icon_wound_bandaid.webp · 동료 icon_companion_friends.webp ← 같은 수채화 화풍(angae_watercolor_v1) 매칭 생성 3종
     · 출처·매칭표: ROLLOUT_REPORT_01_40.md '상단 HUD 6종 아이콘' 절 */
  var HUD_ICO = {
    lantern: '<img class="hico hico-lantern" src="img/hud/icon_lantern.webp' + (window.ANGAE_ASSET_V ? '?v=' + encodeURIComponent(window.ANGAE_ASSET_V) : '') + '" alt="" aria-hidden="true" draggable="false">',
    hp: '<img class="hico hico-hp" src="img/hud/icon_hp_heart.webp' + (window.ANGAE_ASSET_V ? '?v=' + encodeURIComponent(window.ANGAE_ASSET_V) : '') + '" alt="" aria-hidden="true" draggable="false">',
    trust: '<img class="hico hico-trust" src="img/hud/icon_flag_safe.webp' + (window.ANGAE_ASSET_V ? '?v=' + encodeURIComponent(window.ANGAE_ASSET_V) : '') + '" alt="" aria-hidden="true" draggable="false">',
    wound: '<img class="hico hico-wound" src="img/hud/icon_wound_bandaid.webp' + (window.ANGAE_ASSET_V ? '?v=' + encodeURIComponent(window.ANGAE_ASSET_V) : '') + '" alt="" aria-hidden="true" draggable="false">',
    clue: '<img class="hico hico-clue" src="img/hud/icon_ticket_scroll.webp' + (window.ANGAE_ASSET_V ? '?v=' + encodeURIComponent(window.ANGAE_ASSET_V) : '') + '" alt="" aria-hidden="true" draggable="false">',
    companion: '<img class="hico hico-companion" src="img/hud/icon_companion_friends.webp' + (window.ANGAE_ASSET_V ? '?v=' + encodeURIComponent(window.ANGAE_ASSET_V) : '') + '" alt="" aria-hidden="true" draggable="false">'
  };
  function hudHtml(g) {
    var sh = S.sheet;
    function pips(n, max, cls) { var o = ''; for (var i = 0; i < max; i++) o += '<i class="pip ' + (i < n ? 'on ' + cls : '') + '"></i>'; return '<span class="pips">' + o + '</span>'; }
    var h = '<div class="hud">';
    h += '<span class="hud-stat" title="등불"><span class="lbl">' + HUD_ICO.lantern + '등불</span>' + pips(sh.lantern, R.start.lanternMax, 'lantern') + '<b>' + sh.lantern + '</b></span>';
    h += '<span class="hud-stat" title="체력"><span class="lbl">' + HUD_ICO.hp + '체력</span>' + pips(sh.hp, R.start.hpMax, 'hp') + '<b>' + sh.hp + '</b></span>';
    h += '<span class="hud-stat" title="신뢰"><span class="lbl">' + HUD_ICO.trust + '신뢰</span>' + pips(sh.trust, 5, 'trust') + '<b>' + sh.trust + '</b></span>';
    h += '<span class="hud-stat" title="상처"><span class="lbl">' + HUD_ICO.wound + '상처</span>' + pips(sh.wounds.length, R.start.wounds, 'wound') + '<b>' + sh.wounds.length + '</b></span>';
    h += '<button type="button" class="hud-badge" id="hud-clues" title="단서 목록"><span class="lbl">' + HUD_ICO.clue + '단서</span><b>' + sh.clues.length + '</b></button>';
    h += '<button type="button" class="hud-badge" id="hud-comp" title="동료 목록"><span class="lbl">' + HUD_ICO.companion + '동료</span><b>' + sh.companions.length + '</b></button>';
    h += '</div>';
    return h;
  }

  function actionHint(g, ph, r) {
    if (r.bad || ph === 'B7' || ph === 'DONE') return '';
    if (ph === 'B1') return '선택지를 탭해 주세요';
    if (ph === 'B3') return (r.duel && r.duel.done) ? '' : ((isShortScreen() && r.duel ? ('결투 ' + (r.duel.idx + 1) + ' / ' + r.duel.qs.length + ' · ') : '') + '정답을 골라 주세요');
    if (ph === 'B5') return '어느 길로 갈까요?';
    if (ph === 'B6') return '마음에 드는 답을 골라 주세요';
    return '';
  }
  /* 주 액션(주사위 굴리기·계속·다음 문항 등)을 뷰포트 하단 고정 액션 바(#story-actionbar)로 옮긴다 */
  function addPagePrev(bar) { /* 쪽 나눔 뒤로 가기 — 막다른 쪽(활성 선택지 0) 방지 + 앞 이야기 다시 읽기 */
    var prev = document.createElement('button');
    prev.type = 'button'; prev.id = 'page-prev'; prev.className = 'btn page-prev'; prev.setAttribute('aria-label', '이전 쪽으로');
    prev.textContent = '← 이전';
    bar.insertBefore(prev, bar.firstChild);
    bar.classList.add('has-prev');
  }
  function mountActionBar(el, hint, pgInfo) {
    var bar = $('#story-actionbar', el); if (!bar) return;
    $$('#story-scroll .btn.primary', el).forEach(function (b) {
      if (b.offsetParent === null) return;   /* 쪽 나눔으로 숨긴 블록 안의 주 버튼은 옮기지 않는다 */
      b.classList.add('block'); bar.appendChild(b);
    });
    if (pgInfo && pgInfo.page > 0) addPagePrev(bar);
    if (!bar.children.length) {
      bar.classList.add('hint');
      bar.innerHTML = '<span class="actionbar-hint">' + esc((pgInfo ? pgInfo.label + ' · ' : '') + (hint || '')) + '</span>';
    } else if (pgInfo) {
      var sp = document.createElement('span'); sp.className = 'actionbar-hint pager-hint'; sp.textContent = pgInfo.label;
      bar.insertBefore(sp, bar.firstChild);
    }
  }

  /* ── 좁은 화면(폰): 내용이 한 화면(패널)을 넘으면 블록 단위로 쪽을 나눈다(실측 기반 · 스크롤 0 유지) ──
     · B1 성택지(열린 기억의 문 긴 문장 포함) · B5 갈림 선택지 · 엔딩 카드(10관문 대결말 등)
     · 쪽 상태는 S.run에 저장 · 넘칠 때만 동작하고, 마지막 쪽에서 원래 주 버튼이 나타난다 */
  function packBlockPages(heights, gap, avail) {
    var pages = [], cur = [], used = 0;
    for (var i = 0; i < heights.length; i++) {
      var need = heights[i] + (cur.length ? gap : 0);
      if (cur.length && used + need > avail) { pages.push(cur); cur = []; used = 0; need = heights[i]; }
      cur.push(i); used += need;
    }
    if (cur.length) pages.push(cur);
    return pages;
  }
  /* 결말 카드 쪽 나눔 — 마지막 .btn-row 와 그 뒤 안내(.dice-sub)는 한 묶음으로 "결말 마지막 쪽"에 고정
     (분기 거점 안내가 붙는 관문에서 마지막 쪽에 진행 버튼이 없어 막히던 320×568 회귀 방지) */
  function packTailSticky(heights, gap, avail, pages, tailStart) {
    if (tailStart == null || tailStart < 0 || tailStart >= heights.length || tailStart === 0) return pages;
    var tail = [], tailH = 0, i;
    for (i = tailStart; i < heights.length; i++) { tail.push(i); tailH += heights[i] + (tail.length > 1 ? gap : 0); }
    if (!tail.length || tailH > avail) return pages; /* 버튼 묶음이 한 쪽을 넘으면 기존 방식 유지 */
    var hp = packBlockPages(heights.slice(0, tailStart), gap, avail);
    if (!hp.length) return pages;
    var last = hp[hp.length - 1], used = 0;
    for (i = 0; i < last.length; i++) used += heights[last[i]] + (i ? gap : 0);
    if (used + gap + tailH <= avail) hp[hp.length - 1] = last.concat(tail);
    else hp.push(tail);
    return hp;
  }
  function storyPaginate(el, g, ph) {
    if (!isNarrow()) return null;
    var r = S.run; if (!r) return null;
    var sc = $('#story-scroll', el); if (!sc) return null;
    var ending = (ph === 'B7' || ph === 'DONE' || r.step >= g.rhythm.length);
    var conf = null;
    if (ph === 'B1') {
      if (rnOn()) return null; /* RENEWAL T01 — 말풍선+선택지 한 화면(패널 스크롤)으로 통합 */
      if ((r.b1Page || 0) < 2) return null;
      var ch = $('.choices', sc); if (!ch) return null;
      conf = { list: ch, pagesKey: 'b1Pages', pageKey: 'b1Page', base: 2, hideOnLater: [] };
    } else if (ph === 'B5' && !r.fork) {
      var ch5 = $('.choices', sc); if (!ch5) return null;
      conf = { list: ch5, pagesKey: 'forkPages', pageKey: 'forkPage', base: 0, hideOnLater: [$('.fork-head', sc)] };
    } else if (ph === 'B3' && r.duel && !r.duel.done && !r.duel.answered) {
      /* 결투 문항(아주 좁고 짧은 화면): 위기 대사·질문·보기를 낱개 블록으로 쪽 나눔 */
      var qb = [];
      Array.prototype.slice.call(sc.children).forEach(function (c) {
        if (c.classList && c.classList.contains('qcard')) {
          Array.prototype.slice.call(c.children).forEach(function (cc) {
            if (cc.classList && (cc.classList.contains('qopts') || cc.classList.contains('qox'))) {
              Array.prototype.slice.call(cc.children).forEach(function (o) { qb.push(o); });
            } else if (cc.classList && cc.classList.contains('btn-row')) { /* 주 버튼 줄은 빼고 */ }
            else qb.push(cc);
          });
        } else if (c.classList && c.classList.contains('beat-tag')) { /* 장식 */ }
        else qb.push(c);
      });
      if (qb.length < 2) return null;
      var hasCrisis = !!(qb[0] && qb[0].classList && qb[0].classList.contains('crisis'));
      conf = { list: sc, blocks: qb, pagesKey: 'b3Pages', pageKey: 'b3Page', base: 0, hideOnLater: [], slack: 4, firstAlone: hasCrisis };
    } else if (ending && !r.bad) {
      conf = { list: sc, pagesKey: 'endPages', pageKey: 'endPage', base: 0, hideOnLater: [], tailSticky: true };
    } else return null;
    var prims = $$('#story-scroll .btn.primary', el);
    prims.forEach(function (b) { b.style.display = 'none'; }); /* 주 버튼은 액션 바가 받으므로 쪽 높이 계산에서 뺌 */
    var blocks = (conf.blocks || Array.prototype.slice.call(conf.list.children)).filter(function (c) { return c.getClientRects().length > 0; });
    if (conf.tailSticky) {
      conf.tailStart = -1;
      blocks.forEach(function (b, i) { if (b.classList && b.classList.contains('btn-row')) conf.tailStart = i; });
    }
    var pages = r[conf.pagesKey];
    if (pages && conf.tailSticky && conf.tailStart >= 0 && (pages[pages.length - 1] || []).indexOf(conf.tailStart) < 0) {
      pages = r[conf.pagesKey] = null; /* 예전 빌드의 쪽 나눔(마지막 쪽에 진행 버튼 없음)은 자동 재계산 */
    }
    if (!pages) {
      if (blocks.length < 2 || sc.scrollHeight <= sc.clientHeight + 1) { prims.forEach(function (b) { b.style.display = ''; }); return null; }
      var avail = sc.clientHeight;
      var gap = parseFloat(getComputedStyle(conf.list).rowGap) || 0;
      var top = 0;
      if (conf.list !== sc) top = Math.max(0, Math.round(conf.list.getBoundingClientRect().top - sc.getBoundingClientRect().top + sc.scrollTop));
      var heights = blocks.map(function (b) { return b.getBoundingClientRect().height; });
      var pageAvail = Math.max(140, avail - top - (conf.slack || 0));
      if (conf.firstAlone) {
        /* 위기 대사는 첫 쪽에 혼자 — 다음 쪽부터 질문+보기 (질문·보기가 한 화면에 함께 보이도록) */
        var restPg = packBlockPages(heights.slice(1), gap, pageAvail).map(function (pg) { return pg.map(function (n) { return n + 1; }); });
        pages = [[0]].concat(restPg);
      } else {
        pages = packBlockPages(heights, gap, pageAvail);
        if (conf.tailSticky) pages = packTailSticky(heights, gap, pageAvail, pages, conf.tailStart);
      }
      if (pages.length < 2) { prims.forEach(function (b) { b.style.display = ''; }); return null; }
      r[conf.pagesKey] = pages; save();
    }
    var total = pages.length;
    var idx = clamp((r[conf.pageKey] || 0) - conf.base, 0, total - 1);
    r[conf.pageKey] = idx + conf.base;
    var cur = pages[idx];
    prims.forEach(function (b) { b.style.display = ''; });
    blocks.forEach(function (b, i) { if (cur.indexOf(i) < 0) b.style.display = 'none'; });
    if (idx > 0) (conf.hideOnLater || []).forEach(function (h) { if (h) h.style.display = 'none'; });
    prims.forEach(function (b) { if (!b.getClientRects().length) b.style.display = 'none'; });
    if (idx < total - 1) {
      var more = document.createElement('button');
      more.type = 'button'; more.className = 'btn primary block'; more.id = 'page-more';
      more.textContent = '다음 →';
      sc.appendChild(more);
    }
    var label;
    if (ph === 'B1') label = '선택지 ' + (idx + 1) + ' / ' + total;
    else if (ph === 'B5') label = '갈림 길 ' + (idx + 1) + ' / ' + total;
    else if (ph === 'B3') label = '질문 ' + (idx + 1) + ' / ' + total;
    else label = '결말 카드 ' + (idx + 1) + ' / ' + total;
    return { label: label, page: idx, total: total };
  }

  /* ── B6 마음 거울 · 좁은 화면(360·740 · 320·568) 줄바꿈 안전 가드 ──────────────────────────
     관문 성찰 질문(MIRROR_Q)이 길어져 줄이 늘어도 카드·패널이 넘치지 않게, 글자 축소(컴팩트)·
     쪽 나눔·말줄임 없이 “겹치는 글 → 장식 → 안내” 순서로 먼저 양보해 자리를 비운다.
      ① 앞 장에 같은 문장이 이미 있는 질문(.mirror-q) → ② 같은 질문을 다시 적은 성찰 줄(.mirror-ctx)
      ③ 문지기 아트 칸·비트 꼬리표(.stage-show·.beat-tag) → ④ 카드 안내 한 줄(.mirror-card-note) → ⑤ 쪽 표시(.pager)
      ⑥ 그래도 넘치는 아주 긴 질문은 상황 설명(.narr)만 제 칸 안에서 스크롤(질문·보기·버튼은 그대로 보임)
     넘칠 때만 동작한다 — 평소 화면(360·390·320의 기존 테마 문항)은 아무 것도 접지 않는다. */
  function b6Norm(t) { return String(t || '').replace(/[\s"'\u201c\u201d\u2018\u2019?!.,\u00b7\u2026\u2014~\u300c\u300d\u300e\u300f()\uff08\uff09\[\]]+/g, ''); }
  function b6WrapGuard(el, g, ph) {
    if (ph !== 'B6' || !isNarrow()) return;
    var sc = $('#story-scroll', el); if (!sc) return;
    sc.classList.remove('b6-fold-dup', 'b6-fold-ctx', 'b6-no-note', 'b6-no-pager', 'b6-scroll-narr');
    function fits() { return sc.scrollHeight <= sc.clientHeight + 1; }
    if (fits()) return;
    /* ① 같은 질문을 두 번 적은 칸 — 상황(.narr) 안에 질문이 그대로 들어 있으면 강조 줄을 접는다 */
    var mq = $('.mirror-q', sc), narr = $('.narr', sc);
    if (mq && narr && b6Norm(mq.innerText).length > 0 && b6Norm(narr.innerText).indexOf(b6Norm(mq.innerText)) >= 0) {
      sc.classList.add('b6-fold-dup');
      if (fits()) return;
    }
    /* ② 성찰 줄 — 바로 앞 장에서 이미 보여 준 질문이라 카드 쪽에서 접어도 잃는 글자가 없다 */
    if ($('.mirror-ctx', sc)) {
      sc.classList.add('b6-fold-ctx');
      if (fits()) return;
    }
    /* ③ 장식부터 양보 — 문지기 아트 칸·비트 꼬리표 */
    if ($('.stage-show', el) || $('.beat-tag', sc)) {
      el.classList.add('b6-tight');
      if (fits()) return;
    }
    /* ④ 카드 안내 한 줄 → ⑤ 쪽 표시 */
    if ($('.mirror-card-note', sc)) {
      sc.classList.add('b6-no-note');
      if (fits()) return;
    }
    if ($('.pager', sc)) {
      sc.classList.add('b6-no-pager');
      if (fits()) return;
    }
    /* ⑥ 그래도 넘치면(상황에 인용되지 않은 아주 긴 질문) — 접을 수 있는 건 다 접은 뒤, 상황 설명(.narr)만 제 칸 안에서 스크롤한다. 질문·보기·버튼은 그대로 보인다 */
    if ($('.narr', sc)) sc.classList.add('b6-scroll-narr');
  }
  function renderStory() {
    var el = $('#scr-story');
    var r = S.run;
    if (!r) { show('map'); return; }
    ttsStop();
    var oldOv = document.getElementById('cliff-overlay'); if (oldOv) oldOv.remove();
    var g = gate(r.gateNo);
    var view = g.view || [50, 50, 1.6];
    var ph = (r.bad ? 'BAD' : (r.step >= g.rhythm.length ? 'DONE' : phase()));
    var html = '<div class="stage v4-stage">';
    html += '<div class="v4-topzone">';
    html += '<div class="stage-art stage-bg" data-vx="' + view[0] + '" data-vy="' + view[1] + '" data-vz="' + view[2] + '" style="background-position:' + view[0] + '% ' + view[1] + '%"></div>';
    html += '<div class="v4g-top"><button type="button" class="v4-pill" id="v4-exit" aria-label="별빛 항해도로 나가기" title="별빛 항해도로">←</button>' +
      '<div class="v4-gate"><b>' + pad2(g.no) + '</b> · ' + esc(g.place) + '<small>《' + esc(g.title) + '》</small></div>' +
      '<div class="v4g-chips"><button type="button" class="mini-chip" id="story-sheetmap" title="별빛 항해도를 펼쳐 보기">지도</button>' +
      '<button type="button" class="mini-chip v4-mute" id="v4-mute" title="소리 켜기/끄기" aria-label="소리 켜기/끄기">' + (S.sound ? '🔊' : '🔇') + '</button></div></div>';
    html += '<div class="v4g-prog">' + progDotsHtml(g) + '</div>';
    html += '<div class="stage-top">' + hudHtml(g) + '</div>';
    html += '<div class="stage-show"><div class="v4-av" id="v4-av">' + avatarHtml() + '</div>' +
      '<div class="keeper"><span class="keeper-box imgbox-host">' + imgBox(g.keeper.img, 'keeper-box', g.keeper.short) + '</span><span class="keeper-name">' + esc(g.keeper.name) + '</span></div></div>';
    html += '</div>'; /* /v4-topzone */
    html += '<div class="panel" id="story-panel"><div class="panel-scroll" id="story-scroll">' + beatHtml(g, ph) + '</div><div class="actionbar" id="story-actionbar"></div></div>';
    html += '</div>';
    el.innerHTML = html;
    el.classList.remove('b6-tight'); /* B6 가드가 이번 렌더에서 필요할 때만 다시 붙인다 */
    applyStageArt(el);
    var pgInfo = storyPaginate(el, g, ph);
    mountActionBar(el, actionHint(g, ph, r), pgInfo);
    b6WrapGuard(el, g, ph);
    /* B1 현장→문지기 쪽(쪽 나눔 전)에도 '← 이전' — 문지기 쪽에서 현장으로 돌아가기 */
    if (ph === 'B1' && !pgInfo && (r.b1Page === 1 || (rnOn() && r.b1Page === 2))) { var ab1 = $('#story-actionbar', el); if (ab1) addPagePrev(ab1); }

    var sm = $('#story-sheetmap', el); if (sm) sm.addEventListener('click', openSheetMap);
    var hb = $('#v4-exit', el); if (hb) hb.addEventListener('click', function () { audioPlay('click'); show('map'); });
    var hb2 = $('#hud-back', el); if (hb2) hb2.addEventListener('click', function () { show('map'); });
    var mub = $('#v4-mute', el); if (mub) mub.addEventListener('click', function () {
      if (!S) return; S.sound = !S.sound; save(); if (!S.sound) ttsStop(); updateMuteBtn();
      mub.textContent = S.sound ? '🔊' : '🔇'; if (S.sound) audioPlay('click');
    });
    var hc = $('#hud-clues', el); if (hc) hc.addEventListener('click', openCluesModal);
    var hp = $('#hud-comp', el); if (hp) hp.addEventListener('click', openCompanionsModal);
    bindBeat(el, g, ph);
    bindTts(el);
    bindBubbles(el, g, ph);
    maybeCliffOverlay(el, g, ph);
    if (ph === 'B3' && r.duel && r.duel.answered && !r.duel.done) {
      var sc = $('#story-scroll', el); if (sc) sc.scrollTop = sc.scrollHeight;
    }
    if (window.ANGAE_V4 && ANGAE_V4.afterStoryRender) ANGAE_V4.afterStoryRender(el, g, ph);
  }
  function avatarHtml() { return (window.ANGAE_V4 && ANGAE_V4.avatarHtml) ? ANGAE_V4.avatarHtml() : '<img class="v4-av-img" src="img/v4/avatar_wanderer.webp" alt="" draggable="false">'; }
  function progDotsHtml(g) {
    var h = '<span class="pg-n">' + pad2(g.no) + '</span><span class="pg-dots" aria-hidden="true">';
    for (var i = 0; i < 10; i++) h += '<i class="pg-d' + (S.cleared[i] ? ' done' : '') + (i === g.no - 1 ? ' cur' : '') + '"></i>';
    h += '</span><span class="pg-n">' + pad2(G.gates.length) + '</span>';
    return h;
  }
  function pad2(n) { return n < 10 ? '0' + n : String(n); }
  /* 배경 아트 — view[2] 줌 배율을 쓰되, 무대 높이를 덮을 만큼(표지 1672×941 비율) 항상 키운다.
     (390×844 폰에서 zoom 1.6~2.4가 화면 높이보다 작어 생기던 상단 빈 띠 해소 · 데스크톱은 원래 줌 그대로) */
  var STAGE_COVER_R = 941 / 1672;
  function applyStageArt(el) {
    var art = el.querySelector('.stage-art'); if (!art) return;
    var zx = parseFloat(art.dataset.vz) || 1.6;
    var zoom = zx * 100;
    var w = art.clientWidth, h = art.clientHeight;
    if (w > 0 && h > 0) {
      var need = (h / w) / STAGE_COVER_R * 100;
      if (need > zoom) zoom = need;
    }
    art.style.backgroundSize = zoom.toFixed(2) + '% auto';
  }
  window.addEventListener('resize', function () {
    if (curScreen === 'story' && S && S.run) { var el = $('#scr-story'); if (el) applyStageArt(el); }
  });

  function beatTag(txt) { return '<div class="beat-tag"><i></i>' + esc(txt) + '</div>'; }
  function effHtml(effs) { return '<div class="effects">' + effs.join('') + '</div>'; }
  function eff(kind, text) { return '<span class="eff ' + kind + '">' + esc(text) + '</span>'; }

  /* ── 비트별 HTML ── */
  function beatHtml(g, ph) {
    var r = S.run;
    if (r.bad) return badHtml(r.bad);
    if (r.step >= g.rhythm.length) { if (!r.ending) finalizeEnding(g); return endingHtml(g); }
    switch (ph) {
      case 'B1': return b1Html(g);
      case 'B2': return b2Html(g);
      case 'B3': return b3Html(g);
      case 'B4': return b4Html(g);
      case 'B5': return b5Html(g);
      case 'B6': return b6Html(g);
      case 'B7': return b7Html(g);
    }
    return '';
  }

  /* 기억의 문 잠금/개방 — 팩 데이터 g.memory.open 조건 DSL 평가기 (엔진은 테마를 모른다)
     · has.scope: souvenir = 현재 테마 기념품 ∪ PROFILE.souvenirs · theme = 현재 테마 S.sheet.flags
                  world = PROFILE.worldFlags(∪ 재항해 플래그) · clue = 현재 테마 단서
                  constellation = 그 성좌가 완성(점등)되었는가 — PROFILE.constellations에 있거나(그 성좌 마지막 테마 완주 시 push)
                                  THEME_INDEX의 그 성좌 테마 5개 전부 PROFILE.themes[slot].cleared (별 5/5 점등과 같은 규칙 · 제8성좌 40-08·40-10 기억의 문)
     · minFlags · rareClues · branchSuccess · companions · worldKeysAtLeast(± worldKeyArc/worldKeyPrefix) · themeCleared · revoyage · cleared(n)
     · any / all / not 중첩 가능 · 잠김 문구는 open.why(없으면 memory.cond) */
  /* 대륙 열쇠 세기 — PROFILE.worldFlags 중 arc{n}_key_* 를 센다 (제1~4성좌 공통).
     · 선택 인자 없음 → 모든 부(arc\d+_key_)의 대륙 열쇠를 합쳐 센다
     · 숫자/문자열 선택 → 그 부의 열쇠만 센다: 4 · '4' · 'arc4' · 'arc4_key_' · 'arc4_key_truth_camera'
     · 배열 선택 → 나열한 prefix 중 하나에 맞는 열쇠만 센다 (예: ['arc1_key_', 'arc4_key_'])
     · 조건 DSL 노드에서는 worldKeysAtLeast 와 함께 worldKeyArc(부 번호/이름) 또는 worldKeyPrefix(문자열/배열)로 범위를 좁힌다.
       예) 제4성좌 19-09 “제4부 대륙 열쇠 4종 중 2종 이상” → { worldKeysAtLeast: 2, worldKeyArc: 4 } */
  function worldKeySelector(sel) {
    if (sel == null || sel === '') return null;
    if (Array.isArray(sel)) {
      var list = sel.map(worldKeySelector).filter(function (x) { return !!x; });
      return list.length ? list : null;
    }
    var p = String(sel).trim();
    if (!p) return null;
    var m = /^arc\s*(\d+)$/i.exec(p) || /^(\d+)$/.exec(p);
    if (m) return 'arc' + m[1] + '_key_';
    if (/^arc\d+_key_/.test(p)) return p;
    return p;
  }
  function worldKeyCount(sel) {
    var w = (PROFILE && PROFILE.worldFlags) || [];
    var s = worldKeySelector(sel);
    return w.filter(function (f) {
      f = String(f);
      if (Array.isArray(s)) return s.some(function (p) { return f.indexOf(p) === 0; });
      if (s) return f.indexOf(s) === 0;
      return /^arc\d+_key_/.test(f);
    }).length;
  }
  /* 성좌 점등 여부 — has.scope:'constellation' 평가 (id = 'constellation_01_compass' … 'constellation_08_mirror')
     · ① PROFILE.constellations에 그 성좌 id가 있으면 점등 (syncProfileClear가 meta.constellationOnClear를 push · QA driver 시드도 이 배열을 쓴다)
     · ② 아니면 THEME_INDEX의 그 성좌 테마 전부가 PROFILE.themes[slot].cleared일 때 점등 (로비 성좌 미니맵 ‘별 5 / 5 · 완성’과 같은 규칙)
     · 모르는 id·테마 0개는 false */
  function constellationLit(id) {
    if (!id) return false;
    if (PROFILE && Array.isArray(PROFILE.constellations) && PROFILE.constellations.indexOf(id) >= 0) return true;
    var list = (window.ANGAE && ANGAE.index ? ANGAE.index() : null) || (Array.isArray(window.THEME_INDEX) ? window.THEME_INDEX : []);
    var items = list.filter(function (t) { return t.constellation === id; });
    if (!items.length) return false;
    return items.every(function (t) { var ts = PROFILE && PROFILE.themes && PROFILE.themes[String(t.slot)]; return !!(ts && ts.cleared); });
  }
  function evalOpenNode(node) {
    if (node == null || typeof node !== 'object') return false;
    if (Array.isArray(node.any)) return node.any.some(evalOpenNode);
    if (Array.isArray(node.all)) return node.all.every(evalOpenNode);
    if ('not' in node) return !evalOpenNode(node.not);
    var hit = true;
    if (node.has) {
      var h = node.has, id = h.id;
      if (h.scope === 'souvenir') hit = hit && (hasItem(id) || !!(PROFILE && PROFILE.souvenirs.indexOf(id) >= 0));
      else if (h.scope === 'theme') hit = hit && hasFlag(id);
      else if (h.scope === 'world') hit = hit && ((PROFILE && PROFILE.worldFlags.indexOf(id) >= 0) || hasFlag(id));
      else if (h.scope === 'clue') hit = hit && hasClue(id);
      else if (h.scope === 'constellation') hit = hit && constellationLit(id);
      else hit = false;
    }
    if (node.minFlags != null) hit = hit && S.sheet.flags.length >= node.minFlags;
    if (node.rareClues != null) hit = hit && rareClueCount() >= node.rareClues;
    if (node.branchSuccess != null) hit = hit && S.branchSuccess >= node.branchSuccess;
    if (node.companions != null) hit = hit && S.sheet.companions.length >= node.companions;
    if (node.worldKeysAtLeast != null) {
      var wkSel = (node.worldKeyPrefix != null) ? node.worldKeyPrefix : node.worldKeyArc;
      hit = hit && worldKeyCount(wkSel) >= node.worldKeysAtLeast;
    }
    if (node.themeCleared) hit = hit && !!S.themeCleared;
    if (node.revoyage) hit = hit && !!S.revoyage;
    if (node.cleared != null) hit = hit && !!S.cleared[(node.cleared | 0) - 1];
    return !!hit;
  }
  function evalOpen(open) { return open ? evalOpenNode(open) : false; }
  function memoryGateState(g) {
    var open = g.memory && g.memory.open;
    if (!open) return { open: false, why: (g.memory && g.memory.cond) || '' };
    return { open: evalOpenNode(open), why: open.why || (g.memory && g.memory.cond) || '' };
  }

  function choiceBadges(g, c) {
    var r = S.run, out = '';
    var narrow = isNarrow();
    if (c.key === 'A') {
      out += narrow ? '<span class="badge safe">안전</span><span class="badge">단서 +1 · 다음 주사위 +1</span>'
        : '<span class="badge safe">안전 · 자동</span><span class="badge">단서 +1</span><span class="badge">다음 주사위 +1</span>';
    }
    if (c.key === 'B') {
      out += narrow ? '<span class="badge safe">안전</span><span class="badge">단서 +1</span><span class="badge mem">거울 힌트</span>'
        : '<span class="badge safe">안전 · 자동</span><span class="badge">단서 +1</span><span class="badge mem">마음 거울 힌트</span>';
    }
    if (c.key === 'C') {
      var bonus = 1 + companionBonus() + (g.rhythm.indexOf('B3') < g.rhythm.indexOf('B2') ? (r.duelBonus || 0) : 0) - woundPenalty() + 0;
      var tgt = g.b5Target;
      out += narrow ? '<span class="badge dice">주사위 내기 ' + pSuccess(tgt, bonus) + '%</span><span class="badge risk">실패 체력 −1</span><span class="badge">성공 단서 +1 · 신뢰 +1 · 다음 주사위 +1</span>'
        : '<span class="badge dice">주사위 내기 · 성공 ' + pSuccess(tgt, bonus) + '%</span><span class="badge risk">실패 체력 −1</span><span class="badge">성공 신뢰 +1 · 단서 +1 · 다음 주사위 +1</span>';
    }
    if (c.key === 'D') {
      if (S.sheet.clues.length > 0) out += narrow ? '<span class="badge safe">기지</span><span class="badge risk">단서 1 소비</span><span class="badge">단서 +1 · 다음 주사위 +1</span>'
        : '<span class="badge safe">기지 · 자동</span><span class="badge risk">단서 1 소비</span><span class="badge">단서 +1 · 다음 주사위 +1</span>';
      else out += '<span class="badge lock">단서가 없어 꺼내 볼 수 없어요</span>';
    }
    return out;
  }

  function keeperLineHtml(g) {
    return '<div class="line"><span class="who">' + esc(g.keeperLine.speaker) + (g.keeperLine.note ? ' <span class="note">· ' + esc(g.keeperLine.note) + '</span>' : '') + '</span>' + storyHtml(g.keeperLine.text) + '</div>';
  }
  function b1Html(g) {
    if (rnOn()) return b1RenewalHtml(g);
    var r = S.run, h = '';
    var narrow = isNarrow();
    var page = narrow ? clamp(r.b1Page || 0, 0, 2) : 2;
    h += beatTag('현장');
    /* 모바일: 긴 대사를 3장(현장 설명 → 문지기 대사 → 선택지)으로 나눠 스크롤 없이 한 장씩 */
    if (!narrow || page === 0) h += '<p class="narr">' + storyHtml(g.narration) + '</p>';
    if (!narrow || page === 1) h += keeperLineHtml(g);
    if (narrow && page < 2) {
      h += '<div class="pager"><span class="pager-dots"><i class="' + (page === 0 ? 'on' : '') + '"></i><i class="' + (page === 1 ? 'on' : '') + '"></i><i></i></span><span class="pager-n">' + (page === 0 ? '첫 장면' : '문지기의 말') + '</span></div>';
      h += '<div class="btn-row"><button type="button" class="btn primary" id="b1-more">계속 ▸</button></div>';
      return h;
    }
    h += '<div class="choices">';
    g.choices.forEach(function (c) {
      var dis = (c.key === 'D' && S.sheet.clues.length === 0);
      h += '<button type="button" class="choice" data-choice="' + c.key + '" ' + (dis ? 'disabled' : '') + '>' +
        '<span class="key">' + c.key + '</span><span><span class="ctext">' + storyHtml(c.label) + '</span><span class="cbadges">' + choiceBadges(g, c) + '</span></span></button>';
    });
    var ms = memoryGateState(g);
    if (narrow && !ms.open) {
      var shortWhy = ms.why.lastIndexOf('— ') >= 0 ? ms.why.slice(ms.why.lastIndexOf('— ') + 2) : ms.why;
      h += '<button type="button" class="choice memory locked" data-choice="M" disabled>' +
        '<span class="key">✦</span><span><span class="ctext">기억의 문 · 잠김<span class="lock-why">' + esc(shortWhy) + '</span></span></span></button>';
    } else {
      h += '<button type="button" class="choice memory ' + (ms.open ? '' : 'locked') + '" data-choice="M" ' + (ms.open ? '' : 'disabled') + '>' +
        '<span class="key">✦</span><span><span class="ctext">기억의 문 — ' + storyHtml(g.memory.text) + '</span><span class="cbadges">' +
        (ms.open ? '<span class="badge mem">기억의 문 열림 · 자동 성공</span><span class="badge">단서 +1 · 신뢰 +1 · 특별 결말 직결</span>' : '<span class="badge lock">잠긴 문 — ' + esc(ms.why) + '</span>') + '</span></span></button>';
    }
    h += '</div>';
    return h;
  }
  /* v4 행동 카드 — 수채화 행동 아이콘 4종(관찰·대화·행동·기지) + 짧은 행동 라벨 + 원문 label 100% 병기 */
  var V4_AXIS = { observe: 'icon_observe.webp', talk: 'icon_talk.webp', action: 'icon_action.webp', wit: 'icon_wit.webp' };
  function v4AxisChip(c) {
    var f = V4_AXIS[c.axis]; if (!f) return '';
    return '<span class="v4-ax"><img class="v4-ax-ic" src="img/v4/' + f + '" alt="" aria-hidden="true" draggable="false"><span class="v4-ax-lb">' + esc(c.axisLabel || '') + '</span></span>';
  }
  function b1ChoicesRenewalHtml(g) {
    var h = '<div class="choices v4-acts">';
    g.choices.forEach(function (c) {
      var dis = (c.key === 'D' && S.sheet.clues.length === 0);
      if (dis) {
        h += '<button type="button" class="choice v4-choice d-off" data-choice="D" data-axis="' + esc(c.axis || '') + '" disabled aria-label="' + esc((c.axisLabel || '기지') + ' · 단서가 없어 잠김 — ' + c.label) + '">' +
          '<span class="v4-axrow">' + v4AxisChip(c) + '<span class="key">D</span></span><span class="ctext">' + storyHtml(c.label) + '</span><span class="cbadges"><span class="badge lock">🔒 단서가 1개 쌓이면 열려요</span></span></button>';
      } else {
        h += '<button type="button" class="choice v4-choice" data-choice="' + c.key + '" data-axis="' + esc(c.axis || '') + '">' +
          '<span class="v4-axrow">' + v4AxisChip(c) + '<span class="key">' + c.key + '</span></span><span class="ctext">' + storyHtml(c.label) + '</span><span class="cbadges">' + choiceBadges(g, c) + '</span></button>';
      }
    });
    var ms = memoryGateState(g);
    if (!ms.open) {
      var open = !!S.run.memOpen;
      h += '<div class="mem-fold v4-mem' + (open ? ' open' : '') + '">' +
        '<button type="button" class="mem-fold-btn" data-mem-toggle aria-expanded="' + (open ? 'true' : 'false') + '">' +
        '<span class="mf-key">✦</span><span class="mf-t">기억의 문 <em>잠김</em></span><span class="mf-hint">' + (open ? '접기 ▴' : '자세히 ▾') + '</span></button>' +
        '<div class="mem-fold-body"' + (open ? '' : ' hidden') + '>' +
        '<div class="ctext">기억의 문 — ' + storyHtml(g.memory.text) + '</div>' +
        '<span class="badge lock">잠긴 문 — ' + esc(ms.why) + '</span>' +
        '</div></div>';
    } else {
      h += '<button type="button" class="choice memory v4-choice v4-memopen" data-choice="M"><span class="key">✦</span><span class="ctext">기억의 문 — ' + storyHtml(g.memory.text) + '</span><span class="cbadges"><span class="badge mem">기억의 문 열림 · 자동 성공</span><span class="badge">단서 +1 · 신뢰 +1 · 특별 결말 직결</span></span></button>';
    }
    h += '</div>';
    return h;
  }
  function b1RenewalHtml(g) {
    var r = S.run, h = '', narrow = isNarrow();
    if (!narrow) {
      h += beatTag('현장');
      h += bubbleHtml('b1n', g.narration, { who: '현장', cls: 't-narr' });
      h += bubbleHtml('b1k', g.keeperLine.text, { who: g.keeperLine.speaker, note: g.keeperLine.note, avatar: g.keeper.img, cls: 't-keeper' });
      h += b1ChoicesRenewalHtml(g);
      return h;
    }
    var page = clamp(r.b1Page || 0, 0, 2);
    h += beatTag('현장');
    if (page === 0) {
      h += bubbleHtml('b1n', g.narration, { who: '현장', cls: 't-narr' });
      h += '<div class="pager"><span class="pager-dots"><i class="on"></i><i></i><i></i></span><span class="pager-n">첫 장면</span></div>';
      h += '<div class="btn-row"><button type="button" class="btn primary" id="b1-more">' + (bubAtLast('b1n', g.narration) ? '문지기의 말 듣기 ▸' : '다음 말풍선 ▸') + '</button></div>';
      return h;
    }
    if (page === 1) {
      h += bubbleHtml('b1k', g.keeperLine.text, { who: g.keeperLine.speaker, note: g.keeperLine.note, avatar: g.keeper.img, cls: 't-keeper' });
      h += '<div class="pager"><span class="pager-dots"><i></i><i class="on"></i><i></i></span><span class="pager-n">문지기의 말</span></div>';
      h += '<div class="btn-row"><button type="button" class="btn primary" id="b1-more">' + (bubAtLast('b1k', g.keeperLine.text) ? '선택지 보기 ▸' : '다음 말풍선 ▸') + '</button></div>';
      return h;
    }
    /* page 2 — 마지막 대사 말풍선을 위에 둔 비주얼 노벨 선택 화면 */
    h += bubbleHtml('b1k', g.keeperLine.text, { who: g.keeperLine.speaker, note: g.keeperLine.note, avatar: g.keeper.img, cls: 't-keeper compact' });
    h += b1ChoicesRenewalHtml(g);
    return h;
  }
  function b2Html(g) {
    var r = S.run;
    if (r.choiceKey === 'M') {
      if (rnOn()) {
        return beatTag('기억의 문') + bubbleHtml('b2m', g.memory.text, { who: '기억의 문', cls: 'quote-bub' }) + effHtml([eff('clue', '단서 · ' + g.clues.M), eff('trust', '신뢰 +1')]) +
          '<div class="btn-row"><button type="button" class="btn primary" id="b2-next">' + (bubAtLast('b2m', g.memory.text) ? '계속 →' : '다음 말풍선 ▸') + '</button></div>';
      }
      return beatTag('기억의 문') + '<div class="quote">' + storyHtml(g.memory.text) + '</div>' + effHtml([eff('clue', '단서 · ' + g.clues.M), eff('trust', '신뢰 +1')]) + '<div class="btn-row"><button class="btn primary" id="b2-next">계속 →</button></div>';
    }
    if (!r.first || !r.first.resolved) {
      var c = g.choices.filter(function (x) { return x.key === r.choiceKey; })[0];
      var h = beatTag('첫 판정') + '<p class="narr"><strong>' + esc(r.choiceKey) + '</strong> · ' + storyHtml(c.label) + '</p>';
      if (r.choiceKey === 'C') {
        var bonus = 1 + companionBonus() + (r.duelBonus || 0) + (r.lanternBurn ? 1 : 0) - woundPenalty();
        h += diceBoxHtml({ target: g.b5Target, bonus: bonus, where: 'first', idPrefix: 'first' });
        return h;
      }
      var effs = r.choiceKey === 'A' ? [eff('clue', '단서 · ' + g.clues.A), eff('gain', '다음 주사위 +1')]
        : r.choiceKey === 'B' ? [eff('clue', '단서 · ' + g.clues.B), eff('gain', '마음 거울 힌트')]
          : [eff('clue', '단서 · ' + g.clues.D), eff('gain', '다음 주사위 +1')];
      h += '<div class="dice-box"><div class="auto-out">' + (r.choiceKey === 'D' ? '기지 · 단서 1 소비 → 바로 성공' : '주사위 없이 바로 이어져요') + '</div>' + effHtml(effs) + '<div class="btn-row"><button class="btn primary" id="b2-auto">결과 보기</button></div></div>';
      return h;
    }
    var f = r.first;
    var fx = (r.fx && r.fx.where === 'first') ? (' fx-' + (f.ok ? (f.crit ? 'crit' : 'ok') : (f.fumble ? 'fumble' : 'no'))) : '';
    var out = beatTag('첫 판정');
    if (f.d) {
      out += '<div class="dice-box result-dice' + fx + '"><div class="dice-row"><div class="die landed" aria-hidden="true">' + dieFace(f.d) + '</div><div><div class="out-main ' + (f.ok ? 'ok' : 'no') + '">' + (f.ok ? (f.crit ? '별빛이 번뜩! 성공!' : '성공!') : (f.fumble ? '풍덩! 상처 1칸' : '아쉬워요 — 다음엔 돼요')) + '</div><div class="dice-sub">주사위 ' + f.d + '</div>' +
        (f.crit ? '<span class="badge crit">6 · 별빛 한 점</span>' : '') + (f.fumble ? '<span class="badge fumble">1 · 풍덩!</span>' : '') + '</div></div>' + fxHtml(f.ok, f.crit) + '</div>';
    }
    out += '<p class="narr result-text">' + storyHtml(f.text) + '</p>' + effHtml(f.effs) +
      '<div class="btn-row"><button class="btn primary" id="b2-next">계속 →</button></div>';
    return out;
  }
  /* 주사위 보정 내역 → 쉬운 태그(동료 도움 ↑ · 등불 보너스 ↑ · 상처 주의 ↓ 등) */
  function diceTagsHtml(where) {
    var r = S.run, out = [];
    if (where === 'first') out.push({ k: 'up', t: '첫 행동 도전 ↑' });
    else if ((r.firstMod || 0) > 0) out.push({ k: 'up', t: '첫 선택 ↑' });
    if ((r.duelBonus || 0) > 0) out.push({ k: 'up', t: '결투 ↑' });
    if (companionBonus() > 0) out.push({ k: 'up', t: '동료 도움 ↑' });
    if (r.lanternBurn) out.push({ k: 'up', t: '등불 보너스 ↑' });
    if (woundPenalty() > 0) out.push({ k: 'down', t: '상처 주의 ↓' });
    if (!out.length) return '<span class="mtag neutral">보너스 없음</span>';
    return out.map(function (x) { return '<span class="mtag ' + x.k + '">' + esc(x.t) + '</span>'; }).join('');
  }
  function fxHtml(ok, crit) {
    if (!ok) return '';
    var stars = '';
    for (var i = 0; i < 8; i++) stars += '<i style="--a:' + (i * 45) + 'deg;--d:' + (i % 2 ? 30 : 46) + 'px"></i>';
    return '<div class="dice-fx' + (crit ? ' crit' : '') + '" aria-hidden="true">' + stars + '</div>';
  }
  function diceBoxHtml(opt) {
    var burnRow = '';
    if (!S.run.lanternUsed) {
      burnRow = '<button type="button" class="hud-btn burn" id="' + opt.idPrefix + '-burn" aria-pressed="' + (!!S.run.lanternBurn) + '" ' + (S.sheet.lantern <= 0 ? 'disabled' : '') + '>등불 태우기 · 성공 확률 UP' + (S.run.lanternBurn ? ' ✓' : '') + '</button>';
    } else {
      burnRow = '<span class="badge lock">이번 관문에서 등불을 이미 태웠어요</span>';
    }
    var html = '<div class="dice-box" id="' + opt.idPrefix + '-box"><div class="dice-row"><div class="die" id="' + opt.idPrefix + '-die" aria-hidden="true">' + dieFace(6) + '</div>';
    html += '<div class="dice-side">' + chanceHtml(opt.target, opt.bonus) + '<div class="dice-tags" id="' + opt.idPrefix + '-tags">' + diceTagsHtml(opt.where) + '</div></div></div>';
    html += '<div class="dice-sub dice-rule">6이 나오면 별빛 보너스 · 1이 나오면 풍덩! (상처 1칸)</div>';
    html += '<div class="btn-row dice-tools">' + burnRow + '</div>';
    html += '<div class="btn-row"><button type="button" class="btn primary" id="' + opt.idPrefix + '-roll">주사위 굴리기</button></div></div>';
    return html;
  }

  /* B2 자동/주사위 해결 */
  function resolveFirstAuto(g) {
    var r = S.run, k = r.choiceKey, effs = [];
    var c = g.choices.filter(function (x) { return x.key === k; })[0];
    var ok = true, crit = false, fumble = false, d = null;
    if (k === 'A') {
      addClue('g' + g.no + '_A', g.clues.A); r.firstMod = 1;
      effs = [eff('clue', '단서 · ' + g.clues.A), eff('gain', '다음 주사위 +1')];
    } else if (k === 'B') {
      addClue('g' + g.no + '_B', g.clues.B);
      effs = [eff('clue', '단서 · ' + g.clues.B)];
      effs.push(eff('gain', '마음 거울 힌트 · ' + g.mirror.hiddenTags.join('·') + ' 쪽에 마음이 닿아요'));
    } else if (k === 'D') {
      spendClue();
      addClue('g' + g.no + '_D', g.clues.D); r.firstMod = 1;
      effs = [eff('loss', '단서 1 소비'), eff('clue', '단서 · ' + g.clues.D), eff('gain', '다음 주사위 +1')];
    }
    r.first = { resolved: true, key: k, ok: true, text: c.result, effs: effs, note: '' };
    afterEffectCheck();
    save();
  }
  function spendClue() {
    if (!S.sheet.clues.length) return;
    var idx = S.sheet.clues.findIndex(function (c) { return RARE_CLUES.indexOf(c.id) < 0 && c.id.indexOf('starlight_dot') !== 0; });
    if (idx < 0) idx = S.sheet.clues.findIndex(function (c) { return c.id.indexOf('starlight_dot') !== 0; });
    if (idx < 0) idx = 0;
    S.sheet.clues.splice(idx, 1);
  }
  function resolveFirstDice(g, d) {
    var r = S.run;
    var bonus = 1 + companionBonus() + (r.duelBonus || 0) + (r.lanternBurn ? 1 : 0) - woundPenalty();
    if (r.lanternBurn && !r.lanternUsed) { addLantern(-1); r.lanternUsed = true; }
    var total = d + bonus, fumble = d === 1, crit = d === 6, success = !fumble && total >= g.b5Target;
    var effs = [], note = '';
    var c = g.choices.filter(function (x) { return x.key === 'C'; })[0];
    if (success) {
      addClue('g' + g.no + '_C', g.clues.C); addTrust(1); r.firstMod = 1;
      effs.push(eff('clue', '단서 · ' + g.clues.C), eff('trust', '신뢰 +1'), eff('gain', '다음 주사위 +1'));
      if (crit) { if (S.sheet.trust < 5) { addTrust(1); effs.push(eff('trust', '주사위 6 · 별빛 한 점 — 신뢰 +1')); } else { addClue('starlight_dot_first_' + g.no, '별빛 한 점'); effs.push(eff('clue', '주사위 6 · 별빛 한 점 — 보너스 단서')); } }
    } else {
      addHp(-1); addClue('g' + g.no + '_F', g.clues.F);
      effs.push(eff('loss', '체력 −1'), eff('clue', '엉뚱한 단서 · ' + g.clues.F));
      if (fumble) { var w = addWound(); effs.push(eff('loss', '주사위 1 · 풍덩! ' + (w ? '상처 「' + woundName(w) + '」' : '상처가 가득 차 체력 −1'))); }
    }
    note = '주사위 ' + d + ' — ' + (success ? (crit ? '별빛이 번뜩! 성공!' : '성공!') : (fumble ? '풍덩! 상처 1칸' : '아쉬워요 — 다음엔 돼요'));
    r.first = { resolved: true, key: 'C', ok: success, text: c.result, effs: effs, note: note, d: d, crit: crit, fumble: fumble };
    afterEffectCheck();
    save();
  }
  function afterEffectCheck() {
    var r = S.run;
    if (S.sheet.lantern <= 0) r.bad = 'lantern';
    else if (S.sheet.hp <= 0) r.bad = 'hp';
  }

  /* ── B3 교양 상식 결투 ── */
  function subjectLabel(s) { return s || '교양 상식'; }
  /* 테마 연관 분야 가중치 — FACT.meta.themeTopics[themeNo] · {primary:[분야…], weight:0.65}
     · 한 결투 n문항 중 약 65%(기대값 n×weight · 확률적 반올림)는 primary 분야, 나머지 35%는 다양한 비연관 교양
     · 객관식 70% · OX 30% 비율과 중복 회피(S.asked)는 그대로 유지 */
  function factThemeBind() {
    var FACT = getFact();
    var tt = FACT && FACT.meta && FACT.meta.themeTopics;
    var no = G && G.meta ? (G.meta.slot || G.meta.themeNo) : null;
    var t = tt && no ? tt[String(no)] : null;
    if (!t || !Array.isArray(t.primary) || !t.primary.length) return null;
    return { primary: t.primary, weight: (typeof t.weight === 'number' ? t.weight : 0.65) };
  }
  function pickDuelQuestions(g, n) {
    var FACT = getFact();
    var bind = factThemeBind();
    function isPri(q) { return !!bind && bind.primary.indexOf(q.topic) >= 0; }
    /* Phase 2 §5.2 — 하드 밴드 게이트: bandOf(q)=q.vb||q.gb||null · null 문항은 절대 통과 금지
     · 같은 밴드 풀이 400 미만일 때만 반대 밴드 폴백(로그만) · 3-4 밴드는 '상' 난이도를 1차 후보에서 제외(풀 부족 시 허용) */
    var band = (S && S.band) || 'all';
    var bandPool = FACT.q;
    if (band === '3-4' || band === '5-6') {
      var bandOfQ = function (q) { return (q && (q.vb || q.gb)) || null; };
      var sameB = FACT.q.filter(function (q) { return bandOfQ(q) === band; });
      if (sameB.length < 400) {
        var otherB = band === '3-4' ? '5-6' : '3-4';
        try { console.info('[angae] band pool <400 → fallback', band, sameB.length); } catch (e) { }
        sameB = sameB.concat(FACT.q.filter(function (q) { return bandOfQ(q) === otherB; }));
      }
      bandPool = sameB;
      if (band === '3-4') { var noHigh = bandPool.filter(function (q) { return q.d !== '상'; }); if (noHigh.length >= 40) bandPool = noHigh; }
    }
    var all = bandPool;
    var mcAll = all.filter(function (q) { return q.t === 'MC'; });
    var oxAll = all.filter(function (q) { return q.t === 'OX'; });
    var mcPri = bind ? mcAll.filter(isPri) : mcAll;
    var oxPri = bind ? oxAll.filter(isPri) : oxAll;
    var mcGen = bind ? mcAll.filter(function (q) { return !isPri(q); }) : [];
    var oxGen = bind ? oxAll.filter(function (q) { return !isPri(q); }) : [];
    var pickedIds = [];
    function take(pool, k) {
      if (k <= 0) return [];
      var cand = pool.filter(function (q) { return pickedIds.indexOf(q.i) < 0; });
      var fresh = cand.filter(function (q) { return S.asked.indexOf(q.i) < 0; });
      if (fresh.length < k) { var rest = cand.filter(function (q) { return fresh.indexOf(q) < 0; }); shuffle(rest); fresh = fresh.concat(rest); }
      shuffle(fresh);
      return fresh.slice(0, k);
    }
    /* 한 결투의 OX 수: 기대값 = n × 0.30 (객관식 70% · OX 30%) · 최소 1문항은 객관식 */
    var oxCount = Math.floor(n * 0.30 + Math.random());
    oxCount = Math.min(oxCount, n - 1, oxAll.length);
    oxCount = Math.max(0, oxCount);
    /* 문항별 (유형 × 분야) 배정 — 주제는 기대값 n×weight */
    var i, types = [], cls = [];
    for (i = 0; i < n; i++) { types.push(i < oxCount ? 'OX' : 'MC'); cls.push('G'); }
    shuffle(types);
    if (bind) {
      var exp = n * bind.weight, base = Math.floor(exp);
      var wantPri = Math.min(n, base + (Math.random() < (exp - base) ? 1 : 0));
      var flags = []; for (i = 0; i < n; i++) flags.push(i < wantPri ? 'P' : 'G');
      shuffle(flags); cls = flags;
    }
    var picks = [];
    for (i = 0; i < n; i++) {
      var kind = types[i], pri = cls[i] === 'P';
      var orders;
      if (kind === 'OX') orders = pri ? [oxPri, oxGen, mcPri, mcGen, oxAll] : [oxGen, oxPri, mcGen, mcAll, oxAll];
      else orders = pri ? [mcPri, mcGen, oxPri, oxGen, mcAll] : [mcGen, mcPri, oxGen, oxPri, mcAll];
      var got = null;
      for (var j = 0; j < orders.length && !got; j++) { var r = take(orders[j] || [], 1); if (r.length) got = r[0]; }
      if (!got) { var r2 = take(all, 1); got = r2[0]; }
      if (got) { pickedIds.push(got.i); picks.push(got); }
    }
    shuffle(picks);
    return picks.map(function (q) {
      S.asked.push(q.i);
      if (S.asked.length > 200) S.asked = S.asked.slice(-200);
      var rec = { bank: 'fact', i: q.i, s: q.s, ut: q.ut, d: q.d, vb: q.vb, t: q.t, q: q.q, a: q.a, e: q.e, src: q.s, topic: q.topic };
      if (q.t === 'MC') rec.o = q.o.slice();
      return rec;
    });
  }
  function ensureDuel(g) {
    var r = S.run;
    if (!r.duel) {
      var n = g.duelCount;
      r.duel = { qs: pickDuelQuestions(g, n), idx: 0, picked: null, answered: false, correct: 0, done: false, results: [] };
      save();
    }
    return r.duel;
  }
  function b3Html(g) {
    var r = S.run, du = ensureDuel(g);
    var h = beatTag('상식 결투 · ' + (g.boss ? '보스 ' : '') + du.qs.length + '문항');
    if (!du.done) {
      var q = du.qs[du.idx];
      if (du.idx === 0 && !du.answered) h += '<p class="narr crisis">' + storyHtml(g.crisis.text) + '</p>';
      h += '<div class="duel-head"><span class="dots">' + du.qs.map(function (_, i) {
        var cls = 'dot'; if (i < du.idx) cls += du.results[i] ? ' ok' : ' no'; else if (i === du.idx) cls += ' cur';
        return '<span class="' + cls + '"></span>';
      }).join('') + '</span><span class="chip sm">' + (du.idx + 1) + ' / ' + du.qs.length + '</span>' +
        '<span class="chip sm gold">' + esc(subjectLabel(q.s)) + '</span>' +
        '<span class="chip sm sub">' + esc(q.ut || '') + '</span>' +
        '<span class="chip sm dtype">' + esc(q.d || '') + (q.t === 'OX' ? ' · O/X' : ' · 객관식') + '</span></div>';
      if (rnOn()) {
        h += '<div class="band-row" role="group" aria-label="학년 밴드 필터"><span class="band-lbl">학년 밴드</span>' + bandCtrlHtml() +
          '<span class="band-note">출제 풀 ' + bandPoolCount(S.band).toLocaleString('ko-KR') + '문항</span></div>';
      }
      h += '<div class="qcard' + (du.answered ? ' answered' : '') + '"><div class="q-row"><div class="qtext">' + fmtMathHtml(q.q) + '</div>' +
        (rnOn() ? '<button type="button" class="tts-btn q-tts" data-tts data-tts-text="' + esc(q.q) + '" aria-label="문제 읽어주기">🔊 문제 읽기</button>' : '') + '</div>';
      if (du.answered && isShortScreen()) {
        /* 320×568 등 아주 짧은 화면: 보기 4개를 다시 그리는 대신 정답·내 선택 두 줄로 압축해 한 화면에 */
        var okt = du.results[du.idx];
        var ansTxt = function (ix) { return q.t === 'MC' ? ('ABCD'[ix] + '. ' + q.o[ix]) : (ix === 'O' ? '○ 맞아요' : '× 아니에요'); };
        h += '<div class="ansrow">' + (okt ? '' : '<div class="ans-line wrong"><b>내 선택</b> ' + fmtMathHtml(ansTxt(du.picked)) + '</div>') +
          '<div class="ans-line correct"><b>정답</b> ' + fmtMathHtml(ansTxt(q.a)) + '</div></div>' +
          '<div class="verdict ' + (okt ? 'ok' : 'no') + '"><div class="vh">' + (okt ? '정답이에요!' : '아쉬워요 — 해설을 보고 넘어가요') + '</div>' +
          '<div class="exp">' + fmtMathHtml(q.e) + '</div>' +
          '<div class="src">' + (q.src ? '출처 · ' + esc(q.src) + (q.ut ? ' · ' + esc(q.ut) : '') : (q.ut ? '주제 · ' + esc(q.ut) : '')) + '</div></div>' +
          '<div class="btn-row"><button type="button" class="btn primary" id="q-next">' + (du.idx + 1 < du.qs.length ? '다음 문항 →' : '결투 결과 보기 →') + '</button></div></div>';
        return h;
      }
      if (q.t === 'MC') {
        h += '<div class="qopts">' + q.o.map(function (o, i) {
          var cls = 'qopt'; if (du.answered) { if (i === q.a) cls += ' correct'; else if (i === du.picked) cls += ' wrong'; }
          return '<button type="button" class="' + cls + '" data-q="' + i + '" ' + (du.answered ? 'disabled' : '') + '><span class="okey">' + 'ABCD'[i] + '</span><span>' + fmtMathHtml(o) + '</span></button>';
        }).join('') + '</div>';
      } else {
        h += '<div class="qox">' + ['O', 'X'].map(function (v) {
          var cls = 'qopt'; if (du.answered) { if (v === q.a) cls += ' correct'; else if (v === du.picked) cls += ' wrong'; }
          return '<button type="button" class="' + cls + '" data-q="' + v + '" ' + (du.answered ? 'disabled' : '') + '><span class="okey">' + (v === 'O' ? '○' : '×') + '</span><span>' + (v === 'O' ? '맞아요' : '아니에요') + '</span></button>';
        }).join('') + '</div>';
      }
      if (du.answered) {
        var ok = du.results[du.idx];
        h += '<div class="verdict ' + (ok ? 'ok' : 'no') + '"><div class="vh">' + (ok ? '정답이에요!' : '아쉬워요 — 해설을 보고 넘어가요') + '</div>' +
          '<div class="exp">' + fmtMathHtml(q.e) + '</div>' +
          '<div class="src">' + (q.src ? '출처 · ' + esc(q.src) + (q.ut ? ' · ' + esc(q.ut) : '') : (q.ut ? '주제 · ' + esc(q.ut) : '')) + '</div></div>';
        h += '<div class="btn-row"><button type="button" class="btn primary" id="q-next">' + (du.idx + 1 < du.qs.length ? '다음 문항 →' : '결투 결과 보기 →') + '</button></div>';
      }
      h += '</div>';
      return h;
    }
    /* 결투 종료 */
    var n = du.qs.length, c = du.correct, perfect = c === n, pass = c >= n - 1;
    var effs = [];
    if (perfect) { effs.push(eff('gain', '다음 주사위 든든 ↑↑'), eff('clue', '단서 · 결투에서 얻은 통찰')); }
    else if (pass) { effs.push(eff('', '통과 — 보너스 없음')); }
    else { effs.push(eff('loss', '등불 −1'), eff('', '다른 길로 돌아가기')); }
    h += '<div class="qcard"><div class="qmeta"><span class="chip gold">' + c + ' / ' + n + ' 정답</span>' + (perfect ? '<span class="chip teal">완벽한 결투!</span>' : (pass ? '<span class="chip">아슬아슬 통과</span>' : '<span class="chip red">다른 길로</span>')) + '</div>';
    h += '<p class="narr">' + storyHtml(perfect || pass ? g.crisis.success : g.crisis.fail) + '</p>' + effHtml(effs) +
      '<div class="btn-row"><button type="button" class="btn primary" id="b3-next">계속 →</button></div></div>';
    return h;
  }
  function answerDuel(g, picked) {
    var du = S.run.duel; if (du.answered) return;
    var q = du.qs[du.idx];
    var ok = q.t === 'MC' ? (picked === q.a) : (picked === q.a);
    du.picked = picked; du.answered = true; du.results[du.idx] = ok; if (ok) du.correct++;
    S.run.b3Pages = null; S.run.b3Page = 0;
    S.dex.answered = (S.dex.answered || 0) + 1; if (ok) S.dex.correct = (S.dex.correct || 0) + 1;
    if (!ok) {
      S.wrong.push({ id: q.i, bank: q.bank, gate: g.no, q: q.q, a: q.a, t: q.t, o: q.o || null, e: q.e, src: q.src, ut: q.ut, std: q.std });
      if (S.wrong.length > 60) S.wrong = S.wrong.slice(-60);
    }
    audioPlay(ok ? 'ok' : 'no');
    save();
  }
  function nextDuel(g) {
    var du = S.run.duel;
    if (!du.answered) return;
    if (du.idx + 1 < du.qs.length) { du.idx++; du.picked = null; du.answered = false; S.run.b3Pages = null; S.run.b3Page = 0; save(); renderStory(); return; }
    du.done = true;
    var n = du.qs.length, c = du.correct, perfect = c === n, pass = c >= n - 1;
    if (perfect) { S.run.duelBonus = 2; S.run.factPass = true; addClue('g' + g.no + '_duel', '결투에서 얻은 통찰'); }
    else if (!pass) { S.run.factPass = false; addLantern(-1); }
    else { S.run.duelBonus = 0; S.run.factPass = false; }
    afterEffectCheck(); save(); renderStory();
  }

  /* ── B4 반전 ── */
  function b4Html(g) {
    if (rnOn()) return b4RenewalHtml(g);
    var h = beatTag('반전');
    h += '<div class="twist-banner">반전!</div>';
    h += '<p class="narr">' + storyHtml(g.twist) + '</p>';
    if (g.quote) h += '<div class="quote">' + storyHtml(g.quote) + '</div>';
    h += '<div class="btn-row"><button type="button" class="btn primary" id="b4-next">계속 →</button></div>';
    return h;
  }
  function b4RenewalHtml(g) {
    var h = beatTag('반전');
    h += '<div class="twist-banner">반전!</div>';
    h += bubbleHtml('b4t', g.twist, { who: '반전', cls: 't-narr' });
    if (g.quote) h += bubbleHtml('b4q', g.quote, { who: '한 마디', cls: 'quote-bub' });
    var last = bubAtLast('b4t', g.twist) && (!g.quote || bubAtLast('b4q', g.quote));
    h += '<div class="btn-row"><button type="button" class="btn primary" id="b4-next">' + (last ? '계속 →' : '다음 말풍선 ▸') + '</button></div>';
    return h;
  }

  /* ── B5 갈림 판정 ── */
  function forkBonus(g) { return (S.run.firstMod || 0) + (S.run.duelBonus || 0) + companionBonus() + (S.run.lanternBurn ? 1 : 0) - woundPenalty(); }
  function forkSafeEffect(f) {
    /* 안전 선택의 효과: 배려·교감·약속·지혜·나눔·보호·결심·신중·다정 → 신뢰 +1, 그 외(기록·추리·증거·신호) → 단서 +1 */
    return /배려|교감|약속|지혜|나눔|보호|결심|신중|다정/.test(f.mark) ? 'trust' : 'clue';
  }
  function b5Html(g) {
    var r = S.run;
    var narrow = isNarrow();
    var h = beatTag('이야기 갈림길');
    if (!r.fork) {
      var bonus = forkBonus(g);
      h += '<div class="fork-head">' + chanceHtml(g.b5Target, bonus) + '<div class="dice-tags">' + diceTagsHtml('fork') + '</div>' +
        (!r.lanternUsed ? '<button type="button" class="hud-btn burn" id="fork-burn" aria-pressed="' + (!!r.lanternBurn) + '" ' + (S.sheet.lantern <= 0 ? 'disabled' : '') + '>등불 태우기 · 성공 확률 UP' + (r.lanternBurn ? ' ✓' : '') + '</button>' : '<span class="badge lock">등불 태우기 사용함</span>') + '</div>';
      h += '<div class="choices">';
      g.fork.forEach(function (f, i) {
        var badges = '';
        if (f.dice) badges = (narrow ? '<span class="badge dice">주사위 내기 ' + pSuccess(g.b5Target, bonus) + '%</span>' : '<span class="badge dice">주사위 내기 · 성공 ' + pSuccess(g.b5Target, bonus) + '%</span>') + '<span class="badge risk">실패 상처 1칸</span><span class="badge">성공 신뢰 +1 · 단서 +1 · 등불 +1</span>';
        else badges = '<span class="badge safe">안전 · 자동</span>' + (forkSafeEffect(f) === 'trust' ? '<span class="badge">신뢰 +1</span>' : '<span class="badge">단서 +1</span>');
        h += '<button type="button" class="choice" data-fork="' + i + '"><span class="key">' + (i + 1) + '</span><span><span class="ctext">' + storyHtml(f.label) + '</span><span class="cbadges">' + badges + '</span></span></button>';
      });
      h += '</div>';
      return h;
    }
    /* 굴림 대기 or 결과 */
    var f = g.fork[r.fork.idx];
    if (r.fork.dice && !r.fork.rolled) {
      h += '<p class="narr"><strong>' + (r.fork.idx + 1) + '</strong> · ' + storyHtml(f.label) + '</p>';
      h += diceBoxHtml({ target: g.b5Target, bonus: forkBonus(g), where: 'fork', idPrefix: 'fork' });
      return h;
    }
    var effs = [];
    if (r.fork.dice) {
      if (r.fork.success) {
        effs.push(eff('trust', '신뢰 +1'), eff('clue', '단서 · ' + (R.memoLabel || '메모') + ' (' + g.place + ' 갈림길)'), eff('gain', '등불 +1'));
        if (r.fork.crit) effs.push(eff(r.fork.critTrust ? 'trust' : 'clue', r.fork.critTrust ? '주사위 6 · 별빛 한 점 — 신뢰 +1' : '주사위 6 · 별빛 한 점 — 보너스 단서'));
      }
      else { effs.push(eff('loss', r.fork.fumble ? '주사위 1 · 풍덩! 상처 1칸' : '실패 — 상처 1칸')); }
    } else {
      effs.push(r.fork.effKind === 'trust' ? eff('trust', '신뢰 +1') : eff('clue', '단서 · ' + (R.memoLabel || '메모') + ' (' + f.mark + ')'));
    }
    var fxLive = !!(r.fx && r.fx.where === 'fork');
    var fxCls = fxLive ? (' result-dice fx-' + (r.fork.success ? (r.fork.crit ? 'crit' : 'ok') : (r.fork.fumble ? 'fumble' : 'no'))) : '';
    h += '<div class="dice-box' + fxCls + '">' + (r.fork.dice ? '<div class="dice-row"><div class="die landed" aria-hidden="true">' + dieFace(r.fork.d) + '</div><div><div class="out-main ' + (r.fork.success ? 'ok' : 'no') + '">' + (r.fork.success ? (r.fork.crit ? '별빛이 번뜩! 성공!' : '성공!') : (r.fork.fumble ? '풍덩! 상처 1칸' : '아쉬워요 — 상처 1칸')) + '</div><div class="dice-sub">주사위 ' + r.fork.d + '</div>' +
      (r.fork.crit ? '<span class="badge crit">6 · 별빛 한 점</span>' : '') + (r.fork.fumble ? '<span class="badge fumble">1 · 풍덩!</span>' : '') + '</div></div>' + (fxLive ? fxHtml(r.fork.success, r.fork.crit) : '') : '') +
      '<p class="narr">' + storyHtml(r.fork.text) + '</p>' + effHtml(effs) +
      '<div class="btn-row"><button type="button" class="btn primary" id="b5-next">계속 →</button></div></div>';
    return h;
  }
  function startDieRoll(die) {
    if (!die || reduceMotion()) return null;
    die.classList.add('rolling');
    return setInterval(function () { die.innerHTML = dieFace(1 + Math.floor(Math.random() * 6)); }, 70);
  }
  function stopDieRoll(die, timer) {
    if (timer) clearInterval(timer);
    if (die) die.classList.remove('rolling');
  }
  function clearFxSoon(r) {
    setTimeout(function () { if (S.run === r && r.fx) { delete r.fx; save(); } }, 1300);
  }
  function doForkRoll(g) {
    var r = S.run;
    if (r.rolling) return;
    var btn = $('#fork-roll'); if (btn) { btn.disabled = true; btn.textContent = '주사위가 데구르르…'; }
    var bonus = forkBonus(g);
    if (r.lanternBurn && !r.lanternUsed) { addLantern(-1); r.lanternUsed = true; }
    var die = $('#fork-die');
    var dur = rollMs();
    var timer = startDieRoll(die);
    audioPlay('roll');
    r.rolling = true;
    setTimeout(function () {
      r.rolling = false;
      stopDieRoll(die, timer);
      var d = 1 + Math.floor(Math.random() * 6);
      var total = d + bonus, fumble = d === 1, crit = d === 6, success = !fumble && total >= g.b5Target;
      var f = g.fork[r.fork.idx];
      var critTrust = false;
      if (success) {
        addTrust(1); addClue('g' + g.no + '_forkDice', (R.memoLabel || '메모') + ' (' + g.place + ' 갈림길)'); addLantern(1);
        if (crit) { if (S.sheet.trust < 5) { addTrust(1); critTrust = true; } else addClue('starlight_dot_fork_' + g.no, '별빛 한 점'); }
      }
      else { var w = addWound(); r.forkWound = w; } /* 풍덩이어도 상처는 1칸만 */
      r.fork.rolled = true; r.fork.d = d; r.fork.bonus = bonus; r.fork.total = total; r.fork.success = success; r.fork.fumble = fumble; r.fork.crit = crit; r.fork.critTrust = critTrust;
      r.fork.text = success ? f.success : f.fail; r.fork.route = success ? 'high' : 'low';
      if (success) { r.firstMod = 0; r.duelBonus = 0; r.lanternBurn = false; }
      r.fx = { where: 'fork', ok: success, crit: crit, fumble: fumble };
      afterEffectCheck(); save();
      audioPlay('land');
      renderStory();
      audioPlay(success ? 'ok' : 'no');
      clearFxSoon(r);
    }, dur);
  }
  function chooseFork(g, idx) {
    var r = S.run, f = g.fork[idx];
    if (f.dice) { r.fork = { idx: idx, dice: true, rolled: false, success: false }; save(); renderStory(); return; }
    var kind = forkSafeEffect(f);
    if (kind === 'trust') addTrust(1); else addClue('g' + g.no + '_fork' + idx, (R.memoLabel || '메모') + ' (' + f.mark + ')');
    r.fork = { idx: idx, dice: false, rolled: true, success: true, effKind: kind, text: f.label, route: f.route || 'safe' };
    r.firstMod = 0; r.duelBonus = 0; r.lanternBurn = false;
    save(); audioPlay('click'); renderStory();
  }

  /* ── B6 마음 거울 (V5) ── */
  /* 관문 상황·태그와 더 가까운 V5 카드 후보를 우선한다 — 태그 일치(2점) + 상황 발문 낱말 겹침(4점) */
  function v5Score(q, g) {
    var tags = (g.mirror.hiddenTags || []).concat(g.mirror.specialTags || []);
    var tg = 0;
    (q.tg || []).forEach(function (t) { if (tags.indexOf(t) >= 0) tg += 1; });
    var text = (g.mirror.question || '') + ' ' + (g.mirror.situation || '');
    var toks = text.match(/[가-힣]{2,}/g) || []; /* 완성형 한글 음절 전체(힘~힣 포함) 토큰 */
    var hit = 0;
    toks.forEach(function (w) {
      var root = w;
      if (w.length >= 3 && '이가은는을를에의도만과와로서니면다요까'.indexOf(w.charAt(w.length - 1)) >= 0) root = w.slice(0, -1);
      if (root.length >= 2 && (q.q.indexOf(root) >= 0 || (q.o || []).join(' ').indexOf(root) >= 0)) hit += 1;
    });
    return tg * 2 + hit * 4;
  }
  function pickV5(g) {
    var V5 = getV5();
    var tags = g.mirror.hiddenTags.concat(g.mirror.specialTags);
    /* Phase 2 §5.2 — V5_BANK.gb 하드 밴드 게이트(bandOf = q.vb||q.gb||null) */
    var band = (S && S.band) || 'all';
    var v5pool = V5.q;
    if (band === '3-4' || band === '5-6') {
      var bandOfV = function (q) { return (q && (q.vb || q.gb)) || null; };
      var sameV = V5.q.filter(function (q) { return bandOfV(q) === band; });
      if (sameV.length >= 40) v5pool = sameV;
    }
    var pool = v5pool.filter(function (q) { return q.tg.some(function (t) { return tags.indexOf(t) >= 0; }); });
    if (!pool.length) pool = v5pool.slice();
    var fresh = pool.filter(function (q) { return S.asked.indexOf('v5:' + q.i) < 0; });
    if (fresh.length === 0) { fresh = pool; }
    var scored = fresh.map(function (q) { return { q: q, s: v5Score(q, g) }; }).sort(function (a, b) { return b.s - a.s; });
    var top = scored[0].s;
    var shortlist = scored.filter(function (x) { return x.s >= Math.max(1, top - 2); });
    if (shortlist.length < 4) shortlist = scored.slice(0, Math.min(14, scored.length));
    if (shortlist.length > 14) shortlist = shortlist.slice(0, 14);
    shuffle(shortlist);
    return shortlist[0].q;
  }
  function b6Html(g) {
    var r = S.run;
    if (!r.mirror) { r.mirror = { q: pickV5(g), picked: null, tag: null, bias: null }; save(); }
    var m = r.mirror, q = m.q;
    var narrow = isNarrow();
    var h = beatTag('마음 거울');
    var ctx = '<div class="mirror-ctx"><span class="mirror-ctx-k">관문의 한 줄 성찰</span><span class="mirror-ctx-q">' + esc(g.mirror.question) + '</span></div>';
    var cardHead = '<div class="mirror-card-h"><span class="mirror-card-k">✦ 마음 거울 카드</span><span class="mirror-card-note">정답은 없어요 — 방금 장면에 비춰 본 내 마음에 더 가까운 쪽을 골라 봐</span></div>';
    var short = isShortScreen();
    if (m.picked !== null) {
      var reply = g.mirror.replies[m.bias] || '';
      var biasLabel = { hidden: '숨은 마음', special: '뜨거운 마음', normal: '차분한 마음' }[m.bias];
      if (!short) h += ctx; /* 아주 짧은 화면에서는 성찰 줄을 생략해 한 화면 유지 */
      var cardHeadP = '<div class="mirror-card-h"><span class="mirror-card-k">✦ 마음 거울 카드</span></div>';
      h += '<div class="mirror-card picked">' + (short ? cardHeadP : cardHead) + '<div class="v5q">' + fmtMathHtml(q.q) + '</div>' +
        '<div class="v5opt picked v5-chosen"><span class="n">' + (m.picked + 1) + '</span><span>' + fmtMathHtml(q.o[m.picked]) + '</span></div></div>';
      h += '<div class="verdict ok"><div class="vh">고른 마음의 결 · ' + esc(m.tag) + ' — ' + esc(biasLabel) + '</div>' +
        '<div class="exp">' + storyHtml(q.e) + '</div>' +
        '<div class="quote">' + storyHtml(g.keeperLine.speaker + ': ' + reply) + '</div></div>';
      h += '<div class="btn-row"><button type="button" class="btn primary" id="b6-next">마음 거울 닫기 →</button></div>';
      return h;
    }
    /* 모바일: 상황 → 마음 거울 카드 2장으로 나눠 한 화면에 */
    var page = narrow ? (r.b6Page || 0) : 1;
    if (page === 0) {
      h += '<p class="narr">' + storyHtml(g.mirror.situation) + '</p>';
      h += '<div class="mirror-q">' + esc(g.mirror.question) + '</div>';
      h += '<div class="pager"><span class="pager-dots"><i class="on"></i><i></i></span><span class="pager-n">마음 거울 · 1 / 2</span></div>';
      h += '<div class="btn-row"><button type="button" class="btn primary" id="b6-more">계속 ▸</button></div>';
      return h;
    }
    /* 아주 짧은 화면(320×568): 보기를 앞 2개 → 남은 3개로 쪽 나눔 */
    if (short) {
      var from = page === 1 ? 0 : 2, to = page === 1 ? 2 : q.o.length;
      h += '<div class="mirror-card">' + cardHead + '<div class="v5q">' + fmtMathHtml(q.q) + '</div>' +
        '<div class="v5opts">' + q.o.slice(from, to).map(function (o, k) {
          var i = from + k;
          return '<button type="button" class="v5opt" data-v5="' + i + '"><span class="n">' + (i + 1) + '</span><span>' + fmtMathHtml(o) + '</span></button>';
        }).join('') + '</div></div>';
      if (to < q.o.length) {
        h += '<div class="pager"><span class="pager-n">마음 거울 카드 · 보기 1 / 2</span></div><div class="btn-row"><button type="button" class="btn primary" id="b6-opt-more">보기 더 보기 ▸</button></div>';
      } else {
        h += '<div class="pager"><span class="pager-n">마음 거울 카드 · 보기 2 / 2</span></div>';
      }
      return h;
    }
    if (narrow) h += ctx;
    else h += '<p class="narr">' + storyHtml(g.mirror.situation) + '</p><div class="mirror-q">' + esc(g.mirror.question) + '</div>';
    h += '<div class="mirror-card">' + cardHead + '<div class="v5q">' + fmtMathHtml(q.q) + '</div>' +
      '<div class="v5opts">' + q.o.map(function (o, i) {
        var cls = 'v5opt' + (m.picked === i ? ' picked' : '');
        return '<button type="button" class="' + cls + '" data-v5="' + i + '" ' + (m.picked !== null ? 'disabled' : '') + '><span class="n">' + (i + 1) + '</span><span>' + fmtMathHtml(o) + '</span></button>';
      }).join('') + '</div></div>';
    return h;
  }
  function chooseV5(g, idx) {
    var m = S.run.mirror; if (!m || m.picked !== null) return;
    m.picked = idx; m.tag = m.q.tg[idx];
    m.bias = g.mirror.hiddenTags.indexOf(m.tag) >= 0 ? 'hidden' : (g.mirror.specialTags.indexOf(m.tag) >= 0 ? 'special' : 'normal');
    S.asked.push('v5:' + m.q.i); S.dex.v5Seen = S.dex.v5Seen || []; if (S.dex.v5Seen.indexOf(m.q.i) < 0) S.dex.v5Seen.push(m.q.i);
    if (m.bias !== 'normal') addTrust(1);
    save(); audioPlay(m.bias === 'normal' ? 'click' : 'clue'); renderStory();
  }

  /* ── B7 엔딩 ── */
  function b7Html(g) { return endingHtml(g); }
  function computeEnding(g) {
    var r = S.run, bias = r.mirror ? r.mirror.bias : 'normal';
    var factPass = !!r.factPass, mem = !!r.memoryGate;
    var diceSuccess = !!(r.fork && r.fork.dice && r.fork.success);
    var diceFail = !!(r.fork && r.fork.dice && !r.fork.success);
    var tier;
    if (g.no === 10) {
      if (mem && factPass) tier = 'special';
      else if (S.sheet.companions.length >= 4 && S.branchSuccess >= 2 && bias === 'hidden') tier = 'hidden';
      else if (diceFail) tier = 'quirky';
      else tier = 'normal';
    } else {
      if (mem || (bias === 'special' && factPass)) tier = 'special';
      else if (bias === 'hidden' && !diceFail) tier = 'hidden';
      else if (diceFail) tier = 'quirky';
      else tier = 'normal';
    }
    return { tier: tier, bias: bias, factPass: factPass, mem: mem, diceSuccess: diceSuccess, diceFail: diceFail };
  }
  function finalizeEnding(g) {
    var r = S.run;
    if (r.ending) return;
    var c = computeEnding(g);
    var e = g.endings.filter(function (x) { return x.tier === c.tier; })[0] || g.endings[0];
    r.ending = { endingId: e.id, tier: e.tier, title: e.title, summary: e.summary, bookLine: e.bookLine, label: e.label, bias: c.bias, factPass: c.factPass, mem: c.mem, diceSuccess: c.diceSuccess, route: r.fork ? r.fork.route : '' };
    if (!r.rewardsApplied) {
      r.rewardsApplied = true;
      /* 보상 적용 */
      var newItem = addItem(g.souvenir.id);
      (e.grantFlags || []).forEach(addFlag);
      if (e.tier === 'special') addTrust(1);
      if (g.no <= 9 && (e.tier === 'special' || S.sheet.trust >= 4)) {
        if (S.sheet.companions.indexOf(g.no) < 0) S.sheet.companions.push(g.no);
      }
      if (g.gift) applyGift(g.gift);           /* 팩 데이터 g.gift (01-06: 등대 불빛 · 등불 +1) */
      if (g.rest) applyRest(g.rest);           /* 팩 데이터 g.rest (01-09: 쉼터 회복) */
      if (PROFILE && ANGAE.pushUnique) ANGAE.pushUnique(PROFILE.souvenirs, g.souvenir.id); /* 성좌 공용 기념품 누적 */
      if (g.no === 10) {
        S.themeCleared = true;
        if (G.meta.worldKey) addFlag(G.meta.worldKey);
        S.themeEnding = { tier: e.tier, title: e.title, summary: e.summary, bookLine: e.bookLine, endingId: e.id };
        S.titles = IT.titles.filter(function (t) { return titleEarned(t.key); }).map(function (t) { return t.key; });
        S.mainTitle = (GR.titleRules.filter(function (t) { return titleEarned(t.key); })[0] || GR.titleRules[GR.titleRules.length - 1]).key;
        S.dex.runs = (S.dex.runs || 0) + 1;
        syncProfileClear();
      }
      if (!S.cleared[g.no - 1]) S.cleared[g.no - 1] = true;
      if (g.no !== 10 && PROFILE && ANGAE.saveProfile) {
        var ts = PROFILE.themes[SLOT] || (PROFILE.themes[SLOT] = {});
        ts.clearedCount = clearedCount(); ts.themeNo = G.meta.themeNo; ts.label = G.meta.label; ts.chapterTitle = G.meta.chapterTitle;
        ANGAE.saveProfile();
      }
      /* Phase 2 — Y 시스템 별 보상(2겹 가드: host.stars → 본체 STARS.award). 재도전 0별 · 검수 무기록은 host가 차단
         일일 +1 · 테마 최초 클리어 +1 · 성좌 완주(constellationOnClear) +2 · 숨은 결말 최초 +1 */
      if (!r.replay) {
        var aDay = hostDayKey();
        hostAward('daily', 'angae:daily:' + aDay, { type: 'daily', slot: SLOT, gateKey: SLOT + '-' + pad2(g.no), label: '오늘의 모험' });
        if (g.no === 10) {
          hostAward('award', 'angae:theme:' + SLOT + ':clear', { type: 'milestone', slot: SLOT, gateKey: SLOT + '-10', label: '테마 최초 클리어' });
          if (G.meta.constellationOnClear) {
            var cNo = 0, cM = /constellation_0?([1-8])/.exec(String(G.meta.constellationId || ''));
            cNo = cM ? +cM[1] : Math.min(8, Math.max(1, Math.ceil(Number(SLOT) / 5)));
            hostAward('award', 'angae:constellation:' + cNo + ':clear', { type: 'milestone', slot: SLOT, label: '성좌 완주' });
          }
        }
        if (e.tier === 'hidden' && S.dex.endingsSeen.indexOf(e.id) < 0) {
          hostAward('award', 'angae:theme:' + SLOT + ':hidden', { type: 'milestone', slot: SLOT, gateKey: SLOT + '-' + pad2(g.no), label: '숨은 결말 최초' });
        }
      }
      S.results[g.no] = { tier: e.tier, endingId: e.id, title: e.title, route: r.fork ? r.fork.route : '', bias: c.bias, factPass: c.factPass, mem: c.mem, diceSuccess: c.diceSuccess };
      if (S.dex.endingsSeen.indexOf(e.id) < 0) S.dex.endingsSeen.push(e.id);
      S.history.push({ gate: g.no, tier: e.tier, title: e.title });
      S.gate = Math.min(10, g.no + 1);
      audioPlay('win');
    }
    save();
  }
  function applyGift(gt) {
    if (!gt) return;
    if (gt.lantern) addLantern(gt.lantern);
    if (gt.hp) addHp(gt.hp);
    if (gt.trust) addTrust(gt.trust);
  }
  function applyRest(rs) {
    if (!rs) return;
    if (rs.lantern) addLantern(rs.lantern);
    if (rs.hp) addHp(rs.hp);
    if (rs.clearWounds) S.sheet.wounds = [];
  }
  function giftChip(gt) {
    var parts = [];
    if (gt.lantern) parts.push('등불 +' + gt.lantern);
    if (gt.hp) parts.push('체력 +' + gt.hp);
    if (gt.trust) parts.push('신뢰 +' + gt.trust);
    return (gt.label ? gt.label + ' · ' : '') + parts.join(' · ');
  }
  function restChip(rs) {
    /* v0.2 문구 순서 유지: 쉼터 회복 · 체력 +2 · 등불 +2 · 상처 치료 */
    var parts = [];
    if (rs.hp) parts.push('체력 +' + rs.hp);
    if (rs.lantern) parts.push('등불 +' + rs.lantern);
    if (rs.clearWounds) parts.push('상처 치료');
    return (rs.label ? rs.label + ' · ' : '') + parts.join(' · ');
  }
  /* 테마 완주 → 성좌 공용 PROFILE에 대륙 열쇠 · 파생 열쇠 · 성좌 점등 · 테마 요약 기록 */
  function syncProfileClear() {
    if (!PROFILE) return;
    var m = G.meta, P = PROFILE;
    if (m.worldKey && ANGAE.pushUnique) ANGAE.pushUnique(P.worldFlags, m.worldKey);
    if (m.derivedWorldKey) { addFlag(m.derivedWorldKey); if (ANGAE.pushUnique) ANGAE.pushUnique(P.worldFlags, m.derivedWorldKey); }
    if (m.constellationOnClear && ANGAE.pushUnique) ANGAE.pushUnique(P.constellations, m.constellationOnClear);
    P.themes[SLOT] = {
      cleared: true, themeNo: m.themeNo, label: m.label, chapterTitle: m.chapterTitle,
      endedTier: S.themeEnding ? S.themeEnding.tier : null, titleKey: S.mainTitle || null, clearedCount: 10
    };
    if (ANGAE.saveProfile) ANGAE.saveProfile();
  }
  /* 칭호 자동 판정 — 팩 데이터 GR.titleRules의 check 조건을 그대로 평가 */
  function titleEarned(key) {
    var r = GR.titleRules.filter(function (t) { return t.key === key; })[0];
    if (!r) return false;
    var c = r.check || {};
    if (c.branchSuccess != null && S.branchSuccess < c.branchSuccess) return false;
    if (c.trust != null && S.sheet.trust < c.trust) return false;
    if (c.quirkyEndings != null) {
      var qn = IT.endings.filter(function (e) { return e.tier === 'quirky' && S.dex.endingsSeen.indexOf(e.id) >= 0; }).length;
      if (qn < c.quirkyEndings) return false;
    }
    if (c.clearedCount != null && clearedCount() < c.clearedCount) return false;
    if (!Object.keys(c).length) return !!S.themeCleared;
    return true;
  }
  var TIER_LABEL = { normal: '일반 결말', hidden: '숨은 결말', quirky: '엉뚱 결말', special: '특별 결말' };
  function tierLabel(t) { return TIER_LABEL[t] || t; }
  /* 대결말 제목 접두어([2장 연결] · [제1부 진 엔딩] · [제2부 개방] …) → 제목 본문과 분리해 상단 배지 칩으로 통일 표시 */
  var ENDING_PREFIX_RX = /^\s*\[([^\]]{1,24})\]\s*/;
  function endingTitleParts(title) {
    var t = String(title == null ? '' : title);
    var m = t.match(ENDING_PREFIX_RX);
    if (!m) return { chip: '', text: t };
    return { chip: m[1], text: t.slice(m[0].length) };
  }
  function endingTitleHtml(title, bracket) {
    var p = endingTitleParts(title);
    return '<span class="ending-prefix' + (bracket ? ' br' : '') + '">' + (bracket ? '✦ ' : '') + esc(p.chip) + '</span><span class="ending-title-text">' + esc(p.text) + '</span>';
  }
  function endingTitlePlain(title) { return endingTitleParts(title).text; }
  function endingHtml(g) {
    var r = S.run, e = r.ending;
    if (!e) { finalizeEnding(g); e = r.ending; }
    var h = beatTag('관문 결말 — ' + pad2(g.no) + ' ' + g.place);
    var cpx = G.meta.copy || {};
    var cliff = (IMG && IMG.slots && IMG.slots.climax) || '';
    if (g.no === 10 && S.themeEnding && cliff) {
      h += '<div class="climax-art">' + imgBox(cliff, 'climax-art', G.meta.themeNo + '-10 클라이맥스') + '</div>';
    }
    h += '<div class="ending-card ' + esc(e.tier) + '">';
    var ep = endingTitleParts(e.title);
    h += '<div class="ending-top"><span class="ending-tier tier-' + esc(e.tier) + '">' + tierLabel(e.tier) + (g.no === 10 ? ' · ' + esc(G.meta.chapterLabel) + ' 대결말' : '') + '</span>' +
      (ep.chip ? '<span class="ending-prefix">✦ ' + esc(ep.chip) + '</span>' : '') + '</div>';
    h += '<div class="ending-title">' + esc(ep.text) + '</div>';
    h += '<div class="ending-sum">' + storyHtml(e.summary) + '</div>';
    if (e.bookLine) h += '<div class="ending-book">모험 일지 · ' + storyHtml(e.bookLine) + '</div>';
    h += '<div class="ending-rewards"><span class="reward-item"><span class="ri">' + imgBox(g.souvenir.img, 'ri', g.souvenir.name.slice(0, 2)) + '</span>기념품 · ' + esc(g.souvenir.name) + '</span>';
    if (e.tier === 'special') h += '<span class="chip violet">신뢰 +1</span>';
    if (g.no <= 9 && hasCompanion(g.no)) h += '<span class="chip teal">동료 합류 · ' + esc(g.keeper.short) + '</span>';
    if (g.gift) h += '<span class="chip amber">' + esc(giftChip(g.gift)) + '</span>';
    if (g.rest) h += '<span class="chip teal">' + esc(restChip(g.rest)) + '</span>';
    h += '</div>';
    h += '<div class="map-note">별빛 항해도에 길이 그어졌다 — ' + esc(g.place) + (g.no < G.gates.length ? ' → ' + esc(gate(g.no + 1).place) : ' → ' + esc(cpx.finalPlace || '끝')) + '</div>';
    h += '</div>';

    if (g.no === 10) {
      var te = S.themeEnding || e;
      var tep = endingTitleParts(te.title);
      h += '<div class="ending-card ' + esc(te.tier) + '"><div class="ending-top"><span class="ending-tier tier-' + esc(te.tier) + '">' + esc(G.meta.chapterLabel) + ' 대결말 · ' + esc((IT.themeEndings.filter(function (x) { return x.tier === te.tier; })[0] || {}).label || '') + '</span>' +
        (tep.chip ? '<span class="ending-prefix">✦ ' + esc(tep.chip) + '</span>' : '') + '</div>';
      h += '<div class="ending-title">' + esc(tep.text) + '</div><div class="ending-sum">' + storyHtml(te.summary) + '</div></div>';
      if (S.mainTitle) {
        var mt = IT.titles.filter(function (t) { return t.key === S.mainTitle; })[0];
        h += '<div class="card soft"><div class="card-title">' + esc(cpx.titleWord || '칭호') + ' · ' + esc(mt.label) + '</div><div class="card-sub">' + esc(mt.line) + '</div></div>';
      }
      var nx = G.meta.next;
      if (nx) {
        h += '<div class="card soft"><div class="card-title">다음 모험 — ' + esc(nx.themeNo + ' ' + nx.label + ' 《' + nx.chapterTitle + '》') + '</div><div class="card-sub">' + storyHtml(nx.teaser || '') + '</div>' +
          '<div class="btn-row" style="margin-top:10px">' + (GR.mapshop ? '<button type="button" class="btn primary" id="end-mapshop">' + esc(GR.mapshop.name) + ' 열기 →</button>' : '') + '<button type="button" class="btn" id="end-record">여정 기록</button><button type="button" class="btn" id="end-map">지도</button></div></div>';
      } else {
        h += '<div class="btn-row"><button type="button" class="btn primary" id="end-record">여정 기록</button><button type="button" class="btn" id="end-map">지도</button></div>';
      }
    } else {
      var nx = g.no + 1;
      if (cliffInfo(g.no)) h += cliffTeaserHtml(g);
      h += '<div class="btn-row"><button type="button" class="btn primary" id="end-next">다음 관문 — ' + pad2(nx) + ' ' + esc(gate(nx).place) + ' →</button><button type="button" class="btn" id="end-map">지도로</button></div>';
      if (S.branches['b' + g.no] === undefined) {
        var br = GR.branches.filter(function (b) { return b.after === g.no; })[0];
        if (br) h += '<div class="dice-sub">떠나기 전에 지도에서 분기 거점 「' + esc(br.name) + '」을 살펴볼 수 있어요 (' + esc(br.needText) + ').</div>';
      }
    }
    return h;
  }
  /* RENEWAL T01 ⑤ 3·6·9관문 클리프행어 — 완료 시 전체 화면 전환 오버레이 + 다음 문지기 실루엣/어둠 필터 + 한 줄 예고 */
  function cliffInfo(no) {
    var RN = window.ANGAE_RENEWAL;
    if (!RN || !RN.on) return null;
    return RN.cliffFor ? RN.cliffFor(SLOT, no) : ((RN.cliff && SLOT === '01') ? (RN.cliff[String(no)] || null) : null);
  }
  function cliffTeaserHtml(g) {
    var ci = cliffInfo(g.no); if (!ci) return '';
    var nx = gate(g.no + 1);
    return '<div class="cliff-teaser" id="cliff-teaser">' +
      '<div class="ct-kicker">다음 관문 예고</div>' +
      '<div class="ct-row">' +
      '<span class="ct-sil">' + imgBox(ci.img || nx.keeper.img, 'ct-img', nx.keeper.short) + '</span>' +
      '<span class="ct-body"><span class="ct-place">' + pad2(g.no + 1) + ' · ' + esc(ci.place || nx.place) + '</span>' +
      '<span class="ct-title">《' + esc(ci.title || nx.title) + '》</span>' +
      '<span class="ct-who">' + esc(ci.keeper || nx.keeper.name) + '</span></span>' +
      '</div>' +
      '<p class="ct-line">' + esc(ci.line) + '</p>' +
      (ci.teaser2 ? '<div class="ct-sub">' + esc(ci.teaser2) + '</div>' : '') +
      '</div>';
  }
  function maybeCliffOverlay(el, g, ph) {
    var RN = window.ANGAE_RENEWAL;
    if (!RN || !RN.on) return;
    var r = S.run; if (!r || !r.ending || r.bad) return;
    var donePhase = (ph === 'B7' || ph === 'DONE' || r.step >= g.rhythm.length);
    if (!donePhase) return;
    var ci = cliffInfo(g.no); if (!ci) return;
    if (r.cliffShown) return;
    r.cliffShown = true; save();
    var nx = gate(g.no + 1);
    var ov = document.createElement('div');
    ov.className = 'cliff-overlay'; ov.id = 'cliff-overlay'; ov.setAttribute('role', 'dialog'); ov.setAttribute('aria-label', '다음 관문 예고');
    ov.innerHTML = '<div class="cliff-bg" aria-hidden="true"></div>' +
      '<div class="cliff-inner">' +
      '<div class="cliff-kicker">다음 관문 예고</div>' +
      '<div class="cliff-sil">' + imgBox(ci.img || nx.keeper.img, 'cliff-img', nx.keeper.short) + '</div>' +
      '<div class="cliff-place">' + pad2(g.no + 1) + ' · ' + esc(ci.place || nx.place) + '</div>' +
      '<div class="cliff-title">《' + esc(ci.title || nx.title) + '》</div>' +
      '<div class="cliff-who">' + esc(ci.keeper || nx.keeper.name) + '</div>' +
      '<p class="cliff-line">' + esc(ci.line) + '</p>' +
      (ci.teaser2 ? '<div class="cliff-sub">' + esc(ci.teaser2) + '</div>' : '') +
      '<button type="button" class="btn primary cliff-go" id="cliff-continue">계속 →</button>' +
      '</div>';
    document.body.appendChild(ov);
    audioPlay('unlock');
    var btn = $('#cliff-continue', ov);
    if (btn) btn.addEventListener('click', function () {
      audioPlay('click');
      ov.classList.add('out');
      setTimeout(function () { ov.remove(); }, reduceMotion() ? 10 : 260);
    });
  }
  function badHtml(kind) {
    var bt = (G.meta.copy && G.meta.copy.badTitles) || {};
    var title = kind === 'lantern' ? (bt.lantern || '안개에 삼켜진 등불') : (bt.hp || '지친 모험가');
    var txt = kind === 'lantern'
      ? '등불이 모두 꺼지자 하얀 안개가 사방을 덮쳤다. 앞이 보이지 않는다… 잠시 숨을 고르고 다시 불을 붙여야 한다.'
      : '체력이 바닥나 무릎이 꺾였다. 파도 소리마저 멀게 들린다… 잠시 숨을 고르고 다시 일어서야 한다.';
    return '<div class="ending-card bad-card"><span class="ending-tier tier-quirky">배드 엔딩</span><div class="ending-title">' + esc(title) + '</div><div class="ending-sum">' + esc(txt) + '</div>' +
      '<div class="effects"><span class="eff loss">등불 ' + S.sheet.lantern + '</span><span class="eff loss">체력 ' + S.sheet.hp + '</span><span class="eff loss">상처 ' + S.sheet.wounds.length + '칸</span></div>' +
      '<div class="btn-row"><button type="button" class="btn primary" id="bad-restart">숨을 고르고 다시 걷기 (등불 2 · 체력 2 · 상처 치료)</button></div></div>';
  }

  /* ── 비트 바인딩 ── */
  function bindBeat(el, g, ph) {
    var r = S.run;
    var pm = $('#page-more', el); if (pm) pm.addEventListener('click', function () {
      if (ph === 'B1') r.b1Page = (r.b1Page || 0) + 1;
      else if (ph === 'B5') r.forkPage = (r.forkPage || 0) + 1;
      else if (ph === 'B3') r.b3Page = (r.b3Page || 0) + 1;
      else r.endPage = (r.endPage || 0) + 1;
      save(); audioPlay('click'); renderStory();
    });
    var pv = $('#page-prev', el); if (pv) pv.addEventListener('click', function () {
      /* 쪽 되돌리기 — B1 선택지 쪽은 base 2(b1Page 0=현장·1=문지기·2+=선택지 쪽), 나머지는 base 0 */
      if (ph === 'B1') r.b1Page = (r.b1Page >= 3) ? r.b1Page - 1 : Math.max(0, (r.b1Page || 0) - 1);
      else if (ph === 'B5') r.forkPage = Math.max(0, (r.forkPage || 0) - 1);
      else if (ph === 'B3') r.b3Page = Math.max(0, (r.b3Page || 0) - 1);
      else r.endPage = Math.max(0, (r.endPage || 0) - 1);
      save(); audioPlay('click'); renderStory();
    });
    if (r.bad) {
      var br = $('#bad-restart', el); if (br) br.addEventListener('click', function () {
        S.sheet.lantern = 2; S.sheet.hp = 2; S.sheet.wounds = []; save(); enterGate(g.no, r.replay);
      });
      return;
    }
    if (ph === 'B7' || r.step >= g.rhythm.length) {
      var en = $('#end-next', el); if (en) en.addEventListener('click', function () { audioPlay('dice'); var nx = g.no + 1; travelFx(g.place, gate(nx).place, nx, function () { enterGate(nx); }); });
      var em = $('#end-map', el); if (em) em.addEventListener('click', function () { S.run = null; save(); show('map'); });
      var er = $('#end-record', el); if (er) er.addEventListener('click', function () { S.run = null; save(); show('record'); });
      var ems = $('#end-mapshop', el); if (ems) ems.addEventListener('click', function () { S.run = null; save(); show('mapshop'); });
      return;
    }
    if (ph === 'B1') {
      var mft = $('[data-mem-toggle]', el); if (mft) mft.addEventListener('click', function () {
        r.memOpen = !r.memOpen; save(); audioPlay('click'); renderStory();
      });
      var b1more = $('#b1-more', el); if (b1more) b1more.addEventListener('click', function () {
        if (rnOn()) {
          if (r.b1Page === 0 && !bubAtLast('b1n', g.narration)) { bubStep('b1n', g.narration, 1); audioPlay('tap'); renderStory(); return; }
          if (r.b1Page === 1 && !bubAtLast('b1k', g.keeperLine.text)) { bubStep('b1k', g.keeperLine.text, 1); audioPlay('tap'); renderStory(); return; }
          r.b1Page = Math.min(2, (r.b1Page || 0) + 1); save(); audioPlay('transition'); renderStory(); return;
        }
        r.b1Page = Math.min(2, (r.b1Page || 0) + 1); save(); audioPlay('click'); renderStory();
      });
      $$('[data-choice]', el).forEach(function (b) {
        b.addEventListener('click', function () {
          var k = b.dataset.choice;
          if (k === 'D' && S.sheet.clues.length === 0) return;
          if (k === 'M') {
            if (!memoryGateState(g).open) return;
            r.choiceKey = 'M'; r.memoryGate = true; addClue('g' + g.no + '_M', g.clues.M); addTrust(1);
            r.first = { resolved: true, key: 'M', text: g.memory.text, effs: [] };
            afterEffectCheck(); audioPlay('clue');
          } else {
            r.choiceKey = k; r.first = null;
          }
          r.step++; save(); renderStory();
        });
      });
      return;
    }
    if (ph === 'B2') {
      var autoBtn = $('#b2-auto', el); if (autoBtn) autoBtn.addEventListener('click', function () { resolveFirstAuto(g); renderStory(); });
      var nextBtn = $('#b2-next', el); if (nextBtn) nextBtn.addEventListener('click', function () {
        if (rnOn() && r.choiceKey === 'M' && !bubAtLast('b2m', g.memory.text)) { bubStep('b2m', g.memory.text, 1); audioPlay('tap'); renderStory(); return; }
        advance();
      });
      var rollBtn = $('#first-roll', el); if (rollBtn) rollBtn.addEventListener('click', function () { doFirstRoll(g); });
      var burnBtn = $('#first-burn', el); if (burnBtn) burnBtn.addEventListener('click', function () {
        if (r.lanternUsed) return;
        r.lanternBurn = !r.lanternBurn; save(); renderStory();
      });
      return;
    }
    if (ph === 'B3') {
      if (rnOn()) bindBandCtrl(el, function (v) {
        var rr = S.run; if (rr.duel && !rr.duel.done) { rr.duel = null; rr.b3Pages = null; rr.b3Page = 0; save(); }
        toast('학년 밴드 — ' + ANGAE_RENEWAL.bandLabel(v));
        renderStory();
      });
      var du = ensureDuel(g);
      if (!du.done) {
        $$('[data-q]', el).forEach(function (b) {
          b.addEventListener('click', function () {
            var v = b.dataset.q; answerDuel(g, (v === 'O' || v === 'X') ? v : +v); renderStory();
          });
        });
        var qn = $('#q-next', el); if (qn) qn.addEventListener('click', function () { nextDuel(g); });
        return;
      }
      var b3n = $('#b3-next', el); if (b3n) b3n.addEventListener('click', function () { advance(); });
      return;
    }
    if (ph === 'B4') {
      var b4n = $('#b4-next', el); if (b4n) b4n.addEventListener('click', function () {
        if (rnOn()) {
          if (!bubAtLast('b4t', g.twist)) { bubStep('b4t', g.twist, 1); audioPlay('tap'); renderStory(); return; }
          if (g.quote && !bubAtLast('b4q', g.quote)) { bubStep('b4q', g.quote, 1); audioPlay('tap'); renderStory(); return; }
        }
        advance();
      });
      return;
    }
    if (ph === 'B5') {
      var fb = $('#fork-burn', el); if (fb) fb.addEventListener('click', function () { if (r.lanternUsed) return; r.lanternBurn = !r.lanternBurn; save(); renderStory(); });
      $$('[data-fork]', el).forEach(function (b) { b.addEventListener('click', function () { chooseFork(g, +b.dataset.fork); }); });
      var fr = $('#fork-roll', el); if (fr) fr.addEventListener('click', function () { doForkRoll(g); });
      var b5n = $('#b5-next', el); if (b5n) b5n.addEventListener('click', function () { advance(); });
      return;
    }
    if (ph === 'B6') {
      var b6more = $('#b6-more', el); if (b6more) b6more.addEventListener('click', function () { r.b6Page = 1; save(); audioPlay('click'); renderStory(); });
      var b6om = $('#b6-opt-more', el); if (b6om) b6om.addEventListener('click', function () { r.b6Page = (r.b6Page || 1) + 1; save(); audioPlay('click'); renderStory(); });
      $$('[data-v5]', el).forEach(function (b) { b.addEventListener('click', function () { chooseV5(g, +b.dataset.v5); }); });
      var b6n = $('#b6-next', el); if (b6n) b6n.addEventListener('click', function () { r.step++; save(); renderStory(); });
      return;
    }
  }
  function doFirstRoll(g) {
    var r = S.run;
    if (r.rolling) return;
    var btn = $('#first-roll'); if (btn) { btn.disabled = true; btn.textContent = '주사위가 데구르르…'; }
    var die = $('#first-die');
    var dur = rollMs();
    var timer = startDieRoll(die);
    audioPlay('roll');
    r.rolling = true;
    setTimeout(function () {
      r.rolling = false;
      stopDieRoll(die, timer);
      var d = 1 + Math.floor(Math.random() * 6);
      resolveFirstDice(g, d);
      r.fx = { where: 'first', ok: !!r.first.ok, crit: !!r.first.crit, fumble: !!r.first.fumble };
      audioPlay('land');
      renderStory();
      audioPlay(r.first.ok ? 'ok' : 'no');
      clearFxSoon(r);
    }, dur);
  }

  /* HUD 모달 */
  function openCluesModal() {
    var list = S.sheet.clues.length ? S.sheet.clues.map(function (c) { return '<span class="chip gold">' + esc(c.label) + '</span>'; }).join('') : '<span class="card-sub">아직 모은 단서가 없어요.</span>';
    openModal('<div class="modal-h"><h3>단서 수첩 (' + S.sheet.clues.length + ')</h3><button class="btn small" data-close="1">닫기</button></div><div class="badge-row" style="display:flex;flex-wrap:wrap;gap:6px">' + list + '</div><p class="card-sub">기지(D) 선택은 단서 1개를 내어놓고 다음 주사위를 키워요. 희귀 단서(위험·비밀 거점)는 기억의 문을 여는 열쇠.</p>');
  }
  function openCompanionsModal() {
    var list = IT.companions.map(function (c) {
      var got = hasCompanion(c.no);
      return '<div class="dex-cell ' + (got ? 'got' : 'locked') + '"><span class="ico">' + imgBox(c.img, 'ico', c.name) + '</span><span><span class="nm">' + (got ? esc(c.name) : '???') + '</span><span class="meta" style="display:block">' + (got ? esc(c.full) + ' · ' + esc(c.line) : '신뢰 4↑ 또는 특별 결말로 합류') + '</span></span></div>';
    }).join('');
    openModal('<div class="modal-h"><h3>동료 (' + S.sheet.companions.length + ' / ' + IT.companions.length + ')</h3><button class="btn small" data-close="1">닫기</button></div><div class="dex-grid">' + list + '</div><p class="card-sub">' + esc((G.meta.copy && G.meta.copy.companionHint) || ('동료가 함께할수록 주사위 성공 가능성이 높아져요 (최대 ' + (R.start.companionBonusMax || 2) + '명).')) + '</p>');
  }

  /* 별빛 항해도 시트 모달 */
  function openSheetMap() {
    openModal('<div class="modal-h"><h3>별빛 항해도</h3><button class="btn small" data-close="1">닫기</button></div>' + mapMarkup({ big: false }) +
      '<div class="map-legend-bar"><span class="legend-dot"><i style="background:#f2c56b"></i>지나온 길</span><span class="legend-dot"><i style="background:#bfe3ff;opacity:.5"></i>남은 길</span><span class="legend-dot"><i style="background:#ff9b7a"></i>위험</span><span class="legend-dot"><i style="background:#b9a8ff"></i>비밀</span><span class="legend-dot"><i style="background:#8fe0b4"></i>완료</span></div>' +
      '<div id="sheetmap-info" class="card-sub">핀을 눌러 그 관문의 기록을 보세요.</div>', function (m) {
        bindMapPins(m, function (no) {
          var res = S.results[no];
          var info = $('#sheetmap-info', m);
          info.innerHTML = '<b>' + pad2(no) + ' ' + esc(gate(no).place) + '</b> — ' + (S.cleared[no - 1] ? ('완료 · ' + tierLabel(res ? res.tier : 'normal') + ' · ' + esc(endingTitlePlain(res ? res.title : ''))) : (no === nextGateNo() ? '도전 가능' : '아직 닫혀 있어요'));
        });
        $$('[data-mapshop]', m).forEach(function (b) { b.addEventListener('click', function () { var MS = GR.mapshop; if (!MS) return; var lk = MS.locked || {}; $('#sheetmap-info', m).innerHTML = S.themeCleared ? '<b>' + esc(MS.name) + '</b> — ' + esc(lk.openLine || '문이 열려 있어요.') : '<b>' + esc(lk.lockedName || MS.name) + '</b> — ' + esc(G.meta.themeNo + '-' + pad2(MS.openAfterGate || 10)) + '을 지나면 문이 열려요.'; }); });
      });
  }

  /* ────────────────────────────── 여정 기록 (도감) ────────────────────────────── */
  function renderRecord() {
    var el = $('#scr-record');
    var h = '';
    var cp = G.meta.copy || {};
    var mt = IT.titles.filter(function (t) { return t.key === S.mainTitle; })[0];
    var backLbl = { map: '지도로', story: '게임북으로', cover: '표지로', mapshop: '의뢰소로', lobby: '테마 목록으로' }[recordReturn] || '지도로';
    h += '<div class="rec-top"><button type="button" class="btn small" id="record-back">← ' + esc(backLbl) + '</button></div>';
    h += '<div class="card"><div class="section-h"><h3>여정 기록</h3><span class="n">관문 ' + clearedCount() + ' / 10 · 결말 ' + S.dex.endingsSeen.length + ' / ' + IT.endings.length + '</span></div>';
    h += '<div class="cover-stats" style="margin-top:6px"><span class="chip gold">칭호 · ' + esc(mt ? mt.label : '아직 없음') + '</span><span class="chip">기념품 ' + S.sheet.items.length + '/' + IT.souvenirs.length + '</span><span class="chip">동료 ' + S.sheet.companions.length + '/' + IT.companions.length + '</span><span class="chip">신뢰 ' + S.sheet.trust + '/5</span><span class="chip">통과한 상식 ' + (S.dex.correct || 0) + ' / ' + (S.dex.answered || 0) + '</span><span class="chip">' + esc(cp.voyageWord || '여정') + ' ' + (S.dex.runs || 0) + '회 완주</span></div></div>';

    h += '<div class="section-h"><h3>기념품 ' + IT.souvenirs.length + '</h3><span class="n">' + S.sheet.items.length + ' / ' + IT.souvenirs.length + '</span></div><div class="dex-grid">';
    IT.souvenirs.forEach(function (s) {
      var got = hasItem(s.id);
      h += '<div class="dex-cell ' + (got ? 'got' : 'locked') + '"><span class="ico">' + (got ? imgBox(s.img, 'ico', s.name.slice(0, 2)) : '') + '</span><span><span class="nm">' + (got ? esc(s.name) : '???') + '</span><span class="meta" style="display:block">' + pad2(s.no) + ' ' + esc(gate(s.no).place) + '</span></span></div>';
    });
    h += '</div>';

    h += '<div class="section-h"><h3>관문 결말 도감 ' + IT.endings.length + '</h3><span class="n">' + S.dex.endingsSeen.length + ' / ' + IT.endings.length + '</span></div>';
    h += '<div class="card">';
    G.gates.forEach(function (g) {
      h += '<div style="display:flex;gap:10px;align-items:flex-start;padding:8px 0;border-bottom:1px solid var(--shell-line)">';
      h += '<div style="width:40px;height:40px;flex:0 0 40px;border-radius:12px;overflow:hidden;border:1px solid var(--shell-line)">' + imgBox(g.marker, '', g.place) + '</div>';
      h += '<div style="flex:1 1 auto;min-width:0"><div style="font-weight:800;font-size:14px">' + pad2(g.no) + ' ' + esc(g.place) + '</div><div class="dex-grid" style="grid-template-columns:repeat(2,minmax(0,1fr));margin-top:6px;gap:6px">';
      g.endings.forEach(function (e) {
        var seen = S.dex.endingsSeen.indexOf(e.id) >= 0;
        h += '<div class="dex-cell ' + (seen ? 'got' : 'locked') + '" style="min-height:0;padding:8px;background:rgba(255,255,255,.04)"><span><span class="tier-tag tier-' + e.tier + '">' + tierLabel(e.tier) + '</span><span class="nm" style="display:block;font-size:13px">' + (seen ? endingTitleHtml(e.title) : '???') + '</span></span></div>';
      });
      h += '</div></div></div>';
    });
    h += '</div>';

    h += '<div class="section-h"><h3>' + esc(G.meta.chapterLabel) + ' 대결말 ' + IT.themeEndings.length + '</h3><span class="n">' + (S.themeCleared ? '열림' : esc(G.meta.themeNo + '-' + pad2(10)) + '에서 확정') + '</span></div><div class="dex-grid">';
    IT.themeEndings.forEach(function (e) {
      var seen = S.dex.endingsSeen.indexOf(e.id) >= 0;
      h += '<div class="dex-cell ' + (seen ? 'got' : 'locked') + '"><span><span class="tier-tag tier-' + e.tier + '">' + tierLabel(e.tier) + '</span><span class="nm" style="display:block">' + (seen ? endingTitleHtml(e.title) : '???') + '</span><span class="meta" style="display:block">' + (seen ? esc(e.bookLine || '') : '조건을 쌓아 열어요') + '</span></span></div>';
    });
    h += '</div>';

    h += '<div class="section-h"><h3>동료 ' + IT.companions.length + '</h3><span class="n">' + S.sheet.companions.length + ' / ' + IT.companions.length + '</span></div><div class="dex-grid">';
    IT.companions.forEach(function (c) {
      var got = hasCompanion(c.no);
      h += '<div class="dex-cell ' + (got ? 'got' : 'locked') + '"><span class="ico">' + (got ? imgBox(c.img, 'ico', c.name) : '') + '</span><span><span class="nm">' + (got ? esc(c.name) : '???') + '</span><span class="meta" style="display:block">' + (got ? esc(c.full) : pad2(c.no) + ' ' + esc(c.line)) + '</span></span></div>';
    });
    h += '</div>';

    h += '<div class="section-h"><h3>' + esc(cp.titleWord || '칭호') + ' ' + IT.titles.length + '</h3><span class="n">자동 판정</span></div><div class="dex-grid">';
    IT.titles.forEach(function (t) {
      var got = (S.mainTitle === t.key) || (S.titles || []).indexOf(t.key) >= 0;
      h += '<div class="dex-cell ' + (got ? 'got' : 'locked') + '"><span><span class="nm">' + (got ? esc(t.label) : '???') + (S.mainTitle === t.key ? ' <span class="chip gold sm">대표 칭호</span>' : '') + '</span><span class="meta" style="display:block">' + esc(t.cond || '') + '</span></span></div>';
    });
    h += '</div>';

    h += '<div class="section-h"><h3>오답 노트</h3><span class="n">' + S.wrong.length + '문항</span></div>';
    if (!S.wrong.length) h += '<div class="card-sub">틀린 문항이 없어요. 결투가 끝나면 틀린 문항의 해설이 여기에 담겨요.</div>';
    else {
      h += S.wrong.slice().reverse().map(function (w) {
        var ans = w.t === 'OX' ? (w.a === 'O' ? '○ 맞아요' : '× 아니에요') : (w.o ? ('ABCD'[w.a] + '. ' + w.o[w.a]) : w.a);
        return '<div class="wrong-item" style="margin-bottom:8px"><div class="wq">' + fmtMathHtml(w.q) + '</div><div class="wa">정답 · ' + fmtMathHtml(ans) + '</div><div class="wa">' + fmtMathHtml(w.e) + '</div><div class="wa">출처 · ' + esc(w.src || '') + (w.ut ? ' · ' + esc(w.ut) : '') + '</div></div>';
      }).join('');
    }
    el.innerHTML = h;
    var rb = $('#record-back', el); if (rb) rb.addEventListener('click', function () { audioPlay('click'); show(recordReturn); });
  }

  /* ────────────────────────────── 거점 의뢰소 (팩 데이터 GR.mapshop · null이면 없음) ────────────────────────────── */
  var msView = { mode: 'board', job: null, step: 0, choice: null, result: null, picked: false };
  function msRank() {
    var rk = (GR && GR.mapshop && GR.mapshop.ranks) || [];
    var rank = 0;
    if (rk[2] && S.mapshop.success >= (rk[2].needSuccess || 0) && clearedCount() >= (rk[2].needGates || 0)) rank = 2;
    else if (rk[1] && S.mapshop.success >= (rk[1].needSuccess || 0)) rank = 1;
    return rank;
  }
  function npcTitle(n) { return (n.role || '').replace(/\s*\(.*\)\s*$/, '') + ' ' + n.name; }
  function npcImg(n) { return n.useKeeper || n.img || ''; }
  function msEnsureToday() {
    var tk = todayKey();
    if (S.mapshop.stampsDate !== tk) { S.mapshop.stampsDate = tk; S.mapshop.stampsUsed = 0; save(); }
  }
  function msStampsLeft() { return Math.max(0, 2 - (S.mapshop.stampsUsed || 0)); }
  function msP(job, ch) {
    var rank = msRank();
    var rankB = [0, 5, 10][rank];
    var linkB = Math.min(20, 4 * clearedCount());
    var primary = Object.keys(ch.stat)[0];
    var statB = Math.min(10, Math.floor((S.mapshop.stats[primary] || 0) / 10));
    var base = Math.min(60, 25 + rankB + linkB + statB);
    var great = Math.min(75, base + (ch.moodKey === 'clever' ? 10 : ch.moodKey === 'bold' ? 15 : 0) + (job.greatBonus || 0));
    var mishap = ch.moodKey === 'clever' ? 5 : (ch.moodKey === 'bold' ? 10 : 0);
    return { great: great, mishap: mishap, base: base };
  }
  function renderMapshop() {
    var el = $('#scr-mapshop');
    var MS = GR.mapshop;
    if (!MS) {
      el.innerHTML = '<div class="card"><div class="card-title">거점 의뢰소</div><div class="card-sub">이 테마에는 거점 의뢰소가 없어요.</div>' +
        '<div class="btn-row" style="margin-top:10px"><button type="button" class="btn" id="ms-go-map">지도로</button></div></div>';
      var gm0 = $('#ms-go-map', el); if (gm0) gm0.addEventListener('click', function () { show('map'); });
      return;
    }
    if (!S.themeCleared) {
      var lk = MS.locked || {};
      el.innerHTML = '<div class="card"><div class="card-title">' + esc((MS.kicker || '거점 의뢰소') + ' · 「' + MS.name + '」') + '</div><div class="card-sub">' + esc(lk.place || '') + '</div>' +
        '<div class="mapshop-hero" style="margin-top:10px"><div class="msfg"><h2>' + esc(lk.title || MS.name) + '</h2><div class="sign">' + esc(lk.sign || '') + '</div></div></div>' +
        '<p class="narr" style="margin-top:10px">' + esc(lk.note || '시험 문제 0 · 타이머 0 · 정답/오답 0 — 해도 조각 세 장 중 한 장을 고르면 그 조각이 오늘의 길이 됩니다.') + '</p>' +
        '<div class="btn-row" style="margin-top:10px"><button type="button" class="btn" id="ms-go-map">지도로</button></div></div>';
      var gm = $('#ms-go-map', el); if (gm) gm.addEventListener('click', function () { show('map'); });
      return;
    }
    msEnsureToday();
    var MSJ = MS.jobs;
    var h = '';
    var bgOk = slotReady(MS.bg);
    h += '<div class="mapshop-hero">' + (bgOk ? '<img class="msbg" src="' + esc(slotSrc(MS.bg)) + '" alt="" onerror="this.style.display=\'none\'">' : '') + '<div class="msfg">';
    h += '<div class="cover-kicker"><span class="chip violet">' + esc(MS.kicker || '거점 의뢰소') + '</span><span class="chip">시험 0문제</span><span class="chip gold">' + esc(MS.ranks[msRank()].name) + '</span></div>';
    h += '<h2>' + esc(MS.name) + '</h2><div class="sign">“' + esc(MS.sign) + '”</div></div></div>';

    if (msView.mode === 'job') { h += msJobHtml(); el.innerHTML = h; bindMapshop(el); return; }

    /* 현황 */
    h += '<div class="card"><div class="section-h"><h3>' + esc(MS.todayTitle || '오늘의 해도') + '</h3><span class="n">오늘의 의뢰 도장 ' + (2 - msStampsLeft()) + ' / 2</span></div>';
    h += '<div class="cover-stats" style="margin:6px 0"><span class="chip">성공 ' + S.mapshop.success + '회</span><span class="chip">의뢰 ' + S.mapshop.tries + '회</span><span class="chip teal">연동 +' + Math.min(20, 4 * clearedCount()) + '%p (완료 관문 ' + clearedCount() + ')</span><span class="chip gold">대성공 확률 상한 75%</span></div>';
    h += '<div class="stats-bars">' + ['꼼꼼함', '재치', '용기', '정직', '배려'].map(function (k) {
      var v = S.mapshop.stats[k] || 0;
      return '<div class="statbar"><span>' + k + ' <b>' + v + '</b></span><span class="bar"><i style="width:' + Math.min(100, v * 3) + '%"></i></span></div>';
    }).join('') + '</div></div>';

    /* 게시판 */
    h += '<div class="section-h"><h3>의뢰 게시판</h3><span class="n">' + (msStampsLeft() > 0 ? '종이를 톡 떼어 가세요' : '오늘은 다 떼어 갔어요') + '</span></div>';
    h += '<div class="board">';
    MS.board.forEach(function (b) {
      var state = b.state, note = b.note, clickable = false;
      if (b.key === 'general') { state = msStampsLeft() > 0 ? 'open' : 'done'; clickable = state === 'open'; }
      if (b.key === 'special') { if (msRank() >= 1) { state = msStampsLeft() > 0 ? 'open' : 'done'; clickable = state === 'open'; note = '단골 승급 완료'; } }
      var pcls = { general: '', special: 'gold', gold: 'gold2', career: 'violet' }[b.key] || '';
      var cls = 'paper ' + pcls + (clickable ? '' : ' locked');
      h += '<button type="button" class="' + cls + '" data-job="' + (clickable ? b.job : '') + '" ' + (clickable ? '' : 'disabled') + '>' +
        '<span class="pp">' + esc(b.paper) + '</span><span class="pt">' + esc(b.title) + '</span><span class="pm">' + esc(b.pm || note) + '</span>' +
        '<span class="pstate">' + (clickable ? '톡 — 떼어 가기 →' : (state === 'done' ? '오늘은 마쳤어요' : (state === 'reserved' ? '준비 중' : note))) + '</span></button>';
    });
    if (msStampsLeft() <= 0) h += '<div class="btn-row" style="margin-top:8px"><button type="button" class="btn small" id="ms-nextday">다음 날 아침으로 → (오늘의 의뢰 도장 새로고침)</button></div>';
    h += '</div>';

    /* 작업대(공작소) · 행상인 · 소문 */
    h += '<div class="card"><div class="card-title">공작소 조각</div><div class="frag-row" style="margin-top:8px">' + MS.fragments.map(function (f) {
      var n = S.mapshop.frags[f.key] || 0;
      return '<span class="frag"><span class="ficon">' + imgBox(f.icon, 'ficon', '조각') + '</span>' + esc(f.name) + ' × ' + n + '</span>';
    }).join('') + '</div>';
    var need = (MS.magnet && MS.magnet.need) || {};
    var needTxt = MS.fragments.filter(function (f) { return need[f.key]; }).map(function (f) { return f.name + ' ' + need[f.key]; }).join(' · ');
    h += '<div class="card-sub" style="margin-top:6px">대성공이면 공작소 조각을 얻어요. 「' + esc(MS.magnet.name) + '」 = ' + esc(needTxt) + '.</div>';
    if (S.mapshop.magnet) h += '<div class="chip violet" style="margin-top:8px">완성 · ' + esc(MS.magnet.name) + ' — 공작소 진열대에 걸어 두었어요</div>';
    else {
      var canCraft = Object.keys(need).every(function (k) { return (S.mapshop.frags[k] || 0) >= need[k]; });
      h += '<div class="btn-row" style="margin-top:8px"><button type="button" class="btn small" id="ms-craft" ' + (canCraft ? '' : 'disabled') + '>공작소에서 융합하기</button></div>';
    }
    h += '</div>';

    var ped = MS.peddlers[dayIndex() % MS.peddlers.length];
    h += '<div class="card"><div class="card-title">오늘의 떠돌이 행상인 · ' + esc(ped.name) + '</div><div class="card-sub">해도 상점에 들른 문지기 행상인 · 제안: ' + esc(ped.offer) + '</div><div class="bubble" style="margin-top:8px">' + esc(ped.line) + '</div></div>';

    if (S.mapshop.rumors.length) {
      h += '<div class="card"><div class="card-title">소문 쪽지 (' + S.mapshop.rumors.length + ')</div>' + S.mapshop.rumors.map(function (r) { return '<div class="bubble" style="margin-top:6px">' + esc(r.line) + '</div>'; }).join('') + '</div>';
    }
    if (S.mapshop.journals.length) {
      h += '<div class="card"><div class="card-title">해프닝 일지</div><div class="cover-stats" style="margin-top:6px">' + S.mapshop.journals.map(function (j) { return '<span class="chip">' + esc(j) + '</span>'; }).join('') + '</div></div>';
    }

    /* NPC */
    var n0 = MS.npcs[0], n1 = MS.npcs[1];
    h += '<div class="card"><div class="npc-row"><span class="npc-ava">' + imgBox(npcImg(n0), 'npc-ava', n0.fb || n0.name) + '</span><div style="flex:1 1 auto;min-width:0"><div class="card-title">' + esc(npcTitle(n0)) + '</div><div class="card-sub">' + esc(n0.sub || n0.role || '') + '</div><div class="bubble" style="margin-top:6px">' + esc(msRank() >= 1 ? n0.lines[2] : n0.lines[0]) + '</div></div></div>';
    if (n1) h += '<div class="npc-row" style="margin-top:10px"><span class="npc-ava">' + imgBox(npcImg(n1), 'npc-ava', n1.fb || n1.name) + '</span><div style="flex:1 1 auto;min-width:0"><div class="card-title">' + esc(npcTitle(n1)) + '</div><div class="card-sub">' + esc(n1.sub || n1.role || '') + '</div><div class="bubble" style="margin-top:6px">' + esc(n1.lines[0]) + '</div></div></div>';
    h += '</div>';

    el.innerHTML = h;
    bindMapshop(el);
  }
  function msJobHtml() {
    var MS = GR.mapshop, job = MS.jobs[msView.job], ch = msView.choice;
    var h = '<div class="card job-panel">';
    h += '<div class="section-h"><h3>' + esc(job.title) + '</h3><span class="n">' + esc(job.tag) + ' · ' + esc(job.meta) + '</span></div>';
    if (msView.step === 0) {
      var inpc = MS.npcs[job.introNpc || 0] || MS.npcs[0];
      h += '<div class="npc-row"><span class="npc-ava">' + imgBox(npcImg(inpc), 'npc-ava', inpc.fb || inpc.name) + '</span><div class="bubble">' + esc(job.intro) + '</div></div>';
      h += '<div class="bubble">' + esc(job.situation) + '</div>';
      h += '<div class="card-sub">' + esc(job.pickHint || MS.pickHint || '해도 조각 세 장 — 어느 것을 골라도 길이 돼요. 시험 문제도 정답도 없어요.') + '</div>';
      h += '<div class="job-choices">' + job.choices.map(function (c, i) {
        var P = msP(job, c);
        return '<button type="button" class="job-choice" data-mschoice="' + i + '"><span class="pc-ico">' + esc(c.icon || ['波', '星', '帆'][i]) + '</span><span style="flex:1 1 auto;min-width:0"><span class="jl">' + esc(c.piece) + ' — ' + esc(c.mood) + '</span><span class="jd">' + esc(c.label) + '</span>' +
          '<span class="cbadges" style="display:flex;flex-wrap:wrap;gap:4px;margin-top:6px"><span class="badge dice">대성공 ' + P.great + '% · 해프닝 ' + P.mishap + '%</span>' + Object.keys(c.stat).map(function (k) { return '<span class="badge">' + k + ' +' + c.stat[k] + '</span>'; }).join('') + '</span></span></button>';
      }).join('') + '</div>';
      h += '<div class="btn-row"><button type="button" class="btn" id="ms-back-board">게시판으로</button></div>';
    } else {
      var r = msView.result;
      var res = job.results[r.outcome];
      h += '<div class="bubble">' + esc(job.choices[msView.choiceIdx].line) + '</div>';
      h += '<div class="roll-result ' + (r.outcome === 'great' ? 'great' : (r.outcome === 'ok' ? 'ok' : 'mishap')) + '">';
      h += '<div class="qmeta"><span class="chip gold">' + esc(res.label) + '</span><span class="chip">' + esc(job.choices[msView.choiceIdx].piece) + ' · ' + esc(job.choices[msView.choiceIdx].mood) + '</span>' + (r.crit ? '<span class="chip teal">수석 대성공 +2</span>' : '') + '</div>';
      h += '<p class="narr">' + esc(res.text) + '</p>';
      h += '<div class="effects">' + Object.keys(job.choices[msView.choiceIdx].stat).map(function (k) { return '<span class="eff trust">' + k + ' +' + job.choices[msView.choiceIdx].stat[k] + '</span>'; }).join('');
      if (r.fragGained) h += '<span class="eff clue">공작소 조각 · ' + esc(MS.fragments.filter(function (f) { return f.key === r.fragGained; })[0].name) + ' +1</span>';
      if (r.journal) h += '<span class="eff">해프닝 일지 · ' + esc(r.journal) + '</span>';
      if (r.rumor) h += '<span class="eff clue">소문 쪽지 · ' + esc(r.rumor.label) + '</span>';
      h += '</div>';
      if (r.rumor) h += '<div class="bubble">' + esc(r.rumor.eventText) + '</div>';
      h += '</div>';
      if (msRank() >= 1) {
        h += '<div class="bubble">' + esc(MS.npcs[0].name || '지남') + ': “' + esc(job.regularLines[0]) + '”' + (job.regularChoice ? ' <span class="card-sub">— ' + esc(job.regularChoice.q) + ' ' + esc(job.regularChoice.a) + '</span>' : '') + '</div>';
      }
      h += '<div class="btn-row"><button type="button" class="btn primary" id="ms-back-board">게시판으로 돌아가기</button><button type="button" class="btn" id="ms-go-record2">여정 기록</button></div>';
    }
    h += '</div>';
    return h;
  }
  function bindMapshop(el) {
    $$('[data-job]', el).forEach(function (b) {
      b.addEventListener('click', function () {
        var k = b.dataset.job; if (!k) return;
        if (msStampsLeft() <= 0) { toast('오늘의 의뢰 도장을 다 썼어요. 내일 새 의뢰가 붙어요.'); return; }
        b.classList.add('torn'); audioPlay('click');
        setTimeout(function () { msView = { mode: 'job', job: k, step: 0, choice: null, result: null }; renderMapshop(); }, reduceMotion() ? 10 : 260);
      });
    });
    var bb = $('#ms-back-board', el); if (bb) bb.addEventListener('click', function () { msView = { mode: 'board' }; renderMapshop(); });
    var gr = $('#ms-go-record2', el); if (gr) gr.addEventListener('click', function () { show('record'); });
    $$('[data-mschoice]', el).forEach(function (b) {
      b.addEventListener('click', function () { msChoose(+b.dataset.mschoice); });
    });
    var nd = $('#ms-nextday', el); if (nd) nd.addEventListener('click', function () { S.mapshop.stampsDate = ''; S.mapshop.stampsUsed = 0; save(); renderMapshop(); toast('다음 날 아침이 밝았어요 — 도장 2칸이 새로 찼어요'); });
    var craft = $('#ms-craft', el); if (craft) craft.addEventListener('click', function () {
      var MS = GR.mapshop, need = (MS.magnet && MS.magnet.need) || {}, keys = Object.keys(need);
      var needTxt = MS.fragments.filter(function (f) { return need[f.key]; }).map(function (f) { return f.name + ' ' + need[f.key]; }).join(' · ');
      if (keys.length && keys.every(function (k) { return (S.mapshop.frags[k] || 0) >= need[k]; })) {
        keys.forEach(function (k) { S.mapshop.frags[k] -= need[k]; });
        S.mapshop.magnet = true; save(); audioPlay('win');
        toast('공작소 완성 — ' + MS.magnet.name + '!'); renderMapshop();
      } else toast('조각이 조금 더 필요해요 (' + needTxt + ')');
    });
  }
  function msChoose(idx) {
    var MS = GR.mapshop, job = MS.jobs[msView.job], ch = job.choices[idx];
    var P = msP(job, ch);
    var rnd = Math.random() * 100;
    var outcome = rnd < P.mishap ? 'mishap' : (rnd < P.mishap + P.great ? 'great' : 'ok');
    var res = job.results[outcome];
    /* 성향 */
    Object.keys(ch.stat).forEach(function (k) { S.mapshop.stats[k] = (S.mapshop.stats[k] || 0) + ch.stat[k]; });
    S.mapshop.stampsUsed = (S.mapshop.stampsUsed || 0) + 1;
    S.mapshop.tries = (S.mapshop.tries || 0) + 1;
    if (outcome !== 'mishap') S.mapshop.success = (S.mapshop.success || 0) + 1;
    var result = { outcome: outcome, fragGained: null, journal: null, rumor: null, crit: false };
    if (outcome === 'great' && res.frag) { S.mapshop.frags[res.frag] = (S.mapshop.frags[res.frag] || 0) + 1; result.fragGained = res.frag; }
    if (res.journal) { S.mapshop.journals.push(res.journal); result.journal = res.journal; }
    /* 돌발 이벤트 */
    (job.events || []).forEach(function (ev) {
      if (result.rumor) return;
      if (Math.random() < ev.p) {
        var w = MS.whispers.filter(function (w) { return w.key === ev.rumor; })[0];
        if (w) { S.mapshop.rumors.push({ key: w.key, line: w.line }); if (S.mapshop.rumors.length > 3) S.mapshop.rumors.shift(); result.rumor = { label: ev.label, eventText: ev.text, line: w.line }; }
      }
    });
    save(); audioPlay(outcome === 'great' ? 'win' : (outcome === 'ok' ? 'ok' : 'no'));
    if (PROFILE && ANGAE.saveProfile) { PROFILE.mapshops[SLOT] = { success: S.mapshop.success, tries: S.mapshop.tries, rank: msRank() }; ANGAE.saveProfile(); }
    msView = { mode: 'job', job: msView.job, step: 1, choiceIdx: idx, result: result };
    renderMapshop();
  }

  /* ─────────────────────────────── 시작 · 테마팩 mount ─────────────────────────────── */
  function applyThemeVars(pack) {
    var root = document.documentElement, im = pack.images || {}, m = pack.meta || {};
    var cover = im.base + (((im.slots || {}).cover) || 'cover.webp') + (window.ANGAE_ASSET_V ? '?v=' + encodeURIComponent(window.ANGAE_ASSET_V) : '');
    var absCover = cover;
    try { absCover = new URL(cover, document.baseURI).href; } catch (e) { }
    root.style.setProperty('--theme-cover', "url('" + absCover + "')");
    if (m.tone) {
      if (m.tone.accent) root.style.setProperty('--theme-accent', m.tone.accent);
      if (m.tone.glow) root.style.setProperty('--theme-glow', m.tone.glow);
    }
    document.body.dataset.theme = m.themeKey || '';
  }
  /* ANGAE.mount(pack) → 엔진이 G/IT/GR/IMG를 바인딩하고 테마 표지로 들어간다 */
  function mount(pack) {
    G = pack; IT = pack.items; GR = pack.graph; IMG = pack.images; IMG_ST = pack.images; R = GR.rules;
    SLOT = String(pack.meta.slot);
    SAVE_KEY = pack.meta.saveKey || (R && R.saveKey) || ('angae_voyage_theme' + SLOT + '_v1');
    RARE_CLUES = (R && Array.isArray(R.rareClues)) ? R.rareClues.slice() : [];
    WOUND_KEYS = (IT.wounds || []).map(function (w) { return w.key; });
    PROFILE = (window.ANGAE && ANGAE.profile) ? ANGAE.profile() : null;
    S = loadState();
    msView = { mode: 'board', job: null, step: 0, choice: null, result: null, picked: false };
    applyThemeVars(pack);
    show('cover'); /* show() → syncChrome()이 문서 제목·상단 브랜드를 이 테마의 성좌·이름으로 갱신 */
  }
  window.addEventListener('angae:host-config', function () {
    try { if (curScreen === 'lobby') renderLobby(); } catch (e) { }
    try { if (window.ANGAE_RENEWAL) window.ANGAE_HOST_CONFIG = window.ANGAE_HOST_CONFIG || null; } catch (e) { }
  });
  function boot() {
    show('lobby');
  }

  /* 테스트/검증용 인터페이스 (읽기 전용 노출 최소) */
  window.ANGAE_ENGINE = {
    mount: mount,
    screen: function () { return curScreen; },
    state: function () { return S; },
    pack: function () { return G; },
    pSuccess: pSuccess,
    fmtMathHtml: fmtMathHtml,
    evalOpen: evalOpen,
    worldKeyCount: worldKeyCount,
    memoryGateState: function (no) { return memoryGateState(gate(no)); },
    branchNeedOk: function (id) { var b = GR.branches.filter(function (x) { return x.id === id; })[0]; return b ? branchNeedOk(b) : false; },
    slotSrc: slotSrc, slotReady: slotReady,
    /* 검증용: 결투가 뽑을 문항 유형만 미리 보기(건수 n) — 상태에는 S.asked 만 쌓인다 */
    duelPreview: function (n) { return pickDuelQuestions(null, n).map(function (q) { return { t: q.t, s: q.s, d: q.d, topic: q.topic }; }); },
    /* RENEWAL T01 검증용 — 학년 밴드 필터가 적용된 출제 미리보기(밴드·난이도 포함) */
    /* duelPreviewBand: ... */
    duelPreviewBand: function (n) { return pickDuelQuestions(null, n).map(function (q) { return { i: q.i, t: q.t, s: q.s, d: q.d, vb: q.vb, topic: q.topic }; }); },
    /* v4 연출 레이어(ANGAE_V4)용 최소 훅 — 화면 전환·관문 입장·저장 */
    v4: {
      show: show, enterGate: enterGate, renderStory: renderStory, toast: toast, save: save,
      gate: function (n) { return G ? gate(n) : null; },
      packMeta: function () { return G ? G.meta : null; },
      leaveMap: function () { S.run = null; save(); show('map'); },
      leaveCover: function () { show('cover'); },
      leaveLobby: function () { show('lobby'); },
      leaveRecord: function () { S.run = null; save(); show('record'); },
      leaveMapshop: function () { S.run = null; save(); show('mapshop'); }
    }
  };
  window.ANGAE_APP = window.ANGAE_ENGINE; /* v0.2 QA 스크립트 호환 */
  boot();
})();
