// 3.2.3 independent tactical and information mastery; 3.2.2 records retained. Challenge campaign and mastery ledger. Original 3.2.1 remains for in-progress saves.
const Expedition322=(()=>{
 const Old=Expedition321,MAX=6,CAP=180,spellNames=Old.spellNames;
 const cases=[
 {id:'silver',title:'은랑의 습격',target:'은빛 늑대',weak:'thunder',query:'은랑 취약',place:'은빛 숲 · 마을 외곽',tier:'입문',party:64,village:48,targets:[{name:'은빛 늑대',weak:'thunder',hp:88,pattern:['howl','charge','fang']}],brief:'올해의 약점 기록으로 토벌대를 지휘하시오. 빠르게 공격해도 되지만 마을과 대원을 지켜야 높은 평가를 받소.',reward:40,goals:[['search','조사 행동력 1 AP 이하',r=>r.prepSpent<=1,r=>r.prepSpent+' / 1 AP'],['party','대원 체력 50 이상',r=>r.party>=50,r=>r.party+' / 50 HP'],['village','방벽 42 이상 유지',r=>r.village>=42,r=>r.village+' / 42']]},
 {id:'frost',title:'설원 은랑의 역습',target:'서리 은랑',weak:'fire',query:'서리 은랑 취약',place:'서리 협곡 · 북문',tier:'초급',party:64,village:48,targets:[{name:'서리 은랑',weak:'fire',hp:96,armor:true,pattern:['armor','charge','fang']}],brief:'서리 은랑은 얼음 갑옷으로 마법을 막소. 갑옷을 두드려 검격으로 파괴한 후 약점을 공격하시오. 방벽과 대원도 살펴 주시오.',reward:35,goals:[['armor','1턴에 갑옷 파괴',r=>r.armorBrokenAt===1,r=>r.armorBrokenAt?'제'+r.armorBrokenAt+'턴':'미파괴'],['party','대원 체력 46 이상',r=>r.party>=46,r=>r.party+' / 46 HP'],['turn','5턴 이내 토벌',r=>r.turn<=5,r=>r.turn+' / 5턴']]},
 {id:'pack',title:'은랑 무리의 포위',target:'북부 은랑 · 붉은 은랑',weak:'ice',query:'북부 은랑 붉은 은랑 약점',place:'은빛 숲 · 교역로',tier:'중급',party:68,village:48,targets:[{name:'북부 은랑',weak:'ice',hp:49,pattern:['charge','fang']},{name:'붉은 은랑',weak:'thunder',hp:50,pattern:['howl','charge']}],brief:'두 개체가 차례로 마을을 습격합니다. 각각의 최신 약점을 조사하여 근거를 두 장 이상 준비하세요. 첫 개체를 쓰러뜨려도 마력은 회복되지 않습니다.',reward:45,goals:[['charge','돌진 차단 1회 이상',r=>r.interrupts>=1,r=>r.interrupts+'회'],['search','조사 행동력 2 AP 이하',r=>r.prepSpent<=2,r=>r.prepSpent+' / 2 AP'],['village','방벽 42 이상 유지',r=>r.village>=42,r=>r.village+' / 42']]},
 {id:'audit',title:'오염된 왕실 도감',target:'안개 은랑',weak:'ice',query:'안개 은랑 약점 인장',place:'안개 숲 · 왕실 초소',tier:'상급',party:64,village:48,targets:[{name:'안개 은랑',weak:'ice',hp:98,pattern:['mist','charge','fang']}],brief:'같은 해에 발행된 보고서의 약점이 서로 다릅니다. 왕실 인장 대조표에서 유효한 문서와 쪽수를 확인하고 해당 원문을 함께 전달하세요.',reward:55,goals:[['mist','환영 습격 방벽 피해 3 이하 1회',r=>r.mistProtected>=1,r=>r.mistProtected+'회'],['village','방벽 34 이상 유지',r=>r.village>=34,r=>r.village+' / 34'],['search','조사 행동력 3 AP 이하',r=>r.prepSpent<=3,r=>r.prepSpent+' / 3 AP']]}
 ];
 const moves={...Old.moves,armor:{name:'얼음 갑옷',party:12,village:7,hint:'갑옷을 세웁니다. 검격으로 부술 수 있습니다.'},mist:{name:'환영 습격',party:9,village:17,hint:'환영 속에서는 공격이 약화됩니다. 방벽으로 가짜 모습을 가려내세요.'}};
 const skills=[...Old.skills,{id:'supply',name:'보급 전술',desc:'마력 +2 · AP 2',mana:0}];
 const get=s=>s.expedition?.run;
 const current=r=>cases.find(c=>c.id===r?.caseId)||cases[0];
 const target=r=>current(r).targets[r.phase||0]||current(r).targets[0];
 const legacy=r=>!!r&&r.ruleVersion!==2;
 const active=s=>!!get(s)&&get(s).stage!=='report';
 const rankValue={B:1,A:2,S:3};
 function state(s){
  const e=s.expedition??={version:2,attempts:0,run:null,completed:0};
  e.version=3;e.records??={};e.recovery??={};e.bonusGold??=0;e.bonusRep??=0;
  for(const c of cases)e.records[c.id]??={attempts:0,cleared:false,best:null,claimed:false};
  // Prior medals/history unlock the same routes but do not invent a new score.
  if(s.medals.now)e.records.silver.cleared=true;
  for(const x of s.history||[])if(x.campaign&&x.win&&e.records[x.caseId]){
    const z=e.records[x.caseId];z.cleared=true;if(!x.challengeRank)z.legacyClear=true;
  }
  if(e.records.silver.cleared)e.records.silver.claimed=true;
  return e;
 }
 const record=(s,id)=>state(s).records[id];
 const mastered=s=>cases.filter(c=>{const z=record(s,c.id);return z.best?.rank==='S'||z.tacticalBest?.rank==='S'}).length;
 const dualMastered=s=>cases.filter(c=>record(s,c.id).dualMastered).length;
 const unlocked=(s,id)=>{const i=cases.findIndex(c=>c.id===id);return i===0||(i>0&&record(s,cases[i-1].id).cleared)};
 const cleared=s=>cases.filter(c=>record(s,c.id).cleared).length;
 function board(s){state(s).showBoard=true;s.view='expedition';return {ok:true}}
 function enter(s){state(s);if(active(s)){state(s).showBoard=false;s.view='expedition';return {ok:true}}return board(s)}
 function makeIndex(c){
  const doc=(i,id,title,year,page,text)=>({i,id,title,year,page,text});
  let raw;
  if(c.id==='silver')raw=Satchel.prototypePages().slice(0,3).flatMap(p=>[p.title,...p.body].map((text,n)=>doc(p.i,p.i+'-'+n,p.title,p.year,p.page,text)));
  if(c.id==='frost')raw=[
    doc(0,'f-old','지난해 북부 도감',1023,4,'서리 은랑 약점은 번개 마법이다.'),
    doc(1,'f-real','1024년 설원 생태 보고',1024,32,'서리 은랑 약점은 화염 마법이다.'),
    doc(1,'f-armor','1024년 설원 생태 보고',1024,33,'서리 은랑의 얼음 갑옷은 검격으로 깨진다.'),
    doc(2,'f-silver','은빛 숲 토벌 기록',1024,8,'은빛 늑대 약점은 번개 마법이다.'),
    doc(3,'f-rumor','북문 상인 소문',1024,14,'서리 은랑은 북문에서 발견되었다. 얼음 마법으로 통로를 열었다.')];
  if(c.id==='pack')raw=[
    doc(0,'p-north','북부 교역로 조사',1024,43,'북부 은랑 약점은 얼음 마법이다.'),
    doc(1,'p-red','붉은 숲 순찰 일지',1024,44,'붉은 은랑 약점은 번개 마법이다.'),
    doc(2,'p-old','구판 북부 관측',1023,11,'북부 은랑 약점은 화염 마법이다.'),
    doc(3,'p-old2','구판 붉은 숲 관측',1023,12,'붉은 은랑 약점은 얼음 마법이다.'),
    doc(4,'p-note','경비대 통행록',1024,45,'북부 은랑과 붉은 은랑이 교역로를 배회한다.')];
  if(c.id==='audit')raw=[
    doc(0,'a-fake','모조 왕실 보고서',1024,50,'안개 은랑 약점은 화염 마법이다.'),
    doc(1,'a-real','왕실 조사 보고서',1024,51,'안개 은랑 약점은 얼음 마법이다.'),
    doc(2,'a-cert','왕실 인장 대조표',1024,52,'안개 은랑 인장 확인: 왕실 조사 보고서 p.51 유효. 모조 보고서 p.50 무효.'),
    doc(3,'a-old','옛 안개 숲 도감',1023,13,'안개 은랑 약점은 번개 마법이다.'),
    doc(4,'a-note','안개 숲 순찰록',1024,53,'안개 은랑은 환영으로 마을을 공격한다.')];
  return Satchel.prototypeArchiveIndex(raw);
 }
 function choose(s,id){
  const e=state(s);if(active(s))return {error:'진행 중인 원정을 먼저 완료하거나 철수하세요.'};
  if(!unlocked(s,id))return {error:'이전 원정의 검증된 승리가 필요합니다.'};const c=cases.find(x=>x.id===id);if(!c)return {error:'없는 원정입니다.'};
  const carry=e.recovery[id];delete e.recovery[id];e.attempts++;e.records[id].attempts++;e.showBoard=false;s.view='expedition';
  const t=c.targets[0],r=e.run={ruleVersion:2,masteryVersion:1,promptPolicy:'grounded',searchTrace:[],caseId:id,stage:'brief',number:e.attempts,phase:0,phaseTurn:0,ap:MAX,party:carry?.party??c.party,village:carry?.village??c.village,maxParty:c.party,maxVillage:c.village,hp:t.hp,maxHp:t.hp,armor:!!t.armor,armorBrokenAt:0,mana:6,turn:0,config:{query:c.query,method:0,k:3,filter:0,min:10,rerank:false},index:makeIndex(c),library:[],hits:[],packed:[],scouted:false,searches:0,prepSpent:0,advice:null,logs:[],fx:null,after:null,result:null,branch:carry?.branch||'',usedMagic:[],usedBy:{},support:0,lastAction:null,interrupts:0,mistProtected:0,supplyUnlocked:mastered(s)>=2,ward:carry?.ward||0,mistRevealed:false};
  if(carry?.clue){const a=c.targets[0];r.index.push(...Satchel.prototypeArchiveIndex([{i:10,id:'rescue-note',title:'구조대 현장 보고',year:1024,page:61,text:c.id==='audit'?'안개 은랑 관련 왕실 인장 대조표에서 조사 보고서 p.51을 확인할 수 있다.':a.name+' 약점은 '+spellNames[a.weak]+'이다.'}]))}
  return {ok:true};
 }
 // Guided mode is presentation and a sensible starting query; normal rules and rewards still apply.
 function intro(s){
  const existing=get(s);if(active(s)){if(existing?.guided){state(s).showBoard=false;s.view='expedition';return {ok:true}}return {error:'진행 중인 원정을 먼저 완료하세요.'};}
  const v=choose(s,'silver');if(v.ok){const r=get(s);r.guided=true;r.config={query:'은빛 늑대 약점',method:0,k:3,filter:0,min:10,rerank:false};s.guidedJourney=true;s.onboardingDismissed=false;}return v;
 }
 function guideOff(s){const r=get(s);if(!r?.guided)return {error:'안내 중인 원정이 없습니다.'};r.guided=false;s.onboardingDismissed=true;s.guidedJourney=false;return {ok:true};}
 function guideReset(s){const r=get(s);if(!r?.guided||r.stage!=='plan'||r.ap>0)return {error:'행동력을 모두 사용한 입문 조사에서만 재정비할 수 있습니다.'};state(s).run=null;const v=intro(s);if(v.ok)start(s);return v;}
 function guideQuery(s){const r=get(s);if(!r?.guided||r.stage!=='plan')return {error:'조사 중에만 검색어를 추천할 수 있습니다.'};r.config={...r.config,query:'은빛 늑대 약점',method:0,k:3,filter:0,rerank:false,min:10};return {ok:true};}
 function next(s){const r=get(s);if(!r||r.stage!=='report')return {error:'현재 원정을 마무리하세요.'};return r.guided&&!r.result?.win?intro(s):choose(s,r.caseId)}
 const price=Old.price,config=Old.config;
 const selected=r=>r.packed.map(id=>r.library.find(x=>x.id===id)).filter(Boolean);
 // Separate budgeting for introductory and multi-evidence contracts.
 function budget(r){
  if(legacy(r))return Old.budget(r);
  const b=Satchel.prototypeBudget('올해 '+current(r).target+' 약점 및 전투 작전'),capacity=['pack','audit'].includes(r.caseId)?180:145,context=selected(r).reduce((n,x)=>n+x.weight,0),used=b.fixed+context;return {...b,capacity,context,used,left:capacity-used};
 }
 const push=(r,t)=>{r.logs.unshift(t);r.logs=r.logs.slice(0,30)};
 function start(s){return Old.start(s)}
 function search(s,draft){
 const r=get(s),v=Old.search(s,draft);
 if(v.ok&&r.masteryVersion){(r.searchTrace??=[]).push({config:{...r.config},ids:r.hits.map(x=>x.id),cost:price(r.config)});}
 return v;
 }
 function toggle(s,id){return Old.toggle(s,id)}
 function scout(s){
  const r=get(s);if(legacy(r))return Old.scout(s);
  if(r?.stage!=='plan'||r.scouted)return {error:'정찰은 출정 전에 한 번만 가능합니다.'};
  if(r.ap<2)return {error:'정찰에는 2 AP가 필요합니다.'};
  const c=current(r),t=c.targets[0];r.ap-=2;r.prepSpent+=2;r.scouted=true;
  const row=c.id==='audit'?{i:9,id:'scout',title:'현장 목격 기록',year:1024,page:41,text:'안개 은랑은 환영으로 마을을 공격한다. 왕실 인장 대조표에서 원본을 확인할 수 있다.'}:{i:9,id:'scout',title:'오늘의 현장 관측 일지',year:1024,page:41,text:t.name+' 약점은 '+spellNames[t.weak]+'이다.'};
  r.index.push(...Satchel.prototypeArchiveIndex([row]));push(r,'정찰 기록이 색인에 추가되었습니다. 검색으로 확인하세요.');return {ok:true};
 }
 // Prompt policy is a deterministic classroom reader, not a live LLM.
 function setPrompt(s,id){const r=get(s);if(!r?.masteryVersion||r.stage!=='plan'||!['first','grounded'].includes(id))return {error:'작전 준비에서만 지시문을 선택할 수 있습니다.'};r.promptPolicy=id;return {ok:true};}
 function fact(x,t){const m=x.text.match(new RegExp(t.name+' 약점은 (화염|번개|얼음) 마법이다'));return m?Object.keys(spellNames).find(k=>spellNames[k]===m[1]+' 마법'):null}
 function certificate(rows){return rows.find(x=>x.year===1024&&Number.isInteger(x.page)&&/왕실 조사 보고서 p\.51 유효/.test(x.text)&&/p\.50 무효/.test(x.text));}
 function trusted(x,t,c,rows){return x.year===1024&&Number.isInteger(x.page)&&fact(x,t)===t.weak&&(c.id!=='audit'||(x.page===51&&!!certificate(rows)));}
 function compose(r,rows,policy=r.promptPolicy){
 const c=current(r),orders={},cert=certificate(rows);
 for(const t of c.targets){
  let candidates=rows.filter(x=>fact(x,t));
  if(policy==='grounded'){
   candidates=candidates.filter(x=>x.year===1024&&Number.isInteger(x.page));
   if(c.id==='audit')candidates=cert?candidates.filter(x=>x.page===51):[];
   // Do not resolve contradictory current reports by magical access to ground truth.
   if(new Set(candidates.map(x=>fact(x,t))).size>1)candidates=[];
  }
  const x=candidates[0];if(x)orders[t.name]={spell:fact(x,t),source:source(x)};
 }
 const first=orders[c.targets[0].name],sources=Object.values(orders).map(x=>x.source);if(cert)sources.push(source(cert));
 const txt=c.targets.map(t=>t.name+': '+(orders[t.name]?spellNames[orders[t.name].spell]+' 제안':'근거 부족 · 보류')).join(' · ')+(c.id==='audit'?(cert?' · 인장 대조표 전달됨':' · 인장 대조표 미확보'):'');
 return {spell:first?.spell||null,source:first?.source||null,text:txt,orders,sources,cert:cert?source(cert):null};
 }
 function information(r){
  if(!r?.masteryVersion)return null;
  const c=current(r),hits=r.library,ctx=selected(r),a=r.advice||advice(r),b=budget(r);
  const requirements=c.targets.map(t=>({label:t.name+' 최신 약점',match:(x,rows)=>trusted(x,t,c,rows)}));
  // Audit certification is an independent evidence requirement; retrieving the
  // authentic report without the certificate still counts as finding that report.
  if(c.id==='audit'){requirements[0].match=x=>x.year===1024&&x.page===51&&fact(x,c.targets[0])===c.targets[0].weak;requirements.push({label:'원본 인장 대조표',match:x=>!!certificate([x])});}
  const covered=rows=>requirements.map(q=>rows.some(x=>q.match(x,rows)));
  const found=covered(hits),included=covered(ctx),index=covered(r.index),ratio=a=>a.filter(Boolean).length/a.length;
  const relevantCount=ctx.filter(x=>requirements.some(q=>q.match(x,ctx))).length;
  // Only one passage per required fact is needed. Redundant copies cost context.
  const useful=Math.min(relevantCount,included.filter(Boolean).length);
  const precision=ctx.length?useful/ctx.length:0;
  const answerChecks=c.targets.map(t=>a.orders?.[t.name]?.spell===t.weak);
  const citationChecks=c.targets.map(t=>{const o=a.orders?.[t.name];return !!o&&ctx.some(x=>x.id===o.source.id&&trusted(x,t,c,ctx));});
  const generated=ratio(answerChecks),cited=ratio(citationChecks),complete=ratio(included)===1&&generated===1&&cited===1&&b.left>=0;
  const stages=[
   {id:'index',label:'색인 · VectorStore',ok:ratio(index)===1,detail:index.filter(Boolean).length+'/'+requirements.length+' 필수 근거가 색인에 존재'},
   {id:'retrieval',label:'검색 · Retriever',ok:ratio(found)===1,detail:found.filter(Boolean).length+'/'+requirements.length+' 필수 근거 확보'},
   {id:'context',label:'근거 구성 · Context',ok:ratio(included)===1&&b.left>=0,detail:included.filter(Boolean).length+'/'+requirements.length+' 필수 근거 전달 · '+b.used+'/'+b.capacity+'칸'},
   {id:'generation',label:'답변 · Prompt / Reader',ok:generated===1,detail:answerChecks.filter(Boolean).length+'/'+answerChecks.length+' 올바른 약점 제안'},
   {id:'citation',label:'출처 · 검증',ok:cited===1,detail:citationChecks.filter(Boolean).length+'/'+citationChecks.length+' 유효 출처 확인'},
   {id:'efficiency',label:'Context 효율',ok:precision===1&&ctx.length>0,detail:useful+'/'+ctx.length+' 필요한 근거 · '+Math.round(precision*100)+'%'}
  ];
  // Search AP is a real battle resource; no arbitrary method-specific S gate.
  const score=Math.round(25*ratio(found)+25*ratio(included)+20*generated+15*cited+15*precision);
  const rank=complete?(precision===1?'S':'A'):score>=55?'B':score>=25?'C':'D';
  const first=stages.find(z=>!z.ok),missing= requirements.filter((_,i)=>!included[i]).map(q=>q.label);
  const tips={index:'색인에 필요한 기록이 없습니다. 현장 정찰 또는 보관소 복원을 검토하세요.',retrieval:'필수 기록이 검색 후보에 없습니다. 검색어, 연도 필터, Top-K 또는 탐색 방식을 바꿔 보세요.',context:'찾은 기록 중 필요한 근거가 빠졌거나 용량이 부족합니다. 가방 구성을 확인하세요.',generation:'전달한 기록에서 작전이 정확하게 도출되지 않았습니다. 충돌하는 기록과 지시문을 확인하세요.',citation:'답변이 맞더라도 원본·연도·쪽수의 뒷받침이 필요합니다.',efficiency:'이미 확보한 근거의 중복 또는 작전에 필요하지 않은 기록을 줄여 보세요.'};
  return {score,rank,complete,stages,found:ratio(found)===1,included:ratio(included)===1,generated:generated===1,cited:cited===1,precision:Math.round(precision*100),useful,selected:ctx.length,missing,reason:first?.id||'success',tip:first?tips[first.id]:'필수 근거를 모두 찾아 간결하고 검증된 작전을 도출했습니다.'};
 }
 const source=x=>({id:x.id,title:x.title,year:x.year,page:x.page,quote:x.text,value:x.text});
 function advice(r){
  if(legacy(r))return Old.advice(r);
  const c=current(r),b=budget(r),rows=selected(r),orders={};
  if(b.left<0)return {spell:null,text:'가방 용량 초과 · 근거를 줄이세요.',source:null,sources:[],orders};
  if(r.masteryVersion)return compose(r,rows);
  for(const t of c.targets){
   for(const x of rows){
    const match=x.text.match(new RegExp(t.name+' 약점은 (화염|번개|얼음) 마법이다'));
    if(!match)continue;const spell=Object.keys(spellNames).find(k=>spellNames[k]===match[1]+' 마법');
    orders[t.name]={spell,source:source(x)};break;
   }
  }
  const cert=rows.find(x=>x.id==='a-cert'),first=orders[c.targets[0].name],sources=Object.values(orders).map(x=>x.source);if(cert)sources.push(source(cert));
  const text=c.targets.map(t=>t.name+': '+(orders[t.name]?spellNames[orders[t.name].spell]+' 제안':'근거 부족 · 보류')).join(' · ')+(c.id==='audit'?(cert?' · 인장 대조표 전달됨':' · 인장 대조표 미확보'):'');
  return {spell:first?.spell||null,source:first?.source||null,text,orders,sources,cert:cert?source(cert):null};
 }
 function currentOrder(r){if(legacy(r))return r.advice||{};return r.advice?.orders?.[target(r).name]||{}}
 function verifiedOrder(r,t){
  const o=r.advice?.orders?.[t.name];if(r.masteryVersion)return !!o&&selected(r).some(x=>x.id===o.source.id&&trusted(x,t,current(r),selected(r)));return !!(o?.source&&o.spell===t.weak&&o.source.year===1024&&Number.isInteger(o.source.page)&&(r.caseId!=='audit'||(o.source.id==='a-real'&&r.advice.cert?.id==='a-cert')));
 }
 function validProof(r){
  if(legacy(r))return Old.validProof(r);
  return current(r).targets.every(t=>verifiedOrder(r,t)&&r.usedBy[t.name]?.includes(t.weak));
 }
 function launch(s){
  const r=get(s);if(legacy(r))return Old.launch(s);if(r?.stage!=='plan')return {error:'작전 준비를 마쳐 주세요.'};
  if(budget(r).left<0)return {error:'가방 용량을 초과했습니다.'};r.advice=advice(r);r.stage='battle';r.fx={id:'start',turn:0,label:'전투 개시'};push(r,'토벌대가 전장에 도착했습니다.');return {ok:true};
 }
 function enemyMove(r){if(legacy(r))return Old.enemyMove(r);const p=target(r).pattern;const key=p[r.phaseTurn%p.length];return moves[key==='armor'&&!r.armor?'howl':key]}
 function skillCost(r,id){if(legacy(r))return Old.skillCost(r,id);const k=skills.find(x=>x.id===id);return (k?.mana||0)+(spellNames[id]&&r.lastAction===id?1:0)}
 function canSkill(r,id){if(legacy(r))return Old.canSkill(r,id);return r.stage==='battle'&&skills.some(k=>k.id===id)&&r.mana>=skillCost(r,id)&&(id!=='aid'||r.ap>0)&&(id!=='supply'||(r.supplyUnlocked&&r.ap>=2))}
 function act(s,id){
  const r=get(s);if(legacy(r))return Old.act(s,id);if(!r||!canSkill(r,id))return {error:'현재 사용할 수 없는 기술입니다.'};
  const c=current(r),t=target(r),k=skills.find(x=>x.id===id),move=enemyMove(r),o=currentOrder(r);let damage=0,incoming=move.party,loss=move.village,focused=false,weak=false,interrupt=false,breakArmor=false,blocked=false,phaseClear=false;
  r.mana-=skillCost(r,id);r.lastAction=id;
  if(spellNames[id]){
   weak=id===t.weak;focused=o.spell===id&&!!o.source&&(!r.masteryVersion||verifiedOrder(r,t));
   damage=(weak?31:8)+(focused?7:0);
   r.usedMagic.push(id);
   if(r.armor||(r.caseId==='audit'&&move===moves.mist&&!r.mistRevealed)){damage=Math.min(damage,8);blocked=true;weak=false}
   if(weak)(r.usedBy[t.name]??=[]).push(id);
   if(weak){incoming=Math.max(0,incoming-8);loss=Math.max(0,loss-4);
    if((move===moves.charge&&focused)||(move===moves.mist&&verifiedOrder(r,t))){incoming=0;loss=0;interrupt=true;if(move===moves.charge)r.interrupts++}
   }
  }else if(id==='strike'){
   damage=13;if(r.armor){r.armor=false;damage=20;breakArmor=true;if(!r.armorBrokenAt)r.armorBrokenAt=r.turn+1;incoming=Math.ceil(incoming*.5);loss=Math.ceil(loss*.5)}
  }else if(id==='guard'){incoming=Math.ceil(incoming*.24);loss=move===moves.mist?Math.floor(loss*.18):Math.ceil(loss*.20);r.mana=Math.min(6,r.mana+1);if(move===moves.mist){r.mistRevealed=true;push(r,'방벽으로 환영을 가려내 실제 개체를 확인했습니다.')}}
  else if(id==='aid'){r.ap--;r.support++;r.party=Math.min(r.maxParty,r.party+20);incoming=Math.ceil(incoming*.6);loss=Math.ceil(loss*.6)}
  else if(id==='supply'){r.ap-=2;r.support++;r.mana=Math.min(6,r.mana+2);incoming=Math.ceil(incoming*.45);loss=Math.ceil(loss*.45)}
  r.turn++;r.phaseTurn++;r.hp=Math.max(0,r.hp-damage);
  if(r.hp===0){incoming=0;loss=0;phaseClear=r.phase+1<c.targets.length}
  if(r.ward&&loss>0){loss=Math.max(0,loss-6);r.ward=0;push(r,'예비 방벽이 마을 피해 6을 흡수했습니다.')}
  if(move===moves.mist&&loss<=3)r.mistProtected++;
  r.party=Math.max(0,r.party-incoming);r.village=Math.max(0,r.village-loss);
  r.fx={id,turn:r.turn,label:k.name,damage,incoming,loss,weak,focused,enemy:move.name,interrupt,breakArmor,blocked,phaseClear};
  push(r,k.name+(damage?' · '+t.name+' 피해 '+damage:'')+(weak?' · 약점 적중!':'')+(breakArmor?' · 얼음 갑옷 파괴!':'')+(blocked?' · 갑옷에 막힘':'')+(interrupt?' · 공격 차단':'')+(incoming?' · 대원 피해 '+incoming:''));
  if(r.hp===0){
   if(phaseClear){r.phase++;r.phaseTurn=0;const next=target(r);r.hp=r.maxHp=next.hp;r.armor=!!next.armor;push(r,t.name+' 저지! '+next.name+' 출현. 남은 마력으로 대응하세요.');return {ok:true}}
   finish(s,validProof(r)?'victory':'unverified');return {ok:true}
  }
  if(!r.party||!r.village||r.turn>=9){r.stage='aftermath';r.cause=!r.party?'대원 전투 불능':!r.village?'방벽 붕괴':'장기전으로 토벌 중단';push(r,r.cause);return {ok:true}}
  return {ok:true};
 }
 function retreat(s){return Old.retreat(s)}
 function recover(s,id){
  const r=get(s);if(legacy(r))return Old.recover(s,id);if(r?.stage!=='aftermath'||!['rescue','defend'].includes(id))return {error:'후속 작전을 선택하세요.'};
  const c=current(r);
  r.after=id==='rescue'?{id,title:'구조대 파견',description:'구조대가 새 현장 기록을 확보했습니다. 다음 원정의 색인에 추가되지만 방벽은 약합니다.',carry:{party:c.party,village:c.village-12,branch:'구조대 귀환 · 새 현장 기록 색인',clue:true}}:{id,title:'마을 방어',description:'예비 방벽이 다음 원정에서 최초 방벽 피해를 6 흡수합니다. 대신 대원의 회복이 늦어졌습니다.',carry:{party:c.party-14,village:c.village,branch:'마을 수비 · 예비 방벽',ward:1}};
  state(s).recovery[c.id]=r.after.carry;finish(s,'failed');return {ok:true};
 }
 function goals(r){if(legacy(r))return [];return current(r).goals.map(([id,label,fn,progress])=>{if(r.masteryVersion&&id==='search'){const limit=r.caseId==='silver'?5:6;return {id:'tempo',label:limit+'턴 이내 토벌',ok:r.turn<=limit,actual:r.turn+' / '+limit+'턴'}}return {id,label,ok:!!fn(r),actual:progress(r)}})}
 function score(r,win){const g=goals(r),stars=win?g.filter(x=>x.ok).length:0,rank=win?(stars===3?'S':stars===2?'A':'B'):'—',points=win?40+15*stars+Math.round((5*r.party/r.maxParty+5*r.village/r.maxVillage+5*(r.masteryVersion?Math.min(1,r.mana/6):Math.min(1,r.ap/(MAX-1))))*10)/10:0;return {goals:g,stars,rank,points}}
 function better(a,b){if(!b)return true;return rankValue[a.rank]>rankValue[b.rank]||a.rank===b.rank&&(a.score>b.score||a.score===b.score&&(a.turn<b.turn||a.turn===b.turn&&a.prepSpent<b.prepSpent))}
 function finish(s,outcome){
  const r=get(s);if(r.result)return;const e=state(s),c=current(r),win=outcome==='victory',proof=validProof(r),b=budget(r),z=e.records[c.id],key=r.masteryVersion?'tacticalBest':'best',prior=z[key]?{...z[key]}:null,info=information(r),priorInfo=z.ragBest?{...z.ragBest}:null,masterBefore=mastered(s),repBefore=Guild32.reputation(s),had=!!s.medals.now,sc=score(r,win);
  let gold=0,first=false,improved=false,newSkill=false;
  if(win){
   first=!z.claimed;z.cleared=true;e.completed=(e.completed||0)+1;
   const rating={rank:sc.rank,score:sc.points,stars:sc.stars,turn:r.turn,prepSpent:r.prepSpent,party:r.party,village:r.village,ap:r.ap};
   if(better(rating,z[key])){z[key]=rating;improved=true}
   if(c.id==='silver'){if(r.guided)s.onboardingCompleted=true;if(!had)gold=40;s.medals.now=Math.max(s.medals.now||0,sc.rank==='S'?2:1)}
   else if(!z.claimed){e.bonusGold+=c.reward;e.bonusRep+=3;gold=c.reward}
   if(info?.rank==='S'&&sc.rank==='S')z.dualMastered=true;z.claimed=true;Guild32.addBond(s,0,'now');newSkill=masterBefore<2&&mastered(s)>=2;
  }
  if(info&&(!z.ragBest||info.score>z.ragBest.score||info.score===z.ragBest.score&&r.prepSpent<z.ragBest.prepSpent))z.ragBest={rank:info.rank,score:info.score,prepSpent:r.prepSpent,precision:info.precision};
  s.serial=(s.serial||0)+1;
  const result={mission:'now',caseId:c.id,campaign:true,challengeRank:sc.rank,score:sc.points,stars:sc.stars,goals:sc.goals,previous:prior,best:z[key]?{...z[key]}:null,information:info,previousInfo:priorInfo,bestInfo:z.ragBest?{...z.ragBest}:null,dualMastered:!!z.dualMastered,improved,first,newSkill,outcome,win,grade:win?(sc.rank==='S'?2:1):0,number:s.serial,reason:win?'success':outcome==='unverified'?(info?.reason==='success'?'application':info?.reason||'citation'):r.cause||'전투 실패',answer:r.advice?.text||'근거 부족 · 작전 제안 보류',sources:r.advice?.sources||[],correct:proof,cited:info?info.cited:!!r.advice?.sources.length,retrieved:info?info.found:r.library.length>0,included:info?info.included:r.packed.length>0,spent:MAX-r.ap,prepSpent:r.prepSpent,budget:b,searches:r.searches,selected:r.packed.length,gold,reputation:Guild32.reputation(s)-repBefore,rank:Guild32.rank(s),turn:r.turn,party:r.party,village:r.village};
  r.result=result;r.stage='report';s.history.unshift(result);s.history=s.history.slice(0,30);
 }
 return {MAX,CAP,cases,moves,skills,spellNames,state,get,current,target,legacy,active,board,enter,choose,next,record,mastered,dualMastered,cleared,unlocked,start,price,config,search,toggle,scout,budget,selected,advice,currentOrder,verifiedOrder,validProof,launch,enemyMove,skillCost,canSkill,act,retreat,recover,goals,score,setPrompt,information,compose,intro,guideOff,guideReset,guideQuery};
})();