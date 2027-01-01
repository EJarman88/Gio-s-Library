import {furnish} from './room.js';
import {walk} from './walk.js';
import {saloonGames} from './saloon-games.js';
// Local drink state is discarded on room changes. No points or purchases.
export function bar(adult){
  const $=id=>document.getElementById(id),host=$('counter'),T=window.THREE;
  const reduced=matchMedia('(prefers-reduced-motion: reduce)');
  const drinks=[['Mango Sunshine','#ffab22'],['Berry Blast','#b92162'],['Kiwi Lime','#90cf51'],['Strawberry Cloud','#eb8d95'],['Tropical Treasure','#efbc49']];const familyCount=drinks.length;
  if(adult){
    drinks.push(['Sunset cocktail','#ee5545'],['Violet cocktail','#8663e9'],['Virtual beer','#d6a253']);$('cup-tab').textContent='Beer pong';
    $('menu').textContent='Gio’s cocktail bar';
    $('effects').hidden=false;
  }
  const scene=new T.Scene(),cam=new T.PerspectiveCamera(62,2,.02,48);
  cam.position.set(0,1.54,3.65);cam.lookAt(0,1.19,0);
  const r=new T.WebGLRenderer({antialias:false});
  r.outputEncoding=T.sRGBEncoding;
  const size=()=>{const cw=Math.max(1,host.clientWidth),ch=Math.max(1,host.clientHeight),scale=Math.min(1.25,1440/cw,1100/ch),w=Math.max(1,Math.round(cw*scale)),h=Math.max(1,Math.round(ch*scale));r.setSize(w,h,false);cam.aspect=w/h;cam.updateProjectionMatrix()};
  size();addEventListener('resize',()=>{if(!r.xr.isPresenting)size()});
  host.append(r.domElement);
  const counter=new T.Group();counter.position.set(5.5,0,5);scene.add(counter);
  const layout=furnish(T,scene,adult);
  const lyrics=document.querySelector('textarea[aria-label=Lyrics]');lyrics?.addEventListener('input',()=>layout.lyrics(lyrics.value));
  let station=null,gameMessage='';const game=saloonGames(T,scene,layout,msg=>{gameMessage=msg;});
  const wood=0x613327,trim=0xd8a456,teal=0x124949;
  function mesh(parent,g,color,x,y,z){
    const m=new T.Mesh(g,new T.MeshLambertMaterial({color}));
    m.material.color.convertSRGBToLinear();
    m.position.set(x,y,z);parent.add(m);return m;
  }
  const box=(w,h,d,color,x,y,z)=>mesh(counter,new T.BoxGeometry(w,h,d),color,x,y,z);
  const cyl=(parent,a,b,h,color,x,y,z)=>mesh(parent,new T.CylinderGeometry(a,b,h,24),color,x,y,z);
  scene.background=new T.Color(0x301923);
  scene.add(new T.HemisphereLight(0xffebcd,0xb9b5e1,.72));
  const lamp=new T.DirectionalLight(0xffe1bc,.88);lamp.position.set(-2,4,3);scene.add(lamp);
  box(9,5,.2,teal,0,1,-1.5);
  for(let j=-8;j<=8;j++)box(.024,4,.025,trim,j*.45,1.5,-1.38);
  for(const side of [-1,1]){
    for(const h of [1.06,1.62,2.18]){
      box(2,.065,.34,wood,side*1.95,h,-1.17);
      box(2,.018,.02,trim,side*1.95,h,-.99);
      for(let j=0;j<6;j++){
        const x=side*(1.2+.3*j),color=[0xa03554,0xf39e31,0x398474][j%3];
        cyl(counter,.074,.08,.26,color,x,h+.165,-1.16);
        cyl(counter,.032,.07,.085,color,x,h+.33,-1.16);
        cyl(counter,.035,.035,.065,trim,x,h+.4,-1.16);
        cyl(counter,.08,.081,.1,0xffdea4,x,h+.17,-1.16);
      }
    }
    cyl(counter,.012,.012,1,trim,side*1.44,2.72,.12);
    cyl(counter,.065,.24,.22,trim,side*1.44,2.19,.12);
    mesh(counter,new T.SphereGeometry(.105,16,12),0xffda81,side*1.44,2.07,.12).material.emissive.setHex(0xffad43);
  }
  box(6,.96,.9,wood,0,.4,.63);
  box(6,.09,1,0x292437,0,.905,.63);
  for(let j=-10;j<=10;j++)box(.028,.82,.03,trim,j*.2,.42,1.09);
  box(6,.04,.05,trim,0,.82,1.1);
  box(.69,.03,.53,0xb5acab,-1.17,.959,.66);
  box(.61,.036,.45,0x152432,-1.17,.96,.66);
  // Batch the fixed shelving and bottles by shape and color.
  const groups=new Map();
  for(const m of counter.children.filter(m=>m.isMesh)){
    const key=JSON.stringify(m.geometry.parameters)+m.material.color.getHexString();
    if(!groups.has(key))groups.set(key,[]);
    groups.get(key).push(m);
  }
  for(const group of groups.values()){
    if(group.length<2)continue;
    const mesh=new T.InstancedMesh(group[0].geometry,group[0].material,group.length);
    group.forEach((m,i)=>{m.updateMatrix();mesh.setMatrixAt(i,m.matrix);counter.remove(m)});
    counter.add(mesh);
  }
  // Retain the family gallery around the bar, including the Gio portrait.
  if(window.GioFamilyFrames){
    GioFamilyFrames.mount(T,counter,5,[-.64,2.10,-1.34],0,.50,.55,{frame:0x562b34,trim:0xc99452});
    GioFamilyFrames.mount(T,counter,'storyteller',[0,2.12,-1.34],0,.50,.66,{frame:0x562b34,trim:0xc99452});
    GioFamilyFrames.mount(T,counter,0,[.64,2.10,-1.34],0,.50,.55,{frame:0x562b34,trim:0xc99452});
  }
  // Bar stools, brass foot rail and a serving station — keep customer aisle clear.
  for(let i=0;i<4;i++){const x=-2.4+i*.70;cyl(counter,.045,.075,.55,trim,x,.30,1.50);cyl(counter,.26,.26,.12,0x733d35,x,.62,1.50)}
  box(5.6,.06,.08,trim,0,.29,1.14);
  const cloth=box(.28,.028,.18,0xffedcf,0,.97,.35);
  const actor=new T.Group();counter.add(actor);
  let rig;
  new T.GLTFLoader().load('/models/gio.glb',g=>{
    rig=attachGioRig({root:actor},g);rig.dress('manager');rig.play('wave');
  });
  const cup=new T.Group();counter.add(cup);
  const glass=cyl(cup,.113,.079,.32,0xd3ffff,0,.16,0);
  Object.assign(glass.material,{transparent:true,opacity:.25,depthWrite:false});
  const juice=cyl(cup,.104,.075,.29,0xffac22,0,.15,0);
  cyl(cup,.081,.081,.018,trim,0,.009,0);
  cyl(cup,.009,.009,.34,0xffe4af,.03,.28,0).rotation.z=-.32;
  cyl(cup,.065,.065,.019,0xbedb42,-.081,.31,0).rotation.x=1.57;
  let state='empty',level=0,index=0,elapsed=0,time=0,away=false,choice=null;
  const effectToggle=$('motion').querySelector('input'),comfort=$('comfort').querySelector('input');
  try{comfort.checked=localStorage.getItem('gioLoungeComfort')==='1'}catch{}
  let effectTime=0;
  const effectLight=new T.Mesh(new T.SphereGeometry(.14,16,12),new T.MeshBasicMaterial({color:0xffce85}));
  effectLight.position.set(0,2.45,.04);counter.add(effectLight);
  function resetEffect(msg='Effect stopped.'){effectTime=0;effectLight.material.color.setHex(0xffce85);$('effect-status').textContent=msg}
  function checkComfort(){
    effectToggle.disabled=comfort.checked||reduced.matches||choice!==null;
    if(comfort.checked||reduced.matches){if(choice!==null)choice=false;resetEffect('Comfort override active — effects disabled.')}
    else if(choice===null)$('effect-status').textContent=effectToggle.checked?'Decorative effect enabled. You can opt out before sipping.':'Effects disabled. Drinking still works normally.';
  }
  comfort.onchange=()=>{try{localStorage.setItem('gioLoungeComfort',comfort.checked?'1':'0')}catch{}checkComfort()};
  effectToggle.onchange=checkComfort;
  reduced.addEventListener?.('change',checkComfort);
  $('effect-reset').onclick=()=>{choice=false;resetEffect();checkComfort()};
  checkComfort();
  function startEffect(){if(adult&&index>=familyCount&&index<familyCount+2&&choice===true&&!comfort.checked&&!reduced.matches){effectTime=2.7;$('effect-status').textContent='Decoration effect active — stop at any time.'}}
  function sip(){if(state!=='held'||!level)return;if(choice===null){choice=adult&&index>=familyCount&&index<familyCount+2&&effectToggle.checked&&!comfort.checked&&!reduced.matches;checkComfort()}change('sip','Taking a sip…')}
  
  function change(next,text){
    state=next;elapsed=0;
    view.style.touchAction=walker?.active()||state==='held'?'none':'pan-y';
    view.style.cursor=state==='held'?'grab':state==='ready'?'pointer':'default';
    if(next==='serve'){handX=.43;handY=1.04}
    $('message').textContent=text;
    cup.visible=next!=='empty';
    $('lift').textContent=next==='held'?'Put down':'Pick up';
    $('lift').disabled=!['held','ready'].includes(next);
    $('sip').disabled=next!=='held'||!level;
    $('sink').disabled=!['held','ready'].includes(next);
    for(const b of $('orders').children)b.disabled=next!=='empty';
  }
  drinks.forEach(([name,color],i)=>{
    const b=document.createElement('button');
    b.textContent=name;b.style.borderBottom='4px solid '+color;
    b.onclick=()=>{
      choice=null;resetEffect('');checkComfort();index=i;level=3;juice.material.color.set(color).convertSRGBToLinear();rig?.play('point');
      change('serve','Gio · One '+name+' coming right up.');
    };
    $('orders').append(b);
  });
  let handX=.43,handY=1.04,walker,carried=null,sipArmed=true;
  const view=r.domElement;
  view.onpointerdown=e=>{
    if(walker?.active())return;
    if(state==='ready'){held();return}
    if(state==='held')view.setPointerCapture(e.pointerId);
  };
  view.onpointermove=e=>{
    if(walker?.active()||state!=='held'||!view.hasPointerCapture(e.pointerId))return;
    const b=view.getBoundingClientRect();
    handX=Math.max(-.75,Math.min(.75,((e.clientX-b.left)/b.width-.5)*1.9));
    handY=Math.max(.97,Math.min(1.47,1.73-(e.clientY-b.top)/b.height*.94));
  };
  view.onpointerup=e=>{
    if(!walker?.active()&&state==='held'&&view.hasPointerCapture(e.pointerId)&&handX<-.47&&handY<1.15)$('sink').click();
  };
  function held(){change('held',level?drinks[index][0]+' · '+level+' sips left · Drag to carry':'Empty · Set it down for Gio or toss it into the sink.')}
  function release(){if(!['held','sip'].includes(state))return;carried=null;sipArmed=true;change('ready',level?'On the counter.':'Gio · I’ll take care of that.')}
  $('lift').onclick=()=>state==='ready'?held():release();
  $('sip').onclick=sip;
  $('sink').onclick=()=>{away=state==='held';change('toss','Into the sink!')};
  change('empty','Gio · Welcome to the Velvet Room. I’ve been expecting excellent company.');
  const guidance={pool:'Grip cue, gently touch white ball or aim and trigger.',pong:'Grip paddle and trigger to serve. Move paddle to meet the ball.',darts:'Grip dart, aim, gently move and release. Trigger offers assisted aim.',cups:'Grip toss ball; gently move and release toward cups. Trigger offers assisted aim.',karaoke:'Grip the stage microphone prop. Live mic uses the separate voice control.',checkers:'Checkers is available in the browser game tab.',dominoes:'Dominoes is available in the browser game tab.'};
  walker=walk(T,scene,cam,r,layout,{
    help:()=>{$('message').textContent='Pool • Ping pong • Darts • Cup pong: click game signs or use tabs. VR: walk to tools, grip and move; release to put down or toss.'},
    reset:()=>{choice=false;resetEffect();checkComfort()},
    summary:()=>[station?(guidance[station]||gameMessage):$('message').textContent,adult?(comfort.checked||reduced.matches?'Comfort override active':effectToggle.checked?'Effects on':'Effects off'):'Family mode'].join(' · ').slice(0,75),
    menu:()=>{const list=[];
      if(station){if(['pool','pong','darts','cups'].includes(station))list.push({label:'Reset '+station+' practice',fn:()=>game.reset(station)});list.push({label:'Back to drink menu',fn:()=>{station=null}});if(station==='karaoke'){if(!$('mic').disabled)list.push({label:$('mic').textContent,fn:()=>$('mic').click()});const audio=document.querySelector('audio');if(audio?.getAttribute('src'))list.push({label:audio.paused?'Play my backing track':'Pause backing track',fn:()=>{if(audio.paused)audio.play().catch(()=>{});else audio.pause()}});}}
      if(!station&&state==='empty')drinks.forEach(([name],i)=>list.push({label:name,fn:()=>$('orders').children[i].click()}));
      
      if(state==='held'){list.push({label:'Sip',fn:sip},{label:'Put down at counter',fn:release},{label:'Toss in sink',fn:()=>$('sink').click()})}
      if(adult){if(choice===null)list.push({label:effectToggle.checked?'Effects ON — turn off':'Effects OFF — turn on',fn:()=>{if(!effectToggle.disabled){effectToggle.checked=!effectToggle.checked;checkComfort()}}});
        list.push({label:comfort.checked?'Comfort override ON':'Comfort override OFF',fn:()=>{comfort.checked=!comfort.checked;comfort.onchange()}},{label:'EMERGENCY: stop effects',fn:()=>$('effect-reset').click()})}
      list.push({label:'Exit VR',fn:()=>r.xr.getSession()?.end()});return list;
    },
    open:(key,immersive=false)=>{if(key==='exit'||key==='house'){location.href=key==='house'?'/?start=house':'/';return}if(immersive){station=key;return}const index={pool:1,pong:2,darts:3,karaoke:4,cups:5,checkers:6,dominoes:7}[key];if(index)document.querySelectorAll('nav button')[index].click()},
    grab:ctrl=>{if(game.grab(ctrl))return 'game';if(state!=='ready')return false;const world=ctrl.getWorldPosition(new T.Vector3()),cupWorld=cup.getWorldPosition(new T.Vector3());if(world.distanceTo(cupWorld)>.65)return false;held();carried=ctrl;station=null;return 'drink'},
    carry:(ctrl,type)=>{if(type==='drink')carried=ctrl},
    release:(ctrl,throwing)=>{if(game.release(ctrl,throwing))return;if(carried===ctrl){const p=cup.getWorldPosition(new T.Vector3()),sink=counter.localToWorld(new T.Vector3(-1.17,.98,.66));if(throwing&&!level&&p.distanceTo(sink)<.5){carried=null;change('empty','Gio · A clean counter and a fresh start.');choice=null;checkComfort()}else release()}},
    trigger:(ctrl,type)=>{if(type==='game')game.trigger(ctrl);else sip()}
  });
  const clock=new T.Clock();
  function draw(){
    const dt=Math.min(clock.getDelta(),.2);
    if($('bar').hidden&&!r.xr.isPresenting)return;
    time+=dt;elapsed+=dt;
    if(effectTime>0){effectTime=Math.max(0,effectTime-dt);effectLight.material.color.setHSL(.1+(1-effectTime/2.7)*.12,.75,.62);if(!effectTime)resetEffect('Effect complete.')}
    walker.tick(dt);game.tick(dt);
    const cleaning=['empty','ready'].includes(state);
    const target=cleaning?.64*Math.sin(time*.78):0;
    actor.position.x+=(target-actor.position.x)*Math.min(1,dt*5);
    actor.position.z=-.12;
    actor.rotation.y=cleaning?-.26:0;
    rig?.update(dt);
    cloth.visible=cleaning;
    cloth.position.x=actor.position.x-.31+.15*Math.sin(time*5);
    if(cleaning&&rig){
      const arm=actor.getObjectByName('arm-1');
      if(arm){arm.rotation.x= -1.15;arm.rotation.y=.3*Math.sin(time*5)}
    }
    juice.scale.y=level/3;juice.position.y=.015+.145*level/3;
    cup.quaternion.identity();cup.position.set(.39,.96,.78);
    if(state==='serve'){
      cup.position.z=.26+Math.min(1,elapsed)*.52;
      if(elapsed>=1)change('ready','Ready · Pick up your '+drinks[index][0]+'.');
    }else if(state==='held'||state==='sip'){
      const k=state==='sip'?Math.sin(Math.PI*Math.min(1,elapsed/.85)):0;
      cup.position.set(handX*(1-k),handY*(1-k)+1.24*k,2.17+.72*k);cup.rotation.x=k*.95;
      if(state==='sip'&&elapsed>=.85){
        level--;held();
        if(!level)startEffect();
      }
    }else if(state==='toss'){
      const k=Math.min(1,elapsed/.75);
      cup.position.set((away?handX:.39)*(1-k)-1.17*k,(away?handY:.96)*(1-k)+.96*k+Math.sin(k*Math.PI)*.58,(away?2.17:.78)*(1-k)+.66*k);
      cup.rotation.x=k*5;
      if(k===1){carried=null;choice=null;checkComfort();change('empty','Gio · A clean counter and a fresh start.');}
    }else if(state==='ready'&&!level&&elapsed>2){choice=null;checkComfort();change('empty','Gio · All tidied up.');}
    if(walker.active()&&['held','sip'].includes(state)){
      const o=carried||cam;
      o.updateWorldMatrix(true,false);
      const world=o.localToWorld(new T.Vector3(carried?.06:.28,carried?-.035:-.32,carried?-.08:-.62));
      counter.worldToLocal(world);cup.position.copy(world);
      if(carried){const q=carried.getWorldQuaternion(new T.Quaternion());cup.quaternion.copy(q);
        if(walker.immersive()&&level){const head=r.xr.getCamera(cam).getWorldPosition(new T.Vector3());head.y-=.12;const rim=cup.localToWorld(new T.Vector3(0,.32,0)),distance=rim.distanceTo(head);if(distance>.40)sipArmed=true;if(state==='held'&&sipArmed&&distance<.30){sipArmed=false;sip()}}}
    }
    r.render(scene,cam);
  }
  r.setAnimationLoop(draw);
}

