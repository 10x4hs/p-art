// ============================================================================
// [파일 개요] 회원 관련 API를 모아 둔 라우터 파일이에요.
// - 회원가입(`POST /api/signup`), 로그인(`POST /api/login`), 로그아웃(`POST /api/logout`),
//   내 정보 조회·수정·탈퇴(`GET/PUT/DELETE /api/me`), 팀원 닉네임 검색(`GET /api/users`),
//   공개 프로필 조회(`GET /api/users/:id`)를 담당해요.
// - `backend/src/index.js`에서 `app.route('/api', auth)`로 연결돼요.
// [비유] 도서관의 회원증 발급 및 회원 정보 관리 창구예요.
// ============================================================================

// [뜻/역할] 주소 안내판(라우터)을 만드는 Hono를 가져와요. [문법] import { 이름 } from '패키지' [작성 이유] 주소·함수 연결을 직접 만들지 않으려고요.
import { Hono } from 'hono';
// [뜻/역할] 비밀번호 암호화·확인 함수를 가져와요. [문법] '../'는 한 폴더 위예요. [작성 이유] 비밀번호를 그대로 저장하지 않으려고요.
import { hashPassword, checkPassword } from '../password.js';
// [뜻/역할] 세션 시작·종료 함수와 로그인 검문소를 가져와요. [문법] 이름 골라 가져오기 [작성 이유] 세션 처리는 session.js 한 곳에 모아 둬요.
import { startSession, endSession, needLogin } from '../session.js';
// [뜻/역할] 에러·JSON 읽기·관리자 확인·회원 삭제 도구를 가져와요. [문법] 쉼표로 여러 이름 [작성 이유] 세 라우터가 같이 쓰는 도구예요.
import { bad, readJson, isAdminEmail, deleteUser } from '../util.js';

// [뜻/역할] 회원 API 전용 Hono 라우터 객체를 만들어요.
// [문법] `new Hono()`로 하위 라우터를 생성해요.
// [작성 이유] 회원 관련 주소들을 하나로 묶어 `index.js`로 내보내기 위해서예요.
const auth = new Hono();

// [뜻/역할] 이메일 형식이 맞는지 확인하는 정규식(`아이디@도메인.최상위도메인`)과 이메일 정리 함수예요.
// [문법] `cleanEmail`은 입력값 앞뒤 공백을 자르고(`.trim()`) 모두 소문자로 바꿔요(`.toLowerCase()`).
// [작성 이유] 사용자가 `Test@Example.com`으로 가입하고 나중에 `test@example.com`으로 로그인해도 똑같은 이메일로 인식하게 하기 위해서예요.
const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
// [뜻/역할] 이메일을 글자로 바꾸고 공백 제거·소문자로 만들어요. [문법] (e) => 식은 화살표 함수(식 결과를 자동 반환) [작성 이유] 안 보내도 에러 없이 ''이 되고, 대소문자가 달라도 같은 이메일로 봐요.
const cleanEmail = (e) => String(e || '').trim().toLowerCase();

// [뜻/역할] 회원 번호(`id`)로 내 정보를 조회하되, 비밀번호 해시(`password`) 열은 빼고 안전한 열만 골라 가져와 관리자 여부(`isAdmin`)를 붙여 돌려줘요.
// [문법] `SELECT ... FROM users WHERE id = ?`로 조회한 뒤, 구조 분해(`{ student_no, real_name, ...rest }`)로 DB 열 이름을 화면용 이름(`studentNo`, `name`)으로 바꾸고 `isAdmin` 값을 더해요.
// [작성 이유] 응답 JSON에 암호화된 비밀번호 해시가 절대 섞여 나가지 않게 하고, 프론트엔드 상단 메뉴에서 관리자에게만 '관리' 링크를 보여 주기 위해서예요.
const me = async (c, id) => {
  // [뜻/역할] 번호가 id인 회원의 안전한 열만 꺼내요. [문법] prepare(SQL)→bind(? 채우기)→first()(한 줄, 없으면 null) [작성 이유] password 열은 아예 안 꺼내요. ?+bind는 SQL 인젝션을 막아요.
  const u = await c.env.DB.prepare('SELECT id, email, nickname, bio, student_no, real_name FROM users WHERE id = ?').bind(id).first();
  // [뜻/역할] 회원이 없으면 null을 돌려줘요. [문법] !u는 비었을 때 참 [작성 이유] 다음 줄 구조 분해 에러를 막아요.
  if (!u) return null;
  // [뜻/역할] 학번·실명은 따로, 나머지는 rest에 모아요. [문법] 객체 구조 분해 { a, ...rest } [작성 이유] 열 이름을 화면용 이름으로 바꾸려고요.
  const { student_no, real_name, ...rest } = u;
  // [뜻/역할] studentNo·name·isAdmin을 더해 돌려줘요. [문법] { ...rest } 펼치기 [작성 이유] 화면이 isAdmin으로 '관리' 메뉴를 보일지 정해요.
  return { ...rest, studentNo: student_no, name: real_name, isAdmin: isAdminEmail(c, u.email) };
// (닫는 괄호) me 함수 끝이에요.
};

