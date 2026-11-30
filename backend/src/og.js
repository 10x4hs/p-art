// ============================================================================
// [파일 개요] 작품 상세 페이지(`/project.html?id=번호`)를 카카오톡·슬랙·디스코드·트위터(X) 등에 공유할 때,
// 그 작품의 제목·한 줄 소개·대표 사진이 미리보기 카드(Open Graph)로 예쁘게 뜨도록 서버에서 HTML 메타 태그를 바꿔 주는 파일이에요.
// [비유] 선물 상자(HTML)를 택배(메신저)로 보내기 전에, 상자 겉면의 이름표(`<meta property="og:...">`)에
//   "이 안에는 ○○ 작품이 들어 있어요"라고 작품 이름과 사진을 미리 붙여서 내보내는 포장 담당자예요.
// ============================================================================

// [뜻/역할] 주소의 `?id=번호` 쿼리 파라미터를 읽어, '공개(`is_public = 1`)'이면서 '숨김 처리되지 않은(`hidden = 0`)' 작품의 제목·소개·첫 번째 사진 키(`img`)를 DB에서 찾아와요.
// [문법]
// - `/^\d+$/.test(id)`로 `id`가 숫자로만 이루어졌는지 먼저 확인해요.
// - 서브쿼리 `(SELECT file FROM images WHERE project_id = p.id ORDER BY id LIMIT 1)`로 해당 작품의 첫 번째 사진 키만 함께 가져와요.
// [작성 이유] 비공개 작품이나 신고로 숨겨진 작품은 링크를 공유하더라도 메신저 미리보기에 제목이나 사진이 유출되면 안 되기 때문에, 공개 작품만 조회해요.
async function findPublic(c) {
  // [뜻/역할] 주소의 ?id= 값을 꺼내요. 없으면 빈 글자예요. · [문법] `c.req.query('이름')`은 쿼리 값, `|| ''`는 기본값이에요. · [작성 이유] 다음 줄 검사에 undefined가 들어가지 않게 늘 글자로 만들어요.
  const id = c.req.query('id') || '';
  // [뜻/역할] id가 숫자로만 되어 있지 않으면 null(못 찾음)로 끝내요. · [문법] 정규식 `^\d+$`는 처음부터 끝까지 숫자 1개 이상이에요. · [작성 이유] ?id=abc 같은 엉뚱한 값으로 DB를 조회하지 않게 미리 걸러요.
  if (!/^\d+$/.test(id)) return null;
  // [뜻/역할] 아래 세 줄(SQL)은 작품 번호·제목·한 줄 소개와 첫 번째 사진 키(img)를 함께 가져와요.
  // [문법] 백틱으로 감싼 SQL은 여러 줄로 쓸 수 있어요. 가운데 줄 `(SELECT file … ORDER BY id LIMIT 1) AS img`는 먼저 올린 사진 1장만 고르는 서브쿼리예요(문자열 안이라 그 줄에는 주석을 달 수 없어요).
  // [작성 이유] 조건 `is_public = 1 AND hidden = 0` 때문에 비공개·숨김 작품은 아예 찾지 못해서 공유 미리보기로 새지 않아요.
  return c.env.DB.prepare(`SELECT p.id, p.title, p.summary,
      (SELECT file FROM images WHERE project_id = p.id ORDER BY id LIMIT 1) AS img
    FROM projects p WHERE p.id = ? AND p.is_public = 1 AND p.hidden = 0`).bind(id).first(); // [뜻/역할] ? 자리에 id를 끼워 한 줄만 받아요 · [문법] bind + first · [작성 이유] 못 찾으면 null이 돼요
} // [뜻/역할] findPublic 함수 끝 · [문법] 위 { 와 짝 · [작성 이유] 괄호 짝 맞추기예요

