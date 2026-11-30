// ============================================================================
// [파일 개요] 모든 화면(HTML 파일 9개)이 공통으로 불러와 쓰는 프론트엔드 만능 도구 상자예요.
// - DOM 요소 찾기(`$`, `$$`), XSS 방지 이스케이프(`esc`), 서버 API 통신(`api`),
//   밝은/어두운 테마 전환(`setTheme`), 상단 내비게이션 바·하단 푸터 그리기(`nav`),
//   토스트 알림(`toast`), 클립보드 복사(`copyText`), 작품 카드 렌더링(`card`),
//   ▲ 응원 클릭 처리, 검색·정렬·분야 필터(`filters`), 단계별 로그인·가입 폼(`stepForm`)이 들어 있어요.
// - 분야 목록(`window.CATS`)은 이 파일보다 먼저 실행되는 `/shared/categories.js`가 채워 줘요.
// [비유] 모든 전시실(페이지)에 공통으로 비치된 조명 스위치·안내판·작품 액자 틀·무전기 모음이에요.
// ============================================================================

// [뜻/역할] CSS 선택자로 HTML 요소 하나(`$`) 또는 여러 개를 배열로(`$$`) 찾아 주는 짧은 별명 함수예요.
// [문법] `el.querySelector(s)`는 첫 번째 요소 하나를, `[...el.querySelectorAll(s)]`는 찾은 NodeList를 진짜 배열로 펼쳐 돌려줘요.
// [작성 이유] 매번 긴 `document.querySelector(...)`를 치지 않고 `$('#nav')`처럼 짧고 읽기 쉽게 쓰기 위해서예요.
const $ = (s, el = document) => el.querySelector(s);
// [뜻/역할] 조건에 맞는 요소를 전부 배열로 찾아요 · [문법] [...NodeList]로 진짜 배열로 펼쳐요 · [작성 이유] forEach·map을 바로 쓰려고요
const $$ = (s, el = document) => [...el.querySelectorAll(s)];

// [뜻/역할] 사용자가 입력한 글자(제목·소개·닉네임·감상 등)를 HTML에 끼워 넣기 전에 특수기호(`&`, `<`, `>`, `"`, `'`)를 안전한 문자(HTML 엔티티)로 바꿔 주는 함수예요.
// [문법] 정규식 `/[&<>"']/g`로 5가지 위험 기호를 모두 찾아 대응표 객체에서 바꾼 글자로 치환해요.
// [작성 이유] 누군가 작품 제목이나 댓글에 `<script>악성코드</script>`를 적어 올렸을 때, 다른 사람 브라우저에서 그 코드가 실행되는 해킹(XSS 공격)을 완벽히 막기 위해서예요.
const esc = (s = '') => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

// [뜻/역할] 현재 브라우저 주소창의 쿼리 스트링(`?id=3&sort=hot`)에서 원하는 이름(`k`)의 값을 꺼내요.
// [문법] `new URLSearchParams(location.search).get(k)` 내장 웹 API를 사용해요.
// [작성 이유] `/project.html?id=3`에서 작품 번호 `3`을 쉽게 읽기 위해서예요.
const param = (k) => new URLSearchParams(location.search).get(k);

// [뜻/역할] 사진을 올리지 않은 작품에 대신 보여 줄 기본 대표 이미지 경로예요.
const FALLBACK_IMG = '/img/hero.jpg';

// [뜻/역할] 작품 번호(`id`)를 받아 공유할 전체 웹 주소(`https://.../project.html?id=번호`)를 만들고(`pageUrl`), 로그인이 필요할 때 원래 보던 페이지 주소(`?next=...`)를 달아 로그인 화면으로 보내는(`toLogin`) 함수예요.
// [문법] `encodeURIComponent`로 현재 경로와 쿼리를 안전하게 인코딩해 `?next=` 뒤에 붙여요.
// [작성 이유] 응원이나 북마크를 누르다 로그인 화면으로 갔을 때, 로그인 직후 원래 보던 작품 페이지로 자동 복귀시켜 주기 위해서예요.
const pageUrl = (id) => `${location.origin}/project.html?id=${id}`;
// [뜻/역할] 지금 주소를 next로 달아 로그인 화면으로 보내요 · [문법] location.href에 대입하면 이동, encodeURIComponent가 ?·& 기호를 안전하게 바꿔요 · [작성 이유] 로그인 뒤 보던 곳으로 돌아오게 하려고요
const toLogin = () => (location.href = '/login.html?next=' + encodeURIComponent(location.pathname + location.search));