// [뜻/역할] 가입과 내 정보 수정에서 공통으로 쓰는 학번·이름 검사 함수예요.
// [문법] 학번은 정규식 `/^\d{4,10}$/`(숫자만 4~10자리), 이름은 앞뒤 공백을 뺀 길이 2~20자를 검사해요. 틀리면 `bad(...)`(400 에러)를 던져요.
// [작성 이유] 화면 검사는 우회할 수 있어서 서버에서 다시 막아요. 학번 자릿수는 학교마다 달라서(예: 10101 = 1학년 1반 1번) 범위를 넉넉히 잡았어요.
const cleanStudent = (body) => {
  // [뜻/역할] 학번을 글자로 바꾸고 공백을 지워요. [문법] String(x || '')는 x가 없어도 글자를 만들어요. [작성 이유] 안 보내도 ''이 되어 아래에서 걸려요.
  const studentNo = String(body.studentNo || '').trim();
  // [뜻/역할] 이름도 같은 방법으로 정리해요. [문법] .trim()은 앞뒤 공백 제거 [작성 이유] 공백 붙은 이름도 깔끔히 저장해요.
  const name = String(body.name || '').trim();
  // [뜻/역할] 학번이 숫자 4~10자리가 아니면 400 에러를 던져요. [문법] \d{4,10}, throw → index.js onError가 응답으로 바꿔요. [작성 이유] '2학년' 같은 값을 막아요.
  if (!/^\d{4,10}$/.test(studentNo)) throw bad('학번은 숫자 4~10자리로 적어 주세요');
  // [뜻/역할] 이름이 2~20자가 아니면 400 에러예요. [문법] .length 글자 수, || 또는 [작성 이유] 빈 이름·긴 이름을 막아요.
  if (name.length < 2 || name.length > 20) throw bad('이름은 2~20자로 적어 주세요');
  // [뜻/역할] 검사한 학번·이름을 돌려줘요. [문법] { studentNo }는 { studentNo: studentNo }의 줄임 [작성 이유] 바로 DB에 넣게 해요.
  return { studentNo, name };
// (닫는 괄호) cleanStudent 함수 끝이에요.
};

// [뜻/역할] 회원가입과 프로필 수정에서 공통으로 쓰는 닉네임 길이(2~20자) 검사 함수예요.
// [문법] 앞뒤 공백을 제거한 길이가 2자 미만이거나 20자 초과면 `bad('닉네임은 2~20자예요')`(400 에러)를 던져요.
// [작성 이유] 공백만 입력하거나 너무 긴 닉네임으로 화면 레이아웃이 깨지는 것을 막기 위해서예요.
const cleanNickname = (body) => {
  // [뜻/역할] 닉네임을 글자로 바꾸고 공백을 지워요. [문법] String(x || '') + trim [작성 이유] 공백만 보낸 닉네임을 걸러요.
  const nickname = String(body.nickname || '').trim();
  // [뜻/역할] 닉네임이 2~20자가 아니면 400 에러예요. [문법] 길이 비교 + throw bad [작성 이유] 긴 닉네임은 화면을 깨요.
  if (nickname.length < 2 || nickname.length > 20) throw bad('닉네임은 2~20자예요');
  // [뜻/역할] 정리된 닉네임을 돌려줘요. [문법] return 값 [작성 이유] 가입·수정에서 바로 써요.
  return nickname;
// (닫는 괄호) cleanNickname 함수 끝이에요.
};

