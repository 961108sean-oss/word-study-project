(()=>{
 if(window.__wordstudyMotion)return;
 window.__wordstudyMotion=true;
 const $=s=>document.querySelector(s);
 const reduced=()=>matchMedia('(prefers-reduced-motion: reduce)').matches;
 const style=document.createElement('style');
 style.textContent=`
 .deck-header,.deck-progress,.deck-counts,.deck-stack,.deck-hint,.deck-summary,.deck-sheet{display:none}
 body.card-page{overflow:hidden;overscroll-behavior:none}
 body.card-page #wordnest aside,body.card-page .workspace>header,body.card-page .study-heading,body.card-page .study-title,body.card-page .mode-tabs,body.card-page .study-options,body.card-page .word-section,body.card-page footer{display:none!important}
 body.card-page .workspace{margin:0;padding:0}
 body.card-page main{margin:0;padding:0;max-width:none}
 body.card-page #stage{position:fixed;inset:0;z-index:100;margin:0;padding:0;max-width:none;min-height:0;height:100dvh;background:var(--bg);overflow:hidden}
 body.card-page .flash-wrap{display:flex;flex-direction:column;position:relative;height:100%;max-width:680px;margin:auto;padding:0 18px;perspective:1300px;isolation:isolate}
 body.card-page .flash-top,body.card-page .flash-controls{display:none}
 body.card-page .deck-header{display:grid;grid-template-columns:48px 1fr auto;align-items:center;gap:8px;min-height:64px;flex-shrink:0}
 .deck-header>button,.deck-header-tools>button{padding:0;width:40px;height:40px;border:0;background:transparent;border-radius:50%;font-size:22px;line-height:1;color:var(--text)}
 .deck-header-title{text-align:center;min-width:0}.deck-header-title strong{display:block;font-size:14px;font-weight:600;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.deck-header-title span{display:block;font-size:11px;color:var(--muted);margin-top:2px}
 .deck-header-tools{display:flex;align-items:center;gap:0}.deck-header-tools>button{width:34px;height:36px;font-size:20px}.deck-header-tools .star.on{color:#d8b55c}
 body.card-page .deck-progress{display:block;height:3px;background:var(--line);border-radius:10px;overflow:hidden;flex-shrink:0;margin:0 2px}
 .deck-progress i{display:block;background:var(--accent);height:100%;transition:width .2s ease;border-radius:10px}
 body.card-page .deck-counts{display:flex;justify-content:space-between;align-items:center;height:52px;font-size:12px;flex-shrink:0;padding:0 2px;color:var(--muted)}
 .deck-counts .again{color:#bd7773}.deck-counts .known{color:#5d9b80}.deck-counts b{font-size:14px;margin:0 4px;font-variant-numeric:tabular-nums}
 body.card-page .flashcard{display:flex;position:relative;flex:1;min-height:160px;height:auto;width:100%;border:1px solid var(--line);border-radius:23px;margin:4px 0 0;padding:38px 26px;touch-action:none;user-select:none;-webkit-user-select:none;-webkit-touch-callout:none;transform-origin:50% 65%;backface-visibility:hidden;will-change:transform;transition:none!important;box-shadow:0 8px 28px #2632480b;background:var(--panel);z-index:2;overflow:hidden}
 body.card-page .flashcard:active,body.card-page .flashcard:hover{transform:none;background:var(--panel)}
 body.card-page .flashcard>strong{font-size:clamp(28px,7.5vw,46px);font-weight:500;line-height:1.6;position:relative;z-index:2;max-height:75%;overflow:auto;overscroll-behavior:contain}
 body.card-page .flashcard>span:first-child{position:absolute;top:24px;font-size:11px;color:var(--muted);z-index:2}
 body.card-page .flashcard>small{bottom:22px;font-size:11px;z-index:2;position:absolute;color:var(--muted)}
 body.card-page .flashcard>em{z-index:2}
 body.card-page .deck-stack{display:block;position:absolute;pointer-events:none;background:var(--panel);border:1px solid var(--line);border-radius:23px;z-index:1;transform:translateY(10px) scale(.96);opacity:.65;will-change:transform;box-shadow:0 4px 16px #26324806}
 .deck-tint{position:absolute;inset:0;pointer-events:none;opacity:0;background:#3c9a72;z-index:0}
 .deck-badge{position:absolute;inset:0;display:flex;align-items:center;justify-content:center;pointer-events:none;opacity:0;font-size:25px;font-weight:500;z-index:4}
 .deck-badge.known{color:#68ae94}.deck-badge.again{color:#d39678}
 .deck-stack>strong{display:flex;align-items:center;justify-content:center;height:100%;padding:38px 26px;text-align:center;font-size:clamp(28px,7.5vw,46px);font-weight:500;line-height:1.6;overflow-wrap:anywhere}
 body.card-page .recall-buttons{display:grid;grid-template-columns:1fr;align-items:center;gap:20px;padding:28px 18px 8px;flex-shrink:0;margin:0}
 body.card-page .recall-buttons>button{border:0;background:transparent;color:var(--muted);padding:0;font-size:11px;display:flex;flex-direction:column;align-items:center;gap:7px;line-height:1.5;white-space:normal}
 body.card-page .recall-buttons>button>span{display:flex;justify-content:center;align-items:center;width:58px;height:58px;border:1px solid var(--line);border-radius:50%;font-size:25px;line-height:1;background:var(--panel);box-shadow:0 3px 10px #26324805}
 body.card-page .recall-buttons>[data-action=again],body.card-page .recall-buttons>[data-action=know]{display:none!important}
 body.card-page .recall-buttons>.deck-prev>span{width:48px;height:48px;color:var(--accent);font-size:21px;background:var(--accent-soft);border-color:transparent}
 body.card-page .recall-buttons>[data-action=again]>span{color:#bf7773;border-color:#d8a4a344;background:#c884760b}
 body.card-page .recall-buttons>[data-action=know]>span{color:#3d9671;border-color:#87bda355;background:#78bc980c}
 body.card-page .recall-buttons>.deck-flip>span{width:48px;height:48px;color:var(--accent);font-size:21px;background:var(--accent-soft);border-color:transparent}
 body.card-page .deck-hint{display:block;text-align:center;font-size:10px;color:var(--muted);padding:0 0 max(18px,env(safe-area-inset-bottom));flex-shrink:0;letter-spacing:.3px}
 body.card-page .deck-summary{display:flex;flex:1;flex-direction:column;align-items:center;justify-content:center;gap:22px;text-align:center;padding:25px}
 .deck-summary h2{font-size:27px}.deck-summary p{font-size:13px;color:var(--muted)}.deck-summary .summary-counts{display:flex;gap:35px;font-size:13px}.summary-counts b{display:block;font-size:38px;font-weight:500}.summary-counts .known{color:#4d9d79}.summary-counts .again{color:#bd7773}.deck-summary>button{width:100%;max-width:260px;font-size:13px;min-height:46px}
 body.card-page .deck-sheet{position:fixed;inset:0;z-index:110;background:#10142066;display:flex;align-items:flex-end;justify-content:center;padding:14px;backdrop-filter:blur(3px)}
 .deck-sheet-panel{background:var(--panel);width:100%;max-width:540px;max-height:85dvh;overflow:auto;border:1px solid var(--line);border-radius:22px;padding:22px}
 .deck-sheet-heading{display:flex;justify-content:space-between;align-items:center;margin-bottom:10px}.deck-sheet-heading h2{font-size:17px}.deck-sheet-heading button{background:none;border:0;padding:2px 8px;font-size:19px}
 .deck-sheet-panel>button{display:flex;justify-content:space-between;align-items:center;width:100%;background:none;border:0;border-bottom:1px solid var(--line);border-radius:0;text-align:left;padding:15px 2px;font-size:13px}.deck-sheet-panel>button span{color:var(--accent);font-size:12px}.deck-sheet-panel h3{font-size:11px;color:var(--muted);font-weight:400;margin:20px 0 3px}
 @media(max-height:650px){.deck-header{min-height:52px!important}.deck-counts{height:37px!important}body.card-page .recall-buttons{padding-top:17px;gap:15px}body.card-page .recall-buttons>button>span{width:48px;height:48px}.deck-hint{padding-bottom:10px!important}}
 @media(prefers-reduced-motion:reduce){.deck-progress i{transition:none}}
 `;
 document.head.appendChild(style);
 let active=null,lock=null,round=null,sheet=null,raf=0;
 const animations=new WeakMap();
 const stop=el=>{animations.get(el)?.cancel();animations.delete(el)};
 async function play(el,frames,duration=180,easing='cubic-bezier(.2,.7,.25,1)'){
  stop(el);if(!el.animate)return;
  const animation=el.animate(frames,{duration:reduced()?0:duration,easing,fill:'forwards'});animations.set(el,animation);
  try{await animation.finished;}catch{}finally{if(animations.get(el)===animation){animation.cancel();animations.delete(el)}}
 }
 function counts(){let known=0,again=0;round?.rated.forEach(value=>value?known++:again++);return{known,again}}
 function position(card){const text=card.closest('.flash-wrap').querySelector('.flash-top>span')?.textContent||'1 / 1';const [index,total]=text.split('/').map(Number);return{index,total,text}}
 function getRound(p){const key=$('.study-actions [data-edit]')?.dataset.edit||$('.study-title h1')?.textContent||'';const options=String($('#stars-only')?.checked);if(!round||round.key!==key||round.total!==p.total||round.options!==options)round={key,total:p.total,options,rated:new Map(),history:[],targets:null,done:false};return round}
 function refreshCounters(a){const {known,again}=counts();a.counts.innerHTML=`<span class="again">不熟 <b>${again}</b></span><span class="known">熟悉 <b>${known}</b></span>`;a.progress.style.width=(round.rated.size/(round.targets?.size||round.total)*100)+'%';a.counter.textContent=round.done?'本輪完成':`${Math.min(round.rated.size+1,round.targets?.size||a.total)} / ${round.targets?.size||a.total}`}
 function haptic(){if(!window.NativeApp)return;try{prompt('wordstudy-native:'+JSON.stringify({action:'haptic'}),'')}catch{}}
 function paint(a,dx,dy,rotation,horizontal=true){
  a.pose={x:dx,y:dy,r:rotation};
  a.card.style.translate=`${dx}px ${dy}px`;a.card.style.transform=`rotate(${rotation}deg)`;
  const amount=horizontal?Math.min(1,Math.abs(dx)/a.threshold):0;
  a.tint.style.background=dx>=0?'#3c9a72':'#c87168';a.tint.style.opacity='0';
  a.card.style.borderColor=amount?`color-mix(in srgb, ${dx>=0?'#68ae94':'#d39678'} ${Math.round(amount*100)}%, var(--line))`:'';
  const content=a.card.querySelector('strong');if(content)content.style.opacity=String(1-amount*.85);
  a.badges[0].style.opacity=dx>0?String(amount):'0';a.badges[1].style.opacity=dx<0?String(amount):'0';
  a.stack.style.transform=`translateY(${10*(1-amount)}px) scale(${.96+.04*amount})`;a.stack.style.opacity=String(.65+.35*amount);
 }
 function reset(a){a.pose={x:0,y:0,r:0};a.card.style.transform='';a.card.style.translate='';a.card.style.opacity='';a.card.style.borderColor='';a.card.querySelector('strong')?.style.removeProperty('opacity');a.tint.style.opacity='0';a.badges.forEach(b=>b.style.opacity='0');a.stack.style.transform='';a.stack.style.opacity='';}
 function cancelTravel(a){if(a.travel){cancelAnimationFrame(a.travel.frame);const job=a.travel;a.travel=null;job.resolve(false)}}
 function travel(a,target,velocity={x:0,y:0},exiting=false){
  cancelTravel(a);
  if(reduced()){paint(a,target.x,target.y,target.r);return Promise.resolve(true)}
  const p={...(a.pose||{x:0,y:0,r:0})},v={x:velocity.x||0,y:velocity.y||0,r:0};
  return new Promise(resolve=>{
   const job={resolve,frame:0};a.travel=job;let last=performance.now(),elapsed=0;
   const step=now=>{
    if(a.travel!==job)return;
    if(active!==a||!a.card.isConnected){a.travel=null;resolve(false);return}
    const dt=Math.min((now-last)/1000,.032);last=now;elapsed+=dt;
    // Substeps keep the same critically damped response at 60/90/120 Hz.
    const n=Math.max(1,Math.ceil(dt/.008)),h=dt/n,k=exiting?280:380,c=exiting?31:37;
    for(let i=0;i<n;i++)for(const key of ['x','y','r']){v[key]+=(k*(target[key]-p[key])-c*v[key])*h;p[key]+=v[key]*h}
    paint(a,p.x,p.y,p.r,exiting||Math.abs(p.x)>Math.abs(p.y)*.85);
    const settled=Math.abs(target.x-p.x)<.25&&Math.abs(target.y-p.y)<.25&&Math.abs(target.r-p.r)<.04&&Math.abs(v.x)+Math.abs(v.y)<5;
    const outside=exiting&&Math.abs(p.x)>(a.card.offsetWidth+innerWidth)*.5+32;
    if(settled||outside||elapsed>.8){paint(a,target.x,target.y,target.r,exiting);a.travel=null;resolve(true);return}
    job.frame=requestAnimationFrame(step);
   };job.frame=requestAnimationFrame(step);
  });
 }
 async function flip(a){
  if(lock||active!==a||!a.card.isConnected||round.done)return;
  if(a.flipToken){a.flipAgain=!a.flipAgain;return}
  const token=Symbol();a.flipToken=token;stop(a.card);
  try{
   await play(a.card,[{rotate:'y 0deg'},{rotate:'y -90deg'}],135,'cubic-bezier(.4,0,.8,1)');
   if(a.flipToken!==token||active!==a||!a.card.isConnected)return;
   a.originalFlip.call(a.card,new MouseEvent('click'));enhance();
   if(a.flipToken!==token||active!==a||!a.card.isConnected)return;
   await play(a.card,[{rotate:'y 90deg'},{rotate:'y 0deg'}],170);
  }finally{if(a.flipToken===token){a.flipToken=null;if(a.flipAgain){a.flipAgain=false;flip(a)}}}
 }
 function quietly(fn){return window.wordstudyStudy?.withMutedCardRead?window.wordstudyStudy.withMutedCardRead(fn):fn()}
 function seekTarget(){
  if(!round.targets||round.done)return;
  for(let i=0;i<round.total;i++){
   const card=$('#stage .flashcard');if(!card)return;
   const p=position(card);if(round.targets.has(p.index)&&!round.rated.has(p.index))return;
   const next=$('#stage [data-action=next]');if(!next?.onclick)return;next.onclick.call(next,new MouseEvent('click'));
  }
 }
 async function rate(a,known,velocity=0){
  if(lock||active!==a||!a.card.isConnected||round.done)return;
  const control=$('#stage [data-action="'+(known?'know':'again')+'"]');if(!control?.onclick)return;
  const callback=control.onclick,token=Symbol(),direction=known?1:-1;lock=token;a.flipToken=null;a.flipAgain=false;stop(a.card);cancelTravel(a);
  try{
   a.badges[known?0:1].style.opacity='1';
   const p=a.pose||{x:0,y:0,r:0},x=direction*(Math.max(innerWidth,a.card.offsetWidth)+160);
   const completed=await travel(a,{x,y:p.y+Math.max(-120,Math.min(120,(a.releaseY||0)*.12)),r:p.r+direction*2},{x:velocity*1000,y:a.releaseY||0},true);
   if(!completed)return;
   if(active!==a||!a.card.isConnected)return;
   const entry={index:a.index,reviewId:null};round.history.push(entry);round.rated.set(a.index,known);round.done=round.rated.size>=(round.targets?.size||round.total);
   entry.reviewId=await quietly(()=>callback.call(control,new MouseEvent('click')));
   quietly(seekTarget);enhance();if(!round.done)window.wordstudyStudy?.readCurrent?.();else window.wordstudyStudy?.stopSpeaking?.();
   if(lock===token)lock=null;
   // The next card is already revealed underneath; keep it at that exact pose.
  }finally{if(lock===token)lock=null}
 }
 function previous(){
  const a=active;if(lock||!a?.card.isConnected||!round)return;
  const entry=round.history.length?round.history.pop():null,target=entry?.index??(a.index>1?a.index-1:null);if(target===null)return;
  if(entry?.reviewId)window.wordstudyStudy?.undoReview?.(entry.reviewId);
  a.flipToken=null;a.flipAgain=false;stop(a.card);cancelTravel(a);round.rated.delete(target);round.done=false;
  // Revisit the previous card without adding another review event.
  quietly(()=>{
  for(let i=0;i<round.total;i++){
   const card=$('#stage .flashcard');if(!card)break;
   if(position(card).index===target)break;
   const source=$('#stage [data-action=prev]');if(!source?.onclick)break;
   source.onclick.call(source,new MouseEvent('click'));
  }
  });
  const card=$('#stage .flashcard');if(card)delete card.dataset.motionReady;enhance();window.wordstudyStudy?.readCurrent?.();
  if(active?.card.isConnected){const incoming=active;paint(incoming,-24,0,-.5,false);travel(incoming,{x:0,y:0,r:0}).then(done=>{if(done&&active===incoming&&!incoming.drag)reset(incoming)})}
 }
 function closeSheet(){sheet?.remove();sheet=null}
 function exit(){window.wordstudyStudy?.stopSpeaking?.();closeSheet();document.body.classList.remove('card-page');round=null;lock=null;if(window.wordstudySetUI){window.wordstudySetUI.exitToOverview();return}const back=$('.study-heading [data-page=library]');back?.onclick?.call(back,new MouseEvent('click'))}
 function restart(mistakesOnly){
  closeSheet();const bad=new Set([...round.rated].filter(([,v])=>!v).map(([i])=>i));
  if(mistakesOnly&&bad.size){round.targets=bad;round.rated.clear();round.history=[];round.done=false;quietly(seekTarget);}
  else{round=null;const button=$('.study-options [data-action=restart]');button?.onclick?.call(button,new MouseEvent('click'))}
  const card=$('#stage .flashcard');if(card)delete card.dataset.motionReady;enhance();if(mistakesOnly&&bad.size)window.wordstudyStudy?.readCurrent?.();
 }
 function settings(){
  if(sheet||lock)return;
  sheet=document.createElement('div');sheet.className='deck-sheet';sheet.setAttribute('role','dialog');sheet.setAttribute('aria-label','單字卡設定');
  const panel=document.createElement('div');panel.className='deck-sheet-panel';sheet.appendChild(panel);
  panel.innerHTML='<div class="deck-sheet-heading"><h2>單字卡設定</h2><button aria-label="關閉設定">×</button></div>';
  panel.querySelector('button').onclick=closeSheet;
  function option(label,value,callback){const b=document.createElement('button');b.innerHTML=label+'<span>'+value+'</span>';b.onclick=()=>{closeSheet();callback()};panel.appendChild(b)}
  option('自動發音',window.wordstudyStudy?.getAutoRead?.()?'開啟':'關閉',()=>window.wordstudyStudy?.setAutoRead?.(!window.wordstudyStudy.getAutoRead()));
  option('出題方向',$('#reverse')?.checked?'中文 → 英文':'英文 → 中文',()=>{round=null;$('#reverse')?.click()});
  option('只練星號',$('#stars-only')?.checked?'開啟':'關閉',()=>{round=null;$('#stars-only')?.click()});
  option('隨機順序',window.wordstudyStudy?.getRandomOrder?.('cards')?'開啟':'關閉',()=>{round=null;window.wordstudyStudy?.setRandomOrder?.('cards',!window.wordstudyStudy.getRandomOrder('cards'))});
  option('重新開始','↻',()=>restart(false));
  const heading=document.createElement('h3');heading.textContent='其他練習';panel.appendChild(heading);
  document.querySelectorAll('.mode-tabs [data-mode]').forEach(source=>{if(source.dataset.mode==='cards')return;option(source.textContent.trim(),'›',()=>{document.body.classList.remove('card-page');round=null;if(window.wordstudySetUI)window.wordstudySetUI.view='mode';source.onclick?.call(source,new MouseEvent('click'))})});
  sheet.addEventListener('click',e=>{if(e.target===sheet)closeSheet()});document.body.appendChild(sheet);
 }
 function summary(a){
  a.card.style.display='none';a.stack.style.display='none';a.footer.style.display='none';a.hint.style.display='none';
  const c=counts(),panel=document.createElement('section');panel.className='deck-summary';
  panel.innerHTML=`<h2>本輪完成</h2><div class="summary-counts"><span class="again"><b>${c.again}</b>不熟</span><span class="known"><b>${c.known}</b>熟悉</span></div>`;
  if(c.again){const bad=document.createElement('button');bad.className='primary';bad.textContent='再練不熟的 '+c.again+' 個單字';bad.onclick=()=>restart(true);panel.appendChild(bad)}
  const prev=document.createElement('button');prev.textContent='上一步';prev.onclick=previous;prev.disabled=!round.history.length;panel.appendChild(prev);
  const again=document.createElement('button');again.textContent='重新練習全部單字';again.onclick=()=>restart(false);panel.appendChild(again);
  const back=document.createElement('button');back.textContent='返回單字集';back.onclick=exit;panel.appendChild(back);a.wrap.appendChild(panel);
 }
 function enhance(){
  if(window.wordstudySetUI?.view==='overview'){document.body.classList.remove('card-page');return}
  const card=$('#stage .flashcard');
  if(!card){if(active)window.wordstudyStudy?.stopSpeaking?.();document.body.classList.remove('card-page');closeSheet();active=null;return}
  if(card.dataset.motionReady)return;
  card.dataset.motionReady='true';document.body.classList.add('card-page');
  const wrap=card.closest('.flash-wrap'),p=position(card);getRound(p);
  wrap.querySelectorAll('.deck-header-tools [data-action]').forEach(button=>wrap.querySelector('.flash-top').appendChild(button));
  if(!card.__wordstudyOriginalFlip)card.__wordstudyOriginalFlip=card.onclick;
  wrap.querySelectorAll('.deck-header,.deck-progress,.deck-counts,.deck-stack,.deck-hint,.deck-summary,.deck-scope').forEach(el=>el.remove());wrap.querySelectorAll('.deck-flip,.deck-prev').forEach(el=>el.remove());
  card.querySelectorAll('.deck-badge,.deck-tint').forEach(el=>el.remove());card.style.display='';
  const header=document.createElement('div');header.className='deck-header';
  const close=document.createElement('button');close.textContent='×';close.setAttribute('aria-label','返回單字集');close.onclick=exit;
  const title=document.createElement('div');title.className='deck-header-title';const strong=document.createElement('strong');strong.textContent=$('.study-title h1')?.childNodes[0]?.textContent.trim()||'單字卡';const counter=document.createElement('span');title.append(strong,counter);
  const tools=document.createElement('div');tools.className='deck-header-tools';
  wrap.querySelectorAll('.flash-top button').forEach(button=>tools.appendChild(button));
  const gear=document.createElement('button');gear.textContent='⚙';gear.setAttribute('aria-label','單字卡設定');gear.onclick=settings;tools.appendChild(gear);header.append(close,title,tools);
  const track=document.createElement('div');track.className='deck-progress';const progress=document.createElement('i');track.appendChild(progress);
  const count=document.createElement('div');count.className='deck-counts';wrap.prepend(header,track,count);
  if(window.wordstudyStudy){const scope=document.createElement('div');scope.innerHTML=window.wordstudyStudy.scopeMarkup();const picker=scope.firstElementChild;picker.classList.add('deck-scope');picker.querySelectorAll('[data-scope]').forEach(b=>b.onclick=()=>{round=null;window.wordstudyStudy.setScope(b.dataset.scope==='star')});track.after(picker)}
  const stack=document.createElement('div');stack.className='deck-stack';stack.setAttribute('aria-hidden','true');let nextOffset=1;if(round.targets){for(let n=1;n<=round.total;n++){const index=(p.index-1+n)%round.total+1;if(round.targets.has(index)&&!round.rated.has(index)){nextOffset=n;break}}}const nextWord=window.wordstudyStudy?.peekNext?.(nextOffset);if(nextWord){const text=document.createElement('strong');text.textContent=nextWord;stack.appendChild(text)}card.before(stack);
  const tint=document.createElement('div');tint.className='deck-tint';tint.setAttribute('aria-hidden','true');card.prepend(tint);
  const badges=['known','again'].map((type,i)=>{const badge=document.createElement('div');badge.className='deck-badge '+type;badge.textContent=i?'仍在學習':'知道';badge.setAttribute('aria-hidden','true');card.appendChild(badge);return badge});
  const footer=wrap.querySelector('.recall-buttons');footer.style.display='';
  const again=footer.querySelector('[data-action=again]'),know=footer.querySelector('[data-action=know]');again.hidden=true;know.hidden=true;
  const previousButton=document.createElement('button');previousButton.className='deck-prev';previousButton.innerHTML='<span>↶</span>上一步';previousButton.disabled=!round.history.length&&p.index<=1;previousButton.onclick=previous;again.after(previousButton);
  const hint=document.createElement('div');hint.className='deck-hint';hint.hidden=true;
  const label=card.querySelector(':scope>span');if(label)label.hidden=true;const small=card.querySelector('small');if(small)small.hidden=true;
  const a={card,wrap,stack,tint,badges,footer,hint,progress,counter,counts:count,index:p.index,total:p.total,originalFlip:card.__wordstudyOriginalFlip,drag:null,pose:{x:0,y:0,r:0},suppressUntil:0,threshold:Math.min(125,Math.max(85,card.offsetWidth*.3))};active=a;
  refreshCounters(a);
  function layout(){if(active!==a||!card.isConnected)return;stack.style.left=card.offsetLeft+'px';stack.style.top=card.offsetTop+'px';stack.style.width=card.offsetWidth+'px';stack.style.height=card.offsetHeight+'px'}requestAnimationFrame(layout);
  card.onclick=e=>{e.preventDefault();if(Date.now()>=a.suppressUntil)flip(a)};
  if(round.done){summary(a);return}
  card.addEventListener('pointerdown',e=>{
   if(lock||!e.isPrimary||(e.pointerType==='mouse'&&e.button!==0))return;
   a.suppressUntil=0;a.motionVersion=(a.motionVersion||0)+1;if(!a.flipToken)stop(card);cancelTravel(a);
   const rect=card.getBoundingClientRect();
   const pose=a.pose||{x:0,y:0,r:0};
   a.drag={id:e.pointerId,version:a.motionVersion,x:e.clientX,y:e.clientY,origin:{...pose},dx:pose.x,dy:pose.y,rawDy:0,rotation:pose.r,moved:false,crossed:false,horizontal:false,width:rect.width,samples:[{x:e.clientX,y:e.clientY,t:performance.now()}]};
   card.setPointerCapture?.(e.pointerId);
  });
  function updateDrag(d,e){
   const deltaX=e.clientX-d.x;d.rawDy=e.clientY-d.y;d.dx=d.origin.x+deltaX;d.dy=d.origin.y+d.rawDy;d.horizontal=Math.abs(d.dx)>Math.abs(d.dy)*.85;
   d.rotation=d.origin.r+7*Math.tanh(d.dx/d.width)-7*Math.tanh(d.origin.x/d.width);
   const now=performance.now();d.samples.push({x:e.clientX,y:e.clientY,t:now});d.samples=d.samples.filter(sample=>now-sample.t<=100);
   if(!d.moved&&Math.hypot(deltaX,d.rawDy)>5)d.moved=true;
   if(!d.moved)return;
   if(!d.crossed&&d.horizontal&&Math.abs(d.dx)>=a.threshold){d.crossed=true;haptic()}else if(!d.horizontal||Math.abs(d.dx)<a.threshold*.8)d.crossed=false;
   if(!raf)raf=requestAnimationFrame(()=>{raf=0;if(a.drag===d)paint(a,d.dx,d.dy,d.rotation,d.horizontal)});
  }
  card.addEventListener('pointermove',e=>{const d=a.drag;if(!d||d.id!==e.pointerId||lock)return;e.preventDefault();updateDrag(d,e)});
  async function finish(e,cancelled){
   const d=a.drag;if(!d||d.id!==e.pointerId)return;
   if(!cancelled)updateDrag(d,e);cancelAnimationFrame(raf);raf=0;a.drag=null;
   if(card.hasPointerCapture?.(e.pointerId))card.releasePointerCapture(e.pointerId);
   if(!d.moved){if(Math.hypot(d.origin.x,d.origin.y)>.5){travel(a,{x:0,y:0,r:0}).then(done=>{if(done&&active===a&&!a.drag)reset(a)})}return}
   a.suppressUntil=Date.now()+450;paint(a,d.dx,d.dy,d.rotation,d.horizontal);a.dragY=d.dy;
   const oldest=d.samples[0],last=d.samples[d.samples.length-1],dt=oldest&&last?last.t-oldest.t:0;const velocity=dt>0?(last.x-oldest.x)/dt:0;const vy=dt>0?(last.y-oldest.y)/dt:0;a.releaseY=vy*1000;
   const flick=Math.abs(d.dx)>26&&Math.abs(velocity)>.65&&Math.sign(velocity)===Math.sign(d.dx);
   if(!cancelled&&d.horizontal&&(Math.abs(d.dx)>=a.threshold||flick)){if(!d.crossed)haptic();rate(a,d.dx>0,velocity);return}
   const done=await travel(a,{x:0,y:0,r:0},{x:velocity*1000,y:vy*1000});if(done&&active===a&&!a.drag&&a.motionVersion===d.version)reset(a);
  }
  card.addEventListener('pointerup',e=>finish(e,false));card.addEventListener('pointercancel',e=>finish(e,true));card.addEventListener('lostpointercapture',e=>{if(a.drag?.id===e.pointerId)finish(e,true)});
 }
 document.addEventListener('click',e=>{const button=e.target.closest('#stage [data-action=know],#stage [data-action=again]');if(!button||!active?.card.isConnected)return;e.preventDefault();e.stopImmediatePropagation();rate(active,button.dataset.action==='know')},true);
 document.addEventListener('keydown',e=>{
  if(e.repeat||e.defaultPrevented||$('dialog[open]')||$('.modal-overlay'))return;
  if(e.key==='Escape'&&document.body.classList.contains('card-page')){e.preventDefault();e.stopImmediatePropagation();sheet?closeSheet():exit();return}
  if(e.code!=='Space'||document.activeElement?.isContentEditable||/INPUT|TEXTAREA|SELECT/.test(document.activeElement?.tagName)||$('.modal-overlay')||sheet||!active?.card.isConnected)return;e.preventDefault();e.stopImmediatePropagation();flip(active);
 },true);
 window.wordstudyCardBack=()=>{if(!document.body.classList.contains('card-page'))return !!window.wordstudyOverviewBack?.()||!!window.wordstudyCatalogBack?.();sheet?closeSheet():exit();return true};
 window.addEventListener('resize',()=>{const a=active;if(!a?.card.isConnected)return;requestAnimationFrame(()=>{a.stack.style.left=a.card.offsetLeft+'px';a.stack.style.top=a.card.offsetTop+'px';a.stack.style.width=a.card.offsetWidth+'px';a.stack.style.height=a.card.offsetHeight+'px';a.threshold=Math.min(125,Math.max(85,a.card.offsetWidth*.3))})});
 enhance();new MutationObserver(enhance).observe(document.getElementById('wordnest'),{childList:true,subtree:true});
})();
