-- ============================================================================
-- [파일 개요] 팀원(project_members)·북마크(bookmarks)·조회수(views)·신고 및 숨김(reports, hidden) 기능을
-- 추가하는 두 번째 마이그레이션 파일이에요.
-- - 이미 운영 중인 DB의 기존 데이터를 잃지 않도록, 기존 표는 지우지 않고 열(COLUMN)과 새 표만 덧붙여요.
-- - 적용 명령: npx wrangler d1 migrations apply p-art --local (배포 DB는 --remote, main 브랜치 배포 시 자동 적용)
-- [비유] 이미 운영 중인 도서관 대장에 '조회수·숨김 체크칸'을 한 줄 더 긋고, '함께 만든 팀원 명단·북마크 공책·신고 접수철'을 새로 비치하는 작업이에요.
-- ============================================================================

-- [뜻/역할] 기존 `projects` 표에 조회수(`views`) 열과 숨김 여부(`hidden`) 열을 새로 추가해요.
-- [문법] `ALTER TABLE 표이름 ADD COLUMN 열이름 타입 DEFAULT 기본값;` 문법으로 기존 표 구조를 안전하게 확장해요.
-- [작성 이유]
-- - `views`: 작품 주인이 아닌 사람이 상세 페이지를 열어볼 때마다 +1씩 올리기 위해서예요.
-- - `hidden`: 서로 다른 회원 3명이 신고하거나 관리자가 숨김 처리했을 때 `1`로 바꿔서 목록에서 감추기 위해서예요. 기존 작품들은 모두 `0`으로 시작해요.
ALTER TABLE projects ADD COLUMN views INTEGER DEFAULT 0;
-- [뜻/역할] projects에 숨김 칸 hidden을 덧붙여요(0 보임, 1 숨김) · [문법] ALTER TABLE 표 ADD COLUMN 칸 타입 DEFAULT 0 · [작성 이유] 신고 3건이나 관리자 결정으로 숨기고, 지우지 않으니 나중에 되살릴 수 있어요
ALTER TABLE projects ADD COLUMN hidden INTEGER DEFAULT 0;

-- [뜻/역할] 작품을 함께 만든 팀원(최대 5명)을 연결하는 `project_members` 표를 만들어요.
-- [문법]
-- - `CREATE TABLE IF NOT EXISTS`: 혹시 같은 표가 이미 있더라도 에러를 내지 않고 넘어가요.
-- - `PRIMARY KEY (project_id, user_id)`: 한 작품에 같은 회원이 팀원으로 두 번 중복 등록되지 않게 묶음 기본키로 지정해요.
-- [작성 이유] 작품 주인(`projects.user_id`) 외에도 함께 참여한 팀원들의 프로필 페이지에 해당 작품이 표시되도록 다대다(N:M) 관계를 저장하기 위해서예요.
CREATE TABLE IF NOT EXISTS project_members (
  -- [뜻/역할] 어느 작품의 팀원인지 · [문법] 외래키 + CASCADE · [작성 이유] 작품이 지워지면 팀원 기록도 지워져요
  project_id INTEGER REFERENCES projects(id) ON DELETE CASCADE,
  -- [뜻/역할] 팀원인 회원 번호 · [문법] 외래키 + CASCADE · [작성 이유] 팀원이 탈퇴하면 이 줄만 지워지고 작품은 남아요
  user_id    INTEGER REFERENCES users(id) ON DELETE CASCADE,
  -- [뜻/역할] (작품, 회원) 짝은 한 번만 · [문법] 복합 기본키 · [작성 이유] 같은 친구를 두 번 넣는 걸 막아요. 최대 5명은 코드가 검사해요
  PRIMARY KEY (project_id, user_id)
); -- [뜻/역할] project_members 표 만들기 끝 · [문법] 괄호와 세미콜론으로 문장을 끝내요 · [작성 이유] 다음 문장과 구분해요

