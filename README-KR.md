<div align="center">

<br />

# styleseed

### 내 제품의 디자인 시스템을 추천받고,<br />AI 코딩 에이전트가 화면마다 지키게.

<sub>무엇을 만드는지 에이전트에게 말하면 StyleSeed가 룩과 팔레트(키 컬러가 있으면 거기서 뽑습니다)를 제안하고, 그걸로 내 제품의 작은 화면 하나를 그린 뒤 이대로 만들지 한 번 묻습니다. 룩은 StyleSeed 기본값입니다. 추천할 때 그렇다고 밝힙니다. 버튼과 입력칸 크기도 기본값이고, 잰 디자인 시스템의 이름을 말하면 StyleSeed가 그 시스템을 읽은 값으로 바뀝니다. 결정은 사람이 합니다. 그 결정이 에이전트가 화면마다 먼저 읽는 규칙이 됩니다. 만든 화면은 띄워서 확인합니다. <b>전문가의 디자인 판단을 코딩 에이전트가 반복해서 실행할 수 있게 만드는 시스템</b>입니다. 전문가를 대체하는 취향 모음은 아닙니다. Claude Code · Codex · Cursor용 오픈소스.</sub>

<br />
<br />

<a href="https://styleseed-demo.vercel.app/showcase">
  <img src="showcase/v26-compare.png" width="720" alt="같은 제품, 같은 프롬프트 — 왼쪽: 기본 AI 출력, 오른쪽: StyleSeed 룰 적용" />
</a>

**같은 제품. 같은 프롬프트. 룰만 바꿨습니다.**

</div>