// [뜻/역할] 새 회원을 등록하고 바로 로그인 세션까지 만들어 주는 회원가입 API(`POST /api/signup`)예요.
// [문법]
// - 이메일 형식·길이(100자 이하), 비밀번호 규칙(`/(?=.*[A-Za-z])(?=.*\d).{8,}/` → 영문+숫자 포함 8자 이상), 닉네임(2~20자)을 차례대로 검사해요.
// - 이미 있는 이메일이면 `409 Conflict` 에러를 던지고, 없으면 `hashPassword`로 암호화해 `users` 표에 넣어요.
// [작성 이유] 프론트엔드(`signup.html`)의 입력 검사는 개발자 도구로 우회할 수 있으므로 서버에서 모든 규칙을 다시 철저히 검증하고, 가입 즉시 `startSession`을 호출해 따로 또 로그인할 필요 없게 배려했어요.
auth.post('/signup', async (c) => {
  // [뜻/역할] 본문 JSON을 읽어요. [문법] await로 기다려요. [작성 이유] 깨진 JSON도 {}가 되어 500 대신 400으로 거절돼요.
  const body = await readJson(c);
  // [뜻/역할] 이메일을 공백 제거·소문자로 정리해요. [문법] cleanEmail 호출 [작성 이유] 로그인 때 같은 방식으로 찾으려고요.
  const email = cleanEmail(body.email);
  // [뜻/역할] 비밀번호를 글자로 바꿔요. [문법] trim이 없어요. [작성 이유] 공백도 비밀번호의 일부라 다듬지 않아요.
  const password = String(body.password || '');
  // [뜻/역할] 이메일 모양이 틀렸거나 100자를 넘으면 400이에요. [문법] EMAIL.test(글자) [작성 이유] 잘못된 이메일 저장을 막아요.
  if (!EMAIL.test(email) || email.length > 100) throw bad('이메일 주소를 확인해 주세요');
  // [뜻/역할] 영문+숫자 포함 8자 이상이 아니면 400이에요. [문법] (?=…)는 전방 탐색, .{8,}는 8자 이상 [작성 이유] 화면 검사는 우회할 수 있어 서버가 다시 막아요.
  if (!/^(?=.*[A-Za-z])(?=.*\d).{8,}$/.test(password)) throw bad('비밀번호는 8자 이상, 영문+숫자가 필요해요');
  // [뜻/역할] 닉네임을 검사·정리해요. [문법] 틀리면 함수 안에서 throw [작성 이유] 규칙을 한 곳에 모았어요.
  const nickname = cleanNickname(body);
  // [뜻/역할] 학번·이름을 검사해 두 변수에 담아요. [문법] 돌려받은 객체를 바로 구조 분해 [작성 이유] 학번·이름 없이는 가입이 안 돼요.
  const { studentNo, name } = cleanStudent(body);
  // [뜻/역할] 이미 있는 이메일이면 409 에러예요. [문법] SELECT 1은 있냐 없냐만 보는 관용구 [작성 이유] UNIQUE 위반 500 대신 친절한 문구를 줘요.
  if (await c.env.DB.prepare('SELECT 1 FROM users WHERE email = ?').bind(email).first()) throw bad('이미 가입한 이메일이에요', 409);
  // 승인 단계 없이 바로 회원이 돼요. 바로 아래 startSession으로 로그인까지 해요.
  // [뜻/역할] users 표에 새 줄을 넣는 SQL을 준비해요. [문법] INSERT INTO … VALUES, datetime('now')=지금 시각 [작성 이유] created_at 기본값이 ''이라 가입 시각을 직접 적어요.
  const { meta } = await c.env.DB.prepare("INSERT INTO users (email, password, nickname, student_no, real_name, created_at) VALUES (?, ?, ?, ?, ?, datetime('now'))")
    // [뜻/역할] 빈칸을 채우고(비밀번호는 암호화) 실행해요. [문법] bind 값 순서 = ? 순서, run()은 넣기·고치기용 [작성 이유] 원래 비밀번호는 저장하지 않아요.
    .bind(email, await hashPassword(password), nickname, studentNo, name).run();
  // [뜻/역할] 새 회원 번호로 세션과 sid 쿠키를 만들어요. [문법] meta.last_row_id = 방금 넣은 줄 번호 [작성 이유] 가입 후 다시 로그인할 필요가 없어요.
  await startSession(c, meta.last_row_id);
  // [뜻/역할] 새 회원의 안전한 정보를 응답해요. [문법] c.json(객체)는 200 JSON 응답 [작성 이유] 화면이 바로 로그인된 모습을 그려요.
  return c.json(await me(c, meta.last_row_id));
// (닫는 괄호) 회원가입 처리 함수 끝이에요.
});

