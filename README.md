# RRSS Wide Pokédex Web App

Rising Ruby / Sinking Sapphire 야생 포켓몬·트레이너 전투 데이터 정리용 정적 웹앱입니다.

## v3 변경점

- 세로형 작은 도감 레이아웃 제거
- 전체 화면을 쓰는 가로형 도감 UI로 변경
- 왼쪽: 검색, 야생/트레이너 탭, 지역/방식 필터
- 오른쪽: 야생 포켓몬·트레이너 정보 표시 영역
- 야생 포켓몬 도트 이미지 확대
- 트레이너 카드 이미지 확대
- 기존 야생/트레이너 기능만 유지
- 공중 조우 Birds 포함
- 라이벌 분기 통합 유지

## 실행 방법

로컬에서 `index.html`을 열면 됩니다. 브라우저 보안 정책 때문에 모듈 import가 막히면 아래처럼 간단 서버를 켜세요.

```bash
python3 -m http.server 8000
```

그다음 브라우저에서 아래 주소 접속:

```text
http://localhost:8000
```

## GitHub Pages 배포

1. ZIP 압축 해제
2. 저장소 루트에 전체 파일 업로드
3. GitHub 저장소 Settings → Pages
4. Branch를 `main`, Folder를 `/root`로 설정
5. 배포 URL 접속

## 데이터 파일

- `src/data/gameData.js`: 원본 텍스트에서 추출한 야생/트레이너/스페셜 배틀 데이터
- `src/services/koNames.js`: 포켓몬 한글명 처리
- `src/utils.js`: 지역명, 조우 방식, 트레이너명 표시 유틸
- `src/styles.css`: 도스고딕 기반 도트 도감 UI
