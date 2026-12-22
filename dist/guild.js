// Version 2 progression is derived from completed quests, including v1 saves.
const crew=[
 ['리아','길드 안내원','LLM · Generation',0,'처음엔 빈칸이 있으면 뭐라도 채워야 하는 줄 알았어요.','기록에 없으면 잠깐 멈춰도 된다는 걸 이제 알아요.','첫날엔 폐업 안내문까지 써 뒀어요. 오늘 그 종이 뒷면에 새 의뢰를 적었답니다.'],
 ['모카','고양이 사서','Document Parsing',1,'생선 냄새를 따라왔는데, 장부에서 숫자 냄새가 나옹.','표의 첫 줄부터 읽자옹. 숫자의 이름은 거기 있으니까.','길드장 책상에 내 발자국을 한 개 남겼다옹. 내일도 여기서 일하겠다는 서명이다옹.'],
 ['루카','기록 장인','Chunking',2,'이 가위 좀 봐요! 종이 한 장을 백 조각까지 자를 수 있죠.','가끔은 자를 자리보다 남겨 둘 문장을 먼저 찾아요.','첫 작업 때 잘라 버린 문장을 이어 붙여 책갈피로 만들었어요. 한 장은 길드장님 거예요.'],
 ['엘린','별의 마법사','Embedding',3,'같은 별을 보고도 서로 다른 이름으로 부르곤 하죠.','가까운 별을 찾았어도 그 빛이 언제 출발했는지 확인하세요.','이제 제 별자리 지도에는 길드로 돌아오는 길이 그려져 있어요.'],
 ['노아','보관소 관리인','Vector DB',4,'빈 선반을 좀 빌리지. 서가 번호는 내가 붙이겠네.','개정판을 받았다면 낡은 색인도 살펴보게.','돌아오지 못한 원정대의 기록도 한 칸 남겨 뒀네. 누구도 잊히지 않도록.'],
 ['레온','정보 탐색가','Retriever',5,'내가 제일 빨라! 뭐든 열 장씩 가져올게.','요즘은 한 장을 가져와도 제대로 된 걸 골라 와.','마을 아이들이 내 발자국을 따라 길을 찾더라. 이젠 돌아오는 길도 생각하며 달려.'],
 ['세라','왕실 감사관','RAG Evaluation',8,'왕실은 이곳을 주시하고 있습니다. 장부부터 보여 주시죠.','검색, 전달, 답변을 따로 검증하면 오판이 줄어듭니다.','감사 보고서에 처음으로 사적인 부탁을 적었습니다. 다음 원정에는 저도 데려가 주세요.']
]
const ranks=['F','E','D','C','B','A','S','SS'], milestones=[0,1,2,3,4,5,8,21]
const rankAt=n=>milestones.filter(x=>x<=n).length-1
const recommended=[0,1,2,3,4,5,0,0,2,5,5,4,0,0,6,2,1,3,4,5,6]
const halls=[['낡은 길드',0,0,'비가 새는 접수처와 비어 있는 서가'],['숲빛 길드',2,100,'창문을 고치고 책을 채워 모카의 자리를 마련합니다.'],['왕립 대전당',12,250,'수정등과 왕실 문장을 달고 동료들의 귀환을 기념합니다.']]
const hallLevel=()=>state.hall||0
const hallCost=()=>halls.slice(1,hallLevel()+1).reduce((s,r)=>s+r[2],0)
const unlocked=i=>crew[i][3]<=count()
const guide=n=>state.partner!=null&&unlocked(state.partner)?state.partner:recommended[n]??0
function bondList(i){
 return [...new Set([...state.done.filter(n=>recommended[n]===i&&!state.assigned?.[n]),...(state.bonds?.[i]||[])])]
}
function face(i){return '<span aria-hidden="true" class="face" style="--x:'+i%3*50+'%;--y:'+Math.floor(i/3)*50+'%"></span>'}
function hearts(i){let n=Math.min(bondList(i).length,3);return '<span class="hearts" aria-label="유대 '+n+'/3">'+'♥'.repeat(n)+'♡'.repeat(3-n)+'</span>'}
function guildHUD(){
 let rank=rankAt(count()),h=hallLevel(),p=guide(next())
 $('hall').dataset.room=h
 $('guildTools').innerHTML=btn('<b>'+ranks[rank]+'</b><span>'+halls[h][0]+'<small>재건 '+h+' / 2　·　의뢰 '+count()+'/21</small></span>','construction()','plaque roomBtn')+btn(face(p)+'<span>길드 동료<small>'+crew[p][0]+' '+hearts(p)+'</small></span>','roster()','plaque')+btn(icon(1)+'<span>원정 일지<small>'+((state.trips||[]).length)+'건</small></span>','journal()','plaque')
}
function roster(returnTo=false){
 show('길드 동료 · '+crew.filter((_,i)=>unlocked(i)).length+' / 7',
 '<div class="crewHead"><span>의뢰마다 한 명이 동행합니다. 서로 다른 의뢰에 함께 성공하면 유대가 쌓여 조언과 편지가 열려요. 첫 완료 보상은 한 번만 지급됩니다.</span>'+btn('의뢰별 자동 배정','choosePartner(null,'+returnTo+')',state.partner==null?'green':'')+'</div>'+
 '<div class="crewGrid">'+crew.map(([name,role,tech,need,intro,tip,letter],i)=>{
 let available=unlocked(i),b=bondList(i).length
 return '<section class="member '+(!available?'waiting':'')+'"><div class="person">'+face(i)+'<div><b>'+name+' · '+role+'</b><small>'+tech+'</small>'+(available?hearts(i):'의뢰 '+need+'개 완료 시 합류')+'</div></div>'+
 (available?'<p>“'+(b>=2?tip:intro)+'”</p>'+(b>=3?'<details><summary>동료의 편지</summary><p>'+letter+'</p></details>':'<small>유대 2 · 현장 조언　/　3 · 편지</small>')+
 btn(state.partner===i?'동행 중':name+' 동행','choosePartner('+i+','+returnTo+')',state.partner===i?'green':''):'')+'</section>'
 }).join('')+'</div>'+(returnTo?btn('의뢰로 돌아가기','draw()','green'):''))
}
function choosePartner(i,back){state.partner=i;save();home();if(back)draw();else closePanel()}
function fieldAdvice(i,r){
 const ok=r.hits.some(x=>useful(x,c.q))
 return [
 !c.rag?'자료 없이 말하고 있어요.':r.ctx.length+'개를 받았어요. '+(r.good?'대상과 답을 함께 확인했어요.':'확인할 근거가 부족해요.'),
 (c.meta?'서지 보존':'서지 정보 누락')+' · '+(c.table?'표 구조 보존':'열 이름이 사라졌어옹.'),
 '전체 '+chunks(c).length+'조각 중 단서가 온전한 조각은 '+chunks(c).filter(x=>useful(x,c.q)).length+'개예요.',
 '가장 가까운 기록의 유사도 '+(r.all[0]?.score||0).toFixed(3)+' · '+(c.sem?'동의어 연결 중':'같은 표현만 연결 중'),
 '등록 문서 '+c.ids.length+'건. '+(c.ids.includes(c.q)?'관련 원본이 있어.':'필요한 문서가 빠졌네.'),
 '찾은 조각 '+r.hits.length+'개, 전달 '+r.ctx.length+'개. '+(ok?'근거를 찾았어!':'근거가 안 보여.'),
 '검색 '+(ok?'적중':'누락')+' · 전달 '+(r.good?'성공':'누락')+' · 인용 '+(r.good&&r.cite?.id===r.good.id?'일치':'확인 필요')
 ][i]
}
function guideCard(){
 let i=guide(stage),u=crew[i]
 return '<div class="partner">'+face(i)+'<div><b>동행 · '+u[0]+'　'+hearts(i)+'</b><small>'+u[2]+'</small><div id="liveAdvice"></div></div>'+btn('교대','roster(true)')+'</div>'
}
function roomPreview(i){return '<div class="hallView hall'+i+'"></div>'}
function construction(){
 let level=hallLevel(),target=halls[level+1],rank=rankAt(count())
 show('길드 재건 · '+gold()+' G','<div class="crewHead"><b>'+ranks[rank]+'등급 · '+halls[level][0]+'</b>'+btn('시설 강화','facilities()')+'</div>'+
 '<p>등급은 의뢰를 해결하며 오릅니다. 골드를 써서 접수처를 복구하면 길드 배경이 바뀝니다.</p><div class="hallGrid">'+halls.map(([name,need,cost,t],i)=>{
 let label=i<level?'복구 완료':i===level?'현재 모습':i>level+1?'이전 공사 필요':count()<need?'의뢰 '+need+'개 완료 시 개방':gold()<cost?(cost-gold())+' G 부족':btn(cost+' G로 복구','rebuild('+i+')','green')
 return '<section>'+roomPreview(i)+'<h3>'+name+'</h3><p>'+t+'</p><b>'+label+'</b></section>'}).join('')+'</div><section><h3>길드 등급</h3><div class="rankLine">'+ranks.map((x,i)=>'<span class="'+(i<=rank?'earned':'')+'">'+x+'<small>'+milestones[i]+'건</small></span>').join('')+'</div></section>'+btn('길드로 복귀','closePanel()'))
}
function rebuild(i){
 if(i!==hallLevel()+1||!halls[i]||count()<halls[i][1]||gold()<halls[i][2])return
 state.hall=i;save();home()
 show('재건 완료 · '+halls[i][0],'<div class="rebuilt">'+roomPreview(i)+'<section class="person">'+face(i===1?1:0)+'<div><h3>'+halls[i][0]+'</h3>'+(i===1?'햇살이 드는 창가라니! 저 자리는 내 거다옹.':'우리가 처음 만난 날, 저 창문에 판자가 걸려 있던 거 기억하세요?')+'</div></section>'+btn('새 접수처로','closePanel()','green')+'</div>')
}
const places=['얼음 동굴','은빛 숲','붉은 달 유적','솔바람 교역로','새벽 초원','안개 탑']
const returns=[
 '빙벽화가 얼음에 딱 박히더라고요! 첫 원정에서 찾은 수정은 길드 창가에 둘게요.',
 '솔바람 숲으로 가는 마차가 전부 찼습니다. 새 장부엔 열 이름부터 적어 두죠.',
 '망토와 빙벽화를 한 줄에 써 주셔서 이번엔 한 짝도 빠뜨리지 않았어요!',
 '사냥꾼이 말한 은랑이 그 녀석이었어! 번개로 길을 열었지.',
 '동트기 전 별빛풀을 땄어요. 뿌리는 남겨 뒀으니 내년에도 돌아올 수 있겠지요.',
 '발자국만 따라가다 끝날 뻔했군. 약점이 적힌 한 장 덕분에 모두 무사해.',
 '개기월식에 인장을 들자 문이 열렸어요. 거기 그려진 별은 엘린도 처음 본대요.',
 '암호를 찍지 말라는 말을 듣고 물러났어요. 틀리면 무너지는 문이었더군요.',
 '준비물 줄이 온전해졌어요. 후발대까지 동굴을 건넜습니다.',
 '심사관이 입장 조건의 원본을 요청했어요. 조사 일지 3쪽을 펼쳐 보여 줬죠.',
 '늑대를 만나기 전에 두 장을 다 읽었어. 더 두꺼웠다면 늦었겠지.',
 '작년 장부를 믿고 불을 쓸 뻔했어. 개정된 도감에 표시를 해 뒀지.',
 '은화는 필요 없었어요. 조사 일지에 적힌 대로 인장을 보였더니 열렸어요.',
 '아무도 모르는 암호는 빈칸으로 뒀습니다. 다음 조사대가 이어서 확인할 거예요.',
 '의무관도 같은 도감 8쪽을 확인했어. 다음 토벌대도 이걸 쓰면 되겠군.',
 '첫 원정 때 주신 망토 기억나요? 이젠 제가 신입들에게 준비물을 알려 줘요.',
 '지난달 132명이 찾은 솔바람 숲에 정기 노선을 열었습니다. 길드원은 반값입니다!',
 '번개가 번쩍이자 늑대가 물러섰어. 설원의 마지막 길이 열렸다!',
 '새벽빛이 닿기 직전 잎을 땄어요. 왕실 병동까지 보낼 만큼 모였답니다.',
 '왕실 조사단도 개기월식에 인장을 내밀었어요. 문 너머에는 길드의 옛 문장이 있었죠.',
 '끝까지 근거 없는 암호를 말하지 않았군요. 무사히 돌아오는 것, 그것이 마지막 시험이었습니다.'
]
const retreats=[
 '장갑만 끼고 들어갔다가 빙판에서 미끄러졌어요. 장비 기록을 다시 봐 주실래요?',
 '불꽃에 꿈쩍도 안 하더군. 대원들을 먼저 물리고 돌아왔어.',
 '은화를 내밀어도 문은 열리지 않았어요. 다음 월식을 기다려야겠군요.',
 '도착했더니 손님보다 마차가 더 많았어요. 장부의 지역과 숫자가 맞나요?',
 '한낮에 도착하니 잎이 다 오므라들었어요. 다음 채집 때는 시간을 꼭 알려 주세요.',
 '그 암호를 외치자 탑이 흔들렸어요. 더 시도하지 않고 돌아왔습니다.'
]
function fieldReport(q,r,n){
 if(!r.why)return ['원정 성공',returns[n]]
 if(r.why.includes('예산'))return ['출발 지연','출발 전에 보고서를 다 읽지 못했어요. 핵심 기록만 골라 주세요.']
 if(r.why.includes('인용')||r.why.includes('사본')||r.why.includes('활성화'))return ['검수 보류','답은 확인했지만 길드의 검수 기준을 아직 통과하지 못했어요. 출발 전에 기록부터 정리하죠.']
 if(r.answer.startsWith('답변 보류'))return ['대기 중','기록이 더 필요하다고 해서 길드 앞에서 기다리고 있어요. 보관소를 다시 살펴봐 주세요.']
 return ['원정 철수',retreats[q]]
}
function recordTrip(n,r,first){
 let p=guide(n),q=c.q,win=!r.why,bonus='',joined=first?crew.findIndex(x=>x[3]===count()):-1
 if(first){state.assigned??={};state.assigned[n]=p+1}
 if(win&&!bondList(p).includes(n)&&bondList(p).length<3){
  state.bonds??={};(state.bonds[p]??=[]).push(n)
  bonus=['','유대 +1','유대 +1 · 현장 조언 개방','유대 +1 · 편지 도착'][bondList(p).length]
 }
 const [status,line]=fieldReport(q,r,n)
 const trip={n,p,q,status,line,win,answer:r.answer,why:r.why,bonus,joined,first,rank:first&&milestones.includes(count())?ranks[rankAt(count())]:'',source:r.cite?ref(r.cite.i):'출처 없음',number:(state.tripCount||0)+1}
 state.tripCount=trip.number
 state.trips=[trip,...state.trips||[]].slice(0,40)
 return trip
}
function traveler(){
 const pixels=['.....kkkkk.....','...kkbbbbkkk...','..kbbbhhbbbk...','..kbbbbbbbbbk..','..kbbbkbsssbk..','..kbbsbssksk...','...kbssssksk...','....ksssss k...','...krrrrrrk....','..kdrwwwwrdk...','..kdkccwhkdk...','..kdkbbbykbk...','...kwwwwwkk....']
 let colors={k:'#28192a',b:'#533232',d:'#966135',s:'#ffd19c',h:'#bb6a33',w:'#fff3bf',c:'#6399a8',y:'#efb53c',r:'#e03a2a'}
 return '<div class="walker"><svg viewBox="0 0 19 18" aria-hidden="true" shape-rendering="crispEdges"><ellipse cx="11" cy="17" rx="7" ry="1" fill="#28192a88"/><path class="leg" d="M8 12h3v3h1v2H7v-2h1z"/><path class="leg back" d="M12 12h3v3h1v2h-4z"/><g class="stride"><path fill="#cf2923" d="M8 8H4V7H0l2 2-2 2h5v-1h3z"/>'+pixels.map((row,y)=>[...row].map((v,x)=>colors[v]?'<rect x="'+(x+4)+'" y="'+y+'" width="1" height="1" fill="'+colors[v]+'"/>':'').join('')).join('')+'</g></svg></div>'
}
function landscape(q){return 'style="--sx:'+((q%2)*100)+'%;--sy:'+(Math.floor(q/2)*50)+'%"'}
function tripView(t,replay=false){
 const {n,p,q,win,first,joined}=t,caller=q===4?8:q===5&&n===20?6:7
 let caption=caller===8?'약초상 린':caller===6?'감사관 세라':'원정대 전령 핀'
 let cost=halls[hallLevel()+1],newRoom=cost&&count()>=cost[1]&&gold()>=cost[2]
 let rewards=(first?'<b>+100 XP　+40 G　명성 +5</b>':'')+(t.rank?'<b>'+t.rank+'등급 승급</b>':'')+(t.bonus?'<b>'+crew[p][0]+' · '+t.bonus+'</b>':'')
 return '<div class="expedition '+(win?'arrive':'turnBack')+'">'+
 '<div class="landscape" '+landscape(q)+'><div class="place">'+places[q]+'　·　제'+t.number+'차 원정</div>'+traveler()+'<b class="stamp">'+t.status+'</b></div>'+
 '<div class="debrief"><div class="person">'+face(caller)+'<div><b>'+caption+' · '+scenes[n][2]+'</b><p>“'+t.line+'”</p></div></div>'+
 '<section class="'+(win?'success':'fail')+'"><b>'+ (win?n===20?'대륙 최고의 모험가 길드 달성!':'의뢰 성공':'의뢰 재검토')+'　·　'+crew[p][0]+' 동행</b><p>'+esc(t.answer)+'　<small>'+esc(t.source)+'</small></p>'+
 (win?'<div class="rewards">'+(rewards||'재도전 완료 · 이미 받은 보상입니다.')+'</div>':'<b>원인 · </b>'+esc(t.why))+'</section>'+
 (joined>=0?'<div class="person join">'+face(joined)+'<div><b>새 동료 · '+crew[joined][0]+' 합류</b><p>'+crew[joined][4]+'</p></div></div>':'')+
 (replay?btn('목록으로','journal()')+btn('의뢰 다시 하기','start('+n+')','green'):
 '<div class="routeBtns">'+btn('근거와 설정 검토','backToDesk()')+(win&&newRoom?btn('길드 재건 가능','construction()'):'')+(win?btn(n===20?'길드로 복귀':'다음 의뢰',n===20?'closePanel()':'start('+(n+1)+')','green'):btn('설정 수정하기','backToDesk(true)','green'))+'</div>')+'</div></div>'
}
function backToDesk(edit=false){
 draw()
 if(!edit)$('out').scrollIntoView({block:'center'})
}
function journal(){
 show('원정 일지 · 총 '+(state.tripCount||0)+'회','<p>2.0부터 최근 40회의 원정과 귀환 소식을 기록합니다. 다시 보기에선 보상이 추가되지 않아요.</p>'+
 ((state.trips||[]).map((t,i)=>'<button class="logEntry" onclick="replayTrip('+i+')"><span class="logPic" '+landscape(t.q)+'></span><span><small>제'+t.number+'차 · '+crew[t.p][0]+' 동행</small><br>'+scenes[t.n][2]+'</span><b>'+t.status+'</b></button>').join('')||'<section>아직 출발한 원정대가 없어요. 첫 번째 의뢰를 맡아 보세요.</section>')+btn('의뢰 게시판','board()','green'))
}
function replayTrip(i){show('원정 다시 보기',tripView(state.trips[i],true))}
