const $=id=>document.getElementById(id),esc=x=>String(x).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('"','&quot;')
const art=[
'...yyyyy.../.yygggggyy./yygggwgggyy/ygggwwwgggy/yggggwggggy/yggggwggggy/.ygggwgggy./.yyggwggyy./..yygggyy../...yygyy.../....yyy....',
'..bbbbbbbbb/.byyyyyyyyb/bwywwwwwbyb/bybbbbbybb./.bywwwwwb../.bybbbywb../.bywwwrrrb./.bywwrwyrb./bbyyybrrrb./byyyyybrb../.bbbbbbb...',
'....yyy..../...ywwwy.../..ywwwwwy../.ywwwwwwwy./.ywwgygwwy./.ywgggggwy./.ygggcgggy./.ygggggggy./..ygggggy../...ygggy.../....yyy....',
'...wwwww.../...bwcwb.../....wcw..../....wcw..../...wcccw.../..wcccccw../.wpppwwppw./.wpwwppppw./.wpppppppw./..wwwwwww..',
'..yyyyyyyy./.ycccccccy./bycwwwwccy./byccyycccy./bycywwyccy./byccyycccy./bycccccccy./byyyyyyyyy./bwwwwwwwwb./.bbbbbbbb..',
'..yyyyyyy../yywywwwywyy/ywywywyyywy/ywywywyyywy/.yyyyyyyyy./...yyyyy.../....yyy..../.....y...../...byyyb.../..byyyyyb..',
'...yyyyy.../..ywwyyyy../.ywwyybyyy./.ywyybbyyy./.yyyybbyyy./.yyyybbyyy./.yyyyybyyy./..yyyyyyy../...bbbbb...']
function icon(i){return '<svg aria-hidden="true" viewBox="0 0 11 11" shape-rendering="crispEdges">'+art[i].split('/').map((r,y)=>[...r].map((a,x)=>a==='.'?'':'<rect x="'+x+'" y="'+y+'" width="1" height="1" fill="'+({y:'#ffc34c',b:'#864420',w:'#fff3be',c:'#48c9e2',g:'#149673',p:'#a76ef2',r:'#df4635'})[a]+'"/>').join('')).join('')+'</svg>'}
let key='ragGuild3',freshState=()=>({done:[],up:[],seen:[],logs:{},last:0}),state=JSON.parse(localStorage.getItem(key)||'null')||freshState(),save=()=>localStorage.setItem(key,JSON.stringify(state)),stage,c,draft,prev,result
const count=()=>state.done.length,gold=()=>100+count()*40-state.up.length*60-hallCost(),level=()=>1+Math.floor(count()/3),next=()=>Math.min(count(),scenes.length-1)
const btn=(t,fn,cl='')=>'<button class="'+cl+'" onclick="'+fn+'">'+t+'</button>'
// Mobile and short landscape screens share the same save and actions as desktop.
const pocketIcons={
 eye:'<path d="M2 12q10-15 20 0Q12 27 2 12Z"/><circle cx="12" cy="12" r="3.5"/>',
 menu:'<path d="M3 5h18M3 12h18M3 19h18"/>',
 bag:'<path d="M3 10V7h2V5h4V2h6v3h4v2h2v12h-2v2H5v-2H3Z" fill="#b66532"/><path d="M4 7v5l8 2 8-2V7Z" fill="#f4b849"/><path d="M9 13l3-4 3 4-3 4Z" fill="#6ff5cb" stroke="#135f49"/>',
 swords:'<path d="M3 3l4 1 12 13-2 2L4 7ZM14 20l6-6m-2 4 3 3M21 3l-4 1L5 17l2 2L20 7ZM10 20l-6-6m2 4-3 3"/>',
 gear:'<circle cx="12" cy="12" r="7"/><circle cx="12" cy="12" r="2"/><path d="M12 2v3m0 14v3M2 12h3m14 0h3M5 5l2 2m10 10 2 2M5 19l2-2M17 7l2-2"/>'
}
function pocketIcon(name){
 return '<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">'+pocketIcons[name]+'</svg>'
}
function mobileLobby(){
 const i=next(),done=count()===21,[ch,,title]=scenes[i]
 const lines=[
  '길드장님, 첫 손님이 왔어요! 핀이 빙굴에 가져갈 장비를 함께 찾아봐요.',
  '어느 지역이 가장 붐볐을까요? 지워진 표 머리글을 복원해 봐요.',
  '준비물 목록이 두 동강 났어요. 기록을 어디서 자르면 좋을까요?',
  '은랑과 은빛 늑대는 같은 야수래요. 의미 지도에서 찾아봐요.',
  '서가에 약초 수첩이 없어요. 새 기록을 보관소에 등록해 주세요.',
  '발자국만으로는 늑대를 잡기 어려워요. 약점이 적힌 기록을 찾아봐요.',
  '입장 조건을 찾았는데도 문이 안 열려요. 제게 내린 지시를 확인해 주세요.',
  '암호가 기록에 없다면 모험가에게 어떻게 답해야 할까요?',
  '감사관이 오류를 찾았대요. 원인을 짚어 보고 그 부분만 고쳐 봐요.',
  '왕실의 최종 심사예요. 근거를 세 조각까지 골라 답해 주세요.'
 ]
 const action=done?'growth()':'start('+i+')'
 const label=done?'업적 보기':count()?'다음 의뢰':'의뢰 시작'
 const chapter=done?'최종 의뢰 완료':(ch===8?'최종장':(ch+1)+'장')+' · '+title
 const direct=[[icon(1),'게시판','board()'],[icon(3),'자유 실험','start(-1)'],[pocketIcon('bag'),'마법 가방','Satchel.open()'],[icon(4),'도감','book()'],[pocketIcon('menu'),'메뉴','pocketMenu()']]
 $('pocketHud').innerHTML='<button class="pGuild" onclick="pocketMenu()" aria-label="길드 현황과 메뉴">'+icon(0)+'<span>RAG GUILD<small>Lv. '+level()+'　'+halls[hallLevel()][0]+'</small></span></button><span class="pMoney">'+icon(6)+gold()+' G</span>'
 $('pocketFoot').innerHTML='<div class="pDialog"><div class="pWho"><b>리아</b><span>'+chapter+'</span></div><p>'+(done?'길드장님 덕분에 대륙 최고의 길드가 됐어요! 함께 쌓은 업적을 볼까요?':lines[ch===8?9:Math.min(i,8)])+'</p>'+btn(pocketIcon('swords')+label,action,'pStart')+'</div><nav class="pDock" aria-label="길드 바로가기">'+direct.map(([a,t,f])=>btn(a+'<span>'+t+'</span>',f)).join('')+'</nav>'
 $('viewScene').innerHTML=pocketIcon('eye')
}
function toggleScene(){
 const quiet=$('hall').classList.toggle('quiet')
 $('viewScene').setAttribute('aria-pressed',String(quiet))
 $('viewScene').setAttribute('aria-label',quiet?'게임 화면으로 돌아가기':'배경 감상')
}
function pocketMenu(){
 const p=guide(next()),h=hallLevel(),rank=ranks[rankAt(count())]
 const actions=[
  [icon(0),'길드 재건','construction()'],[face(p),'동료','roster()'],[icon(1),'원정 일지','journal()'],
  [icon(2),'길드 시설','facilities()'],[icon(5),'길드 업적','growth()'],[pocketIcon('gear'),'설정','settings()']
 ]
 show('길드 메뉴','<div class="pSheet"><div class="pSummary"><b>'+rank+'</b><div><strong>'+halls[h][0]+' · Lv. '+level()+'</strong><small>명성 '+count()*5+'　·　'+gold()+' G　·　본편 '+count()+' / 21</small></div></div><div class="pLinks">'+actions.map(([image,text,fn])=>btn(image+text,fn)).join('')+'</div><h3>특별 의뢰와 실습</h3><div class="pExtra">'+btn(icon(1)+'왕실 특별 의뢰'+(state.royal?.won?' · 완료':''),'royal()')+btn(icon(4)+'LangChain 마법 공방','lcOpen()')+btn(pocketIcon('bag')+'마법 가방 원정','Satchel.open()')+btn(icon(3)+'PDF · CSV 실습','fileLab()')+'</div></div>')
}

