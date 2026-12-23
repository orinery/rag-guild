// Ver 3.2.1 expedition scene and controls.
const ExpeditionView321=(()=>{
 const X=Expedition321,E=x=>String(x??'').replace(/[&<>"']/g,t=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[t]));
 const btn=(t,a,id='',cls='secondary',disabled=false)=>`<button type="button" class="btn ${cls}" data-act="${a}" data-id="${E(id)}" ${disabled?'disabled':''}>${t}</button>`;
 const opt=(v,label,selected)=>`<option value="${v}" ${+v===+selected?'selected':''}>${label}</option>`;
 const stat=(name,val,max,cls)=>`<div class="battle-stat ${cls}"><div><span>${name}</span><b>${val} / ${max}</b></div><div class="bar" role="meter" aria-label="${name}" aria-valuemin="0" aria-valuemax="${max}" aria-valuenow="${val}"><i style="width:${Math.max(0,val/max*100)}%"></i></div></div>`;
 const wolfRows=[
 '.................................h...',
 '....h...h.......................hsh..',
 '...hsh.hsh.....................hsssh.',
 '...hsshhssh..................hhsssh..',
 '..hsswwssshhhhhhhhhhhh......hssshh...',
 '..hwwwwssswsswsssssssshhhhhhsshh.....',
 '.hwwrwwswwwwwwwwsssssssssssssh.......',
 'hsssswwwwwwwwwwwwwwssssssssssh.......',
 'hhhhwwwsswwwwwwwwwwwwssssssssh.......',
 '...hssshssswwwwwwwwwwwwsssssh........',
 '....hssh..hsswwwwwwsssssssssh........',
 '.....hsh...hhhhhhsshhsssssshh........',
 '.....hsh........hssh.hssh.hssh.......',
 '....hssh........hssh..hsh..hsh.......',
 '....hshh.......hsshh..hsh..hssh......',
 '...hhshh.......hshhh.hshh..hhsh......',
 '...hhhh........hhhh..hhhh..hhhh......'
 ];
 function wolf(c){
  const palette=c.id==='frost'?{h:'#223342',s:'#8dc3ed',w:'#e2f8ff',r:'#f6a441'}:{h:'#27323f',s:'#909da9',w:'#d9e4e6',r:'#f3a74c'};
  const pixels=wolfRows.flatMap((row,y)=>[...row].map((v,x)=>palette[v]?`${x}em ${y}em ${palette[v]}`:null).filter(Boolean)).join(',');
  return `<div class="pixel-wolf"><i style="box-shadow:${pixels}"></i><span class="shadow"></span></div>`;
 }
 function effects(r){
  const f=r.fx;if(!f||!f.id)return '';
  const isSpell=!!X.spellNames[f.id];
  return `<div aria-hidden="true" class="combat-effect fx-${E(f.id)} ${f.incoming?'has-counter':''}"><i class="cast"></i><i class="impact"></i><i class="counter"></i><i class="particles"></i>${f.damage?`<b class="floating enemy-number">${f.weak?'약점! ':''}−${f.damage}</b>`:''}${f.incoming?`<b class="floating party-number">−${f.incoming}</b>`:''}${f.id==='aid'?'<b class="floating heal-number">회복</b>':''}${f.interrupt?'<b class="floating interrupt-label">돌진 차단!</b>':''}</div>`;
 }
 function arena(r){
  const c=X.current(r),f=r.fx,ended=r.stage==='report',out=r.result?.outcome;
  return `<section class="exp-arena ${c.id==='frost'?'frost-arena':'forest-arena'} ${f?'action-'+E(f.id):''} ${r.hp===0?'enemy-fallen':''} ${r.stage==='aftermath'?'withdraw':''} ${f?.incoming?'countered':''}">
   <div class="arena-top"><div><span>${E(c.place)}</span><strong>${E(c.title)}</strong></div><span class="arena-badge">${r.stage==='battle'?'TURN '+(r.turn+1):r.stage==='aftermath'?'토벌 중단':ended?'원정 종료':'정찰 중'}</span></div>
   <div class="arena-enemy"><b>${E(c.target)}</b><div class="enemy-hp"><i style="width:${r.hp/r.maxHp*100}%"></i></div><small>${r.hp} / ${r.maxHp} HP</small></div>
   <div class="arena-party">${traveler()}<span class="sprite-name">루크의 토벌대</span></div>
   <div class="arena-wolf">${wolf(c)}</div>
   <div class="arena-ground"></div>${effects(r)}
   ${r.stage==='brief'?'<div class="scene-message">마을 외곽에 마물이 출현했습니다.</div>':''}
   ${ended?`<div class="arena-verdict ${out==='victory'?'verdict-win':'verdict-other'}">${out==='victory'?'토벌 성공':out==='unverified'?'현장 승리 · 검증 미완료':'원정 철수'}</div>`:''}
  </section>`;
 }
 function hud(r){return `<section class="combat-hud" aria-label="전투 자원">${stat('대원 체력',r.party,r.maxParty,'stat-party')}${stat('마을 방벽',r.village,r.maxVillage,'stat-village')}${stat('마력 MP',r.mana,6,'stat-mana')}${stat('행동력 AP',r.ap,X.MAX,'stat-ap')}</section>`}
 function logs(r){return r.logs.length?`<details class="combat-log"><summary>원정 기록 · ${r.logs.length}건</summary><ol>${r.logs.map(t=>`<li>${E(t)}</li>`).join('')}</ol></details>`:''}
 function brief(r){
  const c=X.current(r);
  return `<section class="exp-brief paper"><div class="exp-npc">${face(7)}<div><small>토벌대장 루크</small><p>${E(c.brief)}</p></div></div>${r.branch?`<div class="branch-banner">지난 원정의 결과: ${E(r.branch)}</div>`:''}<div class="exp-goal"><h2>토벌대의 작전을 지휘하세요</h2><p>기록을 탐색하여 약점과 출처를 확보하고, 전투에서 마법을 사용해 은랑을 저지하세요. 조사에 쓰지 않은 행동력은 전투의 응급 지원에 사용됩니다.</p></div>${btn('작전 준비 →','expStart','','gold wide')}</section>`;
 }
 function plan(s,r){
  const c=X.current(r),cfg=r.config,b=X.budget(r),a=X.advice(r);
  const cards=r.library.map(x=>{const on=r.packed.includes(x.id),order=r.packed.indexOf(x.id)+1;return `<button type="button" class="evidence-card ${on?'evidence-selected':''}" data-act="expPack" data-id="${E(x.id)}" aria-pressed="${on}"><div><strong>${E(x.title)}</strong><span>${on?'✓ '+order+'번 근거':'＋ 담기'}</span></div><small>${x.year}년 · p.${x.page} · ${x.weight}칸</small><p>${E(x.text)}</p><small>검색 점수 ${x.score.toFixed(2)}</small></button>`}).join('');
  return `<div class="exp-plan-grid"><section class="paper exp-plan"><div class="section-head"><div><small>01 · 정보 탐색</small><h2>탐색가 파견</h2></div>${face(5)}</div>
   <form id="expSearchForm"><label for="expQuery">검색어</label><input id="expQuery" name="query" maxlength="90" value="${E(cfg.query)}" required>
   <fieldset class="exp-method"><legend>검색 방식</legend>${[[0,'키워드',1],[1,'의미',2],[2,'혼합',3]].map(([v,n,cost])=>`<label class="exp-radio"><input name="method" type="radio" value="${v}" ${cfg.method===v?'checked':''}><span><b>${n}</b><small>${cost} AP</small></span></label>`).join('')}</fieldset>
   <div class="form-pair"><div><label for="expK">Top-K</label><select name="k" id="expK">${[1,2,3,4,5].map(v=>opt(v,v+'개'+(v>3?' (+1 AP)':''),cfg.k)).join('')}</select></div><div><label for="expYear">발행 연도</label><select id="expYear" name="filter">${[[0,'모든 판본'],[1024,'1024년'],[1023,'1023년']].map(([v,n])=>opt(v,n,cfg.filter)).join('')}</select></div></div>
   ${Guild32.has(s,'stars')?`<label for="expMin">검색 문턱</label><select id="expMin" name="min">${[0,10,20,35,50,65,80,100].map(v=>opt(v,v+'%',cfg.min)).join('')}</select>`:''}
   <label class="check"><input name="rerank" type="checkbox" ${cfg.rerank?'checked':''}> 후보 재정렬 (+1 AP)</label>
   <button type="submit" id="expSubmit" class="btn gold wide" ${X.price(cfg)>r.ap?'disabled':''}>탐색 · ${X.price(cfg)} AP</button><p class="subtle" id="expCost">남은 행동력 ${r.ap} · 비용 ${X.price(cfg)}</p></form>
   <div class="scout-box"><div><b>현장 정찰</b><p>${r.scouted?'새 관측 기록을 색인에 등록했습니다. 다시 검색하세요.':'2 AP를 사용해 신규 관측 기록을 색인에 추가합니다.'}</p></div>${btn(r.scouted?'정찰 완료':'정찰대 파견','expScout','','secondary',r.scouted||r.ap<2)}</div>
   <details><summary>탐색 방식 도움말</summary><p>키워드는 일치 단어를, 의미 검색은 사전으로 연결된 유사 표현을 찾습니다. 검색 점수는 정답 확률이 아닙니다.</p></details></section>
   <section class="paper exp-evidence"><div class="section-head"><div><small>02 · 근거 구성</small><h2>작전 기록</h2></div><span class="tag">${r.library.length}개</span></div>
   <div class="context-hud"><span>가방 용량 · Context</span><b class="${b.left<0?'warn':''}">${b.used} / ${b.capacity}</b><div class="exp-context-bar"><i class="${b.left<0?'over':''}" style="width:${Math.min(100,b.used/b.capacity*100)}%"></i></div></div>
   <p class="subtle">정확한 기록을 눌러 담으세요. 선택 순서대로 작전 안내원에게 전달합니다.</p>
   <div class="evidence-list">${cards||'<div class="empty"><b>아직 확보한 기록이 없습니다.</b><p>탐색을 시작하거나 근거 없이 출정할 수 있습니다.</p></div>'}</div>
   <div class="tactical-advice">${face(0)}<div><b>리아의 작전 제안</b><p>${E(a.text)}</p>${a.source?`<small>${E(a.source.title)} · ${a.source.year}년 p.${a.source.page}</small>`:'<small>확인된 인용 없음</small>'}</div></div>
   ${btn(a.source?'근거를 전달하고 출정 →':'근거 없이 출정 →','expLaunch','',a.source?'gold wide':'secondary wide',b.left<0)}
   </section></div>`;
 }
 const symbols={thunder:'ϟ',fire:'✹',ice:'❄',strike:'⚔',guard:'⬟',aid:'✚'};
 function battle(r){
  const m=X.enemyMove(r),a=r.advice,f=r.fx;
  return `<section class="battle-orders"><div class="enemy-intent"><span class="intent-icon">!</span><div><small>다음 적 행동</small><strong>${E(m.name)}</strong><p>${E(m.hint)} 대원 −${m.party} / 방벽 −${m.village} 예상</p></div></div><div class="battle-advice">${face(0)}<div><small>전달된 작전</small><b>${E(a?.text||'근거 부족')}</b>${a?.source?`<small>${E(a.source.title)} · ${a.source.year}년 p.${a.source.page}</small>`:''}</div></div></section>
   ${f?.turn?`<div class="turn-feedback" role="status"><b>${E(f.label)}${f.weak?' · 약점 적중!':''}${f.focused?' · 근거 지원':''}</b><span>${f.damage?'은랑 −'+f.damage+' HP · ':''}${f.incoming?'대원 −'+f.incoming+' HP · ':''}${f.loss?'방벽 −'+f.loss:'반격 피해 없음'}</span>${f.interrupt?'<strong>돌진을 차단했습니다!</strong>':''}</div>`:''}
   <section class="skill-panel"><div class="section-head"><h2>작전 명령</h2><small>한 번 사용할 때 한 턴 진행</small></div><div class="skill-grid">${X.skills.map(k=>{
    const cost=X.skillCost(r,k.id),boost=!!(X.spellNames[k.id]&&a?.spell===k.id&&a?.source);
    return `<button type="button" class="skill skill-${k.id} ${boost?'skill-advised':''}" data-act="expSkill" data-id="${k.id}" ${X.canSkill(r,k.id)?'':'disabled'}><span class="skill-symbol" aria-hidden="true">${symbols[k.id]}</span><span class="skill-desc"><b>${k.name}</b><small>${X.spellNames[k.id]?X.spellNames[k.id]+' · MP '+cost:k.desc}</small>${boost?'<small class="boost">근거 지원 +7 피해</small>':''}${cost>k.mana?'<small class="heat">연속 시전 과열 +1 MP</small>':''}</span></button>`;
   }).join('')}</div><div class="battle-footer"><p>동일 마법을 연속 시전하면 마력을 더 소비합니다. 방벽은 피해를 줄이고 마력을 1 회복합니다.</p>${btn('전술 철수','expRetreat','','ghost')}</div></section>`;
 }
 function aftermath(r){
  return `<section class="paper exp-after"><div class="section-head"><h2>후속 작전</h2><span class="tag danger-tag">${E(r.cause)}</span></div><p>토벌대는 철수합니다. 남은 자원을 어디에 투입할지 결정하세요. 다음 원정의 시작 상태가 달라집니다.</p>
  <div class="branch-grid"><article><span class="branch-icon">✚</span><h3>구조대 파견</h3><p>대원을 회복시키고 복귀합니다. 대신 마을 방벽을 완전히 복구하지 못합니다.</p><b>다음 원정 · 대원 ${r.maxParty} / 방벽 ${r.maxVillage-12}</b>${btn('구조 우선','expRecover','rescue','gold wide')}</article><article><span class="branch-icon">⬟</span><h3>마을 방어</h3><p>마을을 안전하게 지킵니다. 대원들은 충분히 회복하지 못한 상태로 돌아옵니다.</p><b>다음 원정 · 대원 ${r.maxParty-14} / 방벽 ${r.maxVillage}</b>${btn('방어 우선','expRecover','defend','secondary wide')}</article></div></section>`;
 }
 function report(r){
  const x=r.result,c=X.current(r),win=x.win,unverified=x.outcome==='unverified';
  const title=win?(x.grade===2?'대성공 · 금빛 인장':'토벌 성공 · 은빛 인장'):unverified?'현장 승리 · 인장 보류':'원정 철수';
  return `<section class="paper exp-report"><div class="report-result ${win?'verified':''}"><span>${win?'✦':unverified?'◇':'!'}</span><div><small>${E(c.title)}</small><h2>${title}</h2><p>${win?'마을을 지키고 토벌의 근거를 검증했습니다.':unverified?'은랑을 물리쳤지만 지휘에 사용된 최신 약점 근거가 확인되지 않아 인장을 발급하지 않습니다.':'실패의 원인을 분석하고 다음 원정을 준비하세요.'}</p></div></div>
   ${r.after?`<div class="branch-banner"><b>${E(r.after.title)}</b><p>${E(r.after.description)}</p></div>`:''}
   <div class="report-metrics"><div><small>소비 행동력</small><b>${x.spent}/${X.MAX}</b></div><div><small>전투 턴</small><b>${r.turn}</b></div><div><small>골드</small><b>+${x.gold} G</b></div><div><small>명성</small><b>+${x.reputation}</b></div></div>
   <div class="proof-panel"><h3>정보와 전투의 관계</h3><p>전달된 작전: ${E(r.advice?.text||'근거 부족')}</p>${x.sources.length?x.sources.map(v=>`<blockquote>${E(v.quote)}<small>${E(v.title)} · ${v.year}년 p.${v.page}</small></blockquote>`).join(''):''}<p><b>실제 전장:</b> ${r.usedMagic.some(v=>v===c.weak)?X.spellNames[c.weak]+'이 약점에 적중했습니다.':'사용한 마법으로는 약점을 공략하지 못했습니다.'}</p><p class="subtle">${win?'최신 조사 근거와 실제 공격 결과가 일치합니다.':r.advice?.source?.year===1023?'구판 기록을 현재 개체에 적용했습니다. 발행 연도를 비교해 보세요.':!r.advice?.source?'검색된 기록과 가방에 담은 기록을 구분하세요.':'검색 대상과 현재 개체, 출처, 사용한 마법을 함께 확인하세요.'}</p></div>
   <div class="actions">${btn(win?'다른 은랑 원정':'다음 원정 준비','expNext','',win?'secondary':'gold')}${btn('길드로 귀환','home','','gold')}</div><details><summary>실제 RAG와의 차이</summary><p>모의 검색은 BM25 및 사전 벡터를 사용합니다. 작전 제안은 선택한 텍스트에서 규칙으로 추출하며, 전투의 마법 약점은 별도 시뮬레이션 규칙입니다. 실제 AI가 전투를 예측하는 것은 아닙니다.</p></details></section>`;
 }
 function render(s){
  const r=X.get(s);if(!r)return '';
  return `<div class="expedition-screen stage-${r.stage}"><div class="exp-heading"><div><small>실전 원정 · 제${r.number}차</small><h1>${E(X.current(r).title)}</h1></div><span class="stage-chip">${({brief:'의뢰 접수',plan:'작전 준비',battle:'전투 진행',aftermath:'후속 대응',report:'결과 보고'})[r.stage]}</span></div>${arena(r)}${hud(r)}${r.stage==='brief'?brief(r):r.stage==='plan'?plan(s,r):r.stage==='battle'?battle(r):r.stage==='aftermath'?aftermath(r):report(r)}${logs(r)}</div>`;
 }
 return {render};
})();