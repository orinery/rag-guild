// Standalone 3.2.4 game UI; all decisions are evaluated by Wolf.
(()=>{
 'use strict';
 const root=document.getElementById('wolfRoot');
 const escapeText=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
 const E=escapeText, btn=(t,act,cls='',extra='')=>'<button type="button" class="btn '+cls+'" data-act="'+act+'" '+extra+'>'+t+'</button>';
 const link=(text,href)=>'<a class="quiet-link" href="'+href+'">'+text+'</a>';
 const med=s=>s===2?'금빛':s===1?'은빛':'미획득';
 let raw;try{raw=localStorage.getItem(Wolf.KEY)}catch{}
 let s=Wolf.restore(raw),notice='',expReady=0;
 const save=()=>{try{localStorage.setItem(Wolf.KEY,JSON.stringify(s))}catch{}};
 const M=()=>Wolf.mission(s.mission),R=()=>s.run;
 const title=(small,big)=>'<div class="heading"><p>'+small+'</p><h1>'+big+'</h1></div>';
 const portrait=(i)=>face(i);
 const npc=(i,name,line)=>'<div class="npc">'+portrait(i)+'<div><strong>'+name+'</strong><p>'+line+'</p></div></div>';
 const pips=n=>'<span class="pips" aria-label="행동력 '+n+' / '+Wolf.MAX_AP+'">'+Array.from({length:Wolf.MAX_AP},(_,i)=>'<i class="'+(i<n?'charged':'')+'"></i>').join('')+'</span>';
 function top(){
  const inExp=s.view==='expedition',inQuest=['brief','prep','search','bag','report'].includes(s.view),count=Object.keys(s.medals).length;
  return '<header class="top"><div class="brand"><span class="crest" aria-hidden="true">◆</span><div><b>RAG GUILD</b><small>모험가 길드 · 3.2.4</small></div></div><div class="topright">'+(inExp?'<span class="resource">'+(Expedition322.state(s).showBoard?'도전 게시판':'원정 AP '+(Expedition322.get(s)?.ap??Expedition322.MAX)+'/'+Expedition322.MAX)+'</span>'+btn('길드로','home','ghost'):inQuest?'<span class="resource">탐색력 '+R().ap+'/'+Wolf.MAX_AP+pips(R().ap)+'</span>'+btn('길드로','home','ghost'):'<span class="resource"><span aria-hidden="true">✦</span> 인장 '+count+'/'+Wolf.missions.length+'</span>'+link('기존 길드 2.1','legacy.html'))+'</div></header>'
 }
 function steps(){
  const work=!!M()?.prep;
  const i=(work?['brief','prep','search','bag','report']:['brief','search','bag','report']).indexOf(s.view);
  const labels=work?['의뢰','작업실','탐색','가방','결과']:['의뢰','탐색','가방','결과'];
  return '<nav class="steps" aria-label="의뢰 진행">'+labels.map((x,j)=>'<span class="'+(j===i?'on':j<i?'done':'')+'" '+(j===i?'aria-current="step"':'')+'><b>'+(j<i?'✓':j+1)+'</b>'+x+'</span>').join('')+'</nav>'
 }
 const sceneFor=m=>['past','compare'].includes(m.id)?'archive':Guild32.region(m.id)?.art||'forest';
 const scene=(variant,text)=>'<div class="scene '+variant+'"><div class="scene-caption">'+text+'</div></div>';
 const foot=()=>'<footer class="foot"><span>교육용 시뮬레이션 · 외부 AI 호출 없음</span>'+link('기술 도구와 기존 본편','legacy.html')+'</footer>';
 function welcome(){
  const active=Expedition322.active(s),r=Expedition322.get(s),resume=active&&r?.guided;
  return '<section class="guide-landing"><div class="guide-landing-copy"><div class="guide-kicker">첫 번째 의뢰 · 은빛 숲</div><h1>은랑의 습격</h1><p class="guide-lead">모험가 길드의 새로운 길드장이 되어 마을을 구하세요.</p>'+npc(0,'리아','길드장님, 은랑의 약점을 아무도 모른대요! 기록에서 단서를 찾아 토벌대를 도와주세요.')+'<div class="guide-mission"><small>현재 목표</small><b>은랑의 약점을 조사하고 마을을 지켜 주세요.</b></div>'+btn(resume?'입문 원정 이어하기':'첫 의뢰 시작','expIntro','gold wide')+'<p class="guide-time">검색 → 근거 선택 → 마법 전투 · 단계별 안내</p>'+btn('전체 길드 둘러보기 (안내 건너뛰기)','skipIntro','ghost wide')+'</div><div class="guide-landing-art">'+scene('forest','은빛 숲 · 마을 북쪽')+'</div></section>'+foot();
 }
 function lobby(){
  if(!s.onboardingDismissed&&!Object.keys(s.medals).length&&!s.resume&&(!Expedition322.active(s)||Expedition322.get(s)?.guided))return welcome();
  let resumable=!!s.resume&&!!R()&&!!M()&&s.resume!=='report';
  const next=(s.guidedJourney?['now','past','compare','harbor','frost','bell','moon','cargo','royal']:['now','harbor','frost','bell','moon','cargo','royal','past','compare']).find(id=>Wolf.unlocked(s,id)&&!s.medals[id])||'royal';
  const featured=[...new Set([next,...Wolf.missions.filter(m=>Wolf.unlocked(s,m.id)&&!s.medals[m.id]).map(m=>m.id),'now','harbor'])].slice(0,3).map(Wolf.mission);
  return '<section class="hall-hero hall-'+Guild32.hall(s)+'"><div class="halo"></div><div class="hero-inside"><div class="eyebrow">'+Guild32.rank(s)+'등급 · 은빛 숲</div><h1>'+Guild32.hallName(s)+'</h1><p>모험가의 운명은<br>길드의 정보에 달려 있습니다.</p><div class="hero-npc">'+npc(0,'리아','길드장님, 다음 원정을 준비해요. 지도와 시설을 확인할 수 있어요!')+'</div>'+btn(resumable?'진행 중인 원정 이어하기':'추천: '+Wolf.mission(next).title,resumable?'resume':'begin','gold',resumable?'':'data-id="'+next+'"')+btn(Expedition322.active(s)?'은랑 원정 이어하기':'은랑 도전 게시판','begin','ghost','data-id="now"')+'</div></section>'+GrowthView32.dashboard(s)+
   '<section class="lobby-board"><div class="section-head"><div><small>추천 의뢰</small><h2>원정 게시판</h2></div>'+btn('원정 일지','history','ghost')+'</div><div class="mission-grid">'+featured.map((m,i)=>{
    const open=Wolf.unlocked(s,m.id),grade=s.medals[m.id]||0;
    return '<article class="mission-card '+(!open?'locked':'')+'">'+scene(sceneFor(m),grade?med(grade)+' 인장':open?'의뢰 접수 가능':'잠김')+'<div class="mission-content"><small>'+(m.prep?'기록 작업실 · ':'')+m.place+'</small><h3>'+m.title+'</h3><p>'+m.goal+'</p>'+btn(open?(grade?'다시 도전':'의뢰 확인'):'이전 의뢰 성공 시 해금','begin',open?'secondary':'ghost','data-id="'+m.id+'" '+(!open?'disabled':''))+'</div></article>'
   }).join('')+'</div><div class="actions">'+btn('모든 지역과 의뢰 보기','map','gold wide')+(!Expedition322.active(s)?btn('첫 의뢰 안내 다시 보기','expIntro','secondary wide'):'')+'</div></section>'+foot()
 }
 function brief(){
  const m=M();
  return steps()+'<section class="brief-layout"><div class="brief-scene '+sceneFor(m)+'"><div class="scene-caption">'+m.place+'</div></div><article class="paper brief">'+title('새 의뢰 · '+m.place,m.title)+npc(m.id==='now'?7:6,m.id==='now'?'토벌대장 루크':'왕실 감사관',m.brief)+'<div class="goal"><span>원정 목표</span><strong>'+m.goal+'</strong></div><div class="brief-rules"><div><b>'+Wolf.MAX_AP+'</b><small>탐색 행동력</small></div><div><b>160</b><small>가방 용량</small></div><div><b>✦</b><small>원정 인장</small></div></div><p class="subtle">어떤 기록을 찾고 전달할지 직접 판단하세요. 실패해도 행동력을 회복해 다시 도전할 수 있습니다.</p>'+GrowthView32.brief(s)+btn(m.prep?'기록 작업실 열기':'탐색가 파견 준비','enter','gold wide')+'</article></section>'+foot()
 }
 const options=(values,current)=>values.map(([v,label])=>'<option value="'+v+'" '+(String(v)===String(current)?'selected':'')+'>'+label+'</option>').join('');
 function searchView(){
  const m=M(),r=R(),c=r.config,price=Wolf.actionCost(c),lesson=!!s.guidedJourney&&['past','compare'].includes(m.id)&&!s.medals[m.id];
  return steps()+'<div class="field-head"><div class="field-art forest"></div>'+title(m.title,'기록을 탐색하자')+'<p class="objective">'+m.goal+'</p></div>'+
  GrowthView32.support(s)+'<div class="field-grid"><section class="paper control"><div class="section-head"><h2>탐색 작전</h2>'+portrait(5)+'</div>'+(r.archive?'<div class="index-summary"><span>등록 조각 '+Archive31.rows(r.archive).length+'/'+(r.archive.cap||Archive31.CAP)+'</span>'+btn('작업실로','prepBack','ghost')+'</div>':'')+'<form id="searchForm"><label for="query">검색어 <small>Query</small></label><input id="query" name="query" type="text" maxlength="90" required value="'+E(c.query)+'" placeholder="검색할 대상과 조건">'+
  (lesson?'<details class="guide-advanced"><summary>검색 방식 바꾸기</summary>':'')+'<fieldset><legend>검색 방식</legend><div class="choices">'+Wolf.modeNames.map((x,i)=>'<label class="choice"><input type="radio" name="method" value="'+i+'" '+(c.method===i?'checked':'')+'><span><b>'+x+'</b><small>'+['BM25 · 1 AP','Vector · 1 AP','Hybrid · 2 AP'][i]+'</small></span></label>') .join('')+'</div></fieldset>'+(lesson?'</details>':'')+
  '<div class="form-pair"><div><label for="k">최대 후보 <small>Top-K</small></label><select name="k" id="k">'+options([1,2,3,4,5].map(x=>[x,x+'개'+(x>3?' (+1 AP)':'')]),c.k)+'</select></div><div><label for="filter">발행 연도</label><select name="filter" id="filter">'+options([[0,'모든 판본'],[1024,'1024년'],[1023,'1023년']],c.filter)+'</select></div></div>'+
  (Guild32.has(s,'stars')?'<label for="min">검색 문턱 <small>유사도 기준</small></label><select name="min" id="min">'+options([0,10,20,35,50,65,80,100].map(n=>[n,n+'%']),c.min)+'</select><p class="subtle">기준 이상 점수를 가진 후보만 가져옵니다.</p>':'')+
  (lesson?'<details class="guide-advanced"><summary>추가 검색 옵션</summary>':'')+'<label class="check"><input type="checkbox" name="rerank" '+(c.rerank?'checked':'')+'><span>후보 재정렬 <small>+1 AP · 최신판 가중치</small></span></label>'+(lesson?'</details>':'')+
  '<button class="btn gold wide" type="submit" id="sendSearch" '+(price>r.ap?'disabled':'')+'>탐색가 파견 · '+price+' AP</button><p class="form-note" id="searchPrice" aria-live="polite">남은 행동력 '+r.ap+' · 파견 비용 '+price+'</p></form>'+
  '<details><summary>레온의 조언</summary><p>키워드는 정확한 단어에 강하고, 의미 검색은 사전에 연결된 다른 표현을 찾습니다. Top-K는 최대 후보 수입니다. 재정렬은 가져온 후보 내에서만 작동합니다.</p><p>높은 유사도 점수는 정답 확률이 아닙니다.</p></details></section>'+
  '<section class="paper result-col"><div class="section-head"><div><small>탐색가의 보고</small><h2>발견한 기록</h2></div><span class="tag">'+r.hits.length+'개</span></div>'+
  (r.last?'<p class="last-config">'+E(r.last.query)+' · '+Wolf.modeNames[r.last.method]+' · K '+r.last.k+' · '+(r.last.filter?r.last.filter+'년':'모든 판본')+(r.last.rerank?' · 재정렬':'')+' · 문턱 '+r.last.min+'%</p><p class="subtle">'+r.ranked+'개가 문턱을 통과했습니다. 결과는 마지막 파견 기준입니다.</p>'+
   (r.hits.length?r.hits.map((x,i)=>record(x,i,false)).join(''):'<div class="empty"><span>◇</span><b>기록을 발견하지 못했어요.</b><p>검색어 또는 검색 조건을 바꾸어 다시 시도할 수 있습니다.</p></div>')+
   ArchiveView31.scoreMap(r,r.mapFocus)+'<div class="actions">'+btn(r.hits.length?'검색된 기록 고르기 →':'근거 없이 보고하기','bag',r.hits.length?'gold wide':'secondary wide')+'</div>':
   '<div class="empty"><span>⌕</span><b>아직 탐색가가 출발하지 않았습니다.</b><p>검색 전략을 정하고 파견해 보세요.</p></div>')+
  (r.ap===0?'<p class="subtle">행동력을 모두 사용했습니다. 마지막 결과로 의뢰를 진행하거나 이번 시도를 재정비할 수 있어요.</p>'+btn('탐색 재정비','retry','ghost'):'')+'</section></div>'+foot()
 }
 function record(x,i,isBag){
  const isPacked=isBag&&R().packed.includes(x.id);
  const inner='<div class="slip-top"><span class="ordinal">'+(i+1)+'</span><div><strong>'+E(x.title)+'</strong><small>'+(x.year&&x.page?x.year+'년 · p.'+x.page:'서지 없음')+'</small></div><span class="score">'+(R().last?.rerank?x.relevance:x.score).toFixed(2)+'</span></div><p>'+E(x.text)+'</p><div class="slip-bottom"><span>용량 '+x.weight+'칸</span>'+(isBag?'<span class="pack-label">'+(isPacked?'✓ 담긴 기록':'＋ 가방에 담기')+'</span>':'<span>의미 '+x.sim.toFixed(2)+'</span>')+'</div>';
  return isBag?'<button type="button" class="slip selectable '+(isPacked?'packed':'')+'" data-act="pack" data-id="'+E(x.id)+'" aria-pressed="'+isPacked+'">'+inner+'</button>':'<article class="slip">'+inner+'</article>'
 }
 function bag(){
  const m=M(),r=R(),b=Wolf.budget(s),rows=Wolf.selected(s),pct=Math.min(100,b.used/b.capacity*100);
  const conflicting=rows.some(x=>x.year===1023&&/약점은/.test(x.text))&&rows.some(x=>x.year===1024&&/약점은/.test(x.text));
  return steps()+'<div class="field-head bag-head"><div class="field-art satchel-art"></div>'+title(m.title,'마법 가방을 꾸리자')+'<p class="objective">'+m.goal+'</p></div>'+
   GrowthView32.support(s)+'<div class="field-grid bag-grid"><section class="paper capacity"><div class="section-head"><h2>마법 가방</h2><span class="tag '+(b.left<0?'danger-tag':'')+'">'+b.used+' / '+b.capacity+'</span></div><div class="bag-meter '+(b.left<0?'over':'')+'" role="meter" aria-label="가방 용량" aria-valuemin="0" aria-valuemax="'+b.capacity+'" aria-valuenow="'+Math.min(b.used,b.capacity)+'"><i style="width:'+100*b.fixed/b.capacity+'%"></i><b style="width:'+Math.min(100*b.context/b.capacity,100-100*b.fixed/b.capacity)+'%"></b></div><div class="meter-legend"><span>기본 '+b.fixed+'칸</span><span>근거 '+b.context+'칸</span><strong class="'+(b.left<0?'warn':'')+'">'+(b.left<0?Math.abs(b.left)+'칸 초과':b.left+'칸 남음')+'</strong></div>'+
   npc(0,'리아','가방에 담긴 기록만 읽고 답할게요. 필요 없는 기록을 남겨 두는 것도 실력이랍니다.')+
   '<div class="selected-list"><h3>담긴 기록 · '+rows.length+'개</h3>'+(rows.length?rows.map(x=>'<button class="chip" data-act="pack" data-id="'+E(x.id)+'" type="button" aria-label="'+E(x.title)+' 빼기">'+E(x.title)+' <span>×</span></button>').join(''):'<p class="subtle">아직 담긴 기록이 없습니다.</p>')+'</div>'+
   (conflicting?'<p class="warning">서로 다른 연도의 약점 기록이 담겨 있습니다. 의뢰에 두 판본이 모두 필요한지 확인하세요.</p>':'')+
   '<details><summary>용량 계산 · Context Window</summary><p>질문, 지시, 답변 예약과 출처를 포함한 교육용 토큰 계산입니다. 실제 모델의 토큰 수와 다릅니다.</p><p>기본 지시: '+E(b.prompt)+'</p></details></section>'+
   '<section class="paper result-col"><div class="section-head"><div><small>마지막 탐색 결과</small><h2>근거 카드</h2></div><span class="tag">'+r.hits.length+'개</span></div><p class="subtle">기록을 눌러 담거나 빼세요. 검색 순위대로 리아에게 전달됩니다.</p>'+
   (r.hits.length?r.hits.map((x,i)=>record(x,i,true)).join(''):'<div class="empty"><b>가방에 담을 기록이 없습니다.</b><p>다시 탐색하거나 현재 근거 부족을 보고할 수 있습니다.</p></div>')+
   '<div class="dispatch"><div class="dispatch-info"><strong>'+rows.length+'개 전달 · '+b.used+'/'+b.capacity+'칸</strong><small>'+(!rows.length?'근거가 없으면 답변이 보류됩니다.':b.left<0?'가방의 용량이 초과되었습니다.':'판본과 내용을 다시 확인하세요.')+'</small></div><div class="actions">'+btn('다시 탐색','search','secondary')+btn('원정 출발 →','dispatch','gold')+'</div></div></section></div>'+foot()
 }
 const reasonNames={parsing:'문서 복원 누락',chunking:'문맥 분할 오류',index:'색인 등록/갱신 누락',retrieval:'검색 누락',context:'근거 전달 누락',generation:'판본 충돌 또는 해석 실패',capacity:'가방 용량 초과',citation:'출처 오류',success:'검증 완료'};
 const reportStatus=x=>x.campaign?(x.win?(x.challengeRank?x.challengeRank+'등급':x.grade===2?'대성공':'토벌 성공'):x.outcome==='unverified'?'검증 미완료':'원정 철수'):x.win?(x.grade===2?'대성공':'성공'):(x.reason==='capacity'?'전달 중단':x.mission==='now'&&x.answer?.includes('마법')&&!x.correct?'원정 철수':x.mission&&x.mission!=='now'?'검수 반려':'원정 보류');
 function report(){
  const m=M(),r=R(),x=r.result;
  const status=reportStatus(x);
  const flags=[...(m.prep?[['현재 복원',x.parsedOK],['현재 분할',x.chunkOK],['색인',x.indexOK]]:[]),['검색',x.retrieved],['근거 전달',x.included&&x.budget.left>=0],['답변',x.correct&&x.budget.left>=0],['출처',x.correct&&x.cited&&x.budget.left>=0]];
  return steps()+'<section class="report-scene '+sceneFor(m)+' '+(x.win?'victory':'retreat')+'"><div class="scene-caption">'+m.place+' · 제'+x.number+'차 보고</div>'+traveler()+'<div class="stamp '+(x.win?'won':'lost')+'"><span>'+ (x.win?'✦':'!')+'</span>'+status+'</div></section>'+
    '<section class="paper report-box"><div class="report-title"><div><small>'+m.title+'</small><h1 class="'+(x.win?'win-text':'warn')+'">'+status+'</h1><p>'+ (x.win?(x.grade===2?'금빛 인장 · 필요한 기록과 비용을 최적화했습니다.':'은빛 인장 · 정확한 답변을 전달했습니다.'):'실패 원인을 확인하고 다시 도전하세요.')+'</p></div><div class="seal '+(x.win?'won':'lost')+'">'+(x.win?'✦':'!')+'</div></div>'+
    npc(m.id==='now'?7:6,m.id==='now'?'토벌대장 루크':'왕실 감사관',x.win?m.success:(status==='원정 철수'&&m.id==='now'?'잘못된 판본에서 마법을 선택해 돌아왔소. 정보의 시점을 다시 살펴봐 주시오.':m.fail))+
    '<div class="answer"><small>리아의 답변 · 모의 생성</small><strong>'+E(x.answer)+'</strong>'+(x.sources.length&&x.budget.left>=0?x.sources.map(y=>'<p>'+E(y.title)+' · '+(y.year&&y.page?y.year+'년 · p.'+y.page:'서지 없음')+'</p>').join(''):'<p>확정한 인용 없음</p>')+'</div>'+
    '<div class="flags">'+flags.map(([t,ok])=>'<div class="'+(ok?'flag-ok':'flag-no')+'"><span>'+ (ok?'✓':'×')+'</span><b>'+t+'</b></div>').join('')+'</div>'+
    '<div class="metrics"><div><small>탐색 행동력</small><b>'+x.spent+'/'+Wolf.MAX_AP+'</b></div><div><small>가방 용량</small><b>'+x.budget.used+'/'+x.budget.capacity+'</b></div><div><small>전달한 기록</small><b>'+x.selected+'개</b></div></div>'+
    (x.win?'<div class="goal reward"><span>원정 보상</span><strong>'+ (x.improved?med(x.grade)+' '+m.reward.replace('금빛 ','')+' 획득':'기존 최고 인장 유지')+'</strong><p>'+(m.id==='now'?'왕실 서고의 과거 기록 의뢰가 해금되었습니다.':m.id==='past'?'두 도감 비교 의뢰가 해금되었습니다.':m.id==='harbor'?'침묵의 종탑이 해금되었습니다.':m.id==='bell'?'왕실 상단의 장부가 해금되었습니다.':m.id==='cargo'?'새 지표에 전략을 적용했습니다.':m.id==='frost'?'협곡의 탐사가 완료되었습니다.':m.id==='moon'?'신전 탐사가 완료되었습니다.':m.id==='royal'?'왕실 감사가 완료되었습니다.':'은랑의 세 가지 의뢰를 완료했습니다.')+'</p>'+GrowthView32.reward(s,x)+ (x.grade===1?'<p>금빛 인장 도전: 불필요한 카드 없이 3 AP 이내로 정확한 근거를 찾아보세요.</p>':'')+'</div>':
      '<div class="diagnosis"><small>오류 분석 · '+reasonNames[x.reason]+'</small><h3>'+Wolf.failure[x.reason][0]+'</h3>'+(r.hint?'<p>'+Wolf.failure[x.reason][r.hint]+'</p>':'')+btn(r.hint===2?'상세 조언 확인 완료':'동료에게 조언 요청','hint','secondary',r.hint===2?'disabled':'')+'</div>')+
    (x.prior?'<div class="compare"><h3>직전 시도와 비교</h3><div><span>이전</span><b>'+reportStatus(x.prior)+'</b><span>'+x.prior.spent+' AP · '+x.prior.budget.used+'칸</span></div><div><span>이번</span><b>'+status+'</b><span>'+x.spent+' AP · '+x.budget.used+'칸</span></div></div>':'')+
    '<details><summary>원정 분석 · 실제 RAG에서는?</summary><p>검색기는 후보를 반환하고, 선택된 기록은 Context로 전달됩니다. 안내원은 전달된 정보만 규칙으로 읽었습니다. 실제 신경망 임베딩과 LLM 대신 사전 기반 벡터와 규칙 기반 생성기를 사용합니다.</p><p>행동력은 게임 자원이며 실제 검색 비용은 아닙니다. 점수는 정답 확률이 아닙니다.</p></details>'+
    '<div class="actions">'+(x.win&&s.guidedJourney&&m.id==='past'?btn('다음 의뢰 · 두 도감의 모순 →','begin','gold','data-id="compare"'):x.win&&s.guidedJourney&&m.id==='compare'?btn('다음 원정 · 도전 게시판 →','begin','gold','data-id="now"'):'')+btn(x.win?'더 효율적으로 도전':'전략을 바꿔 재도전','retry',x.win?'secondary':'gold')+btn('길드로 돌아가기','home',x.win?'secondary':'ghost')+'</div></section>'+foot()
 }
 function history(){
  return '<section class="paper journal"><div class="section-head"><h1>원정 일지</h1>'+btn('닫기','home','ghost')+'</div>'+
  (s.history.length?s.history.map(x=>'<article class="journal-row"><span class="mini-scene forest"></span><div><small>제'+x.number+'차 · '+(x.campaign?Expedition322.cases.find(c=>c.id===x.caseId)?.title||Wolf.mission(x.mission).title:Wolf.mission(x.mission).title)+'</small><b>'+E(x.answer)+'</b><small>'+x.spent+' AP · '+x.budget.used+'/'+x.budget.capacity+'칸</small></div><span class="tag '+(x.win?'':'danger-tag')+'">'+reportStatus(x)+'</span></article>').join(''):'<p>아직 완료한 원정이 없습니다.</p>')+'</section>'+foot()
 }
 function taskHint(){
  const v=s.view,m=M(),r=R();if(!m||!r||!['prep','search','bag'].includes(v))return '';
  let title='',line='';
  if(v==='prep'){
   const stage=r.archive?.stage;
   if(stage==='parse'){title='원본 기록을 읽고 내용에 맞는 칸에 분류하세요.';line='분류할 칸을 선택한 다음 원본 조각을 누르세요. 오른쪽(모바일 아래)에서 복원된 결과를 확인할 수 있어요.'}
   else if(stage==='chunk'){title='복원한 문서를 검색하기 좋은 조각으로 나누세요.';line='분할 방법을 바꾸면 만들어진 조각이 달라집니다. 문장과 표의 의미가 끊기지 않는지 확인하세요.'}
   else{title='만든 조각을 보관소에 등록하세요.';line='등록하지 않은 문서는 검색할 수 없습니다. 등록·갱신 후 탐색 시작을 누르세요.'}
  }else if(v==='search'){
   title=r.last?(r.hits.length?'찾은 기록을 살펴보고 필요한 근거를 선택하세요.':'검색 결과가 없습니다. 검색어와 조건을 바꿔 보세요.'):'의뢰에 필요한 기록을 검색하세요.';
   line=m.id==='past'?'이번 의뢰는 1023년 기록만 필요합니다. 발행 연도 조건을 활용해 보세요.':m.id==='compare'?'두 연도의 근거가 모두 필요합니다. 최대 후보 수(Top-K)가 너무 작지 않은지 확인하세요.':'의뢰의 대상·연도를 확인한 뒤 검색어를 입력하고 탐색가를 파견하세요.';
  }else{title=r.packed.length?'선택한 기록을 확인하고 제출하세요.':'기록을 눌러 가방에 담으세요.';line='가방에 담긴 자료만 답변에 사용됩니다. 의뢰에 맞는 근거를 확인하세요.';}
  return '<section class="guide-now" role="status"><div><small>지금 할 일</small><b>'+E(title)+'</b><p>'+E(line)+'</p></div></section>';
 }
 function render(resetScroll=true,focusId=null){
  const v=s.view;
  root.innerHTML=top()+taskHint()+(v==='expedition'?ExpeditionView322.render(s)+foot():v==='lobby'?lobby():v==='brief'?brief():v==='prep'?steps()+ArchiveView31.render(s)+foot():v==='search'?searchView():v==='bag'?bag():v==='report'?report():v==='guild'?GrowthView32.facilities(s)+foot():v==='roster'?GrowthView32.roster(s)+foot():v==='map'?GrowthView32.map(s)+foot():history());
  if(notice){const box=document.createElement('div');box.className='notice';box.setAttribute('role','status');box.textContent=notice;root.querySelector('header').after(box)}
  if(resetScroll)window.scrollTo(0,0);
  if(focusId){const same=[...root.querySelectorAll('button[data-act="pack"]')].find(b=>b.dataset.id===focusId&&b.classList.contains('selectable'));same?.focus({preventScroll:true})}
  if(v==='search')updateCost();if(v==='expedition')updateExpCost();
 }
 function updateExpCost(){const f=document.getElementById('expSearchForm');if(!f)return;const r=Expedition322.get(s),c=Expedition322.config(getConfig(f),s),cost=Expedition322.price(c);document.getElementById('expSubmit').textContent=(r.guided?'기록 탐색하기 · ':'탐색 · ')+cost+' AP';document.getElementById('expSubmit').disabled=cost>r.ap;document.getElementById('expCost').textContent='남은 행동력 '+r.ap+' · 비용 '+cost}
 function getConfig(form){const d=new FormData(form);return {query:d.get('query'),method:+d.get('method'),k:+d.get('k'),filter:+d.get('filter'),rerank:d.has('rerank'),min:d.get('min')===null?10:+d.get('min')}}
 function updateCost(){
  const f=document.getElementById('searchForm');if(!f)return;
  const c=Wolf.config(getConfig(f),s),price=Wolf.actionCost(c),n=R().ap;
  document.getElementById('sendSearch').textContent='탐색가 파견 · '+price+' AP';
  document.getElementById('sendSearch').disabled=price>n;
  document.getElementById('searchPrice').textContent='남은 행동력 '+n+' · 파견 비용 '+price;
 }
 root.addEventListener('input',e=>{if(e.target.closest('#expSearchForm')){Expedition322.get(s).config=Expedition322.config(getConfig(e.target.closest('form')),s);save();updateExpCost()}else if(e.target.closest('#searchForm')){R().config=Wolf.config(getConfig(e.target.closest('form')),s);save();updateCost()}});
 root.addEventListener('change',e=>{if(e.target.closest('#expSearchForm')){Expedition322.get(s).config=Expedition322.config(getConfig(e.target.closest('form')),s);save();updateExpCost()}else if(e.target.closest('#searchForm')){R().config=Wolf.config(getConfig(e.target.closest('form')),s);save();updateCost()}else if(s.view==='prep'&&e.target.dataset.archiveInput){const w=R().archive;Archive31.mutate(w,w.focus,e.target.dataset.archiveInput,e.target.value);save();render(false)}});
 root.addEventListener('submit',e=>{
  if(e.target.id==='expSearchForm'){e.preventDefault();notice='';const result=Expedition322.search(s,getConfig(e.target));notice=result.error||'';save();render(false);if(result.ok){const r=Expedition322.get(s);if(r.guided&&r.library.length){const el=document.getElementById('guideEvidence');el?.focus({preventScroll:true});el?.scrollIntoView({block:'start',behavior:'auto'})}else if(!r.guided&&window.innerWidth<780)root.querySelector('.exp-evidence')?.scrollIntoView({block:'start',behavior:'auto'})}return}
  if(e.target.id!=='searchForm')return;e.preventDefault();notice='';
  const res=Wolf.search(s,getConfig(e.target));
  if(res.error)notice=res.error;else R().mapFocus=null;save();render(false);
  if(res.ok&&window.innerWidth<780)root.querySelector('.result-col')?.scrollIntoView({block:'start',behavior:'auto'});
 });
 root.addEventListener('click',e=>{
  const t=e.target.closest('[data-act]');if(!t||t.disabled)return;
  const act=t.dataset.act,id=t.dataset.id;notice='';
  if(act==='expIntro'){const result=Expedition322.intro(s);notice=result.error||'';save();render();return}
  else if(act==='skipIntro'){s.onboardingDismissed=true;s.guidedJourney=false;s.view='lobby'}
  else if(act==='begin'){if(id==='now')Expedition322.enter(s);else{s.resume=null;if(Wolf.begin(s,id)&&s.guidedJourney&&!s.medals[id]&&['past','compare'].includes(id)){R().config.query='은빛 늑대 약점';R().config.k=id==='compare'?1:3;}}}
  else if(act.startsWith('exp')){if(s.view!=='expedition')return;const r=Expedition322.get(s);if(act==='expSkill'&&Date.now()<expReady)return;if(act==='expChain'){
 const out=document.getElementById('intelChainOutput');if(!out||r?.stage!=='report'||!r.masteryVersion)return;
 out.hidden=false;out.textContent='LangChain 체인 실행 중…';t.disabled=true;
 import('./mastery-chain323.js?v=3.2.4').then(m=>m.replay(r,Expedition322.selected(r),(rows,policy)=>Expedition322.compose(r,rows,policy))).then(v=>{out.textContent='Document '+v.count+'개 → ChatPromptTemplate → RunnableLambda → StringOutputParser\n'+v.answer+'\n'+(v.answer===r.advice?.text?'원정 작전과 동일한 결과입니다.':'원정 작전과 결과가 다릅니다.');}).catch(err=>{out.textContent='체인을 실행하지 못했습니다. 이 게임의 기존 결과에는 영향이 없습니다.';}).finally(()=>{t.disabled=false});return;
 }const beforeStage=r?.stage;const actions={expGuideOff:()=>Expedition322.guideOff(s),expGuideReset:()=>Expedition322.guideReset(s),expGuideQuery:()=>Expedition322.guideQuery(s),expPrompt:()=>Expedition322.setPrompt(s,id),expStart:()=>Expedition322.start(s),expScout:()=>Expedition322.scout(s),expPack:()=>Expedition322.toggle(s,id),expLaunch:()=>Expedition322.launch(s),expSkill:()=>Expedition322.act(s,id),expRetreat:()=>Expedition322.retreat(s),expRecover:()=>Expedition322.recover(s,id),expNext:()=>Expedition322.next(s),expBoard:()=>Expedition322.board(s),expChoose:()=>Expedition322.choose(s,id),expResume:()=>Expedition322.enter(s)};const result=actions[act]?.();if(!result)return;notice=result.error||'';if(act==='expSkill'&&result.ok)expReady=Date.now()+520;save();render(beforeStage!==Expedition322.get(s)?.stage||['expStart','expLaunch','expNext','expRecover','expBoard','expChoose','expResume','expGuideOff','expGuideReset'].includes(act));if(act==='expPack'&&Expedition322.get(s)?.guided){[...root.querySelectorAll('[data-act="expPack"]')].find(b=>b.dataset.id===id)?.focus({preventScroll:true})}return}
  else if(act==='resume'){s.view=s.resume;s.resume=null;Guild32.sync(s)}
  else if(['guild','roster','map'].includes(act)){s.view=act}
  else if(act==='buy'){notice=Guild32.buy(s,id)?'시설 건설 완료!':'건설 조건 또는 골드를 확인하세요.';save();render(false);return}
  else if(act==='choose'){Guild32.choose(s,id);save();render(false);return}
  else if(act==='support'){const result=Guild32.ability(s);notice=result.error||result.message;save();render(false);return}
  else if(act==='enter'){if(s.view==='brief')s.view=M().prep?'prep':'search'}
  else if(act==='prepBack'){if(!R().archive)return;s.view='prep';R().archive.stage='index'}
  else if(act==='prepSearch'){if(s.view!=='prep')return;s.view='search'}
  else if(act==='mapFocus'){if(s.view!=='search'||!R().hits.some(x=>x.id===id))return;R().mapFocus=id;save();render(false);root.querySelector('.map-detail')?.scrollIntoView({block:'nearest'});return}
  else if(act.startsWith('archive')){
   if(s.view!=='prep'||!R().archive)return;const w=R().archive;
   let changedIndex=false;
   if(act==='archiveTab'&&['parse','chunk','index'].includes(id))w.stage=id;
   else if(act==='archiveDoc'&&w.docs.includes(+id))w.focus=+id;
   else if(act==='archiveGroup'&&Archive31.groups.some(x=>x[0]===id))w.mode=id;
   else if(act==='archiveAssign'){const d=w.draft[w.focus];Archive31.mutate(w,w.focus,'assign',[id,d.assign[id]===w.mode?null:w.mode])}
   else if(act==='archiveMode')Archive31.mutate(w,w.focus,'mode',id);
   else if(act==='archiveCut')Archive31.mutate(w,w.focus,'cut',+id);
   else if(act==='archiveRegister'){const res=Archive31.register(w,+id);notice=res.error||'보관소에 새 조각을 등록했습니다.';changedIndex=!!res.ok}
   else if(act==='archiveRemove'){changedIndex=Archive31.remove(w,+id);if(changedIndex)notice='기록을 검색 대상에서 제외했습니다.'}
   if(changedIndex){R().hits=[];R().packed=[];R().points=[];R().last=null;R().ranked=0;R().mapFocus=null}
   save();render(act==='archiveTab');if(act!=='archiveTab'){const next=[...root.querySelectorAll('[data-act]')].find(x=>x.dataset.act===act&&x.dataset.id===id);next?.focus({preventScroll:true})}return
  }
  else if(act==='bag'){if(!Wolf.openBag(s))return}
  else if(act==='search'){if(!Wolf.backSearch(s))return}
  else if(act==='pack'){if(!Wolf.toggle(s,id))return;save();render(false,id);return}
  else if(act==='dispatch'){if(!Wolf.dispatch(s))return;s.resume=null}
  else if(act==='retry'){
   if(s.view==='search'&&R().searches){notice='행동력을 회복하고 검색을 다시 시작합니다. 이전 후보는 사라집니다.'}
   Wolf.retry(s);s.resume=null
  }
  else if(act==='hint'){Wolf.clue(s);save();render(false);return}
  else if(act==='home'){if(['brief','prep','search','bag'].includes(s.view))s.resume=s.view;s.view='lobby'}
  else if(act==='history'){s.view='history'}
  save();render();
 });
 // History is a non-destructive view; restore it to lobby on the next load.
 render();
})();