// [뜻/역할] 백엔드 서버(`/api/...`)에 요청을 보내고 JSON 응답을 받아 오는 공통 통신 함수예요.
// [문법]
// - `body instanceof FormData`: 사진 파일이 담긴 `FormData`는 브라우저가 자동으로 멀티파트 경계선(`boundary`) 헤더를 붙여야 하므로 `Content-Type`을 직접 지정하지 않고 그대로 넘겨요.
// - 일반 객체 `body`는 `JSON.stringify(body)`로 문자열로 바꾸고 `'Content-Type': 'application/json'` 헤더를 붙여요.
// - 응답이 실패(`!res.ok`)하면 서버가 보낸 `data.error` 문구와 상태 코드(`res.status`)를 담은 `Error`를 던져요(`throw`).
// [작성 이유] 모든 페이지에서 `fetch`·JSON 변환·에러 처리를 중복 작성하지 않고 `await api('/api/projects')` 한 줄로 깔끔하게 쓰기 위해서예요.
async function api(url, method = 'GET', body) {
  // [뜻/역할] fetch 설정 상자를 만들어요 · [문법] { method }는 { method: method }의 줄임 · [작성 이유] 아래에서 body·headers를 덧붙이려고요
  const opts = { method };
  // [뜻/역할] 사진 폼(FormData)은 그대로 보내요 · [문법] instanceof로 종류를 확인해요 · [작성 이유] Content-Type을 직접 쓰면 boundary가 빠져 서버가 파일을 못 읽어요
  if (body instanceof FormData) opts.body = body;
  // [뜻/역할] 일반 객체는 JSON 글자로 바꿔 보내요 · [문법] JSON.stringify + JSON 헤더 · [작성 이유] 네트워크로는 글자만 보낼 수 있고, 서버가 헤더로 JSON인지 알아봐요
  else if (body) { opts.headers = { 'Content-Type': 'application/json' }; opts.body = JSON.stringify(body); }
  // [뜻/역할] 서버에 요청하고 응답을 기다려요 · [문법] await fetch(주소, 설정) · [작성 이유] 같은 사이트 주소라 로그인 쿠키가 자동으로 같이 가요
  const res = await fetch(url, opts);
  // [뜻/역할] 응답을 JSON으로 풀고, 실패하면 빈 객체를 써요 · [문법] .catch(() => ({})) · [작성 이유] 서버가 HTML 에러 페이지를 보내도 멈추지 않게 하려고요
  const data = await res.json().catch(() => ({}));
  // [뜻/역할] 실패 응답이면 서버 문구와 상태 코드를 담은 에러를 던져요 · [문법] res.ok, new Error, throw · [작성 이유] fetch는 404·500에도 에러를 안 내서 직접 던져야 catch로 잡을 수 있어요
  if (!res.ok) { const e = new Error(data.error || '잠시 후 다시 해 주세요'); e.status = res.status; throw e; }
  // [뜻/역할] 성공한 데이터를 돌려줘요 · [문법] return · [작성 이유] 부르는 쪽은 응답 객체가 아니라 진짜 데이터만 필요해요
  return data;
}

// [뜻/역할] 화면을 밝은 테마(`light = true`) 또는 어두운 테마(`light = false`)로 바꾸고 브라우저 저장소(`localStorage`)에 기억해 둬요.
// [문법] `<html>` 태그(`document.documentElement`)에 `.light` 클래스를 토글하고, 상단 테마 버튼(`#themeBtn`) 아이콘을 달(`☾`)이나 해(`☀`)로 바꿔요.
// [작성 이유] 사용자가 다른 페이지로 이동하거나 새로고침해도 내가 고른 테마가 그대로 유지되게 하기 위해서예요(사파리 시크릿 모드 등에서 `localStorage`가 막혀도 에러가 안 나게 `try`로 감쌌어요).
function setTheme(light) {
  // [뜻/역할] <html>에 light 클래스를 붙이거나 떼요 · [문법] classList.toggle(이름, 참/거짓) · [작성 이유] style.css의 :root.light가 색 변수를 한 번에 바꿔요
  document.documentElement.classList.toggle('light', light);
  // [뜻/역할] 고른 테마를 브라우저에 저장해요 · [문법] localStorage.setItem, 비어 있는 catch {} · [작성 이유] 다음에 열 때 각 HTML <head>의 작은 스크립트가 이 값을 읽어요
  try { localStorage.setItem('theme', light ? 'light' : 'dark'); } catch {}
  // [뜻/역할] 테마 버튼을 찾아요 · [문법] $('#id') · [작성 이유] 아이콘과 설명을 바꾸려고요
  const b = $('#themeBtn');
  // [뜻/역할] 버튼 아이콘(☾/☀)과 낭독기 설명을 바꿔요 · [문법] if (b)로 버튼이 있을 때만 · [작성 이유] 메뉴가 없는 로그인 화면에서도 에러가 안 나게 해요
  if (b) { b.textContent = light ? '☾' : '☀'; b.setAttribute('aria-label', light ? '어두운 화면으로' : '밝은 화면으로'); }
}

