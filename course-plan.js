(()=>{'use strict';
const bands=[{id:0,name:'基礎入門',description:'先掌握生活、學習與職場基礎字'},{id:1,name:'核心常用',description:'補齊教材中的核心學習詞彙'},{id:2,name:'進階應用',description:'加強抽象概念與專業閱讀詞彙'},{id:3,name:'延伸生僻',description:'深入高階與延伸詞彙，依需求補強'}];
const cache=new WeakMap();
const letter=w=>(w.normalize('NFKD').replace(/[^A-Za-z]/g,'')[0]||'#').toUpperCase();
const hasBands=c=>c.grading?.kind==='textbook-levels';
function get(c){
 if(cache.has(c))return cache.get(c);const groups=new Map(),units=[];
 c.words.forEach((w,i)=>{const b=hasBands(c)?Math.max(0,Math.min(3,Number(w.studyBand)||0)):0,l=letter(w.term),k=b+':'+l;if(!groups.has(k))groups.set(k,[]);groups.get(k).push(i)});
 for(const [key,indices]of [...groups].sort(([a],[b])=>a.localeCompare(b))){
  const [band,l]=key.split(':');indices.sort((a,b)=>c.words[a].term.localeCompare(c.words[b].term,'en',{sensitivity:'base'})||a-b);
  // Aim for 50; distribute a short tail across its neighbours instead of creating a tiny unit.
  const count=Math.max(1,Math.round(indices.length/50));
  for(let p=0;p<count;p++){const start=Math.round(p*indices.length/count),end=Math.round((p+1)*indices.length/count);units.push({key:'level'+band+'-'+l+'-v3-'+(p+1),band:Number(band),letter:l,part:p+1,indices:indices.slice(start,end)})}
 }
 const plan={units,hasBands:hasBands(c)};cache.set(c,plan);return plan;
}
const origin=(c,i)=>({set:'course:'+c.id+':'+Math.floor(i/40),card:'cw'+i});
const cards=(c,unit)=>unit.indices.map(i=>({...c.words[i],id:'cw'+i,sourceSet:origin(c,i).set,sourceCard:origin(c,i).card}));
window.wordstudyCoursePlan={bands,bandsFor:c=>c.grading?.bands||bands,get,letter,origin,cards};
})();
