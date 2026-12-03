(()=>{'use strict';
 const e=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));let dialog;
 const link=r=>`<a href="${e(r.url)}" target="_blank" rel="noopener">${e(r.title)}</a>`;
 function unique(rows){return [...new Map(rows.filter(r=>r.url).map(r=>[r.url,r])).values()]}
 function open(){
  if(dialog?.open)return;dialog=document.createElement('dialog');dialog.className='source-dialog';dialog.setAttribute('aria-label','教材來源與授權');
  dialog.innerHTML='<header><h2>教材來源與授權</h2><button aria-label="關閉來源與授權">×</button></header><div class="source-info-body"></div>';document.body.append(dialog);dialog.querySelector('header button').onclick=()=>dialog.close();dialog.onclose=()=>{dialog.remove();dialog=null};
  const cat=window.wordstudyCatalog,courseRefs=unique((cat?.courses||[]).flatMap(c=>(c.grading?.sources||[]).concat(c.references|| (c.source?[{title:c.family==='gsat'?'大考中心參考詞彙表':c.title+'來源',url:c.source}]:[])))),examRefs=unique((cat?.examFamilies||[]).flatMap(f=>f.official||[]));
  const books=window.wordstudyTextbooks||[];
  dialog.querySelector('.source-info-body').innerHTML=`<section><h3>單字與字典</h3><p>高中詞彙採大考中心參考詞彙表；其他課程的選字與分級依下列資料整理。中文釋義取自 ECDICT，經繁體轉換；部分詞義依語境使用。</p>${courseRefs.map(link).join('')}${link({title:'ECDICT 字典',url:'https://github.com/skywind3000/ECDICT'})}</section><section><h3>試題與教材</h3>${unique(books.map(p=>({title:p.sourceTitle+' — '+p.author,url:p.sourceUrl}))).map(link).join('')}<p>教材題依使用者提供的題本整理。教材卷的語音依書中逐字稿合成；自編練習另列，未作官方難度或分數校準。原題、文章與書頁的著作權屬原權利人。</p>${examRefs.map(link).join('')}</section><section><h3>練習與資料</h3><p>單字連續答對三次列為已熟悉。口說錄音保存在原裝置；文字答案、星號與練習紀錄依帳號設定同步。寫作、口說採自評；托福自編卷為固定題組。</p></section><section><h3>來源與授權文件</h3>${['COURSE-COVERAGE-SOURCES.txt','ECDICT-LICENSE.txt','LEXICON-SOURCES.txt','TEXTBOOK-LEVELS-SOURCES.txt','FREQUENCY-SOURCES.txt','IELTS-CORPUS-LICENSE.txt'].map(f=>`<details><summary>${e({'COURSE-COVERAGE-SOURCES.txt':'各考試字表核對紀錄','ECDICT-LICENSE.txt':'ECDICT 開源授權','LEXICON-SOURCES.txt':'字典資料來源','TEXTBOOK-LEVELS-SOURCES.txt':'課程分級依據','FREQUENCY-SOURCES.txt':'歷史語料與統計範圍','IELTS-CORPUS-LICENSE.txt':'雅思語料授權'}[f])}</summary><pre data-source-file="${f}"></pre></details>`).join('')}</section>`;
  dialog.querySelectorAll('[data-source-file]').forEach(el=>el.closest('details').addEventListener('toggle',async()=>{if(!el.closest('details').open||el.dataset.loaded)return;el.textContent='載入中…';try{const response=await fetch(el.dataset.sourceFile);if(!response.ok)throw Error();el.textContent=await response.text();el.dataset.loaded='true'}catch{el.textContent='文件暫時無法載入'}}));
  dialog.showModal();
 }
 window.wordstudySources={open};
})();
