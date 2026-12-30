# kokey 브라우저 확장 배포 인수인계

## 이어서 작업할 때

1. [Actions](https://github.com/devslab-kr/kokey/actions/workflows/extension.yml)와 [CI](https://github.com/devslab-kr/kokey/actions/workflows/ci.yml)에서 대상 커밋과 스토어별 작업 결과를 확인한다. 버전 변경으로 시작한 자동 배포는 CI 실행 안에 표시된다.
2. [GitHub Releases](https://github.com/devslab-kr/kokey/releases)에서 `extension-v` 태그를 찾는다. `latest`는 npm 릴리스를 가리킨다.
3. 각 스토어의 기존 항목에서 공개 버전과 심사 중인 버전을 별도로 확인한다. 브라우저 계정 연결 상태나 외부 심사 상태는 이 문서를 읽는 시점에 달라졌을 수 있다.
4. 실제 제출 전에 [스토어 문안과 항목 ID](../extension/store/listing.md), [빌드 방법](../extension/RELEASE.md), [변경 내역](../extension/RELEASE-NOTES.md)을 확인한다.

## 2026-12-30 배포 기록 (1.0.1)

| 구분 | 확인한 동작 |
| --- | --- |
| 변경 | 라이브러리 0.7.0의 제안 버튼 수정을 담았다. 정상 문장에 버튼이 뜨지 않고, 버튼이 뜬 뒤 입력한 글자가 사라지지 않는다. 단축키와 우클릭 변환 결과는 1.0.0과 같다(예문 21개 비교). |
| 산출물 | [#46](https://github.com/devslab-kr/kokey/pull/46) 머지 후 [CI](https://github.com/devslab-kr/kokey/actions/runs/52754144651)가 [확장 1.0.1](https://github.com/devslab-kr/kokey/releases/tag/extension-v1.0.1)을 공개했다. 내려받은 ZIP의 체크섬과 내용을 확인했다. |
| Firefox | [제출 실행](https://github.com/devslab-kr/kokey/actions/runs/52772902303)이 성공해 심사를 요청했다([버전 6954705](https://addons.mozilla.org/en-US/developers/addon/kokey-wrong-layout-text-fixer/versions/6954705)). 2026-12-31에 공개 버전이 1.0.1임을 AMO API로 확인했다. 첫 [실행](https://github.com/devslab-kr/kokey/actions/runs/52758965597)은 다른 Mozilla 계정에서 발급한 키라 403으로 실패했다. |
| Chrome | 2026-12-31에 `support` 게시자의 ID를 `CWS_PUBLISHER_ID`로 등록하고 서비스 계정을 연결했다. [제출 실행](https://github.com/devslab-kr/kokey/actions/runs/52776535057)이 `PENDING_REVIEW`를 확인했다. 같은 날 공개 버전이 1.0.1임을 스토어 페이지로 확인했다. 서비스 계정을 연결하기 전의 실행은 상태 조회에서 403으로 멈췄고 업로드는 없었다. |
| Whale | 2026-12-31에 소유자가 대시보드에서 1.0.1을 올려 심사 중이다. 승인과 공개는 별도로 확인한다. |

1.0.0은 제출하지 않고 1.0.1을 바로 제출한다. 스토어 문안은 두 버전의 변경을 함께 담고 있다.

```text
d05a97be9b46e3217db5eb8d7ae28a4bcfc895df4f8b5c6263cf07b32b066bce  kokey-extension-v1.0.1.zip
c95ea0dd4759b2e3a7346c18fc30c0dad932456608d4378e8b1bb1a0a1210b49  kokey-source-v1.0.1.zip
```

## 2026-12-14 배포 기록

| 구분 | 확인한 동작 |
| --- | --- |
| 이전 배포 | Chrome, Firefox, Whale의 배포 이력은 0.7.0이다. Edge 등록은 보류 상태다. |
| 엔진 | [#40](https://github.com/devslab-kr/kokey/pull/40)에서 NFD 한글을 지원했다. 리뷰 후 `45ac001`에서 조회 범위를 제한했다. 현대 한글 11,172음절 및 커서 동작을 검증했다. |
| 자동화 | [#41](https://github.com/devslab-kr/kokey/pull/41)의 `d1532dd`를 머지한 `e6955a492c3a1eb0c4760702b9888c79f9f8ff2d`에서 [CI와 패키징](https://github.com/devslab-kr/kokey/actions/runs/49140125555)이 통과했다. |
| 산출물 | [확장 1.0.0](https://github.com/devslab-kr/kokey/releases/tag/extension-v1.0.0) 실행 ZIP 12개 파일, 동일 커밋의 Firefox 소스 ZIP, SHA256SUMS를 공개했다. npm 패키지는 0.6.1로 유지했다. |
| 검증 | `npm run verify` 125개 테스트, 실제 ZIP의 `값` → `rkqt` 변환, `actionlint`, `web-ext lint` 통과. Firefox는 Chrome 전용 service_worker를 무시하며 별도 scripts 항목을 사용한다. 실제 기기의 IME 검증은 하지 않았다. |
| 스토어 | 최초 자동화 실행은 Chrome 및 Firefox 인증이 없어 두 제출 작업을 건너뛰었다. Whale은 대시보드에서 제출한다. 스토어 심사 완료는 별도 확인이 필요하다. |
| 인증 검증 | [#42](https://github.com/devslab-kr/kokey/pull/42) 병합 후 `131848f9810d8f84a23200e80c0de941b3fe8395`에서 [check-chrome](https://github.com/devslab-kr/kokey/actions/runs/49140907330)이 통과했다. 기존 ZIP 두 개를 검증하고 Google 단기 인증에 성공했다. 스토어 API는 호출하지 않았다. |

### 스토어 제출을 재개할 지점 (1.0.1로 진행)

2026-12-14 확인 시 세 스토어의 공개 버전은 모두 0.7.0이었다. 이번 작업에서는 어느 스토어에도 1.0.0을 제출하지 않았다. 다음 작업자는 먼저 기존 항목의 공개 버전과 심사 대기 상태를 다시 확인한다.

| 기존 항목 | 확인할 사항 |
| --- | --- |
| [Chrome](https://chromewebstore.google.com/detail/behceldadncjkojneillkiiilldmihln) | 1.0.1이 공개됐다. 대시보드에서는 게시자를 `support`로 선택한다. `DevsLab` 게시자에는 항목이 없다. |
| [Firefox](https://addons.mozilla.org/firefox/addon/kokey-wrong-layout-text-fixer/) | 1.0.1이 공개됐다. 자격 증명은 kokey 항목을 소유한 계정에서 발급해야 하며, 그 계정은 2단계 인증을 사용한다. |
| [Whale](https://store.whale.naver.com/detail/mgenmihaioegdmifaelfhhdgfonbnchm) | 1.0.1을 제출했다. 대시보드에서 심사 결과를 확인한다. 다음 버전도 직접 올린다. 기존 항목을 삭제하거나 새로 등록하지 않는다. |

제출 뒤에는 이 표에 확인 날짜, 버전, 실행 링크, 심사 상태와 사용자에게 공개된 버전을 갱신한다. Chrome 제출 단계는 [명시적 Bash의 pipefail 동작](https://docs.github.com/en/actions/reference/workflows-and-actions/workflow-syntax#jobsjob_idstepsshell)을 사용한다. 로그 저장에 성공해도 제출 명령이 실패하면 작업이 실패한다. 제출 결과가 불명확하면 대시보드를 먼저 확인한다.

검증한 파일의 SHA-256은 아래와 같다.

```text
ef185c8f931f4a45d177ba797a4cb5a5371532b9ba93b5d41340ec7a8a38ace9  kokey-extension-v1.0.0.zip
ddfb44e442414ccef5d79a3b79f1b42e8fff7973c8ea4fe76f14e91147feb028  kokey-source-v1.0.0.zip
```

## Chrome 인증

2026-12-14에 소유자가 Firebase와 분리된 기존 DevsLab 프로젝트를 선택했다. 전용 서비스 계정과 GitHub OIDC 신뢰 관계를 만들었다. JSON 키 파일과 프로젝트 수준 역할은 부여하지 않았다. 프로젝트 ID는 아래 명령에서 얻는 서비스 계정 이메일의 `@`와 `.iam.gserviceaccount.com` 사이 부분이다.

```sh
gh variable get CWS_SERVICE_ACCOUNT --repo devslab-kr/kokey
gh variable get CWS_WORKLOAD_IDENTITY_PROVIDER --repo devslab-kr/kokey
gh variable list --repo devslab-kr/kokey --json name
gh secret list --repo devslab-kr/kokey --json name
```

- 프로젝트에서 Chrome Web Store, IAM, IAM Credentials, STS, Cloud Resource Manager API를 사용한다. 전용 서비스 계정은 `kokey-webstore`, 풀은 `kokey-github`, 공급자는 `kokey-release`다.
- 공급자는 GitHub의 조직·저장소 숫자 ID, `refs/heads/main`, 이벤트와 워크플로 경로를 제한한다. `extension.yml` 수동 실행 또는 `ci.yml`의 push 실행에서 호출한 `extension.yml`만 허용한다. 파일명을 바꿀 때 Google 쪽 조건도 같이 점검한다.
- 서비스 계정의 `roles/iam.workloadIdentityUser`는 해당 풀의 kokey 저장소 ID에만 부여했다. 별도의 장기 키를 만들 필요가 없다.
- [Google 안내](https://developer.chrome.com/docs/webstore/service-accounts)에 따르면 게시자당 서비스 계정은 하나만 연결할 수 있고, 이 계정은 해당 게시자가 소유한 항목 전체를 관리할 수 있다. GitHub에서 실행 경로를 제한해도 스토어 권한은 게시자 단위다. 연결 전에 소유자와 범위를 확인하고 기존 연결이 있으면 임의 교체하지 않는다.
- [Chrome 개발자 대시보드](https://chrome.google.com/webstore/devconsole)의 게시자 계정에 위 서비스 계정 이메일을 등록하고 기존 게시자의 ID를 Actions 변수 `CWS_PUBLISHER_ID`로 지정한다. 게시자 ID와 확장 항목 ID는 다르다.
- `check-chrome`은 단기 인증과 ZIP 무결성만 검증한다. 실제 게시자 권한은 Chrome 연결 후 확인한다. 업로드 중이거나 정책 경고·응답 불명 상태면 대시보드를 확인하고 중복 전송하지 않는다.

## Firefox와 Whale

- [AMO 개발자 페이지](https://addons.mozilla.org/developers/addon/api/key/)에서 발급한 JWT 발급자와 비밀키는 [Actions secrets](https://github.com/devslab-kr/kokey/settings/secrets/actions)에 각각 `AMO_API_KEY`, `AMO_API_SECRET`으로 저장한다. 채팅·로그·문서에 실제 값을 남기지 않는다. `firefox`는 실행 ZIP과 같은 릴리스의 소스 ZIP을 제출한다. 심사는 비동기다.
- [Whale 개발자 센터](https://store.whale.naver.com/developers/dashboard)에서 기존 항목 수정 → 실행 ZIP 업로드 → 한국어 변경 내역 입력 → 리뷰 요청 순서로 진행한다. [공식 절차](https://developers.whale.naver.com/distribution/update/)에 공개 제출 API가 명시되지 않아 수동으로 처리한다.

## 운영 명령

먼저 실행 이력과 제출 상태를 확인한다. 인증이 준비된 스토어만 선택한다. `chrome`과 `firefox`는 실제 심사를 요청한다.

```sh
gh release view extension-v1.0.1 --repo devslab-kr/kokey
gh workflow run extension.yml --repo devslab-kr/kokey --ref main -f target=check-chrome
gh workflow run extension.yml --repo devslab-kr/kokey --ref main -f target=chrome
gh workflow run extension.yml --repo devslab-kr/kokey --ref main -f target=firefox
```

다음 버전은 `extension/manifest.json`의 세 자리 버전과 릴리스 노트를 함께 갱신한다. 확장에 포함되는 런타임 코드를 변경하면 새 버전으로 배포한다. 같은 버전의 ZIP은 교체하지 않는다. GitHub 공개, 심사 요청, 승인, 스토어 사용자 공개를 구분해 기록한다.
