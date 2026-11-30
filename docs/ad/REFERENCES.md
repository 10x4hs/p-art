# PART 광고 레퍼런스 시트

> 이 문서는 30–40초짜리 PART 광고를 만들 다음 작업자를 위한 자료예요.
> Apple, Google, 그리고 깔끔한 제품 영상을 만드는 회사들의 필름 46편을 찾아 링크를 확인했고, 그중 29편은 직접 프레임을 뽑아 봤어요.
> 마지막에 PART용 스토리보드 두 개(Apple 쪽, Google 쪽)와 추천안을 적었어요.

작성일: 2026-11-30

---

## 0. 먼저 읽어 주세요

### 0-1. 근거 표시

각 메모 끝의 괄호는 그 내용이 어디서 왔는지 알려 줘요.

| 표시 | 뜻 |
|---|---|
| **[프레임]** | 360p 사본을 내려받아 1–6초 간격으로 장면을 뽑은 contact sheet를 직접 본 것 |
| **[측정]** | ffmpeg로 잰 값: 장면 전환(scene > 0.30) 시각, 4fps 평균 밝기·채도, 0.5초 단위 소리 크기(RMS dBFS) |
| **[자막]** | YouTube 자막·캡션 (음악 제목, 효과음 표기, 내레이션 유무) |
| **[설명]** | 공식 영상 설명란, 챕터 |
| **[기사]** | 외부 글 (링크는 9장) |
| **[추론]** | 위 근거를 바탕으로 한 제 해석. 사실처럼 쓰지 말고 가설로 써 주세요 |

### 0-2. 링크 확인 방법

- YouTube 46개: ① `youtube.com/oembed` 요청이 46개 모두 HTTP 200, ② `yt-dlp -j`로 채널·공개일·길이 메타데이터를 46개 모두 받았어요. 둘 다 통과한 것만 실었어요.
- 기사 6개: `curl -L`로 모두 HTTP 200을 확인했어요.
- 확인하지 못한 것은 10장에 따로 모았어요.

### 0-3. 측정값 읽는 법