// [뜻/역할] `/project` 또는 `/project.html` 요청을 받아 `frontend/project.html` 원본에 작품별 Open Graph 메타 태그를 채워 넣은 뒤 응답해요.
// [문법]
// - `c.env.ASSETS.fetch(new URL('/project', c.req.url))`: Cloudflare Static Assets에서 원본 HTML 파일을 가져와요(`html_handling` 기본 동작 때문에 `/project.html` 대신 `/project`로 요청해야 리다이렉트 없이 바로 본문을 받아요).
// - Cloudflare Workers 내장 `HTMLRewriter`로 `<title>`과 `<meta>` 태그를 스트리밍 방식으로 실시간 치환해요.
// [작성 이유]
// - 메신저 미리보기 봇은 브라우저처럼 자바스크립트(`fetch('/api/projects/...')`)를 실행하지 않고 처음 받은 HTML의 `<meta>` 태그만 읽어요.
// - `HTMLRewriter`의 `.setInnerContent()`와 `.setAttribute()`는 특수문자(`"`, `<`, `>`)를 자동으로 안전하게 이스케이프해 주어 XSS 걱정이 없어요.
// - 작품마다 HTML 내용이 달라지므로 정적 파일의 원래 `etag` 헤더는 지워서(`res.headers.delete('etag')`) 잘못된 캐시가 쓰이지 않게 해요.
export async function projectPage(c) {
  // [뜻/역할] 정적 파일 창고(ASSETS)에서 원본 project.html을 응답 그대로 받아요. · [문법] `new URL('/project', c.req.url)`은 지금 도메인에서 경로만 /project로 바꾼 주소예요. · [작성 이유] 이 요청은 Worker가 먼저 가로챘으니 원본을 직접 꺼내 와야 해요. /project.html로 받으면 리다이렉트가 와서 /project로 받아요.
  const page = await c.env.ASSETS.fetch(new URL('/project', c.req.url));
  // [뜻/역할] 공개 작품을 찾아요. DB 에러가 나면 로그만 남기고 null로 쳐요. · [문법] `.catch((e) => (console.error(e), null))`의 `(A, B)`는 A를 하고 B를 결과로 주는 쉼표 연산자예요. · [작성 이유] 미리보기 때문에 작품 페이지 자체가 500으로 안 열리면 안 돼서요.
  const p = await findPublic(c).catch((e) => (console.error(e), null));
  // [뜻/역할] 작품이 없거나 원본을 못 받았으면 원본 그대로 돌려줘요. · [문법] `||`는 둘 중 하나라도 참이면, page.ok는 상태 200~299면 true예요. · [작성 이유] 없는·비공개·숨김 작품은 사이트 기본 미리보기가 나가요.
  if (!p || !page.ok) return page;
  // [뜻/역할] 요청 주소에서 `https://도메인` 부분만 꺼내요. · [문법] `new URL(주소).origin`이에요. · [작성 이유] 메신저는 전체 주소가 있어야 사진을 가져가요. 도메인을 코드에 박지 않아 로컬·배포 모두 맞아요.
  const origin = new URL(c.req.url).origin;
  // [뜻/역할] 미리보기 사진의 전체 주소를 만들어요. 사진이 없으면 기본 그림(/img/hero.jpg)이에요. · [문법] `조건 ? A : B` 삼항 연산자와 글자 + 이어 붙이기예요. · [작성 이유] 사진 없는 작품도 카드가 비어 보이지 않게 해요.
  const img = origin + (p.img ? '/uploads/' + p.img : '/img/hero.jpg');
  // [뜻/역할] "바꿀 태그 이름 → 새 값" 표를 만들어요. · [문법] `{ 키: 값, … }` 객체예요. · [작성 이유] 아래 HTMLRewriter가 "표에 있으면 바꿔" 한 줄로 처리하게 하려고요.
  const meta = {
    // [뜻/역할] `<meta name="description">` 값을 한 줄 소개로 해요. · [문법] 평범한 키는 따옴표 없이 써요. · [작성 이유] 검색엔진과 일부 메신저가 설명으로 써요.
    description: p.summary,
    // [뜻/역할] OG 태그 4개(제목·설명·사진·대표 주소) 값을 정해요. · [문법] og:title처럼 :가 든 키는 따옴표로 감싸야 해요. 대표 주소는 백틱 템플릿으로 만들어요. · [작성 이유] 카톡·디스코드·슬랙은 주로 og: 태그를 읽어요.
    'og:title': p.title, 'og:description': p.summary, 'og:image': img, 'og:url': `${origin}/project.html?id=${p.id}`,
    // [뜻/역할] X(트위터)용 태그 3개 값을 정해요. · [문법] 위 줄과 같은 모양이에요. · [작성 이유] X는 twitter: 태그를 먼저 봐요.
    'twitter:title': p.title, 'twitter:description': p.summary, 'twitter:image': img,
  }; // [뜻/역할] meta 표 끝 · [문법] }는 객체 끝 · [작성 이유] 괄호 짝 맞추기예요
  // [뜻/역할] HTML 고치기 도구를 만들고, 아래 줄들에서 규칙을 붙여 실행해요. · [문법] HTMLRewriter는 Workers에 들어 있어 import가 필요 없어요. 줄 끝에 ;가 없어 다음 `.on(`으로 이어져요(메서드 체이닝). · [작성 이유] 글자 바꾸기(replace)보다 태그를 진짜 태그로 이해해 안전하게 고쳐요.
  const out = new HTMLRewriter()
    // [뜻/역할] `<title>` 안 글자를 `작품제목 · PART`로 바꿔요. · [문법] `.on('태그', { element: 함수 })`, `el.setInnerContent(글)`은 태그 안쪽 내용 바꾸기예요. · [작성 이유] setInnerContent가 <, > 같은 기호를 안전하게 바꿔 넣어 XSS 걱정이 없어요.
    .on('title', { element: (el) => el.setInnerContent(`${p.title} · PART`) })
    // [뜻/역할] `<meta>` 태그를 만날 때마다 아래 함수를 실행해요. · [문법] 화살표 뒤가 { 라서 여러 줄짜리 함수 본문이에요. · [작성 이유] meta는 여러 개라 어떤 meta인지 확인하는 과정이 필요해요.
    .on('meta', { element: (el) => {
      // [뜻/역할] property 값(og:…)을 읽고, 없으면 name 값(description, twitter:…)을 읽어요. · [문법] `el.getAttribute(이름)`은 없으면 null, `||`로 있는 쪽을 써요. · [작성 이유] OG는 property=, 설명·트위터는 name=을 써서 둘 다 봐야 해요.
      const k = el.getAttribute('property') || el.getAttribute('name');
      // [뜻/역할] 그 이름이 표(meta)에 있으면 content 값을 새 값으로 바꾸고, 없으면 그대로 둬요. · [문법] `Object.hasOwn(객체, 키)`는 직접 가진 칸일 때만 true, `setAttribute(속성, 값)`은 속성 바꾸기예요. · [작성 이유] `meta[k]`만 보면 constructor 같은 숨은 이름에도 반응할 수 있어서 hasOwn을 써요.
      if (Object.hasOwn(meta, k)) el.setAttribute('content', meta[k]);
    } }) // [뜻/역할] meta 처리 함수·설정 객체·.on( 괄호 끝 · [문법] 연 순서의 반대로 닫아요 · [작성 이유] 아직 ;가 없어 다음 줄로 이어져요
    // [뜻/역할] 붙인 규칙으로 원본 page를 흘려보내며 고친 새 응답을 만들어요. · [문법] `.transform(응답)`이에요. 여기 ;로 긴 문장이 끝나요. · [작성 이유] HTML 전체를 메모리에 올리지 않아 빠르고 가벼워요.
    .transform(page);
  // [뜻/역할] 고친 응답의 본문과 설정(상태·헤더)을 복사해 새 응답을 만들어요. · [문법] `new Response(본문, 설정)`이에요. · [작성 이유] 다음 줄에서 헤더를 고치려면 수정할 수 있는 새 응답이 필요해요(받아 온 응답의 헤더는 잠겨 있을 수 있어요).
  const res = new Response(out.body, out);
  // [뜻/역할] etag(내용 지문) 꼬리표를 지워요. · [문법] `headers.delete(이름)`이에요. · [작성 이유] 원래 etag는 원본 파일의 지문인데 내용이 작품마다 달라졌으니, 남겨 두면 다른 작품의 미리보기가 캐시로 보일 수 있어요.
  res.headers.delete('etag');
  // [뜻/역할] 완성된 응답을 돌려줘요. · [문법] return 값이에요. · [작성 이유] Hono가 이 응답을 브라우저나 메신저 봇에게 보내요.
  return res;
} // [뜻/역할] projectPage 함수 끝 · [문법] 위 { 와 짝 · [작성 이유] 괄호 짝 맞추기예요
