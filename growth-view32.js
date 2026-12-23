// 3.2 world, facility and companion views.
const GrowthView32=(()=>{
 const E=x=>String(x??'').replace(/[&<>"']/g,t=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[t]));
 const btn=(text,act,id='',cls='secondary',disabled=false)=>`<button type="button" class="btn ${cls}" data-act="${act}" data-id="${E(id)}" ${disabled?'disabled':''}>${text}</button>`;
 const head=(title,sub)=>`<section class="world-head"><div><h1>${title}</h1><p>${sub}</p></div>${btn('길드로','home','','ghost')}</section>`;
 const stat=(l,v)=>`<div><small>${l}</small><b>${v}</b></div>`;
 const bond=(s,i)=>{let n=Math.min(3,Guild32.bonds(s,i).length);return `<span class="bond" aria-label="유대 ${n}/3">${'♥'.repeat(n)}${'♡'.repeat(3-n)}</span>`};
 const dashboard=s=>`<section class="guild-dashboard"><div class="guild-stats">${stat('길드 등급',Guild32.rank(s))}${stat('보유 골드',Guild32.wallet(s)+' G')}${stat('명성',Guild32.reputation(s))}${stat('완료 의뢰',Guild32.done(s)+' / '+Wolf.missions.length)}</div><nav class="guild-nav" aria-label="길드 시설">${btn('⚒ 시설 · 재건','guild')}${btn('♟ 길드 동료','roster')}${btn('◇ 원정 지도','map')}</nav></section>`;
 function facilities(s){
  return head('길드 시설','원정에서 획득한 골드로 기술과 접수처를 확장합니다.')+dashboard(s)+`<section class="world-grid">${Guild32.facilities.map(f=>{
   const owned=Guild32.has(s,f.id),ready=f.ready(s),afford=Guild32.wallet(s)>=f.cost;
   return `<article class="paper world-card"><div class="section-head">${f.id.startsWith('hall')?'<span class="facility-icon">⚒</span>':face(f.icon)}<div><h2>${f.name}</h2><small>${owned?'운영 중':ready?'건설 가능':f.need}</small></div></div><p>${f.desc}</p>${f.id.startsWith('hall')?`<div class="hall-preview hall-${f.id==='hall1'?1:2}"></div>`:''}${btn(owned?'건설 완료':!ready?'잠김':!afford?`${f.cost-Guild32.wallet(s)} G 부족`:`${f.cost} G 건설`,'buy',f.id,owned?'ghost':'gold wide',owned||!ready||!afford)}</article>`;
  }).join('')}</section><p class="subtle world-note">개별 의뢰의 첫 성공만 40 G를 지급합니다. 재건은 검색 성공을 보장하지 않으며, 다시 도전해도 시설과 골드는 유지됩니다.</p>`;
 }
 function roster(s){
  return head('길드 동료','동료마다 실제로 수행할 수 있는 전문 작업이 다릅니다.')+`<section class="world-grid">${Guild32.specialists.map(p=>{
   const [name,role,tech,,intro,tip,letter]=crew[p.i],open=Guild32.available(s,p.i),n=Guild32.bonds(s,p.i).length;
   return `<article class="paper world-card ${open?'':'muted-card'}"><div class="section-head">${face(p.i)}<div><h2>${name} · ${role}</h2><small>${tech}</small></div>${bond(s,p.i)}</div><b>${p.title}</b><p>${p.desc}</p>${open?`<p class="character-line">“${n>=2?tip:intro}”</p>${n>=3?`<details><summary>동료의 편지</summary><p>${letter}</p></details>`:'<small>서로 다른 의뢰 2건: 대화 변화 · 3건: 편지</small>'}`:`<p class="subtle">합류 조건: ${p.need}</p>`}</article>`;
  }).join('')}</section>`;
 }
 function map(s){
  return head('원정 지도','성공한 의뢰가 다음 지역을 열어 줍니다.')+`<div class="region-grid">${Guild32.regions.map(reg=>{
   const open=reg.ready(s);
   return `<article class="region-card ${open?'':'muted-card'}"><div class="scene ${reg.art}"><div class="scene-caption">${open?'탐험 가능':'잠긴 지역'}</div></div><section><h2>${reg.title}</h2><p>${reg.desc}</p>${open?reg.ids.map(id=>{const m=Wolf.mission(id),available=Wolf.unlocked(s,id),g=s.medals[id];return `<div class="region-quest"><div><b>${m.title}</b><small>${g===2?'금빛 인장':g===1?'은빛 인장':available?'접수 가능':'이전 의뢰 성공 필요'}</small></div>${btn(g?'재도전':available?'수락':'잠김','begin',id,available?'secondary':'ghost',!available)}</div>`}).join(''):`<p class="unlock-rule">해금: ${reg.need}</p>`}</section></article>`;
  }).join('')}</div>`;
 }
 const brief=s=>`<section class="companion-select"><div class="section-head"><h3>동행할 동료</h3><small>시도마다 지원 1회</small></div><div class="companion-grid">${Guild32.specialists.map(p=>{const available=Guild32.available(s,p.i),on=s.run.companion===p.i;return `<button type="button" class="companion-btn ${on?'chosen':''}" data-act="choose" data-id="${p.i}" aria-pressed="${on}" ${available?'':'disabled'}>${face(p.i)}<span><b>${crew[p.i][0]}</b><small>${available?p.title:p.need}</small></span></button>`}).join('')}</div><p class="subtle">${Guild32.specialists.find(p=>p.i===s.run.companion)?.desc||''}</p></section>`;
 function support(s){
  const r=s.run,p=Guild32.specialists.find(x=>x.i===r.companion);
  if(!p||p.stage!==Guild32.stage(s))return '';
  return `<aside class="support-panel">${face(p.i)}<div><b>${crew[p.i][0]} · ${p.title}</b><p>${p.desc}</p>${r.supportUsed&&r.support?.stage===p.stage?`<div class="support-result"><strong>${E(r.support.message)}</strong>${r.support.lines.map(x=>'<p>'+E(x)+'</p>').join('')}</div>`:''}</div>${btn(r.supportUsed?'지원 사용 완료':'동료 지원','support','','secondary',r.supportUsed)}</aside>`;
 }
 function reward(s,x){
  const rank=x.rank||Guild32.rank(s),p=crew[x.companion];
  return `<div class="reward-growth"><div><b>${x.gold?`+${x.gold} G`:'골드 추가 없음'}</b><small>${x.gold?'첫 의뢰 완료':'중복 보상 없음'}</small></div><div><b>+${x.reputation||0} 명성</b><small>${rank}등급 길드</small></div>${p?`<div><b>${p[0]} ${x.bondNew?'유대 +1':bond(s,x.companion)}</b><small>다른 의뢰에 함께 도전</small></div>`:''}</div>${x.newRegions?.length?'<p><b>새 지역:</b> '+x.newRegions.map(E).join(' · ')+'</p>':''}${x.newFacilities?.length?'<p><b>건설 가능:</b> '+x.newFacilities.map(E).join(' · ')+'</p>':''}`;
 }
 return {dashboard,facilities,roster,map,brief,support,reward};
})();