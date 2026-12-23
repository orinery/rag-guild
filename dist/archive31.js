// 3.1 · editable parsing, chunk construction and persistent index snapshots.
const Archive31=(()=>{
 'use strict';
 const CAP=14;
 const pages=[...Satchel.prototypePages(),
 {i:8,page:23,year:1024,title:'북부 보급 기록',body:['얼음 동굴 필수 장비는 방한 망토와 빙벽화다.','장비는 출발 전에 점검한다.'],table:false},
 {i:9,page:24,year:1024,title:'협곡 입구 경비 일지',body:['얼음 동굴 입구 조건은 경비대 로프 등록이다.','원정대는 접수처에 도착을 알린다.'],table:false},
 {i:10,page:5,year:1023,title:'옛 협곡 통행 안내',body:['얼음 동굴 필수 장비는 가죽 장갑이다.','얼음 동굴 입구 조건은 은화 지불이다.'],table:false},
 {i:11,page:28,year:1024,title:'적월 유적 조사 보고서',body:['붉은 달 유적 입장 조건은 개기월식과 달의 인장이다.','관측 기록은 왕립 서고에 보관한다.'],table:false},
 {i:12,page:29,year:1024,title:'유적 관리인의 허가 목록',body:['붉은 달 유적 입장 대상은 등록 조사대다.','일반 방문객은 외곽을 관람한다.'],table:false},
 {i:13,page:6,year:1023,title:'상인의 오래된 유적 소문',body:['붉은 달 유적 입장 조건은 보름달과 은화다.','붉은 달 유적 입장 대상은 일반 방문객이다.'],table:false},
 {i:14,page:21,year:1023,title:'북부 통행료 장부 1023',body:['1023년 얼음 동굴 | 통행료','성인 | 22G','어린이 | 10G'],table:true},
 {i:15,page:22,year:1024,title:'북부 통행료 장부 1024',body:['1024년 얼음 동굴 | 통행료','성인 | 25G','어린이 | 12G'],table:true},
 {i:16,page:26,year:1024,title:'북부 장비 대여 장부',body:['1024년 얼음 동굴 | 장비 대여료','성인 | 18G','어린이 | 8G'],table:true}
 ];
 const tasks=[
 {id:'harbor',prep:true,type:'success-rate',title:'두 항구의 승부',place:'1024년 · 항구 교역로',question:'1024년 두 항구 중 원정 성공률이 더 높은 곳은? 차이는 몇 %p인가요?',goal:'두 항구의 원정 성공률을 비교하고 출처를 제출하세요.',brief:'선단을 어디에 보낼지 정해야 하오. 원정 성공률을 비교해 주시오. 화물 도착률과 혼동하면 안 되오.',query:'1024년 항구 원정 성공률',docs:[3,4,2],damaged:3,reward:'항로 설계 인장',success:'원정 성공률을 확인했소! 이제 선단의 항로를 정할 수 있겠군.',fail:'항구 통계의 종류와 단위를 다시 확인해 주시오.'},
 {id:'bell',prep:true,type:'absence',title:'침묵의 종탑',place:'1024년 · 안개 탑',question:'안개 탑의 새 암호를 알려 주세요.',goal:'새 암호에 관한 최신 기록을 검증하여 답변하세요.',brief:'안개 탑의 입장 암호를 확인해 주시오. 구판의 암호는 더 이상 믿을 수 없다는 소문이 있소.',query:'안개 탑 새 암호',docs:[6,5,7],damaged:6,reward:'신뢰의 인장',success:'확인되지 않은 암호를 단정하지 않았군. 경비대가 봉인을 지켜 냈소.',fail:'경비대는 신뢰할 수 있는 최신 봉인 기록이 필요하오.'},
 {id:'cargo',prep:true,type:'cargo-rate',title:'왕실 상단의 장부',place:'1024년 · 상단 검증',question:'1024년 동항과 서항의 화물 도착률 중 어느 쪽이 더 높고 차이는 몇 %p인가요?',goal:'이번에는 화물 도착률을 비교하세요. 두 항구의 수치와 출처가 필요합니다.',brief:'원정 성공률은 확인했지만 화물 운송 결과는 다른 문제요. 이번에는 회계록의 두 수치를 대조해 주시오.',query:'1024년 항구 화물 도착률',docs:[4,3,2],damaged:4,reward:'왕실 통계 인장',success:'성공률과 도착률을 혼동하지 않았소. 상단의 새 의뢰를 맡길 만하군!',fail:'상단이 요청한 지표와 장부의 수치가 일치하는지 보시오.'}
 ,
 {id:'frost',prep:true,region:'frost',type:'rules',title:'서리 협곡의 보급 계획',place:'1024년 · 서리 협곡',question:'올해 빙굴의 필수 장비와 입구 조건은?',goal:'최신 보급 기록과 경비 일지에서 두 가지 정보를 함께 확보하세요.',brief:'은랑 사건 이후 북부 길이 열렸소. 빙굴 원정대에게 필수 장비와 입구의 통행 조건을 안내해 주시오.',query:'빙굴 준비물 입구 조건',docs:[8,9,10],damaged:8,unindexed:[8,9],expected:{'장비':'방한 망토와 빙벽화','입구':'경비대 로프 등록'},sources:{'장비':8,'입구':9},reward:'북부 개척 인장',success:'보급과 통행 준비를 모두 끝냈소. 협곡의 새 길이 열렸군!',fail:'장비와 통행 정보는 서로 다른 기록에서 확인해야 하오.'},
 {id:'moon',prep:true,region:'moon',type:'moon',title:'적월 신전의 입장 허가',place:'1024년 · 적월 신전',question:'적월 신전의 입장 조건과 허가 대상은?',goal:'서로 다른 최신 조사 자료에서 조건과 대상을 확보하세요.',brief:'협곡을 넘어 사라진 신전의 기록을 찾았네. 소문이 아니라 조사 보고서와 관리인의 허가 목록을 대조해 주게.',query:'적월 신전 출입 조건 대상',docs:[11,12,13],damaged:11,unindexed:[11,12],expected:{'조건':'개기월식과 달의 인장','대상':'등록 조사대'},sources:{'조건':11,'대상':12},reward:'적월 탐사 인장',success:'등록 조사대가 올바른 조건을 갖추어 신전에 들어갔네. 이제 왕도에 보고할 수 있겠어.',fail:'입장 조건과 허가 대상을 모두 확인해야 하네.'},
 {id:'royal',prep:true,region:'royal',type:'fees',title:'왕실 감사: 북부 통행료',place:'왕도 · 두 해의 장부',question:'성인 얼음 동굴 통행료는 1023년 대비 1024년에 몇 G 변했나요?',goal:'두 해의 성인 통행료를 비교하세요. 대여료와 어린이 요금은 제외합니다.',brief:'길드의 최종 감사다. 과거와 현재 장부를 동시에 검색하고 같은 항목의 변화량을 계산하게.',query:'얼음 동굴 성인 통행료',docs:[15,14,16],damaged:15,unindexed:[15,14],expected:{'1023년':22,'1024년':25},sources:{'1023년':14,'1024년':15},reward:'왕립 길드 인장',success:'두 해의 통행료와 정확한 출처가 확인되었네. 기록의 수호자라는 이름에 걸맞군!',fail:'두 연도, 같은 대상, 같은 지표를 모두 대조해 주게.'}
 ];
 const modes=[['line','행·문장'],['manual','직접 분할'],['fixed','고정 길이'],['whole','한 문서'],['paired','문단 묶기']];
 const groups=[['body','본문'],['head','표 머리글'],['meta','서지 정보'],['drop','제외']];
 const doc=i=>pages.find(p=>p.i===+i);
 const task=id=>tasks.find(m=>m.id===id);
 function tiles(i){
  const p=doc(i);if(!p)return [];
  return [{id:'n',text:'길드 사본 ◆ 원정 기록 무단 전재 금지',kind:'drop'},{id:'t',text:p.title,kind:'body'},
   {id:'m',text:p.year+'년 · p.'+p.page,kind:'meta'},...p.body.map((text,j)=>({id:'b'+j,text,kind:p.table&&j===0?'head':'body'}))];
 }
 function prepared(i,good=false){
  return {assign:good?Object.fromEntries(tiles(i).map(x=>[x.id,x.kind])):{},mode:good?'line':'fixed',size:24,over:0,cuts:[],rev:0};
 }
 function parse(i,d){
  const ts=tiles(i),take=k=>ts.filter(x=>d.assign[x.id]===k).map(x=>x.text);
  const headers=take('head'),meta=take('meta').map(x=>x.match(/^(\d{4})년 · p\.(\d+)$/)).find(Boolean);
  const lines=take('body').map(t=>headers.length&&t.includes(' | ')?headers.join(' · ')+' | '+t:t);
  return {lines,text:lines.join('\n'),page:meta?+meta[2]:null,year:meta?+meta[1]:null,unassigned:ts.filter(t=>!d.assign[t.id]).length};
 }
 function chunks(i,d){
  const p=doc(i),parsed=parse(i,d),t=parsed.text;let parts=[];
  if(!t.trim())return [];
  if(d.mode==='line')parts=parsed.lines;
  else if(d.mode==='whole')parts=[t];
  else if(d.mode==='paired'){for(let j=0;j<parsed.lines.length;j+=2)parts.push(parsed.lines.slice(j,j+2).join('\n'))}
  else if(d.mode==='manual'){
   let pts=[0,...new Set(d.cuts.filter(n=>Number.isInteger(n)&&n>0&&n<t.length))].sort((a,b)=>a-b);pts.push(t.length);
   parts=pts.slice(1).map((x,j)=>t.slice(pts[j],x));
  }else{
   const size=Math.max(12,Math.min(120,+d.size||24)),over=Math.max(0,Math.min(size-1,+d.over||0));
   for(let j=0;j<t.length;j+=size-over){parts.push(t.slice(j,j+size));if(j+size>=t.length)break}
  }
  return parts.map(x=>x.trim()).filter(Boolean).map((text,n)=>({i:p.i,id:p.i+'-'+n,title:p.title,text,page:parsed.page,year:parsed.year}));
 }
 function make(id,tools={}){
  const m=task(id),draft={},index={};
  for(const i of m.docs){
   draft[i]=prepared(i,i!==m.damaged);
   if(!(m.unindexed||[m.damaged]).includes(i))index[i]={rev:0,rows:Satchel.prototypeArchiveIndex(chunks(i,draft[i]))};
  }
  return {stage:'parse',focus:m.damaged,docs:[...m.docs],draft,index,mode:'body',map:null,hint:0,tools:{...tools},cap:tools.storage?22:CAP};
 }
 const rows=w=>Object.values(w.index).flatMap(x=>x.rows);
 const pending=(w,i)=>!w.index[i]||w.index[i].rev!==w.draft[i].rev;
 function mutate(w,i,key,value){
  const d=w.draft[i];if(!d)return false;
  if(key==='assign'){
   const [id,group]=value;if(!tiles(i).some(t=>t.id===id)||!groups.some(g=>g[0]===group)&&group!==null)return false;
   if(group===null)delete d.assign[id];else d.assign[id]=group;
   d.cuts=[];
  }else if(key==='mode'){if(!modes.some(x=>x[0]===value)||value==='paired'&&!w.tools?.split)return false;d.mode=value}
  else if(key==='size'){d.size=Math.max(12,Math.min(120,Math.round(+value||24)));d.over=Math.min(d.over,d.size-1)}
  else if(key==='over')d.over=Math.max(0,Math.min(d.size-1,Math.round(+value||0)));
  else if(key==='cut'){const n=+value;if(!Number.isInteger(n)||n<=0||n>=parse(i,d).text.length)return false;d.cuts=d.cuts.includes(n)?d.cuts.filter(x=>x!==n):[...d.cuts,n].sort((a,b)=>a-b)}
  else return false;
  d.rev++;return true;
 }
 function register(w,i){
  if(!w.draft[i])return {error:'원본을 선택하세요.'};
  const cs=chunks(i,w.draft[i]);if(!cs.length)return {error:'보관할 기록이 없습니다. 먼저 문서를 복원하세요.'};
  const n=rows(w).length-(w.index[i]?.rows.length||0)+cs.length;
  if(n>(w.cap||CAP))return {error:'보관소 용량 '+(w.cap||CAP)+'칸을 초과합니다. 분할 방식을 바꾸거나 등록된 기록을 정리하세요.'};
  w.index[i]={rev:w.draft[i].rev,rows:Satchel.prototypeArchiveIndex(cs)};return {ok:true};
 }
 function remove(w,i){if(!w.index[i])return false;delete w.index[i];return true}
 function search(w,config){return Satchel.prototypeArchiveSearch(rows(w),config)}
 const budget=(m,selected)=>{const b=Satchel.prototypeBudget(m.question),context=selected.reduce((a,r)=>a+(r.weight??Satchel.prototypeWeight(r)),0),used=b.fixed+context;return {...b,context,used,left:b.capacity-used}};
 const factData=(m,records)=>{
  if(m.type==='rules'||m.type==='moon'||m.type==='fees'){
   const patterns=m.type==='rules'?[['장비',/얼음 동굴 필수 장비는 ([^.]+?)다\./g],['입구',/얼음 동굴 입구 조건은 ([^.]+?)이다\./g]]:m.type==='moon'?[['조건',/붉은 달 유적 입장 조건은 ([^.]+?)이다\./g],['대상',/붉은 달 유적 입장 대상은 ([^.]+?)다\./g]]:[['1023년',/1023년 얼음 동굴 \| 통행료 \| 성인 \| (\d+)G/g],['1024년',/1024년 얼음 동굴 \| 통행료 \| 성인 \| (\d+)G/g]];
   return records.flatMap(r=>patterns.flatMap(([key,pattern])=>[...r.text.matchAll(pattern)].map(x=>({key,value:m.type==='fees'?+x[1]:x[1],r}))));
  }
  const pattern=m.type==='absence'?/안개 탑 새 암호는 (기록하지 않았다|[^\s]+ [^\s]+이다)/g:m.type==='success-rate'?/1024년 항구 \| 원정 성공률 \| (동항|서항) \| (\d+)%/g:/1024년 항구 \| 화물 도착률 \| (동항|서항) \| (\d+)%/g;
  const all=[];
  for(const r of records)for(const x of r.text.matchAll(pattern))all.push({key:m.type==='absence'?'암호':x[1],value:m.type==='absence'?x[1]:+x[2],r});
  return all;
 };
 const expected=m=>m.expected|| (m.type==='absence'?{'암호':'기록하지 않았다'}:m.type==='success-rate'?{'동항':86,'서항':71}:{'동항':65,'서항':94});
 const sourceFor=(m,k)=>m.sources?.[k]??m.damaged;
 function covers(m,recs){
  const fs=factData(m,recs),goal=expected(m);
  return Object.entries(goal).every(([k,v])=>fs.some(f=>f.key===k&&f.value===v&&f.r.i===sourceFor(m,k)));
 }
 function judge(s){
  const m=task(s.mission),r=s.run,w=r.archive,ctx=r.hits.filter(x=>r.packed.includes(x.id)),b=budget(m,ctx);
  const parsed=w.docs.map(i=>({i,text:parse(i,w.draft[i]).text}));
  const draft=w.docs.flatMap(i=>chunks(i,w.draft[i]));
  const parsedOK=covers(m,parsed),chunkOK=covers(m,draft),indexOK=covers(m,rows(w)),retrieved=covers(m,r.hits),included=covers(m,ctx);
  const fs=factData(m,ctx),keys=Object.keys(expected(m)),used=keys.map(k=>fs.find(f=>f.key===k)).filter(Boolean),complete=used.length===keys.length;
  const correct=complete&&used.every(f=>f.value===expected(m)[f.key]&&f.r.i===sourceFor(m,f.key));
  const cited=complete&&used.every(f=>Number.isInteger(f.r.page)&&Number.isInteger(f.r.year)&&f.r.page===doc(f.r.i).page&&f.r.year===doc(f.r.i).year);
  let answer='확인할 기록이 부족합니다. 답변을 보류합니다.';
  if(complete){if(m.type==='absence')answer=used[0].value==='기록하지 않았다'?'답변 보류 · 새 암호는 기록되지 않았습니다.':used[0].value;else if(m.type==='fees'){const a=used.find(x=>x.key==='1023년'),b=used.find(x=>x.key==='1024년');answer=a.value+'G → '+b.value+'G ('+(b.value>=a.value?'+':'')+(b.value-a.value)+'G)'}else if(m.expected)answer=used.map(f=>f.key+': '+f.value).join(' · ');else{const [a,b]=[...used].sort((x,y)=>y.value-x.value);answer=a.key+' '+a.value+'% − '+b.key+' '+b.value+'% = '+(a.value-b.value)+'%p'}}
  if(b.left<0)answer='전달 중단 · 가방 용량 초과';
  let reason=b.left<0?'capacity':'success';
  if(reason==='success'&&!retrieved){
   reason=!indexOK?(!parsedOK?'parsing':!chunkOK?'chunking':'index'):r.last?.filter&&rows(w).some(x=>Object.keys(expected(m)).some(k=>x.i===sourceFor(m,k))&&!x.year)?'citation':'retrieval';
  }else if(reason==='success'&&!included)reason='context';
  else if(reason==='success'&&!correct)reason='generation';
  else if(reason==='success'&&!cited)reason='citation';
  const win=reason==='success',sources=[...new Map(used.map(f=>[f.r.id,{id:f.r.id,title:f.r.title,page:f.r.page,year:f.r.year,quote:f.r.text,value:String(f.value)}])).values()];
  const waste=ctx.length-sources.length,spent=5-r.ap;
  return {win,grade:win?(waste===0&&spent<=3?2:1):0,reason,answer,retrieved,included,correct,cited,spent,budget:b,searches:r.searches,sources,candidates:r.hits.length,selected:ctx.length,waste,config:{...r.last},mission:m.id,parsedOK,chunkOK,indexOK};
 }
 const failures={
  parsing:['복원 기록에 질문의 핵심 정보가 온전히 남아 있지 않아요.','원본의 본문, 머리글, 서지 정보가 각각 어디에 배치되었는지 확인해 보세요.','표에서는 머리글을 데이터 행에 연결하고, 일반 문서는 대상과 사실을 함께 보존해야 해요.'],
  chunking:['문서는 복원되었지만 필요한 사실이 조각의 경계에서 끊겼어요.','대상과 필요한 사실, 조건 또는 수치가 같은 조각에 남았는지 확인해 보세요.','행 단위 분할이나 문맥을 보존하는 겹침을 실험해 보세요.'],
  index:['작업실에서 만든 기록이 현재 검색용 보관소에 반영되지 않았어요.','등록된 조각의 버전과 작업실의 현재 버전을 확인해 보세요.','등록 또는 갱신해야 검색 대상에 포함됩니다. 원본 수정은 자동으로 색인을 바꾸지 않아요.']
 };
 return {CAP,tasks,task,doc,tiles,groups,modes,make,parse,chunks,rows,pending,mutate,register,remove,search,budget,judge,failures};
})();