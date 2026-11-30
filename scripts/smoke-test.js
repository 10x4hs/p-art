// ============================================================================
// [파일 개요] PART 프로젝트 전체가 처음부터 끝까지 제대로 작동하는지 자동으로 검증하는
// 스모크 테스트(End-to-End 통합 테스트, `npm test`) 스크립트예요.
// - 내 컴퓨터의 임시 폴더(`os.tmpdir()`)에 깨끗한 로컬 D1 데이터베이스와 로컬 R2 버킷을 띄운 뒤,
//   실제 `wrangler dev` 서버를 켜고 59가지 시나리오(화면 열림 → 가입·로그인 → 작품 등록·사진 업로드 →
//   응원·감상 → 팀원·조회수·북마크·OG 미리보기 → 신고 3회 자동 숨김·관리자 복구 → 작품 삭제·회원 탈퇴)를
//   차례대로 실행해 확인해요.
// - 모든 과정이 내 컴퓨터 안에서만 돌아가므로 Cloudflare 계정 로그인이나 인터넷 연결 없이도 언제든 실행할 수 있어요.
// [비유] 전시관을 손님에게 열기 전에, 로봇 관람객(a, b, c, d, 관리자 boss)을 보내 모든 스위치와 창구를 하나씩 다 눌러 보게 하는 자동 점검 로봇이에요.
// ============================================================================

