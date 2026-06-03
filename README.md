# RRSS 야생·트레이너 도감 v4

Pokemon Rising Ruby / Sinking Sapphire 텍스트 데이터를 기반으로 만든 GitHub Pages용 정적 웹앱입니다.

## v4 변경사항

- 야생 포켓몬 카드 클릭 시 상세 도감 패널 표시
  - 타입
  - 특성 / 숨겨진 특성
  - 포획률
  - 키 / 몸무게 / 기초 경험치
  - 종족값 도트 바
  - 도감 설명
  - 해당 포켓몬의 출현 위치 전체
- 모바일 환경을 세로 누적형이 아니라 가로 도감형 레이아웃으로 고정
  - 화면을 좌우로 스크롤해서 왼쪽 검색 패널과 오른쪽 정보 패널을 사용하는 방식
- PWA manifest / service worker 추가
  - Android Chrome에서 “홈 화면에 추가”로 앱처럼 설치 가능
- 기존 기능 유지
  - 야생 포켓몬 검색/필터
  - 트레이너 검색/필터
  - 공중 조우 Birds 포함
  - 라이벌 브렌든 기준 통합
  - DOSGothic 폰트 적용

## 실행 방법

로컬에서 바로 열려면 `index.html`을 브라우저로 열면 됩니다. 일부 브라우저는 ES Module 로컬 실행을 제한할 수 있으므로, 아래처럼 간단 서버로 실행하는 것을 권장합니다.

```bash
python -m http.server 8000
```

그 후 브라우저에서 `http://localhost:8000` 접속.

## GitHub Pages 배포

1. ZIP 압축 해제
2. GitHub 저장소 루트에 파일 전체 업로드
3. Settings → Pages
4. Source를 `Deploy from a branch`로 설정
5. Branch `main` / Folder `/root` 선택
6. 배포 URL 접속

## APK 관련

이 버전은 정적 웹앱/PWA입니다. Android에서 Chrome으로 접속 후 “홈 화면에 추가”를 누르면 앱처럼 사용할 수 있습니다.
정식 APK로 감싸려면 배포된 GitHub Pages URL을 기준으로 Bubblewrap 또는 Android Studio TWA 프로젝트를 생성하면 됩니다.
