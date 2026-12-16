# 끝말잇기 레이스를 안드로이드 앱으로 만들기

이 폴더의 웹 게임을 그대로 앱으로 감쌉니다. 앱 안에서는 휴대폰의 기본 음성 인식을 씁니다.

## 준비물 (컴퓨터에 한 번만 설치)
1. Node.js (LTS 버전) — https://nodejs.org
2. Android Studio — https://developer.android.com/studio (설치하면서 Android SDK도 함께 설치)
3. Git — 이 저장소를 내려받는 데 필요

## 처음 한 번
```bash
git clone https://github.com/papaerth/word-chain-race.git
cd word-chain-race
npm install
npm run build
npx cap add android
npm run sync
```

## 휴대폰에서 실행해 보기
1. 휴대폰에서 개발자 옵션과 USB 디버깅을 켜고 컴퓨터에 연결합니다.
2. `npm run open` 으로 Android Studio를 엽니다.
3. 위쪽 ▶ 버튼을 누르면 휴대폰에 앱이 설치되고 실행됩니다.
4. 처음 마이크를 쓸 때 권한을 묻습니다. 허용을 누릅니다.

## 게임을 고친 뒤
```bash
git pull
npm run sync
```
그 다음 Android Studio에서 다시 ▶ 를 누릅니다.

## 스토어에 올릴 파일 만들기
Android Studio 메뉴 Build → Generate Signed App Bundle / APK → Android App Bundle 을 고르고,
서명 키를 새로 만들어 `.aab` 파일을 만듭니다. 서명 키 파일과 비밀번호는 잃어버리면 앱을 업데이트할 수 없으니 따로 보관합니다.

## 바꿔야 할 값
- `capacitor.config.json` 의 `appId` (`com.papaerth.wordchainrace`): 스토어에 한 번 올리면 바꿀 수 없습니다. `npx cap add android` 전에 정합니다.
- 앱 아이콘과 시작 화면: Android Studio의 Image Asset 도구로 바꿉니다.

## 알아 둘 점
- 마이크는 `@capacitor-community/speech-recognition` 플러그인을 씁니다. 안드로이드는 따로 설정할 것이 없습니다.
- 휴대폰에 따라 음성 인식을 시작하고 끝낼 때 "띠링" 소리가 날 수 있습니다.
- 아이폰용은 맥 컴퓨터에서 `npx cap add ios` 를 하고, Info.plist에 마이크·음성 인식 사용 설명 두 가지를 넣어야 합니다.