**렌더링한 화면 120개로 시험했습니다:** StyleSeed 규칙을 주고 렌더 → 채점 → 수정을 최대 세 번 반복하자, 프롬프트만 줬을 때보다 Codex와 Claude Code 모두 자동 시각 평가 점수가 **5.3점** 높게 나왔습니다. 디자인 품질이 그만큼 좋아졌다는 뜻은 아닙니다. 수정 루프는 가장 높은 점수를 골랐지만 다른 조건은 한 번만 시도했고, 수정을 도운 심사 모델이 최종 채점도 맡았습니다. 규칙만 줬을 때는 뚜렷한 변화를 확인하지 못했습니다(Codex +1.6, Claude Code −3.7). **[BENCH-V1 결과와 원본 근거 보기 →](https://styleseed-demo.vercel.app/gate)**

## 쉬운 시작 (30초)

이는 프로젝트의 목표이며, 현재 전문가 수준의 결과를 보장한다는 뜻은 아닙니다.
현재 엔진은 선택한 규칙을 컴파일하고 프로젝트 결정을 보존하며 코드·렌더 검사를 지원합니다.
점수는 전문가의 판단이나 사람의 최종 승인을 대신하지 않습니다.
[제품 원칙](engine/PRODUCT-PRINCIPLES.md) · [품질 우선 로드맵](ROADMAP.md)

**1. 프로젝트 폴더에서 터미널을 열고 실행하세요.** Node.js/npm이 필요합니다.

> **이미 설치했다면:** [기존 스킬 업데이트·통합 안내](https://styleseed-demo.vercel.app/upgrade)를 이용하세요. 요청 한 번으로 기존 설치 범위 확인, 백업, 통합, 리비전 검사까지 진행합니다.

```bash
npx -y skills add bitjaru/styleseed -a codex claude-code -y --copy
```

Codex와 Claude Code에 필요한 코어 스킬을 한 번에 설치합니다. **에이전트·스킬·설치 방식 선택 화면이 없습니다.**
현재 프로젝트에 복사하므로 다른 프로젝트나 전역 설정은 바꾸지 않습니다.

**2. 에이전트에게 아래처럼 말하세요.** 스킬이 보이지 않으면 새 세션을 시작하세요.

- **Codex:** `$styleseed 이 화면을 개선해줘. 기존 디자인은 존중하고, 내가 결정해야 할 것부터 알려줘.`
- **Claude Code:** `/styleseed 이 화면을 개선해줘. 기존 디자인은 존중하고, 내가 결정해야 할 것부터 알려줘.`
- **새 제품을 시작한다면:** `이 제품의 디자인 시스템을 잡아줘. 무엇을 추천하는지, 그 근거가 무엇인지 알려주고 내 결정을 기다려줘.` (Codex는 `$styleseed`, Claude Code는 `/styleseed`를 앞에 붙입니다)

`styleseed` 하나만 등록됩니다. 요청에 맞는 내부 작업을 자동으로 선택합니다. 필요한 디자인 선택은 함께 확정하고 실제 렌더 결과를 확인하세요.

<details>
<summary>한 에이전트만 쓰거나 직접 선택하고 싶나요?</summary>

- Codex만: `npx -y skills add bitjaru/styleseed -a codex -y --copy`
- Claude Code만: `npx -y skills add bitjaru/styleseed -a claude-code -y --copy`
- Cursor 등 다른 도구: `npx skills add bitjaru/styleseed` → 사용 도구 → Project → Copy.
- 대화형 목록에서 **Codex는 위쪽 Universal에 이미 포함**됩니다. Additional agents에서 다시 찾지 않아도 됩니다.
- 기본 명령의 `-y`는 설치 질문을 생략합니다. 에이전트의 실행 권한을 우회하지는 않습니다.

</details>

[Claude Code 가이드](https://styleseed-demo.vercel.app/claude-code-ui-design) · [Codex 가이드](https://styleseed-demo.vercel.app/codex-ui-design) · [결과물 예시](https://styleseed-demo.vercel.app/showcase) · [상세 사용법](#상세-사용법)

### 저장소를 심사·검증하나요?

README의 설명을 먼저 믿지 말고 **[3분 검증 경로](https://styleseed-demo.vercel.app/evaluate)**에서
깨끗한 공개 설치부터 확인할 수 있습니다. 이어서 [평가자용 빠른 검증 문서](docs/EVALUATOR-QUICKSTART.md)가
릴리즈 manifest, Windows PowerShell 근거, CI, SBOM, 벤치마크 경계, 프로덕션 빌드까지 연결합니다.

> **첫 PR을 올리고 싶나요?** 문서 수정, 회귀 테스트 fixture, 스킨 개선부터 시작하거나
> [`good first issue`](https://github.com/bitjaru/styleseed/issues?q=is%3Aissue%20is%3Aopen%20label%3A%22good%20first%20issue%22)를 맡아주세요.
> 작은 문서·테스트 수정은 사전 제안이 필요 없습니다. [15분 기여 가이드](CONTRIBUTING.md#first-pr-in-about-15-minutes)를 참고하세요.

고정 버전으로 심사하려면 **[v5.0.0 릴리스 아카이브](https://github.com/bitjaru/styleseed/releases/tag/v5.0.0)**와 체크섬을 사용하세요. 기본 `bitjaru/styleseed` 명령은 변경 가능한 `main`을 따라갑니다.

### 기존 다중 스킬 설치에서 전환하기

같은 설치 경로로 재설치한 뒤 `StyleSeed, 기존 스킬 목록 통합해줘`라고 요청하세요.
새 통합 패키지를 검증하고, 수정되지 않은 예전 `ss-*` 폴더만 검색 경로 밖으로 백업합니다.
직접 수정한 항목은 보존합니다. 이후 에이전트 세션을 새로 시작하세요.
예전 `$ss-build` / `/ss-build` 등록 대신 `$styleseed build` / `/styleseed build`를 사용합니다.
22개 내부 절차가 함께 들어 있으므로 `styleseed` 하나만 설치해도 동작합니다.


## 현재 규칙이 검사하는 것들

StyleSeed는 **74개 craft 규칙**과 설치된 워크플로가 80점 미만 화면을 수정하도록 지시하는
**0–100 채점 게이트**를 제공합니다. 규칙은 보편적 취향이 아니라 선택한 문법과 프로젝트
계약 안에서 해석해야 합니다. 마크다운만으로 배포를 차단하지 않으며, 80점은 전문가의 승인이 아닙니다.

| 검사 | 이유 |
|---|---|
| 선택하지 않은 기본 액센트 | 색의 역할을 의도적으로 결정하고 기록하기 위해 |
| UI 아이콘 자리에 이모지 🚗 🧺 ⭐ | 제멋대로 색 주입 + OS마다 다르게 렌더링 |
| 기능 카드마다 아이콘 칩 하나씩 | 1세대 AI 티 — 정보인 척하는 장식 |
| 지금 중요한 것을 가리는 같은 무게 카드 | 기계 조합 티 1위; 실제로 동등한 선택지는 같은 무게여도 됨 |
| 의도하지 않은 단일 검정 배경 | 선택한 문법의 표면 체계 적용; 지원되는 명시적 예외는 구분 |
| 선택한 타입 스케일 밖의 크기 | 의도하지 않은 정보 위계 변화 방지 |
| 컴포넌트에 하드코딩된 hex | 토큰만 — 아니면 락이 화면 간에 유지 안 됨 |

<sub>기본값 금지만으론 부족합니다 — 옛 티를 막으면 에이전트는 새 유니폼으로 수렴하니까요. 그래서 설치된 워크플로는 룰을 체크리스트가 아니라 채점-수정 루프로 실행합니다.</sub>

<div align="center">

<br />

<a href="https://styleseed-demo.vercel.app">
  <img src="showcase/demo.gif" width="640" alt="StyleSeed 라이브 데모 — 같은 챗 UI가 Toss, Raycast, Arc 브랜드 스킨으로 morph" />
</a>

<br /><br />

[![▶ AI 챗 데모 열기](https://img.shields.io/badge/▶_AI_Chat_Demo-Live-FF4E8B?style=for-the-badge&logoColor=white)](https://styleseed-demo.vercel.app)
&nbsp;
[![▶ 프라이싱 데모 열기](https://img.shields.io/badge/▶_Pricing_Demo-Live-6C5CE7?style=for-the-badge&logoColor=white)](https://styleseed-demo.vercel.app/pricing)

**같은 컴포넌트. 3개 토큰 스킨.** Toss · Raycast · Arc-inspired 스킨은 색과
타입 재료를 바꿉니다. 실제 구조·컨트롤·컬렉션·밀도·모션은 별도의 브랜드 레시피가
바꿉니다. **[9개 형태 언어 비교 →](https://styleseed-demo.vercel.app/recipes)**

<br />

**전문가의 결정을 반복 가능한 지침으로 옮깁니다. 하나의 취향이나 Toss 룩을 정답으로 삼지 않습니다.**<br />
금융 소비자 앱, B2B 운영 화면, 개발자 콘솔, 에디토리얼, 커머스, 공공 서비스,
마케팅, 캐러셀은 서로 다른 룰셋으로 동작합니다. 없는 문법은 레퍼런스에서 컴파일합니다.

<br />

<a href="https://styleseed-demo.vercel.app/how-it-thinks">
  <img src="assets/rules-blueprint.svg" width="840" alt="모든 결정은 이유 있는 룰이다 — UI 카드의 각 선택에 해당 디자인 룰을 주석으로 단 다이어그램. 다른 repo는 컴포넌트를, StyleSeed는 판단을 준다." />
</a>

<br /><br />

[쉬운 시작](#쉬운-시작-30초) · [Studio 데모](https://styleseed-demo.vercel.app/studio) · [팔레트](https://styleseed-demo.vercel.app/palettes) · [상세 사용법](#상세-사용법) · [엔진 구조](engine/ARCHITECTURE.md) · [왜-필요한가](#왜-필요한가) · [모션](#네임드-모션-시스템) · [통합-스킬-하나](#통합-스킬-하나) · [Wiki](../../wiki)

<br />

</div>

---

## 누구를 위한 프로젝트인가?

- 전문가의 디자인 결정을 **Claude Code·Codex·Cursor**가 일관되게 적용하도록 만들고 싶은 팀
- 새 제품의 디자인 시스템을 정의하거나 기존 시스템을 보존하며 AI로 개발하고 싶은 분
- **shadcn/ui**를 쓰지만 결과물이 여전히 "AI가 만든 느낌"이신 분
- Toss 같은 레퍼런스를 **맞는 결과물에만** 적용하고 싶은 분
- 인스타 캐러셀·슬라이드·리포트·커버 등 웹 밖의 바이브코딩 산출물도 통일하고 싶은 분
- 이미지·URL·Figma·기존 UI에서 복제 아닌 재사용 가능한 디자인 문법을 추출하고 싶은 분
- 디자인용 **Claude Code 스킬** 또는 **Cursor rules**를 만드시는 분
- AI로 빠르게 출시하면서도 "AI로 만든 티 안 나는" UI가 필요하신 분

## Data vs Judgment

토큰과 컴포넌트는 필요하지만 모든 디자인 결정을 설명하지는 않습니다. 에이전트에는
패턴을 언제 쓰는지, 왜 이 작업에 적합한지, 무엇이 승인된 선택인지, 예외를 어떻게 처리하는지도
필요합니다. 전문가의 판단과 실제 구현 재료가 함께 전달되어야 합니다.

StyleSeed의 목표는 의도·트레이드오프·승인 권한을 사람에게 남기면서 그 판단을 반복 가능하게
만드는 것입니다. 현재 엔진은 출발점입니다. 컴포넌트 문맥 실험과 독립적인 전문가 평가는
앞으로 할 일이지 이미 완료된 기능이 아닙니다.

StyleSeed는 **디자인 방법 엔진**입니다. 74개 시각 룰, 8개 출력 문법, 5개 서피스
어댑터, 컨텍스트·레퍼런스 컴파일러, 키 컬러를 OKLCH ramp·표면·동반색·시맨틱 역할·대비 증거로 바꾸는 팔레트 엔진(8개 기본 posture 포함), 48개 컴포넌트, 22개 내부 워크플로우를 담은 통합 스킬이 LLM에게 데이터
뿐 아니라 기록된 판단을 전달합니다:

```
"컴포넌트마다 색을 새로 만들지 말고 승인된 시맨틱 역할을 사용한다"
"취향이나 템플릿이 아니라 작업 목적에 맞춰 그룹과 밀도를 결정한다"
"프로젝트의 타입·표면 체계를 화면 사이에서 보존한다"
"로딩·빈 상태·오류·복구도 구현 범위에 포함한다"
"지원하지 않는 선택은 보고하고, 디자인 시스템을 몰래 바꾸지 않는다"
```

StyleSeed는 유지 관리되는 지침을 문법·어댑터·도메인·프로젝트 선택으로 나누고 선택한
문맥만 에이전트에 전달합니다. 기본값을 보편적인 전문가 판단으로 취급하지 않습니다.
지원하지 않는 프로젝트 선택에는 검토가 필요하며, 임의의 스킨이나 컴포넌트 교체로 숨기지 않습니다.

핵심 판단은 **브랜드 독립적**이지만 모든 결과물에 같은 배치를 강제하지 않습니다.
`Core judgment × Output grammar × Surface adapter × Domain/Page × Brand recipe × Palette recipe × optional Style profile`로
합성합니다. 자세한 흐름은 [엔진 구조도와 기술문서](engine/ARCHITECTURE.md)에 정리했습니다.

<div align="center">
  <img src="assets/styleseed-architecture.svg" width="900" alt="StyleSeed 엔진 구조도" />
</div>

## 30초 실증

🔥 저희 랜딩페이지의 초기 버전을 저희 게이트로 채점하니 **58/100**이 나왔습니다. 고쳐서 86점 — **[전체 채점표(영수증) 보기](https://styleseed-demo.vercel.app/scorecard)**

Claude Code한테 "대시보드 만들어줘" 하면 보통 이런 결과가 나옵니다:

> 간격 제각각, 폰트 크기 뒤죽박죽, 색 남발, 카드 구조 없음. 기능은 되는데 촌스러움.

**StyleSeed를 쓰면:**

<div align="center">
  <img src="showcase/light-hero.png" width="280" alt="StyleSeed로 만든 SaaS 대시보드" />
  <br />
  <em>Claude Code + Toss seed로 생성. 규칙은 레포에, 검수는 사람이.</em>
</div>

<details>
<summary><strong>전체 페이지 보기</strong></summary>
<div align="center">
  <img src="showcase/light-full.png" width="280" alt="전체 대시보드" />
</div>
</details>

<br />

차이점? AI한테 **디자이너의 판단 기준**을 심어준 것.

**[before/after 직접 보기 →](https://styleseed-demo.vercel.app/why)** — 같은 대시보드 브리프를, 일반 AI 출력 vs 74개 판단 룰 적용으로 나란히. 각 차이가 어떤 룰 때문인지 주석까지.

## 상세 사용법

### 무엇이 불편한지부터 시작하세요

- [앱은 돌아가는데 디자인이 촌스러워요](https://styleseed-demo.vercel.app/faq#app-looks-amateur)
- [AI로 만든 사이트는 왜 다 비슷해 보이죠?](https://styleseed-demo.vercel.app/faq#ai-websites-look-the-same)
- [페이지마다 디자인이 달라져요](https://styleseed-demo.vercel.app/faq#pages-look-inconsistent)
- [간격과 리듬이 어색해요 — 64px → 12px 적용값 직접 확인](https://styleseed-demo.vercel.app/fix-ui-spacing)
- [레퍼런스 이미지를 줬는데 그 느낌이 안 나요](https://styleseed-demo.vercel.app/faq#reference-does-not-match)

각 답변은 직접 점검할 순서, 에이전트에게 보낼 문장, StyleSeed가 도울 수 있는 범위와 예시를 연결합니다.
설치할 수 없다면 `llms.txt`로 안내를 읽을 수 있습니다. 읽는 것만으로 로컬 컴파일이나 검증이 실행되지는 않습니다.

### 방법 1: 인터랙티브 설정 (추천)

**1단계 — 스킬 설치.** Codex와 Claude Code를 함께 쓴다면 다음 명령으로 선택 메뉴를 건너뜁니다:

```bash
npx -y skills add bitjaru/styleseed -a codex claude-code -y --copy
```

<details>
<summary>Claude Code 플러그인 마켓플레이스</summary>

`npx skills add`는 스킬을 프로젝트에 복사하고 지원되는 모든 에이전트에서 동작하므로 이 경로를 권장합니다.
Claude Code가 StyleSeed를 버전 단위로 관리하고 제자리에서 갱신하게 하려면, 이 저장소를 마켓플레이스로
추가할 수도 있습니다:

```bash
claude plugin marketplace add bitjaru/styleseed
claude plugin install styleseed@styleseed
```

두 경로 모두 동일한 통합 스킬 1개를 설치합니다. 선택 확장인 `ss-learn`은 어느 쪽에도 포함되지 않습니다.

</details>

프로젝트에 직접 복사하려면 에이전트가 읽는 경로를 선택하세요:

```bash
# StyleSeed 다운로드
git clone https://github.com/bitjaru/styleseed.git /tmp/styleseed

# Claude Code
mkdir -p .claude/skills
cp -r /tmp/styleseed/engine/.claude/skills/* .claude/skills/

# Codex 저장소 스킬
mkdir -p .agents/skills
cp -r /tmp/styleseed/engine/.claude/skills/* .agents/skills/
```

**2단계 — 새 에이전트 세션을 시작**한 뒤 setup을 실행하세요:

```text
Claude Code: /styleseed setup
Codex:       $styleseed setup   # 또는 /skills에서 styleseed 선택
```

그러면 이렇게 진행됩니다:
1. 요청을 읽고 제품의 종류, 룩, 색을 스스로 정합니다
2. 그 색과 크기로 내 제품의 작은 화면 하나를 그립니다
3. 한 번만 묻습니다. 이대로 만들까요? 이상한 곳을 말하거나, 브랜드 색을 주거나, 잰 디자인 시스템 이름을 말해도 됩니다
4. `STYLESEED.md`를 쓰고 규칙 번들을 만듭니다
5. 첫 화면을 만들고 점수를 매기고 렌더링해서 확인합니다

### 방법 2: Claude Code한테 URL 주기

```
https://github.com/bitjaru/styleseed 여기에서 engine/CLAUDE.md 랑
engine/DESIGN-LANGUAGE.md 읽고 디자인 시스템 규칙 파악해줘.
engine/components/ 컴포넌트랑 skins/stripe/theme.css 토큰 사용해서
SaaS 대시보드 만들어줘. 매출 차트, 유저 통계, 최근 활동 포함.
```

Claude Code가 디자인 규칙을 읽고 적용합니다. 설치 필요 없음.

### 방법 3: 프로젝트에 복사 (계속 쓸 때)

```bash
git clone https://github.com/bitjaru/styleseed.git /tmp/styleseed
# 엔진 복사 (방법 1의 스킬 복사도 함께 진행)
cp /tmp/styleseed/engine/CLAUDE.md ./CLAUDE.md
cp /tmp/styleseed/engine/DESIGN-LANGUAGE.md ./.claude/DESIGN-LANGUAGE.md
cp -r /tmp/styleseed/engine/components/* src/components/
cp -r /tmp/styleseed/engine/css/* src/styles/
cp /tmp/styleseed/skins/toss/theme.css src/styles/theme.css
```

`CLAUDE.md`를 자동으로 읽어서 매번 URL 안 줘도 됩니다.

## 왜 필요한가

### 모두가 겪는 문제

AI 코딩 도구는 기능적인 UI를 잘 만듭니다. 하지만 **기능적 ≠ 아름다운**.

디자인 규칙 없이 AI가 만든 UI:
- 간격이 제각각 (여기 16px, 저기 20px, 또 14px)
- 타이포그래피 계층 없음 (폰트 크기/두께 뒤죽박죽)
- 시각적 리듬 없음 (카드가 다 똑같음)
- 색 남용 (컬러가 너무 많거나 대비가 안 맞음)

**StyleSeed는 디자이너의 판단 기준을 규칙으로 적어 두고, 에이전트가 화면마다 지키게 합니다.**

### StyleSeed이 다른 점

토큰만 주는 게 아닙니다. AI한테 **디자인 감각** 자체를 심어줍니다:

| 레이어 | 역할 |
|--------|------|
| **디자인 언어** | 구체적 시각 규칙 — 컬러 철학, 숫자 비율, 카드 구조, 페이지 구성, 금지 패턴 |
| **디자인 토큰** | 색상, 타이포, 간격, 그림자, 모션, 테두리 — 라이트 & 다크 모드 |
| **CSS 테마** | Tailwind CSS v4 구현체 |
| **컴포넌트** | UI 프리미티브 32개 + 패턴 컴포넌트 16개 |
| **모션** | 네임드 시드 5종 + 복사-붙여넣기 키워드 라이브러리 |
| **AI 스킬** | Claude Code·Codex 공용 스킬 1개 · 내부 워크플로우 22개 |

### 이런 규칙이 차이를 만듭니다

```
판단: 현재 과업에 맞는 정보 위계를 만든다.
      개인 요약은 큰 수치, 모니터링은 동등한 비교 영역이 적합할 수 있다.

판단: 색마다 행동·상태·분류·브랜드·콘텐츠 역할이 있다.
      여러 색을 쓸 수 있다. 의미와 다음 행동이 구별되는지 확인한다.

판단: 숫자·단위·본문은 읽기와 비교를 돕는 관계를 가진다.
      2:1은 개인 요약의 한 선택이다. 표·본문·다국어는 다른 비율도 유효하다.

판단: 카드·여백·구분선·톤·그림자를 과업과 승인된 시스템에 맞게 쓴다.
      컴포넌트 역할이 다르면 모양도 다를 수 있다.

판단: 동등한 정보는 동등한 표현으로 비교한다.
      행·패널은 반복해도 된다. 중요도나 이야기 역할이 바뀔 때 변주한다.

판단: 접근성·기능·프로젝트의 승인된 선택을 보존한다.
      대비·포커스·라벨·상태·동작은 예쁜 외형으로 대신할 수 없다.
```

이건 수십 개 규칙 중 6개. [전체 디자인 언어 보기 →](engine/DESIGN-LANGUAGE.md)

## 통합 스킬 하나

스킬을 복사하면 **통합 스킬 1개와 내부 워크플로우 22개**를 쓸 수 있습니다 — Studio · 컨텍스트 컴파일 · 문법 컴파일 · 빌드 · 스타일 · UI · 모션 · UX · 로컬 학습:

### 빌드 & 스타일 — 데모처럼 만들기

| 스킬 | 기능 |
|------|------|
| `/styleseed studio` | 역할별 레퍼런스 → 세 가지 방향 → 사람 선택 → 인터랙션·미디어 계획 → 실제 프로토타입 → 시간축·화면 검증까지 수행 |
| `/styleseed resolve` | STYLESEED.md에서 문법·어댑터·브랜드 레시피 등 선택값만 약 30KB 규칙 번들과 출처 해시 manifest로 컴파일 |
| `/styleseed build` | **화면 하나를 데모 방식 그대로** — 락 → 빌드 → 게이트(≥80) → 수정 후에만 보여줌. UI는 프리핸드 말고 이걸로 |
| `/styleseed reference` | 이미지·URL·Figma·기존 UI를 근거·신뢰도·토큰·금지규칙이 있는 프로젝트 전용 룰셋으로 컴파일 |
| `/styleseed setup` | 요청에서 문법·룩·색을 정하고 내 제품의 작은 화면을 그린 뒤, 이대로 만들지 한 번만 물음 |
| `/styleseed dial` | 디자인 축 하나를 결정론적으로 올리고/내리기 (density·radius·color 등 7축) |
| `/styleseed restyle` | 프리셋으로 룩 전체 교체 (swiss · editorial · technical · warm-dtc · minimal-mono · brutalist-lite) |
| `/styleseed verify` | **비주얼 게이트** — 렌더 → 스크린샷을 직접 보고 픽셀 기준 채점 (폰트 미로딩, 죽은 여백, 찾기 어려운 우선순위) |

### UI 스킬 — 잘 만들기

| 스킬 | 기능 |
|------|------|
| `/styleseed component` | 디자인 규칙에 맞는 새 컴포넌트 생성 |
| `/styleseed page` | 모바일 페이지 스캐폴딩 |
| `/styleseed pattern` | UI 패턴 조합 (카드 그리드, 테이블, 차트) |
| `/styleseed motion` | 네임드 모션 적용 — 시드 또는 키워드 무브 (`toggle-flip`, `tilt-3d`...) |
| `/styleseed review` | 디자인 시스템 위반 감사 |
| `/styleseed tokens` | 디자인 토큰 조회/추가/수정 |
| `/styleseed a11y` | 접근성 감사 (WCAG 2.2 AA) |
| `/styleseed lint` | 빠른 자동 린트 — 흔한 위반을 수초 안에 감지 |
| `/styleseed score` | UI 디자인 품질 0-100 점수 + 우선순위 수정 목록 |
| `/styleseed update` | 최신 엔진 업데이트 — 프로젝트 분석 후 안전하게 갱신 |

### UX 스킬 — 디자인 판단을 구현에 연결하기

| 스킬 | 기능 |
|------|------|
| `/styleseed flow` | 유저 플로우 설계 (점진적 공개, 정보 피라미드) |
| `/styleseed audit` | 닐슨 10대 사용성 원칙으로 UX 평가 |
| `/styleseed copy` | UX 마이크로카피 생성 (버튼, 에러, 빈 상태, 토스트) |
| `/styleseed feedback` | 4가지 피드백 상태 추가 (로딩, 빈 상태, 에러, 성공) |

### 선택형 저장소 전용 learning extension

`/ss-learn`은 통합 core skill이나 공개 `npx skills add` 설치 경로에 포함되지 않습니다.
소스는 보안 개발과 로컬 계약 테스트를 위해 `extensions/learning/` 아래에 있습니다. 사람이 캡처를 요청해야
후보를 만들고, 채택과 공유 패키지 준비에는 각각 별도 caller-attested 승인이 필요합니다.
알려진 고위험 신원 패턴은 차단하지만 이것이 익명화 보장은 아닙니다. 노출 전에 정확한
패키지를 직접 검토해야 합니다. 코드·프롬프트·스크린샷·URL·브랜드 토큰·임의 필드는
거부합니다. 준비된 패키지는 로컬에만 남고 전송되지 않습니다. extension 소스의 개발용
learning bridge는 host-owned proof adapter가 검증될 때까지 비활성 상태여야 합니다. 이후에도
별도 1회용 grant로 연결된 클라이언트·모델에 정확한 패키지 하나만 노출할 수 있습니다.
CLI와 bridge 모두 레지스트리에 업로드하거나 코어 룰을 자동으로 바꾸지
않습니다.

### Codex 플러그인 패키지

저장소에는 로컬 테스트용 repository development `.codex-plugin/plugin.json` 패키지 경계와
동일한 core 스킬 1개가 포함됩니다. 구현된 default/core 설치에는 `ss-learn`과 learning MCP가
없습니다. 공개 플러그인 디렉터리 릴리스는 아직 검증되지 않았고, 지금의 공개 설치 경로는
계속 `npx skills add bitjaru/styleseed`입니다.

### 워크플로우 예시

```bash
# 1. 플로우 설계
> /styleseed flow "이메일 인증 포함 온보딩"

# 2. 페이지 생성
> /styleseed page Onboarding "3단계 온보딩: 이름, 이메일 인증, 설정"

# 3. UX 카피 생성
> /styleseed copy "온보딩 — 버튼 라벨, 에러 메시지, 성공 상태"

# 4. 피드백 상태 추가
> /styleseed feedback src/pages/Onboarding.tsx

# 5. 전체 검토
> /styleseed audit src/pages/Onboarding.tsx
> /styleseed review src/pages/Onboarding.tsx
```

목표: 기록된 디자인 결정에 맞게 구현하고, 접근성과 실제 사용 흐름을 검토할 수 있는 온보딩.

## 다른 디자인 AI 스킬과 어디가 다른가

코딩 에이전트용 디자인 스킬은 이제 많습니다. Hallmark, Impeccable, Taste Skill은 새 화면 한 장을 멋지게 만드는 데 강하고, Impeccable은 `DESIGN.md`를 남기고 코드가 그 토큰을 지키는지도 검사합니다. StyleSeed는 첫 화면 다음에 집중합니다. 화면이 늘고, 세션이 바뀌고, 사람이 바뀌어도 한 제품이 같은 디자인을 유지하는 것.

| | **StyleSeed** | 디자인 스킬 (Hallmark, Impeccable, Taste) | `DESIGN.md` 모음 ([awesome-design-md](https://github.com/VoltAgent/awesome-design-md) 등) | UI 생성기 (Claude Design, v0…) |
|---|---|---|---|---|
| 세션이 바뀌어도 결정 유지 | 설정 파일에서 화면마다 규칙 묶음을 프로그램이 조립. 같은 설정이면 같은 묶음, 해시로 검사 | Impeccable: `DESIGN.md` + 검출기. Hallmark: 선택적 `design.md` 잠금 | 에이전트가 파일을 다시 읽음 | ❌ |
| 남기는 것 | 결정(업종, 화면 유형, 화면 성격, 색 체계)과 거기서 조립한 화면별 규칙 | 토큰 값과 설명 글 | 토큰 값 | ❌ |
| 색 | 키 컬러 하나에서 OKLCH로 계산, 대비 보정, 결과 재현됨 | 에이전트가 고르거나 테마 카탈로그에서 | 나열 | 모델이 고름 |
| 검사 | 코드 검사 6종, 1440·390 렌더 측정, 8개 항목 채점 | Impeccable: 결정적 규칙 62개 + 편집 훅. Hallmark·Taste: 브라우저 린트 | ❌ | ❌ |
| 규칙의 출처 | 메인테이너가 적은 이유. 카탈로그의 모든 규칙이 증거 등급 `inferred`입니다. [`research/cases`](research/cases/README.md)는 공개 출처, 증거 등급, 반례를 모으며 아직 사례를 인용한 규칙은 없습니다 | 저자의 경험. Taste: 사이트 247곳 조사 | 브랜드에서 긁어옴 | ❌ |
| 가장 잘하는 것 | 한 제품의 여러 화면 | 멋진 새 페이지 한 장(Hallmark, Taste), 있는 화면 다듬기(Impeccable) | 브랜드 룩 | 첫 초안 |

서로 배타적이지 않습니다. `DESIGN.md`나 생성기의 첫 초안은 StyleSeed 규칙의 입력이 됩니다. 다른 스킬이 이미 잘하는 일을 StyleSeed가 한다고 말하지 않습니다. 2026-11-02 각 프로젝트 README 기준.

**DESIGN.md와 같이 쓰면:**

```bash
# Stripe의 브랜드 스킨 + StyleSeed 디자인 규칙
cp -r /tmp/styleseed/engine/.claude/skills/* .claude/skills/
cp /tmp/styleseed/skins/stripe/theme.css src/styles/theme.css
```

## 네임드 모션 시스템

StyleSeed는 모션이 필요한 프로젝트에 **공통 어휘**를 제공합니다. 승인된 모션의 역할을 먼저 보존합니다. 네임드 레시피, 페이드, 즉각적인 상태 전환, 정적인 화면 모두 과제에 맞는 선택이 될 수 있습니다. 선택적으로 쓰는 라이브러리는 두 레이어로 구성됩니다:

**1. 시드 = 성격.** 5개의 네임드 프리셋 (Spring 통통 · Silk 부드러움 · Snap 즉각 · Float 부유 · Pulse 박동), 각각 `entrance`/`exit`/`hover`/`press`/`layout` 5개 컨텍스트의 framer-motion 레시피.

```tsx
import { spring } from "@engine/motion";

<motion.button {...spring.hover} {...spring.press}>저장</motion.button>
```

**2. 키워드 = 독창적 무브.** 이름 하나로 호출하는 복사-붙여넣기 모션 라이브러리 — `toggle-flip`, `reveal-blur`, `tilt-3d`, `magnetic`, `glow-pulse`, `confetti-pop` 등. 바이브코딩 중에 키워드를 말하거나 (`/styleseed motion toggle-flip`) 하면 같은 레시피가 코드에 들어갑니다.

▶ **[라이브 갤러리에서 모든 모션 미리보기 & 복사 →](https://styleseed-demo.vercel.app/motion)**
&nbsp;·&nbsp; [직접 만들기 → 모션 가이드](https://styleseed-demo.vercel.app/motion/guide)

## 사용 가능한 스킨

| 스킨 | 스타일 |
|------|--------|
| **[toss](skins/toss/)** | 토스 스타일 모바일 핀테크 — 퍼플, 미니멀 |
| **[stripe](skins/stripe/)** | 프로페셔널 — 인디고, 멀티 레이어 섀도우 |
| **[linear](skins/linear/)** | 다크 우선 — 바이올렛, 개발자 지향 |
| **[notion / raycast / arc / vercel](skins/)** | 그 외 내장 스킨 |
| **[58+ 더보기](skins/_from-awesome-design-md/)** | awesome-design-md의 브랜드를 스킨(토큰)으로 직접 옮겨 쓰는 방법. `/styleseed setup`이 가져오거나 변환해 주지는 않습니다 |

> 스킨은 *inspired-by* 토큰 세트입니다. 색과 타입 재료를 제공합니다. 디자인 구조
> 자체를 바꾸는 것은 [`BRAND-RECIPES.md`](engine/BRAND-RECIPES.md)의 9개 레시피이며,
> 프리셋(`/styleseed restyle`)은 그 위에서 선택적으로 미감을 조정합니다.

## StyleSeed vs 대안

| | StyleSeed | shadcn/ui | Tailwind UI | Material UI | AI 기본 결과물 |
|---|---|---|---|---|---|
| 컴포넌트 | ✅ 48개 | ✅ 50+ | ✅ | ✅ | ❌ |
| 디자인 **판단 기준** (언제 뭘 쓸지) | ✅ 74개 룰 | ❌ | ❌ | 일부 | ❌ |
| Claude Code / Cursor 통합 | ✅ 스킬 1개 | ❌ | ❌ | ❌ | — |
| 브랜드 스킨 (Toss, Stripe, Linear...) | ✅ | ❌ | ❌ | ❌ | ❌ |
| 가격 | 무료 (MIT) | 무료 | $299+ | 무료 | — |
| AI 코딩툴과 *함께* 동작 | ✅ | 간접 | 간접 | 간접 | — |

**요약:** 컴포넌트 라이브러리는 구현 재료를 줍니다. StyleSeed는 기록된 디자인 결정과
이를 적용·검사하는 워크플로를 연결합니다. 목표는 **전문가 판단의 반복 실행**이지,
디자이너나 프로젝트의 컴포넌트 라이브러리를 대체하는 것이 아닙니다.

### "공식 frontend-design 스킬 쓰면 되는 거 아냐?"

둘 다 쓰세요 — 해결하는 문제가 다릅니다. Anthropic 공식 [`frontend-design`](https://github.com/anthropics/skills) 스킬은 깔끔한 화면을 빠르게 스캐폴딩해 줍니다. StyleSeed는 그 **위의 레이어**입니다:

| | 공식 `frontend-design` | **StyleSeed** |
| --- | --- | --- |
| 일관된(coherent) 화면 | ✅ | ✅ |
| 제네릭-AI 티를 이름 붙여 금지 | — | ✅ (기본 인디고, 아이콘칩, 무지개 리스트…) |
| 보여주기 전에 채점·수정하는 게이트 | — | ✅ `/styleseed score` ≥80 루프 |
| 결정이 프롬프트를 넘어 유지 (락) | — | ✅ `STYLESEED.md` |
| 프리셋·다이얼로 룩 전체 이동 | — | ✅ `/styleseed restyle`, `/styleseed dial` |

공식 스킬은 *일관되게*, StyleSeed는 *템플릿 티 안 나게*. 공식으로 스캐폴딩하고 StyleSeed 게이트로 다듬으세요.

## 자주 묻는 질문

**Q: Claude Code / Cursor가 왜 촌스러운 UI를 만드나요?**
LLM은 기능적 정답을 최적화하지 시각적 세련도를 최적화하지 않습니다. `#000` 검정, `py-4` 간격, 전부 `text-xl` — 문법은 맞고 결과는 아마추어. StyleSeed는 프로 디자이너가 쓰는 기준을 LLM에게 줍니다.

**Q: shadcn/ui 대체재인가요?**
아니요. shadcn/ui 패턴 **위에** 얹는 도구입니다. 같은 Radix primitive, 같은 CVA 컨벤션을 씁니다. "shadcn/ui + 디자인 판단 + AI 툴 통합" 이라고 생각하시면 됩니다.

**Q: Cursor에서도 되나요?**
됩니다. 프로젝트에 `.cursorrules`를 설치하거나 Cursor의 스킬 선택기에서 StyleSeed를
호출하면 시각 작업이 `STYLESEED.md`와 컴파일된 룰을 읽습니다. `CLAUDE.md`는 Claude
Code용 진입점입니다.

**Q: awesome-design-md와 뭐가 다른가요?**
awesome-design-md는 브랜드별 DESIGN.md를 줍니다 (what). StyleSeed는 그 브랜드를 실제 동작하는 앱으로 바꾸는 엔진을 줍니다 (how). 함께 쓰면 시너지.

**Q: 핀테크 아닌 앱에도 쓸 수 있나요?**
네. 엔진은 브랜드 중립적입니다. 스킨을 고르고 브랜드 색만 바꾸면 됩니다.

## 문서

상세 문서는 **[Wiki](../../wiki)**에 있습니다 — 디자인 규칙, 페이지 구성 레시피, 차트 가이드 등.

## 필드 노트 — 룰 뒤에 있는 생각들

AI가 만든 UI가 왜 그렇게 생겼는지, 뭐가 실제로 고쳤는지에 대한 긴 글:

- **[AI가 만든 UI가 어딘가 '어색한' 이유 — 그리고 그걸 고치는 한 가지 원칙](https://dev.to/kiwibreaksme/aiga-mandeun-uiga-eodinga-eosaeghan-iyu-geurigo-geugeol-gocineun-han-gaji-weoncig-5e4p)** — 정합성(coherence)과 "축마다 값 하나" 법칙, 복붙 CSS 포함 (3.5k+ 읽음)
- **[개발자 친구도 못 알아들어서, 제일 쉽게 다시 씁니다 — 스타일시드가 하는 일](https://dev.to/kiwibreaksme/gaebalja-cingudo-mos-aladeuleoseo-jeil-swibge-dasi-sseubnida-seutailsideuga-haneun-il-36cg)** — 이 프로젝트가 뭐 하는 물건인지 3분 설명 (토스 CSS 실측 포함)
- **[AI가 만든 UI, 보여주기 전에 채점시켜라 — 게이트를 만들고 내 랜딩부터 떨어진 이야기](https://dev.to/kiwibreaksme/aiga-mandeun-ui-boyeojugi-jeone-caejeomsikyeora-geiteureul-mandeulgo-nae-raendingbuteo-ddeoleojin-iyagi-ea7)** — 룰만으론 부족했던 이유와 강제 게이트, 58→86 채점표
- **[디자이너 없이 바이브코딩으로 토스급 UI 만드는 법](https://dev.to/kiwibreaksme/dijaineo-eobsi-baibeukodingeuro-toseugeub-ui-mandeuneun-beob-5c0g)** — 시작이 된 글

## 기여하기

StyleSeed는 **살아있는 판단 프레임워크**입니다 — 룰은 고정된 게 아니에요. 써보다가 "이렇게 하면 확실히 더 낫다"는 패턴을 찾으면, 룰로 제안해서 모두의 AI에게 가르치세요.

### ⭐ 디자인 룰 제안하기 (핵심)

좋은 룰은 의견이 아니라 **결정 + 그게 잘되는 이유**를, 모델이 적용할 수 있게 적은 것입니다.

```markdown
**판단:** 동등한 지표의 비교 관계를 보존한다.
**적용 과업:** 모니터링·비교.
**허용 변형:** 반복 패널, 정렬된 행, 같은 축의 작은 그래프.
**반례:** 장식적 차트 변화가 같은 값의 비교를 어렵게 함.
**검증:** 라벨·단위·축·기간과 실제 비교 작업을 확인한다.
**근거:** 직접 본 사례를 인용하고 관찰과 가설을 구분한다.
```

**["디자인 룰 제안"](https://github.com/bitjaru/styleseed/issues/new?template=design_rule.yml)** 이슈를 열거나, `engine/DESIGN-LANGUAGE.md`(시각/레이아웃) 또는 `engine/VISUAL-CRAFT.md`(크래프트·정합성)에 PR하세요. 판단 기준은 커뮤니티가 쌓을수록 복리로 좋아집니다.

### Claude Code로 새 스킨 만들기

1. `mkdir skins/your-brand`
2. `cp skins/toss/theme.css skins/your-brand/theme.css`
3. Claude에게: *"`skins/toss/theme.css`를 참고해서 [Linear / Apple / Material] 스타일 스킨 만들어줘 — `--brand` 색상과 토큰을 바꿔서"*
4. PR 제출

자세한 내용은 [CONTRIBUTING.md](CONTRIBUTING.md)를 참고하세요.

## 라이선스

[MIT](LICENSE)

### 업데이트 안내와 선택적 강제 검사

한 번 업데이트한 뒤에는 프로젝트 작업 세션의 첫 스킬 실행 시 정확한 리비전을 확인합니다.
버전 번호가 같아도 변경이 있으면 `$styleseed update`(Claude: `/styleseed update`)를 권고합니다.
오프라인은 확인 불가로 보고하며, 프로젝트 디자인 설정을 자동 덮어쓰지 않습니다.
이미 설치된 옛 스킬은 최초 한 번 갱신해야 이 규칙을 받을 수 있습니다.

CI에서 최신 상태를 강제하려면 빌드 전에 설치 경로의
`ss-update/scripts/check-update.mjs --project-root . --require-current --json`을 실행하세요.
설치본이 오래됐거나 확인 불가이거나 등록된 아티팩트 중 하나라도 최신 번들이 아니면
종료 코드 1을 반환합니다. 자동 설치는 하지 않습니다. 버전을 고정한 프로젝트는
`--require-current` 없이 진단만 사용할 수 있습니다.
[업데이트 검사 규약](engine/.claude/skills/styleseed/workflows/ss-update/references/update-preflight.md)
