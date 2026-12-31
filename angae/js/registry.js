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

  /* ────────────────────────────── Lazy-Load (<script> 1회 주입 · 중복 Promise 방지) ────────────────────────────── */
  var loading = {};
  function load(slot) {
    slot = String(slot);
    if (window.ANGAE_THEMES[slot]) {
      var v0 = validate(window.ANGAE_THEMES[slot]);
      if (!v0.ok) return Promise.reject(new Error('테마팩 검증 실패 (' + slot + '): ' + v0.errors.join(', ')));
      return Promise.resolve(window.ANGAE_THEMES[slot]);
    }
    if (loading[slot]) return loading[slot];
    var e = entry(slot);
    if (!e) return Promise.reject(new Error('알 수 없는 테마 슬롯: ' + slot));
    if (e.enabled === false) return Promise.reject(new Error('아직 준비 중인 테마예요'));
    loading[slot] = new Promise(function (resolve, reject) {
      var s = document.createElement('script');
      s.src = e.file + (window.ANGAE_ASSET_V ? '?v=' + encodeURIComponent(window.ANGAE_ASSET_V) : ''); s.async = true; s.setAttribute('data-angae-theme', slot);
      s.onload = function () {
        var pack = window.ANGAE_THEMES[slot];
        if (!pack) { delete loading[slot]; reject(new Error('테마팩이 등록되지 않았어요: ' + e.file)); return; }
        var v = validate(pack);
        if (!v.ok) { delete loading[slot]; reject(new Error('테마팩 검증 실패 (' + slot + '): ' + v.errors.join(', '))); return; }
        if (String(pack.meta.slot) !== slot) { delete loading[slot]; reject(new Error('슬롯 불일치: ' + slot + ' ≠ ' + pack.meta.slot)); return; }
        resolve(pack);
      };
      s.onerror = function () { delete loading[slot]; reject(new Error('테마팩 파일을 불러오지 못했어요: ' + e.file)); };
      document.head.appendChild(s);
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
