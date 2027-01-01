// Coordinates are shared by the collision grid, the planting plan and the route tests.
window.GioEstate = (function(){
 const N=15, step=2.6, start=1, finish=N-2;
 const cells=Array.from({length:N},()=>Array(N).fill(1));
 let seed=734;
 function random(){seed=seed*16807%2147483647;return seed/2147483647}
 function carve(x,z){
   cells[z][x]=0;
   const directions=[[2,0],[-2,0],[0,2],[0,-2]];
   while(directions.length){
     const [dx,dz]=directions.splice(Math.floor(random()*directions.length),1)[0];
     if(cells[z+dz]?.[x+dx]===1){
       cells[z+dz/2][x+dx/2]=0;
       carve(x+dx,z+dz);
     }
   }
 }
 carve(start,finish);
 function blocked(x,z){
   for(const dx of [-.31,.31])for(const dz of [-.31,.31])
     if(cells[Math.round((z+dz)/step)]?.[Math.round((x+dx)/step)]!==0)return true;
   return false;
 }
 function batch(parent,geo,mat,items){
   const group=new THREE.InstancedMesh(geo,mat,items.length),obj=new THREE.Object3D();
   items.forEach(([x,y,z,w,h,d,color],i)=>{
     obj.position.set(x,y,z);obj.scale.set(w,h,d);obj.updateMatrix();
     group.setMatrixAt(i,obj.matrix);
     if(color!=null)group.setColorAt(i,new THREE.Color(color));
   });
   parent.add(group);
 }
 function plaque(parent,title,sub,x,y,z,angle){
   const c=document.createElement('canvas');c.width=768;c.height=256;
   const g=c.getContext('2d');
   g.fillStyle='#103c36';g.fillRect(0,0,768,256);
   g.strokeStyle='#dcae63';g.lineWidth=6;g.strokeRect(9,9,750,238);
   g.lineWidth=2;g.strokeRect(21,21,726,214);
   g.textAlign='center';g.fillStyle='#fff2ce';g.font='bold 74px Georgia';g.fillText(title,384,118,690);
   g.font='34px Georgia';g.fillStyle='#ffd886';g.fillText(sub,384,188,690);
   const panel=new THREE.Mesh(new THREE.PlaneGeometry(2.34,.78),new THREE.MeshBasicMaterial({map:new THREE.CanvasTexture(c)}));
   panel.position.set(x,y,z);panel.rotation.y=angle;parent.add(panel);return panel;
 }
 function maze(){
   const scene=new THREE.Scene(),walls=[],flowers=[],trees=[],foliage=[],edges=[];
   scene.background=new THREE.Color(0xffebc3);scene.fog=new THREE.Fog(0xffebc3,9,37);
   const dome=new THREE.SphereGeometry(65,32,16),colors=[];
   for(let i=0;i<dome.attributes.position.count;i++){
     const elevation=Math.max(0,dome.attributes.position.getY(i)/65);
     const tone=new THREE.Color(0xffebc3).lerp(new THREE.Color(0x669dc1),Math.sqrt(elevation));
     colors.push(tone.r,tone.g,tone.b);
   }
   dome.setAttribute('color',new THREE.Float32BufferAttribute(colors,3));
   const sky=new THREE.Mesh(dome,new THREE.MeshBasicMaterial({side:THREE.BackSide,vertexColors:true,fog:false}));
   sky.position.set(18,0,18);scene.add(sky);
   scene.add(new THREE.HemisphereLight(0xfff8df,0x857651,.94));
   const sun=new THREE.DirectionalLight(0xffe3af,.68);sun.position.set(7,9,4);scene.add(sun);
   function tile(leaf){
     const c=document.createElement('canvas');c.width=c.height=256;
     const g=c.getContext('2d');g.fillStyle=leaf?'#174531':'#cba979';g.fillRect(0,0,256,256);
     for(let i=0;i<5200;i++){
       g.fillStyle=leaf?['#377139','#53803e','#214e2e','#306538'][i%4]:i%2?'#fff3ce55':'#815d3930';
       g.beginPath();g.ellipse(random()*256,random()*256,leaf?5:1,leaf?2:1,random()*4,0,7);g.fill();
     }
     const shade=g.createLinearGradient(0,0,0,256);
     shade.addColorStop(0,leaf?'#cbed6640':'#0000');shade.addColorStop(1,leaf?'#061f18aa':'#0000');
     g.fillStyle=shade;g.fillRect(0,0,256,256);
     const map=new THREE.CanvasTexture(c);map.wrapS=map.wrapT=THREE.RepeatWrapping;
     if(!leaf)map.repeat.set(N,N);
     return new THREE.MeshLambertMaterial({map});
   }
   const cube=new THREE.BoxGeometry(),round=new THREE.IcosahedronGeometry(1,1);
   batch(scene,cube,tile(false),[[18.2,-.1,18.2,40,.2,40]]);
   cells.forEach((row,j)=>row.forEach((wall,i)=>{
     if(!wall)return;
     const x=i*step,z=j*step,h=2.32+random()*.13;
     walls.push([x,h/2,z,step,h,step]);
     for(const [a,b] of [[1,0],[-1,0],[0,1],[0,-1]]){
       if(cells[j+b]?.[i+a]===0)edges.push([x+1.4*a,.006,z+1.4*b,a?.2:step,.012,b?.2:step]);
     }
     for(let k=0;k<12;k++){
       if(cells[j+[0,0,1,-1][k%4]]?.[i+[-1,1,0,0][k%4]]!==0)continue;
       const side=k%4,dx=side<2?(side?1.31:-1.31):random()*2-1,dz=side>=2?(side===2?1.31:-1.31):random()*2-1;
       const height=.18+random()*.27;
       foliage.push([x+dx,height*.44,z+dz,.19,height*.61,.19,k%2?0x639449:0x427438]);
       flowers.push([x+dx,height,z+dz,.085,.07,.085,[0xffcb88,0xfaa89a,0xffefda][k%3]]);
     }
     if((!i||!j||i===N-1||j===N-1)&&random()<.62)trees.push([x,2.6,z,.93,1+random()*3,.93,random()<.5?0x356244:0x254e40]);
   }));
   batch(scene,cube,tile(true),walls);
   batch(scene,cube,new THREE.MeshLambertMaterial({color:0x90744a}),edges);
   batch(scene,round,new THREE.MeshLambertMaterial(),foliage);
   batch(scene,new THREE.IcosahedronGeometry(.98,0),new THREE.MeshLambertMaterial(),flowers);
   batch(scene,round,new THREE.MeshLambertMaterial(),trees);
   plaque(scene,'The Laurel Maze','ENTRANCE   •   Find the golden gate',step,1.52,finish*step+1.28,Math.PI);
   plaque(scene,'Golden Gate','WALK HERE TO RETURN',finish*step,1.55,step-1.28,0);
   batch(scene,cube,new THREE.MeshLambertMaterial({color:0xba832e}),[-1,1].map(s=>[finish*step+s*1.15,1.4,step-1.14,.17,2.8,.2]));
   batch(scene,round,new THREE.MeshBasicMaterial({color:0xffe5a2}),[-1,1].map(s=>[finish*step+s*1.15,2.85,step-1.14,.2,.2,.2]));
   return scene;
 }
 return {maze,blocked,cells,step,spawn:[step,finish*step],goal:[finish*step,step],plaque,batch};
})();

