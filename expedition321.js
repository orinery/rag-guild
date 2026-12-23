// Ver 3.2.1: independent turn-based Silver Wolf campaign, actual search and grounded orders.
const Expedition321=(()=>{
 'use strict';
 const MAX=6, CAP=145;
 const spellNames={fire:'화염 마법',thunder:'번개 마법',ice:'얼음 마법'};
 const cases=[
  {id:'silver',title:'은랑의 습격',target:'은빛 늑대',alias:'은랑',weak:'thunder',query:'은랑 취약',place:'은빛 숲 · 마을 외곽',hp:88,party:64,village:48,
   brief:'은랑이 마을 외곽에 나타났소. 지난해 도감과 최신 보고서가 서로 다르다네. 어떤 마법을 준비할지 결정해 주시오.',
   pattern:['howl','charge','fang'],scout:'은랑은 몸을 낮춘 뒤 마을 쪽으로 돌진한다.'},
  {id:'frost',title:'설원 은랑의 역습',target:'서리 은랑',alias:'서리 은랑',weak:'fire',query:'서리 은랑 취약',place:'서리 협곡 · 북문',hp:96,party:64,village:48,
   brief:'북문에 서리 은랑이 나타났소. 이전 토벌 때와 다른 개체라네. 옛 도감을 그대로 믿으면 안 되오.',
   pattern:['charge','fang','howl'],scout:'서리 은랑은 얼음 갑옷을 두르고 돌진한다.'}
 ];
 const moves={howl:{name:'위협의 포효',party:10,village:8,hint:'마을을 향해 울부짖습니다.'},charge:{name:'돌진',party:26,village:14,hint:'몸을 낮추고 돌진을 준비합니다.'},fang:{name:'송곳니',party:17,village:5,hint:'대원을 노리고 달려듭니다.'}};
 const skills=[
  {id:'thunder',name:'낙뢰',desc:'번개 마법 · MP 2',mana:2},
  {id:'fire',name:'화염구',desc:'화염 마법 · MP 2',mana:2},
  {id:'ice',name:'빙결탄',desc:'얼음 마법 · MP 2',mana:2},
  {id:'strike',name:'검격',desc:'일반 공격 · MP 0',mana:0},
  {id:'guard',name:'방벽',desc:'피해 감소 · MP +1',mana:0},
  {id:'aid',name:'응급 지원',desc:'대원 회복 · AP 1',mana:0}
 ];
 const get=s=>s.expedition?.run;
 const current=r=>cases.find(c=>c.id===r.caseId)||cases[0];
 const enemyMove=r=>moves[current(r).pattern[r.turn%current(r).pattern.length]];
 const state=s=>s.expedition??={version:1,attempts:0,run:null,completed:0};
 function active(s){return !!get(s)&&get(s).stage!=='report'}
 function newRun(s,chooseId,carry){
  const e=state(s),c=cases.find(x=>x.id===chooseId)||cases[0];
  e.attempts=(e.attempts||0)+1;
  e.run={caseId:c.id,stage:'brief',number:e.attempts,ap:MAX,party:carry?.party??c.party,village:carry?.village??c.village,maxParty:c.party,maxVillage:c.village,
   hp:c.hp,maxHp:c.hp,mana:6,turn:0,query:c.query,config:{query:c.query,method:0,k:3,filter:0,min:10,rerank:false},
   index:[],library:[],hits:[],packed:[],scouted:false,searches:0,prepSpent:0,advice:null,logs:[],fx:null,after:null,result:null,branch:carry?.branch||'',usedMagic:[],support:0,lastAction:null};
  e.run.index=makeIndex(c);s.view='expedition';return e.run;
 }
 function enter(s){if(!get(s))newRun(s);s.view='expedition';return {ok:true}}
 function next(s){
  const r=get(s);if(!r||r.stage!=='report')return {error:'현재 원정을 마무리하세요.'};
  const id=r.result?.win?cases[(cases.indexOf(current(r))+1)%cases.length].id:r.caseId;
  newRun(s,id,r.after?.carry);return {ok:true};
 }
 function makeIndex(c){
  let raw;
  if(c.id==='silver'){
   raw=Satchel.prototypePages().slice(0,3).flatMap(p=>[p.title,...p.body].map((text,n)=>({i:p.i,id:p.i+'-'+n,title:p.title,year:p.year,page:p.page,text})));
  }else{
   raw=[
    {i:0,id:'f-0',title:'지난해 북부 도감',year:1023,page:4,text:'서리 은랑 약점은 번개 마법이다.'},
    {i:1,id:'f-1',title:'1024년 설원 생태 보고',year:1024,page:32,text:'서리 은랑 약점은 화염 마법이다.'},
    {i:1,id:'f-2',title:'1024년 설원 생태 보고',year:1024,page:33,text:'서리 은랑은 얼음 갑옷을 두르고 이동한다.'},
    {i:2,id:'f-3',title:'은빛 숲 토벌 기록',year:1024,page:8,text:'은빛 늑대 약점은 번개 마법이다.'},
    {i:3,id:'f-4',title:'북문 상인 소문',year:1024,page:14,text:'서리 은랑은 북문에서 발견되었다. 얼음 마법으로 통로를 열었다.'}
   ];
  }
  return Satchel.prototypeArchiveIndex(raw);
 }
 function start(s){
  const r=get(s);if(r?.stage!=='brief')return {error:'의뢰를 먼저 수락하세요.'};r.stage='plan';return {ok:true};
 }
 function price(c){return [1,2,3][c.method]+(c.k>3?1:0)+(c.rerank?1:0)}
 function config(c,s){
  return {query:String(c.query??'').trim().slice(0,90),method:[0,1,2].includes(+c.method)?+c.method:0,k:[1,2,3,4,5].includes(+c.k)?+c.k:3,filter:[0,1023,1024].includes(+c.filter)?+c.filter:0,min:Guild32.has(s,'stars')&&Number.isFinite(+c.min)?Math.max(0,Math.min(100,+c.min)):10,rerank:!!c.rerank};
 }
 const push=(r,text)=>{r.logs.unshift(text);r.logs=r.logs.slice(0,24)};
 function search(s,draft){
  const r=get(s);if(r?.stage!=='plan')return {error:'출정 전에만 탐색할 수 있습니다.'};
  const c=config(draft,s);r.config=c;if(!/[가-힣a-z0-9]/i.test(c.query))return {error:'검색어를 입력하세요.'};
  const cost=price(c);if(cost>r.ap)return {error:'행동력이 부족합니다.'};
  const found=Satchel.prototypeArchiveSearch(r.index,c);
  r.ap-=cost;r.prepSpent+=cost;r.searches++;r.last=c;r.hits=found.hits;
  for(const x of r.hits){const i=r.library.findIndex(y=>y.id===x.id);if(i>=0)r.library[i]=x;else r.library.push(x)}
  push(r,'탐색 '+cost+' AP · '+r.hits.length+'개 후보 발견');return {ok:true};
 }
 function scout(s){
  const r=get(s);if(r?.stage!=='plan'||r.scouted)return {error:'정찰은 출정 전에 한 번만 가능합니다.'};
  if(r.ap<2)return {error:'정찰에는 2 AP가 필요합니다.'};const c=current(r);r.ap-=2;r.prepSpent+=2;r.scouted=true;
  const row={i:9,id:'scout',title:'오늘의 현장 관측 일지',year:1024,page:41,text:c.target+' 약점은 '+spellNames[c.weak]+'이다. '+c.scout};
  r.index.push(...Satchel.prototypeArchiveIndex([row]));push(r,'정찰 보고가 색인에 등록되었습니다. 탐색으로 발견하세요.');return {ok:true};
 }
 const selected=r=>r.packed.map(id=>r.library.find(x=>x.id===id)).filter(Boolean);
 function budget(r){let b=Satchel.prototypeBudget('올해 '+current(r).target+' 약점 및 전투 작전'),context=selected(r).reduce((n,x)=>n+x.weight,0),used=b.fixed+context;return {...b,capacity:CAP,context,used,left:CAP-used}}
 function toggle(s,id){
  const r=get(s);if(r?.stage!=='plan'||!r.library.some(x=>x.id===id))return {error:'탐색된 기록만 구성할 수 있습니다.'};
  if(r.packed.includes(id))r.packed=r.packed.filter(x=>x!==id);else r.packed.push(id);
  return {ok:true};
 }
 function advice(r){
  const c=current(r),b=budget(r);
  if(b.left<0)return {spell:null,text:'가방 용량 초과 · 근거를 줄이세요.',source:null};
  for(const x of selected(r)){
   const match=x.text.match(new RegExp(c.target+' 약점은 (화염|번개|얼음) 마법이다'));
   if(match){const spell=Object.keys(spellNames).find(k=>spellNames[k]===match[1]+' 마법');return {spell,text:spellNames[spell]+' 사용을 제안합니다.',source:{id:x.id,title:x.title,year:x.year,page:x.page,quote:x.text,value:spellNames[spell]}}}
  }
  return {spell:null,text:'약점을 뒷받침할 기록이 없어 작전 제안을 보류합니다.',source:null};
 }
 function launch(s){
  const r=get(s);if(r?.stage!=='plan')return {error:'작전 준비를 마쳐 주세요.'};
  if(budget(r).left<0)return {error:'가방 용량을 초과했습니다.'};
  r.advice=advice(r);r.stage='battle';r.fx={id:'start',turn:0,label:'전투 개시'};push(r,'토벌대가 전장에 도착했습니다.');return {ok:true};
 }
 function validProof(r){const a=r.advice,c=current(r);return !!(a?.source&&a.spell===c.weak&&a.source.year===1024&&Number.isInteger(a.source.page)&&r.usedMagic.includes(c.weak))}
 function skillCost(r,id){const k=skills.find(x=>x.id===id);return (k?.mana||0)+(spellNames[id]&&r.lastAction===id?1:0)}
 function canSkill(r,id){
  const k=skills.find(x=>x.id===id);
  return r.stage==='battle'&&!!k&&r.mana>=skillCost(r,id)&&(id!=='aid'||r.ap>0);
 }
 function act(s,id){
  const r=get(s);if(!r||!canSkill(r,id))return {error:'현재 사용할 수 없는 기술입니다.'};
  const c=current(r),k=skills.find(x=>x.id===id),move=enemyMove(r);let damage=0,incoming=move.party,loss=move.village,focused=false,weak=false;
  r.mana-=skillCost(r,id);r.lastAction=id;
  if(spellNames[id]){
   weak=id===c.weak;focused=r.advice?.spell===id&&!!r.advice.source;
   damage=(weak?31:8)+(focused?7:0);r.usedMagic.push(id);
   if(weak){incoming=Math.max(0,incoming-8);loss=Math.max(0,loss-4);if(focused&&move===moves.charge){incoming=0;loss=0}}
  }else if(id==='strike')damage=13;
  else if(id==='guard'){incoming=Math.ceil(incoming*.24);loss=Math.ceil(loss*.20);r.mana=Math.min(6,r.mana+1)}
  else if(id==='aid'){r.ap--;r.support++;r.party=Math.min(r.maxParty,r.party+20);incoming=Math.ceil(incoming*.6);loss=Math.ceil(loss*.6)}
  r.turn++;r.hp=Math.max(0,r.hp-damage);
  if(r.hp===0){incoming=0;loss=0}
  r.party=Math.max(0,r.party-incoming);r.village=Math.max(0,r.village-loss);
  r.fx={id,turn:r.turn,label:k.name,damage,incoming,loss,weak,focused,enemy:move.name,interrupt:weak&&focused&&move===moves.charge};
  push(r,k.name+(damage?' · 은랑 피해 '+damage:'')+(weak?' · 약점 적중!':'')+(focused?' · 근거 지원':'')+(incoming?' · '+move.name+' 피해 '+incoming:' · 반격 차단'));
  if(r.hp===0){finish(s,validProof(r)?'victory':'unverified');return {ok:true}}
  if(!r.party||!r.village||r.turn>=9){r.stage='aftermath';r.cause=!r.party?'대원 전투 불능':!r.village?'방벽 붕괴':'장기전으로 토벌 중단';push(r,r.cause);return {ok:true}}
  return {ok:true};
 }
 function retreat(s){const r=get(s);if(r?.stage!=='battle')return {error:'전투 중에만 철수할 수 있습니다.'};r.stage='aftermath';r.cause='길드장의 철수 명령';r.fx={id:'retreat',turn:r.turn,label:'전술 철수'};push(r,r.cause);return {ok:true}}
 function recover(s,id){
  const r=get(s);if(r?.stage!=='aftermath'||!['rescue','defend'].includes(id))return {error:'후속 작전을 선택하세요.'};
  const c=current(r);
  r.after=id==='rescue'?{id,title:'구조대 파견',description:'부상 대원을 구조했습니다. 마을 방벽 보수는 늦어져 다음 원정의 방벽이 약합니다.',carry:{party:c.party,village:c.village-12,branch:'구조대 귀환 · 약해진 방벽'}}:{id,title:'마을 방어',description:'마을 방벽을 지켰지만 대원의 회복은 늦어졌습니다. 다음 원정은 체력이 줄어든 상태에서 시작합니다.',carry:{party:c.party-14,village:c.village,branch:'마을 수비 · 불완전한 대원 회복'}};
  finish(s,'failed');return {ok:true};
 }
 function finish(s,outcome){
  const r=get(s);if(r.result)return;const e=state(s),c=current(r),win=outcome==='victory',proof=validProof(r),b=budget(r),had=!!s.medals.now,rep=Guild32.reputation(s);
  const grade=win?(r.prepSpent<=3&&r.village>=24&&r.party>=25&&r.turn<=5&&r.packed.length===1?2:1):0;
  if(win){s.medals.now=Math.max(s.medals.now||0,grade);e.completed=(e.completed||0)+1;Guild32.addBond(s,0,'now')}
  s.serial=(s.serial||0)+1;
  const answer=r.advice?.source?r.advice.text:'근거 부족 · 작전 제안 보류';
  const result={mission:'now',caseId:c.id,campaign:true,outcome,win,grade,number:s.serial,reason:win?'success':outcome==='unverified'?'citation':r.cause||'전투 실패',answer,
   sources:r.advice?.source?[r.advice.source]:[],correct:proof,cited:!!r.advice?.source,retrieved:r.library.length>0,included:r.packed.length>0,
   spent:MAX-r.ap,budget:b,searches:r.searches,selected:r.packed.length,gold:win&&!had?40:0,reputation:Guild32.reputation(s)-rep,rank:Guild32.rank(s),turn:r.turn,party:r.party,village:r.village};
  r.result=result;r.stage='report';s.history.unshift(result);s.history=s.history.slice(0,30);
 }
 return {MAX,CAP,cases,moves,skills,spellNames,state,get,current,enemyMove,active,enter,next,start,price,config,search,scout,selected,budget,toggle,advice,launch,skillCost,canSkill,act,retreat,recover,validProof};
})();