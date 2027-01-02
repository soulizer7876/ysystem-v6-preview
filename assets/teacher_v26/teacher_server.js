/* =====================================================================
   Y 시스템 교사실 v2.7 · 실서버 어댑터 (teacher_server.js) v1.5.0
   ---------------------------------------------------------------------
   · 교사 Google 로그인(assets/auth/teacher-gate.js)을 통과한 뒤에만 시작한다.
   · 같은 인증 저장소(storageKey)를 쓰는 Supabase 클라이언트로 authenticated JWT 를 실어
     public.* RPC(0075~0083)와 담당 반 SELECT(RLS) 만 호출한다.
   · 0083(PR #61 머지 · 운영 미적용) 교사 운영 저장(시간표·바로가기·학사일정·학부모실 섹션)과
     교수·학습 도구 라이브 활동 RPC 를 실계정 모드에서만 부른다(계약: docs/PR61_teacher_ops_live_contract.md).
   · 모든 호출은 예외를 던지지 않고 { ok:false, code, message } 로 돌려준다(콘솔 오류 0).
   · 아직 DB 표가 없는 기능(master_audit_log·teacher_actions·class_seat_layouts·teacher_presets·
     assessments·assessment_results·question_assets)은 local 메모리 fallback 으로만 남긴다.
   · service_role 키는 절대 넣지 않는다(공개 publishable 키 + 로그인 JWT 뿐).
   · v1.4.0 (교사실 v3.0 클린 스타트): teacher_my_classes 의 실 학급 uuid 를 교사실 학급 id 로 그대로 매핑하고,
     학급 만들기(teacher_create_class)·학생 등록(teacher_add_student) RPC 를 api.createClass / api.addStudent 로 배선했다.
     두 RPC 는 운영 DB 에 아직 없어 응답이 PGRST202(404) 이면 화면이 정직 안내를 띄운다(거짓 성공 금지).
   · v1.5.0 (PR #63 · 0085 · docs/PR63_0085_ytest_wallet_audit_contract.md §11): 교사실 실연동 7종 RPC 를 그대로 배선했다.
     Y 테스트 teacher_create_assessment · teacher_publish_assessment · teacher_list_assessments · teacher_get_assessment_results
     자유 지급·회수 teacher_grant_or_clawback · teacher_reverse_action · teacher_list_teacher_actions
     실계정 모드(window.__YSYS_TEACHER_LIVE__ === true)에서만 부르고, 데모·게이트 전에는 { ok:false, code:'not_ready', localOnly:true }.
   · v1.6.0 (첫 학급 만들기 재노출 방지): syncState(idle|loading|ready|error)·syncError 를 스냅샷에 두고,
     teacher_my_classes 가 정상 응답(ok:true)했을 때만 ready(0학급 → 온보딩 허용)가 된다. 호출은 시간 제한(withTimeout)으로
     묶어 지연·무응답이 오류 상태로 확정되게 하고, ready/error/done 때 window 에 ysys-teacher-sync 이벤트를 보낸다.
     상세(반 학생 접근) 조회가 실패해도 학급 목록은 ready 로 유지하며, retrySync() 로 부팅에 막히지 않고 다시 시도할 수 있다.
   ===================================================================== */
