(()=>{'use strict';
const catalog=window.wordstudyCatalog,planner=window.wordstudyCoursePlan;
const e=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const words=s=>window.wordstudyLookup?.text(s)||e(s);
const categories=[['vocabulary','詞彙題'],['dialogue','對話題'],['grammar','文法'],['cloze','綜合測驗'],['selection','文意選填'],['reading','閱讀測驗'],['structure','篇章結構']];
const families=catalog.examFamilies;
// Keep source-only and unverified banks recoverable, outside the active past-paper tabs.
const hasPastPapers=f=>catalog.exams.some(x=>(x.family||'gsat')===f.id&&!x.practice&&x.questions.some(q=>!q.practice));
for(const pack of window.wordstudyMockPacks||[])if(!catalog.exams.some(p=>p.id===pack.id))catalog.exams.push(pack);
for(const p of catalog.exams.filter(p=>p.practice&&!p.mock)){
 p.mock=true;p.selfAuthored=true;p.author='程式自編練習';p.sourceTitle='自編字彙與閱讀練習';p.note='自編專項練習，非官方試題，也不是完整正式考試格式。';
 p.sections=[{id:5,name:'字彙選擇'},{id:7,name:'閱讀測驗'}];
 for(const q of p.questions){q.mock=true;q.selfAuthored=true;q.part=q.category==='reading'?7:5;q.examId=p.id}
}
const hasExamMaterial=f=>hasPastPapers(f)||window.wordstudyFullMockUI?.has(f.id)||catalog.exams.some(p=>p.family===f.id&&p.mock&&p.questions.length);
const familyName=id=>families.find(f=>f.id===id)?.name||id;
const categoryName=id=>categories.find(c=>c[0]===id)?.[1]||id;
let api,legacyMocks=false,course=null,courseBand=null,courseLetter=null,courseFamily='all',examFamily='gsat',category=null,round=null,starsOnly=false,courseStreaks=new Map(),viewer=null,pastPart=null,mockPaper=null,mockPart=null;
const values=()=>Object.values(api.records()).map(r=>r.data);
const allQuestions=()=>catalog.exams.flatMap(x=>x.questions);
const packs=()=>catalog.exams.filter(x=>(x.family||'gsat')===examFamily);
const questions=()=>packs().flatMap(x=>x.questions);
const latest=()=>{const map=new Map();values().filter(x=>x.kind==='exam-attempt').sort((a,b)=>a.at-b.at).forEach(x=>map.set(x.question,x));return map};
const isStar=q=>api.records()['exam-star:'+q.id]?.data.value===true;
const filtered=qs=>starsOnly?qs.filter(isStar):qs;
const pct=qs=>{const done=latest();return qs.length?Math.round(qs.filter(q=>done.get(q.id)?.correct).length/qs.length*100):0};
const bar=n=>`<div class="progress-track"><i style="width:${n}%"></i></div>`;
const title=(text,back=false)=>`<div class="catalog-heading">${back?'<button class="catalog-back" data-cat="back" aria-label="返回">←</button>':''}<h1>${e(text)}</h1></div>`;
const questionLabel=q=>q.mock?packet(q).label:q.practice?familyName(q.family)+' · 自編練習':familyName(q.family||'gsat')+' · '+q.year+' 年';
const answerLabel=q=>q.mock?'題本答案':q.practice?'參考答案':'官方答案';
const packet=q=>catalog.exams.find(x=>x.id===(q.examId||'gsat-'+q.year));
function chips(type){const selected=type==='course'?courseFamily:examFamily;return `<nav class="exam-family-tabs" aria-label="${type==='course'?'單字課程':'考古題'}考試選擇">${type==='course'?`<button data-cat="course-family" data-id="all" class="${selected==='all'?'selected':''}" aria-pressed="${selected==='all'}">全部</button>`:''}${(type==='course'?families:families.filter(hasExamMaterial)).map(f=>`<button data-cat="${type}-family" data-id="${f.id}" class="${selected===f.id?'selected':''}" aria-pressed="${selected===f.id}">${e(f.name)}</button>`).join('')}</nav>${type==='exam'&&families.some(f=>!hasExamMaterial(f))?`<details class="catalog-source exam-archive"><summary>已封存的考試（${families.filter(f=>!hasExamMaterial(f)).length}）</summary><p class="muted">尚未收錄可直接作答的試卷；原有資料與紀錄保留。取得可用題目後可再恢復。</p><nav class="exam-family-tabs" aria-label="已封存的考試">${families.filter(f=>!hasExamMaterial(f)).map(f=>`<button data-cat="exam-family" data-id="${f.id}" class="${selected===f.id?'selected':''}">${e(f.name)} · 已封存</button>`).join('')}</nav></details>`:''}`}
function draw(content){
 const keepPlaying=mockPlayer&&!mockPlayer.paused;api.shell(content);mountMockAudio(keepPlaying);const main=document.querySelector('#wordnest main');
 if(api.page()==='exams'&&legacyMocks&&window.wordstudyFullMockUI?.has(examFamily))main.insertAdjacentHTML('afterbegin','<button data-cat="full-mocks">返回完整模擬卷</button>');
 main.querySelectorAll('[data-cat]').forEach(b=>b.onclick=()=>click(b.dataset.cat,b.dataset.id));
 main.querySelectorAll('[data-course]').forEach(b=>b.onclick=()=>{course=catalog.courses.find(x=>x.id===b.dataset.course);courseBand=null;courseLetter=null;renderCourses();window.scrollTo(0,0)});
 main.querySelectorAll('[data-unit]').forEach(b=>b.onclick=()=>openUnit(b.dataset.unit));
 main.querySelectorAll('[data-answer]').forEach(b=>b.onclick=()=>chooseAnswer(b.dataset.answer));
 main.querySelectorAll('[data-option]').forEach(b=>b.onclick=ev=>{if(!ev.target.closest('[data-lookup],[data-answer]'))chooseAnswer(b.dataset.option)});
 window.wordstudyAnswers?.bind(main,id=>round?.qs.find(q=>q.id===id));
 main.querySelectorAll('[data-zoom]').forEach(b=>b.onclick=()=>zoom(b.querySelector('img').getAttribute('src')));
 main.querySelectorAll('[data-exam-page]').forEach(el=>el.onchange=()=>{el.closest('.exam-original').querySelector('img').src='exam-pages/'+el.dataset.examPage+'-'+el.value+'.webp'});
 if(round?.confirmSubmit){const box=document.createElement('section');box.className='exam-feedback';box.innerHTML='<p>還有 '+round.qs.filter(q=>!round.answers[q.id]).length+' 題未作答。確定交卷？</p><button class="primary" id="confirm-exam-submit">確定交卷</button>';main.appendChild(box);box.querySelector('button').onclick=()=>{round.done=true;round.confirmSubmit=false;renderResults();window.scrollTo(0,0)};box.scrollIntoView({block:'nearest'})}
}
function courseKnown(c,start=0,end=c.words.length){let known=0;for(let i=start;i<end;i++){const source=planner.origin(c,i);if((courseStreaks.get(source.set+'/'+source.card)||0)>=3)known++}return known}
function renderCourses(){
 courseStreaks=new Map();values().filter(x=>x.kind==='review'&&!x.deleted&&typeof x.set==='string'&&x.set.startsWith('course:')).sort((a,b)=>a.at-b.at).forEach(x=>{const k=x.set+'/'+x.card;courseStreaks.set(k,x.correct?(courseStreaks.get(k)||0)+1:0)});
 if(!course){
  const groups=courseFamily==='all'?['curated','gsat']:[courseFamily];
  draw(`${title('課程選擇')}${chips('course')}${groups.map(f=>`<div class="catalog-section-head"><h2>${f==='gsat'?'高中參考單字':f==='curated'?'常見考試單字':familyName(f)+'單字練習'}</h2></div><div class="course-grid">${catalog.courses.filter(c=>f==='curated'?c.curated:(c.family||'gsat')===f).map(c=>{const known=courseKnown(c),n=Math.round(known/c.words.length*100);return `<button class="course-card" data-course="${c.id}"><span class="course-level">${e(f==='gsat'?c.level:({cap:'CAP',tcte:'TVE',toeic:'TOEIC',toefl:'TOEFL',ielts:'IELTS',gept:'GEPT'})[c.family])}</span><h3>${e(c.title)}</h3><p class="course-size"><span>${c.words.length.toLocaleString()} 詞</span><span>${planner.get(c).units.length} 單元</span></p><div class="course-progress"><span>已熟悉 ${known} 個</span><strong>${n}%</strong></div>${bar(n)}</button>`}).join('')}</div>`).join('')}`);return;
 }
 const c=course,label=c.curated?c.title:c.level+' · '+c.title,plan=planner.get(c);
 const knownFor=indices=>indices.filter(i=>(courseStreaks.get(planner.origin(c,i).set+'/'+planner.origin(c,i).card)||0)>=3).length;
 const references=()=>'';

 if(plan.hasBands&&courseBand===null){
  draw(`${title(label,true)}<div class="course-band-grid">${planner.bandsFor(course).map(b=>{const us=plan.units.filter(u=>u.band===b.id),indices=us.flatMap(u=>u.indices);if(!indices.length)return '';const known=knownFor(indices),percent=Math.round(known/indices.length*100);return `<button class="course-card course-band-card" data-cat="course-band" data-id="${b.id}"><span class="course-level">0${b.id+1}</span><h3>${b.name}</h3><p class="course-size"><span>${indices.length.toLocaleString()} 詞</span><span>${us.length} 單元</span></p><div class="course-progress"><span>已熟悉 ${known} 個</span><strong>${percent}%</strong></div>${bar(percent)}</button>`}).join('')}</div>${references()}`);return;
 }
 const band=courseBand??0,units=plan.units.filter(u=>u.band===band),letters=[...new Set(units.map(u=>u.letter))];if(!letters.includes(courseLetter))courseLetter=letters[0];const part=units.filter(u=>u.letter===courseLetter),total=part.reduce((n,u)=>n+u.indices.length,0),bandName=plan.hasBands?planner.bandsFor(course)[band].name:'';
 draw(`${title(label+(bandName?' · '+bandName:''),true)}<div class="course-letter-tabs" role="group" aria-label="依首字母選擇">${letters.map(l=>`<button data-cat="course-letter" data-id="${l}" class="${l===courseLetter?'selected':''}" aria-pressed="${l===courseLetter}">${l}</button>`).join('')}</div><div class="catalog-section-head"><h2>${courseLetter} 開頭</h2><span class="muted">${total} 個單字 · ${part.length} 個單元</span></div><div class="catalog-list">${part.map(u=>{const known=knownFor(u.indices),percent=Math.round(known/u.indices.length*100),first=c.words[u.indices[0]],last=c.words[u.indices.at(-1)];return `<button class="catalog-row" data-unit="${u.key}"><div><strong>Unit ${u.letter}${u.part}</strong><small>${e(first.term)} — ${e(last.term)}</small></div><div class="catalog-row-end"><span>${u.indices.length} 個單字 · ${percent}%</span><span>→</span></div></button>`}).join('')}</div>${references()}`);
}
function openUnit(key){const c=course,u=planner.get(c).units.find(u=>u.key===key);if(!u)return;const id='course:'+c.id+':'+key,old=api.records()[id]?.data,cards=planner.cards(c,u),band=planner.get(c).hasBands?planner.bandsFor(c)[u.band].name+' · ':'';if(!old||old.deleted)api.put(id,{kind:'set',title:(c.curated?c.title:c.level)+' · '+band+'Unit '+u.letter+u.part,subtitle:c.subtitle,folder:'',color:'mint',course:c.id,courseGroup:key,cards});else if(old.course===c.id&&JSON.stringify(old.cards)!==JSON.stringify(cards))api.put(id,{...old,cards});api.openSet(id,'courses')}

function scope(){return `<div class="scope-switch catalog-scope"><button data-cat="all" class="${!starsOnly?'active':''}">所有題目</button><button data-cat="stars" class="${starsOnly?'active':''}">星號題目</button></div>`}
function resources(){return ''}
function renderPastSources(f){
 const p=f.pastCatalog,partNames={1:'圖片描述',2:'應答問題',3:'簡短對話',4:'簡短獨白',5:'詞彙與文法',6:'段落填空',7:'閱讀理解'};
 const links=(p.sources||[]).map(r=>`<a class="catalog-row past-source-link" href="${e(r.url)}" target="_blank" rel="noopener"><div><strong>${e(r.title)}</strong><small>${e(r.description)}</small></div><span aria-hidden="true">↗</span></a>`).join('');
 let body='';
 if(p.videos?.length){
  if(pastPart===null)body=`<div class="catalog-section-head"><h2>官方公開真題</h2><span class="catalog-badge">18 批公開</span></div><div class="catalog-list">${Object.entries(partNames).map(([part,name])=>{const vs=p.videos.filter(v=>v.part===Number(part));return `<button class="catalog-row" data-cat="past-part" data-id="${part}"><div><small>PART ${part}</small><strong>${name}</strong><small>${vs.length} 段官方真題影片</small></div><span>→</span></button>`}).join('')}</div>`;
  else body=`<div class="catalog-section-head"><h2>Part ${pastPart} · ${partNames[pastPart]}</h2><span class="catalog-badge">真題影片</span></div><p class="muted">依官方公開批次排列；批次編號不是考試年份。點選後開啟官方影片。</p><div class="catalog-list">${p.videos.filter(v=>v.part===Number(pastPart)).sort((a,b)=>b.batch-a.batch).map(v=>`<a class="catalog-row past-source-link" href="${e(v.url)}" target="_blank" rel="noopener"><div><strong>第 ${v.batch} 批公開 · ${e(v.label)}</strong><small>觀看官方實際考題</small></div><span>↗</span></a>`).join('')}</div>`;
 }
 draw(`${title(pastPart!==null?f.name+' · 官方真題':'考古題',pastPart!==null)}${chips('exam')}<div class="catalog-section-head"><h2>${e(f.name)}英文 · 已封存</h2><span class="catalog-badge">${e(f.kind)}</span></div>${body}<div class="catalog-section-head"><h2>${p.status==='pending'?'目前核對狀態':'完整題本與發布來源'}</h2></div><div class="catalog-list">${links}</div>`);
}
const mockPartNames={1:'圖片描述',2:'應答問題',3:'簡短對話',4:'簡短獨白',5:'句子填空',6:'段落填空',7:'閱讀理解'};
const mockAudioUrls=new Map(),mockAudioNames=new Map(),mockPlayers=new Map();let mockPlayer=null,mockDbPromise;
const mockPack=()=>catalog.exams.find(p=>p.id===mockPaper);
const mockSection=(p,part)=>p.sections?.find(s=>s.id===part)?.name||('Part '+part+' · '+mockPartNames[part]);
function mockDb(){if(!mockDbPromise)mockDbPromise=new Promise((resolve,reject)=>{const request=indexedDB.open('wordnest-exam-audio',1);request.onupgradeneeded=()=>request.result.createObjectStore('audio');request.onsuccess=()=>resolve(request.result);request.onerror=()=>reject(request.error)});return mockDbPromise}
async function mockStoredAudio(key){const db=await mockDb();return new Promise((resolve,reject)=>{const req=db.transaction('audio').objectStore('audio').get(key);req.onsuccess=()=>resolve(req.result);req.onerror=()=>reject(req.error)})}
async function mockSaveAudio(key,file){const db=await mockDb();return new Promise((resolve,reject)=>{const tx=db.transaction('audio','readwrite');tx.objectStore('audio').put({blob:file,name:file.name},key);tx.oncomplete=resolve;tx.onerror=()=>reject(tx.error);tx.onabort=()=>reject(tx.error)})}
function mockAudioSlot(p,part){return `<section class="mock-audio" data-mock-audio="${e(p.id+'/'+part)}"><strong>Part ${part} 聽力音檔</strong><small>請使用這份題本的 Track ${p.audioTracks[part]}。音檔只保存在這台裝置，不會同步。</small><label>加入或更換音檔<input type="file" accept="audio/*,.mp3,.m4a,.wav,.ogg" aria-label="加入 Part ${part} 音檔"></label><small data-audio-status>尚未加入音檔</small><div data-audio-player></div></section>`}
function mountMockAudio(keepPlaying=false){
 document.querySelectorAll('[data-mock-audio-state]').forEach(b=>{const key=b.dataset.mockAudioState;if(mockAudioUrls.has(key))return;mockStoredAudio(key).then(value=>{if(value){if(!mockAudioUrls.has(key)){mockAudioUrls.set(key,URL.createObjectURL(value.blob));mockAudioNames.set(key,value.name)}if(b.isConnected)b.textContent='已加入音檔'}}).catch(()=>{})});
 const slot=document.querySelector('[data-mock-audio]');
 if(!slot){mockPlayer?.pause();return}
 const key=slot.dataset.mockAudio;
 const attach=()=>{
  if(!slot.isConnected||slot.dataset.mockAudio!==key)return;
  const status=slot.querySelector('[data-audio-status]');status.textContent=mockAudioNames.get(key)||'尚未加入音檔';
  if(!mockAudioUrls.has(key))return;
  let player=mockPlayers.get(key);if(!player){player=document.createElement('audio');player.controls=true;player.preload='metadata';player.src=mockAudioUrls.get(key);player.setAttribute('aria-label','聽力播放器');player.onerror=()=>{status.textContent='音檔無法播放，請更換支援的格式'};mockPlayers.set(key,player)}
  if(mockPlayer&&mockPlayer!==player)mockPlayer.pause();mockPlayer=player;slot.querySelector('[data-audio-player]').replaceChildren(player);if(keepPlaying)player.play().catch(()=>{});
 };
 attach();if(!mockAudioUrls.has(key))mockStoredAudio(key).then(value=>{if(value&&!mockAudioUrls.has(key)){mockAudioUrls.set(key,URL.createObjectURL(value.blob));mockAudioNames.set(key,value.name);attach()}}).catch(()=>{slot.querySelector('[data-audio-status]').textContent='無法讀取本機音檔；可重新選取音檔暫時播放'});
 slot.querySelector('input').onchange=async event=>{
  const file=event.target.files?.[0];if(!file)return;if(file.size>200*1024*1024){api.toast('請選擇小於 200 MB 的音檔');return}
  if(!file.type.startsWith('audio/')&&!/\.(mp3|m4a|wav|ogg)$/i.test(file.name)){api.toast('請選擇音訊檔案');return}
  if(mockAudioUrls.has(key))URL.revokeObjectURL(mockAudioUrls.get(key));mockPlayers.get(key)?.pause();mockPlayers.delete(key);mockAudioUrls.set(key,URL.createObjectURL(file));mockAudioNames.set(key,file.name);attach();
  try{await mockSaveAudio(key,file);api.toast('已保存這個 Part 的音檔')}catch{api.toast('這次可以播放；裝置空間不足，未保存音檔')}
 };
}
function mockSource(q){const p=packet(q);if(q.selfAuthored)return '<p class="muted">自編模擬練習，非官方題目或歷屆試題。</p>';return `<details class="exam-original"><summary>查看題本原頁</summary><p class="muted">${e(p.sourceTitle)} · 模擬測驗。答案依原題本；保留原文，尚未提供中文解析。</p><div class="mock-source-pages">${q.sourcePages.map(i=>`<button class="paper-image-button" data-zoom aria-label="放大題本第 ${i+1} 頁"><img src="mock-tests/valette-p${i+1}.webp" alt="題本第 ${i+1} 頁" loading="lazy"></button>`).join('')}</div></details>`}
function renderMockPapers(){
 if(window.wordstudyFullMockUI?.has(examFamily)&&!legacyMocks){window.wordstudyFullMockUI.render(examFamily,chips('exam'));return}
 const papers=catalog.exams.filter(p=>p.family===examFamily&&p.mock&&!window.wordstudyTextbooks?.some(b=>b.id===p.id)).sort((a,b)=>Number(!!a.selfAuthored)-Number(!!b.selfAuthored)),p=mockPack();
 if(!p){draw(`${title('考古題與模擬測驗')}${chips('exam')}<div class="catalog-section-head"><h2>${e(familyName(examFamily))} · 模擬測驗</h2><span class="catalog-badge">${papers.length} 份試卷</span></div><p class="muted mock-paper-note">每份試卷獨立作答與記錄，點進去選擇聽力或閱讀 Part。以下為題本模擬測驗，非正式歷屆卷。</p><div class="catalog-list">${papers.map((p,i)=>`<button class="catalog-row" data-cat="mock-paper" data-id="${p.id}"><div><small>試卷 ${i+1} · ${e(p.author)}</small><strong>${e(p.label)}</strong><small>${p.questions.length} 題 · 聽力 ${p.questions.filter(q=>q.part<=4).length} 題／閱讀 ${p.questions.filter(q=>q.part>=5).length} 題</small></div><div class="catalog-row-end"><span>${pct(p.questions)}%</span><span>→</span></div></button>`).join('')}</div>`);return}
 if(mockPart!==null){const qs=filtered(p.questions.filter(q=>q.part===mockPart));draw(`${title(p.label+' · '+mockSection(p,mockPart),true)}<div class="catalog-section-head"><h2>${mockPart<=4?'聽力':'閱讀'} · ${e(mockSection(p,mockPart))}</h2><span class="catalog-badge">模擬測驗</span></div>${scope()}<p class="muted">${qs.length} 題 · 依題本原有順序作答</p>${mockPart<=4?mockAudioSlot(p,mockPart):''}<button class="primary" data-cat="mock-start" ${qs.length?'':'disabled'}>開始作答（${qs.length} 題）</button><p class="muted mock-paper-note">${mockPart<=4?'PDF 未包含音檔。加入對應音檔後即可開始聽力測驗。':'依題本答案批改；作答後可查看錯題並重測。'}</p>`);return}
 draw(`${title(p.label,true)}<p class="muted mock-paper-note">${e(p.note)}<br>${e(p.sourceTitle)} · ${e(p.author)}</p>${scope()}${(p.sections?[['閱讀',p.sections.map(s=>s.id)]]:[['聽力',[1,2,3,4]],['閱讀',[5,6,7]]]).map(([name,parts])=>`<section class="mock-paper-parts"><div class="catalog-section-head"><h2>${name}</h2></div><div class="catalog-list">${parts.map(part=>{const qs=filtered(p.questions.filter(q=>q.part===part));return `<button class="catalog-row" data-cat="mock-part" data-id="${part}"><div>${p.sections?'':`<small>PART ${part}</small>`}<strong>${p.sections?e(mockSection(p,part)):mockPartNames[part]}</strong><small>${qs.length} 題${part<=4?` · <span data-mock-audio-state="${e(p.id+'/'+part)}">${mockAudioUrls.has(p.id+'/'+part)?'已加入音檔':'需加入音檔'}</span>`:''}</small></div><div class="catalog-row-end"><span>${pct(qs)}%</span><span>→</span></div></button>`}).join('')}</div></section>`).join('')}<button class="primary" data-cat="mock-reading">練習全部閱讀（${filtered(p.questions.filter(q=>q.part>=5)).length} 題）</button>`)
}

function renderExams(){
 if(round)return renderRound();if(window.wordstudyFullMockUI?.has(examFamily)||catalog.exams.some(p=>p.family===examFamily&&p.mock))return renderMockPapers();const f=families.find(x=>x.id===examFamily),qs=questions();if(f.pastCatalog)return renderPastSources(f);
 if(!category){
  draw(`${title('考古題')}${chips('exam')}<div class="catalog-section-head"><h2>${e(f.name)}英文</h2><span class="catalog-badge">${e(f.kind)}</span></div>${scope()}<div class="catalog-list">${categories.filter(([id])=>qs.some(q=>q.category===id)).map(([id,name],i)=>{const list=filtered(qs.filter(q=>q.category===id));return `<button class="catalog-row" data-cat="category" data-id="${id}"><div><small>0${i+1}</small><strong>${name}</strong><small>${list.length} 題</small></div><div class="catalog-row-end"><span>${pct(list)}%</span><span>→</span></div></button>`}).join('')}</div>${resources()}`);return;
 }
 const list=filtered(qs.filter(q=>q.category===category)),done=latest();
 draw(`${title(f.name+' · '+categoryName(category),true)}${chips('exam')}${scope()}<div class="exam-quick-actions"><button class="primary" data-cat="random">隨機練習 · 最多 20 題</button><button data-cat="wrong">錯題重測（${list.filter(q=>done.get(q.id)&&!done.get(q.id).correct).length}）</button></div><div class="catalog-list">${packs().map(x=>{const part=filtered(x.questions.filter(q=>q.category===category));return part.length?`<button class="catalog-row" data-cat="year" data-id="${x.id}"><div><strong>${e(x.label||x.year+' 年考古題')}</strong><small>${part.length} 題 · 已答 ${part.filter(q=>done.has(q.id)).length} 題</small></div><div class="catalog-row-end"><span>${pct(part)}%</span><span>→</span></div></button>`:''}).join('')||'<p class="muted">目前沒有星號題目，作答時按星號即可收藏。</p>'}</div>${resources()}`);
}
function begin(qs,label){if(!qs.length){api.toast('目前沒有符合的題目');return}round={qs,label,i:0,answers:{},drafts:{},done:false};renderExams();window.scrollTo(0,0)}
function figures(q){return(q.figures||[]).map((f,i)=>`<button class="paper-image-button exam-figure" data-zoom aria-label="放大題目插圖 ${i+1}"><img src="${e(f)}" alt="本題文章圖表或圖片選項 ${i+1}" loading="lazy"></button>`).join('')}
function source(q){
 const x=packet(q);if(q.mock)return mockSource(q);if(x.practice)return '<p class="muted">本題為自編練習，非歷屆真題。</p>';
 const prefix=x.pagePrefix||q.year;
 return `<details class="exam-original" ${q.imageFirst||q.options.some(o=>!o.text)?'open':''}><summary>查看原卷頁面（含圖表）</summary><label class="exam-page-picker">原卷頁碼<select aria-label="原卷頁碼" data-exam-page="${e(prefix)}">${Array.from({length:x.pageCount},(_,i)=>`<option value="${i}" ${i===q.page?'selected':''}>第 ${i+1} 頁</option>`).join('')}</select></label><button class="paper-image-button" data-zoom aria-label="放大原卷"><img src="exam-pages/${e(prefix)}-${q.page}.webp" alt="${e(questionLabel(q))}原卷" loading="lazy"></button><small class="muted">點原卷可放大；文章跨頁時可切換頁碼。</small><a href="${e(x.questionUrl)}" target="_blank" rel="noopener">開啟完整試卷 ↗</a><a href="${e(x.answerUrl)}" target="_blank" rel="noopener">官方答案 ↗</a></details>`;
}
function renderRound(){
 const r=round;if(r.done)return renderResults();const q=r.qs[r.i],a=r.answers[q.id],picked=a?.choice||r.drafts[q.id];
 draw(`<div class="catalog-heading"><button class="catalog-back" data-cat="leave" aria-label="返回考古題">←</button><h1>${e(r.label)}</h1><button data-cat="star" class="exam-star ${isStar(q)?'on':''}" aria-label="${isStar(q)?'取消':'加入'}星號">${isStar(q)?'★':'☆'}</button></div><div class="exam-progress"><span>${r.i+1} / ${r.qs.length}</span><span>${e(questionLabel(q))} · 第 ${q.number} 題</span></div>${bar((r.i+1)/r.qs.length*100)}${q.mock&&q.part<=4?mockAudioSlot(packet(q),q.part):''}${q.passage?`<details class="exam-passage" open><summary>閱讀題組文章</summary><div>${words(q.passage)}</div></details>`:''}${q.imageFirst?source(q):''}${figures(q)}<section class="exam-question"><h2>${words(q.stem)}</h2><div class="exam-options">${q.options.map(o=>`<div class="exam-choice ${a?(q.fullCredit||o.key===q.answer?'answer-correct':o.key===a.choice?'answer-wrong':''):(o.key===picked?'full-selected':'')}" data-option="${e(o.key)}"><button data-answer="${e(o.key)}" ${a?'disabled':''} aria-pressed="${o.key===picked}" aria-label="選擇 ${e(o.key)}">${e(o.key)}</button><span>${words(o.text||'圖片選項，請對照插圖')}</span></div>`).join('')}</div>${a?`<div class="exam-feedback" role="status"><div class="answer-line"><strong>${answerLabel(q)}：${q.answer}</strong>${window.wordstudyAnswers.button(q.id)}</div><p>你的答案：${e(a.choice)}</p></div>`:`<div class="exam-confirm-row"><button class="primary" data-cat="confirm-answer" ${picked?'':'disabled'}>確認答案</button></div>`}</section>${q.imageFirst?'':source(q)}<div class="exam-navigation"><button data-cat="previous" ${r.i===0?'disabled':''}>上一步</button><button data-cat="next" class="primary">${r.i===r.qs.length-1?'完成作答':'下一題'}</button></div>`);
}
function chooseAnswer(choice){const q=round?.qs[round.i];if(!q||round.answers[q.id]||!q.options.some(o=>o.key===choice))return;round.drafts[q.id]=choice;document.querySelectorAll('[data-option]').forEach(row=>{const selected=row.dataset.option===choice;row.classList.toggle('full-selected',selected);row.querySelector('[data-answer]')?.setAttribute('aria-pressed',String(selected))});const confirm=document.querySelector('[data-cat="confirm-answer"]');if(confirm)confirm.disabled=false}
function answer(choice){const q=round.qs[round.i];if(round.answers[q.id]||!q.options.some(o=>o.key===choice))return;const correct=q.fullCredit||choice===q.answer;round.answers[q.id]={choice,correct};api.put('exam-attempt:'+crypto.randomUUID(),{kind:'exam-attempt',question:q.id,family:q.family||'gsat',choice,correct,at:Date.now()});const y=window.scrollY;renderRound();window.scrollTo(0,y)}
function renderResults(){
 const r=round,wrong=r.qs.filter(q=>!r.answers[q.id]?.correct),right=r.qs.length-wrong.length;
 const row=q=>{const a=r.answers[q.id];return `<article class="exam-result-row"><div class="section-head"><strong>${e(questionLabel(q))} · 第 ${q.number} 題</strong><button data-cat="result-star" data-id="${q.id}" class="exam-star ${isStar(q)?'on':''}" aria-label="切換第 ${q.number} 題星號">${isStar(q)?'★':'☆'}</button></div><p>${words(q.stem)}</p><small>你的答案：${e(a?.choice||'未作答')} · ${answerLabel(q)}：${q.answer} ${e(q.options.find(o=>o.key===q.answer)?.text||'')}</small>${q.explanation?`<p class="muted">${e(q.explanation)}</p>`:''}<details><summary>選項、文章與${q.practice?'說明':'原卷'}</summary>${q.passage?`<div class="result-passage">${words(q.passage)}</div>`:''}${q.options.map(o=>`<p>${e(o.key)}. ${e(o.text||'請查看原卷圖片選項')}</p>`).join('')}${figures(q)}${source(q)}</details></article>`};
 draw(`${title('作答結果',true)}<section class="exam-score"><strong>${Math.round(right/r.qs.length*100)}<small>${r.qs.some(q=>q.mock)?'%':'分'}</small></strong><p>${right} 題答對 / ${r.qs.length} 題</p>${r.qs.some(q=>q.mock)?'<p class="muted">正確率，非官方量尺分數</p>':''}<div class="exam-quick-actions"><button class="primary" data-cat="retry" ${wrong.length?'':'disabled'}>錯題重測（${wrong.length}）</button><button data-cat="redo">全部重做</button></div></section><h2 class="catalog-section-head">錯題與未作答（${wrong.length}）</h2>${wrong.map(row).join('')||'<p class="muted">這次全部答對了。</p>'}<h2 class="catalog-section-head">所有題目（${r.qs.length}）</h2>${r.qs.map(row).join('')}`);
}
function toggleStar(q){api.put('exam-star:'+q.id,{kind:'exam-star',question:q.id,value:!isStar(q)});document.querySelectorAll('.exam-star').forEach(b=>{if(b.dataset.id&&b.dataset.id!==q.id)return;const on=isStar(q);b.textContent=on?'★':'☆';b.classList.toggle('on',on);b.setAttribute('aria-label',(on?'取消':'加入')+'星號')})}
function click(action,id){
 if(action==='full-mocks'){legacyMocks=false;window.wordstudyFullMockUI.reset();renderExams();return}
 if(action==='mock-paper'){mockPaper=id;mockPart=null;renderExams();window.scrollTo(0,0);return}
 if(action==='mock-part'){mockPart=Number(id);renderExams();window.scrollTo(0,0);return}
 if(action==='mock-start'){const p=mockPack();if(mockPart<=4&&!mockAudioUrls.has(p.id+'/'+mockPart)){api.toast('請先加入這個 Part 的音檔');return}begin(filtered(p.questions.filter(q=>q.part===mockPart)),p.label+' · '+mockSection(p,mockPart));return}
 if(action==='mock-reading'){const p=mockPack();begin(filtered(p.questions.filter(q=>q.part>=5)),p.label+' · 閱讀測驗');return}

 if(action==='course-band'){courseBand=Number(id);courseLetter=null;renderCourses();window.scrollTo(0,0);return}
 if(action==='course-letter'){courseLetter=id;renderCourses();return}
 if(action==='course-family'){courseFamily=id;course=null;courseBand=null;courseLetter=null;renderCourses();return}
 if(action==='past-part'){pastPart=Number(id);renderExams();window.scrollTo(0,0);return}
 if(action==='exam-family'){legacyMocks=false;window.wordstudyFullMockUI?.reset();mockPaper=null;mockPart=null;examFamily=id;round=null;category=null;pastPart=null;renderExams();return}
 if(action==='back'){if(api.page()==='exams'&&!round&&mockPaper){if(mockPart!==null)mockPart=null;else mockPaper=null;renderExams();window.scrollTo(0,0);return}if(api.page()==='exams'&&pastPart!==null){pastPart=null;renderExams();window.scrollTo(0,0);return}if(round){round=null;renderExams()}else if(api.page()==='courses'){if(course&&planner.get(course).hasBands&&courseBand!==null){courseBand=null;courseLetter=null}else{course=null;courseBand=null;courseLetter=null}renderCourses()}else{category=null;renderExams()}window.scrollTo(0,0);return}
 if(action==='all'||action==='stars'){starsOnly=action==='stars';renderExams();return}
 if(action==='category'){category=id;renderExams();window.scrollTo(0,0);return}
 if(action==='year'){const x=packs().find(x=>x.id===id);begin(filtered(x.questions.filter(q=>q.category===category)),familyName(examFamily)+' · '+(x.label||x.year+' 年')+' · '+categoryName(category));return}
 if(action==='random'){begin(api.shuffle(filtered(questions().filter(q=>q.category===category))).slice(0,20),familyName(examFamily)+' · 隨機練習');return}
 if(action==='wrong'){const done=latest();begin(filtered(questions().filter(q=>q.category===category&&done.get(q.id)&&!done.get(q.id).correct)),familyName(examFamily)+' · 錯題重測');return}
 if(action==='confirm-answer'){answer(round.drafts[round.qs[round.i].id]);return}
 if(action==='star'){toggleStar(round.qs[round.i]);return}
 if(action==='result-star'){toggleStar(round.qs.find(q=>q.id===id));return}
 if(action==='leave'){round=null;renderExams();api.toast('已保留作答紀錄');return}
 if(action==='previous'){round.i=Math.max(0,round.i-1);round.confirmSubmit=false;renderRound();window.scrollTo(0,0);return}
 if(action==='next'){if(round.i<round.qs.length-1)round.i++;else{const missing=round.qs.filter(q=>!round.answers[q.id]).length;if(missing){round.confirmSubmit=true;renderRound();return}round.done=true}renderRound();window.scrollTo(0,0);return}
 if(action==='retry'){begin(round.qs.filter(q=>!round.answers[q.id]?.correct),'錯題重測');return}
 if(action==='redo')begin([...round.qs],round.label);
}
function zoom(src){
 if(viewer)viewer.close();viewer=document.createElement('dialog');viewer.className='catalog-image-viewer';viewer.setAttribute('aria-label','原卷放大檢視');viewer.innerHTML='<div class="paper-zoom-toolbar"><button data-z="close">關閉</button><button data-z="out" aria-label="縮小原卷">−</button><span></span><button data-z="in" aria-label="放大原卷">＋</button></div><div class="paper-zoom-scroll"><img alt="可放大捲動的原卷"></div>';document.body.appendChild(viewer);let scale=200;const img=viewer.querySelector('img');img.src=src;
 const paint=()=>{img.style.width=Math.round(viewer.clientWidth*scale/100)+'px';viewer.querySelector('.paper-zoom-toolbar span').textContent=scale+'%'};
 viewer.querySelector('[data-z=close]').onclick=()=>viewer.close();viewer.querySelector('[data-z=in]').onclick=()=>{scale=Math.min(400,scale+50);paint()};viewer.querySelector('[data-z=out]').onclick=()=>{scale=Math.max(100,scale-50);paint()};const currentViewer=viewer;viewer.onclose=()=>{currentViewer.remove();if(viewer===currentViewer)viewer=null};viewer.showModal();paint();
}
window.wordstudyPauseMockAudio=()=>{mockPlayer?.pause();window.wordstudyFullMockUI?.pause()};
window.wordstudyMockCleanup=()=>{window.wordstudyFullMockUI?.reset();mockPlayer?.pause();for(const url of mockAudioUrls.values())URL.revokeObjectURL(url);mockAudioUrls.clear();mockPlayers.clear();mockDbPromise?.then(db=>db.close()).catch(()=>{})};
window.wordstudyCatalogBack=()=>{if(window.wordstudyLookup?.back())return true;if(viewer){viewer.close();return true}if(!api)return false;if(api.page()==='exams'&&!legacyMocks&&window.wordstudyFullMockUI?.back())return true;const p=api.page();if(p==='courses'&&course||p==='exams'&&(round||category||pastPart!==null||mockPaper)){click('back');return true}return false};
window.wordstudyCatalogUI={init(a){api=a;window.wordstudyFullMockUI?.init(a,{switchFamily:(id)=>click('exam-family',id),other:()=>{legacyMocks=true;renderExams()}})},render(page){page==='courses'?renderCourses():renderExams()},renderStats(){
 const attempts=values().filter(x=>x.kind==='exam-attempt'),done=latest(),wrong=allQuestions().filter(q=>done.get(q.id)&&!done.get(q.id).correct),panel=document.createElement('section');panel.className='practice-panel';
 panel.innerHTML='<h2>考古題與練習紀錄</h2><p class="muted">累積作答 '+attempts.length+' 次 · 已練習 '+done.size+' 題 · 待加強 '+wrong.length+' 題</p><div class="exam-quick-actions"><button class="primary" id="exam-history-retry" '+(wrong.length?'':'disabled')+'>重測所有錯題（'+wrong.length+'）</button><button id="exam-history-open">前往考古題</button></div>';document.querySelector('#wordnest main').appendChild(panel);
 panel.querySelector('#exam-history-open').onclick=()=>{round=null;category=null;starsOnly=false;api.navigate('exams')};panel.querySelector('#exam-history-retry').onclick=()=>{round=null;api.navigate('exams');begin(wrong,'所有考試 · 錯題重測')};window.wordstudyFullMockUI?.history(document.querySelector('#wordnest main'));
}};
})();
