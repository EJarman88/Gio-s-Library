/* Shared Quest locomotion and world-space controller menu. */
(function(){
  let scale=1;
  function pace(value){
    if([1,.65,.45].includes(value)){
      scale=value;
      try{localStorage.setItem('gioVRPace',String(value))}catch(_){}
    }
    return scale;
  }
  try{const saved=Number(localStorage.getItem('gioVRPace'));if([1,.65,.45].includes(saved))scale=saved}catch(_){}
  let turning='smooth';
  try{const saved=localStorage.getItem('gioVRTurnStyle');if(['smooth','snap','off'].includes(saved))turning=saved}catch(_){}
  function turnStyle(value){
    if(['smooth','snap','off'].includes(value)){turning=value;try{localStorage.setItem('gioVRTurnStyle',value)}catch(_){}}
    return turning;
  }
  function movement(session,state,dt,speedScale){
    let x=0,z=0,turn=0;
    for(const src of Array.from(session?.inputSources||[])){
      const gp=src.gamepad;
      if(!gp)continue;
      const a=gp.axes||[],i=a.length>=4?2:0;
      const sx=a[i]||0,sy=a[i+1]||0,r=Math.hypot(sx,sy);
      if(src.handedness==='right'){
        // Only horizontal artificial yaw: headset tracking owns pitch and roll.
        if(Math.abs(sx)>Math.abs(sy)*.65&&Math.abs(sx)>Math.abs(turn))turn=sx;
      }else if(src.handedness==='left'&&r>.18){
        const gain=Math.min(1,(r-.18)/.82)*2.6/r;
        x+=sx*gain;z-=sy*gain;
      }
    }
    const factor=scale*(speedScale||1)/Math.max(1,Math.hypot(x,z)/2.6);
    function ease(v,target){
      const next=(v||0)+(target*factor-(v||0))*(1-Math.exp(-dt*(target?7:16)));
      return Math.abs(next)<.015?0:next;
    }
    state.speed=ease(state.speed,z);
    state.side=ease(state.side,x);
    const reduced=typeof matchMedia==='function'&&matchMedia('(prefers-reduced-motion: reduce)').matches;
    const style=turning==='off'?'off':reduced?'snap':turning;
    const magnitude=Math.abs(turn);
    let snap=0;
    if(magnitude<.25)state.turnLatched=false;
    if(style==='snap'&&magnitude>=.65&&!state.turnLatched){
      snap=-Math.sign(turn)*Math.PI/6;state.turnLatched=true;
    }else if(style==='smooth'&&magnitude>.18){
      snap=-Math.sign(turn)*Math.min(1,(magnitude-.18)/.82)*Math.PI*.4*Math.min(.1,Math.max(0,dt));
    }
    // Historical field name; consumers apply this as a yaw delta in either mode.
    return {speed:state.speed,side:state.side,snap};
  }

  // Use the same target-ray objects as Three r128. Some sessions begin with
  // input sources already present, before the renderer sees inputsourceschange.
  function controllers(renderer){
    const hands=[0,1].map(i=>{
      const ctrl=renderer.xr.getController(i);
      const glove=new THREE.Group();
      ctrl.add(glove);
      const parts=[],digits=[];
      function pad(x,y,z,w,h,d,color,angle=0){
        const obj=new THREE.Object3D();
        obj.position.set(x,y,z);obj.scale.set(w,h,d);obj.rotation.x=angle;
        parts.push([obj,color]);return obj;
      }
      const navy=0x292642,leather=0x524465,gold=0xf3b950;
      pad(0,0,0,.048,.029,.056,navy);
      pad(0,-.002,.052,.043,.029,.017,gold);
      pad(0,-.004,.069,.042,.028,.028,navy);
      pad(.045,-.012,-.016,.019,.017,.039,leather,-.27);
      for(let j=0;j<4;j++){
        const x=.031-j*.021,l=[.039,.043,.039,.031][j];
        pad(x,.004,-.047,.011,.014,.021,leather);
        digits.push(pad(x,-.004,-.072,.0105,.012,l,navy));
        pad(x,.015,-.042,.008,.003,.01,gold);
      }
      const mesh=new THREE.InstancedMesh(new THREE.SphereGeometry(1,10,7),new THREE.MeshLambertMaterial({color:0xffffff}),parts.length);
      // Keep instance scales positive, mirror the entire glove for the opposite hand.
      glove.add(mesh);
      parts.forEach(([obj,color],j)=>mesh.setColorAt(j,new THREE.Color(color)));
      let prev='';
      function pose(trigger,grip){
        const key=String(trigger)+grip;
        if(prev===key)return;
        prev=key;
        digits.forEach((p,j)=>{
          const curl=(j?grip:trigger)?1.18:j?.53:.06;
          p.rotation.x=-curl;p.position.y=-.026*Math.sin(curl);
          p.position.z=-.052-.027*Math.cos(curl);
        });
        parts.forEach(([o],j)=>{o.updateMatrix();mesh.setMatrixAt(j,o.matrix)});
        mesh.instanceMatrix.needsUpdate=true;
      }
      pose(false,false);
      const down=[false,false];
      let source=null;
      function reset(){down.fill(false);source=null;glove.visible=false}
      ctrl.addEventListener('disconnected',reset);
      // Callbacks are registered once per controller. Normalize native and polled edges.
      const bindings={};
      for(const [j,event] of ['select','squeeze'].entries()){
        for(const on of [true,false]){
          const type=event+(on?'start':'end');
          ctrl.addEventListener(type,e=>{
            if(e.data&&source&&source!==e.data)return;
            if(down[j]===on)return;
            down[j]=on;
            ctrl.updateWorldMatrix(true,false);
            for(const fn of bindings[type]||[])fn(e);
          });
        }
      }
      ctrl.userData.bindXR=(type,fn)=>(bindings[type]||(bindings[type]=[])).push(fn);
      return function(src){
        if(src!==source){reset();source=src}
        if(!src)return;
        const sign=src.handedness==='left'?1:-1;
        glove.visible=true;glove.scale.x=sign;
        glove.position.set(-sign*.022,-.052,.02);
        const buttons=src.gamepad?.buttons;
        if(buttons&&ctrl.visible){
          for(const [j,event] of ['select','squeeze'].entries()){
            if(!buttons[j])continue;
            const active=buttons[j].pressed||buttons[j].value>.75;
            if(active!==down[j])ctrl.dispatchEvent({type:event+(active?'start':'end'),data:src});
          }
        }
        pose(...down);
      };
    });
    return ()=>{
      const sources=renderer.xr.getSession()?.inputSources||[];
      hands.forEach((update,i)=>update(sources[i]));
    };
  }
  // Motion emotes use headset-relative controller positions, not thumbsticks.
  // No controller contact is required. Inputs are metres and seconds.
  function gestureDetector(){
    let tracks={},clapReady=null,cheerAt=null,last=-Infinity,prevTime=null,locked=null,settled=null,anchor=null;
    const clear=()=>{tracks={};clapReady=null;cheerAt=null;prevTime=null;settled=null;anchor=null};
    const reset=()=>{clear();locked=null;last=-Infinity};
    function sample(t,hands,blocked){
      if(blocked||!Number.isFinite(t)||!hands){clear();return null}
      if(prevTime!==null&&(t<=prevTime||t-prevTime>.3))clear();
      prevTime=t;
      const valid=p=>Array.isArray(p)&&p.length===3&&p.every(Number.isFinite);
      const l=valid(hands.left)?hands.left:null,r=valid(hands.right)?hands.right:null;
      if(locked){
        const neutral=(l||r)&&!(locked==='cheer'&&l&&r&&l[1]>.05&&r[1]>.05)&&!(locked==='clap'&&l&&r&&Math.hypot(l[0]-r[0],l[1]-r[1],l[2]-r[2])<.30);
        const moved=(p,a)=>!!p!==!!a||p&&a&&Math.hypot(p[0]-a[0],p[1]-a[1],p[2]-a[2])>.045;
        if(!neutral||!anchor||moved(l,anchor[0])||moved(r,anchor[1])){anchor=neutral?[l?.slice(),r?.slice()]:null;settled=neutral?t:null;}
        if(settled!==null&&t-last>=3&&t-settled>=.55){locked=null;clear();}
        return null;
      }
      let candidate=null;
      if(l&&r){
        const d=Math.hypot(l[0]-r[0],l[1]-r[1],l[2]-r[2]);
        const inFront=l[2]<-.12&&r[2]<-.12&&l[1]>-.65&&r[1]>-.65;
        if(inFront&&d>.36)clapReady=t;
        if(inFront&&d<.22&&clapReady!==null&&t-clapReady<.85){candidate='clap';clapReady=null}
        if(!inFront)clapReady=null;
        if(l[1]>.12&&r[1]>.12&&d>.34){
          if(cheerAt===null)cheerAt=t;
          if(t-cheerAt>.35&&cheerAt!==Infinity){candidate=candidate||'cheer';cheerAt=Infinity}
        }else cheerAt=null;
      }else{clapReady=null;cheerAt=null}
      for(const [key,p] of [['left',l],['right',r]]){
        // Two direction reversals at shoulder/head level, in front of the head.
        if(!p||p[1]<-.34||p[1]>.38||p[2]>-.10){delete tracks[key];continue}
        let w=tracks[key];
        if(!w||t-w.start>1.5){tracks[key]={x:p[0],sign:0,reversals:0,start:t};continue}
        const dx=p[0]-w.x;
        if(Math.abs(dx)>=.075){
          const sign=Math.sign(dx);
          if(w.sign&&w.sign!==sign)w.reversals++;
          w.sign=sign;w.x=p[0];
          if(w.reversals>=2){candidate=candidate||'wave';delete tracks[key]}
        }
      }
      if(candidate&&t-last>=3){last=t;locked=candidate;tracks={};return candidate}
      return null;
    }
    return {sample,reset};
  }
  // Explicitly armed greetings are invitations, not simulated player-to-player contact.
  function invitationDetector(){
    let start={},mode=null;
    function reset(){start={};mode=null}
    function sample(t,hands,kind){
      if(kind!==mode){reset();mode=kind}
      if(!kind||!hands)return null;
      for(const key of ['left','right']){
        const p=hands[key];if(!p||p.length!==3||!p.every(Number.isFinite)){delete start[key];continue}
        let a=start[key];if(!a||t-a.last>.3||t-a.time>2){start[key]={p:p.slice(),time:t,last:t,low:p[1],high:p[1]};continue}
        a.last=t;a.low=Math.min(a.low,p[1]);a.high=Math.max(a.high,p[1]);
        const reach=a.p[2]-p[2],rise=p[1]-a.p[1];
        if(kind==='highfive'&&p[1]>.02&&rise>.15&&p[2]<-.3||
           kind==='fistbump'&&reach>.15&&p[2]<-.38&&p[1]<.05&&p[1]>-.55||
           kind==='handshake'&&p[2]<-.30&&p[1]<-.08&&a.high-a.low>.14||
           kind==='raise'&&p[1]>.10&&rise>.20){reset();return kind}
      }
      return null;
    }
    return {sample,reset};
  }
  // A page swipe starts and ends near the reader; the user holds grip on their free hand.
  function pageSwipe(a,b){
    if(!a||!b||![...a,...b].every(Number.isFinite))return 0;
    if([a,b].some(p=>Math.abs(p[0])>.85||Math.abs(p[1])>.7||Math.abs(p[2])>.55))return 0;
    const dx=b[0]-a[0],dy=b[1]-a[1];
    return Math.abs(dx)>.20&&Math.abs(dx)>Math.abs(dy)*1.5?(dx<0?1:-1):0;
  }
  function motionGestures(renderer,camera){
    const detector=gestureDetector(),invitation=invitationDetector(),v=new THREE.Vector3(),q=new THREE.Quaternion(),inv=new THREE.Matrix4();
    let lastSession=null;
    return {reset:()=>{detector.reset();invitation.reset()},update(t,blocked,armed){
      const xr=renderer.xr,session=xr.getSession();
      if(session!==lastSession){lastSession=session;detector.reset();invitation.reset()}
      if(!session||blocked){invitation.reset();return detector.sample(t,null,true)}
      const sources=Array.from(session.inputSources||[]);
      const busy=sources.some(src=>{
        const gp=src.gamepad;if(!gp)return false;
        const a=gp.axes||[],i=a.length>=4?2:0;
        return Math.hypot(a[i]||0,a[i+1]||0)>.18||
          Array.from(gp.buttons||[]).some(b=>b.pressed||b.value>.75);
      });
      if(busy){invitation.reset();return detector.sample(t,null,true)}
      const hands={};
      // Prefer WebXR grip poses (in tracking space) when the Three version exposes the frame.
      const frame=xr.getFrame?.(),ref=xr.getReferenceSpace?.();
      const viewer=frame&&ref?frame.getViewerPose(ref):null;
      if(viewer){
        const o=viewer.transform.orientation,p=viewer.transform.position;
        q.set(o.x,o.y,o.z,o.w).invert();
        sources.forEach(src=>{
          if(!src.gamepad||!['left','right'].includes(src.handedness))return;
          const pose=frame.getPose(src.gripSpace||src.targetRaySpace,ref);
          if(!pose)return;
          const h=pose.transform.position;
          v.set(h.x-p.x,h.y-p.y,h.z-p.z).applyQuaternion(q);
          hands[src.handedness]=[v.x,v.y,v.z];
        });
      }else{
        // Older Three versions: target-ray matrices are in the same tracking space as the XR camera.
        const head=xr.getCamera(camera);
        if(!head)return detector.sample(t,null,true);
        inv.copy(head.matrix).invert();
        sources.forEach((src,i)=>{
          if(!src.gamepad||!['left','right'].includes(src.handedness)||i>1)return;
          const ctrl=xr.getController(i);
          if(!ctrl.visible)return;
          v.setFromMatrixPosition(ctrl.matrix).applyMatrix4(inv);
          hands[src.handedness]=[v.x,v.y,v.z];
        });
      }
      if(armed){detector.reset();return invitation.sample(t,hands,armed)}
      invitation.reset();return detector.sample(t,hands,false);
    }};
  }
  // Draw after opaque world panels so the aiming dot remains visible over text.
  function mark(line,hit){
    let dot=line.userData.cursor;
    if(!dot){
      dot=new THREE.Mesh(new THREE.SphereGeometry(1,10,6),new THREE.MeshBasicMaterial({color:0x76fff1,depthTest:false,depthWrite:false,transparent:true}));
      dot.renderOrder=2000;
      line.userData.cursor=dot;line.parent.add(dot);
    }
    dot.visible=!!hit;
    if(hit){
      dot.position.set(0,0,-hit.distance+.008);
      dot.scale.setScalar(Math.max(.006,.006*hit.distance));
    }
  }
  function listen(ctrl,type,fn){
    if(ctrl.userData.bindXR)ctrl.userData.bindXR(type,fn);
    else ctrl.addEventListener(type,fn);
  }
  function pages(book){
    const result=[];
    book.ch.forEach(ch=>{
      let rows=[ch.t,''];
      for(const text of ch.p){
        for(const verse of text.split(' / ')){
          let line='';
          for(const word of verse.split(/\s+/)){
            if(line&&line.length+word.length>43){rows.push(line);line=''}
            line+=(line?' ':'')+word;
          }
          rows.push(line);
        }
        rows.push('');
      }
      while(rows.length){
        const page=rows.splice(0,10);
        if(page.some(Boolean))result.push(page);
        while(rows.length&&!rows[0])rows.shift();
      }
    });
    return result;
  }
  function panel(rig,renderer,camera){
    var cv=document.createElement('canvas');cv.width=960;cv.height=780;
    var c=cv.getContext('2d'),tex=new THREE.CanvasTexture(cv);
    tex.minFilter=THREE.LinearFilter;
    var mesh=new THREE.Mesh(new THREE.PlaneGeometry(1.48,1.2),new THREE.MeshBasicMaterial({map:tex,depthTest:false,transparent:false,side:THREE.DoubleSide}));
    mesh.renderOrder=1000;mesh.visible=false;rig.add(mesh);
    var wordView=null,reading=null,items=[],hits=[],page=0,key='',title='',subtitle='';
    function draw(){
      c.fillStyle='#182e35';c.fillRect(0,0,960,780);c.strokeStyle='#daba7e';c.lineWidth=6;c.strokeRect(12,12,936,756);
      c.fillStyle='#f9eac9';c.font='bold 42px Georgia';c.fillText(title.slice(0,40),42,68,875);
      c.font='24px sans-serif';c.fillStyle='#e4eae8';c.fillText(subtitle.slice(0,75),42,105,875);
      hits=[];
      function button(x,y,w,h,label,fn){c.fillStyle='#375b60';c.fillRect(x,y,w,h);c.strokeStyle='#8ea9a8';c.lineWidth=2;c.strokeRect(x,y,w,h);c.font='bold 30px sans-serif';c.fillStyle='#fff8e5';c.fillText(label.slice(0,75),x+17,y+h/2+11,w-32);hits.push({x:x,y:y,w:w,h:h,fn:fn});}
      if(reading){
        c.font='36px Georgia';c.fillStyle='#fff2d8';
        if(wordView&&window.GioBookWords){
          var def=GioBookWords.find(wordView);c.font='bold 40px Georgia';c.fillText(wordView,48,190,864);c.font='32px Georgia';
          var msg=def?def.meaning:'Gio does not have a definition yet. Listen or ask a grown-up.';
          var row='',yy=255;msg.split(' ').forEach(function(w){var n=row?row+' '+w:w;if(c.measureText(n).width>830&&row){c.fillText(row,48,yy);yy+=46;row=w}else row=n});if(row)c.fillText(row,48,yy);
          button(48,490,380,80,'Hear word',function(){GioBookWords.say(wordView)});
          button(480,490,380,80,'Back to book',function(){wordView=null;draw()});
          tex.needsUpdate=true;return;
        }
        reading.lines.forEach(function(line,i){
          var y=170+47*i;c.fillText(line,48,y,864);
          if(!window.GioBookWords||!c.measureText)return;
          var scale=Math.min(1,864/Math.max(1,c.measureText(line).width));
          for(var m of line.matchAll(/[A-Za-z'’]+(?:-[A-Za-z'’]+)*/g)){
            let word=GioBookWords.norm(m[0]),x=48+c.measureText(line.slice(0,m.index)).width*scale,w=c.measureText(m[0]).width*scale;
            if(word)hits.push({x:x,y:y-34,w:w,h:42,fn:function(){wordView=word;draw()}});
          }
        });
        if(reading.back)button(42,666,260,72,'‹ Back',reading.back);
        button(350,666,260,72,'Close',reading.close);
        if(reading.next)button(658,666,260,72,'Next ›',reading.next);
        tex.needsUpdate=true;return;
      }
      var count=6, pages=Math.max(1,Math.ceil(items.length/count));page=Math.min(page,pages-1);
      items.slice(page*count,page*count+count).forEach(function(item,i){button(42,130+i*85,876,70,item.label,item.fn);});
      if(page>0)button(42,674,260,62,'‹ Previous',function(){page--;draw();});
      if(page<pages-1)button(658,674,260,62,'Next ›',function(){page++;draw();});
      c.font='24px sans-serif';c.fillStyle='#e4eae8';c.textAlign='center';c.fillText((page+1)+' / '+pages,480,714);c.textAlign='left';tex.needsUpdate=true;
    }
    function place(){
      var head=renderer.xr.getCamera(camera);
      var p=new THREE.Vector3(),q=new THREE.Quaternion(),e=new THREE.Euler(0,0,0,'YXZ');
      p.setFromMatrixPosition(head.matrixWorld);q.setFromRotationMatrix(head.matrixWorld);e.setFromQuaternion(q);
      p.add(new THREE.Vector3(-Math.sin(e.y)*1.65,-.06,-Math.cos(e.y)*1.65));rig.updateWorldMatrix(true,false);rig.worldToLocal(p);
      mesh.position.copy(p);mesh.rotation.set(0,e.y-rig.rotation.y,0);mesh.updateMatrixWorld(true);
    }
    return {mesh:mesh,show:function(k,t,s,list,content){reading=content;if(k===key&&mesh.visible)return;wordView=null;var was=mesh.visible;key=k;title=t;subtitle=s;items=list;page=0;mesh.visible=true;if(!was)place();draw();},hide:function(){mesh.visible=false;key='';wordView=null;},recenter:place,hit:function(ray){if(!mesh.visible)return false;var h=ray.intersectObject(mesh)[0];if(!h||!h.uv)return false;var x=h.uv.x*960,y=(1-h.uv.y)*780;var b=hits.find(function(a){return x>=a.x&&x<=a.x+a.w&&y>=a.y&&y<=a.y+a.h;});if(b)b.fn();return true;}};
  }
  window.GioVR={mark,pages,controllers,listen,gestureDetector,motionGestures,invitationDetector,pageSwipe,pace:pace,turnStyle:turnStyle,movement:movement,panel:panel};
})();
