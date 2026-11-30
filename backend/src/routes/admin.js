// ============================================================================
// [파일 개요] 관리자 전용 API를 모아 둔 라우터 파일이에요.
// - 신고가 접수되었거나 숨겨진 작품 목록 조회(`GET /api/admin/reports`),
//   작품 숨기기·다시 보이기(`POST /api/admin/projects/:id/hide`),
//   검토가 끝난 신고 기록 지우기(`DELETE /api/admin/projects/:id/reports`)를 담당해요.
// - 관리자는 이메일이 `wrangler.jsonc`의 `vars.ADMIN_EMAILS`(쉼표로 구분)에 등록된 회원이에요.
// [비유] 미술관 운영실이에요. 관람객들이 접수한 신고 카드를 모아서 확인하고, 작품을 잠시 내리거나 다시 걸어 주는 일을 해요.
// ============================================================================

// [뜻/역할] 주소 안내판을 만드는 Hono를 가져와요. [문법] import { } [작성 이유] 관리자용 안내판을 만들려고요.
import { Hono } from 'hono';
// [뜻/역할] 로그인 검문소를 가져와요. [문법] import { } [작성 이유] 관리자 확인 전에 로그인부터 봐요.
import { needLogin } from '../session.js';
// [뜻/역할] 에러·JSON·관리자 확인·회원 삭제 도구를 가져와요. [문법] 쉼표로 여러 이름 [작성 이유] 검문소·목록·내보내기에서 써요.
import { bad, readJson, isAdmin, isAdminEmail, deleteUser } from '../util.js';

// [뜻/역할] 관리자 API용 빈 안내판을 만들어요. [문법] new Hono() [작성 이유] 따로 묶어야 전체에 검문소를 한 번에 세워요.
const admin = new Hono();

// [뜻/역할] 이 파일(`admin.js`)에 있는 모든 API 주소 맨 앞에서 실행되는 이중 검문소예요.
// [문법] `admin.use('*', needLogin, async (c, next) => ...)`로 먼저 로그인 여부(`needLogin`)를 확인하고, 이어서 관리자 여부(`await isAdmin(c)`)를 확인해 관리자가 아니면 `403 Forbidden`으로 돌려보내요.
// [작성 이유] 아래의 각 API 함수마다 관리자 확인 코드를 빠뜨리는 실수를 원천 차단하기 위해서예요.
admin.use('*', needLogin, async (c, next) => {
  // [뜻/역할] 관리자가 아니면 403이에요. [문법] await isAdmin(c) [작성 이유] 일반 회원을 막아요.
  if (!(await isAdmin(c))) return c.json({ error: '관리자만 쓸 수 있어요' }, 403);
  // [뜻/역할] 통과해서 실제 처리로 넘겨요. [문법] await next() [작성 이유] 없으면 응답이 안 가요.
  await next();
// (닫는 괄호) 검문소 미들웨어 끝이에요.
});

// [뜻/역할] 현재 숨겨져 있거나(`p.hidden = 1`) 신고가 1건 이상 접수된 작품들의 목록과 신고 사유들을 가져오는 API(`GET /api/admin/reports`)예요.
// [문법]
// - `group_concat(reason, char(10))`: 여러 명이 적은 신고 사유를 줄바꿈 문자(`char(10)` = `\n`)로 이어 붙여 한 문자열로 가져온 뒤, 자바스크립트에서 `.split('\n')`으로 배열로 쪼개요.
// - 신고를 저장할 때(`projects.js`) 사유 안의 줄바꿈을 모두 공백으로 치환해 두었기 때문에 `\n`으로 쪼개도 사유가 절대 엉키지 않아요.
// [작성 이유] 관리자가 한 화면(`admin.html`)에서 어떤 작품이 왜 신고되었는지 모든 사유를 한눈에 보고 판단할 수 있게 하기 위해서예요.
admin.get('/reports', async (c) => {
  // 아래 SQL 줄 설명: 작품 기본 정보+작성자 → 신고 수(COUNT) → 사유들을 줄바꿈 char(10)으로 이어 붙임(group_concat)
  // → 작품과 작성자 JOIN → 숨김이거나 신고가 있는 작품만(EXISTS) → 신고 많은 순, 최신순 정렬. 빈칸(?)이 없어 bind 없이 all()을 불러요.
  const { results } = await c.env.DB.prepare(`
    SELECT p.id, p.title, p.hidden, p.user_id, u.nickname AS author,
      (SELECT COUNT(*) FROM reports WHERE project_id = p.id) AS reports,
      (SELECT group_concat(reason, char(10)) FROM reports WHERE project_id = p.id) AS reasons
    FROM projects p JOIN users u ON u.id = p.user_id
    WHERE p.hidden = 1 OR EXISTS(SELECT 1 FROM reports WHERE project_id = p.id)
    ORDER BY reports DESC, p.id DESC`).all();
  // [뜻/역할] 사유 글자를 배열로 쪼개 응답해요(없으면 []). [문법] split('\n') [작성 이유] SQL은 배열을 못 담아 이어 받은 걸 쪼개요.
  return c.json(results.map((r) => ({ ...r, reasons: r.reasons ? r.reasons.split('\n') : [] })));
// (닫는 괄호) 신고 목록 처리 함수 끝이에요.
});

