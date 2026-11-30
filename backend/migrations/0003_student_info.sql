-- [파일 개요] 회원에 학번·이름·가입일을 더해요. 기존 표와 열은 그대로 두고 덧붙이기만 해요.
-- 적용: npx wrangler d1 migrations apply p-art --local  (배포 DB는 --remote, main 머지 때 자동)

-- 학번(예: 10101 = 1학년 1반 1번)과 진짜 이름이에요. 본인과 관리자만 볼 수 있고, 공개 프로필에는 나오지 않아요.
-- 이미 가입한 회원은 빈 칸('')으로 시작하고, 내 정보(profile.html)에서 채울 수 있어요.
-- [뜻/역할] users에 학번 칸을 덧붙여요 · [문법] ALTER TABLE 표 ADD COLUMN 칸 TEXT, 기본값은 빈 글자 · [작성 이유] 학번은 계산할 일이 없는 글자라 TEXT로 둬요. 가입 때 숫자 4~10자리인지 코드가 검사해요
ALTER TABLE users ADD COLUMN student_no TEXT DEFAULT '';
-- [뜻/역할] users에 진짜 이름 칸을 덧붙여요 · [문법] 위 줄과 같아요(칸 이름 뒤 공백 두 칸은 줄 맞춤) · [작성 이유] 공개 별명과 따로 둬서 본인과 관리자만 누가 누구인지 알 수 있게 해요
ALTER TABLE users ADD COLUMN real_name  TEXT DEFAULT '';

-- 가입한 때예요. SQLite는 ALTER로 CURRENT_TIMESTAMP 기본값을 못 붙여서, 가입할 때 auth.js가 직접 적어요.
-- [뜻/역할] users에 가입일 칸을 덧붙여요 · [문법] 기본값은 빈 글자 · [작성 이유] 새 회원은 가입할 때 auth.js가 datetime 함수로 시각을 적고, 이 파일 전에 가입한 회원은 빈 칸으로 남아요
ALTER TABLE users ADD COLUMN created_at TEXT DEFAULT '';