// [뜻/역할] 이메일과 비밀번호를 확인해 로그인 세션을 발급하는 API(`POST /api/login`)예요.
// [문법] 이메일로 회원을 찾고, 회원이 없거나 `checkPassword`가 거짓이면 똑같이 `401` 에러를 던져요.
// [작성 이유] "없는 이메일이에요"와 "비밀번호가 틀렸어요"를 구분해서 알려 주면, 누군가 남의 이메일이 우리 사이트에 가입되어 있는지 떠볼 수(계정 열거 공격) 있기 때문에 일부러 같은 안내 문구로 답해요.
auth.post('/login', async (c) => {
  // [뜻/역할] 본문 JSON을 읽어요. [문법] readJson [작성 이유] 깨진 JSON도 안전하게 받아요.
  const body = await readJson(c);
  // [뜻/역할] 이메일로 회원을 모든 열과 함께 찾아요. [문법] SELECT *는 모든 열 [작성 이유] 비밀번호 비교에 해시가 필요해요(응답으로는 안 보내요).
  const user = await c.env.DB.prepare('SELECT * FROM users WHERE email = ?').bind(cleanEmail(body.email)).first();
  // [뜻/역할] 회원이 없거나 비밀번호가 틀리면 같은 문구로 401이에요. [문법] ||는 왼쪽이 참이면 오른쪽을 안 봐요. [작성 이유] 가입 여부를 떠보는 공격을 막아요.
  if (!user || !(await checkPassword(String(body.password || ''), user.password))) throw bad('이메일이나 비밀번호가 맞지 않아요', 401);
  // [뜻/역할] 세션과 sid 쿠키를 만들어요. [문법] await [작성 이유] 다음 요청부터 누구인지 알 수 있어요.
  await startSession(c, user.id);
  // [뜻/역할] 내 정보를 응답해요. [문법] me()로 안전한 열만 [작성 이유] SELECT * 결과를 보내면 해시가 새어 나가요.
  return c.json(await me(c, user.id));
// (닫는 괄호) 로그인 처리 함수 끝이에요.
});

// [뜻/역할] 현재 로그인 세션을 끝내고 쿠키를 지우는 로그아웃 API(`POST /api/logout`)예요.
// [문법] `endSession(c)`를 호출한 뒤 `{ ok: true }`를 반환해요.
// [작성 이유] 공용 컴퓨터 등에서도 안전하게 로그아웃할 수 있게 DB 세션과 쿠키를 모두 정리해요.
auth.post('/logout', async (c) => {
  // [뜻/역할] DB 세션 줄과 쿠키를 지워요. [문법] await [작성 이유] 복사해 둔 쿠키도 쓸모없게 만들어요.
  await endSession(c);
  // [뜻/역할] { ok: true }를 응답해요. [문법] 객체 응답 [작성 이유] 화면은 성공 여부만 알면 돼요.
  return c.json({ ok: true });
// (닫는 괄호) 로그아웃 처리 함수 끝이에요.
});

// [뜻/역할] 지금 로그인한 내 정보를 돌려주는 API(`GET /api/me`)예요. 로그인하지 않았으면 에러 대신 `null`을 돌려줘요.
// [문법] `c.get('uid')`가 있으면 `me(c, uid)` 결과를, 없으면 `null`을 JSON으로 응답해요.
// [작성 이유] 모든 페이지가 처음 열릴 때 상단 내비게이션 바(`frontend/js/app.js`)가 이 주소를 호출해 "로그인 버튼"을 보여 줄지 "내 공간 버튼"을 보여 줄지 결정하기 때문이에요.
auth.get('/me', async (c) => c.json(c.get('uid') ? await me(c, c.get('uid')) : null));