// [뜻/역할] 모든 페이지의 상단 메뉴 바(`#nav`)와 하단 바닥글(`#foot`)을 그리고, 현재 로그인한 사용자 정보(비로그인이면 `null`)를 돌려줘요.
// [문법]
// - `await api('/api/me').catch(() => null)`로 로그인 상태를 확인해요.
// - 로그인한 경우 닉네임과 내 프로필 링크를 보여 주고, 관리자(`user.isAdmin`)이면 `'관리'`(`/admin.html`) 링크를 추가로 표시해요.
// - 비로그인 상태면 `Login`과 `Sign up` 링크를 보여 줘요.
// [작성 이유] 9개 HTML 파일마다 똑같은 메뉴 바와 푸터 코드를 복사해 넣지 않고, 이 함수 하나로 일관되게 관리하기 위해서예요.
async function nav() {
  // [뜻/역할] 빈 #foot 자리를 <footer>로 통째로 바꿔요(아래 4줄이 한 문장) · [문법] outerHTML은 요소 자신까지 바꾸고, 백틱 템플릿 문자열은 여러 줄 HTML을 그대로 써요 · [작성 이유] 9개 화면의 바닥글을 한곳에서 관리하고, 서버 응답이 필요 없어 먼저 그려요
  //   줄별 설명: ① footer 시작(.wrap 가운데 정렬 + .foot 윗선) ② 서비스 이름 문장(PART만 진한 색) ③ 사진 출처 표기 ④ </footer>로 닫고 문장 끝
  $('#foot').outerHTML = `<footer class="wrap foot">
  <p><b style="color:var(--ink);font-weight:500">PART</b> — Project + Art, 우리 학교 학생 작품 전시관</p>
  <p>사진: Unsplash, StockSnap, rawpixel (CC0)</p>
</footer>`;
  // [뜻/역할] 로그인했으면 내 정보, 아니면 null을 받아요 · [문법] api(...).catch(() => null) · [작성 이유] 서버도 비로그인에 null을 주고(auth.js /me), 네트워크 오류도 null로 맞춰 메뉴가 멈추지 않게 해요
  const user = await api('/api/me').catch(() => null);
  // [뜻/역할] 지금 밝은 테마인지 확인해요 · [문법] classList.contains · [작성 이유] 테마 버튼 아이콘을 처음부터 맞게 그리려고요
  const light = document.documentElement.classList.contains('light');
  // [뜻/역할] 빈 #nav 자리를 진짜 <nav> 메뉴로 바꿔요(아래 12줄이 한 문장) · [문법] 템플릿 문자열 안 ${조건 ? A : B}로 로그인 여부에 따라 내용이 달라져요 · [작성 이유] 모든 화면의 메뉴를 한 함수로 그려요
  //   줄별 설명: ① <nav> 시작(알약 메뉴 + 유리) ② 로고 링크(P 가늘게·ART 강조색) ③ 로그인 영역 시작 ④ 로그인: 관리자면 '관리' + 내 닉네임(esc로 안전하게) ⑤ 비로그인: Login·Sign up
  //   ⑥ 이동 링크 묶음 시작 ⑦ 전시관 ⑧ 사용법(/#how) ⑨ 묶음 끝 ⑩ 테마 버튼(아이콘·aria-label) ⑪ 내 작품 걸기 버튼 ⑫ </nav>로 닫고 문장 끝
  $('#nav').outerHTML = `<nav class="nav glass" id="nav" aria-label="PART 메뉴">
    <a class="logo" href="/" aria-label="PART 처음으로" style="text-decoration:none"><span class="wm"><span class="p">P</span><span class="art">ART</span></span></a>
    <div class="auth">${user
      ? `${user.isAdmin ? '<a class="auth-link" href="/admin.html">관리</a>' : ''}<a class="auth-link nav-me" href="/profile.html?id=${user.id}">${esc(user.nickname)}</a>`
      : `<a class="auth-link" href="/login.html">Login</a><a class="auth-link" href="/signup.html">Sign up</a>`}</div>
    <div class="nav-links">
      <a class="nav-link" href="/works.html">전시관</a>
      <a class="nav-link" href="/#how">사용법</a>
    </div>
    <button class="theme-btn" id="themeBtn" type="button" aria-label="${light ? '어두운 화면으로' : '밝은 화면으로'}">${light ? '☾' : '☀'}</button>
    <a class="btn btn-hot" href="/edit.html">내 작품 걸기</a>
  </nav>`;
  // [뜻/역할] 테마 버튼을 누르면 반대 테마로 바꿔요 · [문법] onclick = 함수, ! 로 참/거짓 뒤집기 · [작성 이유] 버튼이 방금 새로 만들어져서 만든 뒤에 연결해야 해요
  $('#themeBtn').onclick = () => setTheme(!document.documentElement.classList.contains('light'));
  // [뜻/역할] 로그인 정보를 돌려줘요 · [문법] async 함수의 return 값은 await nav()로 받아요 · [작성 이유] 다른 페이지가 로그인 여부를 다시 묻지 않게 하려고요
  return user;
}

