export function live(api,token,query,controls=null){
  const $=id=>controls?controls[id]:document.getElementById(id);
  const people=new Map(),mic=$('mic'),leave=$('leave'),sound=$('sound'),notice=$('notice');
  let socket,track,active=false,disposed=false;
  function status(){
    const names=Array.from(people.values(),p=>p.nick+(p.pc.connectionState==='failed'?' (audio failed)':''));
    $('presence').textContent=names.length?'Here with '+names.join(', '):'Live · You’re first here';
  }
  function drop(id){
    const p=people.get(id);
    if(!p)return;
    people.delete(id);
    p.pc.close();
    p.audio.srcObject=null;
    p.audio.remove();
  }
  function stop(){
    track?.stop();track=null;
    mic.textContent='Turn mic on';
    notice.textContent='Mic off. Direct connections can reveal your network address to other participants.';
  }
  function end(){
    active=false;
    stop();
    for(const id of people.keys())drop(id);
    mic.disabled=true;
    sound.hidden=true;
    leave.hidden=false;
    leave.textContent='Reconnect';
    $('presence').textContent='Disconnected';
    socket?.close();
  }
  function add(id,nick){
    const pc=new RTCPeerConnection({iceServers:[{urls:'stun:stun.cloudflare.com:3478'}]});
    const sender=pc.addTransceiver('audio',{direction:'sendrecv'}).sender;
    const audio=document.createElement('audio');
    audio.hidden=true;
    document.body.append(audio);
    const ws=socket;
    const send=(t,value)=>{if(ws.readyState===1)ws.send(JSON.stringify({t,to:id,value}))};
    pc.onicecandidate=e=>{if(e.candidate)send('ice',e.candidate)};
    pc.onconnectionstatechange=()=>{if(people.has(id))status()};
    pc.ontrack=e=>{
      audio.srcObject=new MediaStream([e.track]);
      audio.play().catch(()=>{if(people.has(id))sound.hidden=false});
    };
    if(track)sender.replaceTrack(track).catch(end);
    people.set(id,{nick,pc,sender,audio,send,ice:[]});
    status();
  }
  async function handle(m){
    if(m.t==='welcome'){
      mic.disabled=false;
      leave.hidden=false;
      leave.textContent='Leave audio';
      status();
      for(const p of m.peers)add(p.id,p.nick);
      return;
    }
    if(m.t==='leave'){drop(m.id);status();return;}
    if(m.t==='enter')add(m.id,m.nick);
    const p=people.get(m.id);
    if(!p)return;
    const {pc,send,ice}=p;
    if(m.t==='enter'){
      await pc.setLocalDescription(await pc.createOffer());
      send('offer',pc.localDescription);
    }else if(m.t==='ice'){
      if(!pc.remoteDescription)ice.push(m.value);
      else await pc.addIceCandidate(m.value);
    }else{
      await pc.setRemoteDescription({type:m.t,sdp:m.value.sdp});
      if(m.t==='offer'){
        await pc.setLocalDescription(await pc.createAnswer());
        send('answer',pc.localDescription);
      }
      for(const c of ice.splice(0))await pc.addIceCandidate(c);
    }
  }
  function join(){
    if(disposed)return;
    active=true;
    leave.hidden=true;
    $('presence').textContent='Connecting…';
    const ws=socket=new WebSocket(api.replace(/^http/,'ws')+'/api/lounge/live'+query,['gio-live',token]);
    let queue=Promise.resolve();
    ws.onmessage=e=>{queue=queue.then(()=>{if(active&&socket===ws)return handle(JSON.parse(e.data))}).catch(()=>{if(socket===ws)end()})};
    ws.onclose=e=>{if(socket===ws&&active){end();$('presence').textContent=e.code===1008?'Room full':'Audio unavailable'}};
  }
  leave.onclick=()=>active?end():join();
  sound.onclick=()=>{
    sound.hidden=true;
    for(const p of people.values())p.audio.play().catch(()=>sound.hidden=false);
  };
  mic.onclick=async()=>{
    if(track){stop();return;}
    const ws=socket;
    mic.disabled=true;
    try{
      const stream=await navigator.mediaDevices.getUserMedia({audio:{echoCancellation:true,noiseSuppression:false,autoGainControl:false}});
      if(!active||socket!==ws){stream.getTracks().forEach(t=>t.stop());return;}
      track=stream.getAudioTracks()[0];
      track.onended=stop;
      await Promise.all(Array.from(people.values(),p=>p.sender.replaceTrack(track)));
      mic.textContent='Mute';
      notice.textContent='Mic live for everyone here and new arrivals. Use headphones.';
    }catch{stop();notice.textContent='Could not start microphone. Check browser permissions.'}
    finally{mic.disabled=!active;}
  };
  window.addEventListener('pagehide',end);
  join();
  return {dispose(){disposed=true;end();window.removeEventListener('pagehide',end)}};
}
