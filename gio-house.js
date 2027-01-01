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
    }else if(kind==='rug'){
      q.fillStyle='#693135';q.fillRect(0,0,256,256);
      for(const [pad,color,width] of [[5,'#bf925d',3],[10,'#164845',5],[17,'#e9be77',2],[23,'#b17343',1]]){
        q.strokeStyle=color;q.lineWidth=width;q.strokeRect(pad,pad,256-2*pad,256-2*pad);
      }
      for(let j=0;j<7;j++)for(let i=0;i<7;i++){
        const x=41+i*29,y=41+j*29;
        q.fillStyle=(i+j)%2?'#234843':'#b57349';
        q.beginPath();q.moveTo(x,y-13);q.lineTo(x+10,y);q.lineTo(x,y+13);q.lineTo(x-10,y);q.fill();
        q.fillStyle='#e3be84';q.fillRect(x-2,y-2,4,4);
      }
      speck(5000,['#fff9d414','#24100921'],2);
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
    palette.fabric=material('fabric','#698e82',2,2);palette.rug=material('rug','#693135',1,1);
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
    // The central passage continues through to the yard. Both cross halls are two metres wide.
  const oak=0x71412b, ivory=0xffefd4, green=0x24554e, brass=0xb08243;
  const light=new THREE.MeshBasicMaterial({color:0xffe6ae});
  function opening(x,label,side){
    for(const d of [-1,1]){
      wall(x,d*2,.18,2);
      bx(.26,2.52,.11,green,x,1.26,d*1.01);
    }
    bx(.18,.85,2,mat('plaster',ivory),x,2.925,0);
    bx(.28,.14,2.14,green,x,2.52,0);
    sign(H,label,1.94,x-side*.11,2.94,0,-side*Math.PI/2,green,'#fce2b0');
  }
  function pendant(x,z){
    bx(.038,.7,.038,brass,x,3,z);
    add(H,cyl(.18,.32,.23,16),light,x,2.63,z);
    bx(.19,.05,.19,brass,x,2.77,z);
  }
  function windowBay(x,d){
    const z=d*3;
    block(x,z,4,.18);
    for(const s of [-1,1]){
      bx(.83,3.35,.18,mat('plaster',ivory),x+s*1.585,1.675,z);
      bx(.12,1.78,.29,green,x+s*1.17,1.95,z);
      bx(2.5,.11,.31,green,x,1.95+s*.86,z);
      bx(.06,1.65,.1,ivory,x+s*.41,1.95,z);
    }
    bx(2.34,1.1,.18,mat('siding',ivory),x,.55,z);
    bx(2.34,.55,.18,mat('siding',ivory),x,3.075,z);
    bx(2.38,.055,.1,ivory,x,1.98,z);
    bx(2.33,1.68,.02,new THREE.MeshStandardMaterial({color:0xc5ebef,opacity:x===10?.88:.18,transparent:true,depthWrite:false}),x,1.95,z);
    bx(2.7,.12,.44,ivory,x,1.05,z);
  }
  for(const s of [-1,1]){
    opening(4*s,s<0?'FAMILY ROOM':'BEDROOM',s);
    opening(8*s,s<0?'STUDY & PLAY':'BATH',s);
    wall(12*s,0,.18,6);
    floor(8,6,mat('wood',oak),8*s,0);
    bx(8,.16,6.22,ivory,8*s,3.43,0);
    for(const d of [-1,1]){
      windowBay(6*s,d);windowBay(10*s,d);
      bx(8.2,.16,3.72,mat('roof',green),8.1*s,4.17,1.68*d).rotation.x=d*.36;
      bx(8.34,.19,.18,ivory,8.1*s,3.5,3.37*d);
    }
    bx(8.32,.16,.19,oak,8.1*s,4.86,0);
    const gable=new THREE.Shape();
    gable.moveTo(-3.36,0);gable.lineTo(3.36,0);gable.lineTo(0,1.29);gable.closePath();
    const face=add(H,new THREE.ShapeGeometry(gable),new THREE.MeshLambertMaterial({color:ivory,side:THREE.DoubleSide}),12*s,3.5,0);
    face.rotation.y=Math.PI/2;
    for(const x of [6*s,10*s]){
      pendant(x,0);
      bx(3.68,.024,3.73,mat('rug',green),x,.086,0);
      for(const d of [-1,1])bx(3.77,.15,.07,oak,x,.145,d*2.87);
    }
  }
  // Timber panelling and a picture rail face both sides of each arch.
  for(const x of [-8,-4,4,8])for(const d of [-1,1]){
    bx(.215,.86,1.8,green,x,.53,2*d);
    bx(.26,.072,1.9,brass,x,.96,2*d);
    bx(.265,.14,1.9,oak,x,.14,2*d);
    if(d===1)bx(.27,.16,6,oak,x,3.26,0);
    for(const t of [-.72,0,.72])bx(.23,.7,.055,oak,x,.56,2*d+t);
  }
  if(typeof Image!=='undefined'){
    for(const [x,z,file,photoIndex] of [[-4,1.94,'mountain',0],[-8,-1.97,'forest',1],[4,-1.96,'treehouse',5]]){
      const photo=(window.GIO_FAMILY_GALLERY||[])[photoIndex];
      let art;
      if(photo&&photo.src){
        const c=document.createElement('canvas');c.width=512;c.height=256;
        const ctx=c.getContext('2d');ctx.fillStyle='#e7d9c2';ctx.fillRect(0,0,512,256);
        art=new THREE.CanvasTexture(c);
        const im=new Image();im.onload=function(){const scale=Math.min(512/im.naturalWidth,256/im.naturalHeight),w=im.naturalWidth*scale,h=im.naturalHeight*scale;ctx.drawImage(im,(512-w)/2,(256-h)/2,w,h);art.needsUpdate=true;};im.src=photo.src;
      }else art=new THREE.TextureLoader().load('realms/fireside/assets/'+file+'-thumb.jpg');
      bx(.26,.96,1.72,oak,x,1.91,z);
      bx(.276,.86,1.62,brass,x,1.91,z);
      bx(.29,.76,1.52,new THREE.MeshBasicMaterial({map:art}),x,1.91,z);
    }
  }
  // Gio keeps a portrait at the family-room entrance, away from walkways.
  if(window.GioFamilyFrames)GioFamilyFrames.mount(THREE,H,'manager',[-3.84,1.92,-1.94],Math.PI/2,.77,.98);
  // East suite. Leave a straight, furniture-free route to the washroom.
  bx(1.96,.38,1.74,oak,6,.29,-1.9);block(6,-1.9,1.96,1.74);
  bx(2,.92,.13,green,6,.54,-2.72);
  bx(1.94,.25,1.68,ivory,6,.59,-1.9);
  bx(1.98,.14,1.16,mat('fabric',green),6,.76,-1.64);
  bx(2,.055,.28,brass,6,.85,-1.39);
  for(const s of [-1,1]){
    bx(.81,.16,.4,ivory,6+s*.45,.8,-2.47);
    bx(.5,.62,.5,oak,6+s*1.38,.39,-2.44);
    block(6+s*1.38,-2.44,.5,.5);
    bx(.4,.22,.41,light,6+s*1.38,.86,-2.44);
  }
  bx(2.46,.93,.63,oak,6,.54,2.46);block(6,2.46,2.46,.63);
  for(let i=0;i<6;i++){
    const x=5.23+.77*(i%3),y=.35+Math.floor(i/3)*.39;
    bx(.73,.35,.06,green,x,y,2.13);bx(.15,.04,.07,brass,x,y,2.07);
  }
  // Enamel tub, tiled splash wall, basin, mirror and toilet.

  bx(3.75,.05,5.76,mat('stone',ivory),10,.102,0);
  block(10,-2.06,2.63,1.18);
  bx(2.63,.52,1.18,ivory,10,.4,-2.06);
  bx(2.38,.03,.94,0x8ec6c1,10,.67,-2.06);
  for(let i=0;i<10;i++)bx(.024,3.2,.56,i%2?0x40716b:0x497e76,11.89,1.7,-2.53+i*.56);
  bx(.08,.52,.08,brass,11.28,.75,-2.06);bx(.32,.08,.08,brass,11.16,1,-2.06);
  bx(.65,.87,1.45,green,11.46,.56,.35);block(11.46,.35,.65,1.45);
  bx(.75,.08,1.56,ivory,11.43,1.02,.35);
  add(H,cyl(.34,.24,.15,20),ivory,11.4,1.11,.35);
  bx(.09,1.26,1.12,brass,11.81,1.96,.35);bx(.1,1.15,1.01,0xaacacc,11.79,1.96,.35);
  bx(.63,.88,.27,ivory,9.12,.56,2.53);
  add(H,cyl(.34,.21,.48,16),ivory,9.12,.37,2.09).scale.z=1.26;
  add(H,cyl(.35,.35,.07,16),0xfdfaf4,9.12,.63,2.09).scale.z=1.26;
  block(9.12,2.19,.75,1.1);
  // Kitchen banquette, family sofa and study use the former cottage furniture.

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
  bx(2.6,.45,.85,mat("fabric",0x72958b),-6,.38,1.92);bx(2.6,.65,.2,mat("fabric",0x72958b),-6,.78,2.32);[-1,1].forEach(function(s){bx(.18,.55,.86,mat("fabric",0x72958b),-6+s*1.23,.65,1.92);});block(-6,1.92,2.6,.85);
  table(-6,-1.85,1.65,.74);
  plant(-7.46,-2.36);plant(-4.6,2.31);
  table(2.42,-1.92,1.43,.83);seat(2.42,-2.48,green);
  table(-2.55,2.16,1.86,.71);plant(-3.51,-2.43);
  sign(H,'HOUSEHOLD',1.7,-2.46,2.97,2.88,Math.PI,'#24554e','#fff0c9');
  for(let j=0;j<3;j++){
    bx(.42,.025,.5,[0xffedb5,0xc2dcc9,0xefb88e][j],-3.12+j*.55,.859,2.15);
    bx(.2,.018,.06,brass,-3.12+j*.55,.88,2.32);
  }
  table(-10,2.12,2.47,.99);
  for(let i=0;i<36;i++)bx(.24,.025,.14,(i+Math.floor(i/6))%2?green:ivory,-10.6+.24*(i%6),.856,1.77+.14*Math.floor(i/6));
  sign(H,'NUMBER CLUB',1.86,-10,2.97,2.88,Math.PI,'#24554e','#fff0c9');
  for(let i=0;i<4;i++){
    bx(.44,.08,4.5,oak,-11.62,.33+i*.54,0);
    for(let j=0;j<22;j++)bx(.32,.29+(j%4)*.04,.15,[brass,green,0x883831,0x355170][(j+i)%4],-11.61,.55+i*.54,-2+j*.19);
  }
  block(-11.62,0,.5,4.5);

  bx(1.9,.9,.6,0xc9b69a,2.7,.45,2.5);bx(1.94,.08,.65,0x846c50,2.7,.95,2.5);block(2.7,2.5,1.9,.6);
  bx(.55,.04,.45,0xb9c6c4,2.15,1,2.5);bx(.67,.06,.47,0x333e41,3.18,1,2.5);
  // Homework alcove under the rear window, clear of the central garden path.
  table(-10.0,-2.55,1.52,.68);
  bx(.65,.17,.57,0x38615b,-10.0,.45,-1.86);
  bx(.65,.61,.09,0x38615b,-10.0,.7,-1.59);
  [-.24,.24].forEach(x=>[-.22,.22].forEach(z=>bx(.06,.4,.06,0x65462c,-10.0+x,.2,-1.86+z)));
  block(-10.0,-1.86,.65,.61);
  bx(.55,.02,.37,0xfff3da,-10.05,.86,-2.52);
  bx(.018,.012,.37,0x9c7443,-10.05,.876,-2.52);
  bx(.22,.018,.018,0xdb9242,-9.71,.87,-2.39).rotation.y=.45;
  bx(.21,.04,.21,0x936733,-10.54,.86,-2.63);
  bx(.034,.42,.034,0x936733,-10.54,1.08,-2.63);
  add(H,cyl(.09,.18,.18,12),0xffce83,-10.54,1.32,-2.63);
  sign(H,'STUDY',1,-10.34,2.96,-2.89,0,'#214c44','#ffe1a2');
  // Dishes, faucet and stovetop, kept clear of the cross hall.
  for(const side of [-1,1]){
    add(H,cyl(.17,.15,.027,16),ivory,2.42+side*.43,.86,-1.94);
    bx(.025,.015,.28,brass,2.42+side*.66,.86,-1.94);
    add(H,cyl(.105,.105,.018,12),0x65615e,3.18+side*.145,1.04,2.5);
  }
  bx(.048,.32,.048,brass,2.15,1.16,2.74);bx(.048,.05,.21,brass,2.15,1.3,2.65);
  // Soft furnishing details, picture frames, cabinet doors and a ceiling fixture.
  [-.77,0,.77].forEach(function(d){bx(.71,.15,.68,mat('fabric',0x72958b),-6+d,.67,1.83);});
  [-1,1].forEach(function(d){var cushion=add(H,box(.42,.42,.13),d>0?0xe5be75:0xe8dccc,-6+d*.92,.94,2.15);cushion.rotation.z=d*.18;});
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
    // Physical practice stations. Tools return to their racks; nothing changes real allowance.
  const tools=[],stations=[],vel=new THREE.Vector3(),lastBall=new THREE.Vector3(),sample=new THREE.Vector3(),tip=new THREE.Vector3(),tmp=new THREE.Vector3(),up=new THREE.Vector3(0,1,0),rot=new THREE.Quaternion();
  let active=null,desktop=null,notice='',flight=false,ballSample=false;
  const say=s=>{notice=s};
  function obj(root,g,c,x,y,z){return add(root,g,c,x,y,z)}
  function tool(id,label,x,y,z,design){
    const root=grp(H,x,y,z),t={id,label,root,home:root.position.clone(),prev:null,controller:null};design(root,t);
    root.children.forEach(o=>{o.userData.practiceTool=t;targets.push(o)});
    tools.push(t);return t;
  }
  function station(id,label,x,y,z,pieces,done){
    const mesh=bx(.34,.025,.34,0xf1c66e,x,y,z);
    const s={id,label,mesh,home:mesh.position.clone(),pieces,done,progress:0,cool:0};
    mesh.userData.practiceStation=s;targets.push(mesh);stations.push(s);return s;
  }
  const label=(text,x,y,z,angle=0)=>sign(H,text,1.65,x,y,z,angle,'#24554e','#fff0c9');
  const can=tool('water','Watering can',2.05,.85,-4.85,(r,t)=>{
    obj(r,cyl(.14,.12,.27,12),0x438b82,0,0,0);
    obj(r,box(.09,.10,.22),0x438b82,0,.02,-.19);
    obj(r,cyl(.075,.075,.06,12),0xcbb96b,0,.03,-.31).rotation.x=Math.PI/2;
    obj(r,new THREE.TorusGeometry(.13,.027,8,16),0x438b82,0,.18,.02);
    t.tip=new THREE.Vector3(0,.03,-.34);
  });
  const drops=Array.from({length:9},()=>obj(H,ball(.026),0x73c6ee,0,0,0));drops.forEach(d=>d.visible=false);
  const wet=station('water','Water the vegetable bed',2.85,.22,-6.15,[],()=>{});
  label('GRIP CAN · TILT TO WATER',2.9,1.55,-7.5);
  function longTool(id,name,x,y,z,color,head){
    return tool(id,name,x,y,z,(r,t)=>{
      obj(r,cyl(.025,.025,1,10),0x98704a,0,-.44,0);
      obj(r,box(.32,.10,.16),color,0,-.95,0);
      if(head==='rake')for(let k=0;k<5;k++)obj(r,box(.02,.08,.17),color,(k-2)*.065,-.99,-.07);
      t.tip=new THREE.Vector3(0,-.99,0);
    });
  }
  function mess(id,label,x,z,color,y=.088){
    const pieces=Array.from({length:8},(_,k)=>{const a=k*2.4;return bx(.085,.018,.1,color,x+Math.sin(a)*.35,y,z+Math.cos(a)*.35)});
    return station(id,label,x,y+.015,z,pieces,()=>{});
  }
  longTool('sweep','Broom',-2.9,1.06,1.15,0xc19b54,'broom');
  mess('sweep','Sweep the floor',-2.25,.7,0x936d42);
  label('GRIP BROOM · SWEEP',-2.6,1.8,2.8,Math.PI);
  longTool('mop','Mop',9.0,1.06,-1.0,0x88b3d3,'mop');
  mess('mop','Mop the floor',10.2,.15,0x5fa7c9,.135);
  label('GRIP MOP · CLEAN',10,1.82,-2.8);
  longTool('rake','Garden rake',-1.65,1.06,-5.2,0x8d9293,'rake');
  mess('rake','Rake the leaves',-1.85,-7.1,0xbf783d);
  label('GRIP RAKE · RAKE LEAVES',-2.3,1.6,-7.65);
  const seed=tool('plant','Seed packet',-2.3,.86,-5.25,(r,t)=>{obj(r,box(.13,.18,.045),0xe8bd64,0,0,0);t.tip=new THREE.Vector3(0,0,0)});
  const sprouts=Array.from({length:3},(_,i)=>{const p=obj(H,ball(.15),0x78aa4d,-3.45,.40,-5.7-i*.45);p.scale.set(.8,1.25,.8);p.visible=false;return p});
  const soil=station('plant','Plant the seeds',-2.85,.30,-6.2,[],()=>{sprouts.forEach(p=>p.visible=true)});
  label('GRIP SEEDS · LOWER TO SOIL',-3.15,1.6,-7.75);
  const cloth=tool('fold','Towel',5.45,1.06,2.43,(r,t)=>{obj(r,box(.24,.045,.30),0xc7d7e6,0,0,0);t.tip=new THREE.Vector3(0,0,0)});
  const folded=bx(.18,.11,.18,0xc7d7e6,6.76,1.07,2.43);folded.visible=false;
  const folding=station('fold','Fold towel on the dresser',6.2,1.03,2.43,[],()=>{folded.visible=true});
  const sponge=tool('wash','Sponge',2.29,1.10,2.23,(r,t)=>{obj(r,box(.12,.07,.18),0xf7c75b,0,0,0);t.tip=new THREE.Vector3(0,0,0)});
  const dirty=obj(H,cyl(.19,.19,.035,16),0x846947,2.47,1.02,2.50);
  const washing=station('wash','Scrub the dish',2.47,1.05,2.50,[],()=>{dirty.material=M(0xffeee0)});
  label('GRIP SPONGE · WASH DISH',2.7,1.95,2.87,Math.PI);
  const drawer=bx(.73,.35,.07,0x2e6b60,5.23,.35,2.06);
  drawer.userData.practiceDrawer=true;targets.push(drawer);let drawerOpen=false;
  const handle=bx(.15,.045,.10,0xd9ac68,5.23,.35,2.00);handle.userData.practiceDrawer=true;targets.push(handle);
  function advance(s,amount){
    if(s.progress>=1)return;
    const old=s.progress;s.progress=Math.min(1,s.progress+amount);
    s.pieces.forEach((p,i)=>{if(i<Math.floor(s.progress*s.pieces.length))p.visible=false});
    if(s===wet)s.mesh.material=M(s.progress>=1?0x489d70:0x6aab91);
    if(s.progress>=1){s.done();s.mesh.material=M(0x55ba81);say(s.label+' — complete! Practice only.')}
    else if(Math.floor(old*4)!==Math.floor(s.progress*4))say(s.label+' · '+Math.round(s.progress*100)+'%');
  }
  var playBall=add(H,ball(.25),0xd7a449,2,.27,-9);playBall.userData.pickup=true;targets.push(playBall);
  function returnTool(t){H.attach(t.root);t.root.position.copy(t.home);t.root.rotation.set(0,0,0);t.controller=null;t.prev=null;active=null;}
  function nearPick(ctrl){
    ctrl.updateWorldMatrix(true,false);ctrl.getWorldPosition(tmp);
    return targets.find(o=>{if(!o.userData.practiceTool&&o!==playBall)return false;o.getWorldPosition(sample);return sample.distanceTo(tmp)<.32});
  }
  function pick(o,ctrl){
    if(o.userData.practiceDrawer){drawerOpen=!drawerOpen;drawer.position.z=drawerOpen?1.76:2.06;handle.position.z=drawerOpen?1.70:2; say(drawerOpen?'Drawer opened':'Drawer closed');return true}
    const t=o.userData.practiceTool,s=o.userData.practiceStation;
    if(t){
      if(ctrl){
        if(active||held)return true;
        ctrl.attach(t.root);t.root.position.set(0,-.04,-.13);t.root.rotation.set(0,0,0);t.controller=ctrl;t.prev=null;active=t;
        say(t.label+' · '+(t.id==='water'?'tilt over soil':t.id==='plant'?'lower to gold marker':t.id==='fold'?'turn wrist over the dresser':'move over the marked area'));
      }else{desktop=t;say(t.label+' selected — click its gold practice marker.')}
      return true;
    }
    if(s){if(!ctrl&&desktop?.id===s.id)advance(s,.34);else say(s.label+' · pick up the matching tool');return true}
    if(o!==playBall)return false;
    if(held){release(held,true);}else if(ctrl&&!active){flight=false;vel.set(0,0,0);ctrl.attach(playBall);playBall.position.set(0,-.06,-.20);held=ctrl;ballSample=false;say('Hold grip, move your hand, then release to toss.')}
    else if(!ctrl){flight=true;vel.set(playBall.position.x>0?-2:2,2.6,0);say('Ball tossed');}
    return true;
  }
  function release(ctrl,throwBall=true){
    if(active?.controller===ctrl)returnTool(active);
    if(held===ctrl){H.attach(playBall);held=null;flight=true;if(!throwBall||!ballSample)vel.set(0,0,0);else if(vel.length()>6)vel.setLength(6);ballSample=false}
  }
  function update(dt,time){
    if(!Number.isFinite(dt)||dt<=0)return '';
    if(active){
      const t=active;
      if(!t.controller.visible)returnTool(t);
      else{
        t.root.updateWorldMatrix(true,false);H.updateWorldMatrix(true,false);
        t.root.localToWorld(tip.copy(t.tip));H.worldToLocal(tip);
        let s=stations.find(s=>s.id===t.id),d=t.prev?tip.distanceTo(t.prev):0;
        if(t.id==='water'){
          t.root.getWorldQuaternion(rot);const tilted=sample.copy(up).applyQuaternion(rot).y<.72;
          const nearby=Math.hypot(tip.x-s.home.x,tip.z-s.home.z)<.65&&tip.y>s.home.y&&tip.y<s.home.y+1.4;
          drops.forEach((p,i)=>{p.visible=tilted&&nearby&&s.progress<1;const f=(time*2+i/9)%1;p.position.set(tip.x+Math.sin(i*3)*.05,tip.y-f*.65,tip.z-f*.12)});
          if(tilted&&nearby)advance(s,dt*.48);
        }else if(tip.distanceTo(s.home)<.57){
          if(t.id==='plant')advance(s,dt*.85);
          else if(t.id==='fold'){t.root.getWorldQuaternion(rot);if(sample.copy(up).applyQuaternion(rot).y<.75)advance(s,dt*1.2);}
          else if(d>.004&&d<.35)advance(s,Math.min(d,.09)*.48);
        }
        if(!t.prev)t.prev=new THREE.Vector3();t.prev.copy(tip);
      }
    }
    if(active?.id!=='water')drops.forEach(p=>p.visible=false);
    if(held){
      if(!held.visible)release(held,false);
      else{
        playBall.updateWorldMatrix(true,false);playBall.getWorldPosition(sample);H.worldToLocal(sample);
        if(ballSample&&dt<.15){tmp.copy(sample).sub(lastBall).multiplyScalar(1/dt);if(tmp.length()>8)tmp.setLength(8);vel.lerp(tmp,.42)}
        lastBall.copy(sample);ballSample=true;
      }
    }else if(flight){
      vel.y-=9.8*dt;playBall.position.addScaledVector(vel,dt);
      const p=playBall.position;if(p.y<.27){p.y=.27;vel.y=Math.abs(vel.y)*.48;vel.x*=.78;vel.z*=.78;if(vel.length()<.35){flight=false;vel.set(0,0,0)}}
      // Contain toy ball in the fenced garden; no real physics charges or scoring.
      if(p.x>5||p.x<-5){p.x=Math.max(-5,Math.min(5,p.x));vel.x*=-.5}
      if(p.z>-3.6||p.z<-11.9){p.z=Math.max(-11.9,Math.min(-3.6,p.z));vel.z*=-.5}
    }
    const msg=notice;notice='';return msg;
  }
  // Batch only static, noninteractive box meshes with shared materials. Keep the
  // reading targets, moving swing and ball as independent objects for picking.
  var batches=new Map();
  H.children.slice().forEach(function(o){if(!o.isMesh||o.geometry.type!=='BoxGeometry'||o.material.transparent||targets.indexOf(o)!==-1||!o.visible||stations.some(s=>s.pieces.includes(o)))return;var key=o.material.uuid;if(!batches.has(key))batches.set(key,[]);batches.get(key).push(o);});
  batches.forEach(function(list){if(list.length<3)return;var geo=new THREE.BoxGeometry(1,1,1),inst=new THREE.InstancedMesh(geo,list[0].material,list.length),mx=new THREE.Matrix4(),scale=new THREE.Vector3();
    list.forEach(function(o,i){var g=o.geometry.parameters;scale.set(g.width,g.height,g.depth).multiply(o.scale);mx.compose(o.position,o.quaternion,scale);inst.setMatrixAt(i,mx);H.remove(o);o.geometry.dispose();});
    inst.instanceMatrix.needsUpdate=true;inst.castShadow=true;inst.receiveShadow=true;H.add(inst);
  });
  H.updateMatrixWorld(true);
  return {blocked:function(x,z){var p=H.worldToLocal(new THREE.Vector3(x,0,z));return blocks.some(function(b){return Math.abs(p.x-b[0])<b[2]/2+.29&&Math.abs(p.z-b[1])<b[3]/2+.29;});},targets:targets,pick:pick,release:release,nearPick:nearPick,update:update,holding:()=>!!held||!!active,
    swing:swingPivot,swingSpot:H.localToWorld(new THREE.Vector3(SX,0,SZ+.35)),
    trampoline:H.localToWorld(new THREE.Vector3(TX,0,TZ)),trampolineRadius:TR,
    readSpots:spots.map(function(q){return H.localToWorld(new THREE.Vector3(q[0],0,q[1]));})};
};

