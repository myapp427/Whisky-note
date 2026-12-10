# 위스키 노트

개인용 위스키 시음 기록·홈바 재고 앱입니다. Netlify에 배포하고, Firebase 이메일 로그인으로 PC와 휴대폰이 같은 기록을 봅니다. 기기에도 사본이 있어서 인터넷이 없어도 열립니다.

순서대로 하세요: **① 기존 데이터 백업 → ② Firebase → ③ GitHub 업로드 → ④ Netlify → ⑤ 승인 도메인 → ⑥ 새 주소에서 로그인·가져오기**

---

## ① 기존 데이터 먼저 백업 (주소가 바뀌면 기존 기록이 안 보입니다)

기록은 "주소별·기기별"로 저장됩니다. 새 주소(netlify.app)에서는 빈 앱으로 시작하므로 먼저 내보내 두세요.

기록이 있는 곳마다 한 번씩:

- **PC의 GitHub 주소 앱** (`https://myapp427.github.io/Whisky-note/`): 백업 탭 → **전체 백업 (JSON)** → 파일 저장
- **휴대폰 홈 화면 앱**: 백업 탭 → **전체 백업 (JSON)** → 공유 창에서 카카오톡 나에게 보내기 / 파일에 저장
- **Claude 안의 위스키 노트**: 백업 탭 → **전체 백업 (JSON)**
- 재고 파일 `위스키 컬렉션 19병.json`도 그대로 쓸 수 있습니다.

옛 앱은 새 주소로 옮기기를 끝낼 때까지 지우지 마세요.

---

## ② Firebase 프로젝트 만들기 (가계부와 섞이지 않게 **새 프로젝트**)

1. https://console.firebase.google.com → **프로젝트 추가(Create a project)**
   - 이름: `whisky-note` → 계속
   - Google 애널리틱스: 꺼도 됩니다 → **프로젝트 만들기**
   - 가계부 프로젝트를 고르지 말고 반드시 새로 만든 `whisky-note` 안에서 아래를 진행하세요.
2. **웹 앱 등록**: 프로젝트 첫 화면에서 **`</>`(웹)** 아이콘 → 앱 닉네임 `위스키 노트` → **앱 등록**
   - Firebase Hosting 체크는 하지 않습니다.
   - 화면에 나오는 `const firebaseConfig = { ... };` 의 **중괄호 안 내용**을 복사합니다. (나중에도 톱니바퀴 → 프로젝트 설정 → 일반 → 내 앱에서 다시 볼 수 있습니다.)
3. **설정값 붙여넣기**: PC에서 `firebase-config.js`를 메모장으로 열고, 중괄호 `{ }` 안의 내용을 지운 뒤 복사한 내용을 붙여넣고 저장합니다.
   ```js
   window.WN_FIREBASE_CONFIG = {
     apiKey: "AIza...",
     authDomain: "whisky-note-xxxx.firebaseapp.com",
     projectId: "whisky-note-xxxx",
     storageBucket: "...",
     messagingSenderId: "...",
     appId: "..."
   };
   ```
4. **이메일 로그인 켜기**: 왼쪽 메뉴 **Authentication**(Security 또는 Build 묶음 안) → **시작하기** → **Sign-in method** 탭 → **이메일/비밀번호** → 사용 설정 켜기 → **저장**
5. **Firestore 만들기**: 왼쪽 메뉴 **Firestore Database**(Databases & Storage 또는 Build 묶음 안) → **데이터베이스 만들기**
   - 버전을 물으면 **Standard**
   - 위치: **asia-northeast3 (서울)** — 나중에 못 바꿉니다
   - 보안 규칙 시작 모드: **프로덕션 모드**
6. **규칙 넣기**: Firestore → **규칙(Rules)** 탭 → 내용을 전부 지우고 아래를 붙여넣기 → **게시(Publish)**
   ```
   rules_version = '2';
   service cloud.firestore {
     match /databases/{database}/documents {
       match /users/{uid} {
         allow read, delete: if request.auth != null && request.auth.uid == uid;
         allow create, update: if request.auth != null && request.auth.uid == uid
           && request.resource.data.keys().hasOnly(['j', 't'])
           && request.resource.data.j is string
           && request.resource.data.j.size() < 1000000
           && request.resource.data.t is number;
       }
     }
   }
   ```
   본인 문서(`users/내 uid`)만 읽고 쓸 수 있고, 다른 경로는 전부 막힙니다.

---

## ③ GitHub에 파일 올리기 (**PC에서**)

`_headers`처럼 밑줄·점으로 시작하는 파일은 휴대폰에서 안 보일 수 있으니 PC에서 올리세요.

