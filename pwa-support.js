(()=>{'use strict';
 const VERSION='1821',ios=/iPad|iPhone|iPod/.test(navigator.userAgent)||(navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1),standalone=()=>navigator.standalone===true||matchMedia('(display-mode: standalone)').matches;
 if(ios)document.documentElement.classList.add('ios');
 let job=null,progress={done:0,total:0,bytes:0,size:0,message:''};
 const mb=n=>(n/1048576).toFixed(1)+' MB';
 let restoreTask=null;
 async function restoreCompletion(){
  if(job||progress.message||restoreTask||!window.caches)return;
  restoreTask=(async()=>{try{
   const names=await caches.keys(),metadata=new Request(new URL('./offline-assets.json?v='+VERSION,location.href));let pack;
   for(const name of names.filter(n=>n.startsWith('wordstudy-pages-shell-word-study-project-'))){const cached=await(await caches.open(name)).match(metadata);if(cached){const candidate=await cached.json();if(candidate.version===VERSION){pack=candidate;break}}}
   if(!pack||!Array.isArray(pack.files)||!pack.files.length)return;
   for(const kind of ['shell','content']){const name=kind==='shell'?pack.shellCache:pack.contentCache;if(!names.includes(name)){if(!job){progress.message='離線教材需要重新下載';showProgress()}return}const present=new Set((await(await caches.open(name)).keys()).map(r=>r.url));if(pack.files.some(f=>f.cache===kind&&!present.has(new URL(f.url,location.href).href))){if(!job){progress.message='離線教材需要重新下載';showProgress()}return}}
   if(!job){progress.message='離線教材已下載完成';showProgress()}
  }catch{}finally{restoreTask=null}})();return restoreTask;
 }
 function showProgress(){const el=document.querySelector('[data-offline-progress]');if(el)el.textContent=progress.message||(progress.total?`${progress.done} / ${progress.total} · ${mb(progress.bytes)} / ${mb(progress.size)}`:'');const b=document.querySelector('[data-offline-download]');if(b)b.textContent=job?'暫停下載':'下載離線教材'}
 function install(){const box=document.createElement('dialog');box.className='answer-details';box.setAttribute('aria-label','加入主畫面');box.innerHTML='<header><h2>加入主畫面</h2><button aria-label="關閉安裝說明">×</button></header><div class="answer-details-body"><ol><li>用 Safari 開啟這個網址，按「分享」。</li><li>選「加入主畫面」。如有「作為網頁 App 打開」選項，請開啟，再按「加入」。</li></ol></div>';document.body.append(box);box.querySelector('button').onclick=()=>box.close();box.onclose=()=>box.remove();box.showModal()}
 async function shareFile(name,text,type){if(!ios||!navigator.share||!navigator.canShare)return false;const file=new File([text],name,{type});try{if(!navigator.canShare({files:[file]}))return false;await navigator.share({files:[file]});return true}catch(e){return e.name==='AbortError'}}
 async function hash(data){const digest=await crypto.subtle.digest('SHA-256',data);return [...new Uint8Array(digest)].map(n=>n.toString(16).padStart(2,'0')).join('')}
 async function download(){
  if(job){job.abort();progress.message='已暫停，可繼續下載';showProgress();return}
  const controller=new AbortController();job=controller;progress={done:0,total:0,bytes:0,size:0,message:'正在準備離線教材…'};showProgress();
  try{
   if(!navigator.serviceWorker||!window.caches)throw Error('unsupported');
   const registration=await navigator.serviceWorker.getRegistration()||await navigator.serviceWorker.register('./sw.js');
   await Promise.race([navigator.serviceWorker.ready,new Promise((_,reject)=>setTimeout(()=>reject(Error('worker')),20000))]);
   try{await navigator.storage?.persist?.()}catch{}
   const response=await fetch('offline-assets.json?v='+VERSION,{cache:'no-store',signal:controller.signal});if(!response.ok)throw Error('manifest');const pack=await response.json();
   const stores={shell:await caches.open(pack.shellCache),content:await caches.open(pack.contentCache)};progress.total=pack.files.length;progress.size=pack.files.reduce((n,f)=>n+f.bytes,0);progress.message='';let cursor=0;
   async function worker(){while(cursor<pack.files.length&&!controller.signal.aborted){const f=pack.files[cursor++],cache=stores[f.cache],request=new Request(new URL(f.url,location.href));let cached=await cache.match(request),data;
     if(cached&&cached.headers.get('X-Wordstudy-Asset')!==f.sha256){data=await cached.arrayBuffer();if(await hash(data)!==f.sha256){cached=null;data=null}}
     if(!cached){const result=await fetch(request,{cache:'no-store',headers:{'X-Wordstudy-Offline':'1'},signal:controller.signal});if(!result.ok)throw Error('asset');data=await result.arrayBuffer();if(await hash(data)!==f.sha256)throw Error('integrity');const headers=new Headers(result.headers);headers.delete('Content-Encoding');headers.delete('Vary');headers.set('Content-Length',String(data.byteLength));headers.set('X-Wordstudy-Asset',f.sha256);await cache.put(request,new Response(data,{headers}))}
     else if(data){const headers=new Headers(cached.headers);headers.delete('Content-Encoding');headers.delete('Vary');headers.set('Content-Length',String(data.byteLength));headers.set('X-Wordstudy-Asset',f.sha256);await cache.put(request,new Response(data,{headers}))}
     progress.done++;progress.bytes+=f.bytes;showProgress();
    }}
   let firstFailure;const workers=Array.from({length:3},()=>worker().catch(e=>{firstFailure??=e;controller.abort();throw e}));await Promise.allSettled(workers);if(firstFailure)throw firstFailure;
   if(controller.signal.aborted)progress.message='已暫停，可繼續下載';else{await stores.shell.put(new Request(new URL('./offline-assets.json?v='+VERSION,location.href)),new Response(JSON.stringify(pack),{headers:{'Content-Type':'application/json'}}));progress.message='離線教材已下載完成';try{localStorage.setItem('wordnest-offline-complete',VERSION)}catch{}}
  }catch(e){controller.abort();progress.message=e.name==='QuotaExceededError'?'裝置空間不足，釋放空間後可繼續下載':e.name==='AbortError'?'已暫停，可繼續下載':e.message==='unsupported'?'這個瀏覽器不支援離線教材':'下載未完成，恢復連線後可繼續下載'}
  finally{if(job===controller)job=null;showProgress()}
 }
 function mount(){const grid=document.querySelector('.settings-grid');if(!grid||grid.querySelector('#platform-panel')||window.__wordstudyBundled||window.NativeApp)return;const panel=document.createElement('section');panel.id='platform-panel';panel.className='practice-panel';panel.innerHTML='<h2>安裝與離線</h2>'+(ios&&!standalone()?'<button data-install-ios>加入主畫面</button>':'')+'<button data-offline-download>下載離線教材</button><p class="muted" data-offline-progress></p>';grid.append(panel);panel.querySelector('[data-install-ios]')?.addEventListener('click',install);panel.querySelector('[data-offline-download]').onclick=download;showProgress();restoreCompletion()}
 window.wordstudyPlatform={ios,standalone,shareFile,install,mount};
 new MutationObserver(mount).observe(document.getElementById('wordnest'),{childList:true,subtree:true});mount();
 document.addEventListener('visibilitychange',()=>{if(document.hidden){window.wordstudyStudy?.stopSpeaking?.();window.wordstudyPauseMockAudio?.();window.speechSynthesis?.cancel()}});
})();
