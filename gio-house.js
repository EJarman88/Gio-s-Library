/* Walkable family home and fenced garden, uses the street's shared renderer. */
window.buildGioHouse=function(H,out,add,grp,box,cyl,ball,M,sign,tick){
  var blocks=[],targets=[],held=null;
  // Lightweight material tiles: generated once, shared by all meshes; no network fetches.
  // Grain, mortar, fabric and grass add depth without expensive geometry or dynamic shadows.
  var seeds=71452;
  function random(){seeds=(seeds*1664525+1013904223)>>>0;return seeds/4294967296;}
  function material(kind,base,repeatX,repeatY){
    var c=document.createElement('canvas');c.width=c.height=256;var q=c.getContext('2d');
    q.fillStyle=base;q.fillRect(0,0,256,256);
    function speck(n,colors,size){for(var i=0;i<n;i++){q.fillStyle=colors[i%colors.length];q.fillRect(random()*256,random()*256,random()*size+.5,random()*size+.5);}}
    if(kind==='wood'){
      for(var r=0;r<8;r++){var y=r*32; q.fillStyle=['#b98c5d','#c99c70','#b4895d','#d0a778'][r%4];q.fillRect(0,y,256,31);q.fillStyle='#755537';q.fillRect(0,y+31,256,1);q.fillRect((r%3)*64+30,y,1,31);}
      for(var i=0;i<190;i++){q.strokeStyle=i%2?'rgba(92,54,29,.14)':'rgba(255,235,198,.17)';q.beginPath();var y=random()*256;q.moveTo(0,y);q.bezierCurveTo(80,y+random()*4,170,y-random()*4,256,y);q.stroke();}
    }else if(kind==='siding'){
      for(var i=0;i<8;i++){var y=i*32;var g=q.createLinearGradient(0,y,0,y+32);g.addColorStop(0,'#c2b9a2');g.addColorStop(.14,'#f6ecda');g.addColorStop(.9,'#e7dbc3');g.addColorStop(1,'#b3aa98');q.fillStyle=g;q.fillRect(0,y,256,32);}
      speck(1800,['rgba(92,82,68,.05)','rgba(255,255,255,.08)'],2);
    }else if(kind==='roof'){
      for(var y=0;y<256;y+=32){for(var x=-64;x<256;x+=64){q.fillStyle=['#4f4946','#645853','#70645c','#58524f'][Math.floor(random()*4)];q.fillRect(x+(y%64?32:0),y,62,30);q.fillStyle='#393734';q.fillRect(x+(y%64?32:0),y+29,62,3);}}
      speck(2200,['rgba(255,255,255,.08)','rgba(0,0,0,.1)'],3);
    }else if(kind==='stone'){
      for(var y=0;y<256;y+=64){for(var x=-64;x<256;x+=64){q.fillStyle=['#bcb19c','#d2c4ad','#c8bba4','#b4aa97'][Math.floor(random()*4)];q.fillRect(x+(y%128?32:0)+1,y+1,61,61);}}
      speck(3400,['rgba(61,56,48,.09)','rgba(255,255,255,.18)'],3);
    }else if(kind==='grass'){
      speck(15000,['#78964f','#658749','#698840','#8ba35a','#546f37','#93ac61'],3);
    }else if(kind==='fabric'){
      for(var i=0;i<256;i+=3){q.fillStyle='rgba(255,255,255,.11)';q.fillRect(i,0,1,256);q.fillRect(0,i,256,1);}speck(1900,['rgba(0,0,0,.09)','rgba(255,255,255,.1)'],2);
    }else speck(3000,['rgba(80,65,40,.04)','rgba(255,255,255,.10)'],2);
    var tex=new THREE.CanvasTexture(c);tex.encoding=THREE.sRGBEncoding;tex.wrapS=tex.wrapT=THREE.RepeatWrapping;tex.repeat.set(repeatX||1,repeatY||1);tex.anisotropy=4;
    return new THREE.MeshStandardMaterial({map:tex,color:0xffffff,roughness:.91});
  }
  var palette={};
  // Canvas availability is checked to preserve non-browser collision tests.
  if(typeof document!=='undefined'){
    palette.wood=material('wood','#b98c5d',2,2);palette.siding=material('siding','#eee3cd',1,1);palette.roof=material('roof','#5f5650',3,2);
    palette.stone=material('stone','#8e8577',2,2);palette.grass=material('grass','#78964f',8,6);
    palette.fabric=material('fabric','#698e82',2,2);palette.rug=material('fabric','#927d65',2,2);
    palette.plaster=material('plaster','#f4ead9',2,2);
  }
  function mat(name,fallback){return palette[name]||fallback;}

  function bx(w,h,d,c,x,y,z){return add(H,box(w,h,d),c,x,y,z);}
  function block(x,z,w,d){blocks.push([x,z,w,d]);}
  function wall(x,z,w,d){bx(w,3.35,d,mat("plaster",0xf5e7cf),x,1.675,z);block(x,z,w,d);}
  function floor(w,d,c,x,z){bx(w,.07,d,c,x,.035,z);}
  function table(x,z,w,d){bx(w,.12,d,0xa56b42,x,.78,z);[-1,1].forEach(function(s){[-1,1].forEach(function(t){bx(.09,.72,.09,0x65462c,x+s*(w/2-.15),.36,z+t*(d/2-.12));});});block(x,z,w,d);}
  function plant(x,z){add(H,cyl(.23,.18,.38),0xab714a,x,.19,z);for(var i=0;i<6;i++){var a=i*1.05;add(H,ball(.25),0x47763c,x+Math.sin(a)*.18,.58+i%2*.12,z+Math.cos(a)*.18);}}
  function seat(x,z,c){bx(.78,.37,.8,c,x,.42,z);bx(.78,.7,.17,c,x,.76,z-.39);block(x,z,.78,.8);}
  floor(8,6,mat("wood",0xc99b6c),0,0);
  // Actual window apertures, with jambs, sills, glazing and exterior trim.
  wall(-4,0,.18,6);wall(4,0,.18,6);
  [-1,1].forEach(function(side){
    var z=side*3;
    [-1,1].forEach(function(dir){
      var x=dir*2.55;
      block(x,z,2.9,.18); // Collision remains unchanged: glazing is not a doorway.
      bx(2.9,1.35,.18,mat('plaster',0xf5e7cf),x,.675,z);
      bx(2.9,.65,.18,mat('plaster',0xf5e7cf),x,3.025,z);
      [-1,1].forEach(function(t){bx(.63,1.35,.18,mat('plaster',0xf5e7cf),x+t*1.135,2.025,z);});
      // Glass is translucent and does not occlude the view in VR.
      var glass=new THREE.MeshStandardMaterial({color:0xc4e6ed,transparent:true,opacity:.16,roughness:.12,metalness:.05,depthWrite:false,side:THREE.DoubleSide});
      bx(1.64,1.35,.025,glass,x,2.025,z);
      [-1,1].forEach(function(t){bx(.085,1.48,.25,0xfff5df,x+t*.82,2.025,z);bx(1.73,.085,.25,0xfff5df,x,2.025+t*.675,z);});
      bx(.055,1.35,.1,0xfff5df,x,2.025,z);bx(1.65,.055,.1,0xfff5df,x,2.025,z);
      bx(1.95,.12,.37,0xf7eedb,x,1.29,z+side*.10);
      // Exterior shiplap section and green shutters, not additional collision geometry.
      bx(2.9,1.35,.025,mat('siding',0xe7dbc4),x,.675,z+side*.103);
      bx(2.9,.65,.025,mat('siding',0xe7dbc4),x,3.025,z+side*.103);
      [-1,1].forEach(function(t){bx(.42,1.38,.075,0x497265,x+t*1.06,2.025,z+side*.15);for(var k=0;k<8;k++)bx(.4,.025,.018,0x31594d,x+t*1.06,1.42+k*.16,z+side*.196);});
    });
    bx(2.2,.6,.18,mat('siding',0xf5e7cf),0,3.05,z);
    // Door casing, open doorway and small threshold.
    [-1,1].forEach(function(t){bx(.12,2.73,.3,0x456251,t*1.06,1.365,z);});
    bx(2.22,.13,.30,0x456251,0,2.69,z);bx(2.1,.055,.45,mat('stone',0xb6aa96),0,.073,z);
  });
  [-1,1].forEach(function(t){bx(.025,3.3,6.0,mat('siding',0xe7dbc4),t*4.10,1.66,0);});
  bx(8.35,.18,6.35,0xf5e4ca,0,3.43,0);
  // Gabled timber roof: two inclined planes and filled triangular end walls.
  var rise=1.65,half=3.35,slope=Math.atan2(rise,half),length=Math.hypot(rise,half);
  [-1,1].forEach(function(t){var r=bx(8.75,.13,length+.28,mat('roof',0x5d524c),0,3.56+rise/2,t*half/2);r.rotation.x=t*slope;bx(8.8,.14,.15,0xe3d5ba,0,3.49,t*3.55);});
  var shape=new THREE.Shape();shape.moveTo(-3.35,0);shape.lineTo(3.35,0);shape.lineTo(0,rise);shape.closePath();
  [-1,1].forEach(function(t){var g=new THREE.Mesh(new THREE.ShapeGeometry(shape),new THREE.MeshStandardMaterial({color:0xe5d8c0,side:THREE.DoubleSide}));g.rotation.y=Math.PI/2;g.position.set(t*4.15,3.52,0);H.add(g);});
  bx(8.85,.12,.17,0x4b413b,0,5.23,0);
  // Cottage porch cover over the entrance, with warm brass sconces.
  bx(2.75,.13,1.65,mat('roof',0x5d524c),0,2.93,3.9);
  [-1,1].forEach(function(t){bx(.13,2.9,.13,0xf2e5cc,t*1.28,1.45,4.57);bx(.22,.12,.22,0xd1bda1,t*1.28,.08,4.57);bx(.16,.33,.15,0x98754a,t*1.2,2.22,3.22);bx(.105,.20,.16,new THREE.MeshBasicMaterial({color:0xffd69c}),t*1.2,2.22,3.28);});
  sign(H,'GIO’S HOUSE',2.3,0,2.8,3.21,0,'#456251','#fff3d6');
  floor(2.2,3,mat('stone',0xd6c7ac),0,4.65);floor(2.2,2.9,mat('stone',0xd6c7ac),0,-4.6);
  // Window boxes and potted flowers.
  [-2.55,2.55].forEach(function(x){bx(1.75,.22,.38,0x544e40,x,1.17,3.31);for(var k=0;k<6;k++){var px=x-.67+k*.27;add(H,ball(.16),0x64834b,px,1.36,3.33);add(H,ball(.095),[0xe9cf70,0xd98e86,0xf5e4c6][k%3],px,1.5,3.36);}});
  // Living room, dining kitchen, reading/bedroom corner.
  bx(2.6,.45,.85,mat("fabric",0x72958b),-2.35,.38,.85);bx(2.6,.65,.2,mat("fabric",0x72958b),-2.35,.78,1.25);[-1,1].forEach(function(s){bx(.18,.55,.86,mat("fabric",0x72958b),-2.35+s*1.23,.65,.85);});block(-2.35,.85,2.6,.85);
  bx(2.8,.025,1.9,mat("rug",0x846c50),-2.35,.085,-.1);table(-2.4,-.65,1.15,.58);
  bx(1.9,.2,1.3,0x9b6d48,2.5,.28,-1.8);bx(1.8,.24,1.25,0xe6dec8,2.5,.49,-1.8);bx(1.84,.12,.85,0x7193a2,2.5,.67,-1.5);bx(.85,.16,.32,0xffffff,2.5,.68,-2.25);block(2.5,-1.8,1.9,1.3);
  bx(1.9,.9,.6,0xc9b69a,2.7,.45,2.5);bx(1.94,.08,.65,0x846c50,2.7,.95,2.5);block(2.7,2.5,1.9,.6);
  bx(.55,.04,.45,0xb9c6c4,2.15,1,2.5);bx(.67,.06,.47,0x333e41,3.18,1,2.5);
  table(2.6,.35,1.15,.8);seat(3.18,-.42,0x9a795a);plant(-3.5,-2.5);plant(3.5,1.3);
  bx(1.8,1.8,.18,0x93663f,-3.65,1.01,-1.6).rotation.y=Math.PI/2;for(var k=0;k<3;k++){for(var j=0;j<6;j++)bx(.09,.33,.21,[0xb7725d,0x66897e,0xc9a45c][j%3],-3.49,.42+k*.55,-2.14+j*.19);}
  // Homework alcove under the rear window, clear of the central garden path.
  table(-2.08,-2.55,1.52,.68);
  bx(.65,.17,.57,0x38615b,-2.08,.45,-1.86);
  bx(.65,.61,.09,0x38615b,-2.08,.7,-1.59);
  [-.24,.24].forEach(x=>[-.22,.22].forEach(z=>bx(.06,.4,.06,0x65462c,-2.08+x,.2,-1.86+z)));
  block(-2.08,-1.86,.65,.61);
  bx(.55,.02,.37,0xfff3da,-2.13,.86,-2.52);
  bx(.018,.012,.37,0x9c7443,-2.13,.876,-2.52);
  bx(.22,.018,.018,0xdb9242,-1.79,.87,-2.39).rotation.y=.45;
  bx(.21,.04,.21,0x936733,-2.62,.86,-2.63);
  bx(.034,.42,.034,0x936733,-2.62,1.08,-2.63);
  add(H,cyl(.09,.18,.18,12),0xffce83,-2.62,1.32,-2.63);
  sign(H,'STUDY',1,-2.42,2.96,-2.89,0,'#214c44','#ffe1a2');
  // Soft furnishing details, picture frames, cabinet doors and a ceiling fixture.
  [-.77,0,.77].forEach(function(d){bx(.71,.15,.68,mat('fabric',0x72958b),-2.35+d,.67,.76);});
  [-1,1].forEach(function(d){var cushion=add(H,box(.42,.42,.13),d>0?0xe5be75:0xe8dccc,-2.35+d*.92,.94,1.08);cushion.rotation.z=d*.18;});
  for(var k=0;k<3;k++){bx(.56,.7,.06,0xe7d9be,2.1+k*.58,.48,2.17);bx(.19,.035,.07,0x8d734a,2.1+k*.58,.67,2.12);}
  bx(1.9,.17,.16,0xa48361,2.7,2.16,2.89);
  var fixture=add(H,cyl(.38,.5,.13,24),new THREE.MeshBasicMaterial({color:0xffe4b5}),0,3.30,0);
  // Backyard: fenced private lawn, patio, vegetable beds, ball, tree and reading bench.
  floor(10.8,8.9,mat("grass",0x78a958),0,-7.9);bx(4.2,.07,2.4,mat("stone",0xd1bda2),0,.065,-4.45);
  [[-5.4,-7.75,9],[5.4,-3.575,.65],[5.4,-8.875,6.75]].forEach(function(f){bx(.13,1.1,f[2],0xf6ead8,f[0],.55,f[1]);block(f[0],f[1],.13,f[2]);});
  // Side gate for friends (stands open) and the back door.
  [-3.9,-5.5].forEach(function(z){bx(.2,1.5,.2,0x8a5a34,5.4,.75,z);});bx(1.5,.9,.08,0xa56b42,6.15,.55,-5.5);
  sign(H,'FRIENDS GATE',1.5,5.48,1.75,-4.7,Math.PI/2,'#456251','#fff3d6');
  bx(.08,2.6,1.05,0x456251,-1.14,1.3,-3.56);sign(H,'BACKYARD',1.2,0,2.95,-2.89,0,'#456251','#fff3d6');
  bx(10.8,1.1,.13,0xf6ead8,0,.55,-12.2);block(0,-12.2,10.8,.13);
  [-1,1].forEach(function(s){bx(1.4,1.1,.13,0xf6ead8,s*4.7,.55,-3.35);block(s*4.7,-3.35,1.4,.13);});
  for(var i=0;i<15;i++){bx(.12,1.3,.12,0xe2cdb0,-5.4+i*.77,.65,-12.2);}
  bx(2.4,.12,.55,0xa56b42,-3.1,.48,-8.7);bx(2.4,.38,.1,0xa56b42,-3.1,.82,-8.96);[-1,1].forEach(function(s){bx(.15,.45,.45,0x68503d,-3.1+s*.9,.24,-8.7);});block(-3.1,-8.7,2.4,.6);
  add(H,cyl(.2,.36,2.3),0x71503b,-3.9,1.15,-10.7);add(H,ball(1.65),0x4f8542,-3.9,2.8,-10.7);block(-3.9,-10.7,.65,.65);
  [-1,1].forEach(function(s){floor(1.5,2.5,0x75533a,s*3.5,-6.4);for(var i=0;i<5;i++)add(H,ball(.19),0x4b8b3c,s*3.5,.2,-5.45-i*.42);block(s*3.5,-6.4,1.5,2.5);});
  // Warm, unlit fence lanterns share one material and the existing box batch.
  const glow=new THREE.MeshBasicMaterial({color:0xffdd92});
  for(let i=1;i<15;i+=3){
    const x=-5.4+i*.77;
    bx(.2,.29,.2,glow,x,1.42,-12.2);
    bx(.29,.07,.29,0x49372b,x,1.6,-12.2);
    bx(.27,.06,.27,0x49372b,x,1.26,-12.2);
  }
  // Garden detailing: raised bed rims, timber bench seat, soft pool of shade and flowers.
  [-1,1].forEach(function(d){var x=d*3.5;[-1,1].forEach(function(t){bx(.10,.28,2.5,0x88694b,x+t*.75,.15,-6.4);bx(1.5,.28,.1,0x88694b,x,.15,-6.4+t*1.25);});});
  for(var i=0;i<11;i++){var x=-4.8+i*.92;add(H,ball(.19),0x6c8a49,x,.24,-11.78);add(H,ball(.105),[0xdfae78,0xf1e2a7,0xcd83a4][i%3],x,.39,-11.78);}
  // Trampoline: walk on, press Jump to bounce high.
  var TX=2.6,TZ=-10.3,TR=1.25;add(H,cyl(TR,TR,.12,28),0x2b3445,TX,.5,TZ);
  var rim=add(H,new THREE.TorusGeometry(TR,.11,8,32),0x2a9d8f,TX,.56,TZ);rim.rotation.x=Math.PI/2;
  for(var n=0;n<6;n++)add(H,cyl(.05,.05,.5),0x555b66,TX+Math.sin(n*1.047)*1.05,.25,TZ+Math.cos(n*1.047)*1.05);
  // Swing.
  var SX=0,SZ=-11;[-.85,.85].forEach(function(x){bx(.12,2.7,.12,0xd1495b,SX+x,1.35,SZ);block(SX+x,SZ,.14,.14);});bx(1.82,.12,.12,0xd1495b,SX,2.7,SZ);
  var swingPivot=grp(H,SX,2.7,SZ);[-.3,.3].forEach(function(x){add(swingPivot,box(.035,2.1,.035),0x555b66,x,-1.05,0);});add(swingPivot,box(.75,.08,.32),0x1f1f24,0,-2.1,0);
  // Picnic reading spot under the tree: blanket and beanbags open the Read menu.
  var spots=[[-2.1,-10.6],[-1.5,-9.8],[-4.6,-9.6]];
  var blanket=bx(1.9,.04,1.5,0xc0392b,-2.1,.1,-10.6);[-.45,.45].forEach(function(d){bx(.2,.045,1.5,0xf6ead8,-2.1+d,.103,-10.6);bx(1.9,.046,.18,0xf6ead8,-2.1,.104,-10.6+d*.8);});
  var bags=[[-1.25,-9.75,0xe6a23c],[-4.6,-9.55,0x6b3f86]].map(function(b){var m=add(H,ball(.46),b[2],b[0],.27,b[1]);m.scale.y=.62;return m;});
  [blanket].concat(bags).forEach(function(m){m.userData.read=true;targets.push(m);});
  sign(H,'READ HERE',1.2,-2.2,2.3,-11.9,0,'#fbf6ea','#1e6e69');
  var playBall=add(H,ball(.25),0xd7a449,2,.27,-9);playBall.userData.pickup=true;targets.push(playBall);
  function pick(o,ctrl){if(o!==playBall)return false;if(held){H.attach(playBall);playBall.position.y=.27;held=null;}else if(ctrl){ctrl.attach(playBall);playBall.position.set(0,-.06,-.35);held=ctrl;}else {playBall.position.x=playBall.position.x>0?-2:2;}return true;}
  function release(ctrl){if(held===ctrl){H.attach(playBall);playBall.position.y=.27;held=null;}}
  // Batch only static, noninteractive box meshes with shared materials. Keep the
  // reading targets, moving swing and ball as independent objects for picking.
  var batches=new Map();
  H.children.slice().forEach(function(o){if(!o.isMesh||o.geometry.type!=='BoxGeometry'||o.material.transparent||targets.indexOf(o)!==-1)return;var key=o.material.uuid;if(!batches.has(key))batches.set(key,[]);batches.get(key).push(o);});
  batches.forEach(function(list){if(list.length<3)return;var geo=new THREE.BoxGeometry(1,1,1),inst=new THREE.InstancedMesh(geo,list[0].material,list.length),mx=new THREE.Matrix4(),scale=new THREE.Vector3();
    list.forEach(function(o,i){var g=o.geometry.parameters;scale.set(g.width,g.height,g.depth).multiply(o.scale);mx.compose(o.position,o.quaternion,scale);inst.setMatrixAt(i,mx);H.remove(o);o.geometry.dispose();});
    inst.instanceMatrix.needsUpdate=true;inst.castShadow=true;inst.receiveShadow=true;H.add(inst);
  });
  H.updateMatrixWorld(true);
  return {blocked:function(x,z){var p=H.worldToLocal(new THREE.Vector3(x,0,z));return blocks.some(function(b){return Math.abs(p.x-b[0])<b[2]/2+.29&&Math.abs(p.z-b[1])<b[3]/2+.29;});},targets:targets,pick:pick,release:release,
    swing:swingPivot,swingSpot:H.localToWorld(new THREE.Vector3(SX,0,SZ+.35)),
    trampoline:H.localToWorld(new THREE.Vector3(TX,0,TZ)),trampolineRadius:TR,
    readSpots:spots.map(function(q){return H.localToWorld(new THREE.Vector3(q[0],0,q[1]));})};
};

