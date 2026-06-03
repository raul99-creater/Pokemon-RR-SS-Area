# 배포 메모

이 버전은 정적 웹앱입니다. 별도 빌드 없이 GitHub Pages에 바로 올릴 수 있습니다.

## 권장 배포 구조

```text
/index.html
/src/app.js
/src/styles.css
/src/data/gameData.js
/src/data/trainerImages.js
/src/services/koNames.js
/src/utils.js
/.nojekyll
```

## 주의

- ES Module을 사용하므로 로컬에서 파일 직접 열기보다 간단 서버 실행을 권장합니다.
- GitHub Pages에서는 별도 설정 없이 동작합니다.
- 외부 포켓몬 스프라이트 URL을 사용하므로 네트워크가 필요합니다.
