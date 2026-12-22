# RAG GUILD · 모험가 길드

한국어 판타지 길드에서 RAG 검색, 근거 검증과 LangChain을 연습하는 정적 웹게임입니다.

## [🎮 브라우저에서 바로 플레이하기](https://orinery.github.io/rag-guild/)

설치나 로그인 없이 플레이할 수 있습니다. 처음이라면 **의뢰 시작**을 눌러 보세요. 진행도는 현재 브라우저에 저장됩니다. PDF와 CSV는 브라우저에서만 처리하며, 실제 문서 없이도 왕실 특별 의뢰의 예제 파일로 연습할 수 있습니다.

## 2.0 · 길드 재건과 동료 원정

- 길드 등급은 서로 다른 본편 의뢰를 완료할 때 F에서 SS까지 오릅니다. 의뢰 2건을 해결하면 100 G로 숲빛 길드를, 12건을 해결하면 추가 250 G로 왕립 대전당을 지을 수 있습니다.
- 동료 7명 중 한 명과 동행하세요. 같은 동료와 서로 다른 의뢰 2건을 해결하면 현장 조언이, 3건을 해결하면 편지가 열립니다. 이미 끝낸 의뢰에 다른 동료와 도전해도 유대를 쌓을 수 있습니다.
- 원정 일지에서 최근 40회의 결과와 답변 근거를 다시 볼 수 있습니다. 기존 저장 기록은 완료한 의뢰의 추천 동료에게 유대로 반영되며, 일지는 2.0부터 기록됩니다.

## 로컬 실행

Python 3이 설치된 환경에서 저장소 루트로 이동해 실행하세요. Windows에서는 python 대신 py도 사용할 수 있습니다.

```sh
python -m http.server 8080 --bind 127.0.0.1 --directory dist
```

브라우저에서 http://127.0.0.1:8080 을 엽니다. 정적 배포 시 dist 폴더를 루트로 지정하고 .js 및 .mjs 파일이 JavaScript MIME 형식으로 제공되는지 확인하세요. 완성된 번들이 포함되어 있어 게임 실행에는 npm 설치와 API 키가 필요 없습니다.

## 학습 순서

1. 본편에서 검색 실패, 답변 생성 오류와 잘못된 인용을 구분합니다.
2. 왕실 특별 의뢰에서 표 분할 방식과 검색 방법을 바꾸고 20개 연습 질문으로 비교합니다.
3. 의뢰 게시판의 LangChain 마법 공방에서 네 가지 오류를 고치고 단계별 입력, 출력, 코드를 비교합니다.
4. 왕실 특별 의뢰에서 직접 올린 PDF 또는 CSV를 분할합니다. ‘이 청크로 LangChain 검색 실험’에서 검색어와 기대하는 근거 문구를 따로 넣습니다. 기대 문구 일치는 단순 문자열 검사이므로 연도와 출처도 직접 확인하세요.
5. 같은 질문을 사용해 설정 하나만 바꾸고, 결과와 이유를 기록하세요. 실제 과제의 평가 질문은 직접 준비합니다.

## Python 실습

Python 3.11 이상을 권장합니다. 가상환경을 활성화한 뒤 실행하세요.

```sh
python -m pip install langchain-core==1.9.6 langchain-text-splitters==1.2.0 numpy
python dist/guild_chain.py --size 12
python dist/guild_chain.py --size 48 --k 3
python dist/guild_chain.py --file chunks.jsonl --query "얼음 동굴"
```

JSONL은 실습실에서 저장한 파일을 사용합니다. 이미 분할한 파일에는 크기와 겹침을 재적용하지 않습니다. Python과 JS 모두 LangChain을 사용합니다. 로컬 단어 빈도 벡터는 신경망 기반 의미 임베딩을 대체하는 교육용 구현입니다. RunnableLambda가 근거를 인용하며 외부 생성 모델은 호출하지 않습니다. 본편과 왕실 심사는 별도 시뮬레이션입니다.

## 개발과 테스트

- dist/engine.js, game.js는 본편, special.js는 왕실 의뢰, files.js는 파일 처리입니다.
- dist/chain.js는 공방 의뢰와 화면, chain-run.js는 LangChain 실행 코드입니다.
- chain-entry.js에서 실제 브라우저 의존성을 가져옵니다. Node.js 22 이상에서 npm ci 후 npm run bundle로 다시 묶습니다.
- dist/guild.js와 dist/guild.css는 재건, 동료, 원정 일지를 담당합니다. node test-guild.cjs로 본편 21개 의뢰, 재도전, 기존 저장 기록과 초기화를 확인합니다.
- node test.mjs로 공방 네 의뢰의 오류 및 수정 결과와 Top-K 누락을 테스트합니다.
- 진행도는 localStorage에 저장됩니다. 파일 내용은 탭 메모리에만 남습니다. 스캔 PDF에는 별도 OCR이 필요합니다.
- 저장소에 올릴 때 개인 문서, 실제 업무 데이터, 키와 실험 산출물을 포함하지 마세요.
- PDF.js의 라이선스는 dist/pdfjs, 기타 번들 고지는 dist/THIRD_PARTY.txt 및 dist/chain-lib.js.LEGAL.txt를 참고하세요.