(function () {
  'use strict';

  function cfg() { return window.YSYS_AUTH || {}; }
  var sb = null;
  var started = false;
  var bootPromise = null;

  var S = {
    signedIn: false,
    userId: '',
    email: '',
    displayName: '',
    classes: [],          /* teacher_my_classes().classes */
    classMap: {},         /* mock classId → real class uuid */
    classByUuid: {},      /* real uuid → class row */
    access: {},           /* real class uuid → teacher_class_access() 응답 */
    students: {},         /* mock classId + ':' + num → { student_id, name, student_no, class_id } */
    control: {},          /* real class uuid → get_class_control() 응답 */
    catalog: null,        /* get_unit_catalog() 응답 */
    ops: {},              /* real class uuid → teacher_get_class_ops_bundle() 응답 (0083) */
    liveActivities: {},   /* real class uuid + ':' + kind → teacher_create_live_activity() 활동 */
    qrTickets: {},        /* mock studentId → { token, ticket_id, expires_at } */
    inviteTokens: {},     /* mock studentId → { token, invite_id, guardian_label, family_key } */
    sessions: {},         /* mock studentId → [ parent_sessions rows ] */
    syncState: 'idle',    /* idle | loading | ready | error — ready 는 teacher_my_classes 가 ok:true 로 끝난 뒤에만 */
    syncError: null,
    lastError: null
  };

  /* DB 미존재 표(이번 PR 범위 밖) — 메모리 fallback 보관 */
  var local = {
    masterAuditLog: [],
    teacherActions: [],
    classSeatLayouts: {},
    teacherPresets: {},
    assessments: [],
    assessmentResults: [],
    questionAssets: []
  };

  function initClient() {
    if (sb) return sb;
    if (!window.supabase || typeof window.supabase.createClient !== 'function') return null;
    var C = cfg();
    if (!C.url || !C.publishableKey) return null;
    try {
      sb = window.supabase.createClient(C.url, C.publishableKey, {
        auth: {
          storageKey: C.storageKey || 'ysys.teacher.auth',
          storage: window.localStorage,
          persistSession: true,
          autoRefreshToken: true,
          detectSessionInUrl: false,
          flowType: 'pkce'
        }
      });
    } catch (e) { sb = null; }
    return sb;
  }

  function normError(err, fallbackCode) {
    var code = fallbackCode || 'error';
    var msg = '';
    if (err) {
      code = err.code || err.status || fallbackCode || 'error';
      msg = err.message || err.msg || err.details || '';
    }
    return { ok: false, code: String(code), message: String(msg || '') };
  }

  function rpc(fn, args) {
    var c = initClient();
    if (!c) return Promise.resolve({ ok: false, code: 'not_ready', message: '서버 연결을 준비하지 못했어요.' });
    try {
      return Promise.resolve(c.rpc(fn, args || {})).then(function (r) {
        if (r && r.error) return normError(r.error);
        var data = r ? r.data : null;
        if (typeof data === 'string') { try { data = JSON.parse(data); } catch (e) { data = null; } }
        if (data && typeof data === 'object') return data;
        return { ok: false, code: 'invalid_response', message: '' };
      }, function (err) { return normError(err, 'network_error'); });
    } catch (e) { return Promise.resolve(normError(e, 'network_error')); }
  }

  /* 담당 반 SELECT(RLS) — 열을 지정해 읽는다 */
  function selectRows(table, cols, eqs, orderCol, ascending, limit) {
    var c = initClient();
    if (!c) return Promise.resolve({ ok: false, code: 'not_ready', data: [] });
    try {
      var q = c.from(table).select(cols);
      (eqs || []).forEach(function (e) { q = q.eq(e[0], e[1]); });
      if (orderCol) q = q.order(orderCol, { ascending: !!ascending });
      if (limit) q = q.limit(limit);
      return Promise.resolve(q).then(function (r) {
        if (r && r.error) { var n = normError(r.error); n.data = []; return n; }
        return { ok: true, data: (r && r.data) || [] };
      }, function (err) { var n = normError(err, 'network_error'); n.data = []; return n; });
    } catch (e) { var n = normError(e, 'network_error'); n.data = []; return Promise.resolve(n); }
  }

  /* ---------------- 학급·학생 매핑 (mock ↔ 실 DB) ---------------- */
  function classKey(grade, label) {
    var g = String(grade == null ? '' : grade);
    var l = String(label == null ? '' : label).trim();
    var m = l.match(/(\d+)\s*-\s*(\d+)/);
    if (m) return String(m[1]) + '-' + String(m[2]);
    m = l.match(/(\d+)\s*학년\s*(\d+)\s*반/);
    if (m) return String(m[1]) + '-' + String(m[2]);
    if (/^\d+$/.test(l)) return g + '-' + l;
    return '';
  }
  function mockClassKey(cls) {
    if (!cls) return '';
    return classKey(cls.grade, cls.name);
  }
  function rebuildClassMap() {
    var map = {}, byUuid = {};
    var mockClasses = (window.TOSS_MOCK && window.TOSS_MOCK.classes) || [];
    S.classes.forEach(function (rc) {
      byUuid[rc.class_id] = rc;
      var rkey = classKey(rc.grade, rc.label);
      mockClasses.forEach(function (mc) {
        if (mc.type === 'pilot') return;
        if (mockClassKey(mc) && mockClassKey(mc) === rkey) map[mc.id] = rc.class_id;
      });
    });
    /* v3.0 클린 스타트 — 예시 학급이 없을 때는 실 학급 uuid 를 교사실 학급 id 로 그대로 쓴다 */
    var used = {};
    Object.keys(map).forEach(function (k) { used[map[k]] = 1; });
    S.classes.forEach(function (rc) {
      if (!used[rc.class_id]) { map[rc.class_id] = rc.class_id; used[rc.class_id] = 1; }
    });
    S.classMap = map;
    S.classByUuid = byUuid;
  }
  function classUuid(mockClassId) { return S.classMap[mockClassId] || null; }
  function classByUuid(uuid) { return S.classByUuid[uuid] || null; }

  function rebuildStudentMap() {
    var map = {};
    Object.keys(S.access).forEach(function (cuuid) {
      var acc = S.access[cuuid];
      if (!acc || acc.ok === false || !Array.isArray(acc.students)) return;
      var mockId = null;
      Object.keys(S.classMap).forEach(function (mk) { if (S.classMap[mk] === cuuid) mockId = mk; });
      if (!mockId) return;
      acc.students.forEach(function (st) {
        if (!st || !st.student_id) return;
        /* 보수적 매핑 — 이름과 번호가 모두 같은 학생만 (가상 이름 표본이 실 학생에게 잘못 전달되지 않게) */
        var key = mockId + ':' + st.student_no + ':' + st.name;
        map[key] = { student_id: st.student_id, name: st.name, student_no: st.student_no, class_id: cuuid, pin_set: !!st.pin_set, devices: st.devices || [], tickets: st.tickets || null };
      });
    });
    S.students = map;
  }
  function studentUuid(mockStudent) {
    if (!mockStudent) return null;
    var hit = S.students[mockStudent.classId + ':' + mockStudent.num + ':' + mockStudent.name];
    return hit ? hit.student_id : null;
  }
  function studentRow(mockStudent) {
    if (!mockStudent) return null;
    return S.students[mockStudent.classId + ':' + mockStudent.num + ':' + mockStudent.name] || null;
  }
  function tokensOfStudent(mockClassId, studentUuidValue) {
    var out = [];
    Object.keys(S.qrTickets).forEach(function (k) {
      var t = S.qrTickets[k];
      if (t && t.ticket_id && t.student_id === studentUuidValue) out.push(t);
    });
    return out;
  }

  /* ---------------- 동기화(로그인 직후 1회 + 수동 새로고침) ---------------- */
  /* 동기화 호출 상한 — 무응답으로 화면이 영원히 대기하지 않게 한다(기본 12초). 검증에서 짧게 바꿀 수 있다. */
  function syncTimeoutMs() {
    var v = Number(window.__YSYS_SYNC_TIMEOUT_MS__);
    return (isFinite(v) && v > 0) ? v : 12000;
  }
  function withTimeout(promise, ms, label) {
    return new Promise(function (resolve) {
      var done = false;
      var timer = setTimeout(function () {
        if (done) return; done = true;
        resolve({ ok: false, code: 'timeout', message: String(label || 'timeout') });
      }, ms);
      Promise.resolve(promise).then(function (v) {
        if (done) return; done = true; clearTimeout(timer); resolve(v);
      }, function (e) {
        if (done) return; done = true; clearTimeout(timer); resolve(normError(e, 'network_error'));
      });
    });
  }
  function notifySync(stage) {
    try {
      if (typeof window.CustomEvent === 'function' && typeof window.dispatchEvent === 'function') {
        window.dispatchEvent(new window.CustomEvent('ysys-teacher-sync', { detail: { stage: stage, state: S.syncState, error: S.syncError } }));
      }
    } catch (e) { /* 알림 실패는 동기화를 막지 않는다 */ }
  }
  var syncSeq = 0;

  /* 실제 동기화 — bootPromise 를 기다리지 않는다.
     start() 의 부팅 체인(bootPromise) 안에서 불려도 순환 대기(데드락)가 없도록 부팅과 분리한다.
     · teacher_my_classes 가 ok:true 로 끝나고 0학급일 때만 ready + classes 0(온보딩 허용).
     · 호출 오류·시간 초과는 error 로 확정한다 — 빈 목록으로 오판해 온보딩을 띄우지 않는다.
     · 학급 목록이 도착하면 반 학생 접근을 마친 뒤 ready 로 알리고, 운영 묶음·제어·카탈로그는 뒤이어 채운다. */
  function syncAllInternal() {
    var seq = ++syncSeq;
    S.syncState = 'loading';
    S.syncError = null;
    var primary = withTimeout(rpc('teacher_my_classes', {}), syncTimeoutMs(), 'teacher_my_classes');
    return primary.then(function (res) {
      if (seq !== syncSeq) return res;
      if (!res || res.ok === false || !Array.isArray(res.classes)) {
        var bad = (res && res.ok === false) ? res : { ok: false, code: 'invalid_response', message: '' };
        S.syncState = 'error';
        S.syncError = String(bad.code || 'error');
        S.lastError = S.syncError;
        notifySync('error');
        return bad;
      }
      S.classes = res.classes;
      rebuildClassMap();
      var uuids = Object.keys(S.classMap).map(function (k) { return S.classMap[k]; });
      /* 매핑된 반만 상세 동기화(호출 최소화) — 실패해도 학급 목록 자체는 유효하다 */
      var tasks = uuids.map(function (uuid) {
        return withTimeout(rpc('teacher_class_access', { p_class_id: uuid }), syncTimeoutMs(), 'teacher_class_access').then(function (ar) {
          if (seq === syncSeq) S.access[uuid] = ar;
          return ar;
        });
      });
      return Promise.all(tasks).then(function () {
        if (seq !== syncSeq) return res;
        rebuildStudentMap();
        S.syncState = 'ready';
        S.syncError = null;
        S.lastError = null;
        notifySync('ready');
        if (!uuids.length) return res;
        var u0 = uuids[0];
        /* 0083 교사 운영 묶음(시간표·링크·학사일정·학부모실 섹션) — 실계정 모드에서만, 실패해도 동기화는 계속 */
        var opsTasks = liveModeOn() ? uuids.map(function (uuid) {
          return withTimeout(rpc('teacher_get_class_ops_bundle', { p_class_id: uuid }), syncTimeoutMs(), 'teacher_get_class_ops_bundle').then(function (br) {
            if (seq === syncSeq && br && br.ok !== false) S.ops[uuid] = br;
          }, function () {});
        }) : [];
        return Promise.all([
          withTimeout(rpc('get_class_control', { p_class_id: u0 }), syncTimeoutMs(), 'get_class_control').then(function (cr) { if (seq === syncSeq) S.control[u0] = cr; }),
          withTimeout(rpc('get_unit_catalog', { p_grade: null, p_semester: null, p_subject: null }), syncTimeoutMs(), 'get_unit_catalog').then(function (ur) { if (seq === syncSeq && ur && ur.ok !== false) S.catalog = ur; })
        ].concat(opsTasks)).then(function () { if (seq === syncSeq) notifySync('done'); return res; });
      });
    }).then(function (res) {
      if (res && res.ok !== false && seq === syncSeq) S.lastError = null;
      return res;
    }, function (e) {
      if (seq !== syncSeq) return { ok: false, code: 'sync_failed', message: '' };
      S.syncState = 'error';
      S.syncError = 'sync_failed';
      S.lastError = 'sync_failed';
      notifySync('error');
      return { ok: false, code: 'sync_failed', message: String((e && e.message) || '') };
    });
  }

  /* 외부 호출(수동 새로고침) — 부팅(start)이 끝난 뒤에 동기화한다. 부팅 중에 불려도 부팅 완료를 기다렸다가 한 번만 실행. */
  var syncInFlight = null;
  function syncAll() {
    if (syncInFlight) return syncInFlight;
    var base = bootPromise || Promise.resolve(null);
    var p = base.then(function () {
      if (!S.signedIn) return { ok: false, code: 'not_signed_in', message: '' };
      return syncAllInternal();
    });
    syncInFlight = p;
    p.then(function () { if (syncInFlight === p) syncInFlight = null; }, function () { if (syncInFlight === p) syncInFlight = null; });
    return p;
  }

  /* 학급 상세를 다시 읽어 최신 상태 반영 */
  function refreshClass(mockClassId) {
    var uuid = classUuid(mockClassId);
    if (!uuid) return Promise.resolve({ ok: false, code: 'class_unmapped' });
    return rpc('teacher_class_access', { p_class_id: uuid }).then(function (ar) {
      S.access[uuid] = ar;
      rebuildStudentMap();
      return rpc('get_class_control', { p_class_id: uuid }).then(function (cr) { S.control[uuid] = cr; return cr; });
    });
  }

  function beginBoot() {
    var c = initClient();
    if (!c) {
      S.signedIn = false;
      S.lastError = 'module_error';
      S.syncState = 'error';
      S.syncError = 'module_error';
      notifySync('error');
      return Promise.resolve(null);
    }
    S.syncState = 'loading';
    S.syncError = null;
    bootPromise = Promise.resolve(c.auth.getSession()).then(function (r) {
      var ses = r && r.data && r.data.session;
      if (!ses || !ses.access_token) {
        S.signedIn = false;
        S.lastError = 'not_signed_in';
        S.syncState = 'error';
        S.syncError = 'not_signed_in';
        notifySync('error');
        return null;
      }
      S.signedIn = true;
      var u = ses.user || {};
      S.userId = u.id || '';
      S.email = u.email || '';
      return Promise.resolve(c.from('profiles').select('role,display_name,email').eq('id', S.userId).maybeSingle()).then(function (pr) {
        var prof = pr && pr.data;
        if (prof) { S.displayName = prof.display_name || ''; if (prof.email) S.email = prof.email; }
        var mock = window.TOSS_MOCK;
        if (mock && mock.teacher) {
          if (S.displayName) mock.teacher.name = S.displayName;
          else if (S.email) mock.teacher.name = S.email.split('@')[0];
          mock.teacher.role = (prof && prof.role === 'admin') ? '관리자' : '교사';
        }
        return syncAllInternal();
      }, function () { return syncAllInternal(); });
    }, function () {
      S.signedIn = false;
      S.lastError = 'not_signed_in';
      S.syncState = 'error';
      S.syncError = 'not_signed_in';
      notifySync('error');
      return null;
    });
    return bootPromise;
  }

  function start() {
    if (started) return bootPromise || Promise.resolve(null);
    started = true;
    return beginBoot();
  }

  /* 다시 시도 — 부팅(getSession)이 막혀 있어도 세션 확인부터 새로 시작한다. */
  function retrySync() {
    if (!S.signedIn) return beginBoot();
    return syncAllInternal();
  }

  /* ---------------- 0075·0076 제어 ---------------- */
  function getClassControl(uuid) { return rpc('get_class_control', { p_class_id: uuid }); }
  function unitCatalog(grade, semester, subject) {
    return rpc('get_unit_catalog', { p_grade: grade == null ? null : grade, p_semester: semester == null ? null : semester, p_subject: subject || null });
  }
  function previewControlCommand(classIds, command) { return rpc('preview_control_command', { p_class_ids: classIds || [], p_command: command || {} }); }
  function applyControlCommand(classIds, command, idempotencyKey, instruction, source, expectedRevision) {
    return rpc('apply_control_command', {
      p_class_ids: classIds || [], p_command: command || {}, p_idempotency_key: idempotencyKey || null,
      p_instruction: instruction || null, p_source: source || 'console', p_expected_revision: expectedRevision == null ? null : expectedRevision
    });
  }
  function revertControlCommand(commandId, classId, idempotencyKey) {
    return rpc('revert_control_command', { p_command_id: commandId, p_class_id: classId || null, p_idempotency_key: idempotencyKey || null });
  }

  /* ---------------- 0077 QR·PIN·기기 ---------------- */
  function classAccess(uuid) { return rpc('teacher_class_access', { p_class_id: uuid }); }
  function qrIssue(uuid, studentIds, channel, purpose, ttlSeconds) {
    return rpc('teacher_qr_issue', { p_class_id: uuid, p_student_ids: studentIds || [], p_channel: channel || 'print', p_purpose: purpose || 'bind', p_ttl_seconds: ttlSeconds == null ? null : ttlSeconds });
  }
  function qrRevoke(ticketIds, classId) { return rpc('teacher_qr_revoke', { p_ticket_ids: ticketIds || null, p_class_id: classId || null }); }
  function deviceRevoke(deviceIds, studentId, reason) { return rpc('teacher_device_revoke', { p_device_ids: deviceIds || null, p_student_id: studentId || null, p_reason: reason || null }); }
  function resetStudentPin(studentId) { return rpc('teacher_reset_student_pin', { p_student_id: studentId }); }

  /* ---------------- 0078 피드백·공지·과제·주간 안내 ---------------- */
  function feedbackUpsert(p) { return rpc('teacher_feedback_upsert', p || {}); }
  function feedbackVisibility(feedbackId, isParentVisible) { return rpc('teacher_feedback_visibility', { p_feedback_id: feedbackId, p_is_parent_visible: !!isParentVisible }); }
  function feedbackWithdraw(feedbackId, reason) { return rpc('teacher_feedback_withdraw', { p_feedback_id: feedbackId, p_reason: reason || null }); }
  function noticeUpsert(p) { return rpc('teacher_notice_upsert', p || {}); }
  function noticeHide(noticeId, hidden, reason) { return rpc('teacher_notice_hide', { p_notice_id: noticeId, p_hidden: hidden !== false, p_reason: reason || null }); }
  function taskUpsert(p) { return rpc('teacher_task_upsert', p || {}); }
  function weeklyGuideUpsert(p) { return rpc('teacher_weekly_guide_upsert', p || {}); }

  /* ---------------- 0080 학부모 초대·기기 ---------------- */
  function parentInviteIssue(p) { return rpc('teacher_parent_invite_issue', p || {}); }
  function parentInviteRevoke(inviteIds, studentId) { return rpc('teacher_parent_invite_revoke', { p_invite_ids: inviteIds || null, p_student_id: studentId || null }); }
  function parentDeviceList(classId, studentId) { return rpc('teacher_parent_device_list', { p_class_id: classId || null, p_student_id: studentId || null }); }
  function parentDeviceRevoke(sessionId, reason) { return rpc('teacher_parent_device_revoke', { p_session_id: sessionId, p_reason: reason || null }); }

  /* ---------------- 담당 반 SELECT (RLS · 교사 전용 열) ---------------- */
  function listFeedback(classId, studentId) {
    var eqs = [['class_id', classId]];
    if (studentId) eqs.push(['student_id', studentId]);
    return selectRows('teacher_feedback', 'id, class_id, student_id, body, is_parent_visible, is_pinned, withdrawn_at, edited_at, student_read_at, created_at, updated_at', eqs, 'created_at', false, 100);
  }
  function listNotices(classId) {
    return selectRows('class_notices', 'id, class_id, title, body, category, is_important, published_at, expires_at, hidden_at, created_at, updated_at', [['class_id', classId]], 'published_at', false, 100);
  }
  function listNoticeAcks(classId) {
    return selectRows('notice_acks', 'notice_id, class_id, student_id, guardian_label, acked_at', [['class_id', classId]], 'acked_at', false, 200);
  }
  function listTasks(classId) {
    return selectRows('daily_tasks', 'id, class_id, title, detail, kind, subject, unit_id, task_date, due_date, is_parent_visible, is_active', [['class_id', classId]], 'task_date', false, 100);
  }
  function listWeeklyGuides(classId) {
    /* source_drive_url·source_file_name 은 교사 전용 열(RLS 담당 반) — 학부모·학생 응답에는 내려가지 않는다 */
    return selectRows('weekly_learning_guides', 'id, class_id, week_start, title, table_data, note, source_drive_url, source_file_name, is_active, created_at, updated_at', [['class_id', classId]], 'week_start', false, 30);
  }
  function listControlRevisions(classId) {
    return selectRows('class_control_revisions', 'id, class_id, revision, source, instruction, actor, created_at, reverted_at', [['class_id', classId]], 'revision', false, 30);
  }

  /* ---------------- 앱(teacher app.js)에서 쓰는 연결 지점 ---------------- */
  var URLS = {
    /* P0-3: 학생 QR 입장 URL 에 pupil=1 — QR 로 들어온 학생에게 교사 설정(우리 마을 교사 설정 칩 등)이 보이지 않게 한다 */
    student: function (token) { try { return new URL('index.html?p=' + encodeURIComponent(token || '') + '&pupil=1', location.href).href; } catch (e) { return 'index.html?p=' + encodeURIComponent(token || '') + '&pupil=1'; } },
    parent: function (token) { try { return new URL('parent.html?invite=' + encodeURIComponent(token || ''), location.href).href; } catch (e) { return 'parent.html?invite=' + encodeURIComponent(token || ''); } },
    arcade: function (gameId, grade, subject) { try { return new URL('games/' + gameId + '/?grade=' + encodeURIComponent(grade) + '&subject=' + encodeURIComponent(subject), location.href).href; } catch (e) { return 'games/' + gameId + '/?grade=' + grade + '&subject=' + subject; } }
  };

  /* 학생 QR 발급 — 교사 로그인·매핑 시 teacher_qr_issue 로 실토큰 발급 후 저장 */
  function issueStudentQr(mockClassId, mockStudent, channel, mode) {
    var cuuid = classUuid(mockClassId);
    var suuid = studentUuid(mockStudent);
    if (!cuuid || !suuid) return Promise.resolve({ ok: false, code: 'unmapped' });
    var revokeIds = tokensOfStudent(mockClassId, suuid).map(function (t) { return t.ticket_id; });
    var pre = revokeIds.length ? qrRevoke(revokeIds, null) : Promise.resolve({ ok: true });
    return pre.then(function () {
      return qrIssue(cuuid, [suuid], channel || 'print', 'bind', null).then(function (res) {
        if (!res || res.ok === false) return res;
        var tk = Array.isArray(res.tickets) ? res.tickets[0] : null;
        if (tk && tk.token) {
          S.qrTickets[mockClassId + ':' + mockStudent.num + ':' + mockStudent.name] = { token: tk.token, ticket_id: tk.ticket_id, student_id: suuid, expires_at: tk.expires_at || null };
        }
        return res;
      });
    });
  }
  function qrTokenOf(mockStudent) {
    if (!mockStudent) return null;
    var hit = S.qrTickets[mockStudent.classId + ':' + mockStudent.num + ':' + mockStudent.name];
    if (hit && hit.token) return hit.token;
    /* 같은 반·이름의 학생 티켓이 단 하나면 재사용(화면 다시 그릴 때 토큰 유지) */
    var suuid = studentUuid(mockStudent);
    if (!suuid) return null;
    var list = Object.keys(S.qrTickets).map(function (k) { return S.qrTickets[k]; }).filter(function (t) { return t && t.student_id === suuid; });
    return list.length ? list[list.length - 1].token : null;
  }

  function issueParentInvite(mockClassId, mockStudent, label, opts) {
    var cuuid = classUuid(mockClassId);
    var suuid = studentUuid(mockStudent);
    if (!cuuid || !suuid) return Promise.resolve({ ok: false, code: 'unmapped' });
    opts = opts || {};
    return parentInviteIssue({
      p_class_id: cuuid, p_student_ids: [suuid], p_guardian_label: label || '보호자',
      p_family_key: opts.family_key || null, p_expires_in_days: opts.expires_in_days || 30,
      p_revoke_previous: opts.revoke_previous !== false
    }).then(function (res) {
      if (!res || res.ok === false) return res;
      var iv = Array.isArray(res.invites) ? res.invites[0] : null;
      if (iv && iv.token) {
        S.inviteTokens[mockClassId + ':' + mockStudent.num + ':' + mockStudent.name] = { token: iv.token, invite_id: iv.invite_id, guardian_label: iv.guardian_label || label || '보호자', family_key: iv.family_key || null };
      }
      return res;
    });
  }
  function inviteTokenOf(mockStudent) {
    if (!mockStudent) return null;
    var hit = S.inviteTokens[mockStudent.classId + ':' + mockStudent.num + ':' + mockStudent.name];
    return hit ? hit.token : null;
  }
  function refreshParentSessions(mockClassId, mockStudent) {
    var cuuid = classUuid(mockClassId);
    var suuid = studentUuid(mockStudent);
    if (!cuuid || !suuid) return Promise.resolve({ ok: false, code: 'unmapped' });
    return parentDeviceList(cuuid, suuid).then(function (res) {
      if (res && res.ok !== false) {
        S.sessions[mockClassId + ':' + mockStudent.num + ':' + mockStudent.name] = Array.isArray(res.sessions) ? res.sessions : [];
      }
      return res;
    });
  }
  function revokeParentSession(mockClassId, mockStudent) {
    var key = mockClassId + ':' + mockStudent.num + ':' + mockStudent.name;
    return refreshParentSessions(mockClassId, mockStudent).then(function (res) {
      if (!res || res.ok === false) return res;
      var list = (S.sessions[key] || []).filter(function (x) { return x && x.is_active !== false && !x.revoked_at; });
      if (!list.length) return { ok: false, code: 'no_active_session' };
      var s = list[0];
      return parentDeviceRevoke(s.session_id, 'teacher_revoke').then(function (rv) {
        if (rv && rv.ok !== false) S.sessions[key] = (S.sessions[key] || []).filter(function (x) { return x.session_id !== s.session_id; });
        return rv;
      });
    });
  }

  /* 피드백 보내기 — 매핑된 학생이면 teacher_feedback_upsert, 아니면 로컬만 */
  function sendFeedback(mockClassId, mockStudent, opts) {
    var cuuid = classUuid(mockClassId);
    var suuid = studentUuid(mockStudent);
    if (!cuuid || !suuid) return Promise.resolve({ ok: false, code: 'unmapped' });
    opts = opts || {};
    var args = {
      p_class_id: cuuid, p_student_id: suuid, p_body: String(opts.body || '').slice(0, 500),
      p_is_parent_visible: opts.vis === 'parent', p_is_pinned: false
    };
    if (opts.feedbackId) args.p_feedback_id = opts.feedbackId;
    return feedbackUpsert(args);
  }

  /* 공지 올리기 — 매핑된 학급이면 teacher_notice_upsert, 아니면 로컬만 */
  var NOTICE_CATEGORY = { parent: 'parent', both: 'shared', student: 'shared', general: 'general' };
  function saveNotice(mockClassId, notice) {
    var cuuid = classUuid(mockClassId);
    if (!cuuid) return Promise.resolve({ ok: false, code: 'unmapped' });
    notice = notice || {};
    var cat = notice.important ? 'important' : (NOTICE_CATEGORY[notice.audience] || 'general');
    var args = { p_class_id: cuuid, p_title: String(notice.title || '').slice(0, 80), p_body: String(notice.body || '').slice(0, 2000), p_category: cat, p_is_important: !!notice.important };
    if (notice.serverId) args.p_notice_id = notice.serverId;
    return noticeUpsert(args).then(function (res) {
      if (res && res.ok !== false && res.notice && res.notice.notice_id) notice.serverId = res.notice.notice_id;
      return res;
    });
  }
  function hideNotice(mockClassId, notice) {
    var cuuid = classUuid(mockClassId);
    if (!cuuid || !notice || !notice.serverId) return Promise.resolve({ ok: false, code: 'unmapped' });
    return noticeHide(notice.serverId, true);
  }
  function saveWeeklyGuide(mockClassId, weeklyRows, weekStart, note) {
    var cuuid = classUuid(mockClassId);
    if (!cuuid) return Promise.resolve({ ok: false, code: 'unmapped' });
    var rows = (weeklyRows || []).map(function (r) {
      if (Array.isArray(r)) return r.map(function (c) { return c == null ? null : String(c).slice(0, 300); });
      return [r.day == null ? '' : String(r.day), r.date == null ? '' : String(r.date), r.subj == null ? '' : String(r.subj), r.cont == null ? '' : String(r.cont)];
    }).slice(0, 40);
    var table = { columns: ['요일', '날짜', '과목', '학습 내용'], rows: rows };
    return weeklyGuideUpsert({ p_class_id: cuuid, p_week_start: weekStart, p_table_data: table, p_title: '이번 주 학습 안내', p_note: note || null, p_is_active: true });
  }
  function saveTask(mockClassId, task) {
    var cuuid = classUuid(mockClassId);
    if (!cuuid) return Promise.resolve({ ok: false, code: 'unmapped' });
    return taskUpsert(task || { p_class_id: cuuid });
  }
  function resetPin(mockClassId, mockStudent) {
    var suuid = studentUuid(mockStudent);
    if (!suuid) return Promise.resolve({ ok: false, code: 'unmapped' });
    return resetStudentPin(suuid);
  }

  /* v3.0 클린 스타트 — 운영 DB 에 아직 없는(필요한) RPC 두 개를 그대로 배선해 둔다.
     응답의 class/student 모양은 다른 teacher_* RPC 와 같은 규약(snake_case)이다. */
  function createClass(label, grade, semester, lectureYear) {
    var args = { p_label: String(label || '').slice(0, 40), p_grade: grade == null ? null : Number(grade), p_semester: semester == null ? null : Number(semester) };
    if (lectureYear != null) args.p_lecture_year = Number(lectureYear);
    return rpc('teacher_create_class', args);
  }
  function addStudent(classIdValue, name, studentNo) {
    if (!classIdValue) return Promise.resolve({ ok: false, code: 'class_required' });
    return rpc('teacher_add_student', { p_class_id: classIdValue, p_name: String(name || '').slice(0, 40), p_student_no: Number(studentNo) || null });
  }

  /* =====================================================================
     교사 운영 실서버 저장 어댑터 — 0083 (PR #61 · docs/PR61_teacher_ops_live_contract.md)
     ---------------------------------------------------------------------
     · 실계정 모드(window.__YSYS_TEACHER_LIVE__ === true, 교사 인증 게이트 통과 뒤)에서만 RPC 를 부른다.
       데모·게이트 전에는 로컬 안전 모드(localStorage 임시 저장 + { ok:false, code:'not_ready', localOnly:true }).
     · 슬롯: 시간표 · 학교 바로가기 · 학사일정(추가/수정·삭제) · 학부모실 노출 섹션 · 교사 운영 묶음 조회.
     · RPC 오류는 { ok:false, code, message } 를 그대로 돌려준다 — 화면은 성공 토스트를 띄우지 않는다.
     · 함수 이름·인자명은 0083 계약 그대로:
         teacher_save_class_timetable(p_class_id, p_cells)
         teacher_save_class_links(p_class_id, p_links)
         teacher_upsert_calendar_event(p_class_id, p_event_date, p_title, p_event_id?, p_end_date?, p_category?, p_note?, p_visible_parent?, p_teacher_memo?)
         teacher_delete_calendar_event(p_event_id)
         teacher_save_parent_sections(p_class_id, p_sections)
         teacher_get_class_ops_bundle(p_class_id)
     ===================================================================== */
  function liveModeOn() { return window.__YSYS_TEACHER_LIVE__ === true; }
  var LOCAL_CONTRACT_KEY = 'ysys.teacher.localContract.v1';
  var CONTRACT_RPC = { timetable: null, classLinks: null, calendar: null, parentSections: null };
  var CONTRACT_MSG = '이 기기에만 임시 저장됨(서버 연동 준비 중)';
  function localContractAll() {
    try { var o = JSON.parse(window.localStorage.getItem(LOCAL_CONTRACT_KEY) || '{}'); return (o && typeof o === 'object') ? o : {}; } catch (e) { return {}; }
  }
  function localContractWrite(kind, mockClassId, value) {
    var all = localContractAll(), key = String(mockClassId || '_') + ':' + String(kind);
    all[key] = { kind: kind, classId: mockClassId || null, value: value, savedAt: new Date().toISOString() };
    try { window.localStorage.setItem(LOCAL_CONTRACT_KEY, JSON.stringify(all)); } catch (e) {}
  }
  function localContractOf(mockClassId, kind) {
    var all = localContractAll(), rec = all[String(mockClassId || '_') + ':' + String(kind)];
    return (rec && typeof rec === 'object' && rec.value !== undefined) ? { ok: true, localOnly: true, value: rec.value, savedAt: rec.savedAt || null } : { ok: false, code: 'empty', value: null };
  }
  function contractGuard(kind) {
    if (liveModeOn()) return null;
    return { ok: false, code: 'not_ready', localOnly: true, kind: kind || null, message: CONTRACT_MSG };
  }
  function contractDone(res, kind) {
    if (!res || res.ok === false) {
      var out = res && typeof res === 'object' ? res : { ok: false, code: 'invalid_response', message: '' };
      if (out.localOnly === undefined) out.localOnly = false;
      out.kind = kind || null;
      return out;
    }
    res.localOnly = false;
    res.kind = kind || null;
    return res;
  }
  function timetableCellsPayload(timetable) {
    var cells = (timetable && timetable.cells) || [];
    var out = [];
    for (var d = 0; d < cells.length && d < 5; d++) {
      var row = cells[d] || [];
      for (var p = 0; p < row.length && p < 8; p++) {
        var v = String(row[p] == null ? '' : row[p]).trim();
        if (v) out.push({ weekday: d + 1, period: p + 1, subject: v.slice(0, 20) });
      }
    }
    return out.slice(0, 40);
  }
  CONTRACT_RPC.timetable = function (mockClassId, timetable) {
    var guard = contractGuard('timetable'); if (guard) return Promise.resolve(guard);
    var cuuid = classUuid(mockClassId);
    if (!cuuid) return Promise.resolve({ ok: false, code: 'unmapped', localOnly: true, kind: 'timetable', message: CONTRACT_MSG });
    return rpc('teacher_save_class_timetable', { p_class_id: cuuid, p_cells: timetableCellsPayload(timetable) }).then(function (res) { return contractDone(res, 'timetable'); });
  };
  CONTRACT_RPC.classLinks = function (mockClassId, links) {
    var guard = contractGuard('classLinks'); if (guard) return Promise.resolve(guard);
    var cuuid = classUuid(mockClassId);
    if (!cuuid) return Promise.resolve({ ok: false, code: 'unmapped', localOnly: true, kind: 'classLinks', message: CONTRACT_MSG });
    var arr = (links || []).slice(0, 30).map(function (l, i) {
      var cat = l.category;
      if (l.id === 'band') cat = 'class';
      if (['class', 'school', 'work', 'other'].indexOf(cat) < 0) cat = 'school';
      return {
        title: String(l.name || l.title || '').slice(0, 60),
        url: String(l.href || l.url || ''),
        category: cat,
        sort_order: i,
        visible_parent: true
      };
    });
    return rpc('teacher_save_class_links', { p_class_id: cuuid, p_links: arr }).then(function (res) { return contractDone(res, 'classLinks'); });
  };
  CONTRACT_RPC.calendar = function (mockClassId, item) {
    var guard = contractGuard('calendar'); if (guard) return Promise.resolve(guard);
    var cuuid = classUuid(mockClassId);
    if (!cuuid) return Promise.resolve({ ok: false, code: 'unmapped', localOnly: true, kind: 'calendar', message: CONTRACT_MSG });
    item = item || {};
    var eventId = item.serverId || item.eventId || null;
    var args = {
      p_class_id: cuuid,
      p_event_date: item.date || null,
      p_title: String(item.title || '').slice(0, 80),
      p_category: item.category || 'school',
      p_note: item.note == null ? null : String(item.note).slice(0, 300),
      p_visible_parent: eventId ? null : true
    };
    if (eventId) args.p_event_id = eventId;
    if (item.endDate) args.p_end_date = item.endDate;
    return rpc('teacher_upsert_calendar_event', args).then(function (res) {
      res = contractDone(res, 'calendar');
      if (res && res.ok !== false && res.event && res.event.event_id) item.serverId = res.event.event_id;
      return res;
    });
  };
  function deleteCalendarEvent(eventId) {
    var guard = contractGuard('calendar'); if (guard) return Promise.resolve(guard);
    if (!eventId) return Promise.resolve({ ok: false, code: 'event_required', localOnly: false });
    return rpc('teacher_delete_calendar_event', { p_event_id: eventId }).then(function (res) { return contractDone(res, 'calendar'); });
  }
  CONTRACT_RPC.parentSections = function (mockClassId, sections) {
    var guard = contractGuard('parentSections'); if (guard) return Promise.resolve(guard);
    var cuuid = classUuid(mockClassId);
    if (!cuuid) return Promise.resolve({ ok: false, code: 'unmapped', localOnly: true, kind: 'parentSections', message: CONTRACT_MSG });
    var payload = {};
    Object.keys(sections || {}).forEach(function (k) { if (typeof sections[k] === 'boolean') payload[k] = sections[k]; });
    return rpc('teacher_save_parent_sections', { p_class_id: cuuid, p_sections: payload }).then(function (res) { return contractDone(res, 'parentSections'); });
  };
  function getClassOpsBundle(mockClassId) {
    var guard = contractGuard('bundle'); if (guard) return Promise.resolve(guard);
    var cuuid = classUuid(mockClassId);
    if (!cuuid) return Promise.resolve({ ok: false, code: 'unmapped', localOnly: true });
    return rpc('teacher_get_class_ops_bundle', { p_class_id: cuuid }).then(function (res) {
      res = contractDone(res, 'bundle');
      if (res && res.ok !== false) S.ops[cuuid] = res;
      return res;
    });
  }
  function classOpsOf(mockClassId) {
    var cuuid = classUuid(mockClassId);
    return cuuid ? (S.ops[cuuid] || null) : null;
  }
  function saveLocalContract(kind, mockClassId, value) {
    localContractWrite(kind, mockClassId, value);
    var fn = CONTRACT_RPC[kind];
    if (typeof fn !== 'function') return Promise.resolve({ ok: false, code: 'not_ready', localOnly: true, kind: kind, message: CONTRACT_MSG });
    try { return Promise.resolve(fn(mockClassId, value)); } catch (e) { return Promise.resolve(normError(e)); }
  }
  function saveTimetable(mockClassId, timetable) { return saveLocalContract('timetable', mockClassId, timetable); }
  function saveClassLinks(mockClassId, links) { return saveLocalContract('classLinks', mockClassId, links); }
  function addCalendarItem(mockClassId, item) { return saveLocalContract('calendar', mockClassId, item); }
  function saveParentSections(mockClassId, sections) { return saveLocalContract('parentSections', mockClassId, sections); }

  /* =====================================================================
     교수·학습 도구 라이브 활동 어댑터 — 0083 (PR #61 · live_activities · live_responses)
     ---------------------------------------------------------------------
     · kind: board · qna · wordcloud · poll (계약 8종 중 이 화면이 쓰는 4종)
     · 실계정 모드에서만 아래 0083 교사 RPC 를 부른다:
         teacher_create_live_activity(p_class_id, p_kind, p_title, p_config?, p_is_anonymous_view?, p_require_approval?)
         teacher_update_live_activity_status(p_activity_id, p_status)
         teacher_list_live_activities(p_class_id, p_status?, p_limit?, p_include_responses?)
         teacher_moderate_live_response(p_response_id, p_is_hidden?, p_is_approved?)
     · 교실 도구 3종 + 설문·투표 화면은 지금도 '이 기기 체험·즉시 모드'로 완결된다
       (학생 화면의 실시간 합류·응답은 학생 쪽 배선이 필요해 이번 범위 밖 — 보드 카드 하나마다 활동을 새로 만들지 않는다).
       그래서 live.publish · live.respond 는 여전히 not_ready(localOnly) 만 돌려주고 성공을 가장하지 않는다.
       실시간 활동을 열어야 할 때는 live.api.* 를 부른다(교사 인증·실계정 모드에서만 RPC).
     ===================================================================== */
  var LIVE_KINDS = { board: 'board', qna: 'qna', cloud: 'wordcloud', poll: 'poll' };
  var LIVE_RPC = { createActivity: null, updateActivityStatus: null, listActivities: null, moderateResponse: null };
  var LIVE_MSG = '이 기기 체험·즉시 모드 · 실시간 연동 준비 중';
  function liveKindOf(tool) { return LIVE_KINDS[tool] || null; }
  function liveReady() { return liveModeOn() && typeof LIVE_RPC.createActivity === 'function' && typeof LIVE_RPC.listActivities === 'function'; }
  function liveGuard(kind) {
    if (liveModeOn()) return null;
    return { ok: false, code: 'not_ready', localOnly: true, kind: kind || null, message: LIVE_MSG };
  }
  function liveCreateActivity(mockClassId, kind, title, config, opts) {
    var guard = liveGuard(kind); if (guard) return Promise.resolve(guard);
    var cuuid = classUuid(mockClassId);
    if (!cuuid) return Promise.resolve({ ok: false, code: 'unmapped', localOnly: true, kind: kind || null, message: LIVE_MSG });
    if (Object.keys(LIVE_KINDS).map(function (k) { return LIVE_KINDS[k]; }).indexOf(kind) < 0) return Promise.resolve({ ok: false, code: 'invalid_kind' });
    opts = opts || {};
    var args = {
      p_class_id: cuuid,
      p_kind: kind,
      p_title: String(title || '').slice(0, 80),
      p_config: config && typeof config === 'object' ? config : {},
      p_is_anonymous_view: opts.isAnonymousView !== false,
      p_require_approval: opts.requireApproval === true
    };
    return rpc('teacher_create_live_activity', args).then(function (res) {
      if (res && res.ok !== false && res.activity && res.activity.activity_id) S.liveActivities[cuuid + ':' + kind] = res.activity;
      return res;
    });
  }
  function liveUpdateActivityStatus(activityId, status) {
    var guard = liveGuard(null); if (guard) return Promise.resolve(guard);
    if (!activityId) return Promise.resolve({ ok: false, code: 'activity_required' });
    return rpc('teacher_update_live_activity_status', { p_activity_id: activityId, p_status: status });
  }
  function liveListActivities(mockClassId, opts) {
    var guard = liveGuard(null); if (guard) return Promise.resolve(guard);
    var cuuid = classUuid(mockClassId);
    if (!cuuid) return Promise.resolve({ ok: false, code: 'unmapped', localOnly: true });
    opts = opts || {};
    var args = { p_class_id: cuuid };
    if (opts.status !== undefined) args.p_status = opts.status;
    if (opts.limit !== undefined) args.p_limit = opts.limit;
    if (opts.includeResponses !== undefined) args.p_include_responses = opts.includeResponses;
    return rpc('teacher_list_live_activities', args);
  }
  function liveModerateResponse(responseId, opts) {
    var guard = liveGuard(null); if (guard) return Promise.resolve(guard);
    if (!responseId) return Promise.resolve({ ok: false, code: 'response_required' });
    opts = opts || {};
    var args = { p_response_id: responseId };
    if (opts.isHidden !== undefined) args.p_is_hidden = opts.isHidden;
    if (opts.isApproved !== undefined) args.p_is_approved = opts.isApproved;
    return rpc('teacher_moderate_live_response', args);
  }
  LIVE_RPC.createActivity = liveCreateActivity;
  LIVE_RPC.updateActivityStatus = liveUpdateActivityStatus;
  LIVE_RPC.listActivities = liveListActivities;
  LIVE_RPC.moderateResponse = liveModerateResponse;
  function livePublish(tool, mockClassId, activity) {
    var kind = liveKindOf(tool);
    if (!kind) return Promise.resolve({ ok: false, code: 'unknown_kind', message: '' });
    /* 화면의 '이 기기 체험·즉시 모드' — 성공을 가장하지 않는다(실시간 활동 개설은 live.api.createActivity). */
    return Promise.resolve({ ok: false, code: 'not_ready', localOnly: true, kind: kind, message: LIVE_MSG });
  }
  function liveRespond(tool, mockClassId, activityId, response) {
    var kind = liveKindOf(tool);
    if (!kind) return Promise.resolve({ ok: false, code: 'unknown_kind', message: '' });
    return Promise.resolve({ ok: false, code: 'not_ready', localOnly: true, kind: kind, message: LIVE_MSG });
  }

  /* =====================================================================
     Y 테스트 · 자유 지급/회수 · 감사로그 실서버 어댑터 — 0085 (PR #63)
     ---------------------------------------------------------------------
     · 계약서(docs/PR63_0085_ytest_wallet_audit_contract.md) §11 CONTRACT_RPC 매핑표 그대로.
     · 인자 이름은 SQL 파라미터 이름(p_…)과 1:1, 응답은 서버 jsonb 를 가공하지 않고 돌려준다.
     · 실계정 모드(__YSYS_TEACHER_LIVE__ === true)에서만 RPC 를 부른다 — 데모에서는 not_ready(localOnly).
     · 오류는 서버가 { ok:false, code, message } 로 돌려주거나 rpc() 가 { ok:false, code, message } 로 정규화한다.
     ===================================================================== */
  function resolveClassUuid(classIdOrUuid) {
    if (!classIdOrUuid) return null;
    if (S.classByUuid && S.classByUuid[classIdOrUuid]) return classIdOrUuid;
    return classUuid(classIdOrUuid);
  }
  var YTEST_MSG = '교사 로그인 후 실서버에서 처리할 수 있어요.';
  function ytestGuard(kind) {
    if (liveModeOn()) return null;
    return { ok: false, code: 'not_ready', localOnly: true, kind: kind || null, message: YTEST_MSG };
  }
  function createAssessment(classId, p) {
    var guard = ytestGuard('createAssessment'); if (guard) return Promise.resolve(guard);
    var cuuid = resolveClassUuid(classId);
    if (!cuuid) return Promise.resolve({ ok: false, code: 'unmapped', localOnly: false, message: '학급을 서버 학급과 맞추지 못했어요.' });
    p = p || {};
    return rpc('teacher_create_assessment', {
      p_class_id: cuuid,
      p_title: p.title == null ? '' : String(p.title),
      p_subject: p.subject == null ? '' : String(p.subject),
      p_questions: Array.isArray(p.questions) ? p.questions : [],
      p_grade: p.grade == null ? null : Number(p.grade),
      p_semester: p.semester == null ? null : Number(p.semester),
      p_publisher_key: p.publisherKey || 'common',
      p_kind: p.kind || 'unit',
      p_unit_id: p.unitId == null ? null : p.unitId,
      p_time_limit_sec: Number(p.timeLimitSec) || 1200,
      p_reward_xp: Number(p.rewardXp) || 0,
      p_reward_coin: Number(p.rewardCoin) || 0,
      p_publish: !!p.publish
    });
  }
  function publishAssessment(assessmentId, action) {
    var guard = ytestGuard('publishAssessment'); if (guard) return Promise.resolve(guard);
    if (!assessmentId) return Promise.resolve({ ok: false, code: 'assessment_required', message: '평가 id 가 필요해요.' });
    return rpc('teacher_publish_assessment', { p_assessment_id: assessmentId, p_action: action || 'open' });
  }
  function listAssessments(classId, status) {
    var guard = ytestGuard('listAssessments'); if (guard) return Promise.resolve(guard);
    var cuuid = resolveClassUuid(classId);
    if (!cuuid) return Promise.resolve({ ok: false, code: 'unmapped', localOnly: false, message: '학급을 서버 학급과 맞추지 못했어요.' });
    var args = { p_class_id: cuuid };
    if (status) args.p_status = status;
    return rpc('teacher_list_assessments', args);
  }
  function getAssessmentResults(assessmentId) {
    var guard = ytestGuard('getAssessmentResults'); if (guard) return Promise.resolve(guard);
    if (!assessmentId) return Promise.resolve({ ok: false, code: 'assessment_required', message: '평가 id 가 필요해요.' });
    return rpc('teacher_get_assessment_results', { p_assessment_id: assessmentId });
  }
  function grantOrClawback(classId, p) {
    var guard = ytestGuard('grantOrClawback'); if (guard) return Promise.resolve(guard);
    var cuuid = resolveClassUuid(classId);
    if (!cuuid) return Promise.resolve({ ok: false, code: 'unmapped', localOnly: false, message: '학급을 서버 학급과 맞추지 못했어요.' });
    p = p || {};
    return rpc('teacher_grant_or_clawback', {
      p_class_id: cuuid,
      p_student_ids: Array.isArray(p.studentIds) ? p.studentIds : [],
      p_action: p.action == null ? '' : String(p.action),
      p_asset_kind: p.assetKind == null ? '' : String(p.assetKind),
      p_delta: Number(p.delta) || 0,
      p_asset_id: p.assetId == null ? null : p.assetId,
      p_reason: p.reason == null ? null : p.reason,
      p_clamp_zero: p.clampZero !== false,
      p_idempotency_key: p.idempotencyKey == null ? null : p.idempotencyKey
    });
  }
  function reverseAction(actionId, reason) {
    var guard = ytestGuard('reverseAction'); if (guard) return Promise.resolve(guard);
    if (!actionId) return Promise.resolve({ ok: false, code: 'action_required', message: '기록 id 가 필요해요.' });
    return rpc('teacher_reverse_action', { p_action_id: actionId, p_reason: reason == null ? null : reason });
  }
  function listTeacherActions(classId, limit) {
    var guard = ytestGuard('listTeacherActions'); if (guard) return Promise.resolve(guard);
    var cuuid = resolveClassUuid(classId);
    if (!cuuid) return Promise.resolve({ ok: false, code: 'unmapped', localOnly: false, actions: [] });
    return rpc('teacher_list_teacher_actions', { p_class_id: cuuid, p_limit: limit == null ? 50 : limit });
  }

  window.YsysTeacherServer = {
    version: '1.6.0',
    start: start,
    syncAll: syncAll,
    retrySync: retrySync,
    refreshClass: refreshClass,
    snapshot: function () { return S; },
    isSignedIn: function () { return !!S.signedIn; },
    classUuid: classUuid,
    classByUuid: classByUuid,
    studentUuid: studentUuid,
    studentRow: studentRow,
    urls: URLS,
    qrTokenOf: qrTokenOf,
    inviteTokenOf: inviteTokenOf,
    issueStudentQr: issueStudentQr,
    issueParentInvite: issueParentInvite,
    refreshParentSessions: refreshParentSessions,
    revokeParentSession: revokeParentSession,
    sendFeedback: sendFeedback,
    saveNotice: saveNotice,
    hideNotice: hideNotice,
    saveWeeklyGuide: saveWeeklyGuide,
    saveTask: saveTask,
    resetPin: resetPin,
    saveTimetable: saveTimetable,
    saveClassLinks: saveClassLinks,
    addCalendarItem: addCalendarItem,
    deleteCalendarEvent: deleteCalendarEvent,
    saveParentSections: saveParentSections,
    getClassOpsBundle: getClassOpsBundle,
    classOpsOf: classOpsOf,
    localContractOf: localContractOf,
    live: {
      kinds: LIVE_KINDS, kindOf: liveKindOf, ready: liveReady, publish: livePublish, respond: liveRespond,
      message: LIVE_MSG, slots: LIVE_RPC,
      api: {
        createActivity: liveCreateActivity,
        updateActivityStatus: liveUpdateActivityStatus,
        listActivities: liveListActivities,
        moderateResponse: liveModerateResponse
      }
    },
    rpc: rpc,
    selectRows: selectRows,
    api: {
      teacherMyClasses: function () { return rpc('teacher_my_classes', {}); },
      /* v3.0 클린 스타트 — 학급 만들기·학생 등록. 운영 DB에 아직 없는 RPC 라 없으면 { ok:false, code:'PGRST202' } 가 온다 */
      createClass: createClass,
      addStudent: addStudent,
      getClassControl: getClassControl,
      unitCatalog: unitCatalog,
      previewControlCommand: previewControlCommand,
      applyControlCommand: applyControlCommand,
      revertControlCommand: revertControlCommand,
      classAccess: classAccess,
      qrIssue: qrIssue,
      qrRevoke: qrRevoke,
      deviceRevoke: deviceRevoke,
      resetStudentPin: resetStudentPin,
      feedbackUpsert: feedbackUpsert,
      feedbackVisibility: feedbackVisibility,
      feedbackWithdraw: feedbackWithdraw,
      noticeUpsert: noticeUpsert,
      noticeHide: noticeHide,
      taskUpsert: taskUpsert,
      weeklyGuideUpsert: weeklyGuideUpsert,
      parentInviteIssue: parentInviteIssue,
      parentInviteRevoke: parentInviteRevoke,
      parentDeviceList: parentDeviceList,
      parentDeviceRevoke: parentDeviceRevoke,
      /* 0083 — 교사 운영 묶음 조회 */
      classOpsBundle: getClassOpsBundle,
      /* 0083 — 교수·학습 도구 라이브 활동 (live.api 와 같은 함수) */
      createLiveActivity: liveCreateActivity,
      updateLiveActivityStatus: liveUpdateActivityStatus,
      listLiveActivities: liveListActivities,
      moderateLiveResponse: liveModerateResponse,
      /* 0085 (PR #63) — Y 테스트 4종 · 자유 지급/회수 3종 (계약서 §11 CONTRACT_RPC) */
      createAssessment: createAssessment,
      publishAssessment: publishAssessment,
      listAssessments: listAssessments,
      getAssessmentResults: getAssessmentResults,
      grantOrClawback: grantOrClawback,
      reverseAction: reverseAction,
      listTeacherActions: listTeacherActions
    },
    lists: {
      feedback: listFeedback, notices: listNotices, noticeAcks: listNoticeAcks, tasks: listTasks,
      weeklyGuides: listWeeklyGuides, controlRevisions: listControlRevisions
    },
    local: local
  };
})();
