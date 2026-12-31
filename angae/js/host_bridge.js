/* 「별빛 항해록」 ↔ Y 시스템 호스트 브리지 (Phase 2 · ANGAE_PORTING_SPEC_V1 v1.1 §2.4 · §3.3)
   · registry.js 뒤, renewal.js/app.js 앞에서 로드한다.
   · 같은 출처 iframe 안에서 window.parent.YSYS_ANGAE_HOST 를 직접 읽는다(「우리」 Y6_OUR_HOST 패턴).
   · ANGAE.adapter 4함수(profile · themeNN)만 교체 → 저장은 학생 레코드 record().angae (전역 angae_* 키 쓰기 0)
   · 열림 계산 host.open() 은 ANGAE.enter(slot) 가드 + app.js 로비 잠금이 함께 쓴다.
   · ?v= 자산 버저닝 · ysys:angae:ready/status/config 메시지 브리지 · 검수(preview) 배지 */
(function () {
  'use strict';
  var params = new URLSearchParams(location.search);
  var V = params.get('v') || window.ANGAE_ASSET_V || '';
  if (V) window.ANGAE_ASSET_V = V;

  var host = null;
  try { host = (window.parent !== window && window.parent.YSYS_ANGAE_HOST) ? window.parent.YSYS_ANGAE_HOST : null; } catch (e) { host = null; }

  function post(msg) { try { parent.postMessage(msg, location.origin); } catch (e) { } }

  /* 상태 전송 훅 — app.js syncChrome() 끝에서 호출 */
  window.ANGAE_STATUS_EMIT = function (st) {
    st = st || {};
    post({ type: 'ysys:angae:status', title: String(st.title || ''), sub: String(st.sub || ''), theme: st.theme || null, gate: st.gate || null, clearedCount: Number(st.clearedCount) || 0 });
  };

  /* 독립 실행(개발·단독 데모)은 기본 localStorage 어댑터 유지 */
  if (!host) return;

  var html = document.documentElement;
  window.ANGAE_HOST = host;
  window.ANGAE_HOST_CONFIG = (function () { try { return host.config ? host.config() : null; } catch (e) { return null; } })();
  html.classList.add('is-embed');
  if (host.preview || host.teacherPreview) html.classList.add('is-preview');

  /* 열림 가드 — host.config().enabled · host.open() (manual/monthly_constellation/weekly_theme) */
  function checkOpen(slot) {
    var s = String(slot == null ? '' : slot); if (s.length === 1) s = '0' + s;
    var cfg = null; try { cfg = host.config ? host.config() : null; } catch (e) { cfg = null; }
    if (cfg && cfg.enabled === false) return { ok: false, msg: '별빛 항해록은 선생님이 잠시 쉬게 해 두었어요.' };
    var o = null; try { o = host.open ? host.open() : null; } catch (e) { o = null; }
    if (!o) return { ok: true };
    if (o.beforeStart) return { ok: false, msg: '모험은 ' + (o.startDate || '기준일') + '부터 시작해요.' };
    if (!o.openThemeSlots || o.openThemeSlots.indexOf(s) < 0) return { ok: false, msg: '아직 열리지 않은 테마예요.' };
    return { ok: true };
  }
  window.ANGAE_HOST_CHECK_OPEN = checkOpen;

  if (window.ANGAE) {
    /* 4함수만 교체 — app.js 에는 그 밖의 저장 경로가 없다(전수 확인: localStorage 직접 호출 0) */
    ANGAE.adapter = {
      loadProfile: function () { var p = host.storage.get('profile', null); return (p && typeof p === 'object') ? p : null; },
      saveProfile: function (p) { try { host.storage.set('profile', p); } catch (e) { } },
      loadTheme: function (slot, saveKey) { var s = host.storage.get('theme' + String(slot), null); return (s && s.sheet) ? s : null; },
      saveTheme: function (slot, saveKey, state) { try { host.storage.set('theme' + String(slot), state); } catch (e) { } }
    };
    if (typeof ANGAE.enter === 'function') {
      var _enter = ANGAE.enter;
      ANGAE.enter = function (slot) {
        var chk = checkOpen(slot);
        if (!chk.ok) return Promise.reject(new Error(chk.msg));
        return _enter(slot);
      };
    }
  }

  window.addEventListener('message', function (e) {
    var d = e.data; if (!d || typeof d !== 'object' || d.type !== 'ysys:angae:config') return;
    window.ANGAE_HOST_CONFIG = d.config || null;
    try { window.dispatchEvent(new CustomEvent('angae:host-config', { detail: d.config || null })); } catch (er) { }
    if (typeof window.ANGAE_ON_HOST_CONFIG === 'function') { try { window.ANGAE_ON_HOST_CONFIG(d.config || null); } catch (er) { } }
  });

  /* 로비 첫 렌더(동기 boot) 뒤 ready 전송 — 호스트가 로딩 오버레이를 걷고 설정을 재전송한다 */
  function sendReady() {
    post({ type: 'ysys:angae:ready', version: (window.ANGAE && ANGAE.version) || '1.0.0', themeCount: (window.THEME_INDEX || []).length });
  }
  requestAnimationFrame(function () { setTimeout(sendReady, 0); });
  window.addEventListener('load', function () { setTimeout(sendReady, 50); });
})();
