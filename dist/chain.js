const lcRecords=[
 {text:'1023년 얼음 동굴 성공률 64%',reference:'원정 연보 1023 · p.4',year:1023},
 {text:'1024년 얼음 동굴 성공률 73%',reference:'원정 연보 1024 · p.7',year:1024},
 {text:'1024년 안개 탑 성공률 68%',reference:'원정 연보 1024 · p.8',year:1024},
 {text:'1024년 얼음 동굴 방문객 2950명',reference:'관광 장부 · p.3',year:1024}]
const lcQuests=[
 ['사라진 수치','원정대가 1024년 얼음 동굴의 성공률을 물었어요. 연도와 지역, 지표와 수치가 한 조각에 남도록 조절하세요.','원문은 멀쩡해도 조각이 너무 작으면 단서가 갈라져요. 분할 결과부터 확인하세요.',{size:12}],
 ['뒤섞인 연도','1024년의 기록이 필요해요. 검색어에 빠진 조건을 채워 옛 기록보다 새 기록이 먼저 나오게 해 주세요.','질문과 별개로 Retriever에 넣은 검색어를 확인하세요. 1024년을 넣으면 벡터가 달라져요.',{query:'얼음 동굴 성공률',k:1}],
 ['빈 전달 봉투','검색소는 정답을 찾았는데 리아는 모른대요. 전달된 메시지를 확인하고 문서명과 페이지까지 복원하세요.','검색 결과를 Context에 연결하고, 인용할 metadata도 전달하세요.',{include:false,source:false}],
 ['근거 없는 보상금','장부에 없는 포상금 질문입니다. 일부 단어가 비슷한 기록이 나와도 답을 보류하도록 조치하세요.','검색된 기록은 유지하세요. 모두 일치할 때만 인용하는 규칙을 켜 보세요.',{query:'1024년 얼음 동굴 포상금',guard:false}],
 ['내 문서 검증','실습실에서 만든 청크를 그대로 검색합니다. 기대하는 근거 문구를 적고 상위 5개 안에 실제로 들어오는지 확인하세요.','검색어는 띄어쓰기로 구분하세요. 정답 문구는 검색에 사용하지 않고 결과 검증에만 씁니다.',{split:false,k:5,query:''}]
]
let lcN=0,lcCfg,lcOld,lcTicket=0
function lcDefault(n){return {size:48,over:2,k:3,query:'1024년 얼음 동굴 성공률',guard:true,source:true,include:true,first:false,split:true,gold:'',...lcQuests[n][3]}}
function lcOpen(n=0){
 if(n===4&&!activeDoc()){fileLab();return}
 lcTicket++;lcN=n;lcOld=null;lcCfg=lcDefault(n)
 if(n===4)lcCfg.query=lab.query
 const a=lcCfg,[title,story,hint]=lcQuests[n]
 const tick=(key,t)=>'<label><input type="checkbox" '+(a[key]?'checked':'')+' onchange="lcSet(\''+key+'\',this.checked)">'+t+'</label>'
 const slide=(key,t,min,max)=>'<label>'+t+' <b id="lcv'+key+'">'+a[key]+'</b><input type="range" min="'+min+'" max="'+max+'" value="'+a[key]+'" oninput="lcSet(\''+key+'\',+this.value)"></label>'
 show('마법 공방 · LangChain',`<div class="royal lc">
 <div class="steps">${lcQuests.map((q,i)=>btn((state.chainDone?.includes(i)?'✓ ':'')+(i<4?(i+1)+' '+q[0]:'내 문서 실험'),'lcOpen('+i+')',n===i?'green':'')).join('')}</div>
 <div class="story"><b>공방장 로엔</b>　${esc(story)}</div>
 <p>RAG는 자료를 검색해 답변에 활용하는 방식입니다. LangChain은 문서, 검색기, 프롬프트 등을 연결하는 도구입니다. 공방에서는 LangChain.js를 실행하며 단어 빈도 벡터와 규칙 기반 인용으로 연습합니다.</p>
 <div class="cols"><div><section>
 <h3>① 색인 만들기 · Indexing</h3>
 ${n===4?'<p>'+esc(activeDoc().name)+' · '+labDesc(activeDoc())+'</p>'+btn('문서와 분할 설정 변경','fileLab()'):'<details><summary>원본 기록 4건 · Document</summary>'+lcRecords.map(x=>'<p>'+x.text+'<br><small>'+x.reference+'</small></p>').join('')+'</details>'+slide('size','최대 크기 · Chunk Size',8,64)+slide('over','겹침 목표 · Overlap',0,7)+'<small>재귀 분할은 줄과 단어 경계를 우선합니다. 실제 겹치는 글자 수는 목표보다 작을 수 있어요.</small>'}
 <h3>② 기록 찾기 · Retriever</h3>
 <label>검색어 · Query<input type="text" maxlength="300" value="${esc(a.query)}" oninput="lcSet('query',this.value)" ${n===1||n===4?'':'readonly'}></label>
 ${slide('k','최대 결과 수 · Top-K',1,10)}
 ${n===4?'<label>기대 근거 · 원문과 동일한 문구<input type=text placeholder="예시　2,950" oninput="lcSet(\'gold\',this.value)"></label>':''}
 <h3>③ 답변 연결 · Chain</h3>
 ${tick('include','검색 결과를 전달 · Context')+tick('first','첫 번째 조각만 전달')+tick('source','출처 포함 · Metadata')+tick('guard','검색어가 하나라도 빠지면 보류 · Prompt')}
 </section>
 <details><summary>실험 후 스스로 설명해 보기</summary><p>① 첫 번째로 잘못된 출력은 어느 단계였나요?</p><p>② 어떤 값 하나를 바꿨고 결과가 어떻게 달라졌나요?</p><p>③ 다른 문서에서도 같은 설정이 통할까요? 직접 올린 문서의 근거 순위로 확인해 보세요.</p></details><details><summary>공방장의 힌트</summary><p>${hint}</p></details>
 <details><summary>실제 모델과 다른 부분</summary><p>문서와 질문의 단어별 빈도를 512개 칸에 나눠 담아 코사인 유사도를 계산합니다. 같은 단어에 강하지만 동의어나 조사에 약하고, 다른 단어가 같은 칸에 들어가기도 합니다.</p><p>유료 모델 호출 대신 RunnableLambda가 검색어를 모두 포함한 첫 조각을 그대로 읽습니다. 보류 규칙은 실습용이며 실제로는 모든 단어가 있어도 답의 근거가 충분한지 따로 검증해야 합니다.</p></details>
 </div><div><section><h3>실행 기록 · invoke()</h3><div id="lcTrace" aria-live="polite"></div></section>
 <details><summary>같은 흐름을 Python으로 실행</summary><p>아래 파일을 저장하고 터미널에서 실행하세요. 기본 원정 기록이 들어 있으며 실습실에서 받은 chunks.jsonl도 읽습니다.</p><a href="guild_chain.py" download>guild_chain.py 저장</a><pre>python -m pip install langchain-core==1.9.6 langchain-text-splitters==1.2.0 numpy
python guild_chain.py
python guild_chain.py --file chunks.jsonl --query "얼음 동굴" --k 5</pre><small>Python은 InMemoryVectorStore를 씁니다. 두 언어의 분할 경계와 동점 순위는 다를 수 있습니다.</small></details></div></div>
 <div class="actions">${btn('처음 설정','lcOpen(lcN)')+btn('체인 실행','lcRun()','green')}</div></div>`)
 lcRun(true)
}
function lcSet(key,v){
 lcTicket++;lcCfg[key]=v;if($('lcv'+key))$('lcv'+key).innerText=v
 $('lcTrace').innerHTML='<p>설정을 바꿨어요. 결과를 예상한 뒤 체인을 실행해 보세요.</p>'+(lcOld?'<small>직전 결과　'+esc(lcOld)+'</small>':'')
}
function lcJudge(n,r,a){
 let right=x=>x.pageContent.includes('1024년 얼음 동굴 성공률 73%')
 if(n===4){
  let gold=a.gold.trim()
  if(!gold)return '기대 문구를 입력하면 검색된 근거와 대조합니다.'
  let pos=r.topFive.findIndex(x=>x.pageContent.includes(gold))
  return pos>=0?'기대 문구 발견 · '+(pos+1)+'위 · '+(pos<a.k?'선택한 K개에 포함':'상위 5개에는 있지만 선택한 K개에서 누락'):r.chunks.some(x=>x.pageContent.includes(gold))?'기대 문구가 조각에 있지만 상위 5개 밖입니다. 검색어와 분할 방식을 점검하세요.':'모든 조각에 기대 문구가 없어요. 파싱과 분할 경계를 확인하세요.'
 }
 if(n===3)return !a.include?'검색 결과를 전달한 상태에서 보류해야 합니다.':!r.answer.startsWith('근거 부족')?'관련 단어만 있는 기록을 답으로 읽었어요. 보류 규칙을 점검하세요.':''
 if(!r.chunks.some(right))return '분할 오류 · 대상과 수치가 서로 다른 조각에 있어요.'
 if(!right(r.hits[0]))return '검색 오류 · 맨 앞 근거가 달라요. 연도, 장소와 지표를 함께 검색해 보세요.'
 if(!r.selected.some(right))return '전달 오류 · 정답 조각이 메시지에 들어가지 않았어요.'
 if(!r.answer.includes('73%'))return '응답 오류 · 검색어에 불필요한 조건이 있는지 확인하세요.'
 if(!r.answer.includes('원정 연보 1024 · p.7'))return '인용 오류 · 정답이 맞아도 원본 위치를 확인할 수 없어요.'
 return ''
}
async function lcRun(initial=false){
 const n=lcN,a={...lcCfg},ticket=++lcTicket,out=$('lcTrace')
 if(!a.query.trim()){out.textContent='검색할 단어를 넣고 체인을 실행하세요.';return}
 out.textContent='색인과 체인을 만드는 중…'
 try{
  const {execute}=await import('./chain-run.js')
  if(ticket!==lcTicket)return
  const records=n===4?buildChunks(activeDoc()).map(x=>({...x,reference:x.source+' · '+labLoc(x)})):lcRecords
  const r=await execute(a,records)
  if(ticket!==lcTicket||!out.isConnected)return
  const why=lcJudge(n,r,a)
  if(!why&&n<4&&!initial){state.chainDone=[...new Set([...(state.chainDone||[]),n])];save();home()
 const tab=$('body').querySelectorAll('.steps button')[n]
 if(!tab.textContent.startsWith('✓'))tab.prepend('✓ ')}
  const code=s=>'<pre>'+esc(s)+'</pre>'
  const excerpt=x=>esc(x.slice(0,800))+(x.length>800?'…':'')
  const trace=(t,desc,source,html)=>'<details><summary>'+t+'</summary><p>'+desc+'</p>'+code(source)+html+'</details>'
  const short=labModes[activeDoc()?.mode]||''
  out.innerHTML=`<div class="lcAnswer"><b>${n===4?'검색 실험':why?'수리 필요':'의뢰 완료'}</b><p>${excerpt(r.answer)}</p>${esc(why||['대상과 값이 함께 남았습니다.','연도를 명시해 최신 기록이 먼저 왔어요.','답과 인용 위치가 함께 전달됐어요.','검색에 성공해도 근거가 없으면 답을 멈췄어요.'][n])}
  ${!why&&n<4?btn(n===3?'공방 업적 확인':'다음 수리',n===3?'growth()':'lcOpen('+(n+1)+')','green'):''}</div>
  ${lcOld?'<p><small>직전 실험　'+esc(lcOld)+'</small></p>':''}
  <p>각 단계를 펼쳐 실행된 코드와 입출력을 대조하세요.</p>`
  +trace('1　Document · '+r.docs.length+'건','본문은 pageContent, 출처는 metadata에 보존합니다.','new Document({ pageContent: text, metadata })',code(JSON.stringify({pageContent:r.docs[0].pageContent.slice(0,350),metadata:r.docs[0].metadata},null,2)))
  +trace('2　분할 결과 · '+r.chunks.length+'조각',a.split?'문서 배열을 더 작은 문서 배열로 바꿉니다.':'실습실에서 이미 분할한 결과를 사용합니다.',a.split?'const splitter = new RecursiveCharacterTextSplitter({chunkSize: '+a.size+', chunkOverlap: '+a.over+'})\nconst chunks = await splitter.splitDocuments(docs)':'const chunks = docs',r.chunks.slice(0,15).map(x=>'<p>#'+x.metadata.chunk+' '+excerpt(x.pageContent)+'</p>').join('')+(r.chunks.length>15?'앞 15개만 표시':''))
  +trace('3　MemoryVectorStore · 색인','각 청크의 수치 벡터와 원문을 메모리에 저장합니다. 설정을 바꿀 때마다 이 실습은 색인을 다시 만듭니다.','const store = await MemoryVectorStore.fromDocuments(chunks, embeddings)','벡터 '+r.chunks.length+'개 × 512차원')
  +trace('4　Retriever · '+r.hits.length+'개','문자열을 받아 관련 문서 배열을 반환합니다. 점수는 같은 저장소의 similaritySearchWithScore로 따로 확인합니다.','const retriever = store.asRetriever({ k: '+a.k+' })\nconst hits = await retriever.invoke(query)',r.hits.map((x,i)=>'<p><b>'+(i+1)+'위 · '+r.scores[i].toFixed(3)+'</b>　'+excerpt(x.pageContent)+'<br>'+esc(x.metadata.reference)+'</p>').join(''))
  +trace('5　ChatPromptTemplate · 전달 '+r.selected.length+'개','변수에 실제 질문과 검색 근거를 넣어 메시지를 만듭니다.','prompt.invoke({question, context, policy, cite})',r.messages.map((m,i)=>'<p>'+(i?'사용자':'시스템')+' · '+excerpt(m)+'</p>').join(''))
  +trace('6　RunnableSequence · 문자열 반환','앞 단계의 출력이 다음 단계 입력이 됩니다. reader는 이 실습의 규칙 기반 안내원입니다. StringOutputParser는 메시지에서 문자열을 꺼내며 사실 검증은 하지 않습니다.','const chain = RunnableSequence.from([prompt, reader, new StringOutputParser()])\nconst answer = await chain.invoke(inputs)',excerpt(r.answer))
  lcOld=(a.split?'크기 '+a.size+' / 겹침 '+a.over:short)+' · K '+a.k+' · '+a.query+' · '+r.chunks.length+'조각 · '+r.answer.slice(0,110)
  if(!initial)out.scrollIntoView({block:'start'})
 }catch(e){if(ticket===lcTicket)out.textContent='실행 오류 · '+e.message}
}
