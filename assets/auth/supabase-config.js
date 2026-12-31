/*!
 * Y 시스템 교사실 — Supabase 공개(브라우저용) 설정
 *
 * 여기 들어 있는 URL과 publishable key는 **공개돼도 되는 클라이언트 키**다(anon/publishable).
 * service_role·secret 키는 절대 이 파일이나 저장소 어디에도 넣지 않는다.
 *
 * 실제 데이터 보안 경계는 Supabase RLS다(profiles_self 등). 이 키만으로는 남의 자료를 읽지 못한다.
 * 교사실 화면 잠금(assets/auth/teacher-gate.js)은 "학생이 링크로 들어와 교사실 UI를 보는 일"을 막는
 * 클라이언트 잠금문일 뿐, 개발자도구 앞의 보안 경계가 아니다.
 */
window.YSYS_AUTH = Object.freeze({
  /* Supabase 프로젝트 URL (soulizer7876's Org · 운영 ysystem과 같은 프로젝트) */
  url: 'https://pdfqtkybbpfknyuiahlg.supabase.co',
  /* Publishable Key — 브라우저에 노출되는 공개 키 (비밀 키 아님) */
  publishableKey: 'sb_publishable_gJ33qGMDqOxNTGsWArx7Tw_G9tY8LCO',
  /* profiles.role 허용값 — 운영 ysystem requireRole('teacher')와 같은 규칙(admin 포함) */
  allowedRoles: ['teacher', 'admin'],
  /* 교사 로그인은 Google 계정만 (운영 isGoogleAccount()와 같은 규칙) */
  requireGoogle: true,
  /* 같은 origin(index.html 등)의 다른 저장소와 섞이지 않도록 전용 storageKey */
  storageKey: 'ysys.teacher.auth',
  /* 학생 홈으로 돌아가기 링크 — 학생 화면(?pupil=1)으로 보낸다 */
  studentHomeHref: 'index.html?pupil=1'
});
