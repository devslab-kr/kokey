# kokey 스토어 업데이트 문안

Chrome 웹스토어, Firefox Add-ons(AMO), 네이버 웨일 스토어의 **기존 kokey 항목**에
사용하는 한국어·영어 문안입니다. **1.0.1은 Firefox에 공개됐고 Chrome에서 심사 중이며, 웨일에는 아직 제출하지 않았습니다.**
1.0.0은 스토어에 제출하지 않았으므로 아래 문안에 그 변경도 함께 담았습니다.
패키지 생성과 검증, 제출 워크플로는 [확장 릴리스 안내](../RELEASE.md)를 따릅니다.

---

## 기본 정보 (ko — 기본 언어)

**이름** (45자 이내)

```
kokey — 자판 착오 복원
```

**짧은 설명** (132자 이내)

```
잘못된 자판으로 친 글을 Alt+K나 우클릭으로 복원하세요. dkssud → 안녕, привет → ghbdtn. 텍스트는 브라우저 안에서 처리합니다.
```

**상세 설명**

```
“안녕” 대신 “dkssud”를 입력했다면 지우지 말고 Alt+K를 누르세요.
한글 자판에서 영문으로 입력하려다 “ㅗ디ㅣㅐ”가 됐다면 “hello”로 바꿀 수 있습니다.

사용법
• 입력란에서 Alt+K를 누르거나 우클릭 메뉴에서 “kokey: fix mistyped text / 자판 착오 복원”을
  선택하세요. 선택한 부분이 있으면 그 부분만, 없으면 입력란 전체를 바꿉니다.
• 웹페이지 본문을 선택해 같은 명령을 실행하면 변환 결과를 클립보드에 복사합니다.
• 한영 자판을 잘못 선택한 것 같으면 입력란에 “변환” 또는 “Fix” 버튼이 나타납니다.
  버튼을 누르면 입력란 전체를 바꿉니다. 비밀번호 입력란에는 버튼이 나타나지 않습니다.
  버튼은 기본으로 켜져 있으며 옵션에서 끌 수 있습니다.

지원 자판
한국어 두벌식, 러시아어, 우크라이나어, 히브리어, 그리스어, 태국어,
아랍어, 조지아어를 영문 QWERTY 키로 되돌립니다. 예를 들어 러시아어
“привет”는 “ghbdtn”이 됩니다. 영문 키를 한글로 바꿀 때는 두벌식으로 조합합니다.

프라이버시
kokey는 자판 착오 감지와 변환을 브라우저 안에서 처리합니다. 입력 내용을 저장하거나
서버에 보내지 않습니다. 버튼 표시 여부와 색상 설정은 브라우저를 통해 동기화될 수 있습니다.
https://github.com/devslab-kr/kokey
```

## Listing (en)

**Name**

```
kokey — wrong-layout text fixer
```

**Short description** (≤132 chars)

```
Fix wrong-layout text with Alt+K or a right-click. dkssud → 안녕, привет → ghbdtn. All conversion happens in your browser.
```

**Detailed description**

```
Typed "dkssud" instead of "안녕"? Press Alt+K to fix it without retyping.
If you typed "ㅗ디ㅣㅐ" on a Korean keyboard, kokey can turn it back into "hello".

How to use
• In a text field, press Alt+K or right-click and choose "kokey: fix mistyped text / 자판 착오 복원".
  This converts your selection, or the whole field if nothing is selected.
• Select text on a web page and use the same command to copy the result to the clipboard.
• If kokey detects a likely Korean/English layout mix-up, it offers a "Fix" or "변환"
  button. Click it to convert the whole field. The button never appears in password fields.
  Suggestions are on by default. You can turn them off in the extension options.

Layouts
Restore QWERTY keystrokes from Korean Dubeolsik, Russian, Ukrainian, Hebrew,
Greek, Thai, Arabic and Georgian. For example, "привет" becomes "ghbdtn".
In the other direction, kokey composes Latin keystrokes into Korean using Dubeolsik.

Privacy
kokey detects and converts text in your browser. It never stores your text
or sends it to a server. Your browser may sync the button visibility and colour settings.
https://github.com/devslab-kr/kokey
```

## 1.0.1 변경 사항

**한국어**

```
입력란의 변환 버튼이 정상 문장에 뜨던 문제를 고쳤습니다. “오늘 너무 힘들다 ㅠㅠ”나 “the dog” 같은 글에는 더 이상 버튼이 나타나지 않습니다. 대신 자판 착오 일부에는 버튼이 뜨지 않을 수 있으며, 이때는 Alt+K나 우클릭 메뉴를 쓰면 됩니다.
버튼이 뜬 뒤에 입력한 글자가 버튼을 누르면 사라지던 문제도 고쳤습니다.
자음과 모음이 분리된 한글(NFD)도 원래 누른 영문 키로 복원할 수 있습니다.
예를 들어 “값”은 완성형이든 분해형이든 Alt+K나 우클릭 메뉴로 “rkqt”가 됩니다.
추가 권한은 필요하지 않습니다.
```

**English**

```
The in-field button no longer appears on ordinary text such as “오늘 너무 힘들다 ㅠㅠ” or “the dog”. It can miss some mistyped text; use Alt+K or the context menu there.
Clicking the button no longer drops characters typed after it appeared.
kokey now restores the original QWERTY keys even when a Korean syllable is
stored as separate letters (NFD). Press Alt+K or use the context menu to
convert either form of “값” to “rkqt”. This update requires no new permissions.
```

---

## 대시보드 설정값

