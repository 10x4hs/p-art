// ============================================================================
// [파일 개요] `auth.js`, `projects.js`, `admin.js`가 공통으로 꺼내 쓰는 작은 만능 도구 모음이에요.
// - 에러 만들기(`bad`), 안전한 JSON 읽기(`readJson`), 주소 검사(`isHttp`), 문자열 쪼개기(`split`),
//   클라이언트 IP 확인(`clientIp`), 관리자 판별(`isAdminEmail`, `isAdmin`) 함수가 들어 있어요.
// [비유] 요리할 때 여러 요리사가 함께 쓰는 계량컵·체·온도계 선반이에요.
// ============================================================================

// [뜻/역할] 입력값이 잘못됐을 때 `throw bad('안내 문구', 상태코드)` 한 줄로 요청을 즉시 멈추고 에러 응답을 보내게 해 주는 함수예요.
// [문법] `new Error(message)`로 에러 객체를 만든 뒤, `Object.assign`으로 `{ status }` 속성(기본값 `400`)을 덧붙여 돌려줘요.
// [작성 이유] 매번 `return c.json({ error: ... }, 400)`을 길게 쓰지 않고, `throw bad(...)`만 던지면 `index.js`의 `app.onError`가 알아서 `{ error }` JSON으로 바꿔 주게 하기 위해서예요.
export function bad(message, status = 400) {
  // [뜻/역할] 에러 물건을 만들고 status 칸을 붙여 돌려줘요. · [문법] `new Error(글)`은 .message에 글이 담긴 에러, `Object.assign(대상, { status })`는 칸 덧붙이기, `{ status }`는 `{ status: status }`의 줄임이에요. · [작성 이유] index.js의 onError가 err.status를 보고 "일부러 던진 에러"인지 알아보게 해요. 던지기(throw)는 쓰는 쪽이 해요.
  return Object.assign(new Error(message), { status });
} // [뜻/역할] bad 함수 끝 · [문법] 위 { 와 짝 · [작성 이유] 괄호 짝 맞추기예요

// [뜻/역할] 요청 본문(Body)의 JSON을 안전하게 읽어요. 만약 JSON 형식이 깨져 있으면 에러를 터뜨리는 대신 빈 객체(`{}`)를 돌려줘요.
// [문법] `c.req.json()` 프로미스에 `.catch(() => ({}))`를 붙여 파싱 실패를 흡수해요.
// [작성 이유] 누군가 잘못된 JSON을 보냈을 때 500 서버 에러가 나는 대신, 빈 객체 `{}`가 넘어가서 바로 뒤의 필수값 검사에서 깔끔하게 400 에러로 거절하게 하기 위해서예요.
export const readJson = (c) => c.req.json().catch(() => ({}));

// [뜻/역할] 전달된 주소(`u`)가 안전한 웹 주소(`http://` 또는 `https://`)로 시작하고 공백이 없는지 검사해요.
// [문법] 정규식 `/^https?:\/\/\S+$/`의 `.test(u)`로 참/거짓을 판별해요(`^` 시작, `https?` http 또는 https, `\S+` 공백 아닌 글자 1개 이상, `$` 끝).
// [작성 이유] 작품 체험 주소나 GitHub 주소에 `javascript:alert(1)` 같은 악성 스크립트 주소(XSS 공격)를 넣지 못하도록 막기 위해서예요.
export const isHttp = (u) => /^https?:\/\/\S+$/.test(u);

// [뜻/역할] DB에 `"HTML,CSS"`처럼 쉼표로 이어 저장된 문자열을 `['HTML', 'CSS']` 배열로 바꿔요. 빈 문자열이면 빈 배열(`[]`)을 돌려줘요.
// [문법] 삼항 연산자 `v ? v.split(',') : []`를 사용해요.
// [작성 이유] `"a,b".split(',')`은 `['a', 'b']`가 되지만, 빈 문자열 `"".split(',')`을 그냥 호출하면 `['']`(빈 글자 1개짜리 배열)이 되어 버려서 이를 방지하기 위해서예요.
export const split = (v) => (v ? v.split(',') : []);

// [뜻/역할] 요청을 보낸 사람의 IP 주소를 알아내요.
// [문법] Cloudflare가 자동으로 붙여 주는 `cf-connecting-ip` 헤더를 읽고, 로컬 개발 환경처럼 헤더가 없으면 `'local'`을 돌려줘요.
// [작성 이유] 로그인 없이 남기는 한 줄 감상(`comments`)에서 같은 IP가 1분에 5개 넘게 도배하는 것을 막기 위해서예요.
export const clientIp = (c) => c.req.header('cf-connecting-ip') || 'local';

// [뜻/역할] 주어진 이메일(`email`)이 환경 변수 `ADMIN_EMAILS`(쉼표로 구분된 관리자 이메일 목록)에 포함되어 있는지 확인해요.
// [문법] `c.env.ADMIN_EMAILS`를 소문자로 바꾼 뒤 `,`로 쪼개고(`.split(',')`), 앞뒤 공백을 제거해(`.map(e => e.trim())`), 빈 값을 걸러낸 뒤(`.filter(Boolean)`), `.includes(email)`로 포함 여부를 확인해요.
// [작성 이유] DB 스키마를 복잡하게 바꾸지 않고도 `wrangler.jsonc`(또는 배포 환경 변수)에 이메일만 적으면 바로 관리자로 지정할 수 있게 하기 위해서예요.
export const isAdminEmail = (c, email) =>
  // [뜻/역할] 설정의 관리자 이메일 목록을 깨끗한 배열로 만든 뒤 email이 들어 있는지 봐요. · [문법] 없으면 빈 글자 → String → 소문자 → 쉼표로 자르기(split) → 앞뒤 공백 빼기(trim) → 빈 칸 빼기(filter(Boolean)) → 포함 확인(includes) 순서예요. · [작성 이유] 대문자나 띄어쓰기가 섞여도 맞게 비교하고, 목록이 비면 아무도 관리자가 아니게 해요. 비교할 email은 가입 때 이미 소문자로 저장돼요.
  String(c.env.ADMIN_EMAILS || '').toLowerCase().split(',').map((e) => e.trim()).filter(Boolean).includes(email);

