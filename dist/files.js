const labDefaults=()=>({docs:[],current:0,query:'',busy:false,status:'',rev:0})
let lab=labDefaults(),labSerial=0
function clearLab(){labSerial++;lab=labDefaults()}
const activeDoc=()=>lab.docs[lab.current]
function csvRecords(text,sep,limit=Infinity){
 let result=[],cells=[],cell='',quoted=false,start=1,line=1
 function flush(){cells.push(cell);result.push({cells,line:start,end:line});cells=[];cell='';start=line+1}
 for(let i=0;i<text.length;i++){
  let ch=text[i]
  if(quoted&&ch==='"'&&text[i+1]==='"'){cell+='"';i++;continue}
  if(ch==='"'&&(quoted||!cell)){quoted=!quoted;continue}
  if(ch==='\n'||ch==='\r'){
   if(ch==='\r'&&text[i+1]==='\n')i++
   if(quoted)cell+='\n';else flush()
   line++;if(result.length>=limit)return result
  }else if(!quoted&&ch===sep){cells.push(cell);cell=''}
  else cell+=ch
 }
 if(quoted&&limit===Infinity)throw Error('닫히지 않은 따옴표가 있습니다. 구분자와 원문을 확인하세요.')
 if(cell||cells.length)flush()
 return result
}
function parseSheet(d){
 let raw
 if(d.encoding==='auto'&&d.bytes[0]===255&&d.bytes[1]===254){raw=new TextDecoder('utf-16le').decode(d.bytes);d.codec='UTF-16 LE'}
 else if(d.encoding==='auto'){
  try{raw=new TextDecoder('utf-8',{fatal:true}).decode(d.bytes);d.codec='UTF-8'}
  catch{raw=new TextDecoder('euc-kr').decode(d.bytes);d.codec='CP949 / EUC-KR'}
 }else{raw=new TextDecoder(d.encoding).decode(d.bytes);d.codec=d.encoding.toUpperCase()}
 if(raw.includes('\0'))throw Error('텍스트 CSV가 아닙니다. UTF-8 CSV로 저장해 주세요.')
 if(!raw.trim())throw Error('비어 있는 CSV입니다.')
 let separators=[',','\t',';','|']
 let score=sep=>{let n=csvRecords(raw,sep,8).map(r=>r.cells.length);return Math.max(0,...n.map(v=>v>1?n.filter(x=>x===v).length*100+Math.min(v,99):0))}
 let sep=d.sep==='auto'?separators.sort((a,b)=>score(b)-score(a))[0]:separators[+d.sep]
 let records=csvRecords(raw,sep)
 if(records.length>100000)throw Error('CSV는 10만 행까지 지원합니다. 파일을 나누어 주세요.')
 d.raw=raw;d.records=records;d.delimiter=sep;d.head=Math.min(d.head,records.length)
}
function pageLines(items){
 let runs=[],line=null
 for(let x of items){
  if(!x.str?.trim())continue
  let left=x.transform[4],y=x.transform[5],h=Math.max(1,x.height)
  if(!line||Math.abs(line.y-y)>Math.max(2,h*.32)){line={y,parts:[]};runs.push(line)}
  line.parts.push({left,right:left+x.width,h,t:x.str})
 }
 return runs.map(r=>{
  let prev=null,str=''
  for(let p of r.parts.sort((a,b)=>a.left-b.left)){
   let gap=prev?p.left-prev.right:0
   str+=(gap>p.h*1.25&&p.t.trim()!=='|'&&!str.trimEnd().endsWith('|')?' | ':gap>p.h*.09?' ':'')+p.t;prev=p
  }
  return str.trim()
 }).join('\n')
}
async function loadPDF(d,serial){
 let pdfjs=await import('./pdfjs/pdf.min.mjs')
 pdfjs.GlobalWorkerOptions.workerSrc=new URL('pdfjs/pdf.worker.min.mjs',document.baseURI).href
 let job=pdfjs.getDocument({data:d.bytes,cMapUrl:new URL('pdfjs/cmaps/',document.baseURI).href,cMapPacked:true,isEvalSupported:false,useSystemFonts:true,disableFontFace:true,useWasm:false})
 delete d.bytes
 try{
  let pdf=await job.promise
  if(pdf.numPages>600)throw Error('PDF는 600쪽까지 지원합니다. 범위를 나눠 주세요.')
  d.pages=[];let length=0
  for(let page=1;page<=pdf.numPages;page++){
   if(serial!==labSerial)return
   labMessage(d.name+' · '+page+' / '+pdf.numPages+'쪽 추출 중')
   let p=await pdf.getPage(page),data=await p.getTextContent(),text=pageLines(data.items)
   length+=text.length
   if(length>4000000)throw Error('추출된 글자가 400만 자를 넘습니다. 문서를 나눠 주세요.')
   d.pages.push(text);p.cleanup()
  }
 }catch(e){throw Error(e.name==='PasswordException'?'암호가 걸린 PDF입니다. 잠금 해제한 복사본을 이용하세요.':e.name==='InvalidPDFException'?'유효한 PDF가 아닙니다.':e.message)}
 finally{await job.destroy()}
}
function labMessage(s){lab.status=s;if($('fileStatus'))$('fileStatus').textContent=s}
async function addFiles(files){
 if(lab.busy)return
 let serial=++labSerial;lab.busy=true;let errors=[],added=0
 labMessage('문서 확인 중…')
 for(let f of Array.from(files)){
  if(serial!==labSerial)return
  try{
   let pdf=/\.pdf$/i.test(f.name)
   if(!pdf&&!/\.csv$/i.test(f.name))throw Error('PDF 또는 CSV를 선택해 주세요.')
   if(lab.docs.length>=20)throw Error('한 번에 20개까지 보관합니다.')
   if(f.size>(pdf?50:10)*1024*1024)throw Error('파일 크기 한도 초과 · PDF 50MB, CSV 10MB')
   let d={name:f.name,pdf,bytes:new Uint8Array(await f.arrayBuffer()),encoding:'auto',sep:'auto',head:1,mode:pdf?'fixed':'row',size:300,over:40,org:'',year:'',page:0,index:0,previous:null}
   if(serial!==labSerial)return
   if(pdf)await loadPDF(d,serial);else parseSheet(d)
   if(serial!==labSerial)return
   lab.current=lab.docs.push(d)-1;added++
  }catch(e){errors.push(f.name+' · '+e.message)}
 }
 if(serial!==labSerial)return
 lab.busy=false;labMessage([added?'문서 '+added+'개를 읽었습니다.':'',...errors].join('\n'))
 if($('fileStatus'))fileLab()
}
async function demoFiles(){
 if(lab.busy)return
 try{let files=await Promise.all(['expedition.pdf','expedition.csv'].map(async path=>{
 let r=await fetch(path);if(!r.ok)throw Error()
 return new File([await r.blob()],path)}));await addFiles(files)}
 catch{labMessage('예제 파일을 열지 못했습니다. 다시 시도해 주세요.')}}