// [뜻/역할] 내 닉네임과 한 줄 소개(`bio`, 최대 200자)를 고치는 API(`PUT /api/me`)예요.
// [문법] `needLogin` 미들웨어로 로그인 여부를 먼저 확인하고, `UPDATE users SET nickname = ?, bio = ? WHERE id = ?`를 실행해요.
// [작성 이유] 본인(`c.get('uid')`)의 프로필만 안전하게 수정하고, 수정된 최신 내 정보를 바로 돌려주기 위해서예요.
auth.put('/me', needLogin, async (c) => {
  // [뜻/역할] 본문 JSON을 읽어요. [문법] readJson [작성 이유] 깨진 JSON도 안전하게 받아요.
  const body = await readJson(c);
  // [뜻/역할] 닉네임은 검사, 소개는 200자까지 잘라요. [문법] const 하나에 쉼표로 두 변수, slice(0, 200) [작성 이유] 소개는 에러 대신 잘라 줘요.
  const nickname = cleanNickname(body), bio = String(body.bio || '').slice(0, 200);
  // 학번·이름을 보내지 않으면(예전 화면·다른 도구) 닉네임·소개만 고치고 학번·이름은 그대로 둬요.
  if (body.studentNo === undefined && body.name === undefined) {
    // [뜻/역할] 내 줄의 닉네임·소개만 고쳐요. [문법] UPDATE … SET … WHERE [작성 이유] 번호를 세션 uid에서 가져와 남의 정보는 못 고쳐요.
    await c.env.DB.prepare('UPDATE users SET nickname = ?, bio = ? WHERE id = ?').bind(nickname, bio, c.get('uid')).run();
  // [뜻/역할] 학번이나 이름을 보냈다면 아래를 실행해요. [문법] } else { [작성 이유] 학번·이름까지 고치는 경우예요.
  } else {
    // [뜻/역할] 학번·이름을 검사해요. [문법] 틀리면 400으로 멈춰요. [작성 이유] 빈 값·이상한 학번을 막아요.
    const { studentNo, name } = cleanStudent(body);
    // [뜻/역할] 네 열을 한 번에 고치는 SQL을 준비해요. [문법] 다음 줄 .bind로 이어져요. [작성 이유] DB 왕복을 줄여요.
    await c.env.DB.prepare('UPDATE users SET nickname = ?, bio = ?, student_no = ?, real_name = ? WHERE id = ?')
      // [뜻/역할] 빈칸 5개를 채우고 실행해요. [문법] 마지막 값은 WHERE id의 빈칸 [작성 이유] 세션 uid로 내 줄만 고쳐요.
      .bind(nickname, bio, studentNo, name, c.get('uid')).run();
  // (닫는 괄호) if/else 끝이에요.
  }
  // [뜻/역할] 최신 내 정보를 응답해요. [문법] me() + c.json [작성 이유] 화면이 다시 조회하지 않아도 돼요.
  return c.json(await me(c, c.get('uid')));
// (닫는 괄호) 내 정보 수정 처리 함수 끝이에요.
});

// [뜻/역할] 회원 탈퇴 API(`DELETE /api/me`)예요. 내가 올린 작품들의 R2 사진 파일까지 깨끗이 지운 뒤 회원 계정을 삭제해요.
// [문법]
// - 먼저 `images` 표와 `projects` 표를 `JOIN`해 내 작품에 속한 모든 R2 사진 키(`file`)를 찾아 `c.env.IMAGES.delete(...)`로 한 번에 지워요.
// - 그다음 `DELETE FROM users WHERE id = ?`를 실행하고 `endSession(c)`로 쿠키를 지워요.
// [작성 이유] DB의 작품·응원·북마크·세션 기록은 외래키의 `ON DELETE CASCADE` 덕분에 `users` 줄만 지워도 자동으로 함께 사라지지만, 외부 저장소인 R2 버킷의 사진 파일은 직접 지워 줘야 용량 낭비와 찌꺼기 파일이 남지 않기 때문이에요.
auth.delete('/me', needLogin, async (c) => {
  // [뜻/역할] 내 회원 줄·관련 기록·작품 사진까지 지워요. [문법] util.js deleteUser 호출 [작성 이유] 관리자 내보내기와 같은 함수를 써요(실제 삭제 순서는 deleteUser 안에 있어요).
  await deleteUser(c, c.get('uid'));
  // [뜻/역할] sid 쿠키를 지워요. [문법] endSession [작성 이유] 세션 줄은 CASCADE로 지워지지만 쿠키는 직접 지워요.
  await endSession(c);
  // [뜻/역할] 탈퇴 완료를 알려요. [문법] { ok: true } [작성 이유] 화면이 첫 페이지로 가게 해요.
  return c.json({ ok: true });
// (닫는 괄호) 탈퇴 처리 함수 끝이에요.
});

