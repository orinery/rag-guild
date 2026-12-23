// RAG GUILD 3.2.2 — deterministic, browser-only expedition rules.
const Wolf=(()=>{
 'use strict';
 const MAX_AP=5, KEY='ragGuildWolf30', VERSION=1;
 const missions=[
  {id:'now',title:'은랑의 습격',place:'1024년 · 은빛 숲',question:'은랑이 취약한 마법은 무엇인가요?',brief:'은랑이 마을 북쪽에 나타났소. 올해 조사에서 확인한 약점을 알려 주시오. 틀린 마법으로는 대원을 보낼 수 없소.',goal:'1024년 최신 기록에서 은랑에게 유효한 마법을 찾아 전달하세요.',years:[1024],answers:{1024:'번개 마법'},query:'은랑 취약',reward:'금빛 원정 인장',success:'번개 지팡이 덕분에 은랑이 물러났소. 마을의 봉화가 다시 켜졌군!',fail:'토벌대가 준비를 멈췄소. 확실한 기록이 필요하오.'},
  {id:'past',title:'잊힌 초판의 기록',place:'왕실 서고 · 과거 조사',question:'1023년 초판 기록에서 은랑이 취약한 마법은 무엇인가요?',brief:'지난해 토벌 보고서에 적힌 마법을 조사 중이네. 지금의 약점이 아니라 당시 기록의 내용을 입증해 주게.',goal:'1023년 초판 기록에 적힌 약점과 그 출처를 확인하세요.',years:[1023],answers:{1023:'화염 마법'},query:'은랑 취약',reward:'기록 탐정 인장',success:'당시 보고서와 일치하는군. 시점을 분명히 구분하는 길드라니 믿음직하네.',fail:'과거 기록을 확인해야 하네. 현재 정보만으로는 이 조사를 완료할 수 없네.'},
  {id:'compare',title:'두 도감의 모순',place:'왕실 서고 · 판본 비교',question:'1023년과 1024년 은랑 약점 기록은 어떻게 달라졌나요?',brief:'왕실 감사관이 두 판본을 비교하고 싶어 하네. 과거와 현재의 마법을 각각 찾아 변화의 근거를 제출하게.',goal:'두 연도의 약점 기록을 모두 확보하고 각각의 출처를 제출하세요.',years:[1023,1024],answers:{1023:'화염 마법',1024:'번개 마법'},query:'은랑 취약',reward:'왕실 검증 인장',success:'두 기록의 차이를 확인했네. 이전 조사와 최신 조사 모두 출처가 명확하군.',fail:'두 판본을 모두 대조할 수 없네. 어느 쪽이 빠졌는지 기록을 살펴보게.'}
 ,...Archive31.tasks
 ];
 const modeNames=['키워드','의미','혼합'];
 const fresh=()=>({version:VERSION,view:'lobby',mission:null,run:null,medals:{},history:[],serial:0,guild:{facilities:[],bonds:{}}});
 const defaultConfig=id=>({query:missions.find(m=>m.id===id).query,method:0,k:3,filter:0,rerank:false,min:10});
 const mission=id=>missions.find(m=>m.id===id);
 const unlocked=(s,id)=>id==='now'||id==='past'&&!!s.medals.now||id==='compare'&&!!s.medals.past||id==='harbor'||id==='bell'&&!!s.medals.harbor||id==='cargo'&&!!s.medals.bell||['frost','moon','royal'].includes(id)&&Guild32.canRegion(s,id);
 const restore=raw=>{
  try{
   let x=JSON.parse(raw),valid=['lobby','brief','prep','search','bag','report','history','guild','roster','map','expedition'];
   if(!x||x.version!==VERSION||!valid.includes(x.view)||!x.medals||!Array.isArray(x.history))return fresh();
   if(['history','guild','roster','map'].includes(x.view))x.view='lobby';
   if(x.view==='expedition'){if(x.expedition?.showBoard)return Guild32.sync(x);if(!x.expedition?.run||!['brief','plan','battle','aftermath','report'].includes(x.expedition.run.stage))x.view='lobby';return Guild32.sync(x)}
   if(x.view!=='lobby'&&(!mission(x.mission)||!x.run||!Array.isArray(x.run.hits)||!Array.isArray(x.run.packed)))return {...fresh(),medals:x.medals,history:x.history,guild:x.guild};
   return Guild32.sync(x);
  }catch{return fresh()}
 };
 function begin(s,id){
  if(!mission(id)||!unlocked(s,id))return false;
  s.view='brief';s.mission=id;s.run={ap:MAX_AP,searches:0,config:defaultConfig(id),last:null,hits:[],ranked:0,packed:[],result:null,hint:0};if(mission(id).prep)s.run.archive=Archive31.make(id,Guild32.tools(s));Guild32.sync(s);return true;
 }
 function retry(s){
  if(!mission(s.mission))return false;
  const id=s.mission,last=s.run?.last,archive=s.run?.archive,reason=s.run?.result?.reason,companion=s.run?.companion;
  begin(s,id);if(archive)s.run.archive=archive;s.run.companion=companion;Guild32.sync(s);s.view=archive&&['parsing','chunking','index','citation'].includes(reason)?'prep':'search';if(s.view==='prep')archive.stage=reason==='chunking'?'chunk':reason==='index'?'index':'parse';if(last)s.run.config={...last};return true;
 }
 function config(v,s){
  return {query:String(v.query??'').trim().slice(0,90),method:[0,1,2].includes(+v.method)?+v.method:0,
   k:[1,2,3,4,5].includes(+v.k)?+v.k:3,filter:[0,1023,1024].includes(+v.filter)?+v.filter:0,
   rerank:v.rerank===true,min:s&&Guild32.has(s,'stars')&&Number.isFinite(+v.min)?Math.max(0,Math.min(100,Math.round(+v.min))):10};
 }
 const actionCost=c=> (c.method===2?2:1)+(c.k>3?1:0)+(c.rerank?1:0);
 function search(s,draft){
  if(s.view!=='search')return {error:'먼저 검색 작업대로 이동하세요.'};
  const c=config(draft,s),r=s.run,price=actionCost(c);
  r.config=c;
  if(!/[가-힣a-z0-9]/i.test(c.query))return {error:'검색할 말을 입력해 주세요.'};
  if(r.ap<price)return {error:'행동력이 부족합니다. 기존 후보를 활용하거나 재정비하세요.'};
  const found=r.archive?Archive31.search(r.archive,c):Satchel.prototypeSearch(c);
  r.ap-=price;r.searches++;r.last=c;r.hits=found.hits;r.ranked=found.ranked;r.packed=[];r.points=found.points||found.hits;
  return {ok:true};
 }
 function openBag(s){if(s.view!=='search'||!s.run.last)return false;s.view='bag';return true}
 function backSearch(s){if(s.view!=='bag')return false;s.view='search';return true}
 function toggle(s,id){
  if(s.view!=='bag'||!s.run.hits.some(x=>x.id===id))return false;
  const p=s.run.packed;
  s.run.packed=p.includes(id)?p.filter(x=>x!==id):[...p,id];return true;
 }
 const selected=s=>s.run.hits.filter(x=>s.run.packed.includes(x.id));
 function budget(s){
  const base=Satchel.prototypeBudget(mission(s.mission).question),rows=selected(s),used=base.fixed+rows.reduce((a,x)=>a+x.weight,0);
  return {...base,used,left:base.capacity-used,context:used-base.fixed};
 }
 function facts(rows){
  return rows.flatMap(r=>{const match=r.text.match(/은빛 늑대 약점은 ([^\s]+ 마법)이다/);return match?[{card:r,id:r.id,year:r.year,value:match[1]}]:[]});
 }
 function evaluate(s){
  const m=mission(s.mission),r=s.run;if(m.prep)return Archive31.judge(s);
  const rows=selected(s),b=budget(s),found=facts(r.hits),given=facts(rows);
  const relevant=(fact,y)=>fact.year===y&&fact.value===m.answers[y];
  const retrieved=m.years.every(y=>found.some(x=>relevant(x,y)));
  const included=m.years.every(y=>given.some(x=>relevant(x,y)));
  // A classroom reader uses the first matching passage in retrieval order.
  // Comparison explicitly reads each requested year; no answer is taken from
  // the hidden evaluation key or from cards never included in context.
  const used=m.years.length===1?given.slice(0,1):m.years.map(y=>given.find(f=>f.year===y)).filter(Boolean);
  const complete=used.length===m.years.length;
  const correct=complete&&m.years.every(y=>used.some(x=>relevant(x,y)));
  const cited=complete&&used.every(x=>Number.isInteger(x.card.page)&&Number.isInteger(x.card.year));
  const answer=b.left<0?'전달 중단 · 가방 용량 초과':!complete?'확인할 기록이 부족합니다. 답변을 보류합니다.':used.map(x=>m.years.length>1?x.year+'년 '+x.value:x.value).join(' → ');
  const reason=b.left<0?'capacity':!retrieved?'retrieval':!included?'context':!correct?'generation':!cited?'citation':'success';
  const win=reason==='success';
  const waste=rows.length-used.length;
  const spent=MAX_AP-r.ap;
  const grade=win?(waste===0&&spent<=3?2:1):0;
  return {win,grade,reason,answer,retrieved,included,correct,cited,spent,budget:b,searches:r.searches,
    sources:used.map(x=>({id:x.id,title:x.card.title,page:x.card.page,year:x.card.year,quote:x.card.text,value:x.value})),
    candidates:r.hits.length,selected:rows.length,waste,config:{...r.last},mission:m.id};
 }
 function dispatch(s){
  if(s.view!=='bag')return null;
  const result=evaluate(s),id=s.mission,had=!!s.medals[id],rep=Guild32.reputation(s),oldRegions=Guild32.regions.filter(x=>x.ready(s)).map(x=>x.id),oldFacilities=Guild32.facilities.filter(x=>x.ready(s)).map(x=>x.id);
  s.serial=(s.serial||0)+1;
  const prior=s.history.find(x=>x.mission===id);
  const improved=result.win&&result.grade>(s.medals[id]||0);
  if(result.win)s.medals[id]=Math.max(s.medals[id]||0,result.grade);
  Object.assign(result,{gold:result.win&&!had?40:0,reputation:Guild32.reputation(s)-rep,rank:Guild32.rank(s),newRegions:Guild32.regions.filter(x=>x.ready(s)&&!oldRegions.includes(x.id)).map(x=>x.title),newFacilities:Guild32.facilities.filter(x=>x.ready(s)&&!oldFacilities.includes(x.id)).map(x=>x.name),companion:s.run.companion,bondNew:result.win&&Guild32.addBond(s,s.run.companion,id)});
  s.run.result={...result,number:s.serial,improved,prior:prior?{win:prior.win,reason:prior.reason,spent:prior.spent,budget:prior.budget,grade:prior.grade,mission:prior.mission,answer:prior.answer,correct:prior.correct}:null};
  s.history.unshift({...result,number:s.serial});s.history=s.history.slice(0,30);
  s.view='report';return s.run.result;
 }
 const failure={...Archive31.failures,
  retrieval:['검색 후보에서 필요한 자료가 발견되지 않았습니다.','질문의 표현이 원본과 다를 수 있습니다. 검색 방식, 표현과 후보 수를 비교해 보세요.','키워드 검색은 같은 단어를 찾습니다. 의미 검색은 사전에 연결된 유사 표현을 찾을 수 있습니다.'],
  context:['검색 결과에는 근거가 있었지만 전달한 기록에는 필요한 정보가 빠졌습니다.','가방의 각 기록이 목표의 연도와 질문을 실제로 뒷받침하는지 확인하세요.','검색된 모든 후보가 자동으로 전달되는 것은 아닙니다. 필요한 카드만 가방에 담아야 합니다.'],
  generation:['전달한 기록의 내용이 의뢰의 요구와 일치하지 않았습니다.','서로 다른 시점의 자료가 먼저 읽혔을 수 있습니다. 발행 연도를 비교해 보세요.','유사도가 같아도 사실과 시점이 다를 수 있습니다. 의뢰에 맞는 판본을 찾아 전달하세요.'],
  capacity:['가방에 담은 기록이 전달 가능 용량을 넘었습니다.','질문과 지시, 출력 예약 공간을 포함해 어느 기록을 줄일지 살펴보세요.','필요 없는 자료를 빼면 근거를 유지하면서 Context 비용을 줄일 수 있습니다.'],
  citation:['답변 근거의 출처를 검증할 수 없습니다.','문서명, 페이지, 연도를 확인하세요.','출처는 실제 사용된 원문과 연결되어야 합니다.']
 };
 function clue(s){let x=s.run.result;if(!x||x.win)return '';const t=failure[x.reason];s.run.hint=Math.min(2,(s.run.hint||0)+1);return t[s.run.hint]}
 return {MAX_AP,KEY,missions,modeNames,fresh,restore,mission,unlocked,begin,retry,config,actionCost,search,openBag,backSearch,toggle,selected,budget,evaluate,dispatch,failure,clue};
})();