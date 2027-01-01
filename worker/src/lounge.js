// A separate DO name containing ":" cannot be reached via /api/room/<name>.
export async function eligible(env, me, family=false) {
  if (me.role === 'admin') return true;
  if (!(family && me.role==='kid') && me.role !== 'parent' && !(me.role === 'guest' &&
      ((family ? env.LOUNGE_FAMILY_GUEST_IDS : env.LOUNGE_ADULT_GUEST_IDS) || '').split(',').map(x=>x.trim()).includes(me.uid))) return false;
  const u = await env.DB.prepare('SELECT role,status,expires_at FROM users WHERE id=?').bind(me.uid).first();
  return u?.role === me.role && u.status === 'active' && (!u.expires_at || u.expires_at > Date.now());
}

export function connect(room, user) {
  const pair = new WebSocketPair();
  const [client, socket] = Object.values(pair);
  socket.accept();
  const response = new Response(null, {status:101, webSocket:client, headers:{'Sec-WebSocket-Protocol':'gio-live'}});
  const peers = room.peers;
  if (peers.size >= 6) { socket.close(1008,'Full'); return response; }
  const id = crypto.randomUUID();
  function send(s, data) { try { s.send(JSON.stringify(data)); } catch {} }
  function announce(t) { for (const s of peers.keys()) send(s,{t,id,nick:user.nick}); }
  send(socket,{t:'welcome', peers:Array.from(peers.values())});
  announce('enter');
  peers.set(socket,{id,nick:user.nick});
  let count=0, since=Date.now(), checking=false;
  const timer=setInterval(async()=>{
    if(checking) return;
    checking=true;
    try {
      if(user.exp*1000<=Date.now() || !await eligible(room.env,user,user.family)) leave();
    } catch { leave(); }
    finally { checking=false; }
  },60000);
  function leave(){
    if(!peers.delete(socket)) return;
    clearInterval(timer);
    announce('leave');
    try { socket.close(1000); } catch {}
  }
  socket.addEventListener('close',leave);
  socket.addEventListener('error',leave);
  socket.addEventListener('message',({data})=>{
    if(!peers.has(socket)||typeof data!=='string'||data.length>32768) return;
    if(Date.now()-since>1000){count=0;since=Date.now();}
    if(++count>80) return;
    let m;
    try {m=JSON.parse(data);} catch {return;}
    if(!['offer','answer','ice'].includes(m?.t)) return;
    for(const [s,p] of peers) if(p.id===m.to && s!==socket) send(s,{t:m.t,id,value:m.value});
  });
  return response;
}
