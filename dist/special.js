// Fictional training corpus and a deterministic retrieval benchmark
const regions=['솔바람 숲','얼음 동굴','안개 탑','적월 유적']
const metrics=[
['방문객','명','왕립관광청','입장 기록에서 같은 날 재입장을 제외한 인원','방문자|방문객|입장객|찾아온',[[3820,2710,1540,2060],[4260,2950,1690,1870]]],
['원정 성공률','%','모험가협회','전체 출발 팀 중 목표를 달성한 팀의 비율','원정 성공률|성공률|성공 비율|완수율',[[82,64,71,52],[86,73,68,61]]],
['구조 요청','건','왕실구조대','구조대에 접수된 중복 제외 신고 건수','구조 요청|구조요청|구조 신고|구조 건수',[[12,38,26,45],[10,32,33,41]]],
['평균 숙박일','박','여관조합','숙박객의 총 숙박일을 숙박객 수로 나눈 값','평균 숙박일|숙박일|숙박 기간|몇 박',[[2.1,3.2,1.9,4.1],[2.4,3.8,2.2,3.9]]],
['통행료','G','왕국재무원','성인 한 명의 편도 입장 요금','통행료|입장료|통행 요금',[[15,22,11,29],[18,25,11,32]]]]
const archive=metrics.flatMap(([name,unit,org,def,aliases,values],m)=>[0,1].map(y=>{
let year=1023+y,pdf=m<3,id=m*2+y,page=pdf?4+m*3+y:0,file=org+'_'+name.replaceAll(' ','')+'_'+year+(pdf?'.pdf':'.csv')
let head=year+'년 지역별 '+name+' ('+unit+')',lines=regions.map((r,i)=>r+','+values[y][i])
return {name,unit,org,def,m,y,year,id,page,file,pdf,head,lines,raw:[...(pdf?[head,'지역,'+name+'('+unit+')']:[head+',값']),...lines,'정의,'+def].join('\n')}
}))
const place=(d,i)=>d.pdf?'p.'+d.page:(i<0?'6행':(i+2)+'행')
const citation=(d,i)=>d.file+' · '+place(d,i)
const stamp=(d,i)=>d.year+'년 '+(i<0?d.name+' 정의는 '+d.def:regions[i]+' '+d.name+' '+d.lines[i].split(',')[1]+d.unit)
const types=['수치','정의','비교','자료 밖']
function task(m,i,y=1,t=0){
let a=metrics[m],name=a[0],year=1023+y
let question=t===1?year+'년 '+name+'의 정의는?':t===2?regions[i]+'의 '+name+'은 1023년 대비 1024년에 얼마나 변했나요?':year+'년 '+regions[i]+' '+name+'은?'
let refs=(t===2?[0,1]:[y]).map(v=>({id:2*m+v,i:t===1?-1:i}))
return {m,i,y,t,question,refs}}
const testSet=[...[[0,0],[0,1,0],[1,1],[1,3,0],[2,2],[2,0,0],[3,2],[4,3]].map(a=>task(...a)),...[0,1,2,3].map(m=>task(m,-1,1,1)),...[0,1,2,3].map(m=>task(m,m,1,2)),...['솔바람 숲 여관의 순이익은?','얼음 동굴 방문객의 평균 연령은?','1025년 안개 탑 통행료는?','적월 유적 원정대장의 이름은?'].map(question=>({question,t:3,refs:[]}))]
function interpret(text){
let s=text.replace(/\s/g,''),m=metrics.findIndex(a=>new RegExp(a[4].replaceAll(' ','')).test(s)),i=regions.findIndex(r=>s.includes(r.replaceAll(' ','')))
let t=/정의|의미|산정|기준|뜻/.test(s)?1:/변화|변했|증감|비교|대비|차이|늘었|줄었/.test(s)?2:0
if(m<0||i<0&&t!==1||/연령|나이|평균연|매출|수익|이익|성별|총합|원인|왜|월별|분기|예측|전망|가장|순위|최대|최소/.test(s)||[...s.matchAll(/(\d{4})/g)].some(x=>!['1023','1024'].includes(x[1])))return {question:text,t:3,refs:[]}
return {...task(m,i,t!==2&&s.includes('1023')?0:1,t),question:text}}
function indexRoyal(cfg){
let out=[]
for(let id of cfg.ids){
let d=archive[id],blocks=[d.raw]
if(cfg.mode==='table')blocks=[d.head+'\n'+d.lines.join('\n'),stamp(d,-1)]
if(cfg.mode==='rows')blocks=[0,1,2,3,-1].map(i=>stamp(d,i))
if(cfg.mode==='fixed'){
blocks=[]
for(let n=0;n<d.raw.length;n+=cfg.size-cfg.over){blocks.push(d.raw.slice(n,n+cfg.size));if(n+cfg.size>=d.raw.length)break}}
blocks.forEach((text,j)=>{
let facts=[]
for(let i of [0,1,2,3,-1]){
let intact=i<0?text.includes(d.def):text.includes(d.lines[i]+'\n')||cfg.mode==='table'&&text.endsWith(d.lines[i])
if(text===stamp(d,i)||(text.includes(d.head)&&intact))facts.push(i)}
out.push({id,j,text,facts,tokens:tokens(text)})})
}
return out}
function tokens(text){
let s=text.replace(/\s/g,'')
return [...regions.map((r,i)=>s.includes(r.replaceAll(' ',''))?'R'+i:''),...metrics.map((a,i)=>new RegExp(a[4].replaceAll(' ','')).test(s)?'M'+i:''),...s.match(/\d{4}년/g)||[],/정의|기준|산정/.test(s)?'D':''].filter(Boolean)}
function rankRoyal(rows,q,cfg){
let terms=tokens(q.question),avg=rows.reduce((a,b)=>a+b.tokens.length,0)/(rows.length||1)||1
const df=terms.map(t=>rows.filter(r=>r.tokens.includes(t)).length)
return rows.filter(r=>!cfg.year||q.t===2||!q.question.match(/102[34]년/)||q.question.includes(archive[r.id].year+'년')).map(r=>{
let allowed=t=>cfg.model==='detail'||t.startsWith('M')||t==='D',a=terms.filter(allowed),b=r.tokens.filter(allowed)
let sim=a.filter(t=>b.includes(t)).length/Math.sqrt(a.length*b.length)||0
let bm=terms.reduce((sum,t,i)=>{
let tf=r.tokens.filter(x=>x===t).length
return sum+Math.log(1+(rows.length-df[i]+.5)/(df[i]+.5))*tf*2.2/(tf+1.2*(.25+.75*r.tokens.length/avg))},0)
return {...r,score:cfg.hybrid? .55*sim+.45*bm/(bm+2):sim}
}).filter(r=>r.score>0).sort((a,b)=>b.score-a.score||a.id-b.id||a.j-b.j)}
const matches=(r,f)=>r.id===f.id&&r.facts.includes(f.i)
const covered=(list,q)=>q.refs.every(f=>list.some(r=>matches(r,f)))
function replyRoyal(rows,q,cfg){
let ranked=rankRoyal(rows,q,cfg),hits=ranked.slice(0,cfg.k),out=q.t===3
let selected=q.refs.map(f=>hits.find(r=>matches(r,f))),p=cfg.prompt
let exact=/근거|자료|기록|원문/.test(p)&&!/추측/.test(p),cite=/출처|인용/.test(p)&&!/생략/.test(p),calc=/계산|증감|차이/.test(p)&&!/계산 금지/.test(p),hold=/보류|모른|모르면|없다고/.test(p)
let use=exact?selected:q.refs.map((f,k)=>hits.filter(r=>r.facts.includes(f.i))[k])
let enough=!out&&use.every(Boolean)&&(q.t!==2||calc),answer=hold?'자료만으로 답변할 수 없습니다.':'추정값 100명 (근거 없음)',sources=[],val=''
function read(items){
let values=items.map((r,k)=>{let d=archive[r.id],i=q.refs[k].i;return i<0?d.def:d.lines[i].split(',')[1]})
let unit=archive[items[0].id].unit
if(q.t===2){let diff=+(values[1]-values[0]).toFixed(2);return values[0]+unit+' → '+values[1]+unit+' ('+(diff>0?'+':'')+diff+(unit==='%'?'%p':unit)+')'}
return values[0]+(q.t===1?'':unit)}
if(enough){answer=val=read(use);if(cite)sources=use.map((r,k)=>citation(archive[r.id],q.refs[k].i))}
let expected=out?'답변 보류':read(q.refs)
return {q,hits,answer,sources,expected,top:out?null:covered(ranked.slice(0,5),q),found:out?null:covered(hits,q),noise:hits.filter(r=>!q.refs.some(f=>matches(r,f))).length,correct:out?null:val===expected,cited:out?null:q.refs.every((f,k)=>sources[k]===citation(archive[f.id],f.i)),held:out?hold:null}}
function statsRoyal(results){
return ['top','found','correct','cited','held'].map(k=>results.filter(r=>r[k]).length+'/'+results.filter(r=>r[k]!=null).length).concat(results.reduce((n,r)=>n+r.noise,0))}
function bench(cfg,qs=testSet){let rows=indexRoyal(cfg);return qs.map(q=>replyRoyal(rows,q,cfg))}
const royalTitles=['자료 수집','표 분할','근거 검색','챗봇 상담','왕실 심사']
const instructions=[
'원정대가 다음 탐험지를 고를 수 있도록 통계 안내소를 세워 주세요. 두 해의 기록을 모두 모아야 변화량까지 답할 수 있어요.',
'숫자만 남은 종이 조각을 보세요. 어느 해, 어느 지역의 수치인지 알 수 있나요? 같은 질문으로 분할 방식을 바꿔 비교하세요.',
'연도가 다른 장부가 섞여 있어요. 검색 방식과 가져올 개수를 바꾸고, 필요한 기록이 상위 5개에 드는지 확인하세요.',
'제게 직접 지시를 써 주세요. 수치는 근거를 확인하고, 두 해의 차이는 계산하고, 출처를 밝히고, 모르는 질문은 보류하게 해 주세요.',
'왕실 감사관이 연습 질문 20개를 보냈어요. 설정을 바꾸기 전과 후의 점수를 비교하고 어떤 결정을 내렸는지 남겨 주세요.']
let guildLab
function royal(step){
guildLab=state.royal??={step:0,open:0,ids:[0,1,2,3,4,5],mode:'fixed',size:26,over:3,model:'base',hybrid:false,year:false,k:5,prompt:'',query:testSet[0].question,chat:[],notes:{},history:[],doc:1}
let l=guildLab
if(step!=null&&step<=l.open)l.step=step
save()
let s=l.step
show('왕실 특별 의뢰 · 탐험 통계 챗봇',`<div class="royal">
<div class="fileBanner"><div><b>LangChain 마법 공방</b><br><small>실제 체인을 실행하고 네 가지 오류를 고쳐 보세요.</small></div><button class="green" onclick="lcOpen()">공방 열기</button></div>
<div class="fileBanner"><div><b>내 문서 실습실</b><br><small>실제 PDF와 CSV에서 텍스트를 추출하고 청크를 비교해요.</small></div><button class="green" onclick="fileLab()">PDF · CSV 업로드</button></div>
<div class="steps">${royalTitles.map((t,i)=>i<=l.open?btn((i+1)+' '+t,'royal('+i+')',i===s?'green':''):'<button disabled>'+(i+1)+' '+t+'</button>').join('')}</div>
<div class="story"><b>왕실 기록관 · 세라</b>　${instructions[s]}</div>
<div id="office">${[collectView,splitView,retrieveView,chatView,auditView][s]()}</div>
<div id="gate"></div>
<small>가상 왕국의 연습 자료입니다. PDF는 추출된 텍스트, CSV는 표본 행으로 재현합니다. 임베딩과 생성은 사전 및 규칙 기반 모의 실험입니다. 실제 과제에는 직접 수집한 문서와 직접 만든 질문을 사용하세요.</small></div>`)
updateRoyal()}
const opt=(v,t,k)=>'<option value="'+v+'" '+(guildLab[k]===v?'selected':'')+'>'+t+'</option>'
function fieldRoyal(k,v){guildLab[k]=v;save();updateRoyal()}
function collectView(){
let l=guildLab
return '<div class="cols"><section><h3>왕실 서고 · Sources</h3>'+btn('두 해의 자료 모두 수집','collectAll()')+archive.map(d=>'<label><input type=checkbox '+(l.ids.includes(d.id)?'checked':'')+' onchange="chooseRoyal('+d.id+',this.checked)">'+d.file+'</label>').join('')+'</section><section><h3>탐험 기록 원문</h3><select aria-label="원문 선택" onchange="fieldRoyal(\'doc\',+this.value)">'+archive.map(d=>opt(d.id,d.file,'doc')).join('')+'</select><div id="rawBook"></div><p>문서명·기관·발행연도·페이지를 함께 보존하세요. CSV는 페이지 대신 원본 행을 인용합니다.</p></section></div>'}
function chooseRoyal(id,on){let l=guildLab;l.doc=id;l.ids=on?[...l.ids,id].sort((a,b)=>a-b):l.ids.filter(x=>x!==id);if(!on){l.open=0}royal(0)}
function collectAll(){guildLab.ids=archive.map(d=>d.id);royal(0)}
const modeNames={fixed:'고정 글자 수',table:'표 전체 + 정의 분리',rows:'행별 문장화'}
function splitView(){let l=guildLab;return `<div class="cols"><section><h3>기록 분할 · Chunking</h3>
<select aria-label="분할 방식" onchange="guildLab.mode=this.value;royal(1)">${Object.entries(modeNames).map(([v,t])=>opt(v,t,'mode')).join('')}</select>
${l.mode==='fixed'?`<label>크기 <b id="sz">${l.size}</b>자<input type="range" min="22" max="132" value="${l.size}" oninput="fieldRoyal('size',+this.value)"></label><label>겹침 <b id="ov">${l.over}</b>자<input type="range" min="0" max="20" value="${l.over}" oninput="fieldRoyal('over',+this.value)"></label>`:''}
<p>같은 조각에 연도·지표·단위와 온전한 행이 있어야 수치의 근거로 인정합니다.</p>
<div id="chunkLook"></div></section><section><h3>세 질문으로 비교하기</h3><div id="compareSplit"></div><p>표 전체는 여러 지역을 비교하기 좋지만 다른 행도 함께 전달됩니다. 행별 문장은 대상이 뚜렷한 질문에 유용합니다.</p></section></div>`}
const probes=[testSet[0],testSet[2],testSet[6],testSet[7],testSet[12]]
function retrieveView(){let l=guildLab;return `<div class="cols"><section><h3>검색소 · Retriever</h3>
<label>모의 벡터 표현<select onchange="fieldRoyal('model',this.value)">${opt('base','분야 중심 · 지표와 정의','model')+opt('detail','상세 · 지역과 연도 포함','model')}</select></label>
<label><input type=checkbox ${l.hybrid?'checked':''} onchange="fieldRoyal('hybrid',this.checked)">키워드 결합 · BM25 + 코사인</label>
<label><input type=checkbox ${l.year?'checked':''} onchange="fieldRoyal('year',this.checked)">질문의 발행연도 필터 · 비교 시 두 해 유지</label>
<label>기록 개수 · Top-K<select onchange="fieldRoyal('k',+this.value)">${[3,5,10].map(x=>opt(x,x,'k')).join('')}</select></label>
<div id="rankLook"></div></section><section><h3>같은 다섯 질문으로 비교</h3><div id="rankTest"></div><p>적중은 정답을 뒷받침할 모든 조각이 포함된 질문 수입니다. 잡음은 정답과 무관한 조각의 합계입니다.</p></section></div>`}
function chatView(){let l=guildLab;return `<div class="cols"><section><h3>리아에게 내릴 지시 · Prompt</h3>
<textarea aria-label="왕실 지시문" oninput="fieldRoyal('prompt',this.value)" placeholder="직접 지시문을 작성하세요.">${esc(l.prompt)}</textarea>
<small>인식하는 지시어는 근거, 출처, 계산, 보류입니다. ‘추측’은 근거 지시를 무시합니다.</small><div id="rules"></div>
<h3>시험 질문 · Query</h3>${[0,8,13,17].map(i=>btn(testSet[i].question,'askRoyal('+i+')')).join('')}
<p>지역 한 곳과 지표 한 가지를 입력하세요. 기본 연도는 1024년입니다. 정의와 두 해의 변화량도 물을 수 있어요.</p>
<form onsubmit="askRoyal();return false"><input type=text required aria-label="통계 질문" value="${esc(l.query)}" oninput="guildLab.query=this.value;save()"> <button class="green">리아에게 묻기</button></form></section><div id="chatLog"></div></div>`}
function askRoyal(i){let l=guildLab;if(i!=null)l.query=testSet[i].question
if(!l.query.trim())return
let r=replyRoyal(indexRoyal(l),interpret(l.query),l)
l.chat.unshift({r,p:l.prompt});l.chat=l.chat.slice(0,6);royal(3);$('chatLog').scrollIntoView({block:'nearest'})}
function evidenceRoyal(r){
return '<details><summary>검색 근거 '+r.hits.length+'개 펼치기</summary>'+r.hits.map(x=>'<div class="hit"><b>'+x.score.toFixed(3)+' · '+archive[x.id].file+' #'+(x.j+1)+'</b><div class="raw">'+x.text+'</div></div>').join('')+'</details>'}
function auditView(){let l=guildLab;return '<section><h3>평가표 · RAG Evaluation</h3><p>'+describeRoyal(l)+'</p>'+btn('20문항 평가 실행','scoreRoyal()','green')+btn('설정 다시 비교','royal(1)')+'<div id="scores"></div></section><section><h3>의사결정 기록</h3>'+['목표와 그 이유','표 분할을 선택한 근거','검색 설정을 바꾼 이유','답변과 보류 기준','가장 효과가 컸던 결정','처음 예상과 달랐던 점','다음에 바꿀 것'].map((t,i)=>'<label>'+t+'<input type="text" value="'+esc(l.notes[i]||'')+'" oninput="guildLab.notes['+i+']=this.value;save();gateRoyal()"></label>').join('')+btn('실험 노트 저장 (.md)','exportRoyal()')+'</section>'}
function describeRoyal(l){return modeNames[l.mode]+(l.mode==='fixed'?' '+l.size+'자 / 겹침 '+l.over:'')+' · '+(l.model==='detail'?'상세':'분야 중심')+(l.hybrid?' + BM25':'')+' · K '+l.k+(l.year?' · 연도 필터':'')+' · '+esc(l.prompt||'지시 없음')}
function scoreRoyal(){
let l=guildLab,{ids,mode,size,over,model,hybrid,year,k,prompt}=l,cfg={ids,mode,size,over,model,hybrid,year,k,prompt}
l.history.unshift(cfg);l.history=l.history.slice(0,5);save();updateRoyal()}
function royalTable(head,rows){return '<div class="wide"><table><thead><tr>'+head.map(t=>'<th>'+t+'</th>').join('')+'</tr></thead><tbody>'+rows.map(r=>'<tr>'+r.map(x=>'<td>'+x+'</td>').join('')+'</tr>').join('')+'</tbody></table></div>'}
const titleScores=['상위 5개','선택 K','답변','인용','보류','잡음']
const checkRoyal=v=>v==null?'–':v?'✓':'실패'
function gateRoyal(){
let l=guildLab,s=l.step,r=bench(l,probes),gates=[l.ids.length===10,bench(l,probes.slice(0,3)).every(x=>x.q.refs.every(f=>indexRoyal(l).some(row=>matches(row,f)))),r.every(x=>x.top&&x.found),l.chat.some(x=>x.p===l.prompt&&x.r.correct&&x.r.cited)&&l.chat.some(x=>x.p===l.prompt&&x.r.held),l.history.length&&['mode','size','over','model','hybrid','year','k','prompt'].every(k=>l.history[0][k]===l[k])&&bench(l.history[0]).every(x=>x.held||x.correct&&x.cited&&x.top)&&[1,2,3].every(i=>l.notes[i]?.trim())]
let msg=['서고 10권을 모두 선택하세요.','세 질문의 근거를 모두 보존하세요. 분할 방식을 바꿔 보세요.','다섯 질문의 상위 5개와 선택 K에서 모두 적중시켜 보세요. 상세 표현이나 키워드 결합을 시험하세요.','같은 지시문으로 수치·정의·비교 중 한 답변에 출처를 달고, 자료 밖 질문을 보류하세요.','현재 설정으로 평가를 실행해 근거·답변·인용·보류를 모두 통과하고 분할·검색·답변 결정 세 줄을 기록하세요.'][s]
$('gate').innerHTML='<section class="royalGate">'+(gates[s]?btn(s===4?l.won?'왕실 임명장 보기':'왕실에 보고하기':royalTitles[s+1]+' 진행','passRoyal()','green'):msg)+'</section>'}
function passRoyal(){let l=guildLab;if(l.step===4){l.won=true;save();home();show('왕실 특별 의뢰 완료','<section class="award">'+icon(5)+'<h2>왕실 통계관 임명장</h2><p>“장부의 한 줄도 허투루 읽지 않은 그대에게 왕국의 다음 원정을 맡깁니다.”</p><b>업적 획득 · 왕실 통계관</b><p>'+btn('평가표로 돌아가기','royal(4)')+btn('길드로 복귀','closePanel()','green')+'</p></section>');return}
l.open=Math.max(l.open,l.step+1);royal(l.step+1)}
function updateRoyal(){
let l=guildLab,rows=indexRoyal(l)
if(l.step===0){
let d=archive[l.doc]
$('rawBook').innerHTML='<b>'+d.org+' · '+d.year+'년 · '+(d.pdf?'p.'+d.page:'CSV 2~6행')+'</b><div class="raw">'+d.raw+'</div><b>수집 '+l.ids.length+' / 10권</b>'}
if(l.step===1){
if($('sz')){$('sz').innerText=l.size;$('ov').innerText=l.over}
$('chunkLook').innerHTML='<b>전체 '+rows.length+'조각 · 방문객 보고서 예시</b><div class="scroll">'+rows.filter(x=>x.id===1).map(x=>'<div class="raw">'+x.text+'</div>').join('')+'</div>'
$('compareSplit').innerHTML=probes.slice(0,3).map(q=>'<p>'+q.question+'</p>').join('')+royalTable(['방식','근거 보존','평균 길이'],Object.entries(modeNames).map(([mode,name])=>{
let data=indexRoyal({...l,mode})
return [(mode===l.mode?'◆ ':'')+name,probes.slice(0,3).filter(q=>covered(data,q)).length+'/3',Math.round(data.reduce((n,x)=>n+x.text.length,0)/data.length)+'자']}))}
if(l.step===2){
let results=bench(l,probes)
$('rankLook').innerHTML=results.map(r=>'<p>'+r.q.question+'　<b>'+checkRoyal(r.found)+'</b></p>'+evidenceRoyal(r)).join('')
$('rankTest').innerHTML=royalTable(['방식','상위 5개','선택 K','잡음'],[['현재',{}],['분야 중심',{model:'base',hybrid:false}],['상세',{model:'detail',hybrid:false}],... [3,5,10].map(k=>['K = '+k,{k}])].map(([name,patch])=>{let a=statsRoyal(bench({...l,...patch},probes));return [name,a[0],a[1],a[5]]}))}
if(l.step===3){
$('rules').innerHTML='<p>'+['근거','출처','계산','보류'].map(t=>(l.prompt.includes(t)?'✓ ':'◇ ')+t).join('　')+'</p>'
$('chatLog').innerHTML=l.chat.map(({r,p})=>'<section><b>'+esc(r.q.question)+'</b><p>리아　'+esc(r.answer)+'</p><p>인용　'+(r.sources.join(' / ')||'없음')+'</p><small>실행 지시 · '+esc(p||'없음')+'</small>'+evidenceRoyal(r)+'</section>').join('')||'<section>시험 질문을 누르거나 직접 입력해 상담을 시작하세요.</section>'}
if(l.step===4&&l.history.length){
let results=bench(l.history[0])
$('scores').innerHTML=royalTable(['기록',...titleScores],l.history.map((cfg,i)=>[i?'이전 '+i:'최근',...statsRoyal(bench(cfg))]))+l.history.map((cfg,i)=>'<small>'+(i?'이전 '+i:'최근')+' · '+describeRoyal(cfg)+'</small><br>').join('')+'<p>최근 평가 · 자료 안 16개와 자료 밖 4개를 구분해 집계합니다. 비교 질문은 두 해의 출처가 모두 필요합니다.</p>'+results.map((r,i)=>'<details><summary>'+(i+1)+'. '+types[r.q.t]+' · '+r.q.question+'　'+(r.held||r.correct&&r.cited&&r.top?'통과':'재검토')+'</summary><p>기대값　'+r.expected+'<br>실제 답　'+r.answer+'<br>인용　'+(r.sources.join(' / ')||'없음')+'</p>기대 출처　'+(r.q.refs.map(f=>citation(archive[f.id],f.i)).join(' / ')||'없음')+'<p>'+titleScores.slice(0,5).map((t,j)=>t+' '+checkRoyal([r.top,r.found,r.correct,r.cited,r.held][j])).join(' · ')+'</p>'+evidenceRoyal(r)+'</details>').join('')}
gateRoyal()}
function exportRoyal(){
let l=guildLab,body=['# 왕실 탐험 통계 · 연습 노트','게임용 가상 자료 및 연습 문항입니다. 실제 과제에서는 질문과 정답 근거를 직접 작성하세요.','## 수집 문서',...l.ids.map(i=>archive[i].file),'## 실험 이력',...l.history.flatMap(cfg=>[describeRoyal(cfg),titleScores.map((t,i)=>t+' '+statsRoyal(bench(cfg))[i]).join(' / ')]),'## 평가표','|질문|기대|답|출처|상위 5|답변|인용|보류|','|---|---|---|---|---|---|---|---|',...(l.history.length?bench(l.history[0]).map(r=>'|'+[r.q.question,r.expected,r.answer,r.sources.join(', '),...[r.top,r.correct,r.cited,r.held].map(checkRoyal)].join('|')+'|'):[]),'## 결정과 회고',...['목표','분할','검색','답변','효과','예상과 차이','개선'].map((x,i)=>'- '+x+' — '+(l.notes[i]||''))]
let a=document.createElement('a');a.href=URL.createObjectURL(new Blob([body.join('\n')],{type:'text/markdown;charset=utf-8'}));a.download='royal-rag.md';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),1500)}

