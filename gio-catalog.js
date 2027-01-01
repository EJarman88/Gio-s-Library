/* Public-domain catalog; download one complete edition on demand. */
(function(){
'use strict';
const src=new URL('catalog-data.mjs',document.currentScript.src).href;
let listing,attempt=0;
function list(){return listing||(listing=import(attempt?src+'?retry='+attempt:src).then(m=>m.default).catch(e=>{listing=null;attempt++;throw e}))}
function scope(){try{const t=window.GioAuth?.token||sessionStorage.getItem('gio_token')||'';const u=t?JSON.parse(atob(t.split('.')[0].replace(/-/g,'+').replace(/_/g,'/'))).uid:null;return u!=null?'card-'+u:'guest'}catch{return 'session'}}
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
const picks={
  12:['Magic & adventure','Alice steps through a mirror into a world of riddles, strange creatures and living chess pieces.'],
  16:['Magic & adventure','Fly to Neverland with Wendy, her brothers and a boy who refuses to grow up.'],
  45:['Friendship & growing up','Imaginative Anne arrives at Green Gables and finds a place to belong.'],
  54:['Magic & adventure','Travel through Oz with Tip and a remarkable group of companions.'],
  57:['Magic & adventure','A young man discovers a mysterious lamp with extraordinary powers.'],
  113:['Friendship & growing up','Mary discovers a locked, neglected garden and begins to change her own world.'],
  120:['Magic & adventure','Jim Hawkins follows a treasure map into a dangerous pirate adventure.'],
  136:['Short pieces & poems','A collection of poems about childhood, imagination and everyday discoveries.'],
  146:['Friendship & growing up','Sara uses imagination and kindness to endure a difficult change in her fortunes.'],
  271:['Animals & nature','A horse tells his own life story and encounters both kindness and cruelty.'],
  289:['Animals & nature','Mole, Rat, Badger and Toad find friendship and adventure along the river.'],
  500:['Magic & adventure','A wooden puppet learns lessons about choices and growing up.'],
  503:['Short pieces & poems','A collection of traditional fairy tales to enjoy one at a time.'],
  514:['Friendship & growing up','Four sisters grow up, pursue dreams and care for one another.'],
  572:['Animals & nature','A collection of Beatrix Potter’s animal stories.'],
  582:['Short pieces & poems','Stories about Beatrix Potter’s animals and their adventures.'],
  1597:['Short pieces & poems','Classic fairy tales by Hans Christian Andersen. Some are sad or frightening.'],
  2441:['Animals & nature','Meet woodland animals and learn about their habits through a story.'],
  3074:['Animals & nature','Explore the world of birds through Peter Rabbit’s conversations.'],
  4324:['Short pieces & poems','A collection of traditional fables, suitable for reading one at a time.'],
  409:['Black voices','Poems by Phillis Wheatley, an important early American poet.'],
  679:['Black voices','Poetry by Frances Ellen Watkins Harper, writer and abolitionist.'],
  17884:['Black voices','Poems by James Weldon Johnson, including reflections on Black American history.'],
  18338:['Black voices','A collection of poems by Paul Laurence Dunbar.'],
  23:['Black voices','Frederick Douglass’s account of enslavement and his struggle for freedom. Older readers.'],
  408:['Black voices','W. E. B. Du Bois examines race, history and life in America. Older readers.']
};
const themes=['Magic & adventure','Friendship & growing up','Animals & nature','Short pieces & poems','Black voices'];
function pickInfo(id){return picks[id]||null}
function normalize(s){return String(s||'').normalize('NFKD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/[^a-z0-9]+/g,' ').trim()}
function filter(rows,genre,query='',sort='title',initial=''){
 const tokens=normalize(query).split(' ').filter(Boolean);
 const matches=rows.filter(b=>{const label=sort==='author'?b.author:b.title;const text=normalize(b.title+' '+b.author+' '+b.genre+' '+(picks[b.id]?.join(' ')||''));return (genre==='All'||genre===b.genre||picks[b.id]?.[0]===genre)&&tokens.every(t=>text.includes(t))&&(!initial||initial.includes(normalize(label).charAt(0).toUpperCase()||'#'))});
 return matches.sort((a,b)=>sort==='author'?a.author.localeCompare(b.author)||a.title.localeCompare(b.title):a.title.localeCompare(b.title));
}
function genreForShelf(id){return Object.keys(sections).find(g=>sections[g].includes(id))}
function chooseHit(hits,challenge=false,maxDistance=Infinity){
 const visible=hits.filter(h=>h.distance<=maxDistance&&(!challenge||!['catalogVolume','catalogShelf'].includes(h.object.userData.kind))&&(()=>{for(let p=h.object;p;p=p.parent)if(p.visible===false)return false;return true})());
 const first=visible[0];if(!first)return null;
 if(first.object.userData.kind==='case'&&!challenge){
 const spine=visible.find(h=>h.object.userData.kind==='catalogVolume'&&Number.isInteger(h.instanceId)&&h.object.parent===first.object.parent&&h.distance<=first.distance+.25);
 if(spine)return spine;
 }
 return first;
}
function bookKey(b){return b.pgId?'pg:'+b.pgId:'b:'+b.t}
const bag={
 list(){try{const items=JSON.parse(localStorage.getItem('gio_bookbag_v1_'+scope())||'[]');return Array.isArray(items)?items.filter(x=>x&&typeof x.key==='string'&&typeof x.title==='string').slice(0,3):[]}catch{return []}},
 has(key){return this.list().some(x=>x.key===key)},
 add(item){const a=this.list();if(!item||typeof item.key!=='string'||! /^(pg:\d+|b:.+|story:.+)$/.test(item.key)||!item.title)return 'invalid';if(a.some(x=>x.key===item.key))return 'already';if(a.length>=3)return 'full';try{localStorage.setItem('gio_bookbag_v1_'+scope(),JSON.stringify([...a,{key:item.key,title:String(item.title),author:String(item.author||'')}]));return 'added'}catch{return 'error'}},
 remove(key){try{localStorage.setItem('gio_bookbag_v1_'+scope(),JSON.stringify(this.list().filter(x=>x.key!==key)));return true}catch{return false}}
};
// Physical shelf assignments; each catalog record belongs to exactly one genre.
const sections={'Children & family':['c2','f3'],'Black authors':['voices'],'Adventure & mystery':['f2'],'Fantasy & science fiction':['f1'],'Nature & science':['d5','d6'],'History & biographies':['d9'],'Poetry & plays':['d8'],'Classics & literature':['c1']};
function shelfAssignments(rows){const result={};for(const [genre,ids] of Object.entries(sections)){const books=filter(rows,genre);ids.forEach((id,i)=>result[id]=books.slice(Math.floor(i*books.length/ids.length),Math.floor((i+1)*books.length/ids.length)));}return result;}
window.GioCatalog={list,load,parse,scope,bookKey,bag,filter,pickInfo,themes,sections,shelfAssignments,genreForShelf,chooseHit};
})();