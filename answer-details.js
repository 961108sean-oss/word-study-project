(()=>{'use strict';
 const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
 const titles={'toeic-valette-full-2019':'多益完整模擬測驗','toeic-valette-initial-2019':'多益基礎診斷測驗（100題）'};
 const title=p=>titles[p.id]||p.label;
 for(const p of [...(window.wordstudyTextbooks||[]),...(window.wordstudyMockPacks||[])])p.label=title(p);
 const notes={
 'tcte-115-1':'後半句說要把衣服曬在陽光下，讓水分消失，可知衣服仍是濕的，選 wet。dry 是乾的，與還需要去除水分相反；bare 是裸露的，thin 是薄的，都不是這裡要描述的狀態。',
 'tcte-115-2':'加入學校泳隊用 join the school’s swimming team。句子敘述過去開始游泳的經歷，因此用過去式 joined。blocked 是阻擋、pulled 是拉、rented 是租用，皆不符合加入團隊的意思。',
 'tcte-115-3':'giving every student the same opportunity 表示給每位學生相同機會，因此老師是平等地對待學生。equally 是「平等地」，修飾動詞 treats；carelessly、instantly、silently 分別是粗心地、立刻、安靜地。',
 'tcte-115-4':'附近有平靜美麗的海灘，步行就能到，描述的是適合放鬆的旅館。a suitable place to relax 是「適合放鬆的地方」；其餘選項的困難、可怕、崎嶇都不符合正面描述。',
 'tcte-115-5':'咖啡打八折的目的是吸引更多顧客，搭配為 attract customers。blame 是責怪，excuse 是原諒，prevent 是阻止；都不符合優惠活動的目的。',
 'tcte-115-6':'後面補充「大多數時候提供正確的天氣資訊」，因此預報是準確的，選 accurate。doubtful 是不確定的，false 是錯誤的，inferior 是較差的。',
 'tcte-115-7':'判斷是否發高燒要量體溫，固定搭配是 body temperature。existence、image、structure 分別是存在、形象、結構，與量測發燒無關。',
 'tcte-115-8':'頒獎人公布舒淇為得獎者，用 announce someone as the winner。announced 是公布的過去式；circulated 是流傳，inspected 是檢查，preserved 是保存。',
 'tcte-115-9':'句子說二手車是比較負擔得起的 option；option 在這裡指可選的方案，與 choice 同義。material 是材料，quantity 是數量，sample 是樣本。',
 'tcte-115-10':'這裡描述 Tim 被歌聲深深感動，deeply moved 是自然的搭配。angrily、bravely、openly 分別是生氣地、勇敢地、公開地，都不是此處感動的程度。',
 'gsat-115-1':'安排訪問得等上好幾週，表示市長行程排得很滿。a tight schedule 是「緊湊的行程」；hasty 指倉促的，diligent 通常描述人勤奮，routine 指例行的，不能表達忙到難以安排訪問。',
 'gsat-115-2':'but 對比 Jane 起初的身分與現在擁有專業工作室的情況。amateur 是業餘的，與後文 professional 形成對比；不是官方的、即時的或初級的設計師。',
 'gsat-115-3':'後面說吸引許多合格的求職者，前面應是教職「空缺」，選 vacancy。career 是職涯，expectation 是期待，inspiration 是靈感，皆不是待應徵的職缺。',
 'gsat-115-4':'新產品帶來的利潤遠高於「最初預期」，選 initially。這個副詞說明 expected 的時間；genuinely、alternatively、fundamentally 分別表示真誠地、或者、根本上。',
 'gsat-115-5':'談健康時，水果與蔬菜的 consumption 指攝取、食用。dimension 是面向或尺寸，integration 是整合，provision 是供應，都不是這裡飲食攝取的意思。',
 'gsat-115-6':'Timmy 害羞，又害怕公開露面，所以一想到面對大批聽眾演講就感到畏懼。dread 可直接接 the thought of，表示害怕想到某事；stress、wander、escape 不符合這個搭配與語意。',
 'gsat-115-7':'後面說他全心投入音樂，表示音樂是他一生的熱愛，選 passion。resource 是資源，impact 是影響，emphasis 是強調，都不表示使人全心投入的熱情。',
 'gsat-115-8':'酒駕者對路人叫罵，還拿玻璃瓶攻擊他們，因此用 assaulted。shatter 通常指打碎物品，overturn 是翻倒或推翻，condemn 是譴責，均不符合拿瓶子攻擊人的動作。',
 'gsat-115-9':'elbow 在此作動詞，elbow one’s way through a crowd 指用手肘擠出一條路。題幹描述為了及時搭車而穿過擁擠人群，這個搭配最能表達擠出通道的動作；struggle 只泛指努力或掙扎。',
 'gsat-115-10':'校園致命槍擊引起的是嚴重、重大的憂慮，選 grave concerns。swift 是迅速的，brutal 是殘酷的，harsh 是嚴厲的，皆不是這個名詞的合適搭配。',
 'cap-115-2':'狗一天被餵很多次，所以太胖。feed dogs 是餵狗，主詞 Rita 是第三人稱單數，因此用 feeds。kisses 是親吻，walks 是遛，washes 是清洗，無法解釋過胖的原因。',
 'cap-115-3':'Sophia 能回答各種關於蝴蝶與蜜蜂的問題，表示她擁有豐富的昆蟲知識。knowledge of insects 是「關於昆蟲的知識」；chances、news、power 分別是機會、消息、力量。',
 'cap-115-4':'他不斷因惡夢醒來，表示睡得很糟，選 terribly。slept deeply 是睡得很沉，反而與一直醒來相反；early、quickly 也無法描述睡眠品質很差。',
 'cap-115-5':'keep an animal as a pet 是「養某種動物當寵物」。Tara 是第三人稱單數，用 keeps；drops、gives、makes 都不符合飼養寵物的搭配。',
 'cap-115-7':'爬山四小時後需要休息，描述腿部痠痛，選 sore。dirty 是髒的，sick 是生病的，strong 是強壯的，均不是長時間爬山造成的腿部不適。',
 'cap-115-13':'他的成績已比班上一半的同學好，表示不再墊底。at the bottom of the class 指班上成績最差的位置；side、front、center 不是這裡的排名用法。',
 'cap-115-14':'天空沒有雲，推測下雨機會很小。the chances are small 是「機率很小」；good chances 表示機會大，與語境相反。',
 'cap-115-15':'花朵在風中低下頭，像害羞的小孩鞠躬，因此選 bow。fall 是掉落，rise 是升起，smell 是聞或散發氣味；沒有表達彎身低頭的姿態。',
 'toeic-valette-full-2019-q101':'book 在此是預訂，空格接在所有格 your 後，要填表示住宿的名詞 accommodation，選 C。accommodate 是動詞；accommodated 是過去式或過去分詞；accommodating 可作分詞或形容詞。原選項的 Accomodation 少了一個 m，標準拼法是 accommodation。',
 'toeic-valette-initial-2019-q49':'句意是報紙銷量因網路而預計下降，because of 後可接名詞 the internet。whereas 後要接子句；in spite of 表示儘管，與因果方向不同；as a result 若要接原因名詞，需使用 as a result of。'
 };
 const chunks=new Map();let dialog,sequence=0;
 async function lookup(raw){let word=raw.toLowerCase().replace(/[’]/g,"'").trim();const aliases={accomodation:'accommodation',accomodate:'accommodate',accomodated:'accommodated',accomodating:'accommodating'};word=aliases[word]||word;for(let n=0;n<3;n++){const letter=word[0];if(!/^[a-z]$/.test(letter))return null;if(!chunks.has(letter))chunks.set(letter,fetch('lexicon/'+letter+'.json?v=1541').then(r=>{if(!r.ok)throw Error();return r.json()}).catch(()=>{chunks.delete(letter);return{}}));const entry=(await chunks.get(letter))[word];if(typeof entry==='string'){word=entry;continue}return entry||null}return null}
 const button=id=>`<button class="answer-detail-button" data-explain="${esc(id)}">詳解</button>`;
 async function open(q){
  if(dialog?.open)dialog.close();const token=++sequence,box=document.createElement('dialog'),focus=document.activeElement;dialog=box;box.className='answer-details';box.setAttribute('aria-label','答案詳解');
  const correct=(q.options||[]).filter(o=>Array.isArray(q.answer)?q.answer.includes(o.key):o.key===q.answer),key=q.type==='fill'?(q.accepted||[]).join('／'):Array.isArray(q.answer)?q.answer.join(q.type==='order'?' ':'、'):q.answer;
  box.innerHTML=`<header><h2>詳解</h2><button aria-label="關閉詳解">×</button></header><div class="answer-details-body"><p class="explanation-key">${q.fullCredit?'本題送分':`答案：${esc(key)}${correct.length?' · '+correct.map(o=>esc(o.text||'')).join('／'):''}`}</p><div data-explanation-body></div></div>`;
  document.body.append(box);box.querySelector('header button').onclick=()=>box.close();box.onclick=e=>{if(e.target===box)box.close()};box.onclose=()=>{box.remove();if(dialog===box)dialog=null;if(focus?.isConnected)focus.focus({preventScroll:true})};box.showModal();
  const body=box.querySelector('[data-explanation-body]'),note=notes[q.id]||q.explanation;
  const completed=correct.length===1&&/_{2,}|…{2,}|\.{3,}/.test(q.stem||'')?(q.stem||'').replace(/_{2,}|…{2,}|\.{3,}/,correct[0].text):'';
  body.innerHTML=(note?`<section><h3>解題重點</h3><p>${esc(note)}</p></section>`:'')+`<section><h3>${completed?'句子對照':'題目'}</h3><p lang="en">${esc(completed||q.stem)}</p></section>`+(q.passage?`<details class="explanation-passage" open><summary>文章對照</summary><p lang="en">${esc(q.passage)}</p></details>`:'')+((q.figures||[]).map(f=>`<img class="explanation-figure" src="${esc(f)}" alt="題目圖表">`).join(''))+((q.options||[]).length?`<section class="explanation-options"><h3>選項字義</h3>${q.options.map((o,i)=>`<div><p><b>${esc(o.key||String.fromCharCode(65+i))}</b> ${esc(o.text??o)}</p><p class="muted" data-option-meaning="${i}"></p></div>`).join('')}</section>`:'')+((q.audioScript||q.transcript)?`<details><summary>聽力逐字稿</summary><p class="full-preserve">${esc(q.audioScript||q.transcript)}</p></details>`:'');
  await Promise.all((q.options||[]).map(async(o,i)=>{const value=o.text??o;if(typeof value!=='string')return;const entry=await lookup(value);if(token!==sequence||!box.open)return;const el=body.querySelector('[data-option-meaning="'+i+'"]');if(entry?.senses?.length)el.textContent=entry.senses.join('；');else el.remove()}));
 }
 function bind(scope,find){scope.querySelectorAll('[data-explain]').forEach(b=>b.onclick=()=>{const q=find(b.dataset.explain);if(q)open(q)})}
 window.wordstudyAnswers={button,bind,open,paperTitle:title,back(){if(dialog?.open){dialog.close();return true}return false}};
})();