// [뜻/역할] 관리자가 특정 작품을 수동으로 숨기거나(`hidden: 1`), 숨겨진 작품을 다시 전시실에 보이게(`hidden: 0`) 전환하는 API(`POST /api/admin/projects/:id/hide`)예요.
// [문법] `hidden` 값이 정확히 숫자 `0` 또는 `1`인지 검사한 뒤 `projects` 표를 업데이트해요. 바뀐 줄(`meta.changes`)이 없으면 없는 작품이므로 `404`를 반환해요.
// [작성 이유] 3명 신고로 자동 숨김된 작품이 억울한 신고였을 때 다시 복구해 주거나, 반대로 신고가 1건뿐이어도 심각한 위반이면 관리자가 즉시 숨길 수 있게 하기 위해서예요.
admin.post('/projects/:id/hide', async (c) => {
  // [뜻/역할] 본문에서 hidden 값을 꺼내요. [문법] (await …).hidden [작성 이유] 필요한 값이 하나예요.
  const hidden = (await readJson(c)).hidden;
  // [뜻/역할] 숫자 0이나 1이 아니면 400이에요. [문법] !== (글자 "0"도 걸러요) [작성 이유] 이상한 값 저장을 막아요.
  if (hidden !== 0 && hidden !== 1) throw bad('hidden은 0이나 1이에요');
  // [뜻/역할] 작품의 숨김 값을 바꿔요. [문법] UPDATE … WHERE + run [작성 이유] 그 작품만 바꿔요.
  const { meta } = await c.env.DB.prepare('UPDATE projects SET hidden = ? WHERE id = ?').bind(hidden, c.req.param('id')).run();
  // [뜻/역할] 바뀐 줄이 없으면(작품 없음) 404예요. [문법] meta.changes [작성 이유] SELECT 없이 존재를 확인해요.
  if (!meta.changes) return c.json({ error: '없는 작품이에요' }, 404);
  // [뜻/역할] 완료를 알려요. [문법] { ok: true } [작성 이유] 화면이 알림을 띄워요.
  return c.json({ ok: true });
// (닫는 괄호) 숨기기 처리 함수 끝이에요.
});

// [뜻/역할] 확인이 끝난 작품의 신고 기록들을 깨끗이 비우는 API(`DELETE /api/admin/projects/:id/reports`)예요.
// [문법] `DELETE FROM reports WHERE project_id = ?`로 해당 작품에 쌓인 신고 줄들을 삭제해요.
// [작성 이유] 이상 없는 작품을 검토한 뒤 신고 목록에서 내리거나, 조치를 마친 뒤 신고 카운트를 초기화하기 위해서예요(숨김 상태 자체는 위 `/hide` API로 따로 조절해요).
admin.delete('/projects/:id/reports', async (c) => {
  // [뜻/역할] 그 작품의 신고 줄을 모두 지워요. [문법] DELETE FROM … WHERE [작성 이유] 기록이 남으면 숨김을 풀어도 다시 숨겨질 수 있어요.
  await c.env.DB.prepare('DELETE FROM reports WHERE project_id = ?').bind(c.req.param('id')).run();
  // [뜻/역할] 완료를 알려요. [문법] { ok: true } [작성 이유] 신고가 없었어도 결과는 같아요.
  return c.json({ ok: true });
// (닫는 괄호) 신고 지우기 처리 함수 끝이에요.
});

// [뜻/역할] 관리 화면 맨 위 숫자 카드용 요약이에요: 전체 회원 수, 작품 수, 신고가 걸린 작품 수, 숨긴 작품 수.
// [문법] 하위 쿼리(`SELECT COUNT(*) ...`) 네 개를 한 줄 SELECT로 묶어 DB에 한 번만 물어봐요.
// [작성 이유] 숫자 카드 4개를 위해 API를 4번 부르지 않게 하려고요.
admin.get('/summary', async (c) => {
  // 아래 SQL 줄 설명: 회원 수, 작품 수, 신고된 작품 수(COUNT DISTINCT로 중복 빼기), 숨긴 작품 수를 한 줄로 받아요(first()).
  const row = await c.env.DB.prepare(`SELECT
      (SELECT COUNT(*) FROM users) AS users,
      (SELECT COUNT(*) FROM projects) AS projects,
      (SELECT COUNT(DISTINCT project_id) FROM reports) AS reported,
      (SELECT COUNT(*) FROM projects WHERE hidden = 1) AS hidden`).first();
  // [뜻/역할] 숫자 4개 객체를 응답해요. [문법] c.json(row) [작성 이유] 숫자 카드에 그대로 넣어요.
  return c.json(row);
// (닫는 괄호) 요약 처리 함수 끝이에요.
});

