/* 「별빛 항해록」 고정 엔진 — 테마 레지스트리 · Lazy-Loader · 성좌 공용 PROFILE · StateAdapter 훅
   · 이 파일은 테마 01을 전혀 모른다. 테마는 window.ANGAE_THEMES[slot]에 자기 자신을 등록하고,
     엔진은 ANGAE.load(slot) → ANGAE.mount(pack)으로 G / IT / GR / IMG를 바인딩한다.
   · 저장은 두 겹이다.
       ① 테마별 진행  localStorage[pack.meta.saveKey]                 ← ANGAE.adapter.loadTheme/saveTheme
       ② 성좌 공용     localStorage['angae_profile_v1']  (PROFILE)    ← ANGAE.adapter.loadProfile/saveProfile
     (Supabase 이식 시 ANGAE.adapter의 네 함수만 갈아 끼운다. §3.2 어댑터 계약.) */
(function () {
  'use strict';

  window.ANGAE_THEMES = window.ANGAE_THEMES || {};
  var ANGAE = window.ANGAE = window.ANGAE || {};

  var PROFILE_KEY = 'angae_profile_v1';
  var memStore = {};
  function lsGet(k) { try { var v = localStorage.getItem(k); return v == null ? (k in memStore ? memStore[k] : null) : v; } catch (e) { return (k in memStore) ? memStore[k] : null; } }
  function lsSet(k, v) { memStore[k] = String(v); try { localStorage.setItem(k, String(v)); } catch (e) { } }

  /* ────────────────────────────── StateAdapter (기본: localStorage) ────────────────────────────── */
  var adapter = {
    loadProfile: function () {
      var raw = lsGet(PROFILE_KEY); if (!raw) return null;
      try { return JSON.parse(raw); } catch (e) { return null; }
    },
    saveProfile: function (p) { lsSet(PROFILE_KEY, JSON.stringify(p)); },
    loadTheme: function (slot, saveKey) {
      var raw = saveKey ? lsGet(saveKey) : null; if (!raw) return null;
      try { var s = JSON.parse(raw); return (s && s.sheet) ? s : null; } catch (e) { return null; }
    },
    saveTheme: function (slot, saveKey, state) { if (saveKey) lsSet(saveKey, JSON.stringify(state)); }
  };

  /* ────────────────────────────── 성좌 공용 PROFILE ────────────────────────────── */
  function blankProfile() {
    return { v: 1, activeSlot: null, themes: {}, worldFlags: [], souvenirs: [], constellations: [], mapshops: {} };
  }
  function normalizeProfile(p) {
    var d = blankProfile();
    if (!p || typeof p !== 'object') return d;
    d.v = 1;
    d.activeSlot = p.activeSlot != null ? String(p.activeSlot) : null;
    d.themes = (p.themes && typeof p.themes === 'object') ? p.themes : {};
    d.worldFlags = Array.isArray(p.worldFlags) ? p.worldFlags.slice() : [];
    d.souvenirs = Array.isArray(p.souvenirs) ? p.souvenirs.slice() : [];
    d.constellations = Array.isArray(p.constellations) ? p.constellations.slice() : [];
    d.mapshops = (p.mapshops && typeof p.mapshops === 'object') ? p.mapshops : {};
    return d;
  }
  var PROFILE = null;
  function profile() { if (!PROFILE) PROFILE = normalizeProfile(ANGAE.adapter.loadProfile()); return PROFILE; }
  function saveProfile() { ANGAE.adapter.saveProfile(PROFILE || blankProfile()); }
  function pushUnique(arr, v) { if (v && arr.indexOf(v) < 0) { arr.push(v); return true; } return false; }

  /* ────────────────────────────── 목차 · 레지스트리 ────────────────────────────── */
  function index() { return Array.isArray(window.THEME_INDEX) ? window.THEME_INDEX : []; }
  function constellations() { return Array.isArray(window.THEME_CONSTELLATIONS) ? window.THEME_CONSTELLATIONS : []; }
  function entry(slot) {
    slot = String(slot);
    return index().filter(function (e) { return String(e.slot) === slot; })[0] || null;
  }
  function isEnabled(slot) { var e = entry(slot); return !!(e && e.enabled !== false); }

  /* ────────────────────────────── 팩 최소 검증 (정식 스키마 검증은 tools/validate_theme_pack.py) ────────────────────────────── */
  function validate(pack) {
    var errs = [];
    if (!pack || typeof pack !== 'object') return { ok: false, errors: ['pack 없음'] };
    if (pack.schema !== 'angae.theme-pack/v1') errs.push('schema !== angae.theme-pack/v1');
    if (!pack.meta || pack.meta.schema !== 'angae.theme-pack/v1') errs.push('meta.schema');
    if (!pack.meta || !pack.meta.slot || !pack.meta.saveKey) errs.push('meta.slot/saveKey');
    if (!Array.isArray(pack.gates) || pack.gates.length !== 10) errs.push('gates.length !== 10');
    if (!pack.items || !Array.isArray(pack.items.souvenirs) || pack.items.souvenirs.length !== 10) errs.push('items.souvenirs !== 10');
    if (!pack.items || !Array.isArray(pack.items.endings) || pack.items.endings.length !== 40) errs.push('items.endings !== 40');
    if (!pack.items || !Array.isArray(pack.items.themeEndings) || pack.items.themeEndings.length !== 4) errs.push('items.themeEndings !== 4');
    if (!pack.graph || !pack.graph.rules || !Array.isArray(pack.graph.gates) || pack.graph.gates.length !== 10) errs.push('graph.gates/rules');
    if (!pack.images || !pack.images.base || !Array.isArray(pack.images.have)) errs.push('images.base/have');
    return { ok: errs.length === 0, errors: errs };
  }

  /* ────────────────────────────── 문항 은행 지연 로드 (v5bank · factbank) ────────────────────────────── */
  /* 로비는 문항 은행을 쓰지 않는다 → 첫 테마 입장 시에만 두 파일을 병렬 <script>로 주입한다(로비 첫 로드 380KB gz 절감).
     · 파일 경로 · ?v= 쿼리 · 전역 이름(window.V5_BANK · window.FACT_BANK)은 정적 태그 시절과 동일하게 유지한다.
     · Promise 캐시로 중복 요청을 막고, 실패하면 캐시를 비워 다시 시도할 수 있게 한다. */
  var BANK_VERSION = '20261231.4';
  var BANKS = [
    { key: 'V5_BANK', src: 'data/v5bank.js?v=' + BANK_VERSION },
    { key: 'FACT_BANK', src: 'data/factbank.js?v=' + BANK_VERSION }
  ];
  var BANK_ERR_MSG = '문제 은행을 불러오지 못했어요 · 다시 시도';
  var bankLoading = {};
  var bankPromise = null;
  function banksReady() { return !!(window.V5_BANK && window.FACT_BANK); }
  function bankError() {
    var err = new Error(BANK_ERR_MSG);
    err.angaeBankLoad = true;
    return err;
  }
  function loadBank(b) {
    if (window[b.key]) return Promise.resolve();
    if (bankLoading[b.key]) return bankLoading[b.key];
    bankLoading[b.key] = new Promise(function (resolve, reject) {
      var s = document.createElement('script');
      s.src = b.src; s.async = true; s.setAttribute('data-angae-bank', b.key);
      s.onload = function () {
        bankLoading[b.key] = null;
        if (window[b.key]) { resolve(); return; }
        if (s.parentNode) s.parentNode.removeChild(s);
        reject(bankError());
      };
      s.onerror = function () {
        bankLoading[b.key] = null;
        if (s.parentNode) s.parentNode.removeChild(s);
        reject(bankError());
      };
      document.head.appendChild(s);
    });
    return bankLoading[b.key];
  }
  function ensureBanks() {
    if (banksReady()) return Promise.resolve();
    if (bankPromise) return bankPromise;
    var jobs = BANKS.filter(function (b) { return !window[b.key]; }).map(loadBank);
    bankPromise = Promise.all(jobs).then(function () {
      bankPromise = null;
      if (!banksReady()) throw bankError();
      return true;
    }, function (err) {
      bankPromise = null;
      throw (err && err.angaeBankLoad) ? err : bankError();
    });
    return bankPromise;
  }
  function notifyBankError(slot, err) {
    try {
      window.dispatchEvent(new CustomEvent('angae:bank-error', { detail: { slot: String(slot), message: (err && err.message) || BANK_ERR_MSG } }));
    } catch (e) { }
  }

  /* ────────────────────────────── Lazy-Load (<script> 1회 주입 · 중복 Promise 방지) ────────────────────────────── */
  var loading = {};
  function load(slot) {
    slot = String(slot);
    if (window.ANGAE_THEMES[slot]) {
      var v0 = validate(window.ANGAE_THEMES[slot]);
      if (!v0.ok) return Promise.reject(new Error('테마팩 검증 실패 (' + slot + '): ' + v0.errors.join(', ')));
      return ensureBanks().then(function () { return window.ANGAE_THEMES[slot]; }, function (err) { notifyBankError(slot, err); throw err; });
    }
    if (loading[slot]) return loading[slot];
    var e = entry(slot);
    if (!e) return Promise.reject(new Error('알 수 없는 테마 슬롯: ' + slot));
    if (e.enabled === false) return Promise.reject(new Error('아직 준비 중인 테마예요'));
    loading[slot] = ensureBanks().then(function () {
      return new Promise(function (resolve, reject) {
        var s = document.createElement('script');
        s.src = e.file + (window.ANGAE_ASSET_V ? '?v=' + encodeURIComponent(window.ANGAE_ASSET_V) : ''); s.async = true; s.setAttribute('data-angae-theme', slot);
        s.onload = function () {
          var pack = window.ANGAE_THEMES[slot];
          if (!pack) { reject(new Error('테마팩이 등록되지 않았어요: ' + e.file)); return; }
          var v = validate(pack);
          if (!v.ok) { reject(new Error('테마팩 검증 실패 (' + slot + '): ' + v.errors.join(', '))); return; }
          if (String(pack.meta.slot) !== slot) { reject(new Error('슬롯 불일치: ' + slot + ' ≠ ' + pack.meta.slot)); return; }
          resolve(pack);
        };
        s.onerror = function () { reject(new Error('테마팩 파일을 불러오지 못했어요: ' + e.file)); };
        document.head.appendChild(s);
      });
    }).catch(function (err) {
      delete loading[slot];
      if (err && err.angaeBankLoad) notifyBankError(slot, err);
      throw err;
    });
    return loading[slot];
  }
  function isLoaded(slot) { return !!window.ANGAE_THEMES[String(slot)]; }

  /* ────────────────────────────── mount(pack) → 엔진에 G/IT/GR/IMG 바인딩 ────────────────────────────── */
  var current = null;
  function mount(pack) {
    var v = validate(pack);
    if (!v.ok) throw new Error('테마팩 검증 실패: ' + v.errors.join(', '));
    var eng = window.ANGAE_ENGINE;
    if (!eng || typeof eng.mount !== 'function') throw new Error('엔진이 준비되지 않았어요');
    current = pack;
    var p = profile(); p.activeSlot = String(pack.meta.slot); saveProfile();
    eng.mount(pack); /* G=pack · IT=pack.items · GR=pack.graph · IMG=pack.images */
    return pack;
  }
  function currentPack() { return current; }
  function enter(slot) { return load(slot).then(function (pack) { return mount(pack); }); }

  /* ────────────────────────────── 공개 API ────────────────────────────── */
  ANGAE.adapter = adapter;
  ANGAE.index = index;
  ANGAE.constellations = constellations;
  ANGAE.entry = entry;
  ANGAE.isEnabled = isEnabled;
  ANGAE.load = load;
  ANGAE.ensureBanks = ensureBanks;
  ANGAE.isLoaded = isLoaded;
  ANGAE.validate = validate;
  ANGAE.mount = mount;
  ANGAE.enter = enter;
  ANGAE.current = currentPack;
  ANGAE.profile = profile;
  ANGAE.saveProfile = saveProfile;
  ANGAE.pushUnique = pushUnique;
  ANGAE.PROFILE_KEY = PROFILE_KEY;
})();