// Gio's original GLB uses baked vertex colors; recolor only the known skin palette.
window.GioWarmComplexion=function(model){
  const palette={'120,61,38':[152,88,55],'100,47,29':[131,68,42],'129,67,42':[161,100,67],'71,33,21':[94,49,30]};
  model.traverse(o=>{
    if(o.name!=='Gio'||!o.geometry?.attributes?.color||o.userData.gioComplexion)return;
    const a=o.geometry.attributes.color;
    for(let i=0;i<a.count;i++){
      const key=[a.getX(i),a.getY(i),a.getZ(i)].map(v=>Math.round(v*255)).join(',');
      const rgb=palette[key];if(rgb)a.setXYZ(i,rgb[0]/255,rgb[1]/255,rgb[2]/255);
    }
    a.needsUpdate=true;o.userData.gioComplexion=true;
  });
};
// Accept a decoded, project-owned glTF. Keep the current character until a rig is ready.
window.attachGioRig=function(slot,gltf){
  const model=gltf.scene;
  window.GioWarmComplexion(model);
  let skinned=false;
  model.traverse(o=>{if(o.isSkinnedMesh&&o.skeleton)skinned=true});
  const clips=new Map(gltf.animations.map(c=>[c.name,c]));
  if(!skinned||!clips.has('idle'))throw Error('Gio needs a skin and an idle clip');
  const mixer=new THREE.AnimationMixer(model);
  const idle=mixer.clipAction(clips.get('idle'));
  let active=idle;
  function play(name){
    if(!clips.has(name))return;
    const next=mixer.clipAction(clips.get(name));
    if(active!==next)active.fadeOut(.18);
    next.reset().fadeIn(.18);
    if(next!==idle){next.setLoop(THREE.LoopOnce,1);next.clampWhenFinished=true;if(['wave','cheer','clap','dance'].includes(name))next.setDuration(Math.min(3,clips.get(name).duration));}
    active=next.play();
  }
  mixer.addEventListener('finished',()=>play('idle'));
  function dress(role){
    const selected=model.getObjectByName('outfit_'+role);
    if(!selected)return false;
    model.traverse(o=>{if(o.name.startsWith('outfit_'))o.visible=o===selected});
    return true;
  }
  if(slot.rig)throw Error('Gio already mounted');
  slot.root.children.forEach(o=>{if(o!==slot.hit)o.visible=false});
  slot.root.add(model);
  dress('storyteller');idle.play();
  slot.rig={dress,play,update:dt=>mixer.update(dt)};
  return slot.rig;
};

// One skeleton follows the active scene. Avoid duplicating GPU buffers for each role.
window.GioActor=(function(){
  const holder={root:new THREE.Group()};
  let host,role,elapsed=0,ready=false,delay=9;
  function load(){
    if(!THREE.GLTFLoader)return;
    new THREE.GLTFLoader().load('models/gio.glb',asset=>{
      asset.scene.traverse(o=>{if(o.isSkinnedMesh)o.frustumCulled=false});
      attachGioRig(holder,asset);
      ready=true;
    },undefined,err=>console.warn('Using the original Gio while the model is unavailable',err));
  }
  function play(action){
    if(!ready)return;
    delay=12;
    holder.rig.play(action);
  }
  function update(slot,outfit,dt){
    if(!ready||!slot)return;
    if(host!==slot){
      host=slot;
      slot.children.forEach(o=>{if(o.userData.kind!=='gio')o.visible=false});
      slot.add(holder.root);
      play('wave');
    }
    if(role!==outfit){role=outfit;holder.rig.dress(role)}
    elapsed+=dt;delay-=dt;
    if(delay<=0){
      play(role==='storyteller'||role==='professor'?'read':'point');
      delay=18+Math.sin(elapsed)*5;
    }
    holder.rig.update(dt);
  }
  return {load,play,update,ready:()=>ready};
})();
