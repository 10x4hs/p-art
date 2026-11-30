// ============================================================================
// [파일 개요] 백엔드 서버(Cloudflare Worker)의 시작점(엔트리 포인트)이에요.
// - `/api/*`, `/uploads/*`, `/shared/*`, `/project`, `/project.html` 요청만 이 파일로 들어와요.
// - 나머지 일반 HTML·CSS·JS 파일은 Cloudflare Static Assets가 `frontend/` 폴더에서 직접 빠르게 내려줘요(`wrangler.jsonc`의 `assets` 설정).
// [비유] 백화점 정문 안내 데스크예요. 손님(요청)이 오면 신분증(세션 쿠키)을 확인한 뒤, 회원 창구(`auth.js`), 작품 창구(`projects.js`), 관리자 창구(`admin.js`), 사진 창고(`R2`) 중 알맞은 곳으로 안내해 줘요.
// ============================================================================

// [뜻/역할] Cloudflare Workers 환경에 최적화된 가벼운 웹 프레임워크 Hono를 불러와요.
// [문법] ES 모듈(`import { 이름 } from '패키지'`) 문법이에요.
// [작성 이유] Node.js 전용인 Express는 Cloudflare Workers에서 바로 돌아가지 않기 때문에, 표준 Web API(Request/Response) 기반인 Hono를 사용해요.
import { Hono } from 'hono';

// [뜻/역할] 서버와 프론트엔드가 함께 쓰는 작품 분야(카테고리) 목록 JSON 파일을 불러와요.
// [문법] JSON 파일을 바로 `import`하면 배열 데이터(`["웹·앱", "게임", ...]`)로 들어와요.
// [작성 이유] 분야 목록을 한 곳(`shared/categories.json`)에만 적어 두고 서버 검사와 화면 표시 양쪽에서 똑같이 쓰기 위해서예요.
import CATS from '../../shared/categories.json';

// [뜻/역할] 요청 쿠키(`sid`)를 읽어 로그인한 사용자 번호(`uid`)를 찾아 주는 미들웨어를 불러와요.
// [문법] 같은 폴더(`./`)의 `session.js`에서 `loadSession` 함수를 가져와요.
// [작성 이유] 모든 API 요청이 실행되기 전에 "지금 요청한 사람이 누구인지" 먼저 파악하기 위해서예요.
import { loadSession } from './session.js';

// [뜻/역할] 회원(`auth`), 작품(`projects`), 관리자(`admin`) 라우터와 작품 공유 미리보기(`projectPage`) 함수를 불러와요.
// [문법] `export default`로 내보낸 라우터는 중괄호 없이, `export async function`으로 내보낸 함수는 중괄호(`{ projectPage }`)로 가져와요.
// [작성 이유] 모든 API 코드를 한 파일에 몰아넣으면 너무 길어지므로, 역할별로 파일을 깔끔하게 나누어 관리하기 위해서예요.
import auth from './routes/auth.js';
// [뜻/역할] 작품 API 묶음(목록·상세·등록·수정·삭제·응원·북마크·감상·신고)을 가져와요. · [문법] projects.js가 `export default`로 내보내서 중괄호 없이 받아요. · [작성 이유] 가장 큰 기능이라 파일을 따로 나눠 관리해요.
import projects from './routes/projects.js';
// [뜻/역할] 관리자 전용 API 묶음(신고 목록·숨김·회원 관리)을 가져와요. · [문법] admin.js의 `export default`를 중괄호 없이 받아요. · [작성 이유] 관리자 기능을 한 파일에 모아, 그 파일 첫머리 검문소 하나로 전부 지키려고요.
import admin from './routes/admin.js';
// [뜻/역할] 공유 미리보기(OG 태그) 함수 `projectPage`를 가져와요. · [문법] og.js가 이름 붙여 내보내서(`export async function`) 중괄호로 받아요. · [작성 이유] 아래 `/project`, `/project.html` 주소에 연결하려고요.
import { projectPage } from './og.js';

// [뜻/역할] Hono 서버 앱 인스턴스를 하나 새로 만들어요.
// [문법] `new Hono()` 생성자를 호출해 `app` 상수에 담아요.
// [작성 이유] 이 `app`에 미들웨어와 주소별 처리 함수(라우트)를 하나씩 등록하기 위해서예요.
const app = new Hono();

// [뜻/역할] `/api/`로 시작하는 모든 요청 앞에서 `loadSession`을 먼저 실행해요.
// [문법] `app.use(경로패턴, 미들웨어함수)`는 해당 경로로 들어오는 모든 HTTP 메서드(GET/POST/PUT/DELETE)에 공통 작업을 걸어 줘요.
// [작성 이유] 각 API마다 쿠키를 읽는 코드를 반복해서 쓰지 않고, 한 곳에서 로그인 여부를 확인해 `c.get('uid')`에 넣어 두기 위해서예요.
app.use('/api/*', loadSession);

