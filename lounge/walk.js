// Desktop, touch and WebXR locomotion; collision uses the same room layout.
export function walk(T,scene,cam,r,layout,actions){
  const $=id=>document.getElementById(id),view=r.domElement,rig=new T.Group();
  scene.add(rig);rig.add(cam);view.tabIndex=0;view.setAttribute('aria-label','Walkable Velvet Room')
  const pos=new T.Vector3(-2.8,0,9.5),dir=new T.Vector3(),right=new T.Vector3();
  const ray=new T.Raycaster(),rotation=new T.Matrix4();
  let explore=true,yaw=-.26,pitch=0,drag=null,xr=false,menu,handUpdate,session,heldController=null,heldType=null;
  const keys=new Set(),motion={},touch=new Set();
  function place(){
    pos.y=layout.height?layout.height(pos.x,pos.z):0;rig.position.copy(pos);rig.rotation.y=xr?yaw:0;
    if(!xr){cam.position.set(0,1.62,0);cam.rotation.set(pitch,yaw,0,'YXZ')}
  }
  function move(dx,dz){
    // axis-separated collision allows sliding along walls.
    if(!layout.blocked(pos.x+dx,pos.z))pos.x+=dx;
    if(!layout.blocked(pos.x,pos.z+dz))pos.z+=dz;
  }
  function mode(on){
    explore=on;keys.clear();touch.clear();
    $('walk-controls').hidden=!on;$('explore').textContent=on?'Counter close-up':'Explore lounge';
    if(on){cam.fov=62;cam.updateProjectionMatrix();place();}
    else {cam.fov=36;cam.updateProjectionMatrix();rig.position.set(0,0,0);rig.rotation.y=0;cam.position.set(5.5,1.54,8.65);cam.lookAt(5.5,1.19,5)}
  }
  $('explore').onclick=()=>{if(!xr)mode(!explore)};
  $('game-help').onclick=()=>actions.help();
  $('recenter').onclick=()=>{pos.set(-2.8,0,9.5);yaw=-.26;pitch=0;place()};
  const movementKeys=['KeyW','KeyA','KeyS','KeyD','ArrowUp','ArrowDown','ArrowLeft','ArrowRight','ShiftLeft','ShiftRight'];
  addEventListener('keydown',e=>{
    if(!explore||xr||$('bar').hidden||/INPUT|TEXTAREA/.test(document.activeElement.tagName))return;
    if(movementKeys.includes(e.code)){e.preventDefault();keys.add(e.code)}
    if(e.code==='Escape')actions.reset();
  });
  addEventListener('keyup',e=>keys.delete(e.code));
  addEventListener('blur',()=>{keys.clear();touch.clear()});
  document.querySelectorAll('[data-move]').forEach(b=>{
    const k=b.dataset.move;
    b.addEventListener('pointerdown',e=>{e.preventDefault();b.setPointerCapture(e.pointerId);touch.add(k)});
    const clear=()=>touch.delete(k);
    b.addEventListener('pointerup',clear);b.addEventListener('pointercancel',clear);b.addEventListener('lostpointercapture',clear);
  });
  function pointerRay(e){
    const b=view.getBoundingClientRect();ray.setFromCamera(new T.Vector2((e.clientX-b.left)/b.width*2-1,1-(e.clientY-b.top)/b.height*2),cam);
  }
  view.addEventListener('pointerdown',e=>{if(!explore||xr)return;view.focus({preventScroll:true});drag={x:e.clientX,y:e.clientY,total:0};view.setPointerCapture(e.pointerId)});
  view.addEventListener('pointermove',e=>{
    if(!drag||!explore||xr)return;
    const dx=e.clientX-drag.x,dy=e.clientY-drag.y;drag.x=e.clientX;drag.y=e.clientY;drag.total+=Math.abs(dx)+Math.abs(dy);
    yaw-=dx*.004;pitch=Math.max(-1.12,Math.min(1.12,pitch-dy*.004));place();
  });
  view.addEventListener('pointerup',e=>{
    if(!drag)return;const click=drag.total<8;drag=null;
    if(!click||!explore||xr)return;
    pointerRay(e);const hit=ray.intersectObjects(layout.hotspots)[0];
    if(hit)actions.open(hit.object.userData.action);
  });
  view.addEventListener('pointercancel',()=>drag=null);
  function showMenu(){
    const items=[{label:'Close menu — walk around',fn:()=>menu.hide()},...actions.menu().map(item=>({label:item.label,fn:()=>{item.fn();if(xr)showMenu()}}))];
    menu.show(String(performance.now()),'The Velvet Room',actions.summary(),items);
  }
  r.xr.enabled=true;
  if(navigator.xr&&window.GioVR){
    navigator.xr.isSessionSupported('immersive-vr').then(ok=>{$('enter-vr').hidden=!ok}).catch(()=>{});
    $('enter-vr').onclick=async()=>{
      try{
        session=await navigator.xr.requestSession('immersive-vr',{optionalFeatures:['local-floor','bounded-floor']});
        mode(true);xr=true;
        r.xr.setReferenceSpaceType('local-floor');
        cam.position.set(0,0,0);cam.rotation.set(0,0,0);place();
        session.addEventListener('end',()=>{
          xr=false;session=null;if(heldController)actions.release(heldController,false);heldController=null;heldType=null;menu?.hide();actions.reset();
          cam.position.set(0,1.62,0);place();
        },{once:true});
        await r.xr.setSession(session);
        showMenu();
      }catch(e){if(session){try{await session.end()}catch{}}xr=false;session=null;place();$('message').textContent='VR could not start. Use the desktop view or try again.'}
    };
    handUpdate=GioVR.controllers(r);
    menu=GioVR.panel(rig,r,cam);
    for(let i=0;i<2;i++){
      const ctrl=r.xr.getController(i);rig.add(ctrl);
      const line=new T.Line(new T.BufferGeometry().setFromPoints([new T.Vector3(),new T.Vector3(0,0,-3)]),new T.LineBasicMaterial({color:0xeed39d,transparent:true,opacity:.65}));
      ctrl.add(line);
      GioVR.listen(ctrl,'selectstart',()=>{
        rotation.extractRotation(ctrl.matrixWorld);ray.ray.origin.setFromMatrixPosition(ctrl.matrixWorld);ray.ray.direction.set(0,0,-1).applyMatrix4(rotation);
        if(menu.hit(ray))return;
        if(heldController===ctrl){actions.trigger(ctrl,heldType);return}
        const h=ray.intersectObjects(layout.hotspots)[0],key=h?.object.userData.action;
        if(h&&h.distance<6&&key){
          if(['exit','house'].includes(key)){session?.end().then(()=>actions.open(key));return}
          actions.open(key,true);showMenu();return;
        }
        if(menu.mesh.visible)menu.hide();else showMenu();
      });
      GioVR.listen(ctrl,'squeezestart',()=>{
        if(heldController)return;
        const type=actions.grab(ctrl);if(type){heldType=type;heldController=ctrl;menu.hide()}
      });
      const release=throwing=>{if(heldController===ctrl){actions.release(ctrl,throwing);heldController=null;heldType=null}};
      GioVR.listen(ctrl,'squeezeend',()=>release(true));ctrl.addEventListener('disconnected',()=>release(false));
    }
  }
  function tick(dt){
    if(!explore)return;
    if(xr&&session){
      handUpdate?.();
      const m=GioVR.movement(session,motion,dt);
      // The headset direction, not controller pointing direction, defines movement.
      r.xr.getCamera(cam).getWorldDirection(dir);dir.y=0;if(dir.lengthSq()<.01)dir.set(0,0,-1);dir.normalize();
      if(!menu.mesh.visible){
        if(m.snap){const h=r.xr.getCamera(cam).getWorldPosition(new T.Vector3()),dx=pos.x-h.x,dz=pos.z-h.z,c=Math.cos(m.snap),n=Math.sin(m.snap),nx=h.x+dx*c+dz*n,nz=h.z-dx*n+dz*c;if(!layout.blocked(nx,nz)){pos.x=nx;pos.z=nz;}yaw+=m.snap;dir.applyAxisAngle(new T.Vector3(0,1,0),m.snap);}
        right.set(-dir.z,0,dir.x);
        move((dir.x*m.speed+right.x*m.side)*dt,(dir.z*m.speed+right.z*m.side)*dt);
      }else motion.speed=motion.side=0;
      if(heldController)actions.carry(heldController,heldType);
    }else{
      const has=(...k)=>k.some(a=>keys.has(a)||touch.has(a));
      const f=Number(has('KeyW','ArrowUp','forward'))-Number(has('KeyS','ArrowDown','back'));
      const s=Number(has('KeyD','ArrowRight','right'))-Number(has('KeyA','ArrowLeft','left'));
      const speed=(has('ShiftLeft','ShiftRight')?2.6:1.6)*dt/Math.max(1,Math.hypot(f,s));
      move((-Math.sin(yaw)*f+Math.cos(yaw)*s)*speed,(-Math.cos(yaw)*f-Math.sin(yaw)*s)*speed);
    }
    place();
  }
  mode(true);
  return {tick,active:()=>explore,immersive:()=>xr,controller:()=>heldController};
}