// [뜻/역할] 화면 아래쪽 중앙에 1.9초 동안 부드럽게 떴다가 사라지는 작은 알림창(토스트)을 띄워요.
// [문법] `#toast` 요소가 없으면 처음 한 번 만들어서 `document.body`에 붙이고, `setTimeout`으로 1900밀리초 뒤에 `.hide` 클래스를 붙여 숨겨요.
// [작성 이유] 브라우저 기본 `alert()` 창은 화면을 멈추고 디자인도 투박하므로, 전시관 분위기에 어울리는 유리 질감(`.glass`) 알림을 보여 주기 위해서예요.
// [뜻/역할] 숨김 예약 번호를 기억할 변수 · [문법] let, 함수 밖에 둬서 값이 계속 유지돼요 · [작성 이유] 연달아 띄울 때 이전 예약을 취소하려고요
let toastTimer;
function toast(msg) {
  // [뜻/역할] 이미 만든 토스트가 있는지 찾아요 · [문법] 없으면 null · [작성 이유] 알림 요소를 하나만 재사용하려고요
  let t = $('#toast');
  // [뜻/역할] 없으면 div#toast를 만들어 body 끝에 붙여요 · [문법] createElement, role=status · [작성 이유] 낭독기가 알림 글을 읽어 주게 하려고요
  if (!t) { t = document.createElement('div'); t.id = 'toast'; t.className = 'toast glass'; t.setAttribute('role', 'status'); document.body.append(t); }
  // [뜻/역할] 글을 넣고 보이게 해요 · [문법] textContent는 HTML로 해석하지 않아요, hide 클래스 제거 · [작성 이유] 서버 문구도 안전하게 보여 주려고요
  t.textContent = msg; t.classList.remove('hide');
  // [뜻/역할] 이전 숨김 예약을 취소해요 · [문법] clearTimeout · [작성 이유] 새 알림이 일찍 사라지지 않게 하려고요
  clearTimeout(toastTimer);
  // [뜻/역할] 1.9초 뒤 숨기도록 예약해요 · [문법] setTimeout(함수, 밀리초) · [작성 이유] 알림이 저절로 사라져 화면을 가리지 않게 해요(CSS에 애니메이션은 없어서 바로 사라져요)
  toastTimer = setTimeout(() => t.classList.add('hide'), 1900);
}

// [뜻/역할] 전달받은 글자(`text`)를 클립보드에 복사하고 성공 토스트(`ok`)를 띄워 줘요.
// [문법] `navigator.clipboard.writeText(text)` 비동기 함수를 호출해요.
// [작성 이유] 작품 주소 공유 버튼과 홍보 키트 문구 복사 버튼에서 공통으로 사용하기 위해서예요.
async function copyText(text, ok) {
  // [뜻/역할] 클립보드에 복사하고 성공 알림을 띄워요 · [문법] await navigator.clipboard.writeText · [작성 이유] 복사가 끝난 뒤에 알려야 거짓 안내가 안 돼요
  try { await navigator.clipboard.writeText(text); toast(ok); }
  // [뜻/역할] 복사가 막히면 직접 선택하라고 알려요 · [문법] 변수 없는 catch · [작성 이유] https가 아니거나 권한이 막히면 실패할 수 있어요
  catch { toast('복사가 막혀 있어요. 글자를 직접 선택해 주세요'); }
}

// [뜻/역할] 작품이 등록된 지 24시간(86,400,000밀리초) 이내인지 확인(`isNew`), 대표 사진 주소 결정(`imgOf`), 만든 사람 표기 결정(`makerOf`)을 해 주는 작은 도우미 함수들이에요.
// [문법] SQLite의 UTC 시각 문자열(`YYYY-MM-DD HH:MM:SS`) 중간 공백을 `'T'`로 바꾸고 끝에 `'Z'`(UTC 표시)를 붙여 `new Date(...)`로 정확히 읽어요.
// [작성 이유] 방금 올린 따끈따끈한 작품에 `New` 배지를 달아 주고, 사진을 안 올렸으면 기본 사진(`FALLBACK_IMG`)을, 만든 사람 칸을 비웠으면 작성자 닉네임(`p.author`)을 대신 보여 주기 위해서예요.
// [문법 보충] 'YYYY-MM-DD HH:MM:SS'에 T와 Z를 붙여 UTC로 읽고, 86400000밀리초 = 24시간 · [작성 이유] Z가 없으면 한국 시간으로 잘못 읽어 9시간 어긋나요
const isNew = (p) => Date.now() - new Date(p.created_at.replace(' ', 'T') + 'Z').getTime() < 86400000;
// [뜻/역할] 첫 사진, 없으면 기본 사진 주소 · [문법] 빈 배열의 [0]은 undefined라 || 오른쪽이 선택돼요 · [작성 이유] 깨진 그림 대신 기본 그림을 보여 주려고요
const imgOf = (p) => p.images[0] || FALLBACK_IMG;
// [뜻/역할] 만든 사람 칸, 비었으면 올린 사람 닉네임 · [문법] '' || 값 · [작성 이유] 모둠 이름을 따로 적을 수도, 비워 둘 수도 있게 하려고요
const makerOf = (p) => p.maker || p.author;

