-- ============================================================================
-- [파일 개요] PART 데이터베이스의 기본 표(테이블) 6개와 색인(인덱스) 5개를 처음 만드는 마이그레이션 파일이에요.
-- - Cloudflare D1은 SQLite 문법을 그대로 사용해요.
-- - 이미 배포 DB에 적용된 마이그레이션이므로 SQL 구문 자체는 절대 수정하지 않고 주석만 자세히 달았어요.
-- - 로컬 적용 명령: npx wrangler d1 migrations apply p-art --local (배포 DB는 --remote)
-- [비유] 도서관을 처음 열 때 "회원 명부, 작품 목록, 사진 대장, 응원 명단, 감상평 노트, 출입증 대장" 양식을 만드는 작업이에요.
-- ============================================================================

-- [뜻/역할] 가입한 회원 정보를 저장하는 `users` 표를 만들어요.
-- [문법]
-- - `INTEGER PRIMARY KEY`: SQLite에서 1, 2, 3... 번호가 자동으로 매겨지는 고유 식별자(기본키)예요.
-- - `TEXT UNIQUE NOT NULL`: 글자 타입이며, 중복될 수 없고(`UNIQUE`), 비워 둘 수 없다(`NOT NULL`)는 뜻이에요.
-- - `DEFAULT ''`: 값을 안 넣으면 빈 문자열(`''`)을 기본값으로 채워요.
-- [작성 이유] 같은 이메일로 중복 가입하는 것을 DB 차원에서 막고, 비밀번호는 평문이 아니라 암호화된 해시 문자열(`password.js`)만 저장하기 위해서예요.
CREATE TABLE users (
  -- [뜻/역할] 회원 번호 칸 · [문법] INTEGER PRIMARY KEY는 비워 두면 1, 2, 3처럼 자동 번호 · [작성 이유] 다른 표와 세션 장부가 회원을 짧은 숫자로 가리켜요
  id       INTEGER PRIMARY KEY,
  -- [뜻/역할] 이메일 칸 · [문법] UNIQUE는 중복 불가, NOT NULL은 비움 불가 · [작성 이유] 로그인 때 이메일로 찾으니 겹치면 안 되고, 거의 동시에 두 번 가입해도 DB가 막아 줘요
  email    TEXT UNIQUE NOT NULL,
  -- [뜻/역할] 비밀번호 칸(진짜 비밀번호가 아니라 pbkdf2 해시 글자) · [문법] 글자, 비움 불가 · [작성 이유] 로그인 때 비교할 값이 꼭 있어야 해요(password.js)
  password TEXT NOT NULL,
  -- [뜻/역할] 화면에 보이는 별명 칸 · [문법] 글자, 비움 불가 · [작성 이유] 작품 카드와 프로필에 만든 사람 이름이 꼭 필요해요
  nickname TEXT NOT NULL,
  -- [뜻/역할] 자기소개 칸 · [문법] 기본값은 빈 글자, 마지막 칸이라 끝에 쉼표가 없어요 · [작성 이유] 선택 사항이라 비워도 되게 했어요
  bio      TEXT DEFAULT ''
); -- [뜻/역할] users 표 만들기 끝 · [문법] 괄호는 칸 목록 끝, 세미콜론은 문장 끝 · [작성 이유] 다음 문장과 구분해요

