/* Small, fully walkable reading nooks. The panorama is distant scenery only. */
(function(root){
'use strict';
const themes={
 fire:{floor:0x946742,wood:0x51301e,cloth:0x264d3d,accent:0xb78d4e,wall:0x5b3928,labels:['Fireside armchair','Library wingback','Reading settee']},
 rain:{floor:0x8d7053,wood:0x473f35,cloth:0xb39e87,accent:0x9b7440,wall:0x8b8170,labels:['Window armchair','Rain watching bench','Cottage sofa']},
 beach:{floor:0xd2b18c,wood:0xb38b5d,cloth:0xe7d7ad,accent:0x497d83,labels:['Ocean lounger','Shaded beach chair','Sunset bench']},
 garden:{floor:0x697858,wood:0x665c37,cloth:0xd3bba0,accent:0x9a7549,labels:['Garden loveseat','Flower-side chair','Pergola bench']},
 space:{floor:0x3f495c,wood:0x34465c,cloth:0x566b92,accent:0x78c9e9,wall:0x242c3d,labels:['Observatory couch','Star-view chair','Planet-view bench']},
 mountain:{floor:0x7c7569,wood:0x6b4d35,cloth:0xb5a384,accent:0x99713a,labels:['Panorama armchair','Pine-side chair','Alpine bench']},
 underwater:{floor:0x426d75,wood:0x305965,cloth:0x7397a8,accent:0x6ed0d3,wall:0x253e4b,labels:['Reef-view sofa','Coral-side seat','Observation bench']},
 forest:{floor:0x486742,wood:0x694a30,cloth:0x9d8759,accent:0xbe9d50,labels:['Woodland armchair','Mossy bench','Firefly nook']},
 treehouse:{floor:0x866345,wood:0x65442b,cloth:0x58765e,accent:0xb89459,labels:['Treehouse chair','Canopy bench','Cushioned nest']}
};
function seatLayout(id){const t=themes[id]||themes.fire;return [
 {name:t.labels[0],x:0,z:1.3,yaw:0,kind:'arm'},
 {name:t.labels[1],x:-2.55,z:-.3,yaw:-.46,kind:'arm'},
 {name:t.labels[2],x:2.55,z:-.45,yaw:.46,kind:'bench'}
];}
function safePoint(x,z,objects){return Math.abs(x)<=3.65&&z>=-3.65&&z<=2.95&&!objects.some(o=>Math.abs(x-o.x)<o.w+.25&&Math.abs(z-o.z)<o.d+.25)}
function create(T,parent,woodMap){
 const group=new T.Group();parent.add(group);let id='',seats=[],blocks=[],anim=[],resources=new Set(),ambient=null,keyLight=null;let seed=37;
 const rand=()=>{seed=seed*16807%2147483647;return seed/2147483647};
 function own(o){resources.add(o);return o}
 function m(c,rough=.88,metal=0){return own(new T.MeshStandardMaterial({color:c,roughness:rough,metalness:metal}))}
 function basic(c){return own(new T.MeshBasicMaterial({color:c}))}
 function add(g,mat,x,y,z,p=group){const o=new T.Mesh(own(g),mat);o.position.set(x,y,z);p.add(o);return o}
 function box(mat,w,h,d,x,y,z,p){return add(new T.BoxGeometry(w,h,d),mat,x,y,z,p)}
 function cyl(mat,r1,r2,h,x,y,z,p,segments=14){return add(new T.CylinderGeometry(r1,r2,h,segments),mat,x,y,z,p)}
 function ball(mat,x,y,z,sx,sy=sx,sz=sx,p){const o=add(new T.SphereGeometry(1,12,8),mat,x,y,z,p);o.scale.set(sx,sy,sz);return o}
 function surface(color,kind){
   const cv=document.createElement('canvas');cv.width=cv.height=256;const c=cv.getContext('2d'),base=new T.Color(color);
   c.fillStyle='#'+base.getHexString();c.fillRect(0,0,256,256);
   for(let i=0;i<1700;i++){const a=rand();c.fillStyle=a>.55?'rgba(255,244,218,.09)':'rgba(15,12,8,.12)';let x=rand()*256,y=rand()*256;c.fillRect(x,y,kind==='wood'?20+rand()*65:1+rand()*4,1+rand()*2)}
   if(kind==='wood'){for(let y=0;y<256;y+=32){c.fillStyle='#30241580';c.fillRect(0,y,256,1);c.fillRect((y*3)%256,y,1,32)}}
   const tex=own(new T.CanvasTexture(cv));tex.encoding=T.sRGBEncoding;tex.wrapS=tex.wrapT=T.RepeatWrapping;tex.repeat.set(4,4);return own(new T.MeshStandardMaterial({map:tex,roughness:.92}));
 }
 function tree(x,z,h,conifer=false,colors=[0x254b31,0x3e6336,0x637f45]){
   const bark=m(0x57422e),g=new T.Group();g.position.set(x,0,z);group.add(g);
   cyl(bark,.13,.25,h*.8,0,h*.4,0,g);if(conifer){for(let i=0;i<4;i++){const r=h*(.31-i*.046);cyl(m(colors[i%3]),0,r,h*.42,0,h*(.41+i*.16),0,g,10)}}else{for(let i=0;i<5;i++){const a=i*2.4;ball(m(colors[i%3]),Math.cos(a)*h*.16,h*(.67+rand()*.18),Math.sin(a)*h*.16,h*.27,h*.30,h*.26,g)}}return g;
 }
 function plant(x,z,size=1,flowers=false){
   blocks.push({x,z,w:.24*size,d:.24*size});const pot=m(0x8a6847),earth=m(0x433c29),leaves=[m(0x355e39),m(0x557a42),m(0x89a454)];cyl(pot,.22*size,.15*size,.32*size,x,.16*size,z);cyl(earth,.20*size,.20*size,.025,x,.325*size,z);
   for(let i=0;i<7;i++){const a=i*2.39,r=(.10+rand()*.22)*size,h=(.45+rand()*.42)*size;const o=ball(leaves[i%3],x+Math.cos(a)*r,h,z+Math.sin(a)*r,.095*size,.30*size,.06*size);o.rotation.z=Math.cos(a)*.65;o.rotation.x=Math.sin(a)*.65;if(flowers)ball(m([0xe9b4ce,0xedc679,0xeae6d4][i%3]),o.position.x,h+.21*size,o.position.z,.085*size)}
 }
 function chair(s,wood,cloth,lightCloth){
   const g=new T.Group();g.position.set(s.x,0,s.z);g.rotation.y=s.yaw;group.add(g);
   const w=s.kind==='bench'?1.48:.96;
   for(const x of [-w*.38,w*.38])for(const z of [-.29,.3])box(wood,.10,.37,.10,x,.19,z,g);
   box(wood,w,.15,.85,0,.40,0,g);box(cloth,w-.08,.19,.77,0,.53,-.02,g);
   const back=box(cloth,w,.73,.18,0,.91,.36,g);back.rotation.x=-.10;
   for(const x of [-w/2,w/2]){box(wood,.09,.29,.09,x,.64,-.28,g);box(wood,.09,.29,.09,x,.64,.29,g);box(lightCloth,.13,.14,.77,x,.80,0,g)}
   if(s.kind==='bench')for(const x of [-.41,.41]){const p=box(lightCloth,.38,.36,.18,x,.77,.24,g);p.rotation.z=x*.18}
   blocks.push({x:s.x,z:s.z,w:w*.55,d:.57});
 }
 function table(x,z,wood,accent){cyl(wood,.32,.34,.07,x,.63,z);cyl(wood,.065,.10,.53,x,.32,z);cyl(wood,.24,.24,.05,x,.04,z);cyl(accent,.075,.058,.12,x-.08,.74,z);const h=add(new T.TorusGeometry(.04,.009,6,14),accent,x-.00,.74,z);box(m(0x74513c),.19,.027,.14,x+.12,.685,z-.05);blocks.push({x,z,w:.34,d:.34})}
 function lamp(x,z,wood,accent){blocks.push({x,z,w:.20,d:.20});cyl(wood,.22,.22,.045,x,.03,z);cyl(accent,.024,.024,1.22,x,.64,z);cyl(own(new T.MeshStandardMaterial({color:0xdac49b,emissive:0x9e7447,emissiveIntensity:.34,side:T.DoubleSide})),.15,.26,.34,x,1.42,z,group,26);let l=new T.PointLight(0xffd3a0,.45,3.6,2);l.position.set(x,1.42,z);group.add(l)}
 function rail(wood,metal=false){const y=metal?.88:1.05;for(const z of [-4,3.2]){for(let x=-4;x<=4;x+=2)box(wood,.105,y,.105,x,y/2,z);box(wood,8.12,.11,.115,0,y,z);box(wood,8.12,.06,.06,0,y*.51,z)}for(const x of [-4,4]){for(let z=-2;z<=2;z+=2)box(wood,.105,y,.105,x,y/2,z);box(wood,.115,.11,7.2,x,y,-.4);box(wood,.06,.06,7.2,x,y*.51,-.4)}}
 function roomShell(wall,wood,open=false){
   box(wall,8.15,.18,7.4,0,3.22,-.4);box(wall,8.15,3.3,.18,0,1.65,3.2);for(const x of [-4,4])box(wall,.18,3.3,7.4,x,1.65,-.4);
   if(open){box(wall,8.15,.67,.2,0,.335,-4);box(wall,8.15,.64,.2,0,2.98,-4);for(const x of [-3.8,-1.9,0,1.9,3.8])box(wood,.12,2.32,.21,x,1.81,-4);box(wood,8.12,.12,.39,0,.68,-3.95);box(wood,8.12,.07,.18,0,1.74,-4);const glass=own(new T.MeshBasicMaterial({color:0xb8e5f2,transparent:true,opacity:.065,depthWrite:false,side:T.DoubleSide}));box(glass,7.6,2.15,.025,0,1.76,-4.01);}else box(wall,8.15,3.3,.18,0,1.65,-4);
   for(const x of [-3.86,3.86]){box(wood,.12,.16,7.3,x,.08,-.4);box(wood,.15,.18,7.3,x,3.05,-.4)}
 }
 function bookshelf(x,z,w,wood){
   box(wood,w,2.66,.32,x,1.33,z);const colors=[0x915243,0x567047,0x9b8256,0x405a72,0x805d47,0xb09068].map(c=>new T.Color(c));let volumes=[];
   for(let row=0;row<5;row++){const y=.14+row*.49;box(wood,w,.055,.41,x,y,z+.08);let a=-w/2+.09;while(a<w/2-.14){let b=.078+rand()*.075,h=.27+rand()*.12;volumes.push({x:x+a+b/2,y:y+.03+h/2,z:z+.24,w:b,h,c:colors[Math.floor(rand()*colors.length)]});a+=b+.018}}
   const books=new T.InstancedMesh(own(new T.BoxGeometry(1,1,1)),m(0xffffff),volumes.length),dummy=new T.Object3D();volumes.forEach((v,i)=>{dummy.position.set(v.x,v.y,v.z);dummy.scale.set(v.w,v.h,.2);dummy.updateMatrix();books.setMatrixAt(i,dummy.matrix);books.setColorAt(i,v.c)});group.add(books);blocks.push({x,z:z+.12,w:w/2,d:.25});
 }
 function flame(wood,accent){
   const stone=surface(0xa3907d,'stone'),black=m(0x191919);box(black,1.52,1.25,.21,0,.72,-3.84);for(const x of [-.91,.91])box(stone,.34,1.65,.66,x,.825,-3.58);box(stone,2.20,.23,.69,0,1.55,-3.54);box(wood,2.35,.11,.83,0,1.72,-3.53);box(stone,2.25,.12,1.0,0,.06,-3.48);blocks.push({x:0,z:-3.50,w:1.15,d:.50});
   const log=m(0x472719),coal=own(new T.MeshStandardMaterial({color:0x9a4621,emissive:0xc94906,emissiveIntensity:1.15}));for(let i=0;i<4;i++){const o=cyl(log,.10,.12,.70,(i-1.5)*.22,.23+(i%2)*.06,-3.36+i%2*.17);o.rotation.z=Math.PI/2+(i%2?.23:-.19);ball(coal,(i-1.5)*.28,.15,-3.12,.14,.05,.15)}
   const cv=document.createElement('canvas');cv.width=96;cv.height=192;const c=cv.getContext('2d'),g=c.createRadialGradient(48,141,3,48,120,75);g.addColorStop(0,'#fffbd3');g.addColorStop(.24,'#ffeb83');g.addColorStop(.5,'#ff9c29e6');g.addColorStop(.78,'#ff471b80');g.addColorStop(1,'#ff350000');c.fillStyle=g;c.beginPath();c.moveTo(4,186);c.bezierCurveTo(4,128,75,90,53,0);c.bezierCurveTo(96,80,70,116,94,186);c.closePath();c.fill();const tex=own(new T.CanvasTexture(cv));
   let fs=[];for(let i=0;i<9;i++){const f=add(new T.PlaneGeometry(.29,.74),own(new T.MeshBasicMaterial({map:tex,transparent:true,depthWrite:false,side:T.DoubleSide,blending:T.AdditiveBlending})),(i%5-2)*.18,.51,-3.31+Math.floor(i/5)*.12);f.rotation.y=(i%3-1)*1.05;fs.push(f)}
   const e=particles(68,0xffa43c,.045,[-.73,.24,-3.48,.73,1.36,-3.03],true);
   const l=new T.PointLight(0xff8b34,1.9,5,2);l.position.set(0,.55,-3.05);group.add(l);
   anim.push((t,dt,on)=>{for(let i=0;i<fs.length;i++){const f=fs[i];f.scale.y=on?.75+.27*Math.sin(t*(4+i%3)+i*2):.93;f.rotation.z=on?.10*Math.sin(t*3+i):0;}if(on)e.rise(dt,.18,.42);l.intensity=on?1.8+.36*Math.sin(t*6)+.15*Math.cos(t*13):1.9});
 }
 function particles(n,color,size,bounds,glow=false){
   const a=new Float32Array(n*3);function reset(i,low=false){let j=i*3;a[j]=bounds[0]+rand()*(bounds[3]-bounds[0]);a[j+1]=low?bounds[1]:bounds[1]+rand()*(bounds[4]-bounds[1]);a[j+2]=bounds[2]+rand()*(bounds[5]-bounds[2])}for(let i=0;i<n;i++)reset(i);
   const cv=document.createElement('canvas');cv.width=cv.height=32;const c=cv.getContext('2d'),g=c.createRadialGradient(16,16,1,16,16,15);g.addColorStop(0,'#ffffffff');g.addColorStop(.38,'#ffffffb0');g.addColorStop(1,'#ffffff00');c.fillStyle=g;c.fillRect(0,0,32,32);
   const geo=own(new T.BufferGeometry());geo.setAttribute('position',new T.BufferAttribute(a,3));
   const obj=new T.Points(geo,own(new T.PointsMaterial({size,color,map:own(new T.CanvasTexture(cv)),transparent:true,opacity:.94,depthWrite:false,blending:glow?T.AdditiveBlending:T.NormalBlending})));obj.frustumCulled=false;group.add(obj);
   return {obj,rise(dt,lo,hi){for(let i=0;i<n;i++){const j=i*3;a[j+1]+=dt*(lo+(i%9)/8*(hi-lo));a[j]+=.055*dt*Math.sin(i+a[j+1]*4);if(a[j+1]>bounds[4])reset(i,true);}geo.attributes.position.needsUpdate=true;}};
 }
 function rain(){
   const n=540,a=new Float32Array(n*6),data=[];for(let i=0;i<n;i++)data.push({x:(rand()-.5)*10,y:rand()*5,z:-4.27-rand()*6,s:3.7+rand()*2.7,l:.12+rand()*.24});
   const geo=own(new T.BufferGeometry());geo.setAttribute('position',new T.BufferAttribute(a,3));const lines=new T.LineSegments(geo,own(new T.LineBasicMaterial({color:0xc1def0,transparent:true,opacity:.68,depthWrite:false})));lines.frustumCulled=false;group.add(lines);
   function update(dt){for(let i=0;i<n;i++){const d=data[i],j=i*6;d.y-=d.s*dt;if(d.y<.12)d.y=5; a[j]=d.x;a[j+1]=d.y;a[j+2]=d.z;a[j+3]=d.x+.045;a[j+4]=d.y+d.l;a[j+5]=d.z;}geo.attributes.position.needsUpdate=true;}
   update(0);anim.push((t,dt,on)=>{lines.visible=on;if(on)update(dt)});
   // Rain sliding down the actual window, never across the camera or book.
   const wet=own(new T.MeshBasicMaterial({color:0xd7edf8,transparent:true,opacity:.16,depthWrite:false}));const drops=[];for(let i=0;i<26;i++){let x=-3.5+rand()*7;let o=box(wet,.014,.19+rand()*.18,.008,x,.75+rand()*1.8,-3.87);drops.push(o)}anim.push((t,dt,on)=>drops.forEach((o,i)=>{o.visible=on;if(on){o.position.y-=dt*(.18+i%4*.08);if(o.position.y<.76)o.position.y=2.78}}));
 }
 function fish(){const school=[];const mats=[m(0xf3a44b),m(0x8bd2dc),m(0xe2d783)];for(let i=0;i<15;i++){let g=new T.Group();group.add(g);ball(mats[i%3],0,0,0,.21,.095,.055,g);let tail=add(new T.ConeGeometry(.105,.18,3),mats[i%3],-.24,0,0,g);tail.rotation.z=-Math.PI/2;school.push({g,tail,i});}anim.push((t,dt,on)=>{for(const {g,tail,i} of school){let a=i*.45+(on?t*.16:0);g.position.set(5.8*Math.sin(a),.65+i%5*.38,-6.2+1.25*Math.cos(a));g.rotation.y=Math.cos(a)>0?0:Math.PI;tail.rotation.y=on?Math.sin(t*7+i)*.5:0}})}
 function water(){const mat=own(new T.MeshStandardMaterial({color:0x46878a,roughness:.36,metalness:.1,transparent:true,opacity:.85}));const geo=new T.PlaneGeometry(24,15,40,16);geo.rotateX(-Math.PI/2);const o=add(geo,mat,0,-.19,-11);const a=geo.attributes.position;anim.push((t,dt,on)=>{if(!on)return;for(let i=0;i<a.count;i++)a.setY(i,.055*Math.sin(a.getX(i)*1.5+t*.9)+.055*Math.sin(a.getZ(i)*2+t));a.needsUpdate=true;geo.computeVertexNormals()})}
 function clear(){while(group.children.length)group.remove(group.children[0]);for(const r of resources)r.dispose?.();resources.clear();anim=[];blocks=[];}
 function select(next){
   if(id===next)return;clear();id=themes[next]?next:'fire';seed=37;const t=themes[id];seats=seatLayout(id);
   const wood=own(new T.MeshStandardMaterial({color:t.wood,map:woodMap,roughness:.82})),floor=surface(t.floor,['fire','rain','treehouse','mountain'].includes(id)?'wood':'stone'),cloth=m(t.cloth),light=m(new T.Color(t.cloth).lerp(new T.Color(0xffffff),.2)),accent=m(t.accent,.62,.18);
   box(floor,8.2,.20,7.4,0,-.10,-.4);
   if(['fire','rain','space','underwater'].includes(id))roomShell(m(t.wall),wood,id!=='fire');else rail(wood);
   if(['fire','rain'].includes(id)){const rug=surface(id==='fire'?0x813f30:0x726650,'stone');box(rug,3.8,.021,3.5,0,.017,-.2);for(const x of [-1.80,1.80])box(accent,.025,.012,3.28,x,.035,-.2);for(const z of [-1.85,1.45])box(accent,3.6,.012,.025,0,.035,z)}
   for(const s of seats)chair(s,wood,cloth,light);table(1.23,1.18,wood,accent);table(-1.32,-.35,wood,accent);
   if(id==='fire'){bookshelf(-2.73,-3.78,2.0,wood);bookshelf(2.73,-3.78,2.0,wood);flame(wood,accent);lamp(-3.3,1.8,wood,accent);lamp(3.35,1.85,wood,accent);}
   if(id==='rain'){box(m(0x586552),23,.15,14,0,-.16,-10);for(let i=0;i<11;i++)tree((i%6-2.5)*2.1,-7-Math.floor(i/6)*4,3.7+rand()*1.5,false);rain();lamp(-3.35,1.75,wood,accent);plant(3.36,-2.7,.8);}
   if(id==='beach'){box(surface(0xd5b286,'stone'),24,.2,12,0,-.23,-4.5);water();for(const x of [-3.25,3.25]){cyl(wood,.045,.055,2.5,x,1.25,-2.9);cyl(m(0xd8b27b),0,1.22,.38,x,2.64,-2.9,group,12)}}
   if(id==='garden'||id==='forest'){box(surface(id==='garden'?0x6f824a:0x40553a,'stone'),28,.12,28,0,-.17,-6);for(let i=0;i<11;i++){let a=i/11*Math.PI*2;tree(Math.cos(a)*7.6,-1+Math.sin(a)*7.6,3.5+rand()*2.4,id==='forest')}for(const x of [-3.4,3.4])for(const z of [-2.7,2.25])plant(x,z,.85,id==='garden');if(id==='garden'){for(const x of [-3.75,3.75]){for(const z of [-3.8,3])box(wood,.19,3,.19,x,1.5,z);box(wood,.18,.18,6.9,x,3,-.4)}for(let z=-3.6;z<3.2;z+=.75)box(wood,7.6,.14,.16,0,3.12,z)}}
   if(id==='forest'||id==='treehouse'){const p=particles(54,0xffdb7a,.065,[-3.8,.35,-4.9,3.8,2.9,3.0],true);anim.push((t,dt,on)=>{p.obj.visible=on;if(on)p.rise(dt,.015,.09)});}
   if(id==='mountain'||id==='treehouse'){for(let i=0;i<9;i++)tree((i%5-2)*3.3,-6.3-Math.floor(i/5)*4,4.8+rand()*3,id==='mountain');if(id==='treehouse'){for(let i=0;i<6;i++)box(wood,8.15,.10,.17,0,3.03,-3.5+i*1.28);for(const x of [-3.8,3.8])for(const z of [-3.6,2.9])box(wood,.20,3.15,.20,x,1.575,z);cyl(m(0x493321),.5,.7,6.3,-4.5,1.8,-1.4);}else{for(let i=0;i<6;i++)ball(m(0x9c9a91),(i-2.5)*2.6,-.1,-5.8,.95,.70,.77)}}
   if(id==='space'){const p=particles(160,0xbddeff,.08,[-12,-1,-14,12,7,-5],true);p.obj.material.opacity=.9;anim.push((t,dt,on)=>{if(on)p.obj.position.x=.35*Math.sin(t*.06)});for(const x of [-3.65,3.65]){box(accent,.055,.055,6.8,x,.14,-.4);box(accent,.055,.055,6.8,x,2.89,-.4)}const planet=ball(m(0x6484a4),2.8,2.65,-12,2.1);const ring=add(new T.TorusGeometry(2.7,.045,8,60),m(0xb3c9dc),2.8,2.65,-12);ring.rotation.x=1.12;anim.push((t,dt,on)=>{if(on)planet.rotation.y+=dt*.04});}
   if(id==='underwater'){box(surface(0x527f80,'stone'),22,.14,13,0,-.15,-9);for(let i=0;i<19;i++){let x=(rand()-.5)*14,z=-5-rand()*6,cm=m([0x9e655b,0xbb947e,0x546c79][i%3]);for(let j=0;j<3;j++){let o=cyl(cm,.034,.115,.4+rand()*.7,x+j*.12,.34,z+j*.12);o.rotation.z=(j-1)*.45;}}fish();const p=particles(53,0xbeeef1,.055,[-5,-.1,-10,5,3.6,-4.3]);anim.push((t,dt,on)=>{p.obj.visible=on;if(on)p.rise(dt,.15,.38)});}
   // Real room lighting, not a light attached to the viewer.
   ambient=new T.HemisphereLight(id==='underwater'?0x9ad7e5:id==='space'?0xb6cfe7:0xffefd8,0x5c4639,.75);group.add(ambient);
   keyLight=new T.DirectionalLight(id==='rain'?0xd2e3f2:0xffe4bc,id==='space'?.57:.82);keyLight.position.set(1.8,5,-3.8);group.add(keyLight);
 }
 function setMood(mood){if(!ambient||!keyLight)return;const f=mood==='night'?.54:mood==='soft'?.87:1;ambient.intensity=.75*f;keyLight.intensity=(id==='space'?.57:.82)*f;}
 return {group,select,setMood,get id(){return id},get seats(){return seats},blocked:(x,z)=>!safePoint(x,z,blocks),update(t,dt,on){for(const fn of anim)fn(t,dt,on);},clear};
}
root.GioLivingRealm={themes,seatLayout,safePoint,create};
})(typeof window!=='undefined'?window:globalThis);
