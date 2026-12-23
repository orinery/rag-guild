// A linked, browser-only expedition. No user files or remote model calls.
const Satchel=(()=>{
const jobs=[
 ['은랑의 습격','은랑이 취약한 마법은 무엇인가요?','은랑 취약','구판과 최신 도감의 약점이 달라요. 최신 조사에서 마법 하나를 찾아 주세요.','설원 경비대가 번개 지팡이를 챙겼어요. 마을의 봉화가 다시 켜집니다.',1],
 ['두 항구의 승부','1024년 두 항구 중 원정 성공률이 더 높은 곳은? 차이는 몇 %p인가요?','1024년 항구 원정 성공률','동항과 서항의 수치를 모두 담아야 해요. 표 머리글을 각 행에 붙여 보세요.','두 항구의 격차를 확인한 상단이 서항에 구조선을 보냈어요.',3],
 ['침묵의 종탑','안개 탑의 새 암호를 알려 주세요.','안개 탑 새 암호','폐기된 암호가 떠돌고 있어요. 새 암호의 기록 여부부터 확인해 주세요.','위조 암호로 문을 열 뻔했어요. 경비대가 봉인을 지켜 냈습니다.',5]
]
// Page, publication year, title, paragraphs. A table row retains its identity until parsing.
const pages=[
 [4,1023,'초판 야수 도감',['은빛 늑대 약점은 화염 마법이다.','북쪽 경비대의 초판 기록이다.']],
 [8,1024,'개정 야수 도감',['겨울에는 무리 지어 이동한다.','은빛 늑대 약점은 번개 마법이다.','발자국은 강가에서 끊긴다.']],
 [9,1024,'설원 정찰록',['은랑 발자국이 서항으로 이어진다.','얼음 마법으로 눈길을 열었다.']],
 [12,1024,'항구 원정 연보',['1024년 항구 | 원정 성공률','동항 | 86%','서항 | 71%'],true],
 [13,1024,'상단 회계록',['1024년 항구 | 화물 도착률','동항 | 65%','서항 | 94%'],true],
 [16,1023,'경비 일지',['안개 탑 새 암호는 푸른 새벽이다.','지난 경비대가 남긴 종이다.']],
 [19,1024,'왕실 봉인록',['봉인식은 초승달에 열린다.','안개 탑 새 암호는 기록하지 않았다.','구판의 암호는 모두 폐기했다.']],
 [20,1024,'성벽 순찰록',['안개 탑 북문은 자정에 닫힌다.','암호 관리자는 남문에서 대기한다.']]
]
const steps=['고문서 복원','분할 작업대','별자리 지도','탐색가 파견','마법 가방']
const tech=['Parsing','Chunking','Embedding','Retriever','Context']
const splitNames=['직접 자르기','글자 수','문단별','제목별','표 행별']
const methods=['키워드 · BM25','의미 · Vector','혼합 · Hybrid']
const tips=[
 '표 머리글은 회복하고 반복 머리말은 덜어 내세요. 연도는 최신판 필터에, 쪽수는 인용에 쓰입니다.',
 '이름과 결론이 같은 조각에 있나요? 표는 행별로 자르거나 한 장에 함께 담을 수 있어요.',
 '은랑과 은빛 늑대처럼 표현이 달라질 때 두 검색 점수를 비교하세요. 별을 누르면 원문이 보여요.',
 '최신판을 고른 뒤 필요한 기록이 빠지면 K를 늘리거나 문턱을 낮추세요. 재정렬은 후보 안에서만 작동해요.',
 '카드를 눌러 근거만 담으세요. 여러 판본이 충돌하면 리아가 검색 순위가 앞선 기록을 먼저 읽어요.'
]
const glossary=[
 ['BM25','단어 탐색','질문에 나온 단어의 희소성과 문서 내 빈도, 문서 길이를 반영해 순위를 매겨요.','검색','동의어를 놓칠 수 있어요.','품번이나 고유명사 찾기'],
 ['Hybrid Search','혼합 탐색','단어 일치와 벡터 유사도를 함께 써요.','검색','점수 척도가 다르면 한쪽이 압도해요.','정규화한 키워드 점수와 의미 점수 결합'],
 ['Metadata Filter','서지 필터','문서 속성으로 후보 범위를 제한해요.','검색 대상 선정','연도가 없으면 최신판 필터에서 빠져요.','보고서 발행 연도 지정'],
 ['Threshold','탐색 문턱','기준 점수에 못 미친 후보를 제외해요.','검색량 조절','높이면 정답 근거도 사라질 수 있어요.','검증 질문으로 검색 방식별 기준 선정'],
 ['Reranking','후보 재정렬','검색된 후보를 다른 기준으로 다시 정렬해요.','검색 후 처리','후보에 없는 문서는 되살리지 못해요.','상위 20건을 별도 모델로 평가해 3건 전달'],
 ['Token','마력 한 칸','모델이 읽는 문자열의 단위예요. 한 단어나 글자가 여러 토큰일 수 있어요.','입출력 길이 계산','토크나이저마다 개수가 달라요.','사용할 모델의 토크나이저로 길이 측정'],
 ['Context Window','마법 가방 용량','한 번에 처리할 수 있는 토큰 범위예요. 질문, 지시와 답변 자리도 고려해요.','생성 예산','근거가 많으면 한도를 넘거나 잘릴 수 있어요.','출력 예산을 남기고 문서 길이 제한']
]
const defaults=j=>({step:0,page:[1,3,6][j],clean:false,meta:false,table:false,mode:0,size:24,over:0,cuts:{},query:jobs[j][2],method:0,filter:0,k:3,min:10,rerank:false,packed:[],logs:[],focus:null})
const data=()=>state.satchel??={jobs:{},best:{},seen:[]}
let job,work
const lines=(s,i)=>{
 const [,,title,body,table]=pages[i]
 let rows=table?(s.table?body.slice(1).map(row=>body[0]+' | '+row):body.slice(1).map(row=>row.replace(' | ',' '))):body.slice()
 if(!s.clean)rows.unshift('길드 사본 · 원정 기록 · 무단 전재 금지')
 return [title,...rows]
}
function split(s,i){
 const a=lines(s,i),t=a.join('\n')
 if(s.mode===0){
  let points=[0,...s.cuts[i]||[],t.length]
  return points.slice(1).map((end,n)=>t.slice(points[n],end).trim()).filter(Boolean)
 }
 if(s.mode===1){
  let out=[]
  for(let p=0;p<t.length;p+=Math.max(1,s.size-s.over)){
   out.push(t.slice(p,p+s.size))
   if(p+s.size>=t.length)break
  }
  return out.filter(x=>x.trim())
 }
 if(s.mode===2)return a
 if(s.mode===4&&pages[i][4])return a.slice(1).map(x=>a[0]+' · '+x)
 return [t]
}
// Lightweight word tokenizer and local concept vectors, including compound names.
const words=t=>(t.toLowerCase().match(/[가-힣a-z0-9]+/g)||[]).map(x=>x.replace(/(이다|에서|으로|은|는|을|를|이|가|에|의)$/,'')||x)
const semantic=t=>[...vec(t),...['항구','성공률','도착률','원정','동항','서항','1024','새','기록하지','봉인','경비','사본','폐기'].map(w=>Number(t.includes(w)))]
function compute(s){
 const all=pages.flatMap(([page,year,title],i)=>split(s,i).map((text,n)=>({
  i,id:i+'-'+n,title,text,page:s.meta?page:null,year:s.meta?year:null,tokens:words(text)
 })))
 return rankRows(all,s)
}
function rankRows(all,s){
 const query=[...new Set(words(s.query))],v=semantic(s.query)
 const avg=all.reduce((sum,r)=>sum+r.tokens.length,0)/all.length||1
 const idf=query.map(w=>{
  const df=all.filter(r=>r.tokens.includes(w)).length
  return Math.log(1+(all.length-df+.5)/(df+.5))
 })
 for(const r of all){
  r.bm=query.reduce((sum,w,k)=>{
   const tf=r.tokens.filter(x=>x===w).length
   return sum+idf[k]*2.2*tf/(tf+1.2*(.25+.75*r.tokens.length/avg))
  },0)
  r.sim=cos(v,Array.isArray(r.vector)?r.vector:semantic(r.text))
 }
 const max=Math.max(...all.map(r=>r.bm))||1
 for(const r of all){
  r.lex=r.bm/max
  r.score=[r.lex,r.sim,(r.lex+r.sim)/2][s.method]
 }
 const ranked=all.filter(r=>(!s.filter||r.year===s.filter)&&r.score>=s.min/100).sort((a,b)=>b.score-a.score)
 const hits=ranked.slice(0,s.k)
 hits.forEach((r,i)=>{r.rank=i+1;r.relevance=.45*r.score+.35*r.sim+.2*Number(r.year===1024)})
 if(s.rerank)hits.sort((a,b)=>b.relevance-a.relevance)
 const ctx=hits.filter(r=>s.packed.includes(r.id))
 return {all,ranked,hits,ctx}
}
// A fixed classroom tokenizer counts Hangul syllables, runs of letters/numbers and punctuation.
const cost=t=>(t.match(/[가-힣]|[0-9]+|[a-zA-Z]+|[^\s]/g)||[]).length
const cite=r=>r.title+(r.page?' p.'+r.page+' · '+r.year:' · 서지 없음')
const numbered=r=>r.title+' #'+(Number(r.id.split('-')[1])+1)
const weight=r=>cost(cite(r)+'\n'+r.text)
const capacity=160,output=40,prompt='근거만 사용하고 없으면 보류. 출처 표시.'
function meter(j,ctx){
 const fixed=cost(prompt+jobs[j][1])+output
 const used=fixed+ctx.reduce((n,r)=>n+weight(r),0)
 return {fixed,used,left:capacity-used}
}
function readFacts(j,rows){
 const facts=[]
 for(const r of rows){
  const pattern=[/은빛 늑대 약점은 (\S+ 마법)이다/g,/1024년 항구 \| 원정 성공률 \| (동항|서항) \| (\d+)%/g,/안개 탑 새 암호는 (기록하지 않았다|\S+ \S+이다)/g][j]
  for(const m of r.text.matchAll(pattern)){
   const key=j===1?m[1]:'value'
   if(!facts.some(f=>f.key===key))facts.push({key,value:j===1?Number(m[2]):m[1],r})
  }
 }
 return facts
}
function judge(j,s){
 const {all,hits,ctx}=compute(s),budget=meter(j,ctx)
 const facts=readFacts(j,ctx),needed=j===1?2:1
 const has=rows=>readFacts(j,rows.filter(r=>pages[r.i][1]===1024)).length===needed
 const sources=[...new Set(facts.map(f=>f.r))]
 let answer='답변 보류 · 전달된 근거가 부족해요.'
 if(facts.length===needed){
  if(j===1){
   const [a,b]=facts.sort((x,y)=>y.value-x.value)
   answer=a.key+' '+a.value+'% − '+b.key+' '+b.value+'% = '+(a.value-b.value)+'%p'
  }else answer=j===2&&facts[0].value==='기록하지 않았다'?'답변 보류 · 새 암호는 기록되지 않았습니다.':facts[0].value
 }
 let fail=null
 if(budget.left<0){answer='전달 중단 · 용량 초과';fail=[4,'마력이 '+(-budget.left)+'칸 부족해요. 불필요한 카드를 빼거나 더 짧게 분할하세요.']}
 else if(j===1&&!s.table)fail=[0,'두 표의 수치가 뒤섞였어요. 머리글을 행마다 복원하세요.']
 else if(!s.meta&&s.filter)fail=[0,'연도가 없어 필터를 통과한 기록이 없어요. 서지 정보를 복원하세요.']
 else if(!has(all))fail=[1,'대상과 결론이 잘렸어요. 경계를 옮기거나 겹침을 늘려 한 조각에 담아 보세요.']
 else if(!has(hits))fail=[3,'최신 근거가 검색에서 누락됐어요. 필터와 문턱을 확인하고 검색 방식이나 Top-K를 바꿔 보세요.']
 else if(!has(ctx))fail=[4,'검색에는 성공했지만 가방에 필요한 최신 근거가 빠졌어요.'+(j===1?' 두 항구가 모두 필요해요.':'')]
 else if(!s.meta)fail=[0,'출처를 검증할 수 없어요. 원본 쪽수와 발행 연도를 복원하세요.']
 else if(sources.some(r=>r.year!==1024))fail=[4,'구판을 먼저 읽었어요. 오래된 카드를 빼거나 최신판으로 검색하세요.']
 const perfect=!fail&&ctx.length===sources.length
 return {answer,fail,perfect,budget,sources,hits,ctx}
}
// Views
const action=(t,fn,style='')=>btn(t,'Satchel.'+fn,style)
const flag=(n,t)=>action((work[n]?'✓ ':'')+t,"set('"+n+"',"+!work[n]+")",work[n]?'green':'')
const choice=(k,labels,values=labels.map((_,i)=>i))=>labels.map((name,i)=>action(name,"set('"+k+"',"+values[i]+")",work[k]===values[i]?'green':'')).join('')
const num=x=>x.toFixed(2)
const costLabel=r=>'<b class="spPrice">'+weight(r)+'칸</b>'
const title=r=>'<small>'+esc(cite(r))+'　#'+(Number(r.id.split('-')[1])+1)+'</small>'
const list=(t,body)=>'<div class="spPaper"><h3>'+t+'</h3>'+body+'</div>'
const question=()=>'<div class="spQuest">'+face([1,2,3,5,0][work.step])+'<div><small>'+jobs[job][0]+'　·　'+tech[work.step]+'</small><b>'+jobs[job][1]+'</b></div>'+action('의뢰 목록','open()')+'</div>'
const note=t=>'<p class="spNote">'+t+'</p>'
const card=(r,more='')=>'<div class="spSlip">'+title(r)+'<div>'+esc(r.text)+'</div>'+more+'</div>'
const chips=()=>steps.map((t,i)=>'<button '+(work.step===i?'aria-current="step"':'')+' onclick="Satchel.go('+i+')">'+t+'<small>'+tech[i]+'</small></button>').join('')
function open(){
 const d=data()
 const links=jobs.map(([n,q,,hint,,pic],i)=>{
  let w=d.jobs[i],best=d.best[i]
  return '<button class="spCase" onclick="Satchel.start('+i+')"><span class="spPic" '+landscape(pic)+'></span><span><small>'+(best===2?'금빛 인장 획득':best?'은빛 인장 획득':w?'이어하기 · '+steps[w.step]:'의뢰 0'+(i+1))+'</small><b>'+n+'</b><span>'+q+'</span></span></button>'
 }).join('')
 show('마법 가방 원정 · Ver 2.1','<div class="sat"><div class="spHero"><div><small>길드 실습 의뢰　·　'+Object.keys(d.best).length+' / 3 완료</small><h2>마법 가방 원정</h2>“여덟 장의 기록을 복원해 줘요.<br>가방에 담아 준 근거만 읽을게요.”</div></div><div class="spCases">'+links+'</div><div class="spFoot"><span>필요한 근거만 담아 금빛 인장 세 개를 모으세요.</span>'+action('실습 도감','gloss()')+'</div></div>')
}
function gloss(){
 show('마법 가방 · 실습 도감',glossary.map(([t,n,desc,role,warn,eg],i)=>'<details><summary>'+(data().seen.includes(i)?'✓ ':'')+n+' · '+t+'</summary>'+desc+'<p><b>역할</b>　'+role+'</p><p><b>주의</b>　'+warn+'</p><b>실무</b>　'+eg+'</details>').join('')+action('원정 목록','open()','green'))
}
function start(i){
 job=i
 work=data().jobs[job]??=defaults(job)
 go(work.step)
}
function go(step){
 work.step=step
 const d=data()
 d.seen=[...new Set([...d.seen,...[[],[],[0],[0,1,2,3,4],[5,6]][step]])]
 save()
 show('마법 가방 · '+steps[step],'<div class="sat">'+question()+'<div class="spSteps">'+chips()+'</div><div id="spDesk"></div><div class="spFoot spSticky">'+(step?action('이전','go('+(step-1)+')'):action('실습 초기화','reset()'))+action('힌트','hint()')+(step===4?action('리아에게 전달','deliver()','green'):action(steps[step+1]+' 열기','go('+(step+1)+')','green'))+'</div><div id="spTip" role="status"></div></div>')
 refresh()
}
function hint(){
 const e=$('spTip')
 e.innerHTML=e.innerHTML?'':note(jobs[job][3]+' '+tips[work.step])
 if(e.innerHTML)e.scrollIntoView({block:'nearest'})
}
function reset(){
 if(confirm('이 의뢰의 설정만 처음으로 되돌릴까요? 획득한 인장과 실험 기록은 유지됩니다.')){
  data().jobs[job]={...defaults(job),logs:work.logs}
  start(job)
 }
}
function set(k,v){
 if(work[k]===v)return
 work[k]=v
 if(k==='size')work.over=Math.min(work.over,v-1)
 if(k==='table'||k==='clean')work.cuts={}
 if(['clean','table','mode','size','over','meta','cuts'].includes(k)){
  work.focus=null
  work.packed=[]
 }
 const hits=compute(work).hits
 work.packed=work.packed.filter(id=>hits.some(r=>r.id===id))
 save();refresh()
}
function cut(pos){
 const i=work.page,points=work.cuts[i]||[]
 const next=points.includes(pos)?points.filter(x=>x!==pos):[...points,pos].sort((a,b)=>a-b)
 set('cuts',{...work.cuts,[i]:next})
}
function pack(id){
 const ids=work.packed
 set('packed',ids.includes(id)?ids.filter(x=>x!==id):[...ids,id])
}
function pager(){
 return '<select aria-label="펼칠 원본" onchange="Satchel.set(\'page\',+this.value)">'+pages.map(([p,y,t],i)=>'<option value="'+i+'" '+(work.page===i?'selected':'')+'>p.'+p+' · '+t+'</option>').join('')+'</select>'
}
function parsing(){
 const s=work,[p,y,t,body,table]=pages[s.page]
 return '<div class="spCols">'+list('봉인된 원본 · 8쪽',pager()+'<div class="spRaw"><small>길드 사본 · 원정 기록 · 무단 전재 금지</small><h3>'+t+'</h3>'+body.join('<br>')+'<p>'+y+'년　❖　p.'+p+'</p></div><p>복원 도구를 누르면 8쪽에 함께 적용돼요.</p><div class="spChoices">'+flag('clean','반복 머리말 지우기')+flag('meta','연도와 쪽수 복원')+flag('table','표 머리글 연결')+'</div>')+
 list('복원본 · Document',note(s.meta?y+'년　·　p.'+p+'　·　출처 보존':'연도와 쪽수가 없어 출처를 붙일 수 없어요.')+lines(s,s.page).map(x=>'<p class="spRow">'+x+'</p>').join('')+'<small>'+(table?'표 머리글을 연결하면 행이 떨어져도 열 이름이 남아요.':'표는 연보 12쪽과 회계록 13쪽에서 확인하세요.')+' 본문을 바꾸면 수동 경계와 가방이 비워져요.</small>')+'</div>'
}
function range(k,t,min,max,step=1){
 return '<label>'+t+'　<b id="sp_'+k+'">'+work[k]+'</b><input type="range" min="'+min+'" max="'+max+'" step="'+step+'" value="'+work[k]+'" id="spRange_'+k+'" oninput="Satchel.slide(this,\''+k+'\')"></label>'
}
// Patch only the live result column, keeping the thumb under the pointer.
function slide(el,k){
 const v=+el.value
 work[k]=v
 $('sp_'+k).textContent=v
 if(k==='size'){
  work.over=Math.min(v-1,work.over)
  $('spRange_over').max=v-1
  $('sp_over').textContent=work.over
 }
 const r=compute(work)
 if(work.step===1){work.packed=[];work.focus=null}
 else work.packed=work.packed.filter(id=>r.hits.some(x=>x.id===id))
 save()
 const preview=document.createElement('div')
 preview.innerHTML=work.step===1?cutting(r):dispatch(r)
 const right='.spCols > .spPaper:last-child'
 $('spDesk').querySelector(right).replaceWith(preview.querySelector(right))
}
function cutting(r){
 const s=work,i=s.page,t=lines(s,i).join('\n')
 const rows=r.all.filter(row=>row.i===i)
 const paper=[...t.matchAll(/\S+\s*/g)].map(m=>{
  let pos=m.index+m[0].length,marked=s.cuts[i]?.includes(pos)
  return m[0].trim()+(pos<t.length?'<button class="spCut" aria-label="'+pos+'자 뒤 경계" aria-pressed="'+!!marked+'" onclick="Satchel.cut('+pos+')">'+(marked?'✂':'┆')+'</button>':'')+(m[0].includes('\n')?'<br>':'')
 }).join('')
 return '<div class="spChoices">'+choice('mode',splitNames)+'</div><div class="spCols">'+list('루카의 가위',pager()+(s.mode===0?'<p>단어 사이를 눌러 자르세요. 다시 누르면 이어져요.</p><div class="spRaw">'+paper+'</div>':s.mode===1?range('size','글자 수 · Chunk Size',8,88)+range('over','겹침 · Overlap',0,s.size-1)+'<div class="spText">'+t+'</div>':note(['','','줄바꿈마다 자릅니다. 제목도 한 조각이 됩니다.','한 쪽에 제목이 하나씩 있어 쪽마다 한 조각으로 묶습니다.','표는 각 행에 제목을 붙입니다. 일반 문서는 제목 단위로 유지합니다.'][s.mode])+'<div class="spText">'+t+'</div>'))+list('이 쪽 '+rows.length+'조각 · 전체 '+r.all.length+'조각','<div class="spScroll">'+rows.map(x=>card(x,'<small>'+x.text.length+'자</small>')).join('')+'</div><small>분할 방식을 바꾸면 전달할 카드를 다시 골라야 해요.</small>')+'</div>'
}
function query(){
 return '<form class="spSearch" onsubmit="Satchel.set(\'query\',this.elements.q.value.trim());return false"><input type="text" aria-label="검색어 Query" maxlength="90" required name="q" value="'+esc(work.query)+'"><button>검색</button></form>'
}
function stars(r){
 const s=work,rows=[...r.all].sort((a,b)=>b.score-a.score)
 const focus=rows.find(x=>x.id===s.focus)||rows[0]
 const groups=[]
 for(const row of rows){
  let g=groups.find(a=>Math.abs(a[0].lex-row.lex)<.105&&Math.abs(a[0].sim-row.sim)<.13)
  if(g)g.push(row);else groups.push([row])
 }
 let sky=groups.map((a,i)=>{
  let active=a.includes(focus),x=a[(a.indexOf(focus)+1)%a.length]
  return '<button class="spStar '+(active?'lit':'')+'" aria-label="별자리 '+(i+1)+' · '+a.length+'조각" style="left:'+(8+83*a[0].lex)+'%;bottom:'+(14+76*a[0].sim)+'%" onclick="Satchel.set(\'focus\',\''+x.id+'\')">'+(a.length>1?a.length:'◆')+'</button>'
 }).join('')
 return '<div class="spCols">'+list('엘린의 별자리 · Embedding',query()+'<div class="spSky"><small>의미 유사도</small>'+sky+'<small>단어 일치도</small></div><small>위로 갈수록 의미가, 오른쪽일수록 단어가 잘 맞아요. 숫자는 가까운 별의 개수예요. 여러 번 눌러 한 장씩 보세요.</small>'+card(focus,'<b>단어 '+num(focus.lex)+'　의미 '+num(focus.sim)+'</b>'))+list('검색 주문 선택','<div class="spChoices">'+choice('method',methods)+'</div><p>선택한 방식으로 다음 단계의 순위가 정해져요.</p><div class="spScroll">'+rows.slice(0,5).map((x,i)=>'<button class="spResult '+(x===focus?'picked':'')+'" onclick="Satchel.set(\'focus\',\''+x.id+'\')">'+(i+1)+'. '+x.title+'　'+num(x.score)+'<small>'+x.text+'</small></button>').join('')+'</div>'+note('벡터는 동의어 사전으로 만든 교육용 좌표예요. 이 지도는 두 점수를 보여 줘요. 실제 임베딩은 보통 고차원 벡터입니다.'))+'</div>'
}
function dispatch(r){
 return '<div class="spCols">'+list('레온의 검색 주문',query()+'<div class="spChoices">'+choice('method',methods)+'</div><p>서지 필터 · Metadata Filter</p><div class="spChoices">'+choice('filter',['전부','1024년 최신판','1023년 구판'],[0,1024,1023])+'</div>'+range('k','최대 후보 · Top-K',1,10)+range('min','문턱 · Threshold (%)',0,100,5)+flag('rerank','재정렬 · Reranking')+'<details><summary>점수 계산법</summary>BM25는 이번 색인의 최고점으로 나누고, 의미는 코사인 유사도를 사용해요. 혼합은 둘의 평균입니다. 필터와 문턱을 적용한 뒤 K개를 골라요. 재정렬을 켜면 기존 점수 45%, 의미 35%, 최신판 20%로 후보 순서만 바꿔요. 점수는 정답 확률과 달라요.</details>')+
 list('발견 '+r.ranked.length+'건 · 파견 결과 '+r.hits.length+'건',(!work.meta&&work.filter?note('연도가 없어요. 고문서 복원에서 서지를 살려 주세요.'):'')+'<div class="spScroll">'+(r.hits.map((x,i)=>card(x,'<b>'+(i+1)+'위　'+num(work.rerank?x.relevance:x.score)+'</b>'+(work.rerank?'　기존 '+x.rank+'위':'')+'<small>　BM25 '+num(x.bm)+' · 의미 '+num(x.sim)+'</small>')).join('')||note('탐색가가 빈손으로 왔어요. 검색어나 문턱을 바꿔 보세요.'))+'</div><small>가방에는 여기서 직접 선택한 기록만 들어갑니다. 후보에서 빠지면 가방에서도 빠져요.</small>')+'</div>'
}
function bag(r){
 const m=meter(job,r.ctx)
 return '<div class="spCols"><div><div class="spHero spGauge"><div><small>남은 마력 · Context Window</small><h2>'+(m.left>=0?m.left+'칸':-m.left+'칸 초과')+'</h2><div class="spTrack"><i style="width:'+100*m.fixed/capacity+'%"></i><b style="width:'+100*(m.used-m.fixed)/capacity+'%;background:'+(m.left<0?'#ff775f':'#45e7ce')+'"></b></div>'+m.used+' / '+capacity+'　·　모의 토큰</div></div>'+
 list('전달할 기록 · Context '+r.ctx.length+'장','<small>질문과 지시 '+(m.fixed-output)+'칸　·　답변 예약 '+output+'칸　·　기록 '+(m.used-m.fixed)+'칸</small><p>리아에게 내린 지시　“'+prompt+'”</p>'+(r.ctx.map(x=>action(numbered(x)+'　×', "pack('"+x.id+"')",'green')).join('')||note('빈 가방이에요. 검색 카드에서 근거를 담아 보세요.'))+'<details><summary>마력과 토큰 · Token</summary>이곳에서는 한글 한 음절, 연속된 숫자나 영문, 기호 하나를 각각 한 칸으로 셉니다. 공백은 제외하고 출처도 포함해요. 실제 한도와 토큰 수는 모델과 토크나이저에 따라 달라요.</details>')+'</div>'+
 list('검색 카드 · '+r.hits.length+'장','<div class="spMobile" aria-live="polite">마력 '+m.used+' / '+capacity+'　·　'+(m.left<0?-m.left+'칸 초과':m.left+'칸 남음')+'</div><div class="spScroll">'+(r.hits.map((x,i)=>'<button class="spResult" aria-pressed="'+r.ctx.includes(x)+'" onclick="Satchel.pack(\''+x.id+'\')">'+costLabel(x)+(r.ctx.includes(x)?'✓ 담김':'＋ 담기')+'　'+(i+1)+'위 '+title(x)+'<div>'+x.text+'</div></button>').join('')||note('검색 결과가 없어요. 탐색가를 다시 보내 주세요.'))+'</div><small>선택한 기록은 검색 순위대로 읽어요. 카드를 다시 누르면 뺄 수 있어요.</small>')+'</div>'
}
function refresh(){
 const target=$('spDesk'),scroll=target.querySelector?.('.spScroll')?.scrollTop||0
 const old=$('body').scrollTop
 const focused=document.activeElement
 const selector=focused?.getAttribute?.('onclick')
 const label=focused?.getAttribute?.('aria-label')
 const id=focused?.id
 target.innerHTML=[parsing,cutting,stars,dispatch,bag][work.step](compute(work))
 if(target.querySelector){
  let box=target.querySelector('.spScroll')
  if(box)box.scrollTop=scroll
  const same=[...target.querySelectorAll('button,input,select')].find(el=>selector?el.getAttribute('onclick')===selector:label?el.getAttribute('aria-label')===label:id&&el.id===id)
  same?.focus({preventScroll:true})
 }
 $('body').scrollTop=old
}
function deliver(){
 const s=work,r=judge(job,s)
 let win=!r.fail,d=data(),prev=s.logs[0],mark=win?(r.perfect?2:1):0
 if(win)d.best[job]=Math.max(d.best[job]||0,mark)
 const summary=(s.clean?'정리':'원본')+' · '+(s.meta?'서지 있음':'서지 없음')+' · '+(s.table?'표 연결':'표 미연결')+' · '+splitNames[s.mode]+(s.mode===1?' '+s.size+'/'+s.over:'')+' · '+s.query+' · '+methods[s.method]+' · '+(s.filter||'전체')+' · K '+s.k+' · 문턱 '+s.min+'%'+(s.rerank?' · 재정렬':'')
 const log={summary,answer:r.answer,reason:r.fail?.[1]||'검증 통과',cards:r.ctx.map(numbered).join(', ')||'없음',size:r.budget.used,hits:r.hits.length}
 s.logs=[log,...s.logs].slice(0,5)
 save();home()
 const record=x=>'<p>'+esc(x.summary)+'</p>검색 '+x.hits+'장　·　사용 '+x.size+'칸<p>가방　'+esc(x.cards)+'</p>'
 const actor=win?(r.perfect?'금빛 인장':'은빛 인장'):'재정비 · '+steps[r.fail[0]]
 show('원정 심사 · '+jobs[job][0],'<div class="sat"><div class="spHero spReport" '+landscape(jobs[job][5])+'><div><small>'+jobs[job][0]+'</small><h2>'+actor+'</h2>'+(win?jobs[job][4]:'리아가 수정할 단서를 찾았어요.')+'</div></div><div class="spCols">'+
 list('리아의 답변 · 모의 생성','<b>'+r.answer+'</b><p>출처　'+(r.budget.left>=0&&r.sources.length?r.sources.map(x=>numbered(x)+(x.page?' · p.'+x.page+' ('+x.year+'년)':' · 서지 없음')).join(', '):'없음')+'</p>'+note(win?(r.perfect?'선택한 모든 카드가 답변의 근거예요.':'의뢰 성공! 사용하지 않은 카드를 빼면 금빛 인장을 받아요.'):r.fail[1])+'<small>규칙 기반으로 가방 안의 문구를 읽고 숫자를 계산합니다. 실제 LLM은 호출하지 않아요.</small>')+
 list('이번 시도 · RAG Evaluation',record(log)+(prev?'<details open><summary>직전 시도와 비교</summary>'+record(prev)+prev.answer+'<p>'+prev.reason+'</p></details>':'')+'<details><summary>LangChain으로 옮기면?</summary>복원한 본문은 Document의 page_content에, 연도와 쪽수는 metadata에 담아요. 분할한 문서를 색인하고 retriever.invoke로 후보를 받아요. 그중 선택한 근거와 질문을 프롬프트에 넣는 단계가 마법 가방입니다. 실제 실행은 마법 공방에서 해 볼 수 있어요.</details>')+'</div><div class="spFoot">'+action('원정 목록','open()')+action('가방 다시 열기','go(4)')+(win?(job<2?action('다음 의뢰','start('+(job+1)+')','green'):btn('LangChain 마법 공방','lcOpen()','green')):r.fail[0]===4?action('탐색가 파견','go(3)','green'):action(steps[r.fail[0]]+' 수정','go('+r.fail[0]+')','green'))+'</div></div>')
}
// Read-only adapter for the 3.0 expedition. Reuses the exact splitting,
 // BM25, dictionary-vector, cosine and metadata-filter pipeline above.
 function prototypeSearch(config) {
  const s={...defaults(0),clean:true,table:true,meta:true,mode:2,...config,packed:[]};
  const r=compute(s);
  return {ranked:r.ranked.length,hits:r.hits.map(x=>({
   id:x.id,title:x.title,text:x.text,page:x.page,year:x.year,
   score:x.score,rank:x.rank,relevance:x.relevance,bm:x.bm,lex:x.lex,sim:x.sim,weight:weight(x)
  }))};
 }
 // 3.1 archive adapter: accept immutable chunk snapshots prepared by players.
 const prototypePages=()=>pages.map(([page,year,title,body,table],i)=>({i,page,year,title,body:[...body],table:!!table}));
 const publicRow=x=>({i:x.i,id:x.id,title:x.title,text:x.text,page:x.page,year:x.year,
   score:x.score,rank:x.rank,relevance:x.relevance,bm:x.bm,lex:x.lex,sim:x.sim,weight:weight(x)});
 const prototypeArchiveIndex=rows=>rows.map(r=>({...r,tokens:words(r.text),vector:semantic(r.text)}));
 function prototypeArchiveSearch(rows,config){
  const s={...defaults(0),...config,packed:[]};
  const all=rows.map(r=>({...r,tokens:Array.isArray(r.tokens)?r.tokens:words(r.text)}));
  const result=rankRows(all,s);
  return {ranked:result.ranked.length,hits:result.hits.map(publicRow),points:result.all.map(publicRow)};
 }
 const prototypeWeight=row=>weight(row);
 const prototypeBudget=question=>({capacity,fixed:cost(prompt+question)+output,output,prompt});
 return {open,gloss,start,go,reset,set,slide,cut,pack,deliver,hint,prototypeSearch,prototypeBudget,prototypePages,prototypeArchiveSearch,prototypeArchiveIndex,prototypeWeight}
})()
