// 3.2 · progression, spending, regional unlocks and specialist tools.
const Guild32=(()=>{
 'use strict';
 const ids=['now','past','compare','harbor','bell','cargo','frost','moon','royal'];
 const facilities=[
  {id:'split',name:'기록 공방',cost:60,need:'두 항구의 승부 완료',ready:s=>!!s.medals.harbor,desc:'문단 묶기 해금 · 인접한 두 줄을 한 청크로 묶는 추가 분할 방식',icon:2},
  {id:'stars',name:'별자리 관측소',cost:70,need:'은랑의 습격 완료',ready:s=>!!s.medals.now,desc:'검색 문턱 설정 해금 · 유사도 기준을 직접 조절해 누락과 잡음을 비교',icon:3},
  {id:'storage',name:'왕립 색인실',cost:90,need:'침묵의 종탑 완료',ready:s=>!!s.medals.bell,desc:'보관소 14 → 22조각 · 더 많은 실제 색인 스냅숏을 유지',icon:4},
  {id:'hall1',name:'숲빛 길드 재건',cost:100,need:'서로 다른 의뢰 2개 완료',ready:s=>done(s)>=2,desc:'낡은 접수처 복구 · 길드 배경 변경',icon:0},
  {id:'hall2',name:'왕립 대전당 재건',cost:130,need:'의뢰 6개 완료 및 숲빛 길드 재건',ready:s=>done(s)>=6&&has(s,'hall1'),desc:'왕실 문장을 단 대전당 · 길드 배경 변경',icon:6}
 ];
 const regions=[
  {id:'forest',title:'은빛 숲 · 길드 근교',desc:'검색과 판본 비교',ids:['now','past','compare'],art:'forest',need:'첫 의뢰',ready:()=>true},
  {id:'harbor',title:'항구 교역로',desc:'통계표를 복원하고 서로 다른 지표를 비교',ids:['harbor','cargo'],art:'harbor-view',need:'기록 작업실 첫 의뢰',ready:()=>true},
  {id:'tower',title:'안개 탑',desc:'오래된 기록과 근거 있는 답변 보류',ids:['bell'],art:'tower-view',need:'두 항구의 승부 완료',ready:s=>!!s.medals.harbor},
  {id:'frost',title:'서리 협곡',desc:'서로 다른 자료에 흩어진 장비와 통행 조건',ids:['frost'],art:'frost-view',need:'은랑의 습격 및 두 항구의 승부 완료',ready:s=>!!s.medals.now&&!!s.medals.harbor},
  {id:'moon',title:'적월 신전',desc:'현행 규정과 오래된 소문 검증',ids:['moon'],art:'archive',need:'서리 협곡 및 침묵의 종탑 완료',ready:s=>!!s.medals.frost&&!!s.medals.bell},
  {id:'royal',title:'왕도',desc:'두 해의 복수 문서와 지표 감사',ids:['royal'],art:'royal-view',need:'적월 신전 및 왕실 상단의 장부 완료',ready:s=>!!s.medals.moon&&!!s.medals.cargo}
 ];
 const specialists=[
  {i:0,title:'답변 초안 검토',stage:'bag',desc:'전달하려는 근거로 만들어진 답변 초안을 확인합니다. 정답 판정은 공개하지 않습니다.',ready:()=>true,need:'기본 동료'},
  {i:1,title:'자동 서지 추출',stage:'parse',desc:'선택한 원본에서 발행 연도와 쪽수 조각을 서지 칸에 배치합니다.',ready:()=>true,need:'기본 동료'},
  {i:2,title:'분할 결과 비교',stage:'chunk',desc:'현재 방식과 행별 분할의 조각 수, 평균 길이, 최대 길이를 비교합니다.',ready:s=>!!s.medals.harbor,need:'두 항구의 승부 완료'},
  {i:3,title:'동의어 확장',stage:'search',desc:'검색어의 별칭에 원본에서 사용할 수 있는 동의 표현을 더합니다.',ready:s=>!!s.medals.now,need:'은랑의 습격 완료'},
  {i:4,title:'색인 일괄 갱신',stage:'index',desc:'현재 문서와 수정된 등록 문서를 용량 확인 후 실제 색인에 반영합니다.',ready:s=>!!s.medals.harbor,need:'두 항구의 승부 완료'},
  {i:5,title:'현장 후보 재정렬',stage:'search',desc:'이미 가져온 후보만 추가 행동력 없이 한 번 재정렬합니다. 후보 누락은 복구하지 못합니다.',ready:()=>true,need:'기본 동료'},
  {i:6,title:'서지 감사',stage:'bag',desc:'담은 각 카드의 문서명, 페이지, 연도와 누락된 서지를 확인합니다.',ready:s=>!!s.medals.bell,need:'침묵의 종탑 완료'}
 ];
 function ensure(s){s.guild??={};s.guild.facilities=Array.isArray(s.guild.facilities)?s.guild.facilities.filter(id=>facilities.some(f=>f.id===id)):[];s.guild.facilities=[...new Set(s.guild.facilities)];s.guild.bonds??={};return s.guild}
 const done=s=>ids.filter(id=>s.medals[id]>0).length;
 const has=(s,id)=>ensure(s).facilities.includes(id);
 const tools=s=>({split:has(s,'split'),stars:has(s,'stars'),storage:has(s,'storage')});
 const wallet=s=>100+done(s)*40+(s.expedition?.bonusGold||0)-facilities.filter(f=>has(s,f.id)).reduce((n,f)=>n+f.cost,0);
 const reputation=s=>ids.reduce((a,id)=>a+(s.medals[id]>0?5:0)+(s.medals[id]===2?1:0),0)+(s.expedition?.bonusRep||0);
 const rank=s=>{let n=done(s);return n>=9?'SS':n>=8?'S':n>=7?'A':n>=6?'B':n>=4?'C':n>=2?'D':n>=1?'E':'F'};
 const hall=s=>has(s,'hall2')?2:has(s,'hall1')?1:0;
 const hallName=s=>['낡은 길드','숲빛 길드','왕립 대전당'][hall(s)];
 const region=id=>regions.find(x=>x.ids.includes(id));
 const canRegion=(s,id)=>!!region(id)?.ready(s);
 const available=(s,i)=>!!specialists.find(x=>x.i===+i)?.ready(s);
 const recommended=(s,id)=>{let i=({now:5,past:3,compare:6,harbor:1,bell:4,cargo:2,frost:3,moon:2,royal:6})[id]??0;return available(s,i)?i:0};
 const bonds=(s,i)=>[...new Set(ensure(s).bonds[i]||[])].filter(id=>ids.includes(id));
 const addBond=(s,i,id)=>{if(!available(s,i)||bonds(s,i).includes(id))return false;ensure(s).bonds[i]=[...bonds(s,i),id];return true};
 function sync(s){
  ensure(s);const r=s.run;
  if(r){if(!available(s,r.companion))r.companion=recommended(s,s.mission);if(r.supportUsed==null)r.supportUsed=false;
   if(r.archive){r.archive.tools=tools(s);r.archive.cap=r.archive.tools.storage?22:Archive31.CAP;}
  }
  return s;
 }
 function buy(s,id){
  const f=facilities.find(x=>x.id===id);
  if(!f||has(s,id)||!f.ready(s)||wallet(s)<f.cost)return false;
  ensure(s).facilities.push(id);sync(s);return true;
 }
 function choose(s,i){if(s.view!=='brief'||!available(s,i)||!s.run)return false;s.run.companion=+i;s.run.supportUsed=false;s.run.support=null;return true}
 const stage=s=>s.view==='prep'?s.run.archive?.stage:s.view;
 function report(s,message,lines=[]){s.run.supportUsed=true;s.run.support={message,lines,stage:stage(s)};return {ok:true,message}}
 const error=message=>({error:message});
 function ability(s){
  const r=s.run;if(!r||r.supportUsed)return error('이번 시도의 동료 지원을 이미 사용했습니다.');
  const p=specialists.find(x=>x.i===r.companion);
  if(!p||!available(s,p.i)||p.stage!==stage(s))return error('동료의 전문 작업 단계에서 사용할 수 있습니다.');
  if(p.i===0){
   if(!r.packed.length)return error('먼저 근거 카드를 담아 주세요.');
   const preview=Wolf.evaluate(s);return report(s,'현재 가방으로 작성한 답변 초안입니다. 검증 결과는 포함하지 않았습니다.',[preview.answer,...preview.sources.map(x=>x.title+' · '+(x.year&&x.page?x.year+'년 p.'+x.page:'서지 미확인'))]);
  }
  if(p.i===1){
   const w=r.archive,i=w.focus,d=w.draft[i];if(d.assign.m==='meta')return error('이 원본의 서지는 이미 추출되었습니다.');
   Archive31.mutate(w,i,'assign',['m','meta']);return report(s,'원본의 서지 정보를 추출했습니다. 검색용 보관소에는 갱신 후 반영됩니다.',[Archive31.doc(i).year+'년 · p.'+Archive31.doc(i).page]);
  }
  if(p.i===2){
   const w=r.archive,i=w.focus,d=w.draft[i],a=Archive31.chunks(i,d),b=Archive31.chunks(i,{...d,mode:'line'});
   if(!a.length)return error('먼저 문서를 복원해 주세요.');
   const summary=rows=>rows.length+'조각 · 평균 '+Math.round(rows.reduce((n,x)=>n+x.text.length,0)/Math.max(1,rows.length))+'자 · 최대 '+Math.max(0,...rows.map(x=>x.text.length))+'자';
   return report(s,'분할 방식을 비교했습니다. 어느 조각에 필요한 문맥이 남았는지 직접 확인하세요.',['현재: '+summary(a),'행·문장: '+summary(b)]);
  }
  if(p.i===3){
   let q=r.config.query;
   for(const [pattern,canonical] of [[/은랑|은빛 야수/,'은빛 늑대'],[/빙굴|얼어붙은 동굴/,'얼음 동굴'],[/적월 신전/,'붉은 달 유적'],[/준비물/,'장비'],[/출입/,'입장']])if(pattern.test(q)&&!q.includes(canonical))q+=' '+canonical;
   if(q===r.config.query)return error('현재 검색어에서 확장할 등록 별칭을 찾지 못했습니다.');
   r.config.query=q.slice(0,90);return report(s,'등록된 동의 표현을 검색어에 추가했습니다. 결과는 다음 탐색에서 비교하세요.',[r.config.query]);
  }
  if(p.i===4){
   const w=r.archive,targets=[...new Set([w.focus,...w.docs.filter(i=>w.index[i]&&Archive31.pending(w,i))])];
   const pending=targets.filter(i=>Archive31.pending(w,i)&&Archive31.chunks(i,w.draft[i]).length);
   if(!pending.length)return error('갱신할 수 있는 초안이 없습니다.');
   const next={...w,index:{...w.index}};for(const i of pending){const x=Archive31.register(next,i);if(x.error)return error('일괄 갱신 중단: '+x.error)}
   w.index=next.index;clearRetrieval(r);return report(s,pending.length+'권의 색인 스냅숏을 갱신했습니다.',pending.map(i=>Archive31.doc(i).title));
  }
  if(p.i===5){
   if(!r.last||r.hits.length<2)return error('먼저 두 개 이상의 후보를 탐색해 주세요.');
   if(r.last.rerank)return error('현재 후보에는 이미 재정렬이 적용되어 있습니다.');
   r.hits.sort((a,b)=>b.relevance-a.relevance);r.last={...r.last,rerank:true};return report(s,'같은 후보 안에서 순위만 변경했습니다. 새 문서는 추가되지 않았습니다.',r.hits.map((x,i)=>(i+1)+'위 · '+x.title));
  }
  if(p.i===6){
   const rows=Wolf.selected(s);if(!rows.length)return error('먼저 검수할 카드를 담아 주세요.');
   return report(s,'가방에 든 기록의 출처 목록입니다. 실제 주장을 뒷받침하는지는 원문과 직접 대조하세요.',rows.map(x=>x.title+' · '+(x.year&&x.page?x.year+'년 p.'+x.page:'서지 없음')));
  }
  return error('지원할 수 없는 단계입니다.');
 }
 function clearRetrieval(r){r.hits=[];r.packed=[];r.points=[];r.last=null;r.ranked=0;r.mapFocus=null}
 return {ids,facilities,regions,specialists,ensure,done,has,tools,wallet,reputation,rank,hall,hallName,region,canRegion,available,recommended,bonds,addBond,sync,buy,choose,stage,ability,clearRetrieval};
})();