// [뜻/역할] 삼각형 모양의 '▲ 응원' 버튼 HTML 문자열을 만들어 돌려줘요.
// [문법] `data-cheer="${p.id}"`에 작품 번호를, `aria-pressed="${p.liked}"`에 내가 이미 응원했는지 여부를 넣고, `wide`가 참이면 상세 페이지용 넓은 캡슐 버튼(`.up-wide`)으로 만들어요.
// [작성 이유] 작품 목록 카드와 작품 상세 페이지 양쪽에서 똑같은 응원 버튼을 그리되 크기만 다르게 재사용하기 위해서예요.
// [문법 보충] path d='M8 2.5 L14.5 11.5 H1.5 Z'는 위를 향한 삼각형, aria-pressed 값은 CSS .up[aria-pressed=true]가 색칠하는 기준 · [작성 이유] 상태를 속성 하나로 두면 화면과 낭독기가 어긋나지 않아요
const upBtn = (p, wide) => `<button class="up${wide ? ' up-wide' : ''}" data-cheer="${p.id}" aria-pressed="${p.liked}" aria-label="${esc(p.title)} 응원하기, 지금 ${p.likes}개"><svg viewBox="0 0 16 16" aria-hidden="true"><path d="M8 2.5 L14.5 11.5 H1.5 Z"></path></svg><b>${p.likes}</b>${wide ? '응원' : ''}</button>`;

// [뜻/역할] 작품 객체(`p`) 하나를 받아 전시관 액자 모양의 카드(`<article class="card">`) HTML로 변환해요.
// [문법]
// - 모든 사용자 입력값(`title`, `summary`, `url`, `maker` 등)은 `esc()`로 감싸서 넣어요.
// - 상태에 따라 오른쪽 위 배지(`.card-top`)에 `'숨김'`(`p.hidden`), `'비공개'`(`!p.is_public`), 또는 `'New'`(`isNew(p)`)를 표시해요.
// [작성 이유] 홈, 전시관, 프로필, 홍보 키트 페이지가 모두 이 함수 하나로 작품 카드를 똑같이 그려 내기 위해서예요.
function card(p) {
  // [뜻/역할] 카드 HTML 글자를 돌려줘요(아래 9줄이 한 문장) · [문법] return 뒤 템플릿 문자열, 사용자 글자는 모두 esc() · [작성 이유] 여러 페이지가 같은 카드를 그리려고요
  //   줄별 설명: ① <article class=card> ② 사진 링크(tabindex=-1로 Tab 중복 방지, loading=lazy) ③ 위쪽 띠: 첫 분야 배지(없으면 '작품') ④ 숨김 > 비공개 > New 순서로 배지 하나
  //   ⑤ 아래 유리 막대 시작 ⑥ 제목 링크 + 한 줄 소개 ⑦ 바로 해 보기(새 탭, noopener) + 만든 사람 ⑧ 작은 응원 버튼 ⑨ 닫고 문장 끝
  return `<article class="card">
    <a class="card-img" href="/project.html?id=${p.id}" aria-label="${esc(p.title)} 작품 보기" tabindex="-1"><img src="${esc(imgOf(p))}" alt="${esc(p.title)} 대표 사진" loading="lazy"></a>
    <div class="card-top"><span class="pill glass mono">${esc(p.cats[0] || '작품')}</span>${
      p.hidden ? '<span class="pill glass mono private">숨김</span>' : !p.is_public ? '<span class="pill glass mono private">비공개</span>' : isNew(p) ? '<span class="pill glass mono" style="color:var(--ink)">New</span>' : ''}</div>
    <div class="card-bar glass">
      <div class="card-t"><h3><a href="/project.html?id=${p.id}" style="text-decoration:none">${esc(p.title)}</a></h3><p>${esc(p.summary)}</p>
        <p class="mono"><a href="${esc(p.url)}" target="_blank" rel="noopener" style="color:inherit;text-decoration:none">▶ 바로 해 보기</a> · ${esc(makerOf(p))}</p></div>
      ${upBtn(p)}
    </div></article>`;
}