1. https://github.com/myapp427/Whisky-note → **Add file → Upload files**
2. 아래 5개를 끌어다 놓기 (같은 이름은 덮어씁니다)
   - `index.html`, `sw.js`, `_headers`, `firebase-config.js` (②-3에서 값 넣은 것), `README.md`
   - `manifest.webmanifest`, `icons/` 는 이미 있으니 그대로 둡니다.
3. **Commit changes**

---

## ④ Netlify 연결 (GitHub에 올리면 자동 배포)

1. https://app.netlify.com 로그인 → **Add new project** → **Import an existing project**
2. **GitHub** 선택 → 권한 창이 뜨면 승인
3. 저장소 목록에 `Whisky-note`가 없으면: 목록 아래 **Configure the Netlify app on GitHub** → myapp427 → **Repository access**에서 `Whisky-note` 추가 → **Save** → Netlify로 돌아오기
   (예전에 다른 앱 하나만 허용해 둬서 안 보일 가능성이 큽니다.)
4. `Whisky-note` 선택 → 설정 화면에서
   - Branch to deploy: `main`
   - Base directory / Build command / Publish directory: **모두 빈칸**
5. **Deploy** 버튼 → 1분쯤 뒤 `https://임의이름.netlify.app` 주소가 생깁니다.
6. 주소 이름 바꾸기(선택): **Project configuration → General → Project details → Manage project name** → 예: `whisky-note-427` → 저장 → `https://whisky-note-427.netlify.app`

이후에는 GitHub에 파일을 올릴 때마다 Netlify가 자동으로 다시 배포합니다.

---

## ⑤ Firebase 승인 도메인에 Netlify 주소 추가

Firebase → **Authentication → 설정(Settings)** 탭 → **승인된 도메인(Authorized domains)** → **도메인 추가** → `whisky-note-427.netlify.app` (https:// 없이, ④에서 정한 주소) → **추가**

---

## ⑥ 새 주소에서 시작하기

**PC**
1. 새 Netlify 주소 열기 → **백업 탭 → 계정 · 동기화**
2. 이메일·비밀번호(6자 이상) 입력 → **새 계정 만들기** (가계부와 같은 이메일이어도 Firebase 프로젝트가 달라서 섞이지 않습니다)
3. **가져오기 → JSON 파일 선택**으로 ①에서 받은 파일들을 하나씩 가져오기 → 자동으로 계정에 올라갑니다
4. 앱 위쪽에 "동기화됨 22:31"이 보이면 성공

**휴대폰**
1. 새 Netlify 주소 열기 → 홈 화면에 추가 (iPhone: Safari 공유 → 홈 화면에 추가 / Android: Chrome ⋮ → 앱 설치)
2. **홈 화면 아이콘으로** 열기 → 백업 탭 → 같은 이메일로 **로그인** → 기록이 내려옵니다
3. 옛 홈 화면 앱(GitHub 주소)은 ①에서 백업했다면 지워도 됩니다

GitHub Pages(옛 주소)는 옮기기가 끝나면 꺼도 됩니다: 저장소 **Settings → Pages → Branch를 None** → Save.

---

## 알아둘 점

- **로그인 = 합치기**: 로그인하면 그 기기에 있던 기록과 계정의 기록이 합쳐집니다. 같은 기록을 두 기기에서 고치면 더 나중에 고친 쪽이 남습니다.
- **로그아웃 = 이 기기 비우기**: 이 기기에 저장된 기록·설정·앱 캐시를 지웁니다. 계정 기록은 남아서 다시 로그인하면 돌아옵니다. 올리지 못한 변경이 있으면 먼저 경고합니다.
- **용량**: 계정 기록은 한 문서(약 1MB)에 저장됩니다. 사진이 많아 넘치면 사진만 빼고 올리며, 사진은 찍은 기기에만 남습니다(앱이 알려 줍니다).
- **firebase-config.js 값**은 공개돼도 되는 값입니다. 데이터는 ②-6의 규칙이 지킵니다.
- **iPhone**: Safari 탭과 홈 화면 앱은 저장소가 따로입니다. 홈 화면 아이콘으로만 쓰세요.
- **앱을 고쳐 다시 올릴 때**: `sw.js` 맨 위 `whisky-notes-v5`의 숫자를 하나 올려 함께 올리세요. 앱을 한두 번 열면 새 버전으로 바뀝니다.

## 파일 구성

| 파일 | 역할 |
|---|---|
| `index.html` | 앱 전체 (화면, 기능, 저장, 동기화) |
| `firebase-config.js` | Firebase 설정값 (직접 붙여넣기) |
| `_headers` | Netlify 보안 헤더·캐시 설정 |
| `sw.js` | 오프라인에서도 열리게 하는 서비스워커 |
| `manifest.webmanifest`, `icons/` | 홈 화면 설치용 이름·아이콘 |