function home(){
guildHUD()
mobileLobby()
$('hud').innerHTML='<div class="brand">'+icon(0)+'<div>RAG GUILD<small>모험가 길드</small></div></div><div class="stats"><b>Lv. '+level()+'</b><span>'+icon(5)+' 명성 '+count()*5+'</span><span>'+icon(6)+gold()+' G</span></div>'+'<button aria-label="길드 설정" class="gear" onclick="settings()">⚙</button>'
let s=scenes[next()]
$('talk').innerHTML='<strong>길드 안내원 · 리아</strong><div><b>'+(count()===21?'최종 의뢰 완료':'Chapter '+(s[0]===8?'Final':s[0]+1)+'　'+chapters[s[0]])+'</b><p>'+(count()===21?'우리 길드가 대륙 최고로 인정받았어요!':count()?s[3]:'길드장님, 폐업 직전에 첫 손님이 오셨어요!<br>핀의 첫 원정, 이번엔 꼭 성공시켜 봐요.')+'</p></div>'+btn(count()===21?'업적 보기':count()?'다음 의뢰':'의뢰 시작',count()===21?'growth()':'start('+next()+')','gold')
document.getElementById("quests21")?.remove();document.getElementById("talk").insertAdjacentHTML('beforebegin','<div id="quests21"><button id="spLaunch" onclick="Satchel.open()"><i></i>마법 가방 <small>2.1</small></button><button id="special" onclick="royal()">'+icon(1)+(state.royal?.won?'왕실 특별 의뢰 · 완료':'왕실 특별 의뢰')+'</button></div>')
$('nav').innerHTML=['의뢰 게시판','길드 시설','자유 실험','학습 도감','길드 업적'].map((v,i)=>btn(icon(i+1)+v,['board()','facilities()','start(-1)','book()','growth()'][i])).join('')
}
$('dust').innerHTML=Array.from({length:35},(_,i)=>'<i style="left:'+Math.random()*100+'%;top:'+Math.random()*96+'%;animation-delay:-'+i*.7+'s"></i>').join('')
function show(title,html){
$('bar').innerHTML='<h2 id="panelTitle">'+title+'</h2><button type="button" aria-label="닫기" onclick="closePanel()">×</button>'
$('body').innerHTML=html
if(!$('panel').open)$('panel').showModal()
$('body').scrollTop=0}
function closePanel(){$('panel').close();home()}
function settings(){show('길드 설정 · Ver 2.1.1','<h3>브라우저 자동 저장</h3><p>완료한 의뢰, 설정, 최근 실험과 도감은 이 기기에 저장됩니다. 브라우저 데이터를 삭제하면 기록이 사라집니다.</p><p>외부 AI를 호출하지 않습니다. 글자 단위 분할과 코사인 유사도 계산은 실제로 수행하고, 본편은 사전 기반 벡터를, LangChain 공방은 단어 빈도 벡터를 사용합니다. 답변은 규칙 기반입니다.</p>'+btn('진행도 초기화','resetGame()'))}
function resetGame(){if(confirm('모든 의뢰와 학습 기록을 지울까요?')){if(typeof clearLab==="function")clearLab();state=freshState();save();closePanel()}}
const areas=['나무문 마을','왕립 서고','서리 협곡','은빛 숲','새벽 초원','사냥터','적월 신전','길드 본부','왕도']
function board(){show('의뢰 게시판 · '+count()+' / 21',btn('마법 가방 원정','Satchel.open()','green')+btn('LangChain 마법 공방','lcOpen()','green')+btn('왕실 특별 의뢰 · 탐험 통계 챗봇','royal()','green')+chapters.map((t,i)=>'<section><small>'+(i===8?'FINAL':'CHAPTER '+(i+1))+' · '+areas[i]+'</small><h3>'+t+'</h3>'+scenes.map((s,n)=>s[0]!==i?'':n<=count()?btn((state.done.includes(n)?'✓ ':'')+s[2],'start('+n+')',n===count()?'green':''):'<button disabled>잠김 · '+s[2]+'</button>').join('')+'</section>').join(''))}
const upgrades=['기록 분할 작업대','의미 지도','지식 보관소'],perks=['분할 크기 상한 160 → 240자','검색 후보 전체의 벡터 성분 공개','이전 실험 기록 2 → 8회 보관']
function facilities(){show('길드 시설 · '+gold()+' G',btn('접수처 재건','construction()','green')+upgrades.map((t,i)=>'<section><h3>'+icon(i+2)+t+'</h3>'+perks[i]+'<p>'+(count()<i+2?'의뢰 '+(i+2)+'개 완료 시 개방':state.up.includes(i)?'강화 완료':gold()<60?'60 G 필요':btn('60 G 강화','upgrade('+i+')'))+'</p></section>').join(''))}
function upgrade(i){if(state.up.includes(i)||gold()<60||count()<i+2)return;state.up.push(i);save();home();facilities()}
function growth(){show('길드 업적','<section><h3>마법 가방 · '+Object.keys(state.satchel?.best||{}).length+' / 3</h3>금빛 인장 '+Object.values(state.satchel?.best||{}).filter(x=>x===2).length+' / 3 '+btn('마법 가방 원정','Satchel.open()')+'</section><section><h3>'+ranks[rankAt(count())]+'등급 · '+halls[hallLevel()][0]+'</h3>동료 '+crew.filter((_,i)=>unlocked(i)).length+' / 7명　편지 '+crew.filter((_,i)=>bondList(i).length>=3).length+' / 7통　원정 '+(state.tripCount||0)+'회</section><section><h3>'+((state.chainDone||[]).length===4?'🏆':'◇')+' 체인 수리공 · LangChain</h3>수리 '+(state.chainDone||[]).length+' / 4건 '+btn('공방 열기','lcOpen()')+'</section>'+(state.royal?.won?'<section>🏆 왕실 통계관 · 특별 의뢰 완료</section>':'')+'<section><h3>Lv. '+level()+'　명성 '+count()*5+'　'+gold()+' G</h3>누적 경험치 '+count()*100+' XP <progress max="2100" value="'+count()*100+'"></progress></section>'+[1,5,8,15,21].map((n,i)=>'<section><h3>'+(count()>=n?'🏆 ':'◇ ')+['첫 번째 구원','서고지기','현명한 안내원','길드 감사관','대륙 최고의 모험가 길드'][i]+'</h3>의뢰 '+Math.min(n,count())+' / '+n+'개 완료</section>').join(''))}
home()
const terms=[
['LLM','길드 안내원','다음 토큰을 예측하며 문장을 만드는 언어 모델','답변 생성','유창해도 사실과 다를 수 있어요','검색 자료로 상담 답변 작성'],
['Hallucination','지어낸 정보','사실이나 제공된 근거와 어긋나는 생성 결과','답변 검증 대상','자료가 없는데 단정하면 위험해요','근거가 없으면 답변 보류'],
['RAG','근거 기반 안내','질문에 관련된 자료를 검색해 모델에 주고 답하게 하는 방식','검색과 생성 연결','검색 누락이나 잘못된 해석이 남을 수 있어요','사내 규정 질의응답'],
['Document Parsing','문서 감정소','파일에서 본문과 구조를 추출하는 과정','입력','표의 열이 섞일 수 있어요','PDF의 표를 행별로 추출'],
['Metadata','서지 정보','문서의 작성자, 날짜, 페이지 같은 부가 정보','필터와 출처','날짜가 없으면 구판을 구분하기 어려워요','최신 보고서만 조회'],
['Preprocessing','기록 정리','중복과 잡음을 줄이고 형식을 통일하는 작업','분할 전 정리','과도하게 지우면 단위도 사라져요','반복 머리글 삭제'],
['Chunking','기록 분할 작업대','긴 문서를 검색 단위로 자르는 일','색인 전 처리','경계에서 문맥이 끊겨요','문단별로 보고서 분리'],
['Chunk Size','조각 크기','한 조각에 담을 글자나 토큰의 양','분할 범위','작으면 문맥 손실, 크면 잡음이 늘 수 있어요','통계 표 한 행과 제목을 함께 유지'],
['Overlap','겹침','이전 조각의 끝부분을 다음 조각에 다시 넣는 양','문맥 보존','과하면 중복과 저장 비용이 늘어요','연속 문단의 끝 문장 반복'],
['Embedding','의미 지도','텍스트 등을 수치 벡터로 표현하는 과정 또는 그 결과','검색용 표현','질문과 문서에 호환되지 않는 모델을 쓰면 비교가 어려워요','같은 모델로 문서와 질문 변환'],
['Vector','지도 좌표','여러 숫자를 순서대로 나열한 값','의미 표현','차원이 서로 다르면 직접 비교할 수 없어요','문장 하나를 수백 개의 숫자로 표현'],
['Semantic Similarity','의미 거리','문장 의미가 얼마나 가까운지 나타내는 척도','후보 순위 계산','높은 점수가 사실성을 보장하지 않아요','두 벡터의 코사인 유사도 계산'],
['Vector Database','지식 보관소','벡터와 연결된 기록을 저장하고 검색하는 곳','검색 기반 제공','답변을 직접 생성하지 않아요','청크 본문과 페이지를 벡터에 연결'],
['Indexing','색인 등록','빠르게 찾도록 검색용 구조를 만드는 과정','저장과 갱신','수정 후 갱신하지 않으면 옛 내용이 검색돼요','개정 문서 재색인'],
['Query','검색 질문','검색기에 넣는 질문이나 표현','검색 입력','대상을 생략하면 엉뚱한 자료가 나와요','연도와 지역을 질문에 추가'],
['Retriever','기록 검색소','질문과 가까운 기록을 가져오는 구성 요소','후보 추출','높은 임계값은 정답도 놓칠 수 있어요','벡터 유사도 순으로 정렬'],
['Top-K','선택 개수','상위 결과를 최대 몇 개까지 가져올지 정하는 값','검색량 제어','크면 잡음과 비용, 작으면 누락이 늘 수 있어요','상위 3개와 5개의 근거 포함률 비교'],
['Context','전달 기록','모델이 답할 때 참고하도록 입력에 넣은 정보','근거 전달','불필요한 자료가 핵심 정보를 가릴 수 있어요','검색한 문단 중 최신판만 전달'],
['Prompt','안내 지시','모델에 작업 방식과 조건을 전달하는 입력','생성 지침','지시가 모호하면 추측할 수 있어요','출처와 답변 보류 조건 지정'],
['Generation','답변 작성','입력과 지시를 바탕으로 문장을 만드는 과정','출력','올바른 자료도 잘못 해석할 수 있어요','검색한 통계로 요약 작성'],
['Grounding','근거 대조','답변의 주장을 확인 가능한 정보에 연결하는 일','신뢰성 확보','인용이 있어도 내용이 다를 수 있어요','주장별로 원문과 비교'],
['Citation','원본 표시','근거의 위치를 명시한 인용','출처 확인','페이지가 틀리면 검증이 어려워요','문서명과 페이지 표시'],
['RAG Evaluation','의뢰 검증','검색 결과와 최종 답변의 품질을 나누어 측정하는 일','평가','정답만 보면 검색 실패를 놓쳐요','기대 근거 포함 여부와 답변 정확도 비교'],
['Debugging','오류 추적','단계별 입출력을 조사해 문제 원인을 좁히는 일','시스템 개선','여러 값을 동시에 바꾸면 원인을 알기 어려워요','같은 질문으로 Top-K만 바꿔 재실험']]
const boundaries=[3,6,9,12,14,17,22,24,24]
function book(){show('학습 도감 · '+state.seen.length+' / '+terms.length,btn('마법 가방 도감 · '+(state.satchel?.seen?.length||0)+' / 7','Satchel.gloss()')+btn('LangChain 마법 공방','lcOpen()','green')+terms.map(([t,g,d,r,w,e],i)=>state.seen.includes(i)?'<details><summary>'+g+' · '+t+'</summary><p>'+d+'</p><b>역할</b>　'+r+'<p><b>주의</b>　'+w+'</p><b>실무</b>　'+e+'</details>':'<section>미발견 · Chapter '+(boundaries.findIndex(v=>v>i)+1)+'</section>').join(''))}
function current(){return stage<0?9:scenes[stage][0]}
function start(n,q=0,reset=false){
stage=n;c=(!reset&&state.last===n&&state.work)?structuredClone(state.work):initial(n,q)
if(n>15&&!reset&&state.final&&state.last!==n)c={...structuredClone(state.final),q:c.q,query:c.query,skip:[]}
draft=[...c.ids];prev=null;result=null
if(n>=8&&n<15&&!state.logs[logKey()]){
let r=evaluate(c,n)
result='<section class="fail"><b>감사 기록 · 기존 응답</b><p>'+r.answer+'　출처 '+(r.cite?ref(r.cite.i):'없음')+'</p>전달 '+r.ctx.length+'조각 · 허용량 '+(n===10?'2조각':'제한 없음')+'</section>'
}
let ch=current()
if(ch<9){state.seen=terms.slice(0,Math.max(state.seen.length,boundaries[ch])).map((_,i)=>i)}
remember();draw()}
function remember(){state.last=stage;state.work=c;save()}
function toggle(k,t){return '<label><input type=checkbox '+(c[k]?'checked':'')+' onchange="change(\''+k+'\',this.checked)">'+t+'</label>'}
function slider(k,t,min,max,step=1){return '<label>'+t+' <b id="'+k+'">'+c[k]+'</b><input type=range min="'+min+'" max="'+max+'" step="'+step+'" value="'+c[k]+'" oninput="change(\''+k+'\',+this.value)"></label>'}
function change(k,v){
c[k]=v
if(k==='size'){c.over=Math.min(c.over,v-1);$('over').nextSibling.max=v-1;$('over').innerText=c.over;$('over').nextSibling.value=c.over}
if($(k))$(k).innerText=v
if(k!=='prompt')c.skip=[]
result=null;remember();live()}
function pick(i,on){draft=on?[...draft,i]:draft.filter(x=>x!==i);$('registered').innerText='변경 대기 · '+draft.length+'건'}
function revise(){draft=[...new Set(draft.map(i=>i===6?0:i===11?1:i))];register();draw();$('registered').innerText='구판 교체 완료 · 등록 '+draft.length+'건'}
function register(){change('ids',[...draft]);$('registered').innerText='색인 갱신 완료 · '+draft.length+'건'}
function context(id,on){c.skip=on?c.skip.filter(x=>x!==id):[...c.skip,id];result=null;remember();live()}
function fieldGuide(ch){
 const step=['감정 Parsing','분할 Chunking','지도 Embedding','보관 Vector DB','검색 Retriever','생성 LLM','검증 Evaluation']
 const active=ch===0?5:ch-1
 const name=stage<0?'자유 실험':crew[guide(stage)][0]
 const label=step[active]||'RAG 전체 과정'
 return '<button type="button" class="pGuide" aria-expanded="false" aria-controls="fieldInfo" onclick="this.setAttribute(\'aria-expanded\',String(this.getAttribute(\'aria-expanded\')!==\'true\'))">'+
 (stage<0?icon(3):face(guide(stage)))+'<span>'+name+' · '+label+'</span><small>'+(stage<0?'단계':'동료와 단계')+'</small></button>'+
 '<div id="fieldInfo">'+(stage<0?'':guideCard())+'<div class="pipeline">'+step.map((t,i)=>'<span class="'+(i===active?'focus':'')+'">'+t+'</span>').join('')+'</div></div>'
}
function draw(){
let s=scenes[stage],ch=current(),full=ch>=7,a=ask[c.q]
let group=(n,t,html)=>full||ch===n?'<details '+(ch===n||ch===8&&n===4||ch===9&&n===2?'open':'')+'><summary>'+t+'</summary>'+html+'</details>':''
show(s?'CH. '+(ch===8?'Final':ch+1)+' · '+s[2]:'자유 실험',`
${fieldGuide(ch)}
${s?'<p class="story"><b>리아</b>　'+s[3]+'</p>':'<select aria-label="실험 의뢰" onchange="start(-1,+this.value,true)">'+ask.map((v,i)=>'<option value="'+i+'" '+(i===c.q?'selected':'')+'>'+v[1]+'</option>').join('')+'</select>'}
<h3>${a[0]}　“${a[1]}”</h3>
<div class="cols"><div>
${ch===0?'<section><h3>안내원의 첫 답변 · LLM</h3>“가죽 장갑이면 충분해요!”<p>지어낸 정보 · Hallucination</p>'+toggle('rag','근거 검색 사용 · RAG')+'</section>':''}
${group(1,'문서 감정소 · Document Parsing',toggle('clean','잡음 제거 · Preprocessing')+toggle('title','제목과 본문 구분')+toggle('table','표를 행별로 구조화')+toggle('meta','서지 정보 유지 · Metadata')+'<div id="parsed"></div>')}
${group(2,'기록 분할 작업대 · Chunking',slider('size','조각 크기 · Chunk Size (자)',12,state.up.includes(0)?240:160)+slider('over','겹침 · Overlap (자)',0,c.size-1)+'<div id="pieces"></div>')}
${group(3,'의미 지도 · Embedding',toggle('sem','동의어 연결 · Semantic Similarity')+'<div id="map"></div>')}
${group(4,'지식 보관소 · Vector DB', '<p>원본을 선택하고 색인을 갱신하세요. 벡터와 원문을 저장하고 검색합니다.</p>'+docs.map((d,i)=>'<label><input type=checkbox '+(draft.includes(i)?'checked':'')+' onchange="pick('+i+',this.checked)">'+ref(i)+'</label>').join('')+btn('등록 · 색인 갱신','register()','green')+btn('구판을 개정판으로 교체','revise()')+'<p id="registered">등록 '+c.ids.length+'건</p>')}
${group(5,'기록 검색소 · Retriever','<label>검색 질문 · Query<input type=text value="'+esc(c.query)+'" oninput="change(\'query\',this.value)"></label>'+slider('k','최대 선택 개수 · Top-K',1,12)+slider('min','유사도 임계값',0,1,.01)+toggle('fresh','최신판만 검색 · Metadata'))}
${group(6,'안내원 지시 · Prompt','<textarea aria-label="생성 프롬프트" oninput="change(\'prompt\',this.value)">'+esc(c.prompt)+'</textarea><small>모의 지시어를 직접 쓰거나 눌러 추가하세요. 추측은 근거 지시보다 우선합니다.</small><p>'+['근거만 사용','모르면 보류','출처 표시','추측'].map((t,i)=>btn(t,'addPrompt('+i+')')).join('')+btn('지우기','addPrompt(4)')+'</p>')}
<div id="source"></div>
<details><summary>이번 의뢰의 기술 용어</summary>${terms.slice(ch>0&&ch<9?boundaries[ch-1]:0,boundaries[ch]||24).map(([t,g,d,r,w])=>'<p><b>'+g+' · '+t+'</b><br>'+d+'. '+w+'</p>').join('')}</details>
</div><div><div id="hits"></div><div id="history"></div></div></div>
<div id="out"></div>
${[1,2,3,5,6,9].includes(ch)?'<details><summary>연계 실습 · 마법 가방 원정</summary>고문서부터 가방까지 직접 만들어 보세요. 본편 설정은 따로 저장돼요.'+btn('원정 열기','Satchel.open()','green')+'</details>':''}
<div class="actions">${btn('다시 설정','start(stage,c.q,true)')}${s?btn('힌트','hint()'):''}${btn(s?'원정 출발':'실험 실행','submitRun()','green')}</div>
<small>교육용 모의 실험 · 실제 문자 분할과 코사인 계산을 사용합니다. 의미 벡터는 사전 기반이며 안내원은 규칙으로 답합니다.</small>`)
live()}
function ref(i){return docs[i][0]+' · '+docs[i][1]+' p.'+docs[i][2]+' · '+(old(i)?'구판 1023':'1024')}
function addPrompt(i){let p=i===4?'':(c.prompt+' '+['근거만 사용','모르면 보류','출처 표시','추측'][i]+'.').trim();document.querySelector('textarea').value=p;change('prompt',p)}
function hint(){$('out').innerHTML='<section>리아의 힌트　'+scenes[stage][4]+'</section>';$('out').scrollIntoView({block:'center'})}
function logKey(){return stage+'_'+c.q}
function live(){
let ch=current(),r=evaluate(c,stage),rows=chunks(c),a=ask[c.q],source=docs[c.q]
$('source').innerHTML='<section><b>탐험 기록 · 원본 문서</b><p>'+ref(c.q)+'</p><div class="raw">'+source[3]+'</div></section>'
if($('parsed'))$('parsed').innerHTML='<p>감정 결과</p>'+parse(c.q,c)+(c.meta?'<p>'+ref(c.q)+'</p>':'')
if($('pieces'))$('pieces').innerHTML='<p>분할 결과 · 전체 '+rows.length+'개</p><div class="scroll">'+rows.filter(x=>x.i===c.q||!c.ids.includes(c.q)).map(x=>'<p><b>'+x.id+'</b> '+x.str+'</p>').join('')+'</div>'
if($('map')){
let q=vec(c.query,c.sem),points=[...r.all.slice(0,6)],dots=[{score:1,id:'Q',v:q},...points]
$('map').innerHTML='<p>'+esc(c.query)+'</p><div class="plot">'+dots.map((x,i)=>'<b style="left:'+(6+x.score*85)+'%;top:'+(7+i*13)+'%">'+(i||'Q')+'</b>').join('')+'</div><small>가로는 질문 Q와의 유사도(0~1), 세로는 표시 순서입니다. 실제 임베딩은 대개 고차원이며 여기서는 '+q.length+'개 개념의 수치 벡터를 2차원에 요약합니다.</small>'+points.map((x,i)=>'<p>'+(i+1)+' · '+x.score.toFixed(2)+'　'+x.str+'</p>').join('')}
$('hits').innerHTML='<section><h3>전달 기록 · Context　'+r.ctx.length+'개</h3>'+(c.rag?r.hits.map(x=>'<label class="hit"><input type="checkbox" '+(!c.skip.includes(x.id)?'checked':'')+' onchange="context(\''+x.id+'\',this.checked)"><b>'+x.score.toFixed(3)+'</b>　#'+x.id+' '+(c.meta?ref(x.i):'서지 누락')+'<div>'+x.str+'</div>'+(ch===4||state.up.includes(1)?'<small>Vector ['+x.v.join(', ')+']</small>':'')+'</label>').join('')||'조건을 만족하는 기록이 없어요.':'검색을 끈 상태입니다.')+'</section>'+(state.up.includes(1)?'<details><summary>전체 후보 벡터</summary>'+r.all.map(x=>'<p>'+x.id+' ['+x.v.join(', ')+']</p>').join('')+'</details>':'')
$('history').innerHTML=(state.logs[logKey()]||[]).map((x,i)=>'<details '+(i?'':'open')+'><summary>실험 기록 · '+(i+1)+'회 전</summary>'+esc(x)+'</details>').join('')
if(stage>=0&&$('liveAdvice')){
 let i=guide(stage)
 $('liveAdvice').innerText=bondList(i).length>=2?fieldAdvice(i,r):crew[i][4]
}
$('out').innerHTML=result||''}
function submitRun(){
let r=evaluate(c,stage),n=stage,win=!r.why,first=win&&n>=0&&!state.done.includes(n)
if(first)state.done.push(n);if(win&&n>=15)state.final=structuredClone(c)
let cite=r.cite?ref(r.cite.i):'없음'
let logs=state.logs[logKey()]||[]
logs.unshift('크기 '+c.size+' · 겹침 '+c.over+' · K '+c.k+' · 임계값 '+c.min+' | '+(c.rag?'RAG':'LLM')+' | '+c.query+' | '+c.prompt+' | 검색 '+(c.rag?r.hits:[]).map(x=>x.id+' ('+x.score.toFixed(2)+')').join(', ')+' | 전달 '+r.ctx.map(x=>x.id).join(', ')+' | '+r.answer+' · '+cite)
state.logs[logKey()]=logs.slice(0,state.up.includes(2)?8:2)
result='<section class="'+(win?'success':'fail')+'"><h3>'+ (win?n<0?'검증 통과':n===20?'대륙 최고의 모험가 길드 달성!':'의뢰 성공':'의뢰 재검토')+'</h3><b>리아 · LLM　'+r.answer+'</b><p>출처 · Citation　'+cite+'</p>의뢰 검증 · RAG Evaluation　'+(r.why||'근거와 응답이 일치해요.')+'<p>검색 근거 '+(r.hits.some(x=>useful(x,c.q))&&c.rag?'포함':'누락')+'　전달 '+r.ctx.length+'조각 · '+r.ctx.reduce((s,x)=>s+x.str.length,0)+'자</p>'+(logs[1]?'<details open><summary>직전 실험과 비교</summary>'+esc(logs[1])+'</details>':'')+(first?'<b>+100 XP　+40 G　명성 +5</b> ':'')+(win&&n>=0?btn(n===20?'길드로 복귀':'다음 의뢰',n===20?'closePanel()':'start('+(n+1)+')','green'):'')+'</section>'
if(n>=0){
 let trip=recordTrip(n,r,first)
 remember();home();show('원정 보고 · '+scenes[n][2],tripView(trip))
}else{remember();home();live();$('out').scrollIntoView({block:'center'})}}