| 항목 | 값 |
| --- | --- |
| 카테고리 | 생산성 / Productivity (Tools) |
| 기본 언어 | 한국어 |
| 홈페이지 URL | https://devslab-kr.github.io/kokey/ |
| 지원 URL | https://github.com/devslab-kr/kokey/issues |
| 개인정보처리방침 URL | https://devslab-kr.github.io/kokey/privacy.html |
| 스크린샷 | `extension/store/screenshot-1.png`, `screenshot-2.png` (1280×800) |
| 스토어 아이콘 | `extension/icons/icon128.png` |

## 개인정보 보호 탭 — 심사 답변 (그대로 붙여넣기)

**단일 목적 설명 / Single purpose**

```
Help users fix text typed with the wrong keyboard layout. Users apply
the conversion with a shortcut, a context menu command or the in-field button.
잘못된 자판으로 입력한 글을 사용자가 단축키, 우클릭 메뉴 또는 입력란의
변환 버튼으로 복원합니다.
```

**호스트 권한(`<all_urls>` 콘텐츠 스크립트) 정당화**

```
The content script needs access across sites and frames to convert selected
text or text in supported fields wherever users type. When suggestions are
enabled, it checks eligible fields locally for likely Korean/English layout
errors and offers a button. Password fields are excluded from suggestions.
Only user actions apply conversions. The extension does not store field
contents or send them to a server.
```

**storage 정당화**

```
The extension saves whether to show the button (suggestButton) and which
colour setting the user chose (buttonTheme). It uses storage.sync when
available and falls back to storage.local. It never saves typed text or
page content in extension storage.
```

**contextMenus 정당화**

```
Adds one context menu command so users can convert text in supported
fields or copy the converted selection from a web page.
```

**데이터 사용 (Data usage disclosure)** 항목에서 **수집 안 함**을 선택합니다.
실행 코드는 패키지에 동봉하므로 원격 코드 사용 여부에는 **아니오**를 선택합니다.

---

## 기존 항목 업데이트

[릴리스 안내](../RELEASE.md)에 따라 검증한 1.0.1 패키지를 사용합니다.
먼저 스토어별 제출 상태를 확인해 같은 버전을 중복 제출하지 않도록 합니다.
수동으로 제출할 때는 각 대시보드에서 아래 식별자와 일치하는 kokey 항목을 엽니다.

| 대시보드 | 기존 항목 식별자 | 업데이트 절차 |
| --- | --- | --- |
| [Chrome 웹스토어](https://chrome.google.com/webstore/devconsole) | `behceldadncjkojneillkiiilldmihln` | [패키지 탭](https://developer.chrome.com/docs/webstore/update)에서 새 ZIP을 업로드한 뒤 설명과 개인정보 항목을 확인하고 심사를 요청합니다. |
| [Firefox AMO](https://addons.mozilla.org/en-US/developers/addons) | `kokey@devslab.kr` | 기존 공개 확장의 새 버전을 업로드합니다. 축소한 `kokey.global.js`가 있으므로 같은 커밋에서 만든 [소스 ZIP과 빌드 안내](https://extensionworkshop.com/documentation/publish/source-code-submission/)를 함께 제출합니다. |
| [네이버 웨일 스토어](https://store.whale.naver.com/developers/dashboard) | `mgenmihaioegdmifaelfhhdgfonbnchm` | [확장앱 관리](https://whale.dev/distribution/update/)에서 **수정 → 수정한 패키지 업로드**를 선택하고 ‘새로운 기능’에 위 변경 사항을 평문으로 입력한 뒤 리뷰를 요청합니다. |

스토어별로 심사 결과와 실제 공개 버전을 확인한 뒤 게시 이력에 기록합니다.

## 배포 이력과 결정 사항

### Edge — 보류 (2026-08-12 소유자 결정)

**등록하지 않기로 했습니다.** Edge 사용자는 Chrome 웹스토어에서 그대로
설치할 수 있습니다. 당시 등록을 보류한 이유는 두 가지였습니다.

- 당시 등록에는 **개인 Microsoft 계정(MSA)**이 필요했습니다. 회사·학교
  계정으로는 등록을 진행할 수 없었습니다.
- 게시자 이름 `devslab`이 이미 사용 중이었습니다. 재검토하려면 기존 등록
  계정을 확인하거나 `devslab.kr` 등 다른 이름을 선택해야 합니다.

재검토 시 [Microsoft 파트너 센터](https://partner.microsoft.com/dashboard/microsoftedge/public/login)를 참고합니다.

### 게시 완료 (0.7.0)

0.7.0은 세 스토어에 모두 게시했고 당시 공개 링크 세 곳의 HTTP 200 응답을 확인했습니다.

| 스토어 | 링크 |
| --- | --- |
| Chrome Web Store | https://chromewebstore.google.com/detail/kokey-%E2%80%94-wrong-layout-text/behceldadncjkojneillkiiilldmihln |
| Firefox Add-ons | https://addons.mozilla.org/firefox/addon/kokey-wrong-layout-text-fixer/ |
| 네이버 웨일 | https://store.whale.naver.com/detail/mgenmihaioegdmifaelfhhdgfonbnchm |

### 다음 확장 릴리스는 1.0.0 (2026-08-13 소유자 결정)

당시 확장 0.7.0과 npm 라이브러리 0.6.0의 버전 혼동을 줄이기 위해
다음 확장 버전을 1.0.0으로 정했습니다. 브라우저 확장의 버전은
`extension/manifest.json`에서 관리합니다. `@devslab/kokey`의 npm 버전은
`package.json`에서 별도로 관리합니다.