-- [뜻/역할] 회원이 올린 작품(프로젝트) 정보를 저장하는 `projects` 표를 만들어요.
-- [문법]
-- - `REFERENCES users(id) ON DELETE CASCADE`: `users` 표의 `id`를 가리키는 외래키(Foreign Key)예요. `ON DELETE CASCADE`를 붙이면 회원이 탈퇴할 때 그 회원이 올린 작품도 DB가 자동으로 함께 지워 줘요.
-- - `is_public INTEGER DEFAULT 1`: SQLite에는 불리언(true/false) 타입이 따로 없어서 `1`(공개), `0`(비공개) 숫자로 저장해요.
-- - `CURRENT_TIMESTAMP`: 줄이 추가될 때 현재 시각(UTC 기준 `YYYY-MM-DD HH:MM:SS`)을 자동으로 기록해요.
-- [작성 이유] 작품의 제목·소개·링크·태그(`tags`)·분야(`cats`)·공개 여부를 한 줄에 모아 관리하고, 탈퇴한 회원의 고아 데이터가 남지 않게 하기 위해서예요.
CREATE TABLE projects (
  -- [뜻/역할] 작품 번호 칸(자동 번호) · [문법] INTEGER PRIMARY KEY · [작성 이유] 주소 project.html의 id 값이 이 번호예요
  id         INTEGER PRIMARY KEY,
  -- [뜻/역할] 작품을 올린 회원 번호 · [문법] REFERENCES users(id)는 외래키, ON DELETE CASCADE는 회원이 지워지면 이 작품도 함께 지우기 · [작성 이유] 주인 없는 작품(고아 데이터)이 남지 않아요
  user_id    INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  -- [뜻/역할] 작품 제목 · [문법] 글자, 비움 불가 · [작성 이유] 목록 구분과 공유 미리보기 제목에 꼭 필요해요
  title      TEXT NOT NULL,
  -- [뜻/역할] 한 줄 소개 · [문법] 글자, 비움 불가 · [작성 이유] 작품 카드와 미리보기 설명에 써요
  summary    TEXT NOT NULL,
  -- [뜻/역할] 자세한 설명 · [문법] 기본값은 빈 글자 · [작성 이유] 긴 설명은 선택 사항이에요
  detail     TEXT DEFAULT '',
  -- [뜻/역할] 작품 체험 주소 · [문법] 글자, 비움 불가 · [작성 이유] 링크 대신 작품처럼 걸어 두는 전시관이라 필수예요. 저장 전에 isHttp로 모양을 검사해요
  url        TEXT NOT NULL,
  -- [뜻/역할] GitHub 주소 · [문법] 기본값은 빈 글자 · [작성 이유] 코드를 공개하지 않는 학생도 있어 선택으로 뒀어요
  github     TEXT DEFAULT '',
  -- [뜻/역할] 기술 태그를 쉼표로 이은 글자(예: HTML,CSS) · [문법] 기본값은 빈 글자 · [작성 이유] 개수가 적어 따로 표를 만들지 않고 한 칸에 저장한 뒤, 꺼낼 때 split으로 나눠요
  tags       TEXT DEFAULT '',
  -- [뜻/역할] 분야를 쉼표로 이은 글자(예: 게임,공부) · [문법] 기본값은 빈 글자 · [작성 이유] shared/categories.json에 있는 분야만 저장해요
  cats       TEXT DEFAULT '',
  -- [뜻/역할] 만든 사람(최대 30자) · [문법] 기본값은 빈 글자 · [작성 이유] 팀 이름 등을 자유롭게 적고 검색에도 써요
  maker      TEXT DEFAULT '',
  -- [뜻/역할] 누구에게(대상, 최대 50자) · [문법] 기본값은 빈 글자 · [작성 이유] 작품이 누구를 위한 것인지 적고 검색에도 써요
  target     TEXT DEFAULT '',
  -- [뜻/역할] 공개 여부(1 공개, 0 비공개) · [문법] SQLite에는 참/거짓 타입이 없어 숫자로 써요 · [작성 이유] 대부분 공개가 목적이라 기본값을 공개로 했어요
  is_public  INTEGER DEFAULT 1,
  -- [뜻/역할] 올린 시각 · [문법] DEFAULT CURRENT_TIMESTAMP는 지금 시각(UTC), 마지막 칸이라 쉼표가 없어요 · [작성 이유] 최신순 정렬에 써요. 코드가 따로 안 넣어도 DB가 적어 줘요
  created_at TEXT DEFAULT CURRENT_TIMESTAMP
); -- [뜻/역할] projects 표 만들기 끝 · [문법] 괄호와 세미콜론으로 문장을 끝내요 · [작성 이유] 다음 문장과 구분해요

