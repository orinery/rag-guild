// Run: node test-onboarding324.cjs
const fs=require('node:fs');
const source=['engine','satchel','archive31','guild-growth32','wolf-engine','expedition321','expedition322','expedition-view322'].map(n=>fs.readFileSync('dist/'+n+'.js','utf8')).join('\n');
new Function('assert','const traveler=()=>"<i>party</i>",face=()=>"<i>npc</i>";\n'+source+`\n
const X=Expedition322,s=Wolf.fresh(),html=()=>ExpeditionView322.render(s);
assert(X.intro(s).ok);const r=X.get(s);assert(r.guided&&r.stage==='brief'&&html().includes('기록 보관소 조사하기'));
assert(X.start(s).ok);assert(html().includes('기록 탐색하기')&&!html().includes('data-act="expPack"'));
assert(X.search(s,r.config).ok);assert(r.hits.some(x=>x.id==='0-1')&&r.hits.some(x=>x.id==='1-2'));assert(html().includes('어떤 기록을 전달할까요?')&&html().includes('기록을 먼저 선택하세요'));
assert(X.toggle(s,'0-1').ok);assert(!X.advice(r).spell&&html().includes('근거가 부족한 채 출정하기'));
assert(X.launch(s).ok);assert(X.retreat(s).ok);assert(X.recover(s,'rescue').ok);assert(!r.result.win&&!s.onboardingCompleted&&html().includes('같은 의뢰 다시 도전'));
assert(X.next(s).ok);const retry=X.get(s);assert(retry.guided&&retry.stage==='brief');assert(X.start(s).ok);assert(X.search(s,retry.config).ok);assert(X.toggle(s,'1-2').ok);assert(X.advice(retry).spell==='thunder');assert(X.launch(s).ok);
for(const skill of ['thunder','thunder','guard','thunder','guard','thunder'])if(retry.stage==='battle'&&X.canSkill(retry,skill))X.act(s,skill);
assert(retry.result?.win&&s.onboardingCompleted&&s.medals.now&&html().includes('방금 사용한 기술이 RAG입니다.'));assert(html().includes('data-id="past"'));assert(Wolf.unlocked(s,'past'));
assert(Wolf.begin(s,'past'));s.run.config={...s.run.config,query:'은빛 늑대 약점',filter:1023,k:3};s.view='search';assert(Wolf.search(s,s.run.config).ok);assert(s.run.hits.some(x=>x.id==='0-1'));assert(Wolf.openBag(s));assert(Wolf.toggle(s,'0-1'));assert(Wolf.dispatch(s));assert(s.medals.past&&Wolf.unlocked(s,'compare'));
assert(Wolf.begin(s,'compare'));s.view='search';s.run.config={...s.run.config,query:'은빛 늑대 약점',k:1};assert(Wolf.search(s,s.run.config).ok&&s.run.hits.length===1);assert(Wolf.search(s,{...s.run.config,k:3}).ok);assert(Wolf.openBag(s));assert(Wolf.toggle(s,'0-1'));assert(Wolf.toggle(s,'1-2'));assert(Wolf.dispatch(s));assert(s.medals.compare);
const loaded=Wolf.restore(JSON.stringify(s));assert(loaded.medals.now&&X.get(loaded).guided&&X.get(loaded).result.win);assert(X.record(loaded,'silver'));
const h=Wolf.fresh();assert(X.intro(h).ok);assert(X.start(h).ok);for(let i=0;i<X.MAX;i++)assert(X.search(h,{...X.get(h).config,query:'zzzzzz'}).ok);
assert(X.get(h).ap===0&&ExpeditionView322.render(h).includes('입문 조사 재정비'));assert(X.guideReset(h).ok&&X.get(h).ap===X.MAX&&X.get(h).guided&&X.get(h).stage==='plan');
assert(X.guideOff(h).ok&&!X.get(h).guided&&h.onboardingDismissed&&!h.guidedJourney);
const existing=Wolf.fresh();assert(X.choose(existing,'silver').ok);assert(!X.intro(existing).ok&&!X.get(existing).guided);
`)(require('node:assert/strict'));
console.log('Passed 3.2.4 guided first search, authentic wrong/correct source outcomes, retry, unlock, persistence, AP reset and skip.');
