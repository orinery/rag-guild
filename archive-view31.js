// Archive workshop presentation and score map. Plain HTML; events go through wolf.js.
const ArchiveView31=(()=>{
 const E=x=>String(x??'').replace(/[&<>"']/g,t=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[t]));
 const button=(t,act,id='',cls='secondary',extra='')=>'<button type="button" class="btn '+cls+'" data-act="'+act+'" data-id="'+E(id)+'" '+extra+'>'+t+'</button>';
 const badge=t=>'<span class="tag">'+E(t)+'</span>';
 const name=k=>Archive31.groups.find(g=>g[0]===k)?.[1]||'미분류';
 const status=(w,i)=>w.index[i]?Archive31.pending(w,i)?'갱신 필요':'등록됨':'미등록';
 const docSelector=w=>'<div class="archive-docs">'+w.docs.map(i=>{const p=Archive31.doc(i);return button('<small>'+p.year+'년 · p.'+p.page+'</small><b>'+E(p.title)+'</b><span>'+status(w,i)+'</span>','archiveDoc',i,'doc-btn',i===w.focus?'aria-pressed="true"':'aria-pressed="false"')}).join('')+'</div>';
 const stagebar=w=>'<nav class="archive-stages" aria-label="작업실">'+[['parse','1. 복원'],['chunk','2. 분할'],['index','3. 보관소']].map(([id,t])=>button(t,'archiveTab',id,'work-tab',w.stage===id?'aria-current="step"':'')).join('')+'</nav>';
 const card=(row,i)=>'<article class="chunk-card"><span>조각 '+(i+1)+' · '+row.text.length+'자</span><p>'+E(row.text)+'</p><small>'+ (row.year&&row.page?row.year+'년 · p.'+row.page:'서지 없음')+'</small></article>';
 function parsing(w){
  const i=w.focus,d=w.draft[i],p=Archive31.doc(i),parsed=Archive31.parse(i,d);
  return '<div class="field-grid archive-grid"><section class="paper"><div class="section-head"><div><small>모카 · 문서 감정사</small><h2>기록 복원</h2></div>'+face(1)+'</div><p class="subtle">분류할 칸을 선택한 뒤 원본 조각을 누르세요. 같은 칸에 다시 누르면 배치가 취소됩니다.</p><div class="sort-trays" role="group" aria-label="분류할 칸">'+Archive31.groups.map(([k,t])=>button(t,'archiveGroup',k,'tray',w.mode===k?'aria-pressed="true"':'aria-pressed="false"')).join('')+'</div><div class="raw-tiles">'+Archive31.tiles(i).map(x=>button('<span>'+E(x.text)+'</span><small>'+name(d.assign[x.id])+'</small>','archiveAssign',x.id,'tile '+(d.assign[x.id]?'sorted '+d.assign[x.id]:''),'aria-label="'+E(x.text+' · '+name(d.assign[x.id]))+'"')).join('')+'</div><div class="actions">'+button('분할 작업대로 →','archiveTab','chunk','gold wide')+'</div></section>'+
  '<section class="paper"><div class="section-head"><h2>복원된 문서</h2>'+badge(parsed.unassigned+'개 미분류')+'</div><p class="subtle">본문에 남긴 조각과 표 머리글이 실제 검색용 텍스트로 변환됩니다.</p><div class="preview-meta">'+(parsed.year&&parsed.page?'발행 '+parsed.year+'년 · 출처 p.'+parsed.page:'출처 미복원')+'</div><div class="paper-scroll">'+(parsed.lines.length?parsed.lines.map(t=>'<p>'+E(t)+'</p>').join(''):'<div class="empty"><b>아직 복원된 내용이 없습니다.</b><p>원본 조각을 배치해 보세요.</p></div>')+'</div><details><summary>모카의 조언</summary><p>본문에는 실제 정보, 서지에는 발행 연도와 쪽수, 표 머리글에는 데이터의 의미를 설명하는 열 제목을 놓아요. 같은 숫자라도 지표가 다를 수 있답니다.</p></details></section></div>'
 }
 function cutting(w){
  const i=w.focus,d=w.draft[i],parsed=Archive31.parse(i,d),cs=Archive31.chunks(i,d);
  const t=parsed.text;
  const pieces=[...t.matchAll(/\S+\s*/g)].map(x=>{
   const pos=x.index+x[0].length,marked=d.cuts.includes(pos);
   return '<span class="cut-word">'+E(x[0])+(pos<t.length?button(marked?'✂':'┆','archiveCut',pos,'cut-point','aria-pressed="'+marked+'" aria-label="'+pos+'자 뒤 '+(marked?'분할 취소':'분할')+'"'):'')+'</span>';
  }).join('');
  return '<div class="field-grid archive-grid"><section class="paper"><div class="section-head"><div><small>루카 · 기록 장인</small><h2>분할 작업대</h2></div>'+face(2)+'</div><div class="chunk-modes">'+Archive31.modes.filter(([k])=>k!=='paired'||w.tools?.split).map(([k,n])=>button(n,'archiveMode',k,'small-choice',d.mode===k?'aria-pressed="true"':'aria-pressed="false"')).join('')+'</div>'+
  (d.mode==='fixed'?'<div class="form-pair size-pair"><div><label for="chunkSize">크기 (글자)</label><input id="chunkSize" type="number" min="12" max="120" step="4" value="'+d.size+'" data-archive-input="size"></div><div><label for="chunkOverlap">겹침 (글자)</label><input id="chunkOverlap" type="number" min="0" max="'+(d.size-1)+'" step="2" value="'+d.over+'" data-archive-input="over"></div></div>':'')+
   '<p class="subtle">'+(d.mode==='manual'?'단어 사이 점선을 눌러 분할 경계를 놓거나 취소하세요.':d.mode==='line'?'복원된 각 행 또는 문장을 별도 조각으로 만듭니다.':d.mode==='paired'?'서로 인접한 두 줄을 묶어 문맥을 보존합니다.':d.mode==='whole'?'복원된 모든 텍스트를 하나의 긴 조각으로 만듭니다.':'글자 수와 겹침을 바꿔 결과 차이를 비교하세요.')+'</p><div class="cut-paper">'+(d.mode==='manual'?pieces:E(t).replace(/\n/g,'<br>')||'복원된 텍스트가 없습니다.')+'</div><div class="actions">'+button('보관소 작업대로 →','archiveTab','index','gold wide')+'</div></section>'+
  '<section class="paper"><div class="section-head"><h2>만들어진 조각</h2>'+badge(cs.length+'개')+'</div><p class="subtle">원본 정보가 경계에서 끊겼는지 확인하세요. 조각을 짧게 만드는 것 자체가 목표는 아닙니다.</p><div class="chunk-preview">'+(cs.length?cs.map(card).join(''):'<div class="empty"><b>검색할 조각이 없습니다.</b></div>')+'</div><details><summary>루카의 조언</summary><p>여러 질문으로 검색할 때 문맥이 필요한 경우가 있어요. 너무 짧으면 정보가 끊기고 너무 길면 가방에 넣기 어려워집니다.</p></details></section></div>'
 }
 function index(w){
  const count=Archive31.rows(w).length,used=count/(w.cap||Archive31.CAP)*100;
  return '<div class="field-grid archive-grid"><section class="paper"><div class="section-head"><div><small>노아 · 보관소 관리인</small><h2>색인 등록</h2></div>'+face(4)+'</div><div class="index-cap"><span>보관소 용량</span><strong>'+count+'/'+(w.cap||Archive31.CAP)+' 조각</strong></div><div class="archive-meter"><i style="width:'+Math.min(100,used)+'%"></i></div><p class="subtle">수정한 초안과 등록된 스냅숏은 별개입니다. 필요한 문서만 등록/갱신하세요.</p>'+
  w.docs.map(i=>{const p=Archive31.doc(i),cs=Archive31.chunks(i,w.draft[i]),old=w.index[i];return '<article class="index-doc"><div><b>'+E(p.title)+'</b>'+badge(status(w,i))+'</div><p>초안 '+cs.length+'개 · 등록 '+(old?.rows.length||0)+'개'+(old&&Archive31.pending(w,i)?' · 이전 버전 사용 중':'')+'</p><div class="actions">'+button(old?'갱신':'등록','archiveRegister',i,'secondary',cs.length?'':'disabled')+(old?button('제외','archiveRemove',i,'ghost'):'')+'</div></article>'}).join('')+
  '<div class="actions">'+button('탐색 시작 →','prepSearch','','gold wide')+'</div></section><section class="paper"><div class="section-head"><h2>실제 검색 대상</h2>'+badge(count+'개')+'</div><p class="subtle">탐색가는 아래에 등록된 조각만 비교합니다. 작업대에서 수정한 내용은 갱신한 뒤 반영됩니다.</p>'+
  (count?Archive31.rows(w).map((r,i)=>'<article class="chunk-card"><span>'+E(r.title)+' · '+(r.year&&r.page?r.year+'년 p.'+r.page:'서지 없음')+'</span><p>'+E(r.text)+'</p></article>').join(''):'<div class="empty"><b>보관소가 비어 있습니다.</b><p>만들어진 조각을 등록해 주세요.</p></div>')+'<details><summary>노아의 조언</summary><p>문서는 변환한 뒤 벡터와 원본 위치를 함께 색인에 저장합니다. 이 게임의 보관소는 작은 메모리 목록으로 구현된 교육용 모델입니다.</p></details></section></div>'
 }
 function render(s){const w=s.run.archive,m=Archive31.task(s.mission);return '<div class="field-head archive-head"><div class="field-art archive"></div><div class="heading"><p>'+E(m.title)+'</p><h1>길드 기록 작업실</h1></div><p class="objective">'+E(m.goal)+'</p></div>'+stagebar(w)+docSelector(w)+GrowthView32.support(s)+(w.stage==='parse'?parsing(w):w.stage==='chunk'?cutting(w):index(w))}
 function scoreMap(r,focus){
  if(!r.last||!r.hits.length)return '';
  // Display measured BM25 (normalised, not probability) and cosine, not a projection of raw vector coordinates.
  const rows=r.hits.map(x=>({...x,lex:x.lex??(Math.max(...r.hits.map(y=>y.bm))?x.bm/Math.max(...r.hits.map(y=>y.bm)):0)}));
  const current=rows.find(x=>x.id===focus)||rows[0];
  const groups=[];for(const x of rows){let g=groups.find(g=>Math.abs(g[0].lex-x.lex)<.07&&Math.abs(g[0].sim-x.sim)<.07);if(g)g.push(x);else groups.push([x])}
  const names=rows.map((x,i)=>button((i+1)+'. '+E(x.title),'mapFocus',x.id,'map-record',current.id===x.id?'aria-pressed="true"':'aria-pressed="false"')).join('');
  return '<details class="meaning-map" '+(focus?'open':'')+'><summary>엘린의 별자리 지도 · 검색 점수 비교</summary><p>가로: 정규화된 BM25 · 세로: 코사인 유사도. 숫자를 눌러 근거를 비교하세요.</p><div class="star-map"><span class="axis top-axis">의미 유사도 ↑</span><span class="axis bottom-axis">단어 일치도 →</span>'+groups.map(g=>{const focused=g.find(x=>x.id===current.id),next=g[(g.indexOf(focused)+1)%g.length];const nums=g.map(x=>rows.indexOf(x)+1).join('·');return '<button type="button" class="map-star '+(focused?'active':'')+'" style="left:'+(9+82*g[0].lex)+'%;bottom:'+(12+78*g[0].sim)+'%" data-act="mapFocus" data-id="'+E(next.id)+'" aria-label="검색 기록 '+nums+'">'+nums+'</button>'}).join('')+'</div><div class="map-records">'+names+'</div><div class="map-detail"><strong>'+E(current.title)+'</strong><p>'+E(current.text)+'</p><div class="score-line"><span>단어</span><i><b style="width:'+Math.round(current.lex*100)+'%"></b></i><strong>'+current.lex.toFixed(2)+'</strong></div><div class="score-line"><span>의미</span><i><b style="width:'+Math.round(current.sim*100)+'%"></b></i><strong>'+current.sim.toFixed(2)+'</strong></div></div><small>교육용 사전 벡터의 점수를 시각화합니다. 실제 고차원 임베딩 좌표나 정답 확률은 아닙니다.</small></details>'
 }
 return {render,scoreMap};
})();