// Lightweight local VR practice. No wagering, alcohol consumption or network state.
export function saloonGames(T,scene,layout,announce){
  const V=(x=0,y=0,z=0)=>new T.Vector3(x,y,z),mat=c=>new T.MeshLambertMaterial({color:c});
  const sphere=new T.SphereGeometry(1,14,10);
  function mesh(g,c,x,y,z,parent=scene){const m=new T.Mesh(g,mat(c));m.position.set(x,y,z);parent.add(m);return m}
  function ball(r,c,x,y,z){const m=mesh(sphere,c,x,y,z);m.scale.setScalar(r);return m}
  function tool(id,home,make){const root=new T.Group();root.position.copy(home);scene.add(root);make(root);return{id,home,root}}
  const poolCue=tool('pool',V(-4.95,1.13,.2),g=>{mesh(new T.CylinderGeometry(.017,.023,1.05,12),0xc29462,0,0,-.47,g).rotation.x=Math.PI/2;mesh(new T.CylinderGeometry(.016,.016,.13,12),0x28796a,0,0,-.98,g).rotation.x=Math.PI/2});
  const paddle=tool('pong',V(-5.15,1,5.9),g=>{mesh(new T.CylinderGeometry(.115,.115,.028,20),0xa53e43,0,0,-.14,g).rotation.x=Math.PI/2;mesh(new T.BoxGeometry(.045,.03,.16),0xca965b,0,0,.01,g)});
  const dart=tool('darts',V(-7.6,1.12,-7.05),g=>{mesh(new T.CylinderGeometry(.012,.018,.18,12),0xc9a563,0,0,-.08,g).rotation.x=-Math.PI/2;mesh(new T.BoxGeometry(.08,.018,.07),0x8d343e,0,0,.035,g)});
  const cupBall=tool('cups',V(-5.15,.97,-3.9),g=>{const b=mesh(sphere,0xfff5df,0,0,0,g);b.scale.setScalar(.036)});
  const mic=tool('mic',V(4.6,1.74,-8.25),g=>{mesh(new T.CylinderGeometry(.047,.035,.23,16),0x25262b,0,0,0,g).rotation.x=Math.PI/2;const b=mesh(sphere,0xbab6b0,0,0,-.115,g);b.scale.set(.065,.065,.075)});
  const tools=[poolCue,paddle,dart,cupBall,mic],scores={pool:0,pong:0,darts:0,cups:0};
  const boards={};
  for(const [id,x,y,z] of [['pool',-6.8,2.28,.2],['pong',-6.8,2.28,5.9],['darts',-7.6,3.15,-10.5],['cups',-6.8,2.28,-3.9]]){
    const c=document.createElement('canvas');c.width=512;c.height=128;const ctx=c.getContext('2d'),tex=new T.CanvasTexture(c);tex.encoding=T.sRGBEncoding;
    const board=new T.Mesh(new T.PlaneGeometry(1.8,.45),new T.MeshBasicMaterial({map:tex,side:T.DoubleSide}));board.position.set(x,y,z);scene.add(board);boards[id]={ctx,tex};
  }
  function score(id,msg){const b=boards[id];if(b){const c=b.ctx;c.fillStyle='#281d18';c.fillRect(0,0,512,128);c.textAlign='center';c.fillStyle='#ffdfa0';c.font='bold 34px Georgia';c.fillText(msg,256,76,490);b.tex.needsUpdate=true}announce(msg)}
  function updateScore(id){score(id,{pool:'Pocketed '+scores.pool+' / 6',pong:'Rally '+scores.pong,darts:'Darts '+scores.darts+' points',cups:'Cups '+scores.cups+' / 6'}[id])}
  const holes=[-8.13,-6.8,-5.47].flatMap(x=>[-.51,.91].map(z=>V(x,1.07,z)));
  for(const p of holes){const m=mesh(new T.CircleGeometry(.093,18),0x151318,p.x,p.y,p.z);m.rotation.x=-Math.PI/2}
  let balls=[],poolMoving=false;
  function resetPool(){
    for(const b of balls)scene.remove(b.mesh);balls=[];scores.pool=0;poolMoving=false;
    function add(x,z,c){balls.push({mesh:ball(.057,c,x,1.135,z),u:V(),off:false})}
    add(-5.85,.2,0xfff8df);
    for(let i=0;i<3;i++)for(let j=0;j<=i;j++)add(-7.15-i*.12,.2+(j-i/2)*.12,[0xe5ae37,0xb6434c,0x4c79aa][i]);
    updateScore('pool')
  }
  function poolShot(dir,power=1.7){
    if(poolMoving||balls[0].off||scores.pool===6)return false;
    const v=dir.clone();v.y=0;if(v.lengthSq()<.01)return false;balls[0].u.copy(v.normalize().multiplyScalar(Math.min(3.2,Math.max(.6,power))));poolMoving=true;return true
  }
  function poolTick(dt){
    if(!poolMoving)return;
    for(const b of balls){if(b.off)continue;const p=b.mesh.position;p.addScaledVector(b.u,dt);
      if(holes.some(h=>Math.hypot(h.x-p.x,h.z-p.z)<.095)){b.off=true;b.mesh.visible=false;b.u.set(0,0,0);if(b!==balls[0]){scores.pool++;updateScore('pool')}continue}
      if(p.x<-8.11||p.x>-5.49){p.x=Math.max(-8.11,Math.min(-5.49,p.x));b.u.x*=-.85}
      if(p.z<-.49||p.z>.89){p.z=Math.max(-.49,Math.min(.89,p.z));b.u.z*=-.85}
      b.u.multiplyScalar(Math.exp(-1.6*dt))
    }
    for(let i=0;i<balls.length;i++)for(let j=i+1;j<balls.length;j++){
      const a=balls[i],b=balls[j];if(a.off||b.off)continue;const n=b.mesh.position.clone().sub(a.mesh.position),d=n.length();if(d<=.001||d>=.114)continue;n.multiplyScalar(1/d);const k=Math.max(0,a.u.clone().sub(b.u).dot(n));a.u.addScaledVector(n,-k);b.u.addScaledVector(n,k);a.mesh.position.addScaledVector(n,-(.114-d)/2);b.mesh.position.addScaledVector(n,(.114-d)/2)
    }
    if(!balls.some(b=>b.u.length()>.025)){poolMoving=false;for(const b of balls)b.u.set(0,0,0);if(balls[0].off){let z=.2;for(let i=0;i<7;i++){if(!balls.slice(1).some(b=>!b.off&&Math.hypot(b.mesh.position.x+5.85,b.mesh.position.z-z)<.12))break;z+=.10}balls[0].mesh.position.set(-5.85,1.135,Math.min(.80,z));balls[0].off=false;balls[0].mesh.visible=true}}
  }
  const ping=ball(.029,0xfff7e4,-6.8,1.05,5.9);let pongU=V(),pongActive=false,pongCool=0;
  function serve(){if(pongActive)return;ping.position.set(-7.75,1.10,5.9);pongU.set(1.7,.65,(Math.random()-.5)*.4);pongActive=true;scores.pong=0;updateScore('pong')}
  function pongTick(dt){
    if(!pongActive)return;const p=ping.position;p.addScaledVector(pongU,dt);pongU.y-=3.2*dt;pongCool=Math.max(0,pongCool-dt);
    if(p.y<.86&&p.x>-8.16&&p.x<-5.43&&Math.abs(p.z-5.9)<.76){p.y=.86;pongU.y=Math.max(1.05,Math.abs(pongU.y)*.82)}
    if(p.x<-8.0&&pongU.x<0){pongU.x=1.7;pongU.y=.9;pongU.z=(5.9-p.z)*.6}
    if(p.x>-4.9||p.y<.55||Math.abs(p.z-5.9)>1.0){pongActive=false;ping.position.set(-6.8,1.05,5.9);score('pong','Rally '+scores.pong+' • Grip paddle, trigger to serve')}
  }
  const cups=[];for(let row=0;row<3;row++)for(let j=0;j<=row;j++){
    const p=V(-7.23-row*.16,.91,-3.9+(j-row/2)*.18);
    const a=mesh(new T.CylinderGeometry(.078,.052,.15,16,1,true),0xa6383c,p.x,p.y,p.z);a.material.side=T.DoubleSide;
    const rim=mesh(new T.TorusGeometry(.076,.008,8,18),0xf1d8ca,p.x,p.y+.075,p.z);rim.rotation.x=Math.PI/2;
    cups.push({p,a,rim,hit:false})
  }
  function resetCups(){scores.cups=0;for(const c of cups){c.hit=false;c.a.visible=c.rim.visible=true}updateScore('cups')}
  const dartsNumbers=[20,1,18,4,13,6,10,15,2,17,3,19,7,16,8,11,14,9,12,5];
  let projectiles=[],dartCount=0,held=null;
  const vector=V(),q=new T.Quaternion();
  function dropTool(t){scene.attach(t.root);t.root.position.copy(t.home);t.root.quaternion.identity()}
  function heading(ctrl){return V(0,0,-1).applyQuaternion(ctrl.getWorldQuaternion(new T.Quaternion())).normalize()}
  function near(t,p){return t.root.getWorldPosition(V()).distanceTo(p)<.65}
  function grab(ctrl){
    if(held)return false;ctrl.updateWorldMatrix(true,false);const p=ctrl.getWorldPosition(V()),direction=heading(ctrl);let t=tools.filter(t=>near(t,p)).sort((a,b)=>a.root.getWorldPosition(V()).distanceTo(p)-b.root.getWorldPosition(V()).distanceTo(p))[0];
    if(!t){const ray=new T.Ray(p,direction);t=tools.map(t=>({t,pt:t.root.getWorldPosition(V())})).filter(v=>v.pt.distanceTo(p)<=2&&v.pt.clone().sub(p).dot(direction)>0&&ray.distanceToPoint(v.pt)<.35).sort((a,b)=>a.pt.distanceTo(p)-b.pt.distanceTo(p))[0]?.t;}if(!t)return false;
    ctrl.attach(t.root);t.root.position.set(0,-.04,-.11);t.root.quaternion.identity();held={t,ctrl,prev:p.clone(),velocity:V(),ready:false,fired:false};
    announce({pool:'Grip cue • gently tap the white ball, or point and trigger',pong:'Grip paddle • trigger to serve, swing at the ball',darts:'Aim at board, move gently and release grip',cups:'Toss toward cups, or aim and trigger',mic:'Microphone prop • voice uses the separate deliberate mic control'}[t.id]);return true
  }
  function shootDart(h,assist){
    if(dartCount>=9){dartCount=0;scores.darts=0;updateScore('darts')}
    const p=h.t.root.getWorldPosition(V()),v=assist||h.velocity.length()<.7?heading(h.ctrl):h.velocity.clone().normalize();
    if(v.z>-.10){score('darts','Aim toward the dartboard');return}
    const t=(-10.49-p.z)/v.z;if(t<.1||t>8)return;
    const end=p.clone().addScaledVector(v,t);if(!assist)end.y-=Math.min(.27,t*.05);
    const dx=end.x+7.6,dy=end.y-1.75,r=Math.hypot(dx,dy),n=dartsNumbers[(Math.round(Math.atan2(dx,dy)/(Math.PI/10))+20)%20];
    const value=r>.45?0:r<.032?50:r<.065?25:n*(r>.41?2:r>.22&&r<.26?3:1);
    const target=end.clone();target.x=Math.max(-8.22,Math.min(-6.98,target.x));target.y=Math.max(1.1,Math.min(2.4,target.y));
    const b=ball(.027,0xe0bc6a,p.x,p.y,p.z);projectiles.push({mesh:b,start:p,end:target,t:0,duration:.38,arc:.06,finish:()=>{scores.darts+=value;dartCount++;score('darts',dartCount+' / 9 • '+scores.darts+' points (+'+value+')')}});
  }
  function shootCup(h,assist){
    const p=h.t.root.getWorldPosition(V()),v=assist?heading(h.ctrl):h.velocity.clone();
    let end,hit=null;
    if(assist){if(v.x>-.1)return;const k=(-7.45-p.x)/v.x;if(k<0||k>6)return;end=p.clone().addScaledVector(v,k);if(Math.abs(end.y-.99)<.65)hit=cups.filter(c=>!c.hit).sort((a,b)=>Math.hypot(a.p.x-end.x,a.p.z-end.z)-Math.hypot(b.p.x-end.x,b.p.z-end.z))[0];if(hit&&Math.hypot(hit.p.x-end.x,hit.p.z-end.z)>.30)hit=null}
    else{if(v.length()<.6||v.x>-.15){announce('Try a gentle forward toss');return}v.clampLength(.6,5);const dy=p.y-.99,g=5,disc=v.y*v.y+2*g*dy;const k=disc>0?Math.max(.15,(v.y+Math.sqrt(disc))/g):.5;end=p.clone().addScaledVector(v,k);end.y=.99;hit=cups.find(c=>!c.hit&&Math.hypot(c.p.x-end.x,c.p.z-end.z)<.15)}
    if(hit)end=hit.p.clone().add(V(0,.075,0));else{end.x=Math.max(-8.4,Math.min(-4.9,end.x));end.z=Math.max(-4.6,Math.min(-3.2,end.z));end.y=.87}
    const b=ball(.036,0xfff3dc,p.x,p.y,p.z);projectiles.push({mesh:b,start:p,end,t:0,duration:.65,arc:.35,finish:()=>{if(hit&&!hit.hit){hit.hit=true;hit.a.visible=hit.rim.visible=false;scores.cups++;updateScore('cups')}else announce('Miss • Try again')}});
  }
  function trigger(ctrl){
    if(!held||held.ctrl!==ctrl)return false;const h=held;
    if(h.t.id==='pool'){const p=balls[0].mesh.position,dir=heading(ctrl);poolShot(dir,1.8)}
    if(h.t.id==='pong')serve();
    if(!h.fired&&h.t.id==='darts'){shootDart(h,true);h.fired=true}
    if(!h.fired&&h.t.id==='cups'){shootCup(h,true);h.fired=true}
    if(h.t.id==='mic')announce('Mic prop only — use the voice control to enable your microphone.');
    return true
  }
  function release(ctrl,throwing=true){
    if(!held||held.ctrl!==ctrl)return false;const h=held;held=null;
    if(throwing&&!h.fired&&h.ready&&h.velocity.length()>.6){if(h.t.id==='darts')shootDart(h,false);if(h.t.id==='cups')shootCup(h,false)}
    dropTool(h.t);return true
  }
  function tick(dt){
    if(!Number.isFinite(dt)||dt<=0)return;
    for(let d=dt;d>0;d-=1/120)poolTick(Math.min(d,1/120));
    pongTick(dt);
    if(held){const h=held;if(!h.ctrl.visible){release(h.ctrl,false)}else{
      const p=h.ctrl.getWorldPosition(V());if(dt<.15){const v=p.clone().sub(h.prev).multiplyScalar(1/dt);h.velocity.lerp(v.clampLength(0,8),.5);h.ready=true}h.prev.copy(p);
      if(h.t.id==='pool'&&!poolMoving){const tip=h.t.root.localToWorld(V(0,0,-1.03));if(tip.distanceTo(balls[0].mesh.position)<.14&&h.velocity.length()>.18)poolShot(heading(h.ctrl),h.velocity.length()*1.5)}
      if(h.t.id==='pong'&&pongActive&&pongU.x>0&&!pongCool){const pad=h.t.root.localToWorld(V(0,0,-.14));if(pad.distanceTo(ping.position)<.23){pongU.set(-1.8,1.1,(5.9-ping.position.z)*.8);pongCool=.3;scores.pong++;updateScore('pong')}}
    }}
    for(const p of [...projectiles]){p.t+=dt;const k=Math.min(1,p.t/p.duration);p.mesh.position.copy(p.start).lerp(p.end,k);p.mesh.position.y+=Math.sin(k*Math.PI)*p.arc;if(k===1){p.finish();scene.remove(p.mesh);projectiles.splice(projectiles.indexOf(p),1)}}
  }
  function reset(id){if(id==='pool')resetPool();if(id==='cups')resetCups();if(id==='darts'){scores.darts=0;dartCount=0;updateScore('darts')}if(id==='pong'){pongActive=false;scores.pong=0;ping.position.set(-6.8,1.05,5.9);updateScore('pong')}}
  resetPool();resetCups();updateScore('pong');updateScore('darts');
  return {grab,release,trigger,tick,reset,holding:()=>!!held,scores,tools,balls:()=>balls,cups};
}