function buildChunks(d){
 let chunks=[],number=0,totalChars=0
 function emit(text,loc){
  if(!text.trim())return
  totalChars+=text.length
  if(totalChars>16000000)throw Error('분할 결과가 너무 큽니다. 겹침을 줄이거나 파일을 나눠 주세요.')
  if(chunks.length>=100000)throw Error('10만 조각을 넘습니다. 겹침을 줄이거나 크기를 키워 주세요.')
  chunks.push({id:++number,text,source:d.name,organization:d.org||null,year:d.year||null,page:null,row_start:null,row_end:null,...loc,method:d.mode,chunk_size:d.mode==='fixed'?d.size:null,overlap:d.mode==='fixed'?d.over:null})
 }
 function fixed(text,loc,rowMap){
  let chars=/[\uD800-\uDBFF]/.test(text)?Array.from(text):text
  for(let n=0;n<chars.length;n+=d.size-d.over){
   let end=Math.min(n+d.size,chars.length)
   emit(typeof chars==='string'?chars.slice(n,end):chars.slice(n,end).join(''),{...loc,start:n,end,...(rowMap?{row_start:rowMap[n],row_end:rowMap[end-1]}:{})})
   if(end===chars.length)break
  }
 }
 if(d.pdf)d.pages.forEach((text,k)=>{
  if(d.mode==='page')emit(text,{page:k+1})
  else if(d.mode==='line')text.split('\n').forEach((s,i)=>emit(s,{page:k+1,line:i+1}))
  else fixed(text,{page:k+1})
 })
 else{
  let headers=d.head?d.records[d.head-1].cells:[],data=d.records.slice(d.head)
  if(d.mode==='row'){
   for(let r of data)if(r.cells.some(v=>v.trim()))emit(r.cells.map((v,i)=>(headers[i]?.trim()||'열 '+(i+1))+' = '+(v.trim()||'(빈칸)')).join(' · '),{row_start:r.line,row_end:r.end})
  }else if(d.mode==='table')emit(d.raw,{row_start:1,row_end:d.records.at(-1).end})
  else{
   let raw=d.raw.replace(/\r\n?/g,'\n'),line=1,map=new Uint32Array(raw.length),i=0
   for(let ch of raw){map[i++]=line;if(ch==='\n')line++}
   fixed(raw,{},map)
  }
 }
 return chunks
}
const labLoc=x=>x.page?'p.'+x.page+(x.line?' · '+x.line+'줄':''):x.row_start+(x.row_end!==x.row_start?'~'+x.row_end:'')+'행'
const labModes={fixed:'고정 글자 수',line:'줄 단위',page:'페이지 전체',row:'행별 문장화',table:'표 전체'}
function labOptions(arr,value){return arr.map(([v,t])=>'<option value="'+esc(v)+'" '+(String(v)===String(value)?'selected':'')+'>'+esc(t)+'</option>').join('')}
function fileLab(){
 let d=activeDoc()
 show('왕실 서고 · 내 문서 실습실',`<div class="lab">
 <div class="labTop">${btn('특별 의뢰로 돌아가기','royal()')}${lab.docs.length?btn('모두 비우기','clearLab();fileLab()'):''}</div>
 <div id="dropZone"><b>PDF · CSV를 끌어 놓거나 파일을 선택하세요</b><p>최대 20개 · PDF 50MB / CSV 10MB씩</p>
 <input type="file" id="localFiles" hidden multiple accept=".pdf,.csv,application/pdf,text/csv" onchange="addFiles(Array.from(this.files));this.value=''">
 ${btn('내 파일 선택',"$('localFiles').click()",'green')}${btn('예제 PDF와 CSV로 연습','demoFiles()')}</div>
 <p id="fileStatus" role="status">${esc(lab.status)}</p>
 <small>내 파일은 이 탭의 메모리에서만 처리합니다. 새로고침하면 사라지므로 필요한 결과는 내려받으세요. 왕실 심사와 챗봇은 기존 가상 자료를 사용합니다.</small>
 ${d?`<div class="fileBanner"><select aria-label="실습 문서" onchange="lab.current=+this.value;fileLab()">${labOptions(lab.docs.map((x,i)=>[i,(i+1)+'. '+x.name]),lab.current)}</select>${btn('이 문서 빼기','dropDoc()')}</div>
 <div class="cols"><section><h3>1. 추출 원문 · Parsing</h3>
 ${d.pdf?`<label>페이지<select onchange="activeDoc().page=+this.value;rawLab()">${labOptions(d.pages.map((x,i)=>[i,(i+1)+' / '+d.pages.length+'쪽'+(!x?' · 텍스트 없음':'')]),d.page)}</select></label><small>스캔본은 OCR이 필요합니다. 표의 열과 다단 문서는 읽는 순서를 확인하세요.</small>`:`<div class="pair">
 <label>문자 인코딩<select onchange="parseChange('encoding',this.value)">${labOptions([['auto','자동'],['utf-8','UTF-8'],['euc-kr','CP949 / EUC-KR'],['utf-16le','UTF-16 LE']],d.encoding)}</select></label>
 <label>구분자<select onchange="parseChange('sep',this.value)">${labOptions([['auto','자동'],[0,'쉼표'],[1,'탭'],[2,'세미콜론'],[3,'세로줄']],d.sep)}</select></label></div>
 <label>열 이름이 있는 레코드 번호 (없으면 0)<input type=number min=0 max="${d.records.length}" value="${d.head}" onchange="parseChange('head',Math.max(0,Math.floor(+this.value)))"></label>`}
 <div id="rawLab"></div></section>
 <section><h3>2. 분할 설정 · Chunking</h3>
 <label>분할 방식<select onchange="labMode(this.value)">${labOptions((d.pdf?['fixed','line','page']:['row','fixed','table']).map(k=>[k,labModes[k]]),d.mode)}</select></label>
 <div id="fixedLab" ${d.mode==='fixed'?'':'hidden'}>
 <label>청크 크기 · Chunk Size <b id="sizeLab">${d.size}</b>자<input type=range min=20 max=2000 step=10 value="${d.size}" oninput="labRange('size',+this.value)"></label>
 <label>겹침 · Overlap <b id="overLab">${d.over}</b>자<input id="overSlide" type=range min=0 max="${Math.min(500,d.size-10)}" value="${d.over}" oninput="labRange('over',+this.value)"></label></div>
 <small>${d.pdf?'페이지를 넘지 않게 나눕니다. 줄 단위는 추출된 한 줄을 그대로 사용합니다.':'행별 문장화는 열 이름을 각 값 앞에 붙입니다. 나머지 방식은 머리글을 포함한 원문을 나눕니다.'}</small>
 <div class="pair"><label>기관 (선택)<input type=text value="${esc(d.org)}" oninput="activeDoc().org=this.value"></label><label>발행연도 (선택)<input type=text value="${esc(d.year)}" oninput="activeDoc().year=this.value"></label></div>
 <div id="summaryLab"></div></section></div>
 <section><h3>3. 근거 찾기 · 청크 비교</h3>
 <label>한 조각 안에 함께 있어야 할 단어를 공백으로 구분하세요.
 <input type=text placeholder="예시　얼음 동굴 73" value="${esc(lab.query)}" oninput="lab.query=this.value;activeDoc().index=0;queueLab()"></label>
 ${btn('현재 설정을 비교 기준으로 저장','pinLab()')}${btn('선택 문서 chunks.jsonl 저장','downloadLab()','green')}
 <p><button class="green" onclick="lcOpen(4)">이 청크로 LangChain 검색 실험</button></p><div id="resultLab"></div></section>`:''}</div>`)
 let zone=$('dropZone')
 zone.ondragover=e=>{e.preventDefault();zone.classList.add('drag')}
 zone.ondragleave=()=>zone.classList.remove('drag')
 zone.ondrop=e=>{e.preventDefault();zone.classList.remove('drag');addFiles(e.dataTransfer.files)}
 if(d){rawLab();renderLab()}
}
function dropDoc(){lab.docs.splice(lab.current,1);lab.current=Math.max(0,lab.current-1);lab.status='';fileLab()}
function parseChange(k,v){
 let d=activeDoc(),next={...d,[k]:v,index:0}
 try{parseSheet(next);lab.docs[lab.current]=next;lab.status=''}catch(e){lab.status=e.message}
 fileLab()
}
function rawLab(){
 let d=activeDoc(),t=d.pdf?d.pages[d.page]:d.raw
 let missing=d.pdf?d.pages.filter(x=>!x.trim()).length:0
 let cols=d.pdf?0:d.records[Math.max(d.head-1,0)].cells.length
 let mismatch=d.pdf?0:d.records.slice(d.head).filter(r=>r.cells.length!==cols).length
 $('rawLab').innerHTML='<p><b>'+(d.pdf?d.pages.length+'쪽'+(missing?' · 텍스트 없는 페이지 '+missing+'쪽':''):d.codec+' · '+d.records.length+'개 레코드 · '+cols+'열'+(mismatch?' · 열 수 불일치 '+mismatch+'건':''))+'</b></p><div class="labText">'+esc(t.slice(0,24000)||'추출할 텍스트가 없습니다. OCR 처리된 문서를 사용해 주세요.')+'</div>'+(t.length>24000?'<small>앞 24,000자만 미리 봅니다. 전체 문서를 분할합니다.</small>':'')
}
function labMode(v){let d=activeDoc();d.mode=v;d.index=0;$('fixedLab').hidden=v!=='fixed';renderLab()}
let labTimer
function queueLab(){clearTimeout(labTimer);labTimer=setTimeout(()=>{if($('resultLab')&&activeDoc())renderLab()},120)}
function labRange(k,v){
 let d=activeDoc();d[k]=v;d.index=0
 let max=Math.min(d.size-10,500);d.over=Math.min(max,d.over)
 $('overSlide').max=max;$('overSlide').value=d.over;$('sizeLab').textContent=d.size;$('overLab').textContent=d.over
 queueLab()
}
function labDesc(d){return labModes[d.mode]+(d.mode==='fixed'?' · '+d.size+'자 / 겹침 '+d.over:'')}
function pinLab(){let d=activeDoc();try{d.previous={desc:labDesc(d),chunks:buildChunks(d)};renderLab()}catch(e){labMessage(e.message)}}
function matchLab(chunks){let words=lab.query.trim().toLowerCase().split(/\s+/);return lab.query.trim()?chunks.filter(x=>{let s=x.text.toLowerCase();return words.every(w=>s.includes(w))}):chunks}
function labJump(n){activeDoc().index=n;renderLab();$('resultLab').scrollIntoView({block:'nearest'})}
function renderLab(){
 let d=activeDoc(),chunks
 try{chunks=buildChunks(d)}catch(e){$('summaryLab').textContent=e.message;$('resultLab').innerHTML='';return}
 let length=chunks.reduce((n,x)=>n+x.text.length,0)
 $('summaryLab').innerHTML='<p><b>'+chunks.length.toLocaleString()+'개 청크 · 평균 '+Math.round(length/(chunks.length||1))+'자</b></p><small>겹침과 반복된 머리글을 포함해 총 '+length.toLocaleString()+'자</small>'
 let hits=matchLab(chunks),prev=d.previous
 let comparison=prev?royalTable(['비교','설정','전체','검색 일치'],[['기준',prev.desc,prev.chunks.length,matchLab(prev.chunks).length],['현재',labDesc(d),chunks.length,hits.length]]):''
 let start=Math.min(d.index,Math.max(0,Math.floor((hits.length-1)/8)*8));d.index=start
 $('resultLab').innerHTML=comparison+'<p><b>'+hits.length+'개 일치</b> · '+(lab.query.trim()?'모든 검색어가 들어간 조각':'전체 조각')+'</p>'+(!hits.length?'검색어나 분할 설정을 바꿔 보세요.':'')+
 hits.slice(start,start+8).map(x=>'<div class="hit"><b>#'+x.id+'　'+esc(x.source)+' · '+labLoc(x)+' · '+x.text.length+'자</b><div class="labText">'+esc(x.text.slice(0,12000))+(x.text.length>12000?'… (미리보기 생략)':'')+'</div></div>').join('')+
 (start?btn('앞 8개','labJump('+(start-8)+')'):'')+(start+8<hits.length?btn('다음 8개','labJump('+(start+8)+')'):'')
}
function downloadLab(){
 let chunks
 try{chunks=buildChunks(activeDoc())}catch(e){labMessage(e.message);return}
 if(!chunks.length){$('resultLab').textContent='저장할 조각이 없습니다. 원문과 추출 설정을 확인하세요.';return}
 let link=document.createElement('a');link.download='chunks.jsonl';link.href=URL.createObjectURL(new Blob(chunks.map(x=>JSON.stringify(x)+'\n'),{type:'application/x-ndjson;charset=utf-8'}))
 link.click();setTimeout(()=>URL.revokeObjectURL(link.href),30000)
}