// [뜻/역할] 페이지 어디에서든 '▲ 응원' 버튼(`[data-cheer]`)을 누르면 서버에 응원 토글 요청을 보내고 화면의 숫자와 색상을 즉시 바꿔 주는 전역 클릭 리스너예요.
// [문법]
// - `e.target.closest('[data-cheer]')`: 클릭한 지점에서 가장 가까운 응원 버튼을 찾는 '이벤트 위임(Event Delegation)' 패턴이에요.
// - 한 화면에 같은 작품이 여러 곳(예: 홈 히어로 스택 + 이번 주의 작품 + 목록 카드)에 떠 있을 수 있으므로 `$$('[data-cheer="번호"]')`와 `$$('[data-cheers="번호"]')`를 모두 찾아 숫자를 동시에 맞춰 줘요.
// [작성 이유] 카드를 새로 그릴 때마다 버튼에 일일이 클릭 이벤트를 다시 걸지 않아도 언제나 자동으로 작동하게 하기 위해서예요. 비로그인(`401`)이면 안내 토스트를 띄운 뒤 로그인 화면으로 보내 줘요.
document.addEventListener('click', async (e) => {
  // [뜻/역할] 클릭한 곳에서 가장 가까운 응원 버튼을 찾아요 · [문법] closest('[data-cheer]') · [작성 이유] 버튼 안 숫자·삼각형을 눌러도 버튼으로 알아보려고요
  const btn = e.target.closest('[data-cheer]');
  // [뜻/역할] 응원 버튼이 아니면 끝내요 · [문법] return · [작성 이유] 모든 클릭에 불리는 감시자라 상관없는 클릭은 바로 빠져나가요
  if (!btn) return;
  // [뜻/역할] 작품 번호를 꺼내요 · [문법] data-cheer 속성 → dataset.cheer · [작성 이유] 서버에 어떤 작품인지 알려야 해요
  const id = btn.dataset.cheer;
  // [뜻/역할] 실패할 수 있는 요청 구역 시작 · [문법] try · [작성 이유] 401·404 같은 실패를 안내로 바꾸려고요
  try {
    // [뜻/역할] 응원 켜기/끄기 요청, 결과 {liked, likes}를 받아요 · [문법] POST 요청 · [작성 이유] 서버(projects.js의 /:id/like)가 토글하고 실제 개수를 알려 줘요
    const r = await api(`/api/projects/${id}/like`, 'POST');
    // [뜻/역할] 같은 작품의 응원 버튼을 모두 찾아 눌림 상태와 숫자를 바꿔요 · [문법] $$ + forEach, 속성 선택자 · [작성 이유] 화면 여러 곳의 숫자를 서버 값으로 똑같이 맞추려고요
    $$(`[data-cheer="${id}"]`).forEach((b) => { b.setAttribute('aria-pressed', r.liked); b.querySelector('b').textContent = r.likes; });
    // [뜻/역할] 숫자만 보여 주는 자리(data-cheers)도 바꿔요 · [문법] textContent 대입 · [작성 이유] 홈 히어로 카드·이번 주의 작품 숫자도 함께 오르게 해요
    $$(`[data-cheers="${id}"]`).forEach((el) => (el.textContent = r.likes));
    // [뜻/역할] 결과 알림을 띄워요 · [문법] 삼항 연산자 · [작성 이유] 같은 버튼으로 켜고 끄니 어느 쪽이 됐는지 알려 줘요
    toast(r.liked ? '응원을 보냈어요' : '응원을 취소했어요');
  // [뜻/역할] 에러를 받아요 · [문법] catch (err), err.status는 api()가 붙여 줘요 · [작성 이유] 실패 종류별로 다르게 안내하려고요
  } catch (err) {
    // [뜻/역할] 비로그인(401)이면 안내 후 0.9초 뒤 로그인 화면으로 보내요 · [문법] setTimeout(toLogin, 900) · [작성 이유] 왜 이동하는지 먼저 보여 주려고요
    if (err.status === 401) { toast('로그인하면 응원할 수 있어요'); setTimeout(toLogin, 900); }
    // [뜻/역할] 그 밖의 에러는 서버 문구를 그대로 보여 줘요 · [문법] else 한 줄 · [작성 이유] 서버 문구가 이미 한국어 안내예요
    else toast(err.message);
  }
});

// [뜻/역할] 홈(`index.html`)과 전시관(`works.html`)에서 함께 쓰는 검색창(`#q`), 정렬 버튼(`[data-sort]`), 분야 칩(`#chips`)을 초기화하고 이벤트로 연결해 줘요.
// [문법]
// - 분야 칩이나 정렬 버튼을 누르면 `state` 객체를 바꾸고 `list()`를 다시 호출해요.
// - 검색창(`#q.oninput`)은 타이핑할 때마다 요청을 보내지 않고, 손가락을 멈추고 0.25초(250ms) 뒤에 `list()`를 부르는 '디바운스(Debounce)' 기법을 써요.
// [작성 이유] 한글 자음·모음을 치는 도중에 불필요한 API 요청이 수십 번 날아가는 것을 막아 서버 부담을 줄이고 화면 깜빡임을 없애기 위해서예요.
function filters(state, list) {
  // [뜻/역할] 분야 칩을 그리는 작은 함수(아래 2줄이 한 문장) · [문법] ['', ...CATS].map(...).join(''), ''는 '전체', CATS는 /shared/categories.js가 만든 전역 목록 · [작성 이유] 분야 목록을 서버와 같은 파일에서 받아 그려요
  //   다음 줄: 칩 버튼 하나(data-cat에 분야, 고른 칩은 aria-pressed=true라서 CSS가 색 반전과 ✓ 표시를 해요)
  const chips = () => ($('#chips').innerHTML = ['', ...CATS].map((c) =>
    `<button type="button" class="chip" data-cat="${c}" aria-pressed="${state.cat === c}">${c || '전체'}</button>`).join(''));
  // [뜻/역할] 정렬 버튼마다 선택 여부를 aria-pressed에 적어요 · [문법] dataset.sort === state.sort · [작성 이유] CSS와 낭독기가 같은 값으로 눌림을 보여 줘요
  const sorts = () => $$('[data-sort]').forEach((x) => x.setAttribute('aria-pressed', x.dataset.sort === state.sort));
  // [뜻/역할] 칩을 누르면 분야를 바꾸고 칩·목록을 다시 그려요 · [문법] 상자 하나에 단 이벤트 위임 · [작성 이유] 칩은 매번 새로 그려져도 상자의 감시자는 살아 있어요
  $('#chips').onclick = (e) => { const b = e.target.closest('[data-cat]'); if (!b) return; state.cat = b.dataset.cat; chips(); list(); };
  // [뜻/역할] 정렬 버튼을 누르면 정렬을 바꾸고 다시 그려요 · [문법] forEach로 onclick 연결 · [작성 이유] 정렬 버튼은 HTML에 고정이라 직접 달아도 돼요
  $$('[data-sort]').forEach((b) => (b.onclick = () => { state.sort = b.dataset.sort; sorts(); list(); }));
  // [뜻/역할] 검색 예약 번호 변수 · [문법] let, 아래 함수가 계속 기억해요(클로저) · [작성 이유] 타이핑마다 이전 예약을 취소하려고요
  let qt;
  // [뜻/역할] 타이핑을 멈추고 0.25초 뒤에 한 번만 검색해요(디바운스) · [문법] clearTimeout + setTimeout(…, 250), trim으로 앞뒤 공백 제거 · [작성 이유] 한글 입력 중 요청이 쏟아지는 걸 막아요
  $('#q').oninput = (e) => { clearTimeout(qt); qt = setTimeout(() => { state.q = e.target.value.trim(); list(); }, 250); };
  // [뜻/역할] 처음 한 번 칩과 정렬 표시를 그려요 · [문법] 함수 호출 · [작성 이유] 주소에서 받은 조건도 처음부터 눌림으로 보여야 해요
  chips(); sorts();
}

