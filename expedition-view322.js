// Ver 3.2.4 guided expedition and challenge board, mastery feedback and tactical controls.
const ExpeditionView322=(()=>{
 const X=Expedition322,E=x=>String(x??'').replace(/[&<>"']/g,t=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[t]));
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
  const palette=['frost','audit'].includes(c.id)?{h:'#223342',s:'#8dc3ed',w:'#e2f8ff',r:'#f6a441'}:{h:'#27323f',s:'#909da9',w:'#d9e4e6',r:'#f3a74c'};
  const pixels=wolfRows.flatMap((row,y)=>[...row].map((v,x)=>palette[v]?`${x}em ${y}em ${palette[v]}`:null).filter(Boolean)).join(',');
  return `<div class="pixel-wolf"><i style="box-shadow:${pixels}"></i><span class="shadow"></span></div>`;
 }
 function effects(r){
  const f=r.fx;if(!f||!f.id)return '';
  const isSpell=!!X.spellNames[f.id];
  return `<div aria-hidden="true" class="combat-effect fx-${E(f.id)} ${f.incoming?'has-counter':''}"><i class="cast"></i><i class="impact"></i><i class="counter"></i><i class="particles"></i>${f.damage?`<b class="floating enemy-number">${f.weak?'약점! ':''}−${f.damage}</b>`:''}${f.incoming?`<b class="floating party-number">−${f.incoming}</b>`:''}${f.id==='aid'?'<b class="floating heal-number">회복</b>':''}${f.interrupt?'<b class="floating interrupt-label">공격 차단!</b>':''}${f.breakArmor?'<b class="floating interrupt-label">갑옷 파괴!</b>':''}${f.phaseClear?'<b class="floating interrupt-label">다음 은랑 출현!</b>':''}</div>`;
 }
 function arena(r){
  const c=X.current(r),t=X.target(r),f=r.fx,ended=r.stage==='report',out=r.result?.outcome;
  return `<section class="exp-arena ${c.id==='frost'?'frost-arena':'forest-arena'} ${f?'action-'+E(f.id):''} ${r.hp===0?'enemy-fallen':''} ${r.stage==='aftermath'?'withdraw':''} ${f?.incoming?'countered':''}">
   <div class="arena-top"><div><span>${E(c.place)}</span><strong>${E(c.title)}</strong></div><span class="arena-badge">${r.stage==='battle'?'TURN '+(r.turn+1):r.stage==='aftermath'?'토벌 중단':ended?'원정 종료':'정찰 중'}</span></div>
   <div class="arena-enemy"><b>${E(t.name)} ${c.targets.length>1?' · '+(r.phase+1)+'/'+c.targets.length:''}</b>${r.armor?'<span class="enemy-state">얼음 갑옷</span>':''}${c.id==='audit'&&!r.mistRevealed?'<span class="enemy-state">환영</span>':''}<div class="enemy-hp"><i style="width:${r.hp/r.maxHp*100}%"></i></div><small>${r.hp} / ${r.maxHp} HP</small></div>
   <div class="arena-party">${traveler()}<span class="sprite-name">루크의 토벌대</span></div>
   <div class="arena-wolf">${wolf(c)}</div>
   <div class="arena-ground"></div>${effects(r)}
   ${r.stage==='brief'?'<div class="scene-message">마을 외곽에 마물이 출현했습니다.</div>':''}
   ${ended?`<div class="arena-verdict ${out==='victory'?'verdict-win':'verdict-other'}">${out==='victory'?'토벌 성공':out==='unverified'?'현장 승리 · 검증 미완료':'원정 철수'}</div>`:''}
  </section>`;
 }
 function hud(r){return `<section class="combat-hud" aria-label="전투 자원">${stat('대원 체력',r.party,r.maxParty,'stat-party')}${stat('마을 방벽',r.village,r.maxVillage,'stat-village')}${stat('마력 MP',r.mana,6,'stat-mana')}${stat('행동력 AP',r.ap,X.MAX,'stat-ap')}</section>`}
 function logs(r){return r.logs.length?`<details class="combat-log"><summary>원정 기록 · ${r.logs.length}건</summary><ol>${r.logs.map(t=>`<li>${E(t)}</li>`).join('')}</ol></details>`:''}
 function board(s){return (()=>{
 const e=X.state(s),run=X.get(s),active=X.active(s),masters=X.mastered(s),done=X.cleared(s);
 return `<section class="challenge-board"><div class="challenge-banner"><div><small>은빛 숲 · 토벌 원정</small><h1>도전 게시판</h1><p>상황마다 다른 전략으로 원정을 성공시키고 자신의 최고 기록을 경신하세요.</p></div><div class="challenge-summary"><b>${done} / ${X.cases.length} 정복</b><span>전술 S ${masters} / ${X.cases.length} · 동시 S ${X.dualMastered(s)} / ${X.cases.length}</span></div></div>${active?`<div class="board-resume"><b>진행 중인 원정 · ${E(X.current(run).title)}</b>${btn('원정 이어하기','expResume','','gold')}</div>`:''}<div class="challenge-grid">${X.cases.map((c,i)=>{
  const z=X.record(s,c.id),open=X.unlocked(s,c.id),b=z.tacticalBest,old=z.best;
  return `<article class="challenge-contract ${open?'':'contract-locked'}"><div class="contract-art ${c.id==='frost'?'frost-arena':c.id==='audit'?'audit-art':'forest-arena'}"><span class="contract-tier">${c.tier}</span><span class="contract-rank">${b?b.rank+' RANK':z.cleared?'정복 완료':open?'미정복':'잠김'}</span></div><div class="contract-body"><h2>${E(c.title)}</h2><small>${E(c.place)}</small><p>${E(c.brief)}</p><div class="contract-record">${b?`<b>전술 최고 ${b.rank} · ${b.score}점</b><small>${b.stars}/3 목표 · ${b.turn}턴 · 조사 ${b.prepSpent} AP</small>`:old?`<b>이전 최고 ${old.rank} · ${old.score}점</b><small>3.2.3 새 평가 기록에 도전하세요.</small>`:z.cleared?'<b>이전 버전 완료</b><small>새 평가 기록에 도전할 수 있습니다.</small>':'<b>최고 기록 없음</b><small>첫 정복을 준비하세요.</small>'}</div><div class="intel-board-record"><span>정보 분석 최고</span><b>${z.ragBest?z.ragBest.rank+' · '+z.ragBest.score+'점':'미평가'}</b>${z.dualMastered?'<small>✦ 전술·정보 동시 S 달성</small>':''}</div><div class="contract-reward"><span>${z.claimed?'첫 보상 수령 완료':'첫 정복 '+c.reward+' G'}</span><span>${z.attempts}회 도전</span></div>${btn(active?'진행 원정 완료 필요':!open?'이전 원정 검증 필요':b?'최고 기록 도전':'의뢰 수락','expChoose',c.id,open?'gold wide':'ghost wide',active||!open)}</div></article>`;
 }).join('')}</div><div class="board-guide-link">${btn('첫 의뢰 안내 다시 보기','expIntro','','secondary',active)}</div><div class="mastery-perk"><div><b>보급 전술 ${masters>=2?'해금 완료':'해금 조건'}</b><p>서로 다른 원정 S등급 2개 · 전투 중 2 AP로 MP 2 회복 및 피해 감소.</p></div><span>${Math.min(2,masters)} / 2</span></div></section>`;
})();}
 const goalsPanel=(r,compact=false)=>{
 const g=X.goals(r);
 return `<section class="challenge-goals ${compact?'compact-goals':''}"><div class="section-head"><h3>${r.masteryVersion?'전술 도전 목표':'추가 도전 목표'}</h3><span>${compact?'현재 충족 '+g.filter(x=>x.ok).length+'/3':'S등급: 3개 · A: 2개 · B: 0~1개'}</span></div><div class="goal-list">${g.map(x=>`<div class="goal-row ${compact&&x.ok?'goal-met':''}"><span class="goal-star">${compact&&x.ok?'★':'☆'}</span><div><b>${E(x.label)}</b>${compact?`<small>현재 ${E(x.actual)}</small>`:''}</div></div>`).join('')}</div>${!compact?'<p class="subtle">필수 목표: 적을 모두 저지하고 현재 개체의 약점과 출처를 검증합니다. 추가 목표를 놓쳐도 검증된 승리는 인정됩니다.</p>':''}</section>`;
};
 function brief(r){
  const c=X.current(r);
  return `<section class="exp-brief paper"><div class="exp-npc">${face(7)}<div><small>토벌대장 루크</small><p>${E(c.brief)}</p></div></div>${r.branch?`<div class="branch-banner">지난 원정의 결과: ${E(r.branch)}</div>`:''}<div class="exp-goal"><h2>토벌대의 작전을 지휘하세요</h2><p>보관소에서 올해의 약점 기록을 찾고, 필요한 기록을 선택한 뒤 제안된 마법으로 전투를 지휘하세요. 남은 AP는 전투 지원에 사용할 수 있습니다.</p></div>${goalsPanel(r)}${btn('작전 준비 →','expStart','','gold wide')}</section>`;
 }
 function plan(s,r){
  const c=X.current(r),cfg=r.config,b=X.budget(r),a=X.advice(r);
  const cards=r.library.map(x=>{const on=r.packed.includes(x.id),order=r.packed.indexOf(x.id)+1;return `<button type="button" class="evidence-card ${on?'evidence-selected':''}" data-act="expPack" data-id="${E(x.id)}" aria-pressed="${on}"><div><strong>${E(x.title)}</strong><span>${on?'✓ '+order+'번 근거':'＋ 담기'}</span></div><small>${x.year}년 · p.${x.page} · ${x.weight}칸</small><p>${E(x.text)}</p><small>검색 점수 ${x.score.toFixed(2)}</small></button>`}).join('');
  return `<div class="exp-plan-grid"><section class="paper exp-plan"><div class="section-head"><div><small>01 · 정보 탐색</small><h2>필요한 기록 찾기</h2></div>${face(5)}</div>
   <form id="expSearchForm"><label for="expQuery">검색어</label><input id="expQuery" name="query" maxlength="90" value="${E(cfg.query)}" required>
   <fieldset class="exp-method"><legend>검색 방식</legend>${[[0,'키워드',1],[1,'의미',2],[2,'혼합',3]].map(([v,n,cost])=>`<label class="exp-radio"><input name="method" type="radio" value="${v}" ${cfg.method===v?'checked':''}><span><b>${n}</b><small>${cost} AP</small></span></label>`).join('')}</fieldset>
   <div class="form-pair"><div><label for="expK">최대 후보 수 (Top-K)</label><select name="k" id="expK">${[1,2,3,4,5].map(v=>opt(v,v+'개'+(v>3?' (+1 AP)':''),cfg.k)).join('')}</select></div><div><label for="expYear">발행 연도</label><select id="expYear" name="filter">${[[0,'모든 판본'],[1024,'1024년'],[1023,'1023년']].map(([v,n])=>opt(v,n,cfg.filter)).join('')}</select></div></div>
   ${Guild32.has(s,'stars')?`<label for="expMin">검색 문턱</label><select id="expMin" name="min">${[0,10,20,35,50,65,80,100].map(v=>opt(v,v+'%',cfg.min)).join('')}</select>`:''}
   <label class="check"><input name="rerank" type="checkbox" ${cfg.rerank?'checked':''}> 후보 재정렬 (+1 AP)</label>
   <button type="submit" id="expSubmit" class="btn gold wide" ${X.price(cfg)>r.ap?'disabled':''}>탐색 · ${X.price(cfg)} AP</button><p class="subtle" id="expCost">남은 행동력 ${r.ap} · 비용 ${X.price(cfg)}</p></form>
   <div class="scout-box"><div><b>현장 정찰</b><p>${r.scouted?'새 관측 기록을 색인에 등록했습니다. 다시 검색하세요.':'2 AP를 사용해 신규 관측 기록을 색인에 추가합니다.'}</p></div>${btn(r.scouted?'정찰 완료':'정찰대 파견','expScout','','secondary',r.scouted||r.ap<2)}</div>
   <details><summary>탐색 방식 도움말</summary><p>키워드는 일치 단어를, 의미 검색은 사전으로 연결된 유사 표현을 찾습니다. 검색 점수는 정답 확률이 아닙니다. 어떤 방식이든 필요한 근거를 찾으면 정보 분석 S에 도전할 수 있습니다. AP 비용은 남은 전투 지원에 영향을 줍니다.</p></details></section>
   <section class="paper exp-evidence"><div class="section-head"><div><small>02 · 근거 구성</small><h2>작전 기록</h2></div><span class="tag">${r.library.length}개</span></div>
   <div class="context-hud"><span>가방 용량 · Context</span><b class="${b.left<0?'warn':''}">${b.used} / ${b.capacity}</b><div class="exp-context-bar"><i class="${b.left<0?'over':''}" style="width:${Math.min(100,b.used/b.capacity*100)}%"></i></div></div>
   <p class="subtle">정확한 기록을 눌러 담으세요. 선택한 기록만 작전 안내원에게 전달합니다. 불필요하거나 중복된 기록은 정보 분석 평가에 영향을 줍니다.</p>
   <div class="evidence-list">${cards||'<div class="empty"><b>아직 확보한 기록이 없습니다.</b><p>검색어를 입력한 뒤 탐색 버튼을 누르세요.</p></div>'}</div>
   ${r.masteryVersion?`<div class="intel-prompt"><div class="section-head"><h3>작전 지시문 · Prompt</h3></div><div class="intel-choice">${[['grounded','출처 대조형','올해 기록과 인장 대조 · 해결되지 않은 충돌은 보류'],['first','순서 추출형','가방의 첫 일치 기록을 사용 · 충돌에 취약']].map(([id,n,d])=>`<button type="button" class="intel-policy ${r.promptPolicy===id?'selected':''}" data-act="expPrompt" data-id="${id}" aria-pressed="${r.promptPolicy===id}"><b>${n}</b><small>${d}</small></button>`).join('')}</div><details><summary>실제 LangChain에서는?</summary><p>선택한 원문과 질문을 ChatPromptTemplate의 변수에 전달합니다. 이 게임의 두 지시문은 규칙 기반 읽기 방식을 바꿉니다. 출처 검증은 별도 로직이며 실제 LLM의 정확성을 보장하는 주문은 아닙니다.</p></details></div>`:''}
   <div class="tactical-advice">${face(0)}<div><b>리아의 작전 제안</b><p>${E(a.text)}</p>${a.sources?.length?a.sources.map(y=>`<small>${E(y.title)} · ${y.year}년 p.${y.page}</small>`).join(''):'<small>확인된 인용 없음</small>'}</div></div>
   ${btn(a.sources?.length?'근거를 전달하고 출정 →':'근거 없이 출정 →','expLaunch','',a.source?'gold wide':'secondary wide',b.left<0)}
   </section></div>`;
 }
 const symbols={thunder:'ϟ',fire:'✹',ice:'❄',strike:'⚔',guard:'⬟',aid:'✚',supply:'✦'};
 function battle(r){
  const m=X.enemyMove(r),a=X.currentOrder(r),f=r.fx;
  return `<section class="battle-orders"><div class="enemy-intent"><span class="intent-icon">!</span><div><small>다음 적 행동</small><strong>${E(m.name)}</strong><p>${E(m.hint)} 대원 −${m.party} / 방벽 −${m.village} 예상</p></div></div><div class="battle-advice">${face(0)}<div><small>전달된 작전</small><b>${E(a?.spell?X.spellNames[a.spell]+' 제안':'근거 부족 · 답변 보류')}</b>${a?.source?`<small>${E(a.source.title)} · ${a.source.year}년 p.${a.source.page}</small>`:''}</div></div></section>
   ${f?.turn?`<div class="turn-feedback" role="status"><b>${E(f.label)}${f.weak?' · 약점 적중!':''}${f.focused?' · 근거 지원':''}</b><span>${f.damage?'은랑 −'+f.damage+' HP · ':''}${f.incoming?'대원 −'+f.incoming+' HP · ':''}${f.loss?'방벽 −'+f.loss:'반격 피해 없음'}</span>${f.interrupt?'<strong>예고된 공격 차단!</strong>':''}${f.breakArmor?'<strong>갑옷 파괴!</strong>':''}${f.blocked?'<strong>공격이 막혔습니다.</strong>':''}${f.phaseClear?'<strong>다음 개체 출현 · 남은 마력을 확인하세요.</strong>':''}</div>`:''}
   <section class="skill-panel"><div class="section-head"><h2>작전 명령</h2><small>한 번 사용할 때 한 턴 진행</small></div><div class="skill-grid">${X.skills.filter(k=>(k.id!=='supply'||r.supplyUnlocked)&&(!r.guided||k.id!=='aid'||r.party<r.maxParty)).map(k=>{
    const cost=X.skillCost(r,k.id),boost=!!(X.spellNames[k.id]&&a?.spell===k.id&&a?.source&&(!r.masteryVersion||X.verifiedOrder(r,X.target(r))));
    return `<button type="button" class="skill skill-${k.id} ${boost?'skill-advised':''}" data-act="expSkill" data-id="${k.id}" ${X.canSkill(r,k.id)?'':'disabled'}><span class="skill-symbol" aria-hidden="true">${symbols[k.id]}</span><span class="skill-desc"><b>${k.name}</b><small>${X.spellNames[k.id]?X.spellNames[k.id]+' · MP '+cost:k.desc}</small>${boost?'<small class="boost">근거 지원 +7 피해</small>':''}${cost>k.mana?'<small class="heat">연속 시전 과열 +1 MP</small>':''}</span></button>`;
   }).join('')}</div><div class="battle-footer"><p>연속 마법은 MP +1 소모 · 방벽은 피해 감소 및 MP +1 회복. ${r.supplyUnlocked?'보급은 2 AP를 소모합니다.':'서로 다른 원정 S등급 두 개로 보급 전술 해금.'}</p>${btn('전술 철수','expRetreat','','ghost')}</div></section>`;
 }
 function aftermath(r){
  return `<section class="paper exp-after"><div class="section-head"><h2>후속 작전</h2><span class="tag danger-tag">${E(r.cause)}</span></div><p>토벌대는 철수합니다. 남은 자원을 어디에 투입할지 결정하세요. 다음 원정의 시작 상태가 달라집니다.</p>
  <div class="branch-grid"><article><span class="branch-icon">✚</span><h3>구조대 파견</h3><p>대원을 구조하고 새 현장 기록을 다음 원정 색인에 등록합니다. 방벽은 약해집니다.</p><b>다음 원정 · 대원 ${r.maxParty} / 방벽 ${r.maxVillage-12}</b>${btn('구조 우선','expRecover','rescue','gold wide')}</article><article><span class="branch-icon">⬟</span><h3>마을 방어</h3><p>예비 방벽을 구축해 다음 원정의 첫 마을 피해를 6 흡수합니다. 대원은 덜 회복합니다.</p><b>다음 원정 · 대원 ${r.maxParty-14} / 방벽 ${r.maxVillage}</b>${btn('방어 우선','expRecover','defend','secondary wide')}</article></div></section>`;
 }
 const report=(r,showActions=true)=>{
 const x=r.result,c=X.current(r),win=x.win,unverified=x.outcome==='unverified',prior=x.previous,best=x.best;
 const title=win?x.challengeRank+' RANK · 원정 성공':unverified?'현장 승리 · 검증 미완료':'원정 철수';
 return `<section class="paper exp-report"><div class="challenge-result ${win?'challenge-success':''}"><div class="rank-medal">${win?x.challengeRank:'!'}</div><div><small>${E(c.title)}</small><h2>${title}</h2><p>${win?x.score+'점 · '+x.stars+'/3 추가 목표 달성':unverified?'전투는 성공했지만 필요한 자료와 실제 약점의 연결이 검증되지 않았습니다.':'후속 작전을 선택했습니다. 다음 도전에서 전략을 수정하세요.'}</p>${x.first?'<strong class="new-record">✦ 첫 정복!</strong> ':''}${x.improved?'<strong class="new-record">✦ 개인 최고 기록 갱신!</strong>':''}</div></div>
 ${x.newSkill?'<div class="unlock-banner"><b>★ 보급 전술 해금</b><p>이후 원정에서 2 AP로 마력 2를 회복하고 반격 피해를 줄일 수 있습니다.</p></div>':''}
 ${r.after?`<div class="branch-banner"><b>${E(r.after.title)}</b><p>${E(r.after.description)}</p></div>`:''}
 <div class="report-metrics"><div><small>조사 AP</small><b>${r.prepSpent}/${X.MAX}</b></div><div><small>전투 턴</small><b>${r.turn}</b></div><div><small>골드</small><b>+${x.gold} G</b></div><div><small>명성</small><b>+${x.reputation}</b></div></div>
 <div class="challenge-result-goals"><h3>도전 목표 정산</h3>${x.goals.map(g=>`<div class="result-goal ${win&&g.ok?'passed':''}"><span>${win&&g.ok?'★':'☆'}</span><div><b>${E(g.label)}</b><small>이번: ${E(g.actual)}</small></div><b>${win?(g.ok?'+15점':'미달성'):'미정산'}</b></div>`).join('')}<p class="subtle">${win?'검증된 승리 40점 + 추가 목표 '+15*x.stars+'점 + 잔여 자원 '+(Math.round((x.score-40-15*x.stars)*10)/10)+'점':'검증된 승리 시에만 점수를 정산합니다.'}</p></div>
 <div class="mastery-record"><h3>${r.masteryVersion?'전술 최고 기록':'개인 기록 비교'}</h3><div class="record-compare"><div><small>이전 최고</small><b>${prior?prior.rank+' · '+prior.score+'점':'기록 없음'}</b><small>${prior?prior.turn+'턴 · 조사 '+prior.prepSpent+' AP':''}</small></div><div><small>이번 결과</small><b>${win?x.challengeRank+' · '+x.score+'점':'미완료'}</b><small>${r.turn}턴 · 조사 ${r.prepSpent} AP</small></div><div><small>현재 최고</small><b>${best?best.rank+' · '+best.score+'점':'기록 없음'}</b><small>${best?best.turn+'턴 · 조사 '+best.prepSpent+' AP':''}</small></div></div>${win&&x.stars<3?`<p class="next-goal">다음 도전: ${x.goals.filter(g=>!g.ok).map(g=>E(g.label)).join(' · ')}</p>`:win?'<p class="next-goal">S등급을 유지하며 대원과 방벽을 보호하고 남은 마력을 늘려 보세요.</p>':''}</div>
 ${x.information?intelReport(r,x):''}
 <div class="proof-panel"><h3>작전 검증</h3><p>${E(r.advice?.text||'근거 부족 · 보류')}</p>${x.sources.map(y=>`<blockquote>${E(y.quote)}<small>${E(y.title)} · ${y.year}년 p.${y.page}</small></blockquote>`).join('')}<p><b>${x.correct?'검증 완료':'검증 미완료'}</b> · ${c.targets.map(t=>E(t.name)+': '+(X.verifiedOrder(r,t)&&r.usedBy[t.name]?.includes(t.weak)?'현재 근거와 약점 적중 확인':'근거 또는 실제 약점 공략 미확인')).join(' · ')}</p>${c.id==='audit'&&!r.advice?.cert?'<p>인장 대조표가 누락되었습니다. 같은 연도의 보고서도 출처를 확인해야 합니다.</p>':''}</div>
 ${showActions?`<div class="actions">${btn(win?'최고 기록 재도전':'같은 원정 재도전','expNext','','gold')}${btn('도전 게시판','expBoard','','secondary')}${btn('길드로','home','','ghost')}</div>`:''}<details><summary>평가 기준과 실제 RAG</summary><p>검증된 승리 40점, 선택 목표당 15점, 잔여 대원 체력·마을 방벽·${r.masteryVersion?'MP':'AP'} 최대 15점. S등급은 목표 3개 모두 달성, A등급은 2개, B등급은 0~1개입니다. 등급 → 점수 → 소요 턴 → 조사 AP 순으로 개인 최고 기록을 갱신합니다. ${r.masteryVersion?'정보 분석은 검색 필수 근거 25, 전달 25, 답변 20, 출처 15, Context 효율 15점입니다. 모든 필수 근거와 검증에 성공하고 Context 낭비가 없어야 정보 S입니다.':''} 검색은 모의 BM25 및 사전 벡터, 작전 제안은 근거 텍스트의 규칙 기반 추출입니다. 전투 규칙은 별도의 교육용 시뮬레이션입니다.</p></details></section>`;
};
 function intelReport(r,x){
 const i=x.information,prev=x.previousInfo,best=x.bestInfo;
 const by=(z)=>z?z.rank+' · '+z.score+'점':'미평가';
 const trace=r.searchTrace||[];
 return `<section class="intel-report"><div class="intel-heading"><div><small>전투와 별도 평가 · RAG</small><h3>정보 분석 숙련도</h3><p>${i.score} / 100점 · 근거 효율 ${i.precision}%</p></div><div class="rank-medal">${E(i.rank)}</div></div><div class="intel-bar"><i style="width:${i.score}%"></i></div><div class="intel-compare"><span>이전 최고 <b>${by(prev)}</b></span><span>이번 결과 <b>${by(i)}</b></span><span>현재 최고 <b>${by(best)}</b></span></div>${x.dualMastered?'<p class="intel-achievement">✦ 전술·정보 동시 S 달성 기록 보유</p>':''}<div class="intel-diagnostic"><b>${i.reason==='success'?'조사 성공':'다음 작전에서 개선할 점'}</b><p>${E(i.tip)}</p></div><div class="intel-stages">${i.stages.map(z=>`<div class="intel-stage ${z.ok?'ok':'needs'}"><span aria-label="${z.ok?'정상':'개선 필요'}">${z.ok?'✓':'!'}</span><div><b>${E(z.label)}</b><small>${E(z.detail)}</small></div></div>`).join('')}</div>
 <details class="intel-chain"><summary>LangChain 작전 연결 보기</summary><p>색인( Document → TextSplitter → Embedding → VectorStore )과 질문 실행( Retriever → Context → Prompt → Reader → OutputParser )은 서로 다른 과정입니다. 이 원정은 미리 분할된 기록을 사용합니다.</p><dl><dt>Document</dt><dd>원문과 메타데이터(제목·연도·쪽수) · 색인 ${r.index.length}개</dd><dt>Retriever.invoke(query)</dt><dd>${trace.length?E(trace.map(q=>q.config.query+' · K='+q.config.k+' → '+q.ids.length+'개').join(' / ')):'검색 기록 없음'}</dd><dt>Context</dt><dd>${E(X.selected(r).map(q=>q.title+' p.'+q.page).join(' / ')||'전달 없음')}</dd><dt>ChatPromptTemplate</dt><dd>${r.promptPolicy==='grounded'?'올해 기록 + 충돌 확인 + 근거 부족 시 보류':'첫 일치 기록 추출'}</dd><dt>RunnableSequence</dt><dd>Prompt → 규칙 기반 Reader → 결과 문자열. 실제 모델 대신 교육용 읽기 로직을 연결합니다.</dd></dl>
 <button type="button" class="btn secondary wide" data-act="expChain">실제 LangChain 체인으로 작전 재생</button><div id="intelChainOutput" aria-live="polite" class="intel-chain-output" hidden></div><p class="subtle">검색은 본편의 모의 엔진입니다. 재생은 로컬 LangChain 라이브러리의 Document, ChatPromptTemplate, RunnableSequence, StringOutputParser를 사용하며 외부 API를 호출하지 않습니다. 실제 LangChain의 splitter · vector store · retriever 실험은 <a href="legacy.html">기존 길드의 마법 공방</a>에서 이어갈 수 있습니다.</p></details></section>`;
 }

 // Onboarding is driven by the actual expedition state; no fake answers or victories.
 function guideStep(r){return r.stage==='brief'?0:r.stage==='plan'?(r.library.length?2:1):r.stage==='battle'||r.stage==='aftermath'?3:4}
 function guideProgress(r){
  const n=guideStep(r),labels=['의뢰','탐색','근거','전투','결과'];
  return `<nav class="guide-steps" aria-label="첫 원정 진행">${labels.map((v,i)=>`<span class="${i===n?'on':i<n?'done':''}" ${i===n?'aria-current="step"':''}><b>${i<n?'✓':i+1}</b>${v}</span>`).join('')}</nav>`;
 }
 function actionHint(r){
  const a=r.stage==='plan'?X.advice(r):r.advice,order=X.currentOrder(r),m=r.stage==='battle'?X.enemyMove(r):null;
  let title='',line='';
  if(r.stage==='brief'){title='마을을 구하기 위해 은랑의 약점을 조사하세요.';line='올해(1024년)의 기록을 찾아 토벌대에 전달해야 합니다.'}
  else if(r.stage==='plan'){
   if(!r.searches){title='기록 보관소에서 약점을 찾아보세요.';line='검색어를 입력하고 기록 탐색 버튼을 누르세요. 검색에는 AP가 필요합니다.'}
   else if(!r.library.length){title='기록을 찾지 못했어요. 검색을 바꿔 보세요.';line='다른 이름이나 더 구체적인 단어를 입력하세요. 발행 연도와 검색 방식도 확인하세요.'}
   else if(!r.packed.length){title='토벌대에 전달할 근거 기록을 선택하세요.';line='의뢰의 대상과 연도를 확인하세요. 검색 점수가 높아도 정답이라는 뜻은 아닙니다.'}
   else if(!a?.spell){title='아직 믿을 만한 작전이 없어요.';line='선택한 기록이 올해의 약점을 설명하는지 확인하고 필요한 기록만 담으세요.'}
   else{title='리아의 작전 제안을 확인하고 출정하세요.';line='가방에 담은 기록만 리아에게 전달됩니다. 실제 전투에서 제안을 활용하세요.'}
   if(r.ap===0&&r.guided&&!a?.spell)line+=' 행동력이 부족하면 입문 조사를 재정비할 수 있어요.';
  }else if(r.stage==='battle'){
   if(order?.spell&&X.canSkill(r,order.spell)){title='작전 제안: '+X.skills.find(k=>k.id===order.spell)?.name+' 사용 가능';line='전달한 기록을 근거로 공격하거나, 예고된 '+m.name+'에 대비해 방어하세요.'}
   else if(order?.spell){title='마력이 부족합니다. 방벽으로 마력을 회복하세요.';line='방벽은 피해를 줄이고 MP를 1 회복합니다. 검격은 MP를 쓰지 않습니다.'}
   else{title='약점 근거가 불충분합니다.';line='공격은 가능하지만 근거가 검증되지 않으면 의뢰 성공으로 인정되지 않습니다. 필요하면 철수하세요.'}
  }else if(r.stage==='aftermath'){title='토벌대를 구할 후속 작전을 선택하세요.';line='구조 또는 마을 방어를 선택한 후 다시 도전할 수 있습니다.'}
  else if(r.stage==='report'){title=r.result?.win?'원정 성공! 다음 의뢰에 도전하세요.':'결과를 살펴보고 다시 도전하세요.';line=r.result?.win?'검색과 근거 선택이 어떤 작전으로 이어졌는지 확인하세요.':r.result?.information?.tip||'작전 기록과 전투 결과를 확인하세요.'}
  return `<section class="guide-now" role="status"><div><small>지금 할 일</small><b>${E(title)}</b><p>${E(line)}</p></div></section>`;
 }
 function guideBrief(r){
  return `<div class="guide-brief-grid"><section class="paper guide-brief"><div class="exp-npc">${face(7)}<div><small>토벌대장 루크</small><p>길드장님, 은랑이 마을을 습격했습니다! 무턱대고 공격하면 대원들이 다칠 수 있어요.</p></div></div><div class="guide-mission"><small>의뢰 · 1024년</small><h2>은랑의 약점을 찾아 마을을 구하세요.</h2><p>기록 보관소를 조사하면 어떤 마법이 효과적인지 알아낼 수 있습니다.</p></div>${btn('기록 보관소 조사하기','expStart','','gold wide')}<p class="subtle">처음에는 한 번에 하나씩 안내합니다. 정답은 직접 판단하세요.</p></section>${arena(r)}</div>`;
 }
 function guidePlan(s,r){
  const cfg=r.config,b=X.budget(r),a=X.advice(r),found=r.library.length>0;
  const settings=`<details class="guide-advanced"><summary>검색 설정 바꾸기</summary><fieldset class="exp-method"><legend>검색 방식</legend>${[[0,'키워드',1,'같은 단어 찾기'],[1,'의미',2,'비슷한 표현 찾기'],[2,'혼합',3,'두 방식 결합']].map(([v,n,cost,desc])=>`<label class="exp-radio"><input name="method" type="radio" value="${v}" ${cfg.method===v?'checked':''}><span><b>${n}</b><small>${desc} · ${cost} AP</small></span></label>`).join('')}</fieldset><div class="form-pair"><div><label for="expK">최대 후보 수 (Top-K)</label><select name="k" id="expK">${[1,2,3,4,5].map(v=>opt(v,v+'개'+(v>3?' (+1 AP)':''),cfg.k)).join('')}</select></div><div><label for="expYear">발행 연도</label><select id="expYear" name="filter">${[[0,'모든 판본'],[1024,'1024년'],[1023,'1023년']].map(([v,n])=>opt(v,n,cfg.filter)).join('')}</select></div></div><label class="check"><input name="rerank" type="checkbox" ${cfg.rerank?'checked':''}> 후보 재정렬 (+1 AP)</label><p class="subtle">후보 수는 검색 결과의 최대 개수입니다. 검색 점수 자체는 정답 확률이 아닙니다.</p></details>`;
  const form=`<form id="expSearchForm"><label for="expQuery">찾고 싶은 정보</label><input id="expQuery" name="query" maxlength="90" value="${E(cfg.query)}" placeholder="예: 은빛 늑대 약점" required>${r.searches?settings:`<input type="hidden" name="method" value="${cfg.method}"><input type="hidden" name="k" value="${cfg.k}"><input type="hidden" name="filter" value="${cfg.filter}">`}<button type="submit" id="expSubmit" class="btn gold wide" ${X.price(cfg)>r.ap?'disabled':''}>기록 탐색하기 · ${X.price(cfg)} AP</button><p class="subtle" id="expCost">남은 행동력 ${r.ap} · 비용 ${X.price(cfg)}</p>${r.searches&&!r.hits.length?btn('추천 검색어 다시 넣기','expGuideQuery','','secondary wide'):''}</form>`;
  const cards=r.library.map(x=>{const on=r.packed.includes(x.id);return `<button type="button" class="evidence-card guide-record ${on?'evidence-selected':''}" data-act="expPack" data-id="${E(x.id)}" aria-pressed="${on}"><div><strong>${E(x.title)}</strong><span>${on?'✓ 선택됨':'＋ 선택'}</span></div><small>발행 ${E(x.year)}년 · p.${E(x.page)}</small><p>${E(x.text)}</p></button>`}).join('');
  return `<section class="paper guide-plan"><div class="guide-resource"><strong>의뢰: 1024년 은랑의 약점</strong><span>행동력 ${r.ap}/${X.MAX} AP</span></div>${!found?`<h2>기록 보관소</h2><p>올해의 약점 기록을 찾을 수 있도록 검색어가 준비되어 있어요. 직접 바꿀 수도 있습니다.</p>${form}${r.searches?`<div class="guide-feedback" role="status"><b>이번 검색 결과 0개</b><p>기록이 없다는 뜻은 아닙니다. 검색어와 조건을 바꿔 보거나 추천 검색어를 사용하세요.</p></div>`:''}`:`<section id="guideEvidence" tabindex="-1" class="guide-evidence"><h2>어떤 기록을 전달할까요?</h2><p>올해는 <b>1024년</b>입니다. 기록의 내용과 발행 연도를 비교하고 필요한 기록을 누르세요.</p>${!r.hits.length?'<div class="guide-feedback">이번 검색에서는 새 기록이 없었습니다. 앞서 확보한 기록은 남아 있어요.</div>':''}<div class="guide-records">${cards}</div><div class="guide-selected"><b>가방에 담은 기록 ${r.packed.length}개</b><small>${b.used}/${b.capacity}칸 · 선택한 기록만 전달됩니다.</small></div><div class="tactical-advice guide-advice">${face(0)}<div><b>리아의 작전 제안</b><p>${r.packed.length?E(a.text):'전달할 기록을 선택하면 내용을 읽고 작전을 제안할게요.'}</p>${a.sources?.map(y=>`<small>${E(y.title)} · ${y.year}년 p.${y.page}</small>`).join('')||''}${r.packed.length&&!a.source?'<small>올해의 약점을 뒷받침할 기록이 부족합니다. 다른 기록을 확인해 보세요.</small>':''}</div></div>${btn(!r.packed.length?'기록을 먼저 선택하세요':a.source?'작전 전달하고 출정하기 →':'근거가 부족한 채 출정하기','expLaunch','',a.source?'gold wide':'secondary wide',!r.packed.length||b.left<0)}${b.left<0?'<p class="warn">가방 용량을 줄여 주세요.</p>':''}</section><details class="guide-search-again"><summary>다른 기록을 더 찾아보기</summary>${form}</details>`}${r.ap===0?'<div class="guide-feedback"><p>행동력이 모두 소진되었습니다. 확보한 기록으로 출정하거나 처음부터 조사할 수 있어요.</p>'+btn('입문 조사 재정비 (사용한 AP·선택 초기화)','expGuideReset','','secondary wide')+'</div>':''}<details class="guide-learning"><summary>방금 조작의 의미</summary><p>검색(Retrieval)은 보관소에서 후보를 찾는 과정입니다. 가방에 담는 것은 생성기에 전달할 Context를 구성하는 과정입니다. 모의 실습이며 실제 AI 호출은 없습니다.</p></details></section>`;
 }
 function guideReport(r){
  const x=r.result,info=x.information,won=x.win,correct=x.correct;
  return `<section class="paper guide-report"><div class="guide-verdict ${won?'won':''}"><span aria-hidden="true">${won?'✦':'!'}</span><div><h2>${won?'첫 원정 성공!':'이번 원정은 실패했습니다.'}</h2><p>${won?'전술 '+x.challengeRank+' · 정보 '+(info?.rank||'—')+' · +'+x.gold+' G · 원정 인장 획득':x.outcome==='unverified'?'적은 저지했지만 작전의 출처 또는 약점 적용이 검증되지 않았습니다.':'대원과 마을을 보호할 새로운 전략이 필요합니다.'}</p></div></div>${won?`<div class="guide-learned"><h3>방금 사용한 기술이 RAG입니다.</h3><ol><li><b>검색 · Retrieval</b><span>보관소에서 관련 기록을 찾았어요.</span></li><li><b>근거 추가 · Augmentation</b><span>선택한 문서를 가방에 담아 리아에게 전달했어요.</span></li><li><b>답변 생성 · Generation</b><span>리아가 전달된 근거로 작전을 제안했고, 실제 전투에 활용했어요.</span></li></ol><p class="subtle">게임은 규칙 기반 모의 생성기를 사용합니다. 실제 LLM 호출은 아닙니다.</p></div><div class="guide-next-quest"><h3>다음 의뢰: 잊힌 초판의 기록</h3><p>이번에는 가장 오래된 조사 결과가 필요해요. 의뢰마다 무엇이 관련 근거인지 달라집니다.</p>${btn('다음 의뢰 시작 →','begin','past','gold wide')}</div>`:`<div class="guide-feedback"><b>다음 도전에서 확인할 점</b><p>${E(info?.reason!=='success'&&info?.tip?info.tip:x.outcome==='unverified'?'올바른 최신 기록을 담고 제안된 약점 마법을 실제로 사용해 보세요.':'적의 공격 예고에 맞춰 방벽으로 피해를 줄이고 마력을 회복하세요.')}</p></div>${btn('같은 의뢰 다시 도전','expNext','','gold wide')}`}<div class="actions">${won?btn('첫 원정 최고 기록 도전','expNext','','secondary'):''}${btn('길드로 돌아가기','home','','ghost')}</div><details class="guide-result-details"><summary>전술·정보 분석 등급 및 상세 원정 기록</summary>${report(r,false)}</details></section>`;
 }
 function guided(s,r){
  const step=guideProgress(r),head=`<div class="guide-heading"><div><small>입문 원정 · 은빛 숲</small><h1>은랑의 습격</h1></div>${r.stage!=='report'?btn('전체 기능 보기','expGuideOff','','ghost'):''}</div>`;
  return `<div class="expedition-screen guided-expedition stage-${r.stage}">${head}${step}${r.stage==='brief'?guideBrief(r):r.stage==='plan'?actionHint(r)+guidePlan(s,r):r.stage==='battle'?actionHint(r)+arena(r)+hud(r)+battle(r):r.stage==='aftermath'?actionHint(r)+aftermath(r):guideReport(r)}${r.stage==='battle'||r.stage==='report'?logs(r):''}</div>`;
 }
 function render(s){
  const e=X.state(s),r=X.get(s);if(e.showBoard||!r)return board(s);if(X.legacy(r))return ExpeditionView321.render(s)+(r.stage==='report'?'<div class="actions">'+btn('도전 게시판','expBoard','','gold')+'</div>':'');if(r.guided)return guided(s,r);
  return `<div class="expedition-screen stage-${r.stage}"><div class="exp-heading"><div><small>실전 원정 · 제${r.number}차</small><h1>${E(X.current(r).title)}</h1></div><span class="stage-chip">${({brief:'의뢰 접수',plan:'작전 준비',battle:'전투 진행',aftermath:'후속 대응',report:'결과 보고'})[r.stage]}</span></div>${['plan','battle','aftermath'].includes(r.stage)?actionHint(r):''}${arena(r)}${hud(r)}${['plan','battle'].includes(r.stage)?goalsPanel(r,true):''}${r.stage==='brief'?brief(r):r.stage==='plan'?plan(s,r):r.stage==='battle'?battle(r):r.stage==='aftermath'?aftermath(r):report(r)}${logs(r)}</div>`;
 }
 return {render};
})();