// [뜻/역할] Node.js에 기본 내장된 자식 프로세스 실행(`spawn`, `execFileSync`), 파일 시스템(`fs`), 운영체제 임시 폴더(`os`), 경로 계산(`path`), 참/거짓 단언 검사(`assert`) 모듈을 불러와요.
// [문법] `'node:...'` 접두사를 붙이면 외부 패키지가 아니라 Node.js 표준 내장 모듈임을 명확히 나타내요.
// [작성 이유] 별도의 무거운 테스트 프레임워크(Jest 등)를 설치하지 않고 Node.js 기본 기능만으로 빠르고 가볍게 테스트를 돌리기 위해서예요.
import { spawn, execFileSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import assert from 'node:assert';

// [뜻/역할] 테스트 서버를 띄울 포트 번호(`8799`), 기본 주소(`BASE`), 프로젝트 루트 경로(`root`), 로컬 `wrangler` 실행 파일 경로를 준비해요.
// [문법] `import.meta.dirname`은 현재 파일(`scripts/smoke-test.js`)이 있는 폴더 경로이고, `'..'`로 한 단계 올라가 프로젝트 루트 폴더를 찾아요.
// [작성 이유] 평소에 개발할 때 쓰는 `npm run dev` 기본 포트(`8787`)와 겹치지 않도록 테스트 전용 포트(`8799`)를 따로 써요.
const PORT = 8799;
const BASE = `http://127.0.0.1:${PORT}`;
const root = path.resolve(import.meta.dirname, '..');
const wrangler = path.join(root, 'node_modules', '.bin', 'wrangler');

// [뜻/역할] 매 테스트마다 완전히 비어 있는 새 임시 폴더(`persist`)를 만들고, 환경 변수와 테스트용 관리자 이메일(`ADMIN`)을 설정해요.
// [문법] `fs.mkdtempSync(path.join(os.tmpdir(), 'part-test-'))`는 운영체제 임시 폴더 안에 겹치지 않는 새 폴더를 만들어 경로를 돌려줘요.
// [작성 이유] 평소 개발할 때 쓰는 로컬 DB(`.wrangler/`) 데이터를 건드리지 않고, 언제 실행해도 항상 똑같은 초기 상태에서 100% 재현 가능한 테스트를 하기 위해서예요.
const persist = fs.mkdtempSync(path.join(os.tmpdir(), 'part-test-'));
// [뜻/역할] 지금 환경 변수를 복사하고 CI=1을 더해요. [문법] {...객체} 펼침 복사. [작성 이유] 도구가 사람 입력을 기다리며 멈추지 않게(자동 환경 표시) 하려는 거예요.
const env = { ...process.env, CI: '1' };
const ADMIN = 'boss@test.com';

// [뜻/역할] ① 방금 만든 임시 폴더(`persist`)에 D1 마이그레이션(`0001_init.sql`, `0002_features.sql`)을 먼저 적용하고, ② 그 폴더와 관리자 이메일 변수(`ADMIN_EMAILS`)를 연결해 `wrangler dev` 테스트 서버를 백그라운드 자식 프로세스로 실행해요.
// [문법]
// - `execFileSync`: 마이그레이션이 완전히 끝날 때까지 기다려요(동기 실행).
// - `spawn`: 서버는 계속 떠 있어야 하므로 비동기 프로세스로 띄우고 `server` 변수에 담아 둬요(테스트가 끝나면 `server.kill()`로 종료해요).
// [작성 이유] 실제 배포 환경과 똑같은 Cloudflare Workers + D1 + R2 런타임 위에서 모든 API와 HTML을 진짜로 검증하기 위해서예요.
// [뜻/역할] 임시 폴더의 빈 D1에 backend/migrations/*.sql을 모두 적용해요(지금은 0001~0003). [문법] execFileSync(프로그램, [인자], {옵션})는 끝날 때까지 기다려요. [작성 이유] 표가 있어야 API가 동작하고, --persist-to로 평소 개발 DB를 안 건드려요.
execFileSync(wrangler, ['d1', 'migrations', 'apply', 'p-art', '--local', '--persist-to', persist], { cwd: root, stdio: 'ignore', env });
// [뜻/역할] wrangler dev 서버를 뒤에서 켜요(포트 8799, 데이터는 임시 폴더, ADMIN_EMAILS=boss@test.com). [문법] spawn은 기다리지 않고 바로 다음 줄로 가요. [작성 이유] 서버는 테스트 내내 켜져 있어야 하고, 관리자 검사에 관리자 이메일이 필요해요.
const server = spawn(wrangler, ['dev', '--port', String(PORT), '--ip', '127.0.0.1', '--persist-to', persist, '--var', `ADMIN_EMAILS:${ADMIN}`, '--show-interactive-dev-session=false'], {
  // [뜻/역할] 입력은 막고, 일반 로그는 숨기고, 에러만 내 터미널에 보여요. [문법] stdio 배열 = [입력, 출력, 에러]. [작성 이유] 테스트 결과가 서버 로그에 묻히지 않게요.
  cwd: root, stdio: ['ignore', 'ignore', 'inherit'], env,
});

// [뜻/역할] 여러 가상 사용자(`'a'`, `'b'`, `'c'`, `'d'`, `'boss'`, `'guest'`)의 로그인 쿠키(`sid`)를 각각 따로 보관하는 쿠키 병(`jars`)과 요청 도우미 함수(`call`)예요.
// [문법]
// - `who` 변수에 현재 행동할 사용자 이름을 넣으면, `call()`이 자동으로 `jars[who]`의 쿠키를 요청 헤더에 실어 보내고, 서버가 새 `set-cookie`를 주면 다시 `jars[who]`에 저장해요.
// - 응답 상태 코드(`status`)와 JSON 데이터(`data`)를 묶어 돌려줘요.
// [작성 이유] Node.js의 기본 `fetch`는 브라우저처럼 쿠키를 자동 저장하지 않기 때문에, 여러 명의 사용자가 번갈아 로그인하고 권한을 시험하는 상황을 흉내 내기 위해서예요.
const jars = {};
let who = 'a';
async function call(method, url, body) {
  // [뜻/역할] 보낼 내용이 파일 업로드용 FormData인지 확인해요. [문법] A instanceof B. [작성 이유] FormData와 JSON은 보내는 방법이 달라요.
  const isForm = body instanceof FormData;
  // [뜻/역할] BASE+url로 요청을 보내고 응답을 기다려요. [문법] fetch(주소, 옵션). [작성 이유] Node 18+ 내장 fetch라 추가 설치가 필요 없어요.
  const res = await fetch(BASE + url, {
    // [뜻/역할] 요청 방식(GET/POST/PUT/DELETE)을 넣어요. [문법] method: method의 줄임 표기. [작성 이유] 같은 주소라도 방식에 따라 서버 동작이 달라요.
    method,
    // [뜻/역할] JSON이면 Content-Type을, 로그인한 사람이면 cookie를 머리글에 넣어요. [문법] ...(조건 ? {키: 값} : {})는 조건일 때만 키 추가. [작성 이유] FormData는 fetch가 경계(boundary)를 직접 붙여야 해서 Content-Type을 쓰면 안 돼요.
    headers: { ...(body && !isForm ? { 'Content-Type': 'application/json' } : {}), ...(jars[who] ? { cookie: jars[who] } : {}) },
    // [뜻/역할] FormData는 그대로, 객체는 JSON 문자열로, 없으면 보내지 않아요. [문법] 삼항 연산자 두 개. [작성 이유] 네트워크로는 글자·바이트만 보낼 수 있어요.
    body: isForm ? body : body ? JSON.stringify(body) : undefined,
  });
  // [뜻/역할] 서버가 준 set-cookie 머리글을 꺼내요(없으면 null). [문법] res.headers.get(이름). [작성 이유] 로그인 쿠키(sid)를 받아 두려고요.
  const set = res.headers.get('set-cookie');
  // [뜻/역할] 'sid=값; Path=/; ...'에서 'sid=값'만 지금 사람(who)의 병에 저장해요. [문법] split(';')[0]. [작성 이유] 요청 때는 이름=값만 보내면 돼요(브라우저 흉내).
  if (set) jars[who] = set.split(';')[0];
  // [뜻/역할] 상태 코드와 JSON 본문을 묶어 돌려줘요. JSON이 아니면 data는 null. [문법] .catch(() => null). [작성 이유] 검사마다 상태와 내용을 함께 보려고요.
  return { status: res.status, data: await res.json().catch(() => null) };
}

// [뜻/역할] 방금 띄운 `wrangler dev` 서버가 준비될 때까지 0.2초(200ms) 간격으로 최대 30초(150번) 동안 `/api/health`를 찔러 보며 기다리는 함수예요.
// [문법] `fetch(BASE + '/api/health')`가 성공(`ok`)하면 즉시 반환하고, 끝까지 안 뜨면 에러를 던져요.
// [작성 이유] 컴퓨터 성능에 따라 서버가 켜지는 데 1~5초가 걸릴 수 있어서, 무조건 정해진 시간을 기다리는 대신 준비되자마자 바로 테스트를 시작하기 위해서예요.
async function waitUp() {
  // [뜻/역할] 최대 150번(=30초) 반복해요. [문법] for(시작; 조건; 증가). [작성 이유] 서버가 고장 나도 영원히 기다리지 않게요.
  for (let i = 0; i < 150; i++) {
    // [뜻/역할] /api/health가 성공하면 바로 끝내고, 연결 실패 에러는 무시해요. [문법] catch {}는 에러 변수 없는 catch(ES2019). [작성 이유] 켜지기 전 '연결 거부'는 정상적인 기다림이에요.
    try { if ((await fetch(BASE + '/api/health')).ok) return; } catch {}
    // [뜻/역할] 0.2초 쉬어요. [문법] setTimeout을 Promise로 감싸 await. [작성 이유] 쉬지 않고 요청하면 자원 낭비예요.
    await new Promise((r) => setTimeout(r, 200));
  }
  // [뜻/역할] 30초가 지나도 안 뜨면 에러를 던져요. [문법] throw new Error(메시지). [작성 이유] 맨 아래 .catch가 '✗ 실패: 서버가 뜨지 않았어요'로 보여 줘요.
  throw new Error('서버가 뜨지 않았어요');
}

// [뜻/역할] 작품 등록·수정 API에 보낼 멀티파트 `FormData`(글자 필드들 + 사진 파일들)를 간편하게 만들어 주는 도우미 함수예요.
const form = (fields, files = []) => {
  // [뜻/역할] 빈 업로드 봉투(FormData)를 만들어요. [문법] new 클래스(). [작성 이유] 브라우저 <form> 전송과 같은 형식으로 보내려고요.
  const f = new FormData();
  // [뜻/역할] 글자 칸(제목·주소 등)을 하나씩 봉투에 넣어요. [문법] Object.entries + ([k, v]) 구조 분해. [작성 이유] 어떤 칸이 와도 반복문 하나로 처리해요.
  Object.entries(fields).forEach(([k, v]) => f.append(k, v));
  // [뜻/역할] 사진마다 'images' 이름, 'photo.jpg' 파일 이름으로 넣어요. [문법] append(이름, Blob, 파일이름). [작성 이유] 서버가 'images' 칸의 파일을 R2에 저장해요(→ backend/src/routes/projects.js).
  files.forEach((b) => f.append('images', b, 'photo.jpg'));
  // [뜻/역할] 다 채운 봉투를 돌려줘요. [문법] return. [작성 이유] call()에 바로 넘겨 쓰려고요.
  return f;
};

// [뜻/역할] 59가지 테스트 항목을 순서대로 실행하는 메인 함수예요.
// ※ 참고: 지금 실제 check() 호출은 75개예요(npm test 마지막 줄 '모두 통과 (75개)'). 59는 학번·이름·관리자 회원 탭 검사가 추가되기 전 숫자예요.
async function main() {
  // [뜻/역할] 서버가 준비될 때까지 기다려요. [문법] await. [작성 이유] 준비 전에 검사하면 전부 '연결 실패'로 틀려요.
  await waitUp();
  // [뜻/역할] 통과한 검사 이름을 모을 빈 배열이에요. [문법] []. [작성 이유] 마지막에 한꺼번에 출력하려고요.
  const steps = [];
  // [뜻/역할] 조건(`cond`)이 참인지 검사(`assert.ok`)하고, 통과하면 `steps` 목록에 `'✓ 항목이름'`을 기록해요.
  const check = (name, cond) => { assert.ok(cond, name); steps.push('✓ ' + name); };

  // ── 1. 정적 화면 파일 및 공유 메타 태그 확인 (5개 항목) ──
  // [뜻/역할] 첫 화면과 전시관 화면이 열리는지 봐요. [문법] A && B(A가 거짓이면 B는 안 함). [작성 이유] 화면이 안 열리면 나머지는 의미가 없어요.
  check('화면 파일이 열린다', (await fetch(BASE + '/')).ok && (await fetch(BASE + '/works.html')).ok);
  // [뜻/역할] /shared/categories.js 안에 '학교생활'이 있는지 봐요. [문법] await 두 번(응답→글자) + includes. [작성 이유] 화면·서버가 같은 분야 목록을 쓰는지 지켜요(→ backend/src/index.js).
  check('분야 목록 공유', (await (await fetch(BASE + '/shared/categories.js')).text()).includes('학교생활'));

  // [뜻/역할] 공유 태그를 검사할 화면 주소 9개예요. [문법] 배열(0부터 번호: [2]=project, [3]=edit). [작성 이유] 모든 화면을 한 번에 검사하려고요.
  const pages = ['/', '/works.html', '/project.html', '/edit.html', '/profile.html', '/kit.html', '/login.html', '/signup.html', '/admin.html'];
  // [뜻/역할] 9개 화면 HTML을 동시에 받아 같은 순서 배열로 모아요. [문법] Promise.all + map(async). [작성 이유] 하나씩 받으면 9배 느려요.
  const html = await Promise.all(pages.map(async (u) => (await fetch(BASE + u)).text()));
  // [뜻/역할] 모든 화면에 og:image(https)와 twitter:card가 있는지 봐요. [문법] every는 모두 참이어야 참. [작성 이유] 카톡·SNS 공유 미리보기가 안 뜨는 화면을 막아요.
  check('모든 화면에 기본 공유 미리보기(og·twitter)', html.every((h) => h.includes('property="og:image" content="https://') && h.includes('name="twitter:card"')));
  // [뜻/역할] edit.html에 임시 저장 키 'part-draft:'가 있는지 봐요. [문법] html[3]은 4번째 화면. [작성 이유] 자동 임시 저장 기능이 사라지지 않게 지켜요.
  check('임시 저장 코드(edit.html)', html[3].includes('part-draft:'));
  // [뜻/역할] project.html 미리보기 iframe에 sandbox 보안 설정이 있는지 봐요. [문법] 문자열 포함 검사. [작성 이유] 학생이 올린 외부 사이트가 PART 창을 조작하지 못하게요.
  check('사이트 미리보기 iframe(project.html)', html[2].includes('sandbox="allow-scripts allow-forms allow-same-origin allow-popups"'));

  // ── 2. 회원가입 · 로그인 · 비밀번호 검증 (5개 항목) ──
  // [뜻/역할] a가 대문자 섞인 이메일로 가입해요. [문법] let r(결과를 계속 바꿔 담을 변수). [작성 이유] 이메일을 소문자로 정리하는지 보려고 일부러 섞었어요.
  let r = await call('POST', '/api/signup', { studentNo: '10101', name: '홍길동', email: 'Smoke@Test.com', password: 'abcd1234', nickname: '테스터' });
  // [뜻/역할] 가입 성공 + 이메일이 소문자로 저장됐는지 봐요. [문법] === 엄격한 같음. [작성 이유] 대소문자만 다른 중복 가입·로그인 실패를 막아요.
  check('가입 + 이메일 소문자 저장', r.status === 200 && r.data.email === 'smoke@test.com');
  // [뜻/역할] a의 회원 번호를 기억해요. [문법] 속성 읽기. [작성 이유] 뒤에서 내 정보·관리자 목록 확인에 써요.
  const aid = r.data.id;
  // [뜻/역할] 같은 이메일 재가입은 409인지 봐요. [문법] (await call(...)).status. [작성 이유] 이메일은 로그인 아이디라 겹치면 안 돼요.
  check('같은 이메일 거절', (await call('POST', '/api/signup', { studentNo: '10101', name: '홍길동', email: 'smoke@test.com', password: 'abcd1234', nickname: 'xx' })).status === 409);
  // [뜻/역할] 약한 비밀번호('short')는 400인지 봐요. [문법] 상태 코드 비교. [작성 이유] 화면 검사는 우회될 수 있어 서버도 막아야 해요.
  check('약한 비밀번호 거절', (await call('POST', '/api/signup', { studentNo: '10101', name: '홍길동', email: 'a@b.co', password: 'short', nickname: 'xx' })).status === 400);
  // [뜻/역할] 학번 없이 가입하면 400인지 봐요. [문법] studentNo 키를 일부러 뺐어요. [작성 이유] 학번은 필수예요(숫자 4~10자리).
  check('학번 없으면 가입 거절', (await call('POST', '/api/signup', { name: '홍길동', email: 'n1@b.co', password: 'abcd1234', nickname: 'xx' })).status === 400);
  // [뜻/역할] 이름 없이 가입하면 400인지 봐요. [문법] name 키를 뺐어요. [작성 이유] 실명도 필수예요.
  check('이름 없으면 가입 거절', (await call('POST', '/api/signup', { studentNo: '10101', email: 'n2@b.co', password: 'abcd1234', nickname: 'xx' })).status === 400);
  // [뜻/역할] 내 정보를 요청해요. [문법] r에 새 결과 대입. [작성 이유] 가입만 했는데 로그인됐는지 보려고요.
  r = await call('GET', '/api/me');
  // [뜻/역할] id·학번·이름이 그대로인지 봐요. [문법] && 세 조건. [작성 이유] '승인 없이 바로 로그인' 약속을 지켜요.
  check('가입 즉시 로그인 + 학번·이름 저장', r.data.id === aid && r.data.studentNo === '10101' && r.data.name === '홍길동');
  // [뜻/역할] 누구나 보는 a의 공개 프로필을 받아요. [문법] 템플릿 문자열로 주소에 id 넣기. [작성 이유] 개인정보가 새는지 보려고요.
  const pub = (await call('GET', `/api/users/${aid}`)).data;
  // [뜻/역할] 공개 프로필에 학번·실명 키가 하나도 없는지 봐요. [문법] 'k' in 객체 + every. [작성 이유] 학번·실명은 본인과 관리자만 봐야 해요.
  check('공개 프로필엔 학번·이름이 없음', ['studentNo', 'student_no', 'name', 'real_name'].every((k) => !(k in pub)));
  // [뜻/역할] 닉네임·소개만 보내 내 정보를 고쳐요. [문법] PUT은 고치기. [작성 이유] 학번 기능 전에 가입한 예전 회원도 고칠 수 있어야 해요.
  r = await call('PUT', '/api/me', { nickname: '테스터', bio: '' });
  // [뜻/역할] 성공했고 학번이 지워지지 않았는지 봐요. [문법] && 두 조건. [작성 이유] 안 보낸 칸을 빈 값으로 덮어쓰는 버그를 잡아요.
  check('학번·이름 없이 닉네임만 고쳐도 됨(예전 회원)', r.status === 200 && r.data.studentNo === '10101');
  // [뜻/역할] 학번 20203, 이름 홍길순으로 바꿔요. [문법] PUT 본문에 키 추가. [작성 이유] 학년 변경·오타 수정이 돼야 해요(8번 구역에서 다시 써요).
  r = await call('PUT', '/api/me', { nickname: '테스터', bio: '', studentNo: '20203', name: '홍길순' });
  // [뜻/역할] 바뀐 학번·이름이 반영됐는지 봐요. [문법] && 세 조건. [작성 이유] 수정이 DB까지 가는지 확인해요.
  check('내 정보에서 학번·이름 고치기', r.status === 200 && r.data.studentNo === '20203' && r.data.name === '홍길순');
  // [뜻/역할] 학번에 '2학년'을 넣으면 400인지 봐요. [문법] 상태 코드 비교. [작성 이유] 수정 때도 숫자 4~10자리 규칙을 지켜요.
  check('잘못된 학번 거절', (await call('PUT', '/api/me', { nickname: '테스터', studentNo: '2학년', name: '홍길순' })).status === 400);
  // [뜻/역할] a가 로그아웃해요. [문법] 결과를 안 써서 변수에 안 담아요. [작성 이유] 아래 로그인 검사를 처음부터 하려고요.
  await call('POST', '/api/logout');
  // [뜻/역할] 틀린 비밀번호는 401인지 봐요. [문법] 상태 코드 비교. [작성 이유] 아무 비밀번호로나 들어가면 안 돼요.
  check('틀린 비밀번호 거절', (await call('POST', '/api/login', { email: 'smoke@test.com', password: 'wrong999' })).status === 401);
  // [뜻/역할] 대문자 섞인 이메일 + 맞는 비밀번호로 로그인되는지 봐요. [문법] 성공하면 call()이 새 쿠키를 저장해요. [작성 이유] 로그인 때도 대소문자를 구분하지 않아야 해요.
  check('로그인', (await call('POST', '/api/login', { email: 'SMOKE@test.com', password: 'abcd1234' })).status === 200);

  // ── 3. 작품 등록 · 사진(R2) 업로드 · 응원 · 감상 · 권한 검사 (12개 항목) ──
  // [뜻/역할] 4바이트짜리 최소 JPEG 바이트(`0xff, 0xd8, 0xff, 0xd9`)로 사진 업로드를 시험하고, 목록에 없는 분야(`'없는분야'`)를 서버가 자동으로 걸러내는지 함께 확인해요.
  const jpg = new Blob([new Uint8Array([0xff, 0xd8, 0xff, 0xd9])], { type: 'image/jpeg' });
  // [뜻/역할] a가 사진 1장과 함께 작품을 등록해요(분야에 '없는분야'를 일부러 섞음). [문법] form(글자칸, [사진]). [작성 이유] 등록·R2 저장·분야 거르기를 한 번에 시험해요.
  r = await call('POST', '/api/projects', form({ title: '급식 레이더', summary: '오늘 급식 한 화면에', maker: '1학년', url: 'https://example.com', cats: '학교생활,없는분야' }, [jpg]));
  // [뜻/역할] 새 작품 번호를 기억해요. [문법] 속성 읽기. [작성 이유] 아래 거의 모든 주소에 이 번호가 들어가요.
  const id = r.data.id;
  // [뜻/역할] 작품 번호가 정수로 왔는지 봐요. [문법] Number.isInteger. [작성 이유] 진짜 번호를 받아야 확실한 성공이에요.
  check('작품 등록 + 사진 저장', Number.isInteger(id));
  // [뜻/역할] 'javascript:' 주소는 400인지 봐요. [문법] 사진 없이 form() 사용. [작성 이유] 누르면 스크립트가 실행되는 XSS 공격을 막아요(→ backend/src/util.js isHttp).
  check('잘못된 주소 거절', (await call('POST', '/api/projects', form({ title: 't', summary: 's', url: 'javascript:alert(1)' }))).status === 400);

  // [뜻/역할] '학교생활' 분야 목록을 요청해요. [문법] ?키=값 쿼리 문자열. [작성 이유] 분야 필터를 시험해요.
  r = await call('GET', '/api/projects?cat=학교생활');
  // [뜻/역할] 결과 1개, 분야는 '학교생활'만 남았는지 봐요. [문법] join()으로 배열→문자열. [작성 이유] 목록에 없는 분야는 서버가 버려야 해요.
  check('분야 필터 + 없는 분야는 버림', r.data.length === 1 && r.data[0].cats.join() === '학교생활');
  // [뜻/역할] 첫 사진 주소(/uploads/...)로 사진을 받아요. [문법] JSON이 아니라서 fetch를 바로 써요. [작성 이유] 올린 사진이 실제로 내려와야 화면에 보여요.
  const img = await fetch(BASE + r.data[0].images[0]);
  // [뜻/역할] 사진 요청 성공 + 종류가 image/jpeg인지 봐요. [문법] 응답 머리글 읽기. [작성 이유] 종류가 틀리면 브라우저가 사진으로 못 보여 줄 수 있어요.
  check('사진 내려받기', img.ok && img.headers.get('content-type') === 'image/jpeg');
  // [뜻/역할] 응원을 누르면 liked:true인지 봐요. [문법] 응답 속성 비교. [작성 이유] 응원은 켜짐/꺼짐 토글이에요.
  check('응원 켜기', (await call('POST', `/api/projects/${id}/like`)).data.liked === true);

  // [뜻/역할] 이제 b가 행동해요(아직 쿠키 없음 = 로그아웃 상태). [문법] let 변수 재대입. [작성 이유] 로그인 안 한 사람·남의 작품 권한을 시험해요.
  who = 'b';
  // [뜻/역할] 로그아웃 상태 응원은 401인지 봐요. [문법] 상태 코드 비교. [작성 이유] 1인 1회라 누가 눌렀는지 알아야 해요.
  check('로그아웃 상태 응원 거절', (await call('POST', `/api/projects/${id}/like`)).status === 401);
  // [뜻/역할] 로그인 없이 감상을 남길 수 있는지 봐요. [문법] JSON 본문 POST. [작성 이유] 방명록은 로그인 없이 쓰게 설계했어요.
  check('로그인 없이 감상 남기기', (await call('POST', `/api/projects/${id}/comments`, { name: '친구', text: '좋아요' })).status === 200);
  // [뜻/역할] 빈 감상은 400인지 봐요. [문법] 상태 코드 비교. [작성 이유] 빈 글이 쌓이지 않게요.
  check('빈 감상 거절', (await call('POST', `/api/projects/${id}/comments`, { text: '' })).status === 400);
  // [뜻/역할] b가 가입해요(이제 b는 로그인 상태). [문법] 이메일만 다르면 가입돼요. [작성 이유] 남의 작품 검사와 팀원 지정에 두 번째 회원이 필요해요.
  check('두 번째 사용자 가입', (await call('POST', '/api/signup', { studentNo: '10101', name: '홍길동', email: 'other@test.com', password: 'abcd1234', nickname: '다른친구' })).status === 200);
  // [뜻/역할] b가 a의 작품을 지우면 403인지 봐요. [문법] DELETE 요청. [작성 이유] 로그인만으로 남의 작품을 지우면 안 돼요.
  check('남의 작품 삭제 거절', (await call('DELETE', `/api/projects/${id}`)).status === 403);
  // [뜻/역할] 다시 주인 a로 돌아와요. [문법] 변수 재대입. [작성 이유] 주인만 할 수 있는 일을 시험해요.
  who = 'a';

  // [뜻/역할] a가 자기 작품의 감상 목록을 받아요. [문법] GET. [작성 이유] 감상 번호와 삭제 가능 여부를 얻으려고요.
  r = await call('GET', `/api/projects/${id}/comments`);
  // [뜻/역할] 작품 주인에게 canDelete:true가 오는지 봐요. [문법] 배열 첫 칸 속성 비교. [작성 이유] 화면이 이 값으로 삭제 버튼을 보여요.
  check('작품 주인은 감상 삭제 가능', r.data[0].canDelete === true);
  // [뜻/역할] 그 감상을 실제로 지우면 성공하는지 봐요. [문법] 주소에 작품·감상 번호. [작성 이유] 버튼만 있고 삭제가 안 되는 버그를 잡아요.
  check('감상 삭제', (await call('DELETE', `/api/projects/${id}/comments/${r.data[0].id}`)).status === 200);

  // ── 4. 함께 만든 팀원 지정 및 검색 (7개 항목) ──
  // [뜻/역할] 작품 수정 때 함께 보낼 기본 칸들이에요. [문법] 객체 상수. [작성 이유] 아래에서 { ...fields, members }로 재사용해요.
  const fields = { title: '급식 레이더', summary: '오늘 급식 한 화면에', url: 'https://example.com', cats: '학교생활' };
  // [뜻/역할] 닉네임에 '다른'이 들어간 회원을 검색해요. [문법] encodeURIComponent로 한글을 주소용으로. [작성 이유] 팀원을 닉네임으로 찾는 기능이에요.
  r = await call('GET', '/api/users?q=' + encodeURIComponent('다른'));
  // [뜻/역할] 1명('다른친구')이 나오고 이메일은 없는지 봐요. [문법] !('email' in 객체). [작성 이유] 검색으로 남의 이메일을 모으면 안 돼요.
  check('닉네임으로 회원 찾기(이메일은 안 보임)', r.status === 200 && r.data.length === 1 && r.data[0].nickname === '다른친구' && !('email' in r.data[0]));
  // [뜻/역할] b의 회원 번호를 기억해요. [문법] 속성 읽기. [작성 이유] 팀원 지정에 써요.
  const bid = r.data[0].id;
  // [뜻/역할] 빈 검색어는 400인지 봐요. [문법] 상태 코드 비교. [작성 이유] 전체 회원 목록을 통째로 빼 가는 걸 막아요.
  check('빈 검색어 거절', (await call('GET', '/api/users?q=')).status === 400);
  // [뜻/역할] 없는 회원(999999)을 팀원으로 넣으면 400인지 봐요. [문법] { ...fields, members } 복사+추가. [작성 이유] 없는 번호가 DB에 들어가면 화면이 깨져요.
  check('없는 회원은 팀원 거절', (await call('PUT', `/api/projects/${id}`, form({ ...fields, members: `${bid},999999` }))).status === 400);
  // [뜻/역할] 팀원 6명은 400인지 봐요. [문법] 상태 코드 비교. [작성 이유] 팀원은 최대 5명 규칙이에요.
  check('팀원 6명 이상 거절', (await call('PUT', `/api/projects/${id}`, form({ ...fields, members: '11,12,13,14,15,16' }))).status === 400);
  // [뜻/역할] b 두 번 + 주인 a를 넣어도 성공하는지 봐요. [문법] 상태 코드 비교. [작성 이유] 중복·주인은 서버가 알아서 빼야 해요.
  check('팀원 저장(주인·중복은 빼요)', (await call('PUT', `/api/projects/${id}`, form({ ...fields, members: `${bid},${bid},${aid}` }))).status === 200);
  // [뜻/역할] 작품 상세를 받아요. [문법] GET. [작성 이유] 저장된 팀원 목록을 보려고요.
  r = await call('GET', `/api/projects/${id}`);
  // [뜻/역할] 팀원이 정확히 b 한 명인지 봐요. [문법] 객체는 ===로 내용 비교가 안 돼서 JSON 문자열로 비교해요. [작성 이유] 중복 제거·주인 제외가 됐는지 확인해요.
  check('상세에 팀원 목록', JSON.stringify(r.data.members) === JSON.stringify([{ id: bid, nickname: '다른친구' }]));
  // [뜻/역할] b가 팀원인 작품 목록에 이 작품만 있는지 봐요. [문법] map으로 id만 뽑아 join. [작성 이유] 팀원 프로필에도 작품이 걸려야 해요.
  check('팀원으로 참여한 작품 목록', (await call('GET', `/api/projects?member=${bid}`)).data.map((p) => p.id).join() === String(id));

  // ── 5. 조회수 증가 규칙 및 북마크 토글 (8개 항목) ──
  // [뜻/역할] b(로그인)로 바꿔요. [문법] 재대입. [작성 이유] 남이 볼 때 조회수를 시험해요.
  who = 'b';
  // [뜻/역할] b가 보면 조회수가 1인지 봐요. [문법] 응답 views 비교. [작성 이유] 남이 보면 조회수가 올라야 해요.
  check('남이 보면 조회수 +1', (await call('GET', `/api/projects/${id}`)).data.views === 1);
  // [뜻/역할] 주인 a로 바꿔요. [문법] 재대입. [작성 이유] 주인이 볼 때를 시험해요.
  who = 'a';
  // [뜻/역할] 주인이 봐도 조회수가 1 그대로인지 봐요. [문법] 응답 views 비교. [작성 이유] 새로고침으로 조회수를 부풀리지 못하게요.
  check('주인이 보면 조회수 그대로', (await call('GET', `/api/projects/${id}`)).data.views === 1);
  // [뜻/역할] 다시 b로 바꿔요. [문법] 재대입. [작성 이유] 북마크를 b 입장에서 시험해요.
  who = 'b';
  // [뜻/역할] b가 북마크를 눌러요. [문법] POST. [작성 이유] 북마크 켜기를 시험해요.
  r = await call('POST', `/api/projects/${id}/bookmark`);
  // [뜻/역할] 켜짐(true) + 북마크 수 1인지 봐요. [문법] && 두 조건. [작성 이유] 상태와 개수가 함께 맞아야 해요.
  check('북마크 켜기', r.data.bookmarked === true && r.data.bookmarks === 1);
  // [뜻/역할] 내 북마크 목록에 이 작품만 있는지 봐요. [문법] map + join 비교. [작성 이유] 찜한 작품을 다시 찾을 수 있어야 해요.
  check('내 북마크 목록', (await call('GET', '/api/projects?bookmarked=1')).data.map((p) => p.id).join() === String(id));
  // [뜻/역할] 상세에도 bookmarked:true가 오는지 봐요. [문법] 응답 속성 비교. [작성 이유] 상세 화면 버튼이 켜진 모양이어야 해요.
  check('상세에 북마크 여부·수', (await call('GET', `/api/projects/${id}`)).data.bookmarked === true);
  // [뜻/역할] 한 번 더 누르면 꺼지는지 봐요. [문법] 응답 속성 비교. [작성 이유] 북마크는 토글이에요.
  check('북마크 끄기', (await call('POST', `/api/projects/${id}/bookmark`)).data.bookmarked === false);
  // [뜻/역할] 쿠키가 없는 손님으로 바꿔요. [문법] jars.guest가 없어 쿠키 없이 요청돼요. [작성 이유] 로그아웃 상태 규칙을 시험해요.
  who = 'guest';
  // [뜻/역할] 손님 북마크는 401인지 봐요. [문법] 상태 코드 비교. [작성 이유] 누가 찜했는지 알아야 해요.
  check('로그아웃 상태 북마크 거절', (await call('POST', `/api/projects/${id}/bookmark`)).status === 401);
  // [뜻/역할] 손님이 '내 북마크 목록'을 요청하면 401인지 봐요. [문법] 상태 코드 비교. [작성 이유] '내' 목록은 로그인해야 만들 수 있어요.
  check('로그아웃 상태 북마크 목록 거절', (await call('GET', '/api/projects?bookmarked=1')).status === 401);

  // ── 6. 동적 Open Graph 공유 미리보기 (`backend/src/og.js`) (3개 항목) ──
  // [뜻/역할] 작품 상세 HTML을 글자로 받는 짧은 함수예요. [문법] 인자 없는 async 화살표 함수. [작성 이유] 아래에서 두 번 써요.
  const og = async () => (await fetch(`${BASE}/project.html?id=${id}`)).text();
  // [뜻/역할] 작품 상세 HTML을 받아 둬요. [문법] 나중에 다시 대입하므로 let. [작성 이유] 미리보기 태그를 검사하려고요.
  let page = await og();
  // [뜻/역할] og:title과 <title>에 작품 제목이 들어갔는지 봐요. [문법] includes 두 개. [작성 이유] 카톡은 JS를 실행하지 않아 서버가 미리 넣어야 해요(→ backend/src/og.js).
  check('작품 페이지 og:title = 작품 제목', page.includes('<meta property="og:title" content="급식 레이더">') && page.includes('<title>급식 레이더 · PART</title>'));
  // [뜻/역할] .html 없는 /project 주소도 같은 미리보기인지 봐요. [문법] await 두 번. [작성 이유] 주소 복사 방식에 따라 .html이 빠질 수 있어요.
  check('확장자 없는 /project도 같은 미리보기', (await (await fetch(`${BASE}/project?id=${id}`)).text()).includes('content="급식 레이더"'));
  // [뜻/역할] 없는 작품 번호면 기본 미리보기(PART)인지 봐요. [문법] includes. [작성 이유] 지워진 작품 링크도 깨지지 않게요.
  check('없는 작품은 기본 미리보기', (await (await fetch(`${BASE}/project.html?id=999999`)).text()).includes('<meta property="og:title" content="PART'));

  // ── 7. 작품 신고 및 3명 누적 시 자동 숨김 처리 (8개 항목) ──
  // [뜻/역할] b로 바꿔요. [문법] 재대입. [작성 이유] b가 첫 신고자예요.
  who = 'b';
  // [뜻/역할] 공백뿐인 신고 이유는 400인지 봐요. [문법] 상태 코드 비교. [작성 이유] 이유 없는 장난 신고를 막아요.
  check('빈 신고 이유 거절', (await call('POST', `/api/projects/${id}/report`, { reason: ' ' })).status === 400);
  // [뜻/역할] 정상 신고가 성공하는지 봐요(신고 1명). [문법] 상태 코드 비교. [작성 이유] 이 이유 글은 관리자 검사에서 다시 써요.
  check('신고하기', (await call('POST', `/api/projects/${id}/report`, { reason: '광고 같아요' })).status === 200);
  // [뜻/역할] 같은 사람이 또 신고하면 409인지 봐요. [문법] 상태 코드 비교. [작성 이유] 혼자 세 번 신고해 숨기는 걸 막아요.
  check('같은 작품 두 번 신고 거절', (await call('POST', `/api/projects/${id}/report`, { reason: '또' })).status === 409);
  // [뜻/역할] 주인 a로 바꿔요. [문법] 재대입. [작성 이유] 자기 작품 신고를 시험해요.
  who = 'a';
  // [뜻/역할] 자기 작품 신고는 400인지 봐요. [문법] 상태 코드 비교. [작성 이유] 자기 신고는 의미가 없어요.
  check('내 작품은 신고 불가', (await call('POST', `/api/projects/${id}/report`, { reason: '테스트' })).status === 400);
  // [뜻/역할] c와 d에 대해 아래를 반복해요. [문법] for (const 변수 of 배열). [작성 이유] 같은 행동(가입→신고)을 두 번 하니까요.
  for (const n of ['c', 'd']) {
    // [뜻/역할] 행동하는 사람을 c(다음엔 d)로 바꿔요. [문법] 재대입. [작성 이유] 사람마다 다른 쿠키 병을 쓰게요.
    who = n;
    // [뜻/역할] c@test.com / d@test.com으로 가입해요(바로 로그인). [문법] 템플릿 문자열 + 문자열 더하기. [작성 이유] 신고는 로그인이 필요해요. '신고자c'는 뒤에서 관리자가 찾을 때 써요.
    await call('POST', '/api/signup', { studentNo: '10101', name: '홍길동', email: `${n}@test.com`, password: 'abcd1234', nickname: '신고자' + n });
    // [뜻/역할] c·d가 신고해서 신고자가 b, c, d 3명이 돼요. [문법] 결과를 검사하지 않는 요청. [작성 이유] 3명이면 자동 숨김 규칙을 일으키려고요(→ projects.js HIDE_AT).
    await call('POST', `/api/projects/${id}/report`, { reason: '이상해요 ' + n });
  }
  // [뜻/역할] 손님으로 바꿔요. [문법] 재대입. [작성 이유] 숨긴 작품이 남에게 어떻게 보이는지 봐요.
  who = 'guest';
  // [뜻/역할] 손님에겐 숨긴 작품이 404인지 봐요. [문법] 상태 코드 비교. [작성 이유] 3명 신고 즉시 가려야 해요.
  check('신고 3명이면 숨김: 남에겐 404', (await call('GET', `/api/projects/${id}`)).status === 404);
  // [뜻/역할] 전체 목록에 이 작품이 하나도 없는지 봐요. [문법] !some(...)은 '하나도 없음'. [작성 이유] 상세만 막고 목록에 보이면 반쪽 숨김이에요.
  check('숨긴 작품은 목록에서 빠짐', !(await call('GET', '/api/projects')).data.some((p) => p.id === id));
  // [뜻/역할] 작품 상세 HTML을 다시 받아요. [문법] page에 재대입. [작성 이유] 공유 미리보기도 숨겨졌는지 보려고요.
  page = await og();
  // [뜻/역할] 작품 제목이 없고 기본 미리보기만 있는지 봐요. [문법] !포함 && 포함. [작성 이유] 숨긴 작품이 카톡 미리보기로 퍼지지 않게요.
  check('숨긴 작품은 기본 미리보기', !page.includes('급식 레이더') && page.includes('<meta property="og:title" content="PART'));
  // [뜻/역할] 주인 a로 바꿔요. [문법] 재대입. [작성 이유] 주인은 숨긴 작품을 볼 수 있는지 봐요.
  who = 'a';
  // [뜻/역할] a가 자기 작품 상세를 요청해요. [문법] GET. [작성 이유] 아래 검사용이에요.
  r = await call('GET', `/api/projects/${id}`);
  // [뜻/역할] 주인에겐 200 + hidden:1이 오는지 봐요. [문법] SQLite는 참/거짓을 1/0으로 저장해요. [작성 이유] 주인은 왜 숨겨졌는지 알고 고칠 수 있어야 해요.
  check('주인은 숨긴 작품을 볼 수 있음', r.status === 200 && r.data.hidden === 1);

  // ── 8. 관리자 검토 · 숨김 해제 · 작품 삭제 · 회원 탈퇴 (11개 항목) ──
  // [뜻/역할] 일반 회원은 isAdmin:false인지 봐요. [문법] 응답 속성 비교. [작성 이유] 화면이 이 값으로 관리 메뉴를 보여 줄지 정해요.
  check('일반 회원은 isAdmin false', (await call('GET', '/api/me')).data.isAdmin === false);
  // [뜻/역할] 일반 회원이 관리 API를 부르면 403인지 봐요. [문법] 상태 코드 비교. [작성 이유] 메뉴만 숨기면 주소를 직접 쳐서 들어올 수 있어요.
  check('일반 회원은 관리 API 거절', (await call('GET', '/api/admin/reports')).status === 403);
  // [뜻/역할] 관리자 boss로 바꿔요. [문법] 재대입. [작성 이유] 관리자 기능을 시험해요.
  who = 'boss';
  // [뜻/역할] 관리자 이메일(ADMIN)로 가입해요. [문법] email: ADMIN 상수 사용. [작성 이유] 관리자는 ADMIN_EMAILS에 적힌 이메일로 가입한 회원이에요.
  r = await call('POST', '/api/signup', { studentNo: '10101', name: '홍길동', email: ADMIN, password: 'abcd1234', nickname: '관리자' });
  // [뜻/역할] 가입 응답과 내 정보 둘 다 isAdmin:true인지 봐요. [문법] && 두 조건. [작성 이유] 가입 직후·새로고침 후 모두 관리 메뉴가 보여야 해요.
  check('관리자 이메일은 isAdmin true', r.data.isAdmin === true && (await call('GET', '/api/me')).data.isAdmin === true);
  // [뜻/역할] 신고된 작품 목록을 받아요. [문법] GET. [작성 이유] 아래 검사용이에요.
  r = await call('GET', '/api/admin/reports');
  // [뜻/역할] 목록에서 우리 작품을 찾아요. [문법] find는 조건에 맞는 첫 칸. [작성 이유] 여러 작품 중 번호로 정확히 찾으려고요.
  const rep = r.data.find((x) => x.id === id);
  // [뜻/역할] 신고 3건·숨김 1·이유 글이 맞는지 봐요. [문법] && 네 조건. [작성 이유] 관리자는 몇 명이 왜 신고했는지 봐야 판단해요.
  check('신고 목록(건수·이유)', r.status === 200 && rep.reports === 3 && rep.hidden === 1 && rep.reasons.includes('광고 같아요'));
  // [뜻/역할] 관리자는 숨긴 작품을 열 수 있는지 봐요. [문법] 상태 코드 비교. [작성 이유] 내용을 봐야 판단할 수 있어요.
  check('관리자는 숨긴 작품을 볼 수 있음', (await call('GET', `/api/projects/${id}`)).status === 200);
  // [뜻/역할] 숨김 값 2는 400인지 봐요. [문법] 상태 코드 비교. [작성 이유] 0/1 말고 이상한 값이 DB에 들어가면 안 돼요.
  check('잘못된 숨김 값 거절', (await call('POST', `/api/admin/projects/${id}/hide`, { hidden: 2 })).status === 400);
  // [뜻/역할] 관리자가 숨김을 풀 수 있는지 봐요(hidden:0). [문법] 상태 코드 비교. [작성 이유] 잘못된 신고면 다시 보이게 해야 해요.
  check('관리자가 숨김 풀기', (await call('POST', `/api/admin/projects/${id}/hide`, { hidden: 0 })).status === 200);
  // [뜻/역할] 신고 기록을 지우면 성공하고 목록이 비는지 봐요. [문법] !배열.length는 0개일 때 참. [작성 이유] 기록이 남으면 한 명만 더 신고해도 다시 숨겨져요.
  check('신고 지우기', (await call('DELETE', `/api/admin/projects/${id}/reports`)).status === 200 && !(await call('GET', '/api/admin/reports')).data.length);
  // [뜻/역할] 관리 요약 숫자를 받아요. [문법] GET. [작성 이유] 아래 검사용이에요.
  r = await call('GET', '/api/admin/summary');
  // [뜻/역할] 회원 5명(a,b,c,d,boss)·작품 1개 이상·신고 0인지 봐요. [문법] >=는 크거나 같다. [작성 이유] 지금까지의 흐름과 숫자가 맞는지로 계산을 검증해요.
  check('관리 요약(회원·작품·신고 수)', r.status === 200 && r.data.users === 5 && r.data.projects >= 1 && r.data.reported === 0);
  // [뜻/역할] 관리자용 회원 목록을 받아요. [문법] GET. [작성 이유] 아래 검사용이에요.
  r = await call('GET', '/api/admin/users');
  // [뜻/역할] 목록에서 a를 찾아요. [문법] find. [작성 이유] a의 정보로 목록 내용을 검사해요.
  const ua = r.data.find((u) => u.id === aid);
  // [뜻/역할] 관리자에겐 a의 학번·이름·이메일·작품 수가 보이는지 봐요. [문법] && 다섯 조건. [작성 이유] 공개 프로필과 달리 관리자는 학생을 확인할 수 있어야 해요.
  check('회원 목록(학번·이름·이메일·작품 수)', r.status === 200 && ua.studentNo === '20203' && ua.name === '홍길순' && ua.email === 'smoke@test.com' && ua.projects >= 1);
  // [뜻/역할] 이름 '홍길순'으로 회원을 검색해요. [문법] 한글 인코딩. [작성 이유] 실명 검색 기능을 시험해요.
  r = await call('GET', '/api/admin/users?q=' + encodeURIComponent('홍길순'));
  // [뜻/역할] 결과가 a 한 명인지 봐요. [문법] && 두 조건. [작성 이유] 다른 회원은 모두 '홍길동'이라 섞이면 안 돼요.
  check('회원 검색(이름)', r.data.length === 1 && r.data[0].id === aid);
  // [뜻/역할] 학번 20203으로 1명이 나오는지 봐요. [문법] 결과 길이 비교. [작성 이유] 학번 검색도 돼야 해요.
  check('회원 검색(학번)', (await call('GET', '/api/admin/users?q=20203')).data.length === 1);
  // [뜻/역할] 검색어 %(주소에선 %25)와 _로는 아무도 안 나오는지 봐요. [문법] !길이. [작성 이유] SQL LIKE의 특수 기호라 그대로 두면 모든 회원이 검색돼요.
  check('검색어의 % · _ 는 글자 그대로', !(await call('GET', '/api/admin/users?q=%25')).data.length && !(await call('GET', '/api/admin/users?q=_')).data.length);
  // [뜻/역할] 관리자 자신의 번호를 기억해요. [문법] 응답에서 id. [작성 이유] 아래 자기 자신 내보내기 시도에 써요.
  const boss = (await call('GET', '/api/me')).data.id;
  // [뜻/역할] 관리자가 관리자(자신)를 내보내면 400인지 봐요. [문법] DELETE + 상태 코드. [작성 이유] 관리자가 사라지면 아무도 관리 화면에 못 들어가요.
  check('관리자는 관리자를 내보낼 수 없음', (await call('DELETE', `/api/admin/users/${boss}`)).status === 400);
  // [뜻/역할] 닉네임 '신고자c'로 검색해 c의 번호를 얻어요. [문법] 결과 첫 칸 id. [작성 이유] 내보내기 대상으로 c를 골랐어요.
  const victim = (await call('GET', '/api/admin/users?q=' + encodeURIComponent('신고자c'))).data[0].id;
  // [뜻/역할] c를 내보내면 성공하고 다시 검색해도 없는지 봐요. [문법] && + !길이. [작성 이유] 200만 오고 실제로 안 지워지는 버그를 잡아요.
  check('관리자가 회원 내보내기', (await call('DELETE', `/api/admin/users/${victim}`)).status === 200 && !(await call('GET', '/api/admin/users?q=' + encodeURIComponent('신고자c'))).data.length);
  // [뜻/역할] 없는 회원 내보내기는 404인지 봐요. [문법] 상태 코드 비교. [작성 이유] '없음'과 '성공'을 구분해야 해요.
  check('없는 회원 내보내기 404', (await call('DELETE', '/api/admin/users/99999')).status === 404);
  // [뜻/역할] 일반 회원 b로 바꿔요. [문법] 재대입. [작성 이유] 회원 목록 권한을 시험해요.
  who = 'b';
  // [뜻/역할] b가 관리자 회원 목록을 보면 403인지 봐요. [문법] 상태 코드 비교. [작성 이유] 학번·실명·이메일 목록이 새면 안 돼요.
  check('일반 회원은 회원 목록 거절', (await call('GET', '/api/admin/users')).status === 403);
  // [뜻/역할] 손님으로 바꿔요. [문법] 재대입. [작성 이유] 숨김을 푼 작품이 다시 보이는지 봐요.
  who = 'guest';
  // [뜻/역할] 숨김을 푼 작품이 손님에게 200인지 봐요. [문법] 상태 코드 비교. [작성 이유] 숨김 해제가 실제로 효과가 있어야 해요.
  check('숨김을 풀면 다시 보임', (await call('GET', `/api/projects/${id}`)).status === 200);
  // [뜻/역할] 주인 a로 바꿔요. [문법] 재대입. [작성 이유] 정리 단계(삭제·탈퇴)를 주인이 해요.
  who = 'a';
  // [뜻/역할] a가 자기 작품을 지우면 성공하는지 봐요. [문법] DELETE. [작성 이유] '남은 못 지우고 주인은 지운다'를 함께 지켜요.
  check('작품 삭제', (await call('DELETE', `/api/projects/${id}`)).status === 200);
  // [뜻/역할] 탈퇴 후 내 정보가 null인지 봐요. [문법] && 두 조건. [작성 이유] 탈퇴 뒤 예전 쿠키로 로그인 상태가 남으면 안 돼요.
  check('회원 탈퇴', (await call('DELETE', '/api/me')).status === 200 && (await call('GET', '/api/me')).data === null);

  // [뜻/역할] 통과 목록과 '모두 통과 (N개)'를 출력해요. [문법] join으로 줄바꿈 잇기. [작성 이유] 여기까지 오면 전부 통과예요. 개수는 직접 세서 항상 정확해요.
  console.log(steps.join('\n') + `\n\n모두 통과 (${steps.length}개)`);
}

// [뜻/역할] `main()`을 실행하고, 성공하든 실패하든 마지막(`finally`)에는 반드시 테스트 서버(`server.kill()`)를 끄고 임시 폴더(`persist`)를 깨끗이 지워요.
main()
  // [뜻/역할] 실패하면 '✗ 실패: 검사이름'을 찍고 종료 코드를 1로 해요. [문법] .catch, process.exitCode. [작성 이유] 종료 코드 1이어야 CI·배포가 멈춰요. exit() 대신 exitCode라 아래 정리가 끝까지 돌아요.
  .catch((e) => { console.error('✗ 실패:', e.message); process.exitCode = 1; })
  // [뜻/역할] 성공·실패 상관없이 서버를 끄고 임시 폴더를 지워요. [문법] .finally, rmSync(recursive·force). [작성 이유] 포트 8799를 붙잡거나 쓰레기 폴더가 남지 않게요.
  .finally(() => { server.kill(); fs.rmSync(persist, { recursive: true, force: true }); });