-- [뜻/역할] 각 작품에 첨부된 사진의 R2 파일 키(`file`)를 저장하는 `images` 표를 만들어요.
-- [문법] `project_id`는 어느 작품의 사진인지 가리키고, 작품이 삭제되면(`ON DELETE CASCADE`) 사진 목록 줄도 함께 삭제돼요.
-- [작성 이유] 사진 원본 파일 자체는 용량이 크므로 R2(`c.env.IMAGES`)에 두고, DB에는 가벼운 R2 키 이름(UUID)만 기록해 빠르게 조회하기 위해서예요.
CREATE TABLE images (
  -- [뜻/역할] 사진 줄 번호(자동) · [문법] INTEGER PRIMARY KEY · [작성 이유] 번호 순이 올린 순이라 첫 번째 사진을 고를 때 써요
  id         INTEGER PRIMARY KEY,
  -- [뜻/역할] 이 사진이 속한 작품 번호 · [문법] 외래키 + CASCADE, 비움 불가 · [작성 이유] 작품이 지워지면 사진 기록도 지워져요(R2 파일은 코드가 따로 지워요)
  project_id INTEGER NOT NULL REFERENCES projects(id) ON DELETE CASCADE,
  -- [뜻/역할] R2 사진 창고 안의 파일 이름(UUID) · [문법] 글자, 비움 불가, 마지막 칸 · [작성 이유] 큰 사진은 R2에 두고 DB에는 가벼운 이름만 둬요
  file       TEXT NOT NULL
); -- [뜻/역할] images 표 만들기 끝 · [문법] 괄호와 세미콜론으로 문장을 끝내요 · [작성 이유] 다음 문장과 구분해요

-- [뜻/역할] 누가 어느 작품에 '▲ 응원(좋아요)'을 눌렀는지 기록하는 `likes` 표를 만들어요.
-- [문법] `PRIMARY KEY (user_id, project_id)`는 두 열을 묶어서 하나의 복합 기본키로 지정하는 문법이에요.
-- [작성 이유] `(회원 번호, 작품 번호)` 조합이 유일해야 하므로, 한 사람이 같은 작품에 응원을 두 번 이상 중복으로 누르는 것을 DB가 완벽하게 막아 줘요.
CREATE TABLE likes (
  -- [뜻/역할] 응원한 회원 번호 · [문법] 외래키 + CASCADE · [작성 이유] 탈퇴한 사람의 응원이 숫자에 남지 않아요
  user_id    INTEGER REFERENCES users(id) ON DELETE CASCADE,
  -- [뜻/역할] 응원받은 작품 번호 · [문법] 외래키 + CASCADE · [작성 이유] 없는 작품의 응원 기록이 남지 않아요
  project_id INTEGER REFERENCES projects(id) ON DELETE CASCADE,
  -- [뜻/역할] (회원, 작품) 짝은 한 번만 · [문법] 두 칸을 묶은 복합 기본키 · [작성 이유] 같은 사람이 같은 작품을 두 번 응원하는 걸 DB가 막아요
  PRIMARY KEY (user_id, project_id)
); -- [뜻/역할] likes 표 만들기 끝 · [문법] 괄호와 세미콜론으로 문장을 끝내요 · [작성 이유] 다음 문장과 구분해요

-- [뜻/역할] 작품 상세 페이지 하단의 '💬 한 줄 감상'을 저장하는 `comments` 표를 만들어요.
-- [문법] 로그인 없이 누구나 쓸 수 있도록 `user_id` 대신 작성자 이름(`name`)과 도배 방지용 IP(`ip`)를 글자(`TEXT`)로 저장해요.
-- [작성 이유] 방문자가 부담 없이 감상을 남기게 하되, 같은 IP에서 1분에 5개 넘게 도배하는 것을 막기 위해 `ip`와 작성 시각(`created_at`)을 함께 기록해요.
CREATE TABLE comments (
  -- [뜻/역할] 감상 번호(자동) · [문법] INTEGER PRIMARY KEY · [작성 이유] 작품 주인이 특정 감상을 지울 때 이 번호로 가리켜요
  id         INTEGER PRIMARY KEY,
  -- [뜻/역할] 감상이 달린 작품 번호 · [문법] 외래키 + CASCADE, 비움 불가 · [작성 이유] 작품이 지워지면 감상도 지워져요
  project_id INTEGER NOT NULL REFERENCES projects(id) ON DELETE CASCADE,
  -- [뜻/역할] 감상 쓴 사람 이름(안 적으면 코드가 익명으로 채워요) · [문법] 글자, 비움 불가 · [작성 이유] 로그인 없이 쓰는 칸이라 회원 번호 대신 이름을 받아요
  name       TEXT NOT NULL,
  -- [뜻/역할] 감상 내용(1~80자) · [문법] 글자, 비움 불가 · [작성 이유] 내용 없는 감상은 의미가 없어요
  text       TEXT NOT NULL,
  -- [뜻/역할] 쓴 사람의 IP 주소 · [문법] 기본값은 빈 글자 · [작성 이유] 로그인이 없으니 같은 IP가 1분에 5개 넘게 쓰는지 셀 때 써요. 화면에는 안 보여요
  ip         TEXT DEFAULT '',
  -- [뜻/역할] 감상 쓴 시각 · [문법] 지금 시각(UTC) 자동, 마지막 칸 · [작성 이유] 최근 1분 안의 감상 수를 셀 때 써요
  created_at TEXT DEFAULT CURRENT_TIMESTAMP
); -- [뜻/역할] comments 표 만들기 끝 · [문법] 괄호와 세미콜론으로 문장을 끝내요 · [작성 이유] 다음 문장과 구분해요