// [뜻/역할] 없는 작품이거나 없는 회원 프로필일 때 보여 줄 빈 안내 상자 HTML을 만들어요.
// [문법 보충] msg는 esc() 없이 들어가요 · [작성 이유] 지금 부르는 곳은 모두 고정 문구만 넘겨서 안전해요
const notFound = (msg) => `<div class="empty glass"><p>${msg}</p><a class="btn btn-hot" href="/">전시관으로</a></div>`;

// [뜻/역할] 작품 배열(`rows`)을 받아 `#grid` 영역에 카드들을 그리고, 만약 조건에 맞는 작품이 하나도 없으면 친절한 안내 문구와 '첫 번째로 걸어 보기' 버튼을 보여 줘요.
// [문법 보충] 작품이 있으면 rows.map(card).join(''), 없으면 다음 줄 안내 상자(검색·분야가 있으면 '찾는 작품이 아직 없어요.') · [작성 이유] innerHTML을 한 번에 넣어야 빨라요
const grid = (rows, state) => ($('#grid').innerHTML = rows.length ? rows.map(card).join('') :
  `<div class="empty glass"><p>${state.q || state.cat ? '찾는 작품이 아직 없어요.' : '아직 걸린 작품이 없어요.'}</p><a class="btn btn-hot" href="/edit.html">첫 번째로 걸어 보기</a></div>`);