- **컷 수**는 '배경이 크게 바뀐 횟수'예요. 같은 검은 바탕에서 글자만 바뀌는 건 잡히지 않아요(Don't Blink가 그래요). 반대로 0.08초 깜빡임 연타는 여러 번으로 잡혀요.
- **밝기**는 0(검정)–1(흰색) 평균이에요. '어두운 비율'은 밝기 0.25 미만인 프레임의 비율이에요.
- **dB**는 0.5초마다 잰 RMS예요. −10 dB 근처면 크고, −30 dB면 조용하고, −60 dB 아래면 사실상 무음이에요.

---

## 1. 한 장 요약: 이번 광고가 따라 할 것

1. **한 화면에 한 가지.** iPhone 17 Pro는 60초 동안 기능 하나에 화면 하나, 작은 캡션 하나만 써요. [프레임]
2. **글자는 아주 작거나 아주 커요. 중간 크기는 거의 없어요.** Apple은 화면 높이 3–4%짜리 캡션을 쓰다가, 강조할 단어 하나만 화면을 꽉 채우고 바탕을 흰색으로 뒤집어요. [프레임]
3. **글자는 페이드로 나타나지 않고, 컷으로 바뀌어요.** Don't Blink는 단어 하나를 5–7프레임(약 0.2초)만 보여 줘요. [기사] 사람이 손으로 박자를 맞춘 느낌이 바로 여기서 나와요.
4. **템포가 바뀌어요.** Material 3 Expressive는 앞 12.9초 동안 컷이 하나도 없다가, 뒤에서 0.3초 간격까지 빨라져요. [측정] 처음부터 끝까지 같은 속도인 영상은 없어요.
5. **터지기 전에 조용해요.** Pixel 9 Pro는 20초 동안 −23~−26 dB로 낮게 깔리다가, 제품이 드러나는 21초에 −11 dB로 +12 dB 뛰어요. [측정] Apple 2025년 9월 이벤트 오프닝은 검은 화면에 인용문만 둔 채 −39 dB까지 내려갔다가 첫 장면에서 소리를 올려요. [측정]
6. **로고는 조용할 때 나와요.** 잰 영상 중 60초 이하 18편에서 14편이 마지막 1초 이상을 평소 음량보다 15 dB 넘게 조용하게 끝내요. 그중 8편은 2.5초 이상이에요(iPhone 17 Pro·MacBook Air M5·Nothing 5.5초, Raycast 5초, Linear Releases·Ready set I/O 3초). [측정]
7. **제품 화면이 곧 무대예요.** 검색창에 친 검색어(Parisian Love), 메일 제목(Dear Sophie), 앱 안의 포스터(MacBook Air M5)가 그대로 카피가 돼요. 자막을 위에 얹지 않아요. [프레임]
8. **카메라는 하나의 큰 화면 위를 움직여요.** Linear 두 편과 Pixel 9 Pro는 컷이 0번이고, Notion AI는 1번이에요. [측정] HTML에서 가장 쉽고, 가장 비싸 보이는 기법이에요.

---

## 2. 레퍼런스 목록 (46편, 모두 링크 확인)

'근거' 칸에서 ●는 [프레임]+[측정]까지 본 것, ○는 메타데이터·설명만 확인한 것이에요.

### Apple (14)

| # | 영상 | 채널 | 길이 | 공개 | 근거 |
|---|---|---|---|---|---|
| A1 | [Apple – Don't Blink](https://www.youtube.com/watch?v=jk6sz25OZgw) | Song Lyricz (재업로드, 원본 Apple 2016) | 1:59 | 2016-09-09 | ● |
| A2 | [iPhone 17 Pro: The most powerful iPhone ever](https://www.youtube.com/watch?v=TNhX1uR2vO8) | Apple | 1:00 | 2026-08-20 | ● |
| A3 | [The MacBook Air with M5](https://www.youtube.com/watch?v=URwVV5tTJIA) | Apple | 0:50 | 2026-03-03 | ● |
| A4 | [Apple Event September 2025 Intro — Design is how it works](https://www.youtube.com/watch?v=23hYYkFG0P4) | apfelspot (재업로드) | 1:35 | 2025-09-10 | ● |
| A5 | [iOS 26: Introducing Liquid Glass](https://www.youtube.com/watch?v=jGztGfRujSE) | Apple | 4:34 | 2025-06-09 | ● |
| A6 | [WWDC 2025: Watch the Highlights](https://www.youtube.com/watch?v=Qz8u00pX738) | Apple | 2:13 | 2025-06-09 | ● |
| A7 | [Hello, MacBook Neo](https://www.youtube.com/watch?v=u3SIKAmPXY4) | Apple | 3:50 | 2026-03-04 | ● (앞 60초) |
| A8 | [Apple Education: Ready for every learning opportunity](https://www.youtube.com/watch?v=qUfVSh4eaDE) | Apple | 1:46 | 2026-04-15 | ● |
| A9 | [Introducing the new iPhone 18 Pro](https://www.youtube.com/watch?v=Q3zwkxqh1t0) | Apple | 2:57 | 2026-09-09 | ○ |
| A10 | [Mac Students: The journey to great ideas in college](https://www.youtube.com/watch?v=77uoRieSk8s) | Apple | 1:33 | 2026-05-11 | ○ |
| A11 | [Apple Intelligence \| Privacy](https://www.youtube.com/watch?v=546ufMY7488) | Apple | 4:05 | 2024-06-10 | ○ |
| A12 | [iPhone 17: Search Smarter with Visual Intelligence](https://www.youtube.com/watch?v=PbhauHd3oQo) | Apple India | 0:20 | 2026-04-26 | ○ |
| A13 | [Behind the Mac — Greatness](https://www.youtube.com/watch?v=_xgCuxPBtg0) | Apple Picture Archive (재업로드) | 1:00 | 2020-11-14 | ○ |
| A14 | [Everyone Can Code — Apple](https://www.youtube.com/watch?v=AY2elaWYGnA) | Apple Japan | 4:01 | 2019-11-21 | ○ |

### Google (20)

| # | 영상 | 채널 | 길이 | 공개 | 근거 |
|---|---|---|---|---|---|
| G1 | [Introducing: Material 3 Expressive](https://www.youtube.com/watch?v=n17dnMChX14) | Google Design | 0:38 | 2025-05-13 | ● |
| G2 | [Parisian Love](https://www.youtube.com/watch?v=nnsSUqgkDwU) | Google | 0:52 | 2009-11-19 | ● |
| G3 | [Google Chrome — Dear Sophie](https://www.youtube.com/watch?v=zhPklt9nYas) | THE AD FACTORY (재업로드) | 1:31 | 2014-06-28 | ● |
| G4 | [Introducing the Google Pixel 9 Pro](https://www.youtube.com/watch?v=OMVpP-Zam1A) | Made by Google | 0:30 | 2024-07-18 | ● |
| G5 | [Ready, set, I/O](https://www.youtube.com/watch?v=QOIDdIzX9uY) | Google | 0:30 | 2025-05-08 | ● |
| G6 | [#Android12: Designed for you](https://www.youtube.com/watch?v=UHQPdP8qgrk) | Android | 0:45 | 2021-05-18 | ● |
| G7 | [2024 — Year in Search](https://www.youtube.com/watch?v=61JHONRXhjs) | Google | 3:56 | 2024-12-13 | ● (앞 42초) |
| G8 | [Google – Welcome to the Gemini era](https://www.youtube.com/watch?v=_fuimO6ErKI) | Google | 1:00 | 2024-05-14 | ● |
| G9 | [Discover Chromebooks - Made for the way you teach](https://www.youtube.com/watch?v=C8O3WhWEhFc) | Google for Education | 0:42 | 2023-08-30 | ● |
| G10 | [Google's newest AI in 90 seconds \| Gemini](https://www.youtube.com/watch?v=_TVnM9dmUSk) | Google | 1:30 | 2023-12-06 | ○ + [측정] |
| G11 | [Making Material You: Introduction](https://www.youtube.com/watch?v=Q42SH-jAn3E) | Google Design | 1:50 | 2023-05-04 | ○ |
| G12 | [Google I/O '23 Opening Film](https://www.youtube.com/watch?v=AxHXEPwPsZY) | Google | 1:48 | 2023-05-11 | ○ |
| G13 | [Google I/O 2024: Opening Film](https://www.youtube.com/watch?v=mQ8k4T5wVgE) | Google | 1:35 | 2024-05-14 | ○ |
| G14 | [Limitless Potential \| I/O 2025](https://www.youtube.com/watch?v=vHBodN0Mirs) | Google | 1:00 | 2025-05-24 | ○ |
| G15 | [2025 — Year in Search](https://www.youtube.com/watch?v=Vv_sjpclsZ8) | Google | 3:42 | 2025-12-08 | ○ |
| G16 | [The Design of Google Pixel 9](https://www.youtube.com/watch?v=SIDz6Z8Ta4M) | Made by Google | 0:55 | 2025-01-16 | ○ |
| G17 | [Google Pixel 10 \| Moving on](https://www.youtube.com/watch?v=fy3iUP3uiws) | Made by Google | 0:30 | 2026-03-23 | ○ |
| G18 | [Create faster with Gemini in Google Workspace](https://www.youtube.com/watch?v=o5Ur1pm4oDA) | Google Workspace | 1:15 | 2026-03-10 | ○ |
| G19 | [Meet Gemini in Chrome](https://www.youtube.com/watch?v=kCTF5urtzoQ) | Google Chrome | 1:00 | 2026-06-02 | ○ |
| G20 | [Google Photos Super Bowl ad: "Loretta"](https://www.youtube.com/watch?v=OrRLcmY9TIM) | Television Ads & Trailers (재업로드) | 1:15 | 2022-04-25 | ○ |

### 그 밖의 깔끔한 제품 영상 (12)

| # | 영상 | 채널 | 길이 | 공개 | 근거 |
|---|---|---|---|---|---|
| O1 | [Introducing Linear Releases](https://www.youtube.com/watch?v=6dIwFoQ0eVg) | Linear | 0:30 | 2026-04-30 | ● |
| O2 | [Introducing Linear Agent](https://www.youtube.com/watch?v=mRql2VJ99gM) | Linear | 0:55 | 2026-03-24 | ● |
| O3 | [Arc 1.0 \| Everything or nothing](https://www.youtube.com/watch?v=n5Vwrj1gEWs) | The Browser Company | 0:34 | 2023-07-25 | ● |
| O4 | [That's Framer: The pro site builder loved by designers](https://www.youtube.com/watch?v=8AHPXm9Y6mI) | Framer | 0:38 | 2025-04-14 | ● |
| O5 | [Notion AI is here, for everyone](https://www.youtube.com/watch?v=RDZ3mY10zY8) | Notion | 0:45 | 2023-02-22 | ● |
| O6 | [New Raycast. Coming 2026](https://www.youtube.com/watch?v=Mi173xGb0ZA) | Raycast | 0:39 | 2025-12-18 | ● |
| O7 | [Phone (2): Come to the bright side](https://www.youtube.com/watch?v=oieVN1CLOaw) | Nothing | 0:38 | 2023-07-11 | ● |
| O8 | [Phone (3): Come to Play](https://www.youtube.com/watch?v=MHGQRnvE9GQ) | Nothing | 0:30 | 2025-07-05 | ● |
| O9 | [introducing OP–1 field](https://www.youtube.com/watch?v=Fab7sp30pg0) | teenage engineering | 0:28 | 2022-05-12 | ● |
| O10 | [All the launches at Config 2025 \| Figma](https://www.youtube.com/watch?v=NHodnYFUT_I) | Figma | 1:21 | 2025-05-07 | ● |
| O11 | [Stripe Sessions 2024](https://www.youtube.com/watch?v=KH0_HM6e66w) | Stripe | 1:49 | 2024-06-04 | ● |
| O12 | [Meet Notion Calendar](https://www.youtube.com/watch?v=C4Q2ezioTUM) | Notion | 1:20 | 2024-01-17 | ● |

### 측정값 한눈에 보기 [측정]

'끝 정적'은 영상 마지막에서 평소 음량(0.5초 RMS의 상위 25% 값)보다 15 dB 넘게 조용한 구간이 몇 초인지예요.

| # | 길이 | 컷 | 평균 샷 | 밝기 | 어두운 비율 | 채도 | 평소 음량 | 끝 정적 | 소리 메모 |
|---|---|---|---|---|---|---|---|---|---|
| A1 Don't Blink | 119s | 81 | 1.45s | 0.18 | 80% | 0.03 | −18 dB | 0초 | 끝까지 음악 |
| A2 iPhone 17 Pro | 60s | 23 | 2.48s | 0.12 | 84% | 0.17 | −17 dB | 5.5초 | 끝 4초는 −120 dB |
| A3 MacBook Air M5 | 50s | 25 | 1.93s | 0.45 | 12% | 0.28 | −19 dB | 5.5초 | 로고 내내 무음 |
| A4 Sep 2025 오프닝 | 95s | 30 | 3.07s | 0.24 | 46% | 0.15 | −15 dB | 0초 | 대신 시작 10초에 −39 dB 정적 |
| A8 Apple Education | 106s | 52 | 2.00s | 0.39 | 14% | 0.28 | −17 dB | 7.0초 | |
| G1 Material 3 Expressive | 38s | 22 | 1.65s | 0.51 | 33% | 0.23 | −10 dB | 1.5초 | 로고에서 한 번 치고 잦아듦 |
| G2 Parisian Love | 52s | 7 | 6.50s | 0.94 | 0% | 0.03 | −28 dB | 1.5초 | 피아노 −40 → −26 dB로 서서히 |
| G3 Dear Sophie | 91s | 33 | 2.68s | 0.81 | 1% | 0.12 | −14 dB | 0.5초 | 피아노 고르게 |
| G4 Pixel 9 Pro | 30s | 0 | 30s | 0.23 | 74% | 0.04 | −14 dB | 1.0초 | 21초에 +12 dB 점프 |
| G5 Ready, set, I/O | 30s | 3 | 7.5s | 0.78 | 12% | 0.20 | −13 dB | 3.0초 | |
| G6 Android 12 | 45s | 5 | 7.5s | 0.70 | 13% | 0.24 | −18 dB | 0초 | 끝까지 음악 |
| G8 Gemini era | 60s | 23 | 2.5s | 0.55 | 22% | 0.15 | −19 dB | 2.5초 | |
| G10 Gemini 90s | 90s | 21 | 4.1s | 0.30 | 52% | 0.25 | −18 dB | 1.0초 | |
| O1 Linear Releases | 30s | 0 | 30s | 0.04 | 100% | 0.00 | −27 dB | 3.0초 | 전체가 조용함 |
| O2 Linear Agent | 55s | 0 | 55s | 0.05 | 100% | 0.11 | −33 dB | 2.5초 | 전체가 아주 조용함 |
| O3 Arc 1.0 | 34s | 19 | 1.71s | 0.39 | 39% | 0.15 | −10 dB | 0초 | 끝까지 큼 |
| O4 Framer | 38s | 3 | 9.4s | 0.07 | 100% | 0.27 | −18 dB | 1.0초 | |
| O5 Notion AI | 45s | 1 | 22.6s | 0.84 | 12% | 0.01 | −18 dB | 1.0초 | |
| O6 Raycast | 39s | 5 | 6.4s | 0.09 | 100% | 0.02 | −12 dB | 5.0초 | |
| O7 Nothing Phone (2) | 38s | 4 | 7.6s | 0.47 | 39% | 0.07 | −14 dB | 5.5초 | |
| O9 OP–1 field | 28s | 8 | 3.1s | 0.71 | 13% | 0.02 | −11 dB | 1.0초 | |
| O10 Figma Config | 81s | 93 | 0.86s | 0.55 | 18% | 0.23 | −17 dB | 1.5초 | |
| O11 Stripe Sessions | 109s | 84 | 1.28s | 0.27 | 60% | 0.58 | −16 dB | 0초 | 끝까지 음악 |

---

## 3. 레퍼런스별 메모

형식: **구조(초)** · **컷** · **타이포** · **색·배경** · **모션** · **UI 보여 주기** · **소리** · **PART로 가져올 것**

### A1. Apple – Don't Blink ★

- **무엇**: 2016년 iPhone 7 발표를 107초로 요약한 영상이에요. 설명란 문구가 "Here it is in 107 seconds. Don't blink."예요. [설명] Cannes Lions 아카이브에 실려 있어요. [기사]
- **구조(초)**: 0–5 검은 바탕에 단어 하나씩: "is / Apple's Big / in / in 107 sec / Ready? / blink" → 6–9 화면을 가득 채운 흰 글자 조각이 지나가며 장면을 닦아 냄 → 10–13 실사 클립(짧게) → 15 "Hello"가 흰 바탕에 거대하게 → 19–23 어둠 속 제품 실루엣 + "This / is" → 24 "7" 거대(흰 바탕) → "Two / Black / really black." → … 66 "super wireless" → AirPods → 74 Watch → 98–105 "nits?"가 강의실 3D 공간으로 튀어나옴 → 106 "Back" 거대 → 108–111 아주 작은 글씨 문단이 한꺼번에 뜸(못 읽게 만든 농담) → 117 흰 바탕 AirPods에서 멈춤. [프레임]
- **컷**: 장면 전환 81회, 평균 1.45초예요. 하지만 같은 검은 바탕의 단어 교체는 측정에 안 잡히니, 실제로는 0.2–0.5초마다 정보가 바뀌어요. [측정] 단어는 대부분 5–7프레임(29.97fps에서 약 0.2초) 머물고, 1–2음절 단어로 골랐어요. 성인이 읽는 속도(초당 약 5단어)와 맞아요. [기사]
- **타이포**: 검정 위 흰 산세리프예요. 기본은 작게(화면 높이 3–4%) 쓰고, 강조 단어만 화면 높이 25–40%로 키우면서 바탕을 흰색으로 뒤집어요. 등장·퇴장에 페이드가 없어요. [프레임]
- **색·배경**: 채도 0.03로 거의 무채색이고, 어두운 프레임이 80%예요. 흰 반전 자체가 '강조' 신호예요. [측정]
- **모션**: 거의 모든 동작이 2D 평면에서 일어나요. 딱 한 번 3D로 깨고 나와요("nits?"). 단어가 자기 뜻을 연기해요. "re-engineered"는 글자가 재조립되고, "to"는 물풍선이 돼 슬로모션으로 터져요. [기사]
- **소리**: 타악기 중심의 빠른 음악이에요. 소리가 계속 쌓이다가 AirPods 장면에서 초인종 '딩동' 한 번으로 갑자기 멈추는 게 웃음 포인트예요. [기사]
- **PART로**: 단어 한 개당 8–12프레임 하드 컷. 강조 단어만 거대하게 + 흰 반전. 쌓다가 한 번에 멈추기. 3D는 딱 한 번만.

### A2. iPhone 17 Pro: The most powerful iPhone ever ★

- **구조(초)**: 0–3 주황 제품 매크로 → 3.3 "ALL"(주황 대문자) → 4–8 "Forged aluminum unibody" → 9–11 "3x better scratch resistance" → 13 A19 Pro 칩 → 15 "Vapor-cooled performance"(열화상 파랑) → 21 "Breakthrough battery life" → 24 "Charge ⚡ up to 50% in 20 minutes" → 27 "All 48MP Fusion rear cameras" → 30 "8x optical-quality zoom" → 31–35 사진 결과 → 36 "Center Stage front camera" → 37–39 "for smarter [화면] group selfies"(두 단어 사이에 제품 화면을 끼움) → 40 "Dual Capture video" → 46–50 세 색 라인업 → 51–60 검정에 주황 사과 로고. [프레임]
- **컷**: 23회, 평균 2.48초예요. 32–33초에는 0.3초 간격 연타를 카메라 셔터 효과음과 맞췄어요. [측정][자막]
- **타이포**: 작은 흰·회색 문구가 정중앙에(화면 높이 약 3%) 있고, 한 화면에 주장 하나예요. 숫자 옆 아이콘(⚡)에만 색을 줘요. [프레임]
- **색·배경**: 검정 프레임이 84%예요. 제품 색(주황)이 유일한 강조색이에요. PART의 amber를 쓰는 방식과 같아요. [측정][추론]
- **소리**: "Habitat Y" by Citizen과 효과음(빗소리, 바삭, 휙, 카메라 셔터, Apple Intelligence 알림음)만 있고 내레이션은 없어요. [자막] 마지막 5.5초가 조용하고, 그중 끝 4초는 완전 무음이에요(−120 dB). [측정]
- **PART로**: 검정 + amber 한 색. 기능 하나에 화면 하나, 작은 캡션 하나. 두 단어 사이에 UI 조각을 끼우는 문장("한 번, [▲] 응원"). 로고는 무음에서.

### A3. The MacBook Air with M5 ★

- **구조(초)**: 0–4 실사(책상) → 5–33 화면 속 앱이 그대로 광고판이 됨: "THRML", "THE NEW MACBOOK AIR"(하늘 사진 위 흰 대문자), "Do more faster with M5 chip", "UP TO 9X FASTER AI PERFORMANCE"(주황, 기울어진 굵은 대문자), "UP TO 18 HOURS OF BATTERY LIFE"(형광 노랑), "Starting at 16GB of unified memory"(포스트잇), "AND 512GB OF STORAGE" → 34–38 흰 문서에 "Great ideas start here"를 타자로 치고 "here"를 블록 선택(파란 하이라이트) → 39–45 책상 위 제품, 작은 문구 "The new MacBook Air with M5" → 45–50 검정에 흰 사과. [프레임]
- **컷**: 25회, 평균 1.93초예요. [측정]
- **타이포**: 이 영상만 예외로 화면 폭 80%를 채우는 좁은 이탤릭 굵은 대문자를 써요. 하지만 그 글자는 자막이 아니라 앱 화면 속 콘텐츠예요. [프레임]
- **소리**: "Let's Start" by Fela Kuti예요(가사가 "Let's start what we have come into the room to do"라 메시지와 겹쳐요). 문자 알림음과 셰이커가 들어가요. [설명][자막] 마지막 5.5초, 로고가 나오는 동안은 무음이에요. [측정]
- **PART로**: 카피를 PART 화면 속 콘텐츠로 넣기(작품 카드 제목, 방명록 글, 검색창). 타자 → 블록 선택 하이라이트로 문장을 마무리하기.

### A4. Apple Event (2025년 9월) 오프닝 "Design is how it works"

- **구조(초)**: 0–10 검정 화면 정중앙에 아주 작은 회색 인용문 "Design is not just what it looks like and feels like. Design is how it works." — Steve Jobs → 11 첫 장면에서 소리가 올라옴 → 11–75 손가락이 무언가를 누르는 매크로(버튼, AirTag, 리모컨, 지도 핀, 충전 표시, Finder 아이콘 클릭, 하트 스티커) 1.5–3초씩 → 76 같은 인용문이 이번엔 큰 글자로, 커서와 함께 타자로 다시 나옴 → 78–95 Apple Park 공중 장면. [프레임]
- **소리**: 인용문 구간에서 −39 dB까지 내려갔다가 11초에 −18 dB로 올라와요. [측정]
- **색**: 따뜻하고 어두운 톤이에요(밝기 0.24). [측정]
- **PART로**: 문장 하나로 열고 같은 문장으로 닫기(수미상관). 시작의 긴 정적. '누르는 순간' 매크로 몽타주.

### A5. iOS 26: Introducing Liquid Glass

- **구조**: 디자인 책임자가 카메라 앞에서 설명하고(내레이션), 흰·연회색 스튜디오 위에 유리 UI 3D 렌더가 나와요. 110초에 "Liquid Glass"라는 글자 자체가 굴절 유리로 나와요. 컷 65회, 평균 4.15초, 밝기 0.6이에요. [프레임][측정]
- **PART로**: 사람 설명과 3D 렌더는 따라 할 수 없어요. 대신 PART 카드 아래 '유리 막대'(사이트 코드에 이미 있어요) 위로 빛 띠가 한 번 지나가는 하이라이트만 빌려 와요(`backdrop-filter` + 움직이는 linear-gradient). [추론]

### A6. WWDC 2025: Watch the Highlights

- **구조**: 파스텔 그라데이션 바탕 위의 UI가 주인공이에요. 채팅 말풍선이 쌓이고, 69–74초에는 여러 언어의 "hello"가 화면 전체를 글자 벽으로 채워요. 92–96초에는 폴더 아이콘 격자가 물결처럼 색을 바꿔요. 컷 38회, 평균 3.4초예요. [프레임][측정]
- **PART로**: 방명록 감상이 화면을 채우는 '글자 벽'. 카드 격자에 불이 물결처럼 켜지는 캐스케이드.

### A7. Hello, MacBook Neo (앞 60초)

- **구조**: 흰 스튜디오에서 손이 제품을 다뤄요. 230초 동안 컷이 2번뿐이에요(거의 원테이크). 27–34초에는 어두워지면서 손이 화면 빛을 엿가락처럼 늘려 꺼내요. 46–50초에는 키보드 키가 종이처럼 흩어졌다가 제자리로 돌아가요. [프레임][측정]
- **PART로**: 카드에서 amber 빛을 '끌어내는' 장난스러운 동작 한 번(빛 = 응원). [추론]

### A8. Apple Education: Ready for every learning opportunity

- **구조**: 실사 교실이에요. 앵무새 한 마리가 교실을 날아다니며 서로 다른 학생 결과물을 이어 줘요. Keynote 슬라이드 "The Velocity of Birds", 포스터 "The Art of Wings", 영상 "The Flight Show"가 나오고, 끝에서 AirDrop으로 공유해요. 컷 52회, 평균 2.0초예요. 음악은 "Dreams" by Old Man Saxon이에요. [프레임][측정][설명]
- **PART로**: 하나의 모티프(amber 빛 점이나 ▲)가 게임·웹·디자인·도구 작품을 차례로 꿰고 지나가는 연결 장치. [추론]

### A9–A14 (메타데이터만 확인)

- **A9 iPhone 18 Pro**: 2026년 최신 Apple 제품 소개 필름(177초)이에요. A2의 문법이 해가 바뀌어도 유지되는지 확인할 때 보세요. [설명]
- **A10 Mac Students**: "students … overcome failure in the pursuit of something great"이 주제예요. 음악은 "I'VE GOT THIS ALL UNDER CONTROL" by Willow Kayne이에요. [설명] '실패하며 만드는 학생' 서사의 참고용이에요.
- **A11 Apple Intelligence | Privacy**: 개념(프라이버시)을 설명하는 245초 필름이에요. 보이지 않는 걸 설명하는 방식의 참고용이에요. [설명]
- **A12 Visual Intelligence (20초)**: 기능 하나를 20초로 보여 주는 최소 단위 광고예요. [설명]
- **A13 Behind the Mac — Greatness**: 만드는 사람들(아티스트·과학자)을 Mac 뒤에서 보여 주는 캠페인이에요. 음악 'Take Back The Power' by Raury예요. [설명] PART가 '만든 사람'을 다룰 때 톤 참고용이에요.
- **A14 Everyone Can Code**: Apple 교육 프로그램 소개(일본어)예요. 교육 맥락에서 Apple이 쓰는 톤 참고용이에요. [설명]

### G1. Introducing: Material 3 Expressive ★ (길이가 가장 비슷해요)

- **구조(초)**: 0–5 연보라 바탕 "Material 3" → 로딩 스피너 → 보라 점 → 살구빛이 번지는 바탕에 "Material 3 Expressive" → 4–6 밝은 회색 위 컴포넌트 격자 → 6–12 검정으로 반전: 버튼 막대가 물결선으로 바뀌고, 모션 곡선 그래프가 그려지고, 곡선을 따라 "motion physics"라는 글자가 흐름 → 13–20 하늘색: Play 버튼이 늘었다 줄며 모양이 바뀌고, 버튼들이 화면에 쏟아지고("Flex"), 일정 RSVP 칩을 선택함 → 18–23 노트 앱, 사진 필터 → 24–30 색 블록과 사진 격자 + "NICE" 글자 도장 → 30–31 검정에 "Display" 서체 견본표 → 32–35 거대한 도형 클로즈업(Play, 보내기 화살표, 체크, NICE)이 0.3초 간격 → 35 Material 로고 → 36–38 검정에 G. [프레임]
- **컷**: 처음 12.9초 동안 0회예요(한 화면 안에서 변형으로 이어 가요). 그 뒤 22회가 몰려 있고, 끝으로 갈수록 0.3초까지 빨라져요. [측정]
- **색·배경**: 장면마다 바탕 단색이 통째로 바뀌어요(연보라 → 검정 → 하늘 → 크림 → 검정). [프레임]
- **모션**: 스프링(튕김), 모양 변형(morph), 누르면 커지는 버튼이에요. Google은 표현 디자인의 다섯 요소로 색, 모양, 크기, 모션, 담기(containment)를 꼽아요. 46개 연구, 18,000명 이상을 조사했고, 18–24세의 선호가 최대 87%였대요. [기사]
- **소리**: 음악만 있어요. [자막] 5초 첫 비트 전에 잠깐 비고, 14초부터 −9~−10 dB로 크게 가다가, G 로고에서 한 번 치고 마지막 1.5초 동안 잦아들어요. [측정]
- **PART로**: 30–40초 광고의 속도 곡선을 그대로 본뜨기 좋아요. 앞 12초는 컷 없이 변형으로, 뒤 20초는 가속으로 가요.

### G2. Parisian Love ★ (사람 없이 UI만으로 감정 만들기)

- **구조(초)**: 흰 화면 검색창에 커서 → 검색어 타자 + 자동완성 → 결과 일부를 확대 → 다음 검색어. 순서는 study abroad paris france → cafes near the louvre → translate tu es très mignon → impress a french girl → chocolate shops paris france → what are truffles → who is truffaut → long distance relationship advice → jobs in paris → AA120 → churches in paris → how to assemble a crib → 48–51 흰 화면에 작은 회색 "Search on." [프레임]
- **컷**: 7회, 평균 6.5초예요. 거의 원테이크처럼 이어 가요. 밝은 프레임이 100%예요. [측정]
- **소리**: 조용한 피아노가 −40 dB에서 −26 dB로 서서히 커지고, 타자 소리가 얹혀요. [측정] 교회를 찾을 때 결혼 종소리, 마지막 검색에서 아기 울음이 들려요. [기사]
- **타이포**: UI 글자 그대로예요(작아요). 극적인 장치는 '검색어'라는 짧은 문장 자체예요. [프레임]
- **PART로**: PART 검색창·학년/분야 필터·응원·방명록 입력만으로 이야기 만들기. 시안 B의 앞부분이에요.

### G3. Google Chrome — Dear Sophie

- **무엇**: 2011년 Chrome 광고예요. BBH New York과 만들었어요. 아빠가 딸 이름으로 Gmail 계정을 만들고, 태어난 날부터 메일을 보내 스크랩북을 만드는 이야기예요. [기사]
- **구조(초)**: 계정 만들기 "dear.sophie.lee" → 몇 년에 걸친 메일 제목 타자("Happy First Birthday!", "You're a Big Sister", "In the Hospital", "Best Father's Day Ever!!!", "FACE PLAN") + 첨부 사진·영상·지도 → 끝: 큰 글씨 편지 "…I've been writing you since you were born … share these with you someday." → "Until then… Love, Dad" → "the web is what you make of it" → 아이콘이 흩어졌다 모여 Chrome 로고. [프레임]
- **컷**: 33회, 평균 2.7초. 밝은 프레임 78%예요. 타자 중인 문장을 화면 높이 20–30%까지 크게 잘라 보여 줘요(카메라가 UI에 바짝 붙어요). [측정][프레임]
- **소리**: 처음부터 끝까지 잔잔한 피아노예요(−15 dB 고르게). [측정]
- **PART로**: '시간이 흐르는 UI'. 한 학생의 카드가 1학년 첫 작품부터 3학년까지 쌓이는 이야기에도 쓸 수 있어요. 타자하는 문장을 화면 높이 25%로 크게 잘라 보여 주기.

### G4. Introducing the Google Pixel 9 Pro ★ (정적 → 폭발의 교과서)

- **구조(초)**: 0–18 검정에 "Hello."(Gemini 그라데이션) → "How can I help you today?" → 흰 글자로 프롬프트를 타자: "Write me a breakup letter. Tell them I've found something new. That actually feels magical. Not just the same old thing. Oh, and have it start, "Dear Old Phone."" → 18–21 화면 빛이 폰 테두리로 빠지며 제품이 나타남(보라 림 라이트) → 21.9 "Oh hi, [폰 사진] AI." — 문장 속 단어 하나를 제품으로 바꿈 → 24 밝은 배경 "Google [폰] Pixel 9 Pro" → 26 "August 13th" → 28 점 하나 → G 로고 + "Learn more at GoogleStore.com". [프레임]
- **컷**: 0회예요(전부 연속). 앞쪽 74%가 검정이고 22초에 흰 배경으로 뒤집혀요. [측정]
- **소리**: 20초까지 −23~−26 dB로 낮다가 21초에 −11 dB로 +12 dB 뛰어요. 음악만 있고 내레이션은 없어요. [측정][자막]
- **PART로**: 어둠 속 타자 → 공개 순간에 소리 +12 dB, 배경 반전. 단어 하나를 UI로 바꿔 넣는 문장. 시안 A·B 모두의 뼈대예요.

### G5. Ready, set, I/O

- **구조(초)**: 하늘·구름과 흰 정육면체 격자 세계에 Google 제품 아이콘이 물체처럼 떠다녀요. 한 문장을 장면마다 나눠 이어 가요: "The news / is in post-training" → "The updates / are being fine-tuned" → "Get ready"(화면을 채운 반복 글자 벽) → I/O 로고 → "is ready to ship" → 흰 화면 "Google I/O / May 20 at 10 am PT" → "io.google". 글자가 3D 벽면에 기울어져 붙어 있어요. [프레임]
- **컷**: 3회예요(대부분 카메라 이동). 밝은 프레임 82%, 마지막 3초는 조용해요(끝 2초는 무음). [측정]
- **PART로**: 한 문장을 장면마다 쪼개 잇기(시안 B 카피 구조), 같은 단어를 반복해서 쌓은 '글자 벽'.

### G6. #Android12: Designed for you

- **구조(초)**: 파스텔 단색 바탕에서 도형 하나가 원 → 물방울 → 삼각형 → 알약으로 바뀌며 UI(재생 버튼, 시계 "9 30", 위젯, 계산기)가 돼요. 20–23초에는 꽃 사진에서 색을 뽑아 UI 색이 바뀌어요(Material You의 핵심). 23–29초에는 다크 모드로 뒤집혀요. 끝은 수십 대의 폰이 격자로 깔려요. [프레임]
- **컷**: 5회, 평균 7.5초예요(변형으로 이어 가요). 음악만 있어요. [측정][자막]
- **PART로**: ▲ 삼각형을 도형 변형의 주인공으로. 홈의 박물관 사진에서 amber를 '뽑아' UI에 입히는 장면.

### G7. 2024 — Year in Search (앞 42초)

- **구조(초)**: 검정에 작은 흰 글자를 타자: "They captivated" → "They captivated millions" → "They had the entire world searching|" → 실사 몽타주 위에 작은 흰 글자 "breakout", "breakout search", "breakout records", "breakout music genre"(같은 단어 뒤만 바뀜) + Google 검색창 알약. 2.5–3.5초와 14.8–16.8초에는 0.08초 간격 깜빡임 연타가 있어요. [프레임][측정] 7개 챕터로 나뉘어요. [설명]
- **PART로**: 반복어 구조(같은 단어 + 뒤만 교체), 0.08초 깜빡임 연타를 절정 직전에 한 번.

### G8. Google – Welcome to the Gemini era

- **구조(초)**: 흰 Google 홈 → 검색창 안에 아이콘이 생겨나며 모양이 바뀜 → 검정에 "Hi I'm Gemini,"(그라데이션 글자) → "Generating…" → 프롬프트 타자 "draw kersploooosh|" → 거대한 알약 버튼("Summarize this email", "Help me write", "Break it down")에 은은한 빛 → 실사 섞임 → 끝: 검정에 "Welcome to the Gemini era", 작은 빛 점 → G. [프레임]
- **컷**: 23회, 평균 2.5초예요. [측정]
- **PART로**: UI를 대표 버튼 하나로 줄여 거대하게 보여 주기(▲ 응원 버튼만 화면 가득).

### G9. Discover Chromebooks — Made for the way you teach

- **구조**: 실사 교실이라 따라 할 수 없어요. 끝 3초만 봐요. 흰 화면 "Made for the way you teach." → 파란 점 → chromebook 로고. [프레임]
- **PART로**: Google식 엔드카드 공식(흰 화면에 한 줄 → 점 하나 → 로고). G4도 같은 공식이에요.

### G10. Google's newest AI in 90 seconds | Gemini

- 90초에 7개 챕터(0 소개 / 15 멀티모달 / 32 AlphaCode 2 / 44 소프트웨어·디자인 / 56 안전 / 64 미래 / 73 모델 크기)예요. 한 주제에 10–17초를 써요. [설명] 컷 21회, 평균 4.1초예요. [측정]
- **PART로**: '설명형' 광고라면 주제 하나에 10초 안쪽으로. PART는 30–40초라 기능 세 개(둘러보기·응원·방명록)가 한계예요. [추론]

### G11–G20 (메타데이터만 확인)

- **G11 Making Material You**: "What is design?"으로 시작하는 Google 디자인 철학 단편 시리즈의 소개편이에요. 설명란에 '시적인 대본'이 따로 있대요. [설명]
- **G12–G14 I/O 오프닝 필름**: 2023은 "make AI helpful for everyone"이 주제예요. 2024는 '지난 1년 혁신 돌아보기' 구성으로, 챕터가 0/35/60초예요. 2025 'Limitless Potential'은 60초에 4개 챕터(0/9/20/30초)예요. [설명] 행사 오프닝은 '한 해를 쭉 훑는 몽타주'가 공식이에요. [추론]
- **G15 2025 — Year in Search**: G7과 같은 구조의 다음 해 판이에요. [설명]
- **G16 The Design of Google Pixel 9**: 소재·곡면을 보여 주는 55초 디자인 필름이에요. [설명]
- **G17 Pixel 10 "Moving on"**: "Keeping a device that doesn't keep up?" — 비교 광고 30초예요. [설명]
- **G18 Gemini in Google Workspace**: Docs·Sheets·Slides·Drive 기능을 75초에 묶었어요. [설명]
- **G19 Meet Gemini in Chrome**: "Whatever your side quest…" 60초예요. [설명]
- **G20 Loretta**: 2020 슈퍼볼 광고예요. 사진과 Google Assistant UI로 아내를 기억하는 노인의 이야기예요. 공식 업로드를 찾지 못해 재업로드본을 실었어요. [설명][추론]

### O1. Introducing Linear Releases ★ (원테이크 + 고정폭 글자)

- **구조(초)**: 거의 검정(밝기 0.04)인 바탕에 가는 회색 선들이 나뭇가지처럼 갈라지는 릴리스 그래프와 작은 라벨이 있고, 카메라가 천천히 흘러가요 → 9–11 정중앙에 작은 고정폭 대문자 "PLAN AND TRACK RELEASES" → 11–16 기울어진 3D 패널 사이로 카메라 이동 → 다시 그래프 → 22–26 블록 커서 타자 "RELEASES█" → "A█" → "AVAILABLE NOW█" → 27–30 Linear 로고. [프레임]
- **컷**: 0회예요(완전한 원테이크). 채도 0, 음악은 −29 dB로 조용해요. [측정]
- **PART로**: 원테이크 카메라 + 블록 커서 + 고정폭 대문자 라벨. 조용한데도 싸 보이지 않는 이유는 1px 선, 낮은 대비, 아주 작은 글자의 절제예요. [추론]

### O2. Introducing Linear Agent

- **구조**: 어두운 UI 한 장을 3D로 눕혀 놓고 카메라가 그 위를 미끄러져요(컷 0회). 끝: "Linear"가 흐릿했다가 선명해짐 → "Linear. At your command."(굵은 Linear + 회색 꼬리말) → 로고. 음악 −34 dB. [프레임][측정]
- **PART로**: `perspective` + `rotateX` 평면 위 카메라 활공. HTML로 가장 쉽게 '고급스러움'이 나는 기법이에요. [추론]

### O3. Arc 1.0 | Everything or nothing

- **구조(초)**: 흑백 기록영상(비행기 시험 발사) + 세리프 "1.0s" → 액자 속 짧은 영상들 사이사이에 검은 카드와 세리프 단어 하나씩: "can mean / everything / or / nothing" → 다시 비행기 발사 → "Arc" "v1.0" → 제품 화면 → "Available to all" "Today" → 파란 카드 로고 → arc.net. 설명란은 "1.0s could mean everything, or they could mean nothing."이에요. [프레임][설명]
- **컷**: 19회, 평균 1.7초예요. 음악은 처음부터 끝까지 커요(−11 dB). [측정]
- **PART로**: 세리프(PART 로고와 같은 계열) 단어 카드 리듬. 한 문장을 단어 카드 네 장으로 쪼개기.

### O4. That's Framer

- **구조(초)**: 검정 + 파란 3D 리본 → "Get started for free" 버튼이 타자로 만들어지고 내비 메뉴, 큰 글자 "The Internet Canvas" → 에디터로 줌아웃 → Figma 아이콘 붙여넣기 → 17–18 웹사이트 화면들이 부채처럼 쏟아짐 → "Imagine it & publish it" → 32–33 정중앙에 거대한 "Publish" 버튼을 커서가 클릭 → 로고. [프레임]
- **컷**: 3회예요. [측정]
- **PART로**: 절정을 '거대한 버튼 한 번 클릭'으로(▲ 응원). 작품 카드가 부채처럼 쏟아지는 장면.

### O5. Notion AI is here, for everyone

- **구조**: 흰 문서 UI 한 장 위를 카메라가 줌인·팬해요(컷 1회). 커서가 체크박스와 AI 메뉴를 눌러요. 사용자의 혼잣말이 짧게 들어가요("Oh no… Let's do this. One down, two to go… And that's a wrap!"). 클릭·알림·타자 효과음도 있어요. [자막] 40–45초 검정에 "Your wiki, docs," → "& projects" → "Now with AI✦" → 로고, 마지막 1초는 무음(−78 dB). [프레임][측정]
- **PART로**: 확대 배율 차이로 리듬 만들기(전체 페이지 ↔ 제목 글자 하나).

### O6. New Raycast. Coming 2026

- **구조(초)**: 흐릿한 흑백 실크 질감 바탕 위의 유리 같은 UI 패널을 아주 가깝게 보여 줘요. 거대한 "Search" 입력창에 "clipboard"를 타자하고, 이모지 격자에서 선택 칸이 주황 테두리로 커지고, 음성 파형 알약이 나와요 → 28–36 검정에 작은 고정폭 대문자 "NEW   LAUNCHER DESIGN" → "NEW   COMPACT MODE" → "NEW   VIDEO FEATURES" → "NEW   AI CHAT" → "NEW   RAYCAST" → "COMING 2026" → 로고. 'NEW'는 고정이고 뒤 단어만 슬롯머신처럼 바뀌어요. [프레임]
- **PART로**: '고정어 + 교체어' 구조. 예: "작품   웹" → "작품   게임" → "작품   디자인" → "작품   도구".

### O7. Phone (2): Come to the bright side

- **구조**: CGI 문어라 따라 할 수 없어요. 끝부분만 봐요. 검정에 아주 작은 글자 "Come to the bright side" → "phone (2)" → "nothing.tech" → 점선 빛줄기(Glyph)가 한 획씩 그려지며 제품 뒷면이 돼요. 마지막 5.5초는 소리가 거의 없어요(−40~−54 dB). [프레임][측정]
- **PART로**: 빛이 선을 따라 그려지며 로고가 되는 '라이트 트레이스'(SVG `stroke-dashoffset`).

### O8. Phone (3): Come to Play

- **구조**: 실사 식당 장면이라 따라 할 수 없어요. 25–30초에 검정에서 파란 지평선 역광 실루엣으로 제품이 드러나요. 채도 0.46. [프레임][측정]
- **PART로**: 역광 실루엣 공개(배경 그라데이션 + 검은 실루엣이 서서히 노출).

### O9. introducing OP–1 field

- **구조(초)**: 검정에 아주 작은 소문자 "the beauty of evolution." → 흰 바탕 매크로 → "a decade of ideas." / "a decade of improvements." / "a decade of refinements."(같은 자리, 마지막 단어만 교체) → "thinner, louder, better." → 제품 전체 → "the all new" → "OP–1 field" 로고타입. [프레임]
- **컷**: 8회, 평균 3.1초. 채도 0.02, 밝은 프레임 73%. [측정]
- **PART로**: 아주 작은 글자 + 같은 문형 반복. "조용한데 고급스러운" 쪽의 최고 예시예요. (단, PART 이전 시안은 조용해서 거절됐으니 이 톤은 오프닝·엔딩에만 써요.)

### O10. All the launches at Config 2025 | Figma

- **구조**: 제품마다 단색 '챕터 카드'(자주색 "Figma", 검정 "Figma Sites", 손글씨 밑줄 "Figma Draw")가 나오고, 그 제품 UI를 커서가 조작한 뒤 다음 챕터로 가요. [프레임]
- **컷**: 93회, 평균 0.86초로 가장 빨라요. 색이 풍부하고(채도 0.23), 끝은 무음이에요. [측정]
- **PART로**: 분야별 챕터 카드(웹 / 게임 / 디자인 / 도구)를 단색 배경으로 빠르게.

### O11. Stripe Sessions 2024

- **구조**: 행사 실사 요약이라 대부분 따라 할 수 없어요. 무대 조명이 자홍·보라·주황이에요(채도 0.58, 이번 목록 중 최고). 끝에 그라데이션 위 테두리 상자 워드마크 "stripe | SESSIONS"가 나와요. 컷 84회, 평균 1.28초예요. [프레임][측정]
- **PART로**: 참고만 해요. 테두리 상자 워드마크 정도.

### O12. Meet Notion Calendar

- **구조**: 제품 책임자가 소파에 앉아 설명하고 화면 녹화가 섞여요. 컷 21회예요. [프레임][측정]
- **PART로**: '피할 것'의 예예요. 사람이 설명하지 않으면 성립하지 않는 구조라 우리 제작 방식으로는 못 만들어요.

---

## 4. 공통 문법

### 4-1. Apple 방식

1. **검은 바탕 + 강조색 하나.** 하드웨어 필름은 어두워요(iPhone 17 Pro 어두운 프레임 84%, Don't Blink 80%). 강조색은 그 해 제품 색 하나뿐이에요(주황). 소프트웨어 필름(WWDC, Liquid Glass)만 밝아요(밝기 0.6). [측정]
2. **한 화면 한 주장, 명사구.** "Forged aluminum unibody", "Breakthrough battery life", "Dual Capture video". 동사도 형용사 수식도 거의 없어요. [프레임]
3. **크기는 극단으로.** 캡션은 화면 높이 3–4%, 강조 단어는 25–40%예요. 그 사이 크기가 거의 없어요. 큰 단어가 나올 때 바탕을 흰색으로 뒤집어요. [프레임]
4. **글자는 컷으로.** 단어 하나를 5–7프레임 동안 보여 주고 다음 단어로 하드 컷해요. 페이드·슬라이드 등장이 없어요. [기사][프레임]
5. **단어가 뜻을 연기해요.** "re-engineered"가 재조립되고, "to"가 물풍선이 돼요. 다만 이런 장난은 한 편에 두세 번뿐이에요. [기사]
6. **쌓다가 멈춰요.** 빠르게 쌓다가 하얀 여백과 '딩동' 한 번으로 끊어요. 시작은 긴 정적이에요(2025 오프닝 −39 dB, 10초). [기사][측정]
7. **제품은 '누르는 순간'으로 보여 줘요.** 손끝이 버튼을 누르는 매크로가 이어져요. 화면은 앱 안의 콘텐츠가 곧 카피예요(MacBook Air M5). [프레임]
8. **음악은 노래 한 곡 + 효과음 몇 개.** 제품 광고에는 내레이션이 없어요(iPhone 17 Pro, MacBook Air M5). 노래 가사가 메시지와 겹치게 골라요(Fela Kuti "Let's Start"). [자막][설명]
9. **엔딩은 로고 하나, 무음.** iPhone 17 Pro와 MacBook Air M5는 마지막 5.5초, Apple Education은 7초 동안 사과 로고만 두고 소리를 꺼요. [측정]

### 4-2. Google 방식

1. **밝은 단색 면이 통째로 바뀌어요.** 연보라 → 하늘 → 크림처럼 장면마다 바탕색이 갈아 끼워져요. 다크는 '반전 순간'에만 써요(M3 Expressive 6초, Pixel 9 Pro는 반대로 어둠 → 밝음). [프레임][측정]
2. **도형이 주인공이에요.** 원·알약·물방울·삼각형이 변형되며 UI가 되고, 스프링으로 튕겨요(Android 12, M3 Expressive). [프레임]
3. **문장을 장면마다 쪼개요.** "The news / is in post-training" → "The updates / are being fine-tuned"(I/O). 문장 속 단어 하나를 제품으로 바꿔 넣어요("Oh hi, [폰] AI."). [프레임]
4. **UI로 이야기해요.** 검색어(Parisian Love), 메일 제목(Dear Sophie), 프롬프트(Pixel 9 Pro), 타자 중인 문장(Year in Search). 타자 소리가 리듬을 만들어요. [프레임][측정]
5. **사람 냄새 나는 구체적인 문장을 써요.** "how to assemble a crib", "Dear Old Phone", "draw kersploooosh". 추상적 슬로건이 아니에요. [프레임]
6. **앞은 이어 가고, 뒤는 가속해요.** M3 Expressive는 0–12.9초 컷 0회, 그 뒤 22회예요. Pixel 9 Pro와 Ready set I/O는 컷 대신 카메라 이동으로 장면을 넘겨요. [측정]
7. **엔딩 공식: 한 줄 → 점 하나 → 로고.** 흰 화면에 한 줄("Made for the way you teach.", "August 13th"), 점 하나, G 로고 순서예요. [프레임]

### 4-3. 둘 다 피하는 것 (싸 보이거나 AI가 만든 것처럼 보이는 것)

| 피하는 것 | 레퍼런스는 대신 이렇게 해요 |
|---|---|
| 모든 문장이 0.5초 페이드 + 위로 살짝 떠오르며 등장 | 하드 컷(Don't Blink), 타자 + 커서(Pixel 9 Pro, Linear, Dear Sophie), 물체 표면에 붙은 글자(I/O) |
| 처음부터 끝까지 같은 템포 | 원테이크 정속 구간과 0.08–0.3초 연타 구간이 한 편 안에 같이 있어요(M3 Expressive, Year in Search) |
| 소리가 처음부터 끝까지 같은 크기(벽지 같은 음악) | 공개 직전 정적 → +12 dB(Pixel 9 Pro), 로고는 조용할 때(60초 이하 18편 중 14편) |
| 의미 없는 그라데이션 블롭, 떠다니는 입자, 렌즈 플레어 | 빛은 이유가 있을 때만: 화면 빛이 테두리로 빠짐(Pixel 9 Pro), 'Generating…'에만 반짝임(Gemini) |
| 모든 요소 정중앙 + 같은 중간 크기 글자 | 아주 작은 캡션과 거대한 단어 두 종류만 |
| 한 화면에 문장 두세 줄 | 한 화면 한 주장, 명사구 |
| 실제와 다른 가짜 UI, lorem ipsum, "Project 1" 같은 더미 | 실제 같은 구체적 내용(실제 검색어, 실제 메일 제목) |
| "혁신적인", "무한한 가능성" 같은 형용사 카피 | 동작을 보여 줌(Publish 클릭, 체크박스 체크) |
| 로고에 광채·회전·파티클 | 로고는 가만히, 작게, 조용할 때 |
| 이모지·✨·스톡 아이콘·두꺼운 그림자·3D 돌출 글자 | 제품 자체의 아이콘과 글꼴만 |
| 3D·패럴랙스를 매 장면에 | Don't Blink는 3D를 딱 한 번(nits?) |
| 기술 스펙 자랑(서버, 코드 줄 수) | 사용자가 얻는 것만 |
| 단조로운 기본 easing(linear, ease) | Apple은 하드 컷이나 아주 짧은 ease-out, Google은 스프링 오버슈트 |

**PART 이전 시안 진단** [추론 — 영상은 보지 않았고 `docs/ad/*.html`의 문구만 봤어요]

- **1편(index.html)**: "링크 한 줄로, / 끝나던 수행평가." → 사용자 규칙 위반이에요(수행평가 프레임). 출발점도 부정문이에요.
- **2편(ad2.html)**: "링크 한 줄 / 작품처럼 / 사용법 / 내 작품 걸기 / 링크에 사진과 설명을 붙이면, 전시 페이지가 돼요." → 사용법 시연(튜토리얼) 흐름이에요. 기능은 설명되지만 감정이 움직이는 순간이 없어요.
- **3편(ad3.html, 전시관)**: "고등학생 네 명 / 순수 JavaScript, Cloudflare Workers · D1 · R2 / 코드 3,000줄 · PR 27번 · 자동 테스트 75개" → 만든 사람 자랑과 기술 스펙이에요. 보는 사람(학생)의 관심 밖이고, 조용한 박물관 톤이라 '터지는 순간'이 없어요. 사용자가 "극적인 것도 없고"라고 한 지점과 맞아요.
- **4편(ad4.html)**: "제출은 / 그리고, 끝.", "핵심은, 세 가지.", "서버 없이, 무료로." → 발표 슬라이드 문법(목차, 항목 나열)이에요. '제출'은 과제를 떠올리게 해요.
- **공통**: 사이트 홈의 큰 문구 "수행평가로 만든 그 페이지, 링크 말고 작품으로 걸어 보세요."를 광고에 가져오면 안 돼요. 사이트 문구와 광고 규칙이 충돌하니 주의하세요.

### 4-4. 덤: 툴 회사들(Linear·Raycast·Framer·Notion·Arc·Nothing·teenage engineering)에서 따올 것

- **원테이크 카메라**: 큰 UI 한 장 위를 미끄러지기(Linear 두 편 컷 0회, Notion AI 컷 1회).
- **고정폭 대문자 라벨 + 블록 커서**: "PLAN AND TRACK RELEASES", "AVAILABLE NOW█".
- **고정어 + 교체어**: "NEW   ___"(Raycast), "a decade of ___."(OP–1).
- **거대한 버튼 한 번 클릭**: Framer "Publish".
- **세리프 단어 카드**: Arc "can mean / everything / or / nothing" — PART 로고가 세리프라 잘 맞아요.
- **라이트 트레이스 엔딩**: Nothing Glyph.

---

## 5. 우리 제작 방식으로 옮기는 법 (HTML + numpy)

제작 방식: HTML 한 페이지가 시간값 `t`로 모든 프레임을 그리고, 30fps로 캡처해요. 음악은 numpy로 합성해요. 그래서 모든 움직임은 **`t`의 순수 함수**여야 해요(CSS transition 금지).

### 5-1. 시간 단위

- 1프레임 = 1/30초 ≈ 0.033초.
- 음악은 **120 BPM**을 권해요. 한 박 = 0.5초 = **15프레임**, 8분음표 = 7.5프레임이에요. 컷과 히트를 프레임 경계에 맞추기 쉬워요.
- 단어 한 개 노출: 영어 레퍼런스는 5–7프레임이에요. [기사] 한국어는 어절이 길어서 **2음절 8프레임, 3–4음절 10–12프레임, 강조 단어 15–24프레임**을 권해요. [추론]

### 5-2. 기법 레시피

| 기법 | 레퍼런스 | 구현 |
|---|---|---|
| 단어 하드 컷 | A1 | `[t_in, text, size, invert]` 배열에서 지금 `t`에 해당하는 것 하나만 그림. opacity 보간 없음 |
| 흰 반전 | A1 | 강조 단어 구간에서 `body` 배경 #000 ↔ #fff, 글자색 반대로. 1프레임 만에 |
| 타자 + 커서 | G2, G4, O1 | `n = floor((t - t0) * cps)`, 글자마다 시드 난수로 ±0.03초 흔들기. 커서는 타자 중엔 계속 켜짐, 멈추면 `floor(t*2)%2`로 깜빡임 |
| 한국어 타자 | (추론) | 음절 단위로 0.09–0.14초. 자모 조합까지 흉내 내면(ㅂ→바→반) 더 진짜 같지만 선택 사항이에요 |
| 원테이크 카메라 | O1, O2, O5 | `#world` 하나에 `translate(-x,-y) scale(s)`. 키프레임 사이를 easing으로 보간 |
| 3D 눕힌 평면 | O2 | `perspective: 1800px; transform: rotateX(55deg) rotateZ(-18deg)` 평면 위에 카드들, 카메라는 평면의 translate만 움직임 |
| 스프링 | G1, G6 | 아래 5-3의 공식 |
| 도형 변형 | G1, G6 | 알약 ↔ 원 ↔ 둥근 사각형은 `border-radius`와 width/height 보간. 삼각형 ↔ 빛기둥은 `clip-path: polygon()` 꼭짓점 보간(점 개수를 같게) |
| 스포트라이트 공개 | (A안) | 카드마다 위에서 내려오는 `radial-gradient(ellipse at 50% 0%, rgba(242,179,61,.35), transparent 60%)` 오버레이. 켜지는 순간 0 → 1을 4프레임에. 카드끼리 2프레임씩 어긋나게 |
| 숫자 롤링 | (A·B안) | 자리마다 0–9 세로 띠를 `translateY`. 바뀌는 자리만 굴림 |
| 깜빡임 연타 | G7, G1 끝 | 2–3프레임마다 다른 카드 전체 화면. 연타는 1초 안쪽으로만 |
| 라이트 트레이스 | O7 | SVG path의 `stroke-dasharray = 길이`, `stroke-dashoffset`을 길이 → 0 |
| 유리 하이라이트 | A5 | 카드 하단 유리 막대 위로 `linear-gradient(100deg, transparent, rgba(255,255,255,.18), transparent)`의 `background-position`을 이동 |

**Easing 값** [추론, 업계 관용값]

- Apple식 짧은 등장: `cubic-bezier(0.16, 1, 0.3, 1)` (expo-out), 4–6프레임.
- 카메라 크게 당기기(공개): `cubic-bezier(0.83, 0, 0.17, 1)` (expo-in-out), 60–90프레임.
- 쓰지 말 것: `linear`, CSS 기본 `ease`.

### 5-3. 스프링 공식 (Google식 튕김)

```js
// t: 시작 후 경과 초, 반환: 0 → 1 (넘쳤다가 돌아옴)
function spring(t, { zeta = 0.6, omega = 14 } = {}) {
  if (t <= 0) return 0;
  const wd = omega * Math.sqrt(1 - zeta * zeta);
  return 1 - Math.exp(-zeta * omega * t) *
    (Math.cos(wd * t) + (zeta * omega / wd) * Math.sin(wd * t));
}
// 버튼 '쿵' 누름: zeta 0.5, omega 18 / 칩이 튀어나옴: zeta 0.6, omega 14 / 큰 면이 열림: zeta 0.85, omega 9
```

M3 Expressive의 공식 스프링 토큰 값은 이번에 확인하지 못했어요. 위 숫자는 제가 정한 출발점이니 눈으로 보고 조정하세요. [추론]

### 5-4. 글꼴과 크기 (1920×1080 기준) [추론]

- 본문·캡션: Pretendard(또는 Apple SD Gothic Neo) 600, **30–34px**(화면 높이 약 3%), 자간 −0.01em.
- 강조 단어: Pretendard 800, **360–520px**, 자간 −0.04em, 줄간 1.0.
- PART 로고: 기존과 같은 세리프(Didot / Bodoni 72), 흰 P + amber(#F2B33D) ART.
- 라벨: SF Mono / ui-monospace 500, **18–20px**, 영문 대문자, 자간 0.18em(예: `GUESTBOOK`).
- 색: 배경 #000(Apple안) 또는 #0B0B0C, 본문 #F5F5F7, 보조 #8A8A8E, 강조 #F2B33D 하나만.

### 5-5. 쓸 수 있는 이미지

- `frontend/img/hero.jpg` (= `docs/slides/media/hero.jpg`, 1000×777): 홈 화면 무대 사진(박물관)이에요. 1080p 전체 화면으로 쓰기엔 작아요. 화면의 60% 이하로 쓰거나, 어둡게 + 살짝 흐리게 해서 배경으로 쓰세요.
- `docs/slides/media/home.jpg`, `works.jpg`(1280×800), `wall-home.jpg`, `wall-works.jpg`, `wall-signup.jpg`(1440×900): 사이트 스크린샷이에요. 카드 질감과 색을 맞추는 기준으로 쓰고, 실제 장면은 HTML로 다시 그리는 게 선명해요.
- `docs/slides/media/comp-*.jpg`(Behance, Classroom, GitHub Pages, Notion, Padlet)는 쓰지 마세요. 남의 서비스 화면이고, 특히 Classroom은 '과제' 맥락을 끌고 와요.

### 5-6. 음악·효과음 레시피 (numpy) [추론, 측정값을 목표로 삼음]

| 소리 | 만드는 법 | 쓰는 곳 |
|---|---|---|
| 룸톤 | 핑크 노이즈 −45 dBFS, 200Hz 저역통과 | 오프닝 정적(완전 무음보다 '방 안' 느낌) |
| 킥 | 사인파, 주파수 120 → 45Hz를 60ms에 내림, 진폭 지수 감쇠 0.25초 | 박자 |
| 하이햇 | 화이트 노이즈 30ms, 7kHz 고역통과 | 8분음표 |
| 타자 소리 | 노이즈 8–15ms, 2–5kHz 대역통과, 세기 ±3 dB, 시각 ±15ms 흔들기 | 타자 |
| 클릭(버튼) | 노이즈 5ms + 사인 2.2kHz 20ms | 커서 클릭 |
| 응원 '톡' | 사인 660 → 990Hz 60ms 미끄럼 + 짧은 잔향 | ▲ 누름 |
| 서브 드롭 | 사인 80 → 30Hz를 1초, 진폭 감쇠 | 공개 히트 |
| 라이저 | 화이트 노이즈 + 대역통과 중심 300 → 6000Hz를 3초, 볼륨 ↑ | 절정 직전 |
| 벨(엔딩) | 비정수배 배음 1, 2.76, 5.40, 8.93배, 각각 지수 감쇠 2.5초 | 로고 |
| 정적 | 샘플 0, 앞뒤 5ms 페이드로 '틱' 소리 방지 | 히트 직전, 로고 직전 |

**크기 목표**: 조용한 구간 −30~−26 dB, 본 음악 −14~−10 dB, 공개 히트는 직전보다 **+12 dB**(Pixel 9 Pro), 정적은 −60 dB 아래로 **0.6–2초**, 로고 구간은 벨 하나 또는 무음.

**AI 음악처럼 들리지 않게**: 끝없이 깔리는 패드 소리를 쓰지 말고, 건조한 타악기 + 짧은 멜로디 훅 하나로 가요. 그리고 꼭 **멈춰요**.

---

## 6. 스토리보드 A — Apple 쪽: 「불 켜기」 (36초) ★ 추천

**한 줄 콘셉트**: 새벽에 혼자 만든 작품, 본 사람은 0명이에요. 불이 켜지면 모두가 봐요.
**극적 장치 세 개**: ① "0명." 흰 반전 + 음악 정지 + 2초 정적(대비), ② 스위치 '딸깍' → 작품 벽에 스포트라이트가 줄줄이 켜짐(공개), ③ 가속 몽타주 → 하드 스톱 → 무음 속 로고(멈춤).
**주 레퍼런스**: A1 Don't Blink(단어 리듬·흰 반전·멈춤), G4 Pixel 9 Pro(어둠 → 공개, +12 dB), A2 iPhone 17 Pro(한 화면 한 기능, 작은 캡션), A4 2025 오프닝(정적·누르는 순간 매크로), A3 MacBook Air(UI 속 카피).
**음악**: 120 BPM, 건조한 킥·하이햇·마림바(또는 짧은 피아노 스타브) 훅, 단조로 시작해 히트에서 장조로.

| 시간(초) | 화면 | 카피(정확히) | 모션 | 소리 |
|---|---|---|---|---|
| 0.0–1.0 | 완전한 검정. 정중앙에 가는 흰 텍스트 커서(2×30px) | — | 커서 1Hz 깜빡임 | 룸톤만 (−45 dB) |
| 1.0–3.0 | 커서 아래에 아주 작은 회색 캡션 | **새벽 2시 13분** | 하드 컷 등장 | 룸톤 |
| 3.0–7.5 | 만드는 순간 매크로 6컷 × 0.75초(=1.5박). 모두 화면 높이를 꽉 채운 UI 클로즈업: ① 코드 한 줄 타자 `if (score > best) {` ② 색상 선택기를 #F2B33D로 끌기 ③ 영단어 카드가 뒤집힘 ④ 시간표 칸 하나 채우기 ⑤ 단위 변환기에 숫자 입력 ⑥ "다시 하기" 버튼 누름. 왼쪽 아래에 작은 라벨(사이트의 실제 분야 이름) | 라벨: **게임 · 웹사이트 · 공부 · 학교생활 · 도구 · 게임**(장면마다 하나) | 컷마다 1.00 → 1.04 천천히 밀기 | 3.0에 킥 4분음표 진입(−26 dB), 장면마다 효과음 1개(타자, 드르륵, 팔락, 톡, 딸깍) |
| 7.5–8.25 | 검정 + 작은 흰 글자 | **다 만들었어요.** | 하드 컷 | 하이햇 8분음표 추가 |
| 8.25–8.75 | 〃 | **그런데** | 하드 컷 | 〃 |
| 8.75–9.5 | 〃 | **본 사람은** | 하드 컷 | 〃 (킥이 한 박 쉼 = 예고) |
| 9.5–10.3 | **흰 바탕**에 거대한 검은 "0"(화면 높이 60%), 옆에 작은 "명." | **0명.** | 1프레임 반전, 움직임 없음 | 낮은 '쿵'(서브 45Hz 0.6초) 그리고 **모든 음악 정지** |
| 10.3–12.0 | 다시 검정. 정중앙 커서가 두 번 깜빡이고 사라짐 | — | — | **정적** (−60 dB 아래, 1.7초) |
| 12.0–12.5 | 검정 위로 위에서 amber 빛기둥 하나가 내려와 카드 한 장을 비춤(반응 속도 게임 카드: 사진, 제목, 한 줄 소개, ▲ 11) | — | 빛 0 → 1, 4프레임 | 스위치 **'딸깍'** 한 번 |
| 12.5–15.5 | 카메라가 크게 물러나며 어두운 벽 전체가 드러남. 카드 24장 이상, 왼쪽부터 스포트라이트가 2프레임 간격으로 줄줄이 켜짐. 바닥에 홈 무대 사진을 어둡게 깔아도 좋아요 | — | scale 1.0 → 0.28, expo-in-out 90프레임 | **히트**: 서브 드롭 + 킥 + 코드 스타브, 정적에서 곧바로 본 음악 −12 dB |
| 14.5–16.0 | 벽 아래 중앙에 작은 흰 캡션 | **이제, 모두가 봐요.** | 하드 컷 | 그루브 |
| 16.0–18.0 | 카드 한 장으로 다시 줌인. 사진 → 제목/한 줄 소개 → "바로 해 보기 ↗" 버튼이 차례로 맞물려 붙음. 부품마다 아래에 작은 이름표 | **사진 한 장.** (16.0) / **한 줄 소개.** (16.6) / **바로 해 보기.** (17.2) | 부품마다 6프레임 expo-out | 붙을 때마다 '톡'(박자에 맞춤) |
| 18.0–20.5 | 전시관 머리: 검색창 + 분야 칩 `전체 웹사이트 게임 학교생활 공부 도구` + `인기순 최신순`. 검색창에 "2학년"이 쳐지고(18.2–18.7), 커서가 "게임" 칩(19.3)을 누르면 아래 격자가 재배열 | **학년별로, 분야별로.** | 칩 눌림 0.94 → 1.0, 카드는 FLIP 재배치 12프레임 | 타자 소리, 클릭 |
| 20.5–21.5 | 화면 가득 넓은 응원 캡슐 버튼 "▲ 응원 11" | **응원은** (20.5) / **한 사람에 한 번.** (21.0) | 정지 | 킥만 남기고 잠깐 비움 |
| 21.5–22.5 | 커서가 누름 → 삼각형이 amber로 채워지고 11 → 12 | — | 누름 0.94 → 1.0, 숫자 롤링 | 응원 '톡' + 작은 벨 |
| 22.5–24.0 | 숫자가 12 → 48로 빠르게 굴러감(여러 사람이 한 번씩) | **그래서 더 진심이에요.** | 숫자 롤링 가속 | '톡' 소리가 점점 빨라짐(8분 → 16분) |
| 24.0–28.0 | 헤더 `GUESTBOOK · 방명록`. 한 줄 감상이 아래에서 위로 쌓임(24.2, 24.9, 25.6, 26.2, 26.7, 27.1, 27.4초) | **3판 연속 졌어요. 한 판만 더.** / **배경 색 어떻게 고른 거예요?** / **우리 반 시간표 이걸로 바꿨어요.** / **버튼 누르는 소리가 좋아요.** / **다음 작품도 기다릴게요.** / **저도 하나 걸어 볼게요.** / **최고예요.** | 말풍선마다 스프링(zeta 0.7) | 말풍선마다 '뽁', 음높이가 조금씩 올라감 |
| 28.0–30.0 | 서로 다른 작품 카드 8장이 전체 화면으로 0.25초씩(게임, 웹, 디자인, 도구가 섞이게) | — | 하드 컷 | 라이저 시작, 스네어 8분음표 |
| 30.0–31.0 | 카드 8장이 0.125초씩 | — | 하드 컷 | 스네어 16분음표 |
| 31.0–31.5 | 카드 7장이 2프레임씩(깜빡임 연타) | — | 하드 컷 | 32분음표 롤 + 라이저 정점 |
| 31.5–32.3 | **완전한 검정** | — | — | **정적** (0.8초, 5ms 페이드로 끊기) |
| 32.3–33.3 | 정중앙 세리프 로고 **PART**(흰 P + amber ART, 높이 약 200px) | — | 하드 컷, 움직임 없음 | 벨 한 번(−18 dB, 2.5초 잔향) |
| 33.3–34.3 | 로고 아래 작은 회색 | **학생 작품 전시관** | 하드 컷 | 벨 잔향 |
| 34.3–36.0 | 그 아래 고정폭 작은 글자 | **p-art.swx2.workers.dev** | 하드 컷 | 무음 |

**이 안이 설명하는 것**: 작품 카드(사진·한 줄 소개·바로 해 보기), 학년·분야로 둘러보기, 한 사람 한 번 응원, 방명록. PART가 하는 일 네 가지가 모두 들어가요.

---

## 7. 스토리보드 B — Google 쪽: 「검색창으로 쓰는 이야기」 (34초)

**한 줄 콘셉트**: 누군가 검색창에 "2학년"을 치고 게임 칩을 눌러요. 그 사람이 해 보고, 응원하고, 한 줄을 남겨요. 그 한 줄이 만든 사람에게 닿는 순간, 흰 화면이 전시관으로 뒤집혀요.
**극적 장치 세 개**: ① 타자 소리와 피아노만 있는 조용한 UI 이야기 → "세 번이나 했대요." 뒤 0.6초 정적(감정 고조), ② ▲ 삼각형이 화면만큼 커지며 흰 화면이 어두운 전시관으로 뒤집힘(반전 공개), ③ 쪼갠 문장 몽타주 → 결론 문장 → 점 하나 → 로고(정리).
**주 레퍼런스**: G2 Parisian Love(검색어로 이야기), G4 Pixel 9 Pro(정적 → 히트, 문장 속 UI), G1 Material 3 Expressive(도형·스프링·가속), G5 I/O(문장 쪼개기), G9 Chromebook(점 → 로고).
**음악**: 0–11.8초는 피아노 단음(Parisian Love처럼 드문드문), 12.4초부터 120 BPM 밝은 장조 리듬(마림바 + 킥 + 손뼉).

| 시간(초) | 화면 | 카피(정확히) | 모션 | 소리 |
|---|---|---|---|---|
| 0.0–1.5 | 밝은 미색(#FAFAF8) 바탕 정중앙에 둥근 검색창(화면 폭 46%, 높이 72px). 안에 회색 안내문, 커서 깜빡임 | 안내문: **작품 찾기** | 커서 깜빡임 | 무음 → 0.5초에 피아노 C5 한 음 |
| 1.5–2.4 | 검색창에 타자 | **2학년** | 음절당 0.12초 ±0.03 | 타자 소리 |
| 2.4–3.0 | 검색창 아래 분야 칩 줄(`전체 웹사이트 게임 학교생활 공부 도구`)에서 커서가 "게임"을 누름 | — | 칩 눌림 0.94 → 1.0 | 클릭 |
| 3.0–4.5 | 카드 6장이 아래로 떨어지듯 배치 → 카메라가 "반응 속도 게임" 카드로 줌인(1.0 → 2.2). 카드 내용: 사진 / 게임 배지 / 반응 속도 게임 / 초록색이 되면 바로 눌러요. / 바로 해 보기 ↗ / 2학년 3반 ○○○ / ▲ 11 | (카드 속 글자가 곧 카피) | 카드 2프레임 간격 스프링(zeta 0.7) | 피아노 두 음 |
| 4.5–6.5 | 커서가 "바로 해 보기 ↗" 클릭 → 카드가 펼쳐져 게임 화면. 빨간 원 "기다려요…" → 5.6초 초록 → 5.75초 클릭 → 거대한 숫자 | 화면 속: **기다려요…** → **212ms** | 펼침 expo-out 10프레임, 숫자는 하드 컷 | 클릭, 짧은 '삑' |
| 6.5–7.5 | 카드로 돌아와 ▲ 클릭 → 삼각형 amber로 채워짐, 11 → 12 | — | 누름 스프링(zeta 0.5), 숫자 롤링 | 응원 '톡' |
| 7.5–10.0 | 카드 아래 방명록 입력창에 타자 → Enter → 말풍선으로 올라감. 9.8초 화면 위에서 알림 알약이 내려옴 | 타자: **3판 연속 졌어요. 한 판만 더.** / 알림: **새 감상 1개 · 반응 속도 게임** | 말풍선 스프링, 알림은 위에서 18프레임 | 타자 소리, 알림음 '띵' |
| 10.0–11.8 | 알림 아래 크게(72px, Pretendard 600, 검정) 세 줄이 차례로 | **모르는 누군가가** (10.0) / **내 게임을** (10.6) / **세 번이나 했대요.** (11.2) | 줄마다 하드 컷 등장 | 피아노 세 음 |
| 11.8–12.4 | 모든 것이 멈춤 | — | 정지 | **정적** (0.6초) |
| 12.4–13.4 | 알림 속 작은 ▲가 스프링으로 커져 화면을 덮고, 그 순간 배경이 흰색 → 거의 검정(#0B0B0C)으로 뒤집힘. 삼각형이 위에서 내려오는 amber 빛기둥이 됨 | — | ▲ scale 1 → 40 (zeta 0.85), clip-path로 빛기둥 변형 | **히트**: 킥 + 서브 + 손뼉, 본 음악 −11 dB (+15 dB 이상) |
| 13.4–15.0 | 빛기둥이 3D로 눕힌 카드 벽을 비추며 카메라가 미끄러짐(Linear식 평면) | 작은 고정폭 라벨: **지금 걸려 있는 작품** | rotateX 55° 평면, 카메라 translate | 그루브 |
| 15.0–17.0 | 검색창 알약이 커다랗게 튀어나와 "1학년" → "2학년" → "3학년"이 0.6초마다 바뀌어 쳐지고, 그때마다 아래 격자가 재배열 | **학년으로 둘러보고,** | 알약 스프링(zeta 0.6), 격자 FLIP | 마림바 '뽁' 세 번(도·미·솔) |
| 17.0–19.0 | 분야 칩 다섯 개(웹사이트 amber, 게임 코랄, 학교생활 하늘, 공부 라일락, 도구 민트)가 서로 다른 도형(원, 물결 원, 알약, 둥근 사각, 삼각)으로 튀어나왔다가 칩 모양으로 정리됨 | **분야로 골라 보고,** | border-radius·clip-path 보간 | 마림바 다섯 음 |
| 19.0–21.0 | "바로 해 보기 ↗" 버튼이 옆으로 늘어나 작은 창이 되고 그 안에 웹 작품 화면이 스쳐 감 | **바로 해 보고,** | 가로 늘림 스프링 | 휙 |
| 21.0–23.0 | 화면 가득 ▲ 응원 캡슐. 눌리면 납작해졌다가 튕겨 오르고 amber로 채워짐 | **한 번 응원하고,** | 누름: scaleY 0.9 / scaleX 1.06 → 스프링 | 스네어 + 응원 '톡' |
| 23.0–25.0 | 서로 다른 모양의 말풍선(둥근, 각진, 물결)이 아래에서 위로 쏟아짐 | **한 줄 남기고.** | 말풍선 2프레임 간격 스프링 | '뽁' 연속, 음높이 상승 |
| 25.0–26.0 | 작품 카드 12장이 2–3프레임씩 깜빡임 연타 | — | 하드 컷 | 16분음표 하이햇 롤 |
| 26.0–26.8 | 검정 위 거대한 세리프 | **작품은,** | 하드 컷 | 음악이 지속음 하나 + 킥으로 줄어듦 |
| 26.8–27.6 | 거대한 산세리프 | **보여 줄 때** | 하드 컷 | 킥 |
| 27.6–28.4 | 거대한 세리프, amber | **완성돼요.** | 하드 컷 | 킥 + 심벌 |
| 28.4–29.2 | 검정 정중앙에 amber 점 하나(28.8초에 나타남) | — | 점 scale 0 → 1, 스프링 | **정적** |
| 29.2–30.2 | 점이 원형 마스크로 커지며 PART 로고가 드러남 | — | `clip-path: circle(0 → 150%)`, expo-out 18프레임 | 0.5초에 나온 그 피아노 C5 한 음(수미상관) |
| 30.2–34.0 | 로고 아래 작은 한 줄 | **학생 작품 전시관 · p-art.swx2.workers.dev** | 하드 컷 | 피아노 잔향 → 무음 |

**이 안이 설명하는 것**: 검색, 학년·분야 필터, 바로 해 보기, 응원(한 번), 방명록, 그리고 그 감상이 만든 사람에게 닿는다는 것까지 들어가요.

---

## 8. 추천: A안 「불 켜기」

**A안을 추천해요.** 이유는 네 가지예요.

1. **브랜드와 맞아요.** PART는 이미 검정 + amber + 세리프 로고예요. Apple 하드웨어 필름의 문법(검정 84%, 강조색 하나)과 그대로 겹쳐요. B안은 흰 화면으로 시작해서 PART다움이 12초 뒤에야 나와요.
2. **'극적인 순간'이 가장 많아요.** 36초 안에 정적이 두 번(1.7초, 0.8초), 흰 반전 한 번, 빛이 줄줄이 켜지는 공개 한 번, 가속 후 하드 스톱 한 번이 있어요. 이전 시안이 "극적인 것도 없고"로 거절된 점을 정면으로 고쳐요.
3. **AI 티가 덜 나요.** 단어 하드 컷은 프레임 단위로 박자를 맞춰야 해서, 사람이 편집한 느낌이 가장 강해요. 반면 B안의 스프링·도형 변형은 값이 조금만 어긋나도 템플릿처럼 보일 위험이 있어요. [추론]
4. **만들기 쉬워요.** 검정 바탕, 글자, 카드 몇 장, 스포트라이트면 돼요. B안은 도형 변형과 3D 평면을 더 많이 다듬어야 해요.

**B안이 나은 점**: PART가 실제로 어떻게 쓰이는지(검색 → 해 보기 → 응원 → 감상)를 한 사람의 이야기로 보여 줘서 이해가 가장 쉬워요. 그래서 **A안의 16–28초(기능 설명)가 '목록'처럼 느껴지면, B안의 1.5–10.0초(검색 → 게임 칩 → 바로 해 보기 → 응원 → 방명록 타자)를 그 자리에 옮겨 와도 돼요.** 길이는 8.5초 대 12초라, A안 24–28초의 방명록 쌓기를 조금 줄이면 맞아요.

---

## 9. 제작 전 확인 목록

- [ ] '수행평가', '과제', '제출', '숙제', '점수 받기' 같은 말이 화면·파일명·제목 어디에도 없어요. PART는 **작품**을 거는 곳이에요.
- [ ] 사이트 홈 문구("수행평가로 만든 그 페이지…")를 가져오지 않았어요.
- [ ] 모든 카피가 해요체 또는 명사구예요. 방명록 예시도 해요체예요.
- [ ] 한 화면에 주장 하나예요.
- [ ] 글자 크기는 두 종류(작은 캡션 30–34px / 거대 단어 360px 이상)만 썼어요.
- [ ] 페이드인 + 위로 떠오르기 등장을 쓰지 않았어요.
- [ ] 정적이 최소 두 번 있어요(−60 dB 아래, 0.6초 이상).
- [ ] 공개 히트가 직전보다 +12 dB 이상 커요.
- [ ] 로고는 움직이지 않고, 소리는 벨 하나 또는 무음이에요.
- [ ] 이모지, ✨, 렌즈 플레어, 떠다니는 입자, 그라데이션 블롭이 없어요.
- [ ] 작품 이름·학생 이름은 지어낸 것이고, 실제 학생 개인정보가 없어요.
- [ ] 화면 속 UI가 실제 사이트와 맞아요: 분야 칩은 `웹사이트 · 게임 · 학교생활 · 공부 · 도구` 다섯 개, 정렬은 `인기순 · 최신순`, 응원 버튼은 `▲ 응원`, 방명록 제목은 `Guestbook · 방명록`이에요. 학년 전용 칩은 없고, 학년은 검색창(만든 사람 칸의 "2학년 3반 …")으로 찾아요.
- [ ] 숫자(응원 수 등)는 화면 속 예시일 뿐이고, '총 몇 개 작품' 같은 사실 주장은 하지 않았어요.

---

## 10. 확인하지 못한 것

- **공식 원본을 못 찾은 영상 4편**: A1 Don't Blink, A13 Behind the Mac — Greatness, G3 Dear Sophie, G20 Loretta는 재업로드본이에요. 링크는 살아 있지만 Apple·Google 채널 공식본은 아니에요. A4(2025 오프닝)도 apfelspot 재업로드본이에요.
- **17편은 프레임을 보지 않았어요(목록의 ○).** 메모는 설명란·챕터·측정값만으로 썼어요.
- **글자 크기는 추정이에요.** 320×180 크기의 장면 조각을 보고 화면 높이 대비 비율을 눈대중했어요. ±30% 정도 틀릴 수 있어요.
- **컷 수의 한계**: 0-3에 적은 대로, 같은 배경의 글자 교체는 빠지고 깜빡임 연타는 부풀려져요.
- **자막**: 7편(A2, A3, A8, G1, G4, G6, O5)만 받았어요. 나머지는 YouTube가 HTTP 429(요청 과다)로 막았어요. 그래서 음악 제목은 설명란·자막에 적힌 것(Fela Kuti, Citizen, Old Man Saxon, Willow Kayne, Raury)만 확실하고, 나머지는 몰라요. Don't Blink의 곡명과 내레이션 유무도 확인하지 못했어요.
- **M3 Expressive 스프링 토큰 공식 값**은 확인하지 못했어요. 5-3의 숫자는 제가 정한 출발점이에요.
- **PART 이전 광고 4편**은 영상을 보지 않았어요. 4-3의 진단은 `docs/ad/*.html` 안의 한국어 문구만 보고 한 추론이에요.
- **기사**: Motionographer와 design.google 글은 본문을 직접 읽었어요. The Next Web, iSpot, Cannes Lions, Adweek는 검색 요약과 HTTP 200만 확인했어요.

### 기사 링크

- Motionographer, "4 ways "Don't Blink" is a masterclass of type and rhythm" (2016): https://motionographer.com/2016/09/14/4-ways-dont-blink-is-a-masterclass-of-type-and-rhythm/
- Cannes Lions, Don't Blink: https://www.lovethework.com/work-awards/campaigns/dont-blink-30251
- Google Design, "Better, Easier, Emotional UX" (M3 Expressive 연구): https://design.google/library/expressive-material-design-google-research
- iSpot, Google 2010 Super Bowl "Parisian Love": https://www.ispot.tv/events/2010-super-bowl-commercials/google-parisian-love
- The Next Web, Dear Sophie (2011): https://thenextweb.com/news/googles-new-tv-commercial-promotes-chrome-pulls-heartstrings
- Adweek, BBH's Chrome ads: https://www.adweek.com/creativity/bbhs-weepy-google-chrome-ads-love-affair-over-139859/
