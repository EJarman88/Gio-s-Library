// Local drink state is discarded on room changes. No points or purchases.
export function bar(adult){
  const $=id=>document.getElementById(id),host=$('counter'),T=window.THREE;
  const reduced=matchMedia('(prefers-reduced-motion: reduce)');
  const drinks=[['Mango sun','#ffab22'],['Berry splash','#b92162'],['Kiwi lime','#90cf51']];
  if(adult){
    drinks.push(['Sunset cocktail','#ee5545'],['Violet cocktail','#8663e9']);
    $('menu').textContent='Gio’s cocktail bar';
    $('motion').hidden=reduced.matches;
  }
  const scene=new T.Scene(),cam=new T.PerspectiveCamera(36,2,.02,20);
  cam.position.set(0,1.54,3.65);cam.lookAt(0,1.19,0);
  const r=new T.WebGLRenderer({antialias:false});
  r.outputEncoding=T.sRGBEncoding;
  const w=Math.min(960,Math.round(host.clientWidth*1.25));
  r.setSize(w,w/2,false);
  host.append(r.domElement);
  const wood=0x613327,trim=0xd8a456,teal=0x124949;
  function mesh(parent,g,color,x,y,z){
    const m=new T.Mesh(g,new T.MeshLambertMaterial({color}));
    m.material.color.convertSRGBToLinear();
    m.position.set(x,y,z);parent.add(m);return m;
  }
  const box=(w,h,d,color,x,y,z)=>mesh(scene,new T.BoxGeometry(w,h,d),color,x,y,z);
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
        cyl(scene,.074,.08,.26,color,x,h+.165,-1.16);
        cyl(scene,.032,.07,.085,color,x,h+.33,-1.16);
        cyl(scene,.035,.035,.065,trim,x,h+.4,-1.16);
        cyl(scene,.08,.081,.1,0xffdea4,x,h+.17,-1.16);
      }
    }
    cyl(scene,.012,.012,1,trim,side*1.44,2.72,.12);
    cyl(scene,.065,.24,.22,trim,side*1.44,2.19,.12);
    mesh(scene,new T.SphereGeometry(.105,16,12),0xffda81,side*1.44,2.07,.12).material.emissive.setHex(0xffad43);
  }
  box(6,.96,.9,wood,0,.4,.63);
  box(6,.09,1,0x292437,0,.905,.63);
  for(let j=-10;j<=10;j++)box(.028,.82,.03,trim,j*.2,.42,1.09);
  box(6,.04,.05,trim,0,.82,1.1);
  box(.69,.03,.53,0xb5acab,-1.17,.959,.66);
  box(.61,.036,.45,0x152432,-1.17,.96,.66);
  // Batch the fixed shelving and bottles by shape and color.
  const groups=new Map();
  for(const m of scene.children.filter(m=>m.isMesh)){
    const key=JSON.stringify(m.geometry.parameters)+m.material.color.getHexString();
    if(!groups.has(key))groups.set(key,[]);
    groups.get(key).push(m);
  }
  for(const group of groups.values()){
    if(group.length<2)continue;
    const mesh=new T.InstancedMesh(group[0].geometry,group[0].material,group.length);
    group.forEach((m,i)=>{m.updateMatrix();mesh.setMatrixAt(i,m.matrix);scene.remove(m)});
    scene.add(mesh);
  }
  // Small Art Deco frames between the two bottle shelves.
  if(window.GioFamilyFrames){
    GioFamilyFrames.mount(T,scene,5,[-.64,2.10,-1.34],0,.50,.55,{frame:0x562b34,trim:0xc99452});
    GioFamilyFrames.mount(T,scene,'storyteller',[0,2.12,-1.34],0,.50,.66,{frame:0x562b34,trim:0xc99452});
    GioFamilyFrames.mount(T,scene,0,[.64,2.10,-1.34],0,.50,.55,{frame:0x562b34,trim:0xc99452});
  }
  const cloth=box(.28,.028,.18,0xffedcf,0,.97,.35);
  const actor=new T.Group();scene.add(actor);
  let rig;
  new T.GLTFLoader().load('/models/gio.glb',g=>{
    rig=attachGioRig({root:actor},g);rig.dress('manager');rig.play('wave');
  });
  const cup=new T.Group();scene.add(cup);
  const glass=cyl(cup,.113,.079,.32,0xd3ffff,0,.16,0);
  Object.assign(glass.material,{transparent:true,opacity:.25,depthWrite:false});
  const juice=cyl(cup,.104,.075,.29,0xffac22,0,.15,0);
  cyl(cup,.081,.081,.018,trim,0,.009,0);
  cyl(cup,.009,.009,.34,0xffe4af,.03,.28,0).rotation.z=-.32;
  cyl(cup,.065,.065,.019,0xbedb42,-.081,.31,0).rotation.x=1.57;
  let state='empty',level=0,index=0,elapsed=0,time=0,away=false;
  function change(next,text){
    state=next;elapsed=0;
    view.style.touchAction=state==='held'?'none':'pan-y';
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
      index=i;level=3;juice.material.color.set(color).convertSRGBToLinear();rig?.play('point');
      change('serve','Gio · One '+name+' coming right up.');
    };
    $('orders').append(b);
  });
  let handX=.43,handY=1.04;
  const view=r.domElement;
  view.onpointerdown=e=>{
    if(state==='ready'){held();return}
    if(state==='held')view.setPointerCapture(e.pointerId);
  };
  view.onpointermove=e=>{
    if(state!=='held'||!view.hasPointerCapture(e.pointerId))return;
    const b=view.getBoundingClientRect();
    handX=Math.max(-.75,Math.min(.75,((e.clientX-b.left)/b.width-.5)*1.9));
    handY=Math.max(.97,Math.min(1.47,1.73-(e.clientY-b.top)/b.height*.94));
  };
  view.onpointerup=e=>{
    if(state==='held'&&view.hasPointerCapture(e.pointerId)&&handX<-.47&&handY<1.15)$('sink').click();
  };
  function held(){change('held',level?drinks[index][0]+' · '+level+' sips left · Drag to carry':'Empty · Set it down for Gio or toss it into the sink.')}
  $('lift').onclick=()=>state==='ready'?held():change('ready',level?'On the counter.':'Gio · I’ll take care of that.');
  $('sip').onclick=()=>change('sip','Taking a sip…');
  $('sink').onclick=()=>{away=state==='held';change('toss','Into the sink!')};
  change('empty','Gio · What can I pour for you?');
  const clock=new T.Clock();
  function draw(){
    requestAnimationFrame(draw);
    const dt=Math.min(clock.getDelta(),.2);
    if($('bar').hidden)return;
    time+=dt;elapsed+=dt;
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
    cup.rotation.x=0;cup.position.set(.39,.96,.78);
    if(state==='serve'){
      cup.position.z=.26+Math.min(1,elapsed)*.52;
      if(elapsed>=1)change('ready','Ready · Pick up your '+drinks[index][0]+'.');
    }else if(state==='held'||state==='sip'){
      const k=state==='sip'?Math.sin(Math.PI*Math.min(1,elapsed/.85)):0;
      cup.position.set(handX*(1-k),handY*(1-k)+1.24*k,2.17+.72*k);cup.rotation.x=k*.95;
      if(state==='sip'&&elapsed>=.85){
        level--;held();
        if(!level&&index>=3&&$('motion').querySelector('input').checked&&!reduced.matches){
          // Move the tabletop controls and scene together. Never move a headset camera.
          $('bar').animate([0,2,-2,1,-1,0].map(n=>({transform:'rotate('+n+'deg) translateX('+n*3+'px)'})),{duration:2700,easing:'ease-out'});
        }
      }
    }else if(state==='toss'){
      const k=Math.min(1,elapsed/.75);
      cup.position.set((away?handX:.39)*(1-k)-1.17*k,(away?handY:.96)*(1-k)+.96*k+Math.sin(k*Math.PI)*.58,(away?2.17:.78)*(1-k)+.66*k);
      cup.rotation.x=k*5;
      if(k===1)change('empty','Gio · A clean counter and a fresh start.');
    }else if(state==='ready'&&!level&&elapsed>2)change('empty','Gio · All tidied up.');
    r.render(scene,cam);
  }
  draw();
}