// [뜻/역할] 작품을 등록·수정할 때 함께 만든 팀원을 닉네임으로 검색하는 API(`GET /api/users?q=검색어`)예요.
// [문법] 로그인한 회원만(`needLogin`) 쓸 수 있으며, `LIKE ?`에 `%검색어%`를 바인딩해 최대 10명까지만 `{ id, nickname }`을 돌려줘요.
// [작성 이유] 팀원 추가 화면(`edit.html`)에서 자동완성 목록을 보여 주되, 이메일 같은 민감한 정보는 빼고 번호와 닉네임만 안전하게 내려주기 위해서예요.
auth.get('/users', needLogin, async (c) => {
  // [뜻/역할] 주소의 ?q= 값을 꺼내 공백을 지워요. [문법] c.req.query('q'), 없으면 '' [작성 이유] 빈 검색어를 아래에서 걸러요.
  const q = String(c.req.query('q') || '').trim();
  // [뜻/역할] 검색어가 비었거나 20자를 넘으면 400이에요. [문법] !q는 빈 글자일 때 참 [작성 이유] 전체 회원 훑기를 막아요.
  if (!q || q.length > 20) throw bad('닉네임을 1~20자로 적어 주세요');
  // [뜻/역할] 닉네임에 검색어가 든 회원을 최대 10명 찾아요. [문법] LIKE '%글자%', all()은 { results } [작성 이유] id·닉네임만 줘서 이메일은 안 나가요.
  const { results } = await c.env.DB.prepare('SELECT id, nickname FROM users WHERE nickname LIKE ? ORDER BY nickname LIMIT 10').bind(`%${q}%`).all();
  // [뜻/역할] 찾은 회원 배열을 응답해요. [문법] 배열도 c.json 가능 [작성 이유] 화면 자동완성에 써요.
  return c.json(results);
// (닫는 괄호) 회원 검색 처리 함수 끝이에요.
});

// [뜻/역할] 다른 사람의 공개 프로필 페이지(`profile.html?id=번호`)에 보여 줄 기본 정보를 조회하는 API(`GET /api/users/:id`)예요.
// [문법] `SELECT id, nickname, bio FROM users WHERE id = ?`로 이메일(`email`)과 비밀번호(`password`)를 제외한 공개 항목만 가져와요.
// [작성 이유] 누구나 작가의 닉네임과 소개글은 볼 수 있게 하되 개인정보인 이메일은 외부에 노출되지 않게 보호하기 위해서예요.
auth.get('/users/:id', async (c) => {
  // [뜻/역할] 그 번호 회원의 공개 열만 찾아요. [문법] c.req.param('id')는 주소 :id 글자 [작성 이유] 학번·실명·이메일은 공개하지 않아요.
  const user = await c.env.DB.prepare('SELECT id, nickname, bio FROM users WHERE id = ?').bind(c.req.param('id')).first();
  // [뜻/역할] 있으면 정보, 없으면 404를 응답해요. [문법] 조건 ? A : B [작성 이유] 없는 회원을 분명히 알려요.
  return user ? c.json(user) : c.json({ error: '없는 사용자예요' }, 404);
// (닫는 괄호) 공개 프로필 처리 함수 끝이에요.
});

// [뜻/역할] auth 안내판을 내보내요. [문법] export default 값 [작성 이유] index.js가 받아 /api에 연결해요. 없으면 회원 API가 404예요.
export default auth;