// [뜻/역할] 지금 요청을 보낸 로그인 사용자(`c.get('uid')`)가 관리자인지 DB에서 이메일을 조회해 확인해요.
// [문법] `uid`가 없으면 바로 `false`를 반환하고, 있으면 `users` 표에서 이메일을 꺼내 `isAdminEmail`로 검사해요.
// [작성 이유] 관리자 전용 API(`admin.js`)나 신고로 숨겨진 작품 열람 권한(`projects.js`의 `canSee`)을 확인할 때 재사용하기 위해서예요.
export async function isAdmin(c) {
  // [뜻/역할] 로그인 안 했으면(회원 번호 없음) 바로 false예요. · [문법] `c.get('uid')`는 session.js의 loadSession이 넣어 둔 회원 번호, `!`는 "없으면"이에요. · [작성 이유] 비로그인 손님은 관리자일 수 없으니 DB 조회를 아껴요.
  if (!c.get('uid')) return false;
  // [뜻/역할] users 표에서 내 회원 번호 줄의 email만 꺼내요. 못 찾으면 null이에요. · [문법] prepare(SQL 준비) → bind(? 자리에 값 끼우기) → first(첫 줄만 받기)예요. · [작성 이유] ?와 bind를 쓰면 값이 SQL 명령으로 해석되지 않아 SQL 인젝션을 막아요.
  const u = await c.env.DB.prepare('SELECT email FROM users WHERE id = ?').bind(c.get('uid')).first();
  // [뜻/역할] 회원 줄이 있고 그 이메일이 관리자 목록에 있으면 true예요. · [문법] `!!u`는 진짜 true/false로 바꾸기, `A && B`는 A가 거짓이면 B를 보지 않아요. · [작성 이유] 회원이 사라진 드문 경우 u가 null이라 u.email을 읽으면 에러가 나서 먼저 막아요.
  return !!u && isAdminEmail(c, u.email);
} // [뜻/역할] isAdmin 함수 끝 · [문법] 위 { 와 짝 · [작성 이유] 괄호 짝 맞추기예요

// [뜻/역할] 회원 한 명을 지워요. 본인 탈퇴(`DELETE /api/me`)와 관리자 내보내기(`DELETE /api/admin/users/:id`)가 같이 써요.
// [문법] 먼저 지울 사진 키를 모아 두고, users 줄을 지운 다음(작품·응원·세션은 CASCADE로 같이 지워져요), R2 사진을 1,000개씩 나눠 지워요.
// [작성 이유] R2는 한 번에 1,000개까지만 지울 수 있어요. DB를 먼저 지워서, 사진 지우기가 실패해도 "회원은 남았는데 사진만 깨진" 상태가 생기지 않게 해요.
export async function deleteUser(c, uid) {
  // [뜻/역할] 이 회원의 모든 작품에 달린 사진 파일 이름(R2 키)을 먼저 모아요. · [문법] images(i)와 projects(p)를 JOIN으로 이어 붙이고, `.all()` 결과에서 `{ results }`만 꺼내요(구조 분해). · [작성 이유] 회원을 지우면 사진 기록도 DB에서 사라져 R2 파일 이름을 더는 알 수 없으니, 지우기 전에 챙겨 둬요.
  const { results } = await c.env.DB.prepare('SELECT i.file FROM images i JOIN projects p ON p.id = i.project_id WHERE p.user_id = ?').bind(uid).all();
  // [뜻/역할] users 표에서 그 회원 줄을 지워요. 작품·사진 기록·응원·세션·북마크 등은 CASCADE로 함께 지워져요. · [문법] `DELETE FROM 표 WHERE 조건`, `.run()`은 결과 없이 실행만 해요. · [작성 이유] 마이그레이션에서 ON DELETE CASCADE를 걸어 둬서 표마다 따로 지울 필요가 없어요.
  await c.env.DB.prepare('DELETE FROM users WHERE id = ?').bind(uid).run();
  // [뜻/역할] `[{ file: 'a' }, …]`를 `['a', …]`처럼 이름만 있는 배열로 바꿔요. · [문법] `.map((i) => i.file)`은 각 칸에서 file만 뽑아요. 여기 i는 "줄 하나"예요. · [작성 이유] R2의 delete는 이름 배열을 받기 때문이에요.
  const keys = results.map((i) => i.file);
  // [뜻/역할] 사진 이름을 1,000개씩 잘라 R2에서 차례로 지워요. · [문법] for(시작; 조건; i += 1000) 반복, `slice(i, i + 1000)`은 그 구간만 잘라 내요. · [작성 이유] R2는 한 번에 1,000개까지만 지울 수 있어요. 사진이 0개면 한 번도 안 돌아요.
  for (let i = 0; i < keys.length; i += 1000) await c.env.IMAGES.delete(keys.slice(i, i + 1000));
} // [뜻/역할] deleteUser 함수 끝 · [문법] 위 { 와 짝 · [작성 이유] 괄호 짝 맞추기예요