// [뜻/역할] 로그인(`login.html`)과 회원가입(`signup.html`)에서 질문을 한 번에 한 칸씩만 물어보는 대화형 단계별 폼을 만들어 주는 함수예요.
// [문법]
// - `steps` 배열(각 단계의 안내문 `ph`, 입력 타입 `type`, 검사 함수 `check`)을 받아 현재 단계 `i`의 입력칸을 그려요.
// - 엔터를 치거나 화살표 버튼(`.go`)을 누르면 `s.check(현재값, 전체값)`을 실행하고, 통과하면 다음 단계(`i++`)로 넘어가거나 마지막 단계면 `done(vals)`를 호출해요.
// - 서버에서 에러(예: 이미 가입된 이메일 409)가 오면 반환된 `{ goTo }` 함수로 원하는 단계로 즉시 되돌아가 에러 문구를 띄워요.
// [작성 이유] 입력칸이 여러 개 늘어선 복잡한 폼 대신 한 번에 하나씩만 집중해서 입력하게 해 가입·로그인 경험을 훨씬 깔끔하게 만들기 위해서예요.
// [뜻/역할] → 화살표 SVG 그림 글자 · [문법] stroke=currentColor로 글자색을 따라요 · [작성 이유] 단계마다 다시 그릴 때 재사용하려고요
const ARROW = '<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6"></path></svg>';
// [뜻/역할] 단계별 폼 함수(steps, 완료 함수 done, 옵션) · [문법] { counter = false } = {}는 옵션 객체 구조 분해 + 기본값 · [작성 이유] 가입은 counter:true로 '1 / 5' 진행도를 보여요
function stepForm(steps, done, { counter = false } = {}) {
  // [뜻/역할] 지금 단계 i와 입력값 모음 vals · [문법] let/const 한 줄 · [작성 이유] 이전 단계로 돌아가도 값을 남기려고요
  let i = 0; const vals = [];
  // [뜻/역할] 폼을 그릴 자리 #step · [문법] $ · [작성 이유] login.html·signup.html에 이 자리가 있어요
  const box = $('#step');
  // [뜻/역할] 지금 단계 화면을 그리는 함수, msg는 아래 안내 문구 · [문법] 기본값 '' · [작성 이유] 다음·이전·되돌리기 때마다 다시 그려요
  const show = (msg = '') => {
    // [뜻/역할] 지금 단계 설정을 꺼내요 · [문법] steps[i] · [작성 이유] 아래에서 여러 번 쓰려고요
    const s = steps[i];
    // [뜻/역할] 단계 화면 HTML을 통째로 넣어요(아래 8줄이 한 문장) · [문법] 템플릿 문자열, 입력값·문구는 esc() · [작성 이유] 단계가 바뀔 때마다 새로 그려요
    //   줄별 설명: ① 높이 고정 윗줄(.auth-top) ② counter면 'i+1 / 전체' ③ 이전 버튼(첫 단계는 is-off로 자리만 두고 숨김, 로그인 2단계는 입력한 이메일을 글자로) ④ 윗줄 끝
    //   ⑤ form + 큰 캡슐 label + 낭독기용 숨은 이름 ⑥ input(type·placeholder·이전 값·autocomplete·inputmode) ⑦ 제출 버튼(다음/완료) ⑧ 안내 문구 자리(role=status)
    box.innerHTML = `<div class="auth-top">
        ${counter ? `<p class="auth-step">${i + 1} / ${steps.length}</p>` : ''}
        <button class="back${i ? '' : ' is-off'}" type="button" ${i ? '' : 'tabindex="-1" aria-hidden="true"'}><span aria-hidden="true">←</span>${esc(i ? (counter ? '이전' : vals[0]) : '이전')}</button>
      </div>
      <form><label class="big-pill"><span class="vh">${esc(s.ph)}</span>
        <input type="${s.type || 'text'}" placeholder="${esc(s.ph)}" value="${esc(vals[i] || '')}" autocomplete="${s.auto || 'off'}"${s.mode ? ` inputmode="${s.mode}"` : ''}>
        <button class="go" type="submit" aria-label="${i < steps.length - 1 ? '다음' : '완료'}">${ARROW}</button></label></form>
      <p class="auth-msg" role="status">${esc(msg)}</p>`;
    // [뜻/역할] 입력칸에 커서를 놓아요 · [문법] focus() · [작성 이유] 바로 타이핑할 수 있게요
    $('input', box).focus();
    // [뜻/역할] 이전 버튼: 값을 저장하고 한 단계 뒤로 가요 · [문법] i-- 후 show() · [작성 이유] 쓰던 값을 잃지 않게 해요
    if (i) $('.back', box).addEventListener('click', () => { vals[i] = $('input', box).value; i--; show(); });
    // [뜻/역할] 엔터나 → 버튼으로 제출될 때 실행돼요 · [문법] onsubmit = async 함수 · [작성 이유] 마지막 단계에서 await done()을 쓰려고요
    $('form', box).onsubmit = async (e) => {
      // [뜻/역할] 페이지 새로고침을 막아요 · [문법] preventDefault · [작성 이유] 안 막으면 입력값이 다 사라져요
      e.preventDefault();
      // [뜻/역할] 지금 칸 값을 저장해요 · [문법] .value · [작성 이유] 검사와 done에 넘기려고요
      vals[i] = $('input', box).value;
      // [뜻/역할] 검사·제출 에러를 잡는 구역 · [문법] try · [작성 이유] 에러 문구를 화면에 보여 주려고요
      try {
        // [뜻/역할] 검사 함수가 있으면 실행해요(틀리면 에러를 던져요) · [문법] s.check?.() 옵셔널 호출 · [작성 이유] 서버에 보내기 전에 형식을 먼저 확인해요
        s.check?.(vals[i], vals);
        // [뜻/역할] 통과하면 다음 단계로, 마지막이면 done(vals) · [문법] i++ / await · [작성 이유] await여야 done 안 에러도 아래 catch가 잡아요
        if (i < steps.length - 1) { i++; show(); } else await done(vals);
      // [뜻/역할] 에러 문구를 안내 자리에 보여 줘요 · [문법] textContent · [작성 이유] 전체를 다시 그리지 않아 입력값이 그대로 남아요
      } catch (err) { $('.auth-msg', box).textContent = err.message; }
    };
  };
  // [뜻/역할] 첫 단계를 그려요 · [문법] show() · [작성 이유] 만들기만 하면 화면에 안 나와요
  show();
  // [뜻/역할] 원하는 단계로 이동하는 goTo를 돌려줘요 · [문법] 클로저로 i·show를 기억해요 · [작성 이유] 서버 에러(예: 409 중복 이메일) 때 해당 단계로 되돌리려고요
  return { goTo: (n, msg) => { i = n; show(msg); } };
}