-- [뜻/역할] 회원이 나중에 다시 보려고 담아 둔 '북마크(저장한 작품)' 목록인 `bookmarks` 표를 만들어요.
-- [문법] `likes` 표와 똑같이 `(user_id, project_id)`를 복합 기본키로 쓰고, 회원이나 작품이 삭제되면(`ON DELETE CASCADE`) 자동으로 함께 지워져요.
-- [작성 이유] 한 사람이 한 작품을 한 번만 북마크할 수 있게 보장하고, 내 프로필 페이지에서 내가 저장한 작품만 모아 보여 주기 위해서예요.
CREATE TABLE IF NOT EXISTS bookmarks (
  -- [뜻/역할] 북마크한 회원 번호 · [문법] 외래키 + CASCADE · [작성 이유] 탈퇴한 사람의 북마크는 남길 이유가 없어요
  user_id    INTEGER REFERENCES users(id) ON DELETE CASCADE,
  -- [뜻/역할] 북마크된 작품 번호 · [문법] 외래키 + CASCADE · [작성 이유] 없어진 작품이 북마크 목록에 깨진 채 남지 않아요
  project_id INTEGER REFERENCES projects(id) ON DELETE CASCADE,
  -- [뜻/역할] (회원, 작품) 짝은 한 번만 · [문법] 복합 기본키 · [작성 이유] 같은 작품을 두 번 북마크할 수 없어요. 버튼은 넣기/빼기를 번갈아 해요
  PRIMARY KEY (user_id, project_id)
); -- [뜻/역할] bookmarks 표 만들기 끝 · [문법] 괄호와 세미콜론으로 문장을 끝내요 · [작성 이유] 다음 문장과 구분해요

-- [뜻/역할] 부적절한 작품에 대한 회원의 신고 내역을 기록하는 `reports` 표를 만들어요.
-- [문법] `UNIQUE (project_id, user_id)` 제약 조건을 걸어 같은 회원이 같은 작품을 중복 신고할 수 없게 해요.
-- [작성 이유] 1인 1회 신고 원칙을 DB에서 강제하고, 신고가 3건 이상 쌓이면 자동으로 작품을 숨기거나 관리자가 신고 사유(`reason`)를 검토할 수 있게 하기 위해서예요.
CREATE TABLE IF NOT EXISTS reports (
  -- [뜻/역할] 신고 번호(자동) · [문법] INTEGER PRIMARY KEY · [작성 이유] 신고는 사유와 시각이 있는 하나의 기록이라 자기 번호를 줬어요
  id         INTEGER PRIMARY KEY,
  -- [뜻/역할] 신고당한 작품 번호 · [문법] 외래키 + CASCADE, 비움 불가 · [작성 이유] 작품이 지워지면 신고도 지워져요
  project_id INTEGER NOT NULL REFERENCES projects(id) ON DELETE CASCADE,
  -- [뜻/역할] 신고한 회원 번호 · [문법] 외래키 + CASCADE, 비움 불가 · [작성 이유] 신고는 로그인 회원만 해서 서로 다른 3명을 셀 수 있어요
  user_id    INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  -- [뜻/역할] 신고 사유 · [문법] 글자, 비움 불가 · [작성 이유] 관리자가 사유를 보고 진짜 문제인지 판단해요
  reason     TEXT NOT NULL,
  -- [뜻/역할] 신고 시각 · [문법] 지금 시각(UTC) 자동, 뒤에 규칙 줄이 남아 쉼표가 있어요 · [작성 이유] 언제 신고됐는지 관리자가 볼 수 있어요
  created_at TEXT DEFAULT CURRENT_TIMESTAMP,
  -- [뜻/역할] (작품, 신고한 회원) 짝은 한 번만 · [문법] 표 전체에 거는 UNIQUE 규칙 · [작성 이유] 한 사람이 혼자 3건을 채워 숨기는 걸 막아요
  UNIQUE (project_id, user_id)
); -- [뜻/역할] reports 표 만들기 끝 · [문법] 괄호와 세미콜론으로 문장을 끝내요 · [작성 이유] 다음 문장과 구분해요

-- [뜻/역할] 특정 회원이 팀원으로 참여한 작품을 찾을 때(`idx_members_user`)와 특정 작품의 북마크 수를 셀 때(`idx_bookmarks_project`) 빠르게 조회하도록 색인을 만들어요.
-- [문법] `CREATE INDEX IF NOT EXISTS 색인이름 ON 표이름(열이름);` 형식이에요.
-- [작성 이유] 작품 목록 조회와 프로필 페이지 조회 속도를 높이기 위해서예요.
-- [뜻/역할] 회원별 참여 작품 찾기 색인 · [문법] IF NOT EXISTS면 이미 있을 때 건너뛰어요 · [작성 이유] project_members 기본키는 project_id가 앞이라 회원 기준 검색에는 색인이 필요해요
CREATE INDEX IF NOT EXISTS idx_members_user ON project_members(user_id);
-- [뜻/역할] 작품별 북마크 수 세기 색인 · [문법] 이 줄에는 IF NOT EXISTS가 없어요(마이그레이션은 한 번만 실행돼 문제는 없어요) · [작성 이유] bookmarks 기본키는 user_id가 앞이라 작품 기준 색인이 따로 필요해요
CREATE INDEX idx_bookmarks_project ON bookmarks(project_id);