// [뜻/역할] 서버가 정상적으로 살아 있는지 확인하는 헬스 체크(Health Check) 주소예요.
// [문법] `app.get(경로, (c) => c.json(객체))`는 GET 요청에 대해 JSON 응답(`{"ok":true}`)을 돌려줘요.
// [작성 이유] 자동화 테스트(`scripts/smoke-test.js`)나 배포 직후 서버가 제대로 켜졌는지 빠르게 확인하기 위해서예요.
app.get('/api/health', (c) => c.json({ ok: true }));

// [뜻/역할] 회원 관련 API(`/api/signup`, `/api/login`, `/api/logout`, `/api/me`, `/api/users/:id`)를 연결해요.
// [문법] `app.route(앞경로, 하위라우터)`는 하위 라우터 안의 주소들 앞에 `/api`를 붙여서 등록해 줘요.
// [작성 이유] `auth.js` 안에서는 `/login`, `/signup`처럼 짧게 적고 실제 주소는 `/api/login`이 되도록 깔끔하게 묶기 위해서예요.
app.route('/api', auth);

// [뜻/역할] 작품 관련 API(`/api/projects`, `/api/projects/:id`, 응원, 북마크, 감상, 신고)를 연결해요.
// [문법] `projects.js`에 정의된 모든 라우트를 `/api/projects` 아래에 붙여요.
// [작성 이유] 작품과 관련된 모든 기능을 `/api/projects` 경로 아래로 통일하기 위해서예요.
app.route('/api/projects', projects);

// [뜻/역할] 관리자 전용 API(`/api/admin/reports`, 숨김 처리 등)를 연결해요.
// [문법] `admin.js` 라우터를 `/api/admin` 경로 아래에 붙여요.
// [작성 이유] 관리자 기능만 따로 모아 두고, `admin.js` 첫머리의 관리자 권한 검문소를 거치게 하기 위해서예요.
app.route('/api/admin', admin);

// [뜻/역할] 작품 상세 페이지(`/project`, `/project.html`) 요청이 오면 그 작품의 제목·소개·첫 사진을 Open Graph 메타 태그에 채워 보내요(`og.js`).
// [문법] `/project`와 `/project.html` 두 주소 모두 `projectPage` 핸들러로 연결해요.
// [작성 이유] 카카오톡·디스코드·슬랙 같은 메신저에 링크를 공유할 때, 메신저 봇은 자바스크립트를 실행하지 않으므로 서버가 HTML의 `<meta property="og:...">` 태그를 미리 바꿔 줘야 예쁜 미리보기 카드가 뜨기 때문이에요.
app.get('/project', projectPage);
// [뜻/역할] `/project.html?id=번호` 요청도 같은 미리보기 함수가 처리해요. · [문법] 바로 위 줄과 같은 `app.get(주소, 함수)`예요. · [작성 이유] 사이트 안 링크는 보통 .html이 붙은 모양이라, 두 주소를 다 등록해야 어느 쪽으로 공유해도 카드가 떠요.
app.get('/project.html', projectPage);

// [뜻/역할] 프론트엔드 화면에서도 서버와 똑같은 분야 목록을 쓸 수 있도록 자바스크립트 파일 형태로 내려줘요.
// [문법] `JSON.stringify(CATS)`로 배열을 문자열로 바꾼 뒤 `window.CATS = [...];` 코드로 감싸서 `text/javascript` 타입으로 응답해요.
// [작성 이유] HTML 파일마다 분야 목록을 복사해 넣지 않고 `<script src="/shared/categories.js"></script>` 한 줄로 최신 목록을 받아 쓰기 위해서예요.
app.get('/shared/categories.js', (c) =>
  // [뜻/역할] `window.CATS = ["웹사이트", …];` 한 줄짜리 자바스크립트를 200(성공)으로 보내요. · [문법] `c.body(내용, 상태, 헤더)`, 백틱 안 `${}`는 값 끼우기, `JSON.stringify`는 배열을 글자로 바꾸기예요. · [작성 이유] charset=utf-8이 없으면 한글이 깨질 수 있고, no-cache라야 목록을 고쳤을 때 옛 목록이 남지 않아요.
  c.body(`window.CATS = ${JSON.stringify(CATS)};`, 200, { 'Content-Type': 'text/javascript; charset=utf-8', 'Cache-Control': 'no-cache' }));