-- [뜻/역할] 현재 로그인한 사람들의 세션 출입증 정보를 저장하는 `sessions` 표를 만들어요(`session.js`).
-- [문법] `sid`는 쿠키에 들어가는 무작위 문자열 키(`TEXT PRIMARY KEY`)이고, `expires`는 만료 시각(밀리초 숫자, `Date.now()`)이에요.
-- [작성 이유] Cloudflare Worker는 요청이 끝나면 메모리가 사라질 수 있어서, 로그인 상태를 DB(`sessions` 표)에 안전하게 보관하기 위해서예요.
CREATE TABLE sessions (
  -- [뜻/역할] 세션 번호(72글자 무작위) · [문법] 글자 칸도 PRIMARY KEY가 될 수 있어요(자동 번호 아님) · [작성 이유] 요청마다 sid로 찾으니 기본키라 가장 빨라요
  sid     TEXT PRIMARY KEY,
  -- [뜻/역할] 출입증 주인 회원 번호 · [문법] 외래키 + CASCADE, 비움 불가 · [작성 이유] 탈퇴한 사람의 출입증이 남아 쓰이지 않게 해요
  uid     INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  -- [뜻/역할] 만료 시각(밀리초 숫자) · [문법] 정수, 마지막 칸 · [작성 이유] 자바스크립트 Date.now()와 같은 단위라 바로 비교해요
  expires INTEGER NOT NULL
); -- [뜻/역할] sessions 표 만들기 끝 · [문법] 괄호와 세미콜론으로 문장을 끝내요 · [작성 이유] 다음 문장과 구분해요

-- [뜻/역할] 자주 검색하거나 조건(`WHERE`)으로 찾는 열에 색인(인덱스)을 만들어 둬요.
-- [문법] `CREATE INDEX 색인이름 ON 표이름(열이름);` 형식이에요.
-- [작성 이유] 책 맨 뒤의 '찾아보기(색인)'처럼, 작품이나 댓글이 많아져도 처음부터 끝까지 다 뒤지지 않고 특정 회원의 작품이나 특정 작품의 사진·응원·감상·도배 여부를 순식간에 찾기 위해서예요.
-- [뜻/역할] 회원별 작품 찾기 색인 · [문법] CREATE INDEX 이름 ON 표(칸) · [작성 이유] 프로필과 회원 탈퇴 때 user_id로 찾아요
CREATE INDEX idx_projects_user ON projects(user_id);
-- [뜻/역할] 작품별 사진 찾기 색인 · [문법] 위와 같은 모양 · [작성 이유] 작품을 보여 줄 때마다 사진을 찾아요
CREATE INDEX idx_images_project ON images(project_id);
-- [뜻/역할] 작품별 응원 수 세기 색인 · [문법] 위와 같은 모양 · [작성 이유] likes 기본키는 user_id가 앞이라 작품 기준 검색에는 따로 색인이 필요해요
CREATE INDEX idx_likes_project ON likes(project_id);
-- [뜻/역할] 작품별 감상 목록 찾기 색인 · [문법] 위와 같은 모양 · [작성 이유] 상세 페이지를 열 때마다 감상을 불러와요
CREATE INDEX idx_comments_project ON comments(project_id);
-- [뜻/역할] IP별 최근 감상 세기 색인 · [문법] 칸 두 개(ip, created_at)를 묶은 복합 색인 · [작성 이유] 도배 검사가 ip와 시각을 함께 조건으로 쓰기 때문이에요
CREATE INDEX idx_comments_ip ON comments(ip, created_at);
