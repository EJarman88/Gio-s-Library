import catalog from '../../catalog-data.mjs';
// The client can request only the selected public-domain edition IDs, never arbitrary URLs.
const editions=new Map(catalog.map(b=>[b.id,b]));
export const lookup=id=>editions.get(Number(id));
export function paths(id){
 const n=String(id),dir=(n.length===1?'0':n.slice(0,-1).split('').join('/'))+'/'+n;
 return ['https://mirror.cs.odu.edu/gutenberg-epub/'+n+'/pg'+n+'.txt',
 'https://gutenberg.pglaf.org/cache/epub/'+n+'/pg'+n+'.txt',
 'https://gutenberg.pglaf.org/'+dir+'/'+n+'-0.txt',
 'https://gutenberg.pglaf.org/'+dir+'/'+n+'.txt'];
}
export function extract(raw){
 const text=raw.replace(/^\uFEFF/,'').replace(/\r\n?/g,'\n');
 const start=/^\*{3}\s*START OF (?:THE|THIS) PROJECT GUTENBERG EBOOK[^\n]*\*{3}[ \t]*$/im.exec(text);
 const end=/^\*{3}\s*END OF (?:THE|THIS) PROJECT GUTENBERG EBOOK[^\n]*\*{3}[ \t]*$/im.exec(text);
 if(!start||!end||end.index<=start.index+start[0].length)throw Error('Incomplete or unrecognized edition');
 const header=text.slice(0,start.index);
 if(/copyrighted work|copyrighted in the united states|copyrighted\. read|permission of the copyright holder/i.test(header))throw Error('Edition rights require review');
 const body=text.slice(start.index+start[0].length,end.index).trim();
 if(body.length<80||/<html[\s>]/i.test(body.slice(0,300)))throw Error('Incomplete text');
 return body;
}
async function limited(res){
 const length=Number(res.headers.get('Content-Length')||0);if(length>8*1024*1024)throw Error('Edition exceeds reader limit');
 const reader=res.body?.getReader();if(!reader)throw Error('Empty mirror response');
 let chunks=[],size=0;while(true){const {done,value}=await reader.read();if(done)break;size+=value.length;if(size>8*1024*1024){await reader.cancel();throw Error('Edition exceeds reader limit')}chunks.push(value)}
 const all=new Uint8Array(size);let pos=0;for(const c of chunks){all.set(c,pos);pos+=c.length}return new TextDecoder('utf-8',{fatal:true}).decode(all);
}
export async function getText(id,fetcher=fetch){
 if(!lookup(id))throw Error('Unknown edition');
 for(const url of paths(id)){try{
  const ac=new AbortController(),timer=setTimeout(()=>ac.abort(),6500);
  try{const res=await fetcher(url,{signal:ac.signal,redirect:'error',headers:{Accept:'text/plain'}});
   if(!res.ok)continue;const text=extract(await limited(res));return text;
  }finally{clearTimeout(timer)}
 }catch{}}
 throw Error('This edition is temporarily unavailable from the text mirrors.');
}
export async function library(req,env,url,me,{json,err}){
 const m=/^\/api\/library\/book\/([1-9]\d{0,6})$/.exec(url.pathname);
 if(!m||req.method!=='GET')return err(env,req,'Unknown library route.',404);
 const book=lookup(m[1]);if(!book)return err(env,req,'Book not found.',404);
 if(me.role!=='admin'){
  const u=await env.DB.prepare('SELECT status,role,expires_at FROM users WHERE id=?').bind(me.uid).first();
  if(!u||u.status!=='active'||u.role!==me.role||(u.expires_at&&u.expires_at<Date.now()))return err(env,req,'An active library card is required.',403);
 }
 const key=new Request('https://gio-library-cache.invalid/book/v1/'+book.id);
 try{
  const cached=typeof caches!=='undefined'?await caches.default.match(key):null;
  if(cached){const data=await cached.json();return json(env,req,data)}
 }catch{}
 try{const text=await getText(book.id);const data={book,text,source:'https://www.gutenberg.org/ebooks/'+book.id};
  try{if(typeof caches!=='undefined')await caches.default.put(key,new Response(JSON.stringify(data),{headers:{'Content-Type':'application/json','Cache-Control':'public, max-age=604800'}}))}catch{}
  return json(env,req,data);
 }catch(e){return err(env,req,e.message,503)}
}