// [뜻/역할] R2 버킷(`c.env.IMAGES`)에 저장된 작품 사진을 꺼내 브라우저에 보내 줘요.
// [문법]
// - `:key`는 URL 경로 파라미터이고 `c.req.param('key')`로 값을 꺼내요.
// - `c.env.IMAGES.get(key)`로 R2에서 파일 객체를 가져오고, 없으면 `c.notFound()`(404)를 돌려줘요.
// - 있으면 `obj.body`(스트림)와 원래 이미지 타입(`contentType`), 1년(`31536000`초) 캐시 헤더를 붙여 응답해요.
// [작성 이유] 사진을 올릴 때마다 새 무작위 UUID 키를 쓰므로 같은 키의 사진 내용은 절대 바뀌지 않아요(`immutable`). 그래서 브라우저와 CDN이 1년 동안 캐시하게 해 속도를 높이고 비용을 아껴요.
app.get('/uploads/:key', async (c) => {
  // [뜻/역할] 주소의 `:key` 값으로 R2 사진 창고(IMAGES)에서 파일을 찾아요. 없으면 null이에요. · [문법] `c.req.param('key')`는 주소 조각, `c.env.IMAGES`는 wrangler.jsonc의 R2 바인딩, `await`는 다 찾을 때까지 기다리기예요. · [작성 이유] await가 없으면 결과 대신 "아직 안 끝난 약속(Promise)"이 담겨 다음 검사가 틀려져요.
  const obj = await c.env.IMAGES.get(c.req.param('key'));
  // [뜻/역할] 사진이 없으면 404 응답을 보내고 끝내요. · [문법] `!obj`는 "없으면", `return`은 즉시 끝내기, `c.notFound()`는 Hono가 준비한 404 응답이에요. · [작성 이유] 이 검사가 없으면 없는 물건의 .body를 읽다가 500 에러가 나요.
  if (!obj) return c.notFound();
  // [뜻/역할] 사진 내용(스트림)에 원래 사진 종류와 1년 캐시 꼬리표를 붙여 보내요. · [문법] `?.`는 없으면 에러 대신 undefined, `||`는 기본값(image/jpeg), max-age=31536000은 365일(초)이에요. · [작성 이유] 사진 키는 올릴 때마다 새 UUID라 같은 키의 내용은 절대 안 바뀌어서, 오래 저장해도 안전하고 빨라져요.
  return c.body(obj.body, 200, { 'Content-Type': obj.httpMetadata?.contentType || 'image/jpeg', 'Cache-Control': 'public, max-age=31536000, immutable' });
}); // [뜻/역할] 사진 창구 함수 끝 · [문법] }는 함수 끝, )는 app.get( 끝 · [작성 이유] 괄호 짝이 맞아야 파일이 실행돼요

// [뜻/역할] 서버 어디서든 에러(`throw`)가 발생했을 때 한곳에서 받아서 일관된 JSON 모양(`{ error: "..." }`)으로 응답하는 공통 에러 처리기예요.
// [문법] `app.onError((err, c) => ...)`는 라우트 안에서 던져진 모든 예외를 잡아요.
// [작성 이유]
// - 우리가 의도적으로 던진 입력 오류(`bad('메시지', 400)`)는 `err.status`가 있으므로 그 상태 코드와 친절한 안내 문구를 그대로 보내요.
// - 예상치 못한 서버 버그는 `console.error(err)`로 서버 로그에만 남기고, 사용자에게는 내부 구조가 노출되지 않도록 안전한 500 안내 문구를 보내기 위해서예요.
app.onError((err, c) => {
  // [뜻/역할] 에러에 status가 있으면 그 번호와 메시지로 `{ error }` JSON을 보내요. · [문법] `c.json(객체, 상태코드)`, `err.message`는 new Error(글)에 넣은 글이에요. · [작성 이유] status가 붙은 에러는 util.js의 bad()로 일부러 던진 안내라 사용자에게 보여 줘도 안전해요.
  if (err.status) return c.json({ error: err.message }, err.status);
  // [뜻/역할] 예상 못 한 에러의 자세한 내용을 서버 로그에 남겨요. · [문법] `console.error(값)`은 에러 로그 출력이에요. · [작성 이유] wrangler.jsonc에서 observability를 켜 둬서 Cloudflare 대시보드에서 원인을 찾을 수 있어요.
  console.error(err);
  // [뜻/역할] 사용자에게는 친절한 안내 문장만 500(서버 오류)으로 보내요. · [문법] 위와 같은 `c.json(객체, 500)`이에요. · [작성 이유] 진짜 에러 내용(경로·SQL 등)을 밖에 보여 주면 해커에게 서버 구조 힌트가 돼요.
  return c.json({ error: '서버에서 문제가 생겼어요. 잠시 후 다시 해 주세요' }, 500);
}); // [뜻/역할] 공통 에러 처리기 끝 · [문법] }는 함수 끝, )는 app.onError( 끝 · [작성 이유] 괄호 짝 맞추기예요

// [뜻/역할] 완성된 Hono 앱을 Cloudflare Workers 런타임이 실행할 수 있도록 기본 내보내기(export)해요.
// [문법] `export default app;`
// [작성 이유] Cloudflare Workers는 시작 파일이 `export default`한 객체의 `fetch` 핸들러를 호출해 요청을 처리하기 때문이에요.
export default app;
