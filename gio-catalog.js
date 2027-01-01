/* Public-domain catalog; download one complete edition on demand. */
(function(){
'use strict';
const src=new URL('catalog-data.mjs',document.currentScript.src).href;
let listing;
function list(){return listing||(listing=import(src).then(m=>m.default))}
function scope(){try{const t=sessionStorage.getItem('gio_token')||'';return t?'card-'+JSON.parse(atob(t.split('.')[0].replace(/-/g,'+').replace(/_/g,'/'))).uid:'guest'}catch{return 'session'}}
function parse(meta,text){
 const chapters=[];let current={t:'Opening',p:[]};let count=0;
 function flush(){if(current.p.length)chapters.push(current)}
 for(const raw of text.split(/\n\s*\n/)){
  const s=raw.replace(/\s+/g,' ').trim();if(!s)continue;
  if(/^chapter\s+(?:[ivxlcdm]+|\d+|one|two|three|four|five|six|seven|eight|nine|ten)\b/i.test(s)&&s.length<100){flush();current={t:s,p:[]};continue}
  const words=s.split(' ');for(let i=0;i<words.length;i+=100){current.p.push(words.slice(i,i+100).join(' '));count+=Math.min(100,words.length-i)}
  if(current.p.length>=100){flush();current={t:'Continued',p:[]}}
 }
 flush();if(!chapters.length)throw Error('This edition is empty.');
 const candidates=[];chapters.forEach((c,ci)=>c.p.forEach((p,pi)=>{if(p.length>80)candidates.push({p,ci,pi})}));
 if(!candidates.length)candidates.push({p:chapters[0].p[0],ci:0,pi:0});
 const quiz=[];for(let i=0;i<Math.min(5,candidates.length);i++){
 const {p,ci,pi}=candidates[Math.floor(i*candidates.length/Math.min(5,candidates.length))];
 const words=p.match(/[A-Za-z][A-Za-z'-]{5,}/g)||p.split(/\s+/);const correct=words[Math.floor(words.length/2)];if(!correct)continue;
 const pos=p.indexOf(correct),snippet=p.slice(Math.max(0,pos-55),pos)+'____'+p.slice(pos+correct.length,pos+correct.length+55);
 const others=[...new Set(words.filter(w=>w.toLowerCase()!==correct.toLowerCase()))].slice(0,3);if(!others.length)others.push('unknown');
 const o=[...others];const a=i%(o.length+1);o.splice(a,0,correct);quiz.push({q:'Complete the quotation from the book: “…'+snippet+'…”',o,a,c:[ci,pi]});
 }
 return {t:meta.title,author:meta.author||'Unknown author',pgId:meta.id,source:'https://www.gutenberg.org/ebooks/'+meta.id,year:'Public domain',genre:meta.genre,level:'Average',age:8,mins:Math.max(1,Math.ceil(count/180)),blurb:meta.guide+' · Complete public-domain edition',ch:chapters,quiz};
}
async function load(id){if(window.GioAuth?.ready)await GioAuth.ready;
 const token=window.GioAuth?.token||sessionStorage.getItem('gio_token');if(!token)throw Error('Sign in to Gio’s Library first.');
 const base=(window.GIO_CONFIG?.api||'').replace(/\/$/,'');const r=await fetch(base+'/api/library/book/'+encodeURIComponent(id),{headers:{Authorization:'Bearer '+token}});const d=await r.json();if(!r.ok||!d.book||!d.text)throw Error(d.error||'This edition could not be loaded. Please retry.');return parse(d.book,d.text);
}
window.GioCatalog={list,load,parse,scope};
})();