// [뜻/역할] 회원 목록이에요. `?q=`가 있으면 학번·이름·닉네임·이메일 중 하나라도 맞는 회원만 보여 줘요. 최신 가입 순, 200명까지예요.
// [문법] `LIKE ?`에 `%검색어%`를 넣어 부분 일치로 찾고, 작품 수는 하위 쿼리로 세요. DB 열 이름(`student_no`)을 화면용 이름(`studentNo`)으로 바꿔 보내요.
// [작성 이유] 학번·이름은 공개 프로필에 안 나오는 정보라, 누가 가입했는지 확인하는 일은 관리자 화면에서만 해요.
admin.get('/users', async (c) => {
  // [뜻/역할] 검색어를 꺼내 정리하고 40자로 잘라요. [문법] String → trim → slice [작성 이유] 없으면 ''이라 전체 목록이 나와요.
  const q = String(c.req.query('q') || '').trim().slice(0, 40);
  // % 와 _ 는 LIKE에서 '아무 글자'라는 뜻이라, 글자 그대로 찾도록 앞에 \ 를 붙여요(ESCAPE '\').
  // [문법] /[\\%_]/g로 \·%·_를 찾아 '\\$&'(= \ + 찾은 글자)로 바꾸고 앞뒤에 %를 붙여요.
  const like = `%${q.replace(/[\\%_]/g, '\\$&')}%`;
  // 아래 SQL 줄 설명: 회원 정보(비밀번호 제외) + 작품 수 → users 표 → 검색어가 없으면 전부, 있으면 학번·실명·닉네임·이메일 LIKE(ESCAPE '\')
  // → 최근 가입순 200명까지. 빈칸은 q 1개 + like 4개예요.
  const { results } = await c.env.DB.prepare(`
    SELECT u.id, u.email, u.nickname, u.student_no, u.real_name, u.created_at,
      (SELECT COUNT(*) FROM projects WHERE user_id = u.id) AS projects
    FROM users u
    WHERE ? = '' OR u.student_no LIKE ? ESCAPE '\\' OR u.real_name LIKE ? ESCAPE '\\' OR u.nickname LIKE ? ESCAPE '\\' OR u.email LIKE ? ESCAPE '\\'
    ORDER BY u.id DESC LIMIT 200`).bind(q, like, like, like, like).all();
  // [뜻/역할] 열 이름을 studentNo·name으로 바꾸고 isAdmin을 붙여 응답해요. [문법] map 매개변수에서 구조 분해 [작성 이유] auth.js me()와 이름 규칙을 맞춰요.
  return c.json(results.map(({ student_no, real_name, ...u }) => ({ ...u, studentNo: student_no, name: real_name, isAdmin: isAdminEmail(c, u.email) })));
// (닫는 괄호) 회원 목록 처리 함수 끝이에요.
});

// [뜻/역할] 관리자가 회원을 내보내요(강제 탈퇴). 지우는 일은 본인 탈퇴와 같은 `deleteUser`(util.js)가 해요.
// [문법] 관리자 계정(ADMIN_EMAILS)은 400으로 막고, 없는 회원이면 404를 돌려줘요.
// [작성 이유] 관리자가 실수로 자기 자신이나 다른 관리자를 지워 관리 화면에 아무도 못 들어오는 일을 막아요.
admin.delete('/users/:id', async (c) => {
  // [뜻/역할] 내보낼 회원의 번호·이메일을 가져와요. [문법] first()는 없으면 null [작성 이유] 존재·관리자 여부를 확인해요.
  const user = await c.env.DB.prepare('SELECT id, email FROM users WHERE id = ?').bind(c.req.param('id')).first();
  // [뜻/역할] 없으면 404예요. [문법] return c.json(…, 404) [작성 이유] 없는 회원임을 알려요.
  if (!user) return c.json({ error: '없는 회원이에요' }, 404);
  // [뜻/역할] 관리자 계정이면 400이에요. [문법] isAdminEmail (DB 조회 없음) [작성 이유] 관리자가 사라지는 사고를 막아요.
  if (isAdminEmail(c, user.email)) throw bad('관리자 계정은 내보낼 수 없어요');
  // [뜻/역할] 회원과 관련 기록·사진을 지워요. [문법] deleteUser (util.js) [작성 이유] 본인 탈퇴와 같은 방법으로 지워요.
  await deleteUser(c, user.id);
  // [뜻/역할] 완료를 알려요. [문법] { ok: true } [작성 이유] 화면이 목록을 새로 불러요.
  return c.json({ ok: true });
// (닫는 괄호) 회원 내보내기 처리 함수 끝이에요.
});

// [뜻/역할] admin 안내판을 내보내요. [문법] export default [작성 이유] index.js가 /api/admin에 연결해요.
export default admin;
