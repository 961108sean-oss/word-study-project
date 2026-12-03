(()=>{
 if(window.__wordstudyOverview)return;window.__wordstudyOverview=true;
 const $=s=>document.querySelector(s);
 const ui=window.wordstudySetUI={view:'overview',exitToOverview:()=>showOverview()};
 const escape=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
 const art={
 cards:'<rect x="8" y="7" width="24" height="27" rx="4"/><path d="M15 37h17a5 5 0 0 0 5-5V15"/>',
 learn:'<path d="m5 17 17-9 17 9-17 9zM12 22v10c7 5 13 5 20 0V22M39 18v13"/>',
 test:'<rect x="10" y="7" width="25" height="31" rx="4"/><path d="M17 16h11M17 23h11M17 30h6"/>',
 match:'<rect x="5" y="8" width="23" height="12" rx="4"/><rect x="16" y="26" width="23" height="12" rx="4"/><path d="M12 14h9m2 18h9"/>',
 blast:'<path d="M25 4 9 25h12l-2 15 16-23H23z"/>',
 more:'<circle cx="10" cy="22" r="2"/><circle cx="22" cy="22" r="2"/><circle cx="34" cy="22" r="2"/>'
 };
 const icon=k=>`<svg viewBox="0 0 44 44" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${art[k]||art.more}</svg>`;
 const css=document.createElement('style');css.textContent=`
/* Collection hierarchy and touch controls follow the existing palette. */
.library-count{display:inline-block;font-size:16px;line-height:1.4;font-weight:500;vertical-align:middle;margin-left:8px;color:var(--muted)}
.page-title .mobile-create{display:flex;gap:10px;flex-wrap:wrap}.page-title .mobile-create button{min-height:44px}
.set-card .set-foot:has(small:empty) small{display:none}.set-card .set-foot:has(small:empty){justify-content:flex-end}
body.practice-mode-page .mode-page-header button{min-width:44px;min-height:44px}
body.practice-mode-page .study-scope button{min-height:44px}
.choices .choice:focus-visible,.question-audio:focus-visible{outline:2px solid var(--accent);outline-offset:3px}

.question-heading{display:flex;align-items:center;justify-content:center;gap:14px;min-width:0}
.question-heading .question{min-width:0;margin:0;overflow-wrap:anywhere}
.question-audio{display:inline-flex;align-items:center;justify-content:center;flex-shrink:0;min-width:44px;min-height:44px;padding:10px;border:0;background:transparent;color:var(--muted);border-radius:10px}
.question-audio:hover{background:var(--accent-soft);color:var(--accent)}
.question-audio .speaker-icon{width:22px;height:22px;fill:none;stroke:currentColor;stroke-width:1.8;stroke-linecap:round;stroke-linejoin:round}
.question-audio .speaker-icon path:first-child{fill:currentColor;stroke:none}
.choice-row{display:flex;gap:6px;align-items:stretch;min-width:0}.choice-row>.choice{flex:1;min-width:0}
.choice-copy{overflow-wrap:anywhere;line-height:1.65}.choice-pos{font-size:.85em;color:var(--muted);white-space:normal}
.choice:disabled{opacity:1}.test-round .choices{grid-template-columns:1fr}.test-round form{margin:0}
.test-round #test-answer{width:100%;margin-bottom:16px}.test-check{display:block;margin-left:auto}
.practice-feedback{display:flex;flex-direction:column;align-items:stretch;gap:12px}.practice-feedback>.primary{align-self:flex-end;min-height:44px}
.answer-reveal p{margin:4px 0 0;line-height:1.7}.answer-word{display:flex;align-items:center;gap:10px}.answer-word strong{overflow-wrap:anywhere}
.test-statement{font-size:20px;line-height:1.7;margin:0 0 25px}.practice-round .progress-track,.test-round .progress-track{margin-bottom:8px}
@media(max-width:600px){.question-heading .question{font-size:27px;padding:32px 0}.practice-feedback{font-size:14px}.choice-copy{font-size:15px}}

 #wordnest,#wordnest *{-webkit-tap-highlight-color:transparent;-webkit-touch-callout:none}
 #wordnest{-webkit-user-select:none;user-select:none}
 #wordnest input,#wordnest textarea,#wordnest [contenteditable=true]{-webkit-user-select:text;user-select:text;-webkit-touch-callout:default}
 #wordnest input::selection,#wordnest textarea::selection,#wordnest [contenteditable=true]::selection{background:var(--accent-soft);color:var(--text)}
 #wordnest button,#wordnest a{ -webkit-user-select:none;user-select:none }
 #wordnest .set-card{cursor:pointer}
 #wordnest .set-card:focus-visible{outline:3px solid var(--accent);outline-offset:3px}
 #wordnest .touch-pressed{box-shadow:inset 0 0 0 999px #a38bd61c!important;filter:brightness(.96);transition:box-shadow 100ms ease,filter 100ms ease}
 @media(prefers-reduced-motion:reduce){#wordnest .touch-pressed{transition:none}}

.study-scope{display:flex;gap:4px;padding:4px;background:var(--panel);border:1px solid var(--line);border-radius:12px;margin:18px 0 22px}
.study-scope button{flex:1;border:0;background:transparent;padding:11px 6px;border-radius:8px;font-size:13px;color:var(--muted)}
.study-scope button.selected{background:var(--accent-soft);color:var(--accent);font-weight:600}
body.set-overview-page #set-overview>.study-scope{margin:25px 16px 0}
body.set-overview-page .word-section{padding-top:24px}
body.card-page main>.study-scope{display:none}
body.card-page .deck-scope{display:flex;flex-shrink:0;margin:12px 0 0;padding:3px}
body.card-page .deck-scope button{font-size:11px;padding:8px 3px}
.test-review{display:flex;flex-direction:column;gap:12px;margin:28px 0}
.test-review>h2{font-size:19px;margin:0 0 5px}
.test-review .review-item{margin:0;padding:18px;border-radius:14px}
.result{display:flex;flex-direction:column;align-items:center;gap:14px}
.folder-grid{display:grid;gap:16px;margin:24px 0}
.folder-card p{color:var(--muted);margin:8px 0 18px}.folder-card button{margin:0 6px 8px 0}
.folder-choice{display:flex!important;align-items:center;gap:14px;padding:16px 0;border-bottom:1px solid var(--line)}
.folder-choice input{width:20px;height:20px}.folder-choice span{flex:1}.folder-choice small{display:block;color:var(--muted);margin-top:3px}
.editor-overlay{display:block!important;padding:0!important;overflow-y:auto;overscroll-behavior:contain;background:var(--bg)}
.set-editor-modal{width:100%;max-width:680px;max-height:none!important;min-height:100dvh;margin:0 auto;padding:0 20px 30px!important;border:0!important;border-radius:0!important;background:var(--bg);overflow:visible!important;box-shadow:none}
.editor-topbar{position:sticky;top:0;z-index:5;display:flex;align-items:center;gap:12px;height:66px;background:var(--bg);margin:0 -20px 18px;padding:0 12px;border-bottom:1px solid var(--line)}
.editor-topbar h2{font-size:19px;flex:1}.editor-topbar button{border:0;background:transparent;padding:9px 10px;font-size:22px}.editor-topbar .editor-save{font-size:14px;color:var(--accent);font-weight:600}
.set-editor-modal label{font-size:12px;color:var(--muted);display:block;margin-bottom:15px}
.set-editor-modal label input,.set-editor-modal label textarea{display:block;width:100%;margin-top:6px;font-size:16px;border:0;border-bottom:2px solid var(--line);border-radius:0;background:transparent;padding:10px 0;color:var(--text)}
.set-editor-modal input:focus,.set-editor-modal textarea:focus{outline:none;border-color:var(--accent)}
.set-editor-modal .editor-title-label input{font-size:22px;border-color:var(--accent)}
.editor-import-actions{display:flex;gap:8px;margin:22px 0;flex-wrap:wrap}.editor-import-actions button{font-size:13px;color:var(--accent);border-color:var(--line);background:var(--panel)}
.editor-metadata{margin:10px 0 24px}.editor-metadata summary{color:var(--accent);font-size:13px;margin:14px 0;cursor:pointer}
.editor-word-card{background:var(--panel);border:1px solid var(--line);padding:15px 18px 8px;border-radius:16px;margin:0 0 18px}
.editor-word-card>div{display:flex;align-items:center;justify-content:space-between;color:var(--muted)}.editor-word-card>div button{border:0;background:transparent;font-size:22px;padding:0 5px}
.editor-word-card label textarea{height:64px;min-height:64px;max-height:220px;resize:vertical}body:has(.modal-overlay){overflow:hidden}.set-editor-modal .modal-actions{position:static;margin-top:24px}
#add-editor-card{display:block;width:100%;min-height:52px;border:1px dashed var(--accent);color:var(--accent);background:var(--accent-soft);font-size:15px}
#bulk-editor{border:1px solid var(--line);padding:16px;border-radius:15px;background:var(--panel);margin:15px 0 24px}#bulk-editor[hidden]{display:none}
#bulk-editor textarea{font-size:14px;white-space:pre}
.set-editor-modal #editor-error{color:#c17c78;padding:10px 0;font-size:13px}
@media(min-width:700px){.folder-grid{grid-template-columns:1fr 1fr}}

 .speaker-icon{display:inline-block;vertical-align:middle;width:24px;height:24px;fill:none;stroke:currentColor;stroke-width:1.8;stroke-linecap:round;stroke-linejoin:round;pointer-events:none}.listen-orb .speaker-icon{width:38px;height:38px}
 .weak-actions{display:flex;flex-wrap:wrap;gap:10px;margin:18px 0 24px}
 #set-overview{display:none}
 body.set-overview-page{overflow:auto;overscroll-behavior-x:none}
 body.set-overview-page #wordnest aside,body.set-overview-page .workspace>header,body.set-overview-page .study-heading,body.set-overview-page .study-title,body.set-overview-page .mode-tabs,body.set-overview-page .study-options,body.set-overview-page #stage,body.set-overview-page footer{display:none!important}
 body.set-overview-page .workspace{margin:0;padding:0}body.set-overview-page main{padding:0;margin:auto;max-width:650px}
 body.set-overview-page #set-overview{display:block;padding:0 0 26px;min-height:100dvh;background:var(--bg);color:var(--text)}
 .set-topbar{height:64px;display:flex;align-items:center;justify-content:space-between;padding:0 16px}
 .set-topbar>div{display:flex;gap:10px}.set-topbar button{width:42px;height:42px;display:flex;align-items:center;justify-content:center;border:0;background:transparent;border-radius:50%;padding:9px;color:var(--text)}
 .set-topbar button:hover{background:var(--accent-soft)}.set-topbar svg{width:24px;height:24px;fill:none;stroke:currentColor;stroke-width:2;stroke-linecap:round;stroke-linejoin:round}
 .set-topbar .bookmarked{color:var(--accent)}.set-topbar .bookmarked svg{fill:var(--accent-soft)}
 .set-preview-track{display:flex;gap:12px;overflow-x:auto;scroll-snap-type:x mandatory;scrollbar-width:none;padding:2px 20px 0;scroll-padding-left:20px;overscroll-behavior-x:contain;touch-action:pan-x pan-y}
 .set-preview-track::-webkit-scrollbar{display:none}
 .set-preview-slide{position:relative;flex:0 0 calc(100% - 12px);height:clamp(190px,25dvh,245px);scroll-snap-align:start;scroll-snap-stop:always;perspective:1100px}
 .set-preview-card{position:absolute;inset:0;width:100%;height:100%;border:1px solid var(--line);border-radius:4px 4px 22px 22px;background:var(--panel);padding:27px 32px 40px;text-align:center;display:flex;align-items:center;justify-content:center;font-size:clamp(25px,6.5vw,34px);font-weight:400;line-height:1.65;box-shadow:0 4px 18px #17213a05;backface-visibility:hidden;transform-style:preserve-3d;user-select:none;-webkit-user-select:none;touch-action:pan-x pan-y}
 .set-preview-card:hover,.set-preview-card:active{background:var(--panel);transform:none}
 .set-preview-card span{max-height:100%;overflow:auto;word-break:break-word}
 .set-preview-expand{position:absolute;right:10px;bottom:10px;z-index:2;width:36px;height:36px;padding:7px;background:transparent;border:0;color:var(--text)}
 .set-preview-expand svg{width:24px;height:24px;fill:none;stroke:currentColor;stroke-width:2.5;stroke-linejoin:round}
 .set-preview-dots{height:36px;display:flex;align-items:center;justify-content:center;gap:9px}.set-preview-dots button{border:0;padding:0;width:7px;height:7px;border-radius:50%;background:var(--text);opacity:.8}.set-preview-dots button.active{background:var(--accent);opacity:1;width:9px;height:9px}.set-preview-dots button:last-child:not(.active){width:5px;height:5px}
 .set-overview-title{padding:4px 17px 0}.set-overview-title h1{font-size:25px;letter-spacing:0;line-height:1.45;font-weight:700;margin:0}.set-overview-title>p{font-size:12px;color:var(--muted);margin-top:3px}
 .set-overview-meta{display:flex;align-items:center;gap:11px;min-height:40px;padding:8px 0 12px;font-size:12px;color:var(--text)}.set-overview-meta .meta-icon{display:flex;align-items:center;justify-content:center;width:24px;height:24px;border-radius:50%;font-size:13px;background:var(--accent-soft);color:var(--accent)}.set-overview-meta>i{height:16px;width:1px;background:var(--line)}
 .set-mode-list{display:flex;flex-direction:column;gap:9px;padding:10px 9px 0}
 .set-mode-button{display:flex;align-items:center;gap:19px;padding:13px 18px;min-height:64px;width:100%;background:var(--panel);border:1px solid var(--line);border-radius:15px;text-align:left;font-size:18px;font-weight:500;box-shadow:0 2px 7px #17213a03}
 .set-mode-button:hover,.set-mode-button:active{background:var(--accent-soft);transform:none}.set-mode-button>svg{color:var(--accent);width:32px;height:32px;flex-shrink:0}.set-mode-button>span{flex:1}.set-mode-button .mode-arrow{font-size:23px;color:var(--muted);font-weight:400}
 .set-extra-modes{display:none;gap:9px;padding:0 9px}.set-extra-modes.open{display:flex}.set-extra-modes button{flex:1;min-height:50px;font-size:14px;text-align:left;padding:12px 18px;background:var(--panel)}
 .set-overview-menu{position:fixed;inset:0;z-index:120;background:#0a10214d;display:flex;align-items:flex-start;justify-content:flex-end;padding:55px 14px 14px}.set-overview-menu>div{background:var(--panel);border:1px solid var(--line);border-radius:14px;padding:8px;min-width:185px;box-shadow:var(--shadow)}.set-overview-menu button{display:block;border:0;background:transparent;border-radius:8px;text-align:left;width:100%;padding:12px;font-size:14px}.set-overview-menu button:hover{background:var(--accent-soft)}
 .mode-page-header{display:none}
 body.practice-mode-page #wordnest aside,body.practice-mode-page .workspace>header,body.practice-mode-page .study-heading,body.practice-mode-page .study-title,body.practice-mode-page .mode-tabs,body.practice-mode-page .study-options,body.practice-mode-page .word-section,body.practice-mode-page footer{display:none!important}
 body.practice-mode-page .workspace{margin:0;padding:0}
 body.practice-mode-page main{max-width:650px;padding:0 16px 28px}
 body.practice-mode-page .mode-page-header{display:flex;align-items:center;gap:12px;min-height:64px;margin:0 -4px 16px}

 .mode-page-header .mode-test-settings{margin-left:auto;font-size:22px;padding:9px;line-height:1}
 .test-settings-dialog{position:fixed;inset:auto 14px 14px;width:calc(100% - 28px);max-width:560px;max-height:70dvh;margin:auto auto 0;padding:20px;border:1px solid var(--line);border-radius:20px;background:var(--panel);color:var(--text);box-shadow:var(--shadow)}
 .test-settings-dialog::backdrop{background:#10142066;backdrop-filter:blur(3px)}
 .test-settings-dialog>button[role=switch]{display:flex;align-items:center;justify-content:space-between;width:100%;padding:17px 2px;border:0;border-top:1px solid var(--line);border-radius:0;background:none;text-align:left;font-size:14px}
 .test-settings-dialog>button[role=switch] span{color:var(--accent);font-size:13px}
 .mode-page-header button{background:transparent;border:0;font-size:26px;padding:4px 10px}
 .mode-page-header strong{font-size:18px;font-weight:600}.mode-page-header small{display:block;font-size:11px;color:var(--muted)}
 body.practice-mode-page #stage{margin:0}
 body.practice-mode-page .test-setup{padding:28px 20px;text-align:left}
 body.practice-mode-page .test-setup h2{font-size:24px}
 body.practice-mode-page .test-setup>p{font-size:13px;margin:8px 0 26px;line-height:1.8}
 body.practice-mode-page .test-setup>.primary{width:100%;margin-top:25px;font-size:15px}
 body.set-overview-page .word-section{display:block!important;padding:32px 16px 10px;margin:0}
 body.set-overview-page .word-section .section-head{gap:12px;margin-bottom:16px}
 body.set-overview-page .word-section h2{font-size:19px}
 body.set-overview-page .word-section .search{margin:0;width:100%}
 body.set-overview-page .word-section .search input{width:100%;font-size:13px;padding:10px 4px}
 body.set-overview-page #word-list{display:flex;flex-direction:column;gap:14px}
 body.set-overview-page .word-row{display:grid;grid-template-columns:1fr auto auto;gap:8px 12px;position:relative;padding:20px;border:1px solid var(--line);border-radius:16px;background:var(--panel)}
 body.set-overview-page .word-row strong{grid-column:1;grid-row:1;font-size:19px;min-width:0;font-weight:500;overflow-wrap:anywhere}
 body.set-overview-page .word-row>span{grid-column:1/-1;grid-row:3;font-size:23px;line-height:1.55;min-width:0}
 body.set-overview-page .word-row>small:not(.level){grid-column:1;grid-row:2;font-size:12px;color:var(--muted)}
 body.set-overview-page .word-row .star{grid-column:3;grid-row:1;background:transparent;border:0;padding:0 2px;font-size:25px;color:var(--muted)}
 body.set-overview-page .word-row .star.on{color:var(--accent)}
 body.set-overview-page .word-row [data-speak]{grid-column:2;grid-row:1;background:transparent;border:0;padding:0 4px;font-size:22px}
 body.set-overview-page .word-row .level{display:block;grid-column:1/-1;grid-row:4;font-size:11px;color:var(--muted);margin-top:6px}
 @media(min-width:650px){.set-preview-slide{height:260px}.set-mode-list{padding-left:18px;padding-right:18px}.set-overview-title{padding-left:25px}.set-topbar{padding:0 20px}}
 @media(max-height:710px){.set-preview-slide{height:180px}.set-topbar{height:56px}.set-mode-button{min-height:58px;padding-top:10px;padding-bottom:10px}.set-mode-list{gap:8px}}
 `;document.head.appendChild(css);
 // Replace WebView's rectangular blue tap overlay with a muted, rounded press state.
 let press=null;
 const editable=el=>!!el?.closest('input,textarea,select,[contenteditable=true]');
 function releasePress(){if(press){press.element.classList.remove('touch-pressed');press=null}}
 document.addEventListener('pointerdown',e=>{
  releasePress();if(!e.isPrimary||e.button!==0||editable(e.target))return;
  const element=e.target.closest('#wordnest button,#wordnest a,#wordnest .set-card');
  if(!element||element.disabled||element.matches('.flashcard,.set-preview-card'))return;
  press={element,id:e.pointerId,x:e.clientX,y:e.clientY};element.classList.add('touch-pressed');
 },{passive:true});
 document.addEventListener('pointermove',e=>{if(press&&e.pointerId===press.id&&Math.hypot(e.clientX-press.x,e.clientY-press.y)>10)releasePress()},{passive:true});
 ['pointerup','pointercancel','lostpointercapture'].forEach(type=>document.addEventListener(type,releasePress,{passive:true}));
 document.addEventListener('scroll',releasePress,{passive:true,capture:true});
 document.addEventListener('visibilitychange',releasePress);window.addEventListener('blur',releasePress);
 document.addEventListener('contextmenu',e=>{if(e.target.closest('#wordnest')&&!editable(e.target))e.preventDefault()});
 let currentKey='',previewIndex=0,previewData=[],previewFaces=new Set(),menu=null;
 function originalBack(){const b=$('.study-heading [data-page=library]');(b?.__libraryBack||b?.onclick)?.call(b,new MouseEvent('click'))}
 function library(){closeMenu();ui.view='overview';document.body.classList.remove('set-overview-page','card-page','practice-mode-page');originalBack()}
 function showOverview(){if($('.study-actions [data-edit]')?.dataset.edit==='__weak__'){library();return}closeMenu();ui.view='overview';document.body.classList.remove('card-page','practice-mode-page');const source=$('.mode-tabs [data-mode=cards]');if(source?.onclick)source.onclick.call(source,new MouseEvent('click'));else update()}
 function choose(mode,fromPreview=false){
  closeMenu();ui.view=mode==='cards'?'cards':'mode';document.body.classList.remove('set-overview-page');
  const source=$('.mode-tabs [data-mode="'+mode+'"]');
  const open=()=>{source?.onclick?.call(source,new MouseEvent('click'));if(mode==='cards'&&fromPreview)for(let i=0;i<previewIndex;i++){const next=$('#stage [data-action=next]');next?.onclick?.call(next,new MouseEvent('click'))}};
  if(mode==='cards'&&fromPreview&&window.wordstudyStudy?.withMutedCardRead){window.wordstudyStudy.withMutedCardRead(open);window.wordstudyStudy.readCurrent()}else open();
 }
 function closeMenu(){menu?.close?.();menu?.remove();menu=null}
 function testSettings(){
  if(menu)return;
  const box=document.createElement('dialog');menu=box;box.className='test-settings-dialog';box.setAttribute('aria-label','測驗設定');
  box.innerHTML='<div class="deck-sheet-heading"><h2>測驗設定</h2><button aria-label="關閉測驗設定">×</button></div><button type="button" role="switch" aria-label="隨機順序">隨機順序<span></span></button>';
  const toggle=box.querySelector('[role=switch]');
  const refresh=()=>{const on=window.wordstudyStudy.getRandomOrder('test');toggle.setAttribute('aria-checked',String(on));toggle.querySelector('span').textContent=on?'開啟':'關閉'};
  refresh();toggle.onclick=()=>{window.wordstudyStudy.setRandomOrder('test',!window.wordstudyStudy.getRandomOrder('test'));refresh()};
  box.querySelector('.deck-sheet-heading button').onclick=()=>box.close();box.onclick=e=>{if(e.target===box)box.close()};
  box.onclose=()=>{if(menu===box)menu=null;box.remove()};document.body.appendChild(box);box.showModal();
 }
 function options(){
  if(menu)return;menu=document.createElement('div');menu.className='set-overview-menu';const panel=document.createElement('div');menu.appendChild(panel);
  [['編輯單字集','.study-actions [data-edit]'],['匯出單字集','.study-actions [data-action=export-set]'],['分享單字集','.study-actions [data-action=share-set]']].forEach(([label,selector])=>{const b=document.createElement('button');b.textContent=label;b.onclick=()=>{closeMenu();const source=$(selector);source?.onclick?.call(source,new MouseEvent('click'))};panel.appendChild(b)});
  const back=document.createElement('button');back.textContent='返回單字集';back.onclick=library;panel.appendChild(back);
  menu.addEventListener('click',e=>{if(e.target===menu)closeMenu()});document.body.appendChild(menu);
 }
 function update(){
  document.querySelectorAll('.set-card').forEach(card=>{
   const source=card.querySelector('[data-open]');if(!source)return;
   card.tabIndex=0;card.setAttribute('role','link');card.setAttribute('aria-label','開啟單字集：'+source.textContent.trim());
  });
  const tabs=$('.mode-tabs'),main=$('.workspace main');
  if(!tabs||!main){document.body.classList.remove('set-overview-page','practice-mode-page');closeMenu();currentKey='';return}
  const sourceBack=$('.study-heading [data-page=library]');if(sourceBack&&!sourceBack.__libraryBack){sourceBack.__libraryBack=sourceBack.onclick;sourceBack.onclick=showOverview}
  const key=$('.study-actions [data-edit]')?.dataset.edit||'';
  if(key!==currentKey){currentKey=key;ui.view=ui.nextView||'overview';delete ui.nextView;previewIndex=0;previewFaces.clear()}
  if(ui.view!=='overview'){
   document.body.classList.remove('set-overview-page');const plain=ui.view==='mode'||!$('#stage .flashcard');document.body.classList.toggle('practice-mode-page',plain);
   if((ui.view==='mode'||!$('#stage .flashcard'))&&!main.querySelector('.mode-page-header')){
    const active=tabs.querySelector('.active'),names={cards:'單字卡',learn:'學習',test:'測驗',write:'拼字',listen:'聽寫',match:'配對',blast:'限時挑戰'};
    const header=document.createElement('div');header.className='mode-page-header';
    header.innerHTML='<button aria-label="返回單字集總覽">←</button><div><strong>'+escape(names[active?.dataset.mode]||'練習')+'</strong><small>'+escape($('.study-title h1')?.childNodes[0]?.textContent.trim()||'')+'</small></div>';
    header.querySelector('button').onclick=showOverview;if(active?.dataset.mode==='test'){const gear=document.createElement('button');gear.className='mode-test-settings';gear.setAttribute('aria-label','測驗設定');gear.textContent='⚙';gear.onclick=testSettings;header.appendChild(gear)}main.prepend(header);requestAnimationFrame(()=>window.scrollTo(0,0));
   }return
  }
  document.body.classList.remove('practice-mode-page');
  document.body.classList.remove('card-page');document.body.classList.add('set-overview-page');
  if(main.querySelector('#set-overview'))return;
  const title=$('.study-title h1')?.childNodes[0]?.textContent.trim()||'單字集',subtitle=$('.study-title h1 span')?.textContent||'';
  const heading=$('.study-title .eyebrow')?.textContent||'';const folder=heading.split(' · ')[0]||'我的單字集';
  const search=$('#word-search');if(search?.value){search.value='';search.dispatchEvent(new Event('input',{bubbles:true}))}
  previewData=[...document.querySelectorAll('#word-list .word-row')].map(row=>({term:row.querySelector('strong')?.textContent||'',definition:row.querySelector(':scope>span')?.textContent||''}));
  const page=document.createElement('section');page.id='set-overview';
  page.innerHTML=`<div class="set-topbar"><button class="overview-back" aria-label="返回單字集"><svg viewBox="0 0 24 24"><path d="m14 5-7 7 7 7M7 12h14"/></svg></button><div><button class="overview-bookmark" aria-label="收藏單字集"><svg viewBox="0 0 24 24"><path d="M6 4h12v17l-6-4-6 4z"/></svg></button><button class="overview-more" aria-label="單字集選單"><svg viewBox="0 0 24 24"><circle cx="12" cy="5" r="1"/><circle cx="12" cy="12" r="1"/><circle cx="12" cy="19" r="1"/></svg></button></div></div><div class="set-preview-track" aria-label="單字卡預覽"></div><div class="set-preview-dots" aria-label="預覽位置"></div><div class="set-overview-title"><h1>${escape(title)}</h1>${subtitle?`<p>${escape(subtitle)}</p>`:''}<div class="set-overview-meta"><span class="meta-icon">字</span><span>${escape(folder)}</span><i></i><span>${previewData.length} 個詞語</span></div></div><div class="set-mode-list"></div><div class="set-extra-modes"><button data-extra-mode="write">拼字</button><button data-extra-mode="listen">聽寫</button></div>`;
  main.prepend(page);const restoreY=ui.preserveScroll??0;delete ui.preserveScroll;requestAnimationFrame(()=>window.scrollTo(0,restoreY));
  page.querySelector('.overview-back').onclick=library;page.querySelector('.overview-more').onclick=options;
  const bookmark=page.querySelector('.overview-bookmark');
  const readSaved=()=>window.wordstudyLibrary?.isSaved(key)||false;
  function showSaved(){const saved=readSaved();bookmark.classList.toggle('bookmarked',saved);bookmark.setAttribute('aria-pressed',String(saved));bookmark.setAttribute('aria-label',saved?'從我的單字集移除':'加入我的單字集')}
  bookmark.onclick=()=>{window.wordstudyLibrary?.toggle(key);showSaved()};showSaved();if(!window.wordstudyLibrary?.isBuiltIn(key))bookmark.hidden=true;
  const track=page.querySelector('.set-preview-track'),dots=page.querySelector('.set-preview-dots');
  previewData.forEach((word,i)=>{
   const slide=document.createElement('div');slide.className='set-preview-slide';
   const card=document.createElement('button');card.className='set-preview-card';card.setAttribute('aria-label','翻面預覽：'+word.term);const text=document.createElement('span');text.textContent=previewFaces.has(i)?word.definition:word.term;card.appendChild(text);
   let pressed=null,moved=false,flipping=false;
   card.addEventListener('pointerdown',e=>{pressed={x:e.clientX,y:e.clientY};moved=false});
   card.addEventListener('pointermove',e=>{if(pressed&&Math.hypot(e.clientX-pressed.x,e.clientY-pressed.y)>7)moved=true});
   card.onclick=async e=>{e.preventDefault();if(moved||flipping)return;flipping=true;const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;const out=card.animate([{transform:'rotateY(0)'},{transform:'rotateY(-90deg)'}],{duration:reduced?0:130,fill:'forwards'});try{await out.finished}catch{}previewFaces.has(i)?previewFaces.delete(i):previewFaces.add(i);text.textContent=previewFaces.has(i)?word.definition:word.term;out.cancel();const into=card.animate([{transform:'rotateY(90deg)'},{transform:'rotateY(0)'}],{duration:reduced?0:150});try{await into.finished}catch{}flipping=false};
   const expand=document.createElement('button');expand.className='set-preview-expand';expand.setAttribute('aria-label','開啟單字卡');expand.innerHTML='<svg viewBox="0 0 24 24"><path d="M8 3H3v5m13-5h5v5M3 16v5h5m8 0h5v-5"/></svg>';expand.onclick=()=>choose('cards',true);slide.append(card,expand);track.appendChild(slide);
  });
  function drawDots(){
   const total=previewData.length,n=Math.min(5,total);dots.replaceChildren();
   const start=Math.max(0,Math.min(previewIndex-2,total-n));
   for(let i=0;i<n;i++){const index=start+i,dot=document.createElement('button');dot.classList.toggle('active',index===previewIndex);dot.setAttribute('aria-label','預覽第 '+(index+1)+' 張');dot.setAttribute('aria-current',String(index===previewIndex));dot.onclick=()=>track.children[index]?.scrollIntoView({behavior:'smooth',block:'nearest',inline:'start'});dots.appendChild(dot)}
  }
  track.addEventListener('scroll',()=>{const first=track.children[0];if(!first)return;const next=Math.max(0,Math.min(previewData.length-1,Math.round(track.scrollLeft/(first.offsetWidth+12))));if(next!==previewIndex){previewIndex=next;drawDots()}},{passive:true});
  let mouseDrag=null;
  track.addEventListener('pointerdown',e=>{if(e.pointerType!=='mouse'||e.button!==0||e.target.closest('.set-preview-expand'))return;mouseDrag={id:e.pointerId,x:e.clientX,start:track.scrollLeft,locked:false}});
  track.addEventListener('pointermove',e=>{const d=mouseDrag;if(!d||d.id!==e.pointerId)return;const dx=e.clientX-d.x;if(!d.locked&&Math.abs(dx)>8){d.locked=true;track.style.scrollSnapType='none';track.setPointerCapture(e.pointerId)}if(d.locked){e.preventDefault();track.scrollLeft=d.start-dx}});
  function endMouse(e){const d=mouseDrag;if(!d||d.id!==e.pointerId)return;mouseDrag=null;if(!d.locked)return;if(track.hasPointerCapture(e.pointerId))track.releasePointerCapture(e.pointerId);track.style.scrollSnapType='';const first=track.children[0];if(first)track.scrollTo({left:Math.round(track.scrollLeft/(first.offsetWidth+12))*(first.offsetWidth+12),behavior:'smooth'})}
  track.addEventListener('pointerup',endMouse);track.addEventListener('pointercancel',endMouse);
  drawDots();if(previewIndex)requestAnimationFrame(()=>{const first=track.children[0];if(first)track.scrollLeft=previewIndex*(first.offsetWidth+12)});
  const list=page.querySelector('.set-mode-list');
  [['cards','單字卡'],['learn','學習'],['test','測驗'],['match','配對'],['blast','限時挑戰'],['more','更多練習']].forEach(([key,label])=>{const b=document.createElement('button');b.className='set-mode-button';b.innerHTML=icon(key)+'<span>'+label+'</span>';b.onclick=()=>key==='more'?page.querySelector('.set-extra-modes').classList.toggle('open'):choose(key);list.appendChild(b)});
  page.querySelectorAll('[data-extra-mode]').forEach(b=>b.onclick=()=>choose(b.dataset.extraMode));
  const scope=main.querySelector('.study-scope');if(scope)page.appendChild(scope);const words=main.querySelector('.word-section');if(words)page.appendChild(words);
 }
 document.addEventListener('click',e=>{const tile=e.target.closest('.set-card');if(tile&&!e.target.closest('button,a,input,textarea,select,label,summary,[role=button]')){e.preventDefault();tile.querySelector('[data-open]')?.click();return}if(e.target.closest('[data-open]')){ui.view='overview';currentKey='';closeMenu()}const mode=e.target.closest('.mode-tabs [data-mode]');if(mode){ui.view=mode.dataset.mode==='cards'?'cards':'mode';document.body.classList.remove('set-overview-page')}},true);
 document.addEventListener('keydown',e=>{if(e.target.matches('.set-card')&&(e.key==='Enter'||e.code==='Space')){e.preventDefault();e.target.querySelector('[data-open]')?.click();return}if(e.key==='Escape'&&document.body.classList.contains('set-overview-page')){e.preventDefault();e.stopImmediatePropagation();menu?closeMenu():library()}},true);
 window.wordstudyOverviewBack=()=>{if(!$('.mode-tabs'))return false;if(menu){closeMenu();return true}if(ui.view!=='overview'){showOverview();return true}library();return true};
 update();new MutationObserver(update).observe(document.getElementById('wordnest'),{childList:true,subtree:true});
})();
