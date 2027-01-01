export const GENRES=['Fantasy & Magic','Science Fiction','Adventure','Mystery','Historical Stories','Funny Stories','Real-Life Stories','Animal Stories','Fairy Tales & Myths','Poetry','Nonfiction'];
export async function household(req,env,url,me,{json}) {
 const db=env.DB, uid=me.uid, admin=me.role==='admin', now=Date.now();
 const out=(data,status=200)=>{const r=json(env,req,data,status);r.headers.set('Cache-Control','private, no-store');return r};
 const fail=(error,status=400)=>out({error},status);
 const q=(sql,...args)=>db.prepare(sql).bind(...args);
 const rows=async(sql,...args)=>(await q(sql,...args).all()).results;
 const one=(sql,...args)=>q(sql,...args).first();
 const run=(sql,...args)=>q(sql,...args).run();
 const str=(v,n=200)=>typeof v==='string'?v.trim().slice(0,n):'';
 const id=()=>crypto.randomUUID();
 const active=async(u)=>one("SELECT id,nickname,role FROM users WHERE id=? AND status='active' AND locked=0 AND role IN ('kid','parent')",u);
 if(!admin && !await active(uid))return fail('Household members only.',403);
 const p=url.pathname.slice('/api/household/'.length), post=req.method==='POST';
 if(!post&&req.method!=='GET')return fail('Method not allowed.',405);
 if(p.startsWith('admin/')&&!admin)return fail('Administrator only.',403);
 if(admin&&!p.startsWith('admin/'))return fail('Use a household member card.',403);
 let b={};if(post){try{b=await req.json();if(!b||typeof b!=='object')return fail('Invalid request.')}catch{return fail('Invalid request.')}}
 const genre=()=>GENRES.includes(b.genre)?b.genre:null;
 const credits=async(g)=>(await one("SELECT COUNT(*) n FROM author_reports WHERE user_id=? AND genre=? AND status='approved'",uid,g)).n;
 if(p==='authors'&&!post)return out({genres:GENRES,reports:await rows('SELECT * FROM author_reports WHERE user_id=? ORDER BY created_at DESC',uid),books:await rows('SELECT * FROM author_books WHERE user_id=? ORDER BY updated_at DESC',uid),shelf:await rows("SELECT id,title,genre,pen,cover,body FROM author_books WHERE status='published' ORDER BY updated_at DESC LIMIT 100")});
 if(p==='report'&&post){
  const g=genre(), title=str(b.title),author=str(b.author), body={};
  for(const k of ['summary','characters','theme','evidence','opinion']){body[k]=str(b[k],2500);if(!body[k])return fail('Please complete all five report questions.')}
  if(!g||!title||!author)return fail('Choose a genre, title and author.');
  const key=JSON.stringify([title,author].map(s=>s.normalize('NFKC').toLowerCase().replace(/[^\p{L}\p{N}]+/gu,'')));
  const r=await run("INSERT INTO author_reports(id,user_id,genre,book_key,title,author,body,created_at) VALUES(?,?,?,?,?,?,?,?) ON CONFLICT(user_id,genre,book_key) DO UPDATE SET body=excluded.body,status='pending',note='' WHERE author_reports.status='returned'",id(),uid,g,key,title,author,JSON.stringify(body),now);
  return r.meta.changes?out({ok:true}):fail('This book already has a pending or approved report in that genre.',409);
 }
 if(p==='book'&&post){
  const g=genre(),title=str(b.title),pen=str(b.pen,60),body=str(b.body,60000),outline=str(b.outline,5000),cover=['forest','ocean','plum','gold'].includes(b.cover)?b.cover:'forest';
  if(!g||!title||!pen||!body)return fail('Choose a genre, title, pen name and write your story.');
  if(await credits(g)<3)return fail('Complete three approved reports in this genre first.',403);
  if(b.submit&&(!outline||body.length<50))return fail('Add a story plan and at least 50 characters of story before submitting.');
  const status=b.submit?'pending':'draft';let bid=str(b.id,100)||id();
  const old=await one('SELECT user_id,status FROM author_books WHERE id=?',bid);
  if(old&&(old.user_id!==uid||!['draft','returned'].includes(old.status)))return fail('Book cannot be edited.',409);
  const r=await run("INSERT INTO author_books(id,user_id,genre,title,pen,cover,outline,body,status,updated_at) VALUES(?,?,?,?,?,?,?,?,?,?) ON CONFLICT(id) DO UPDATE SET genre=excluded.genre,title=excluded.title,pen=excluded.pen,cover=excluded.cover,outline=excluded.outline,body=excluded.body,status=excluded.status,note='',updated_at=excluded.updated_at WHERE author_books.user_id=excluded.user_id AND author_books.status IN ('draft','returned')",bid,uid,g,title,pen,cover,outline,body,status,now);
  return r.meta.changes?out({ok:true,id:bid}):fail('Book cannot be edited.',409);
 }
 if(p==='bank'&&!post)return out({account:!!await one('SELECT user_id FROM bank_accounts WHERE user_id=?',uid),balances:await rows('SELECT bucket, SUM(cents) cents FROM bank_ledger WHERE user_id=? GROUP BY bucket',uid),ledger:await rows('SELECT bucket,cents,kind,note,created_at FROM bank_ledger WHERE user_id=? ORDER BY created_at DESC LIMIT 100',uid),chores:await rows('SELECT * FROM household_chores WHERE user_id=? ORDER BY created_at DESC',uid)});
 if(p==='open'&&post){await db.batch([q('INSERT OR IGNORE INTO bank_accounts VALUES(?,?)',uid,now),q("INSERT OR IGNORE INTO bank_ledger VALUES(?,?,'checking',500,'opening','Welcome to Gio Bank',?)",'open:'+uid,uid,now)]);return out({ok:true});}
 if(p==='chore/submit'&&post){const r=await run("UPDATE household_chores SET status='submitted' WHERE id=? AND user_id=? AND status IN ('assigned','returned')",str(b.id),uid);return r.meta.changes?out({ok:true}):fail('Task is unavailable.',409)}
 if(p==='admin/dashboard'&&!post)return out({members:await rows("SELECT id,nickname,role FROM users WHERE status='active' AND locked=0 AND role IN ('kid','parent') ORDER BY nickname"),chores:await rows("SELECT c.*,u.nickname FROM household_chores c JOIN users u ON u.id=c.user_id WHERE c.status!='approved' ORDER BY c.created_at DESC"),reports:await rows("SELECT r.*,u.nickname FROM author_reports r JOIN users u ON u.id=r.user_id WHERE r.status='pending' ORDER BY r.created_at"),books:await rows("SELECT b.*,u.nickname FROM author_books b JOIN users u ON u.id=b.user_id WHERE b.status='pending' ORDER BY b.updated_at"),balances:await rows("SELECT u.id,u.nickname,l.bucket,SUM(l.cents) cents FROM bank_ledger l JOIN users u ON u.id=l.user_id GROUP BY u.id,l.bucket")});
 if(p==='admin/review'&&post){
  const report=b.type==='report',book=b.type==='book';if(!report&&!book)return fail('Invalid review.');
  const status=b.approve?(report?'approved':'published'):'returned';
  const r=await run("UPDATE "+(report?'author_reports':'author_books')+" SET status=?,note=? WHERE id=? AND status='pending'",status,str(b.note,1000),str(b.id));
  return r.meta.changes?out({ok:true}):fail('Already reviewed or not found.',409);
 }
 if(p==='admin/assign'&&post){
  const member=await active(str(b.user)),title=str(b.title),cents=b.cents;
  if(!member||!title||!Number.isInteger(cents)||cents<0||cents>100000)return fail('Select a member, chore and valid amount.');
  await run("INSERT INTO household_chores VALUES(?,?,?,?,?,?,'assigned',?)",id(),member.id,title,str(b.detail,1000),str(b.due,40),cents,now);return out({ok:true});
 }
 if(p==='admin/chore'&&post){
  const cid=str(b.id);
  if(!b.approve){const r=await run("UPDATE household_chores SET status='returned' WHERE id=? AND status='submitted'",cid);return r.meta.changes?out({ok:true}):fail('Not awaiting review.',409)}
  await db.batch([q("INSERT OR IGNORE INTO bank_ledger SELECT 'chore:'||c.id,c.user_id,CASE WHEN a.user_id IS NULL THEN 'cash' ELSE 'checking' END,c.cents,'chore',c.title,? FROM household_chores c LEFT JOIN bank_accounts a ON a.user_id=c.user_id WHERE c.id=? AND c.status='submitted'",now,cid),q("UPDATE household_chores SET status='approved' WHERE id=? AND status='submitted' AND EXISTS(SELECT 1 FROM bank_ledger WHERE id='chore:'||?)",cid,cid)]);
  return await one("SELECT id FROM bank_ledger WHERE id=?",'chore:'+cid)?out({ok:true}):fail('Not awaiting review.',409)
 }
 if(p==='admin/money'&&post){
  const member=await active(str(b.user)),cents=b.cents,ref=str(b.ref,100);
  if(!member||!Number.isInteger(cents)||cents<=0||cents>100000||!ref||!['allowance','cash-paid'].includes(b.kind))return fail('Invalid ledger entry.');
  const key='admin:'+ref;
  if(b.kind==='allowance')await run("INSERT OR IGNORE INTO bank_ledger SELECT ?,?,CASE WHEN EXISTS(SELECT 1 FROM bank_accounts WHERE user_id=?) THEN 'checking' ELSE 'cash' END,?,'allowance',?,?",key,member.id,member.id,cents,str(b.note)||'Allowance',now);
  else await run("INSERT OR IGNORE INTO bank_ledger SELECT ?,?,'cash',?,'cash-paid',?,? WHERE (SELECT COALESCE(SUM(cents),0) FROM bank_ledger WHERE user_id=? AND bucket='cash')>=?",key,member.id,-cents,str(b.note)||'Cash handed over',now,member.id,cents);
  const entry=await one('SELECT user_id,cents,kind FROM bank_ledger WHERE id=?',key);
  return entry&&entry.user_id===member.id&&entry.kind===b.kind&&entry.cents===(b.kind==='allowance'?cents:-cents)?out({ok:true}):fail('Insufficient cash or duplicate reference.',409);
 }
 return fail('Not found.',404);
}
