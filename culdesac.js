/* Gio's cul-de-sac: outdoors and playground. Runs inside the library page, on the same
   renderer, so a headset stays in VR when you walk through the front door. */
(function(){
window.initGioStreet=function(ctx){
if(!ctx||!ctx.renderer)return null;
var R3=ctx.renderer,camera=ctx.camera,rig=ctx.rig;
var me={x:-15.4,z:7.7,yaw:-1.107,pitch:-.04},keys={},where;
function beep(f){try{beep.a=beep.a||new(window.AudioContext||window.webkitAudioContext)();var o=beep.a.createOscillator(),g=beep.a.createGain();o.frequency.value=f||880;g.gain.value=.05;o.connect(g);g.connect(beep.a.destination);o.start();o.stop(beep.a.currentTime+.08)}catch(e){}}
function note(text,w,h,size){var c=document.createElement('canvas');c.width=w;c.height=h;var q=c.getContext('2d'),tx=new THREE.CanvasTexture(c);tx.minFilter=THREE.LinearFilter;
 var m=new THREE.Mesh(new THREE.PlaneGeometry(w/640,h/640),new THREE.MeshBasicMaterial({map:tx,transparent:true,depthTest:false}));m.renderOrder=999;m.visible=false;
 m.set=function(s){if(m.last===s)return;m.last=s;q.clearRect(0,0,w,h);q.fillStyle='rgba(15,31,61,.86)';q.fillRect(0,0,w,h);q.fillStyle='#fff';q.font='800 '+size+'px Figtree,sans-serif';q.textAlign='center';q.textBaseline='middle';q.fillText(s,w/2,h/2,w-30);tx.needsUpdate=true};m.set(text);return m}
var msg=note(' ',760,100,38),msgUntil=0,clockNow=0;
function toast(m){msg.set(m);msgUntil=clockNow+2.6;msg.visible=true}
var mats={};function M(c,o){var k=c+JSON.stringify(o||{});return mats[k]||(mats[k]=new THREE.MeshStandardMaterial(Object.assign({color:c,roughness:.75},o||{})))}
function add(p,g,m,x,y,z){var o=new THREE.Mesh(g,typeof m=='number'?M(m):m);o.position.set(x||0,y||0,z||0);o.castShadow=true;o.receiveShadow=true;p.add(o);return o}
var box=function(a,b,c){return new THREE.BoxGeometry(a,b,c)},cyl=function(a,b,h,n){return new THREE.CylinderGeometry(a,b,h,n||16)},ball=function(r){return new THREE.SphereGeometry(r,16,12)};
function grp(p,x,y,z){var g=new THREE.Group();g.position.set(x||0,y||0,z||0);p.add(g);return g}
function sign(p,text,w,x,y,z,ry,bg,fg){var c=document.createElement('canvas');c.width=512;c.height=128;var q=c.getContext('2d');q.fillStyle=bg;q.fillRect(0,0,512,128);q.fillStyle=fg;q.font='700 62px Georgia,serif';q.textAlign='center';q.textBaseline='middle';q.fillText(text,256,68,490);
 var m=new THREE.Mesh(new THREE.PlaneGeometry(w,w/4),new THREE.MeshBasicMaterial({map:new THREE.CanvasTexture(c)}));m.position.set(x,y,z);m.rotation.y=ry||0;p.add(m)}

/* the same Gio as the library */
function gio(p,x,z,ry){var g=grp(p,x,0,z);g.rotation.y=ry||0;var skin=0xb98156,hair=0x24160f,coat=0x262b34,gold=M(0xd1a34a,{metalness:.6,roughness:.35});
 add(g,cyl(.095,.09,.86),0x1c1c22,-.1,.43);add(g,cyl(.095,.09,.86),0x1c1c22,.1,.43);
 add(g,cyl(.19,.16,.62),coat,0,1.16).scale.z=.72;add(g,box(.16,.5,.04),0x1f6b68,0,1.14,.13);
 add(g,ball(.04),0xe6a23c,0,1.45,.14).scale.set(2.4,1,1);
 var h=grp(g,0,1.69,0);add(h,ball(.2),skin).scale.set(.95,1.1,.98);
 var cap=add(h,new THREE.SphereGeometry(.212,22,14,0,6.29,0,1.75),hair,0,.012,-.012);cap.rotation.x=-.28;
 for(var i=0;i<22;i++){var a=i*.57,ph=.3+(i%3)*.3;if(Math.cos(a)>.3&&ph>.5)continue;add(h,ball(.055),hair,.2*Math.sin(ph)*Math.sin(a),.22*Math.cos(ph),.2*Math.sin(ph)*Math.cos(a)-.02)}
 [-1,1].forEach(function(s){add(h,ball(.022),0x1a0f0a,s*.075,.03,.185);add(h,new THREE.TorusGeometry(.056,.007,8,24),gold,s*.075,.03,.2)});
 var sm=add(h,new THREE.TorusGeometry(.058,.009,6,18,Math.PI),0x5a2c20,0,-.06,.185);sm.rotation.z=Math.PI;
 var arms=[-1,1].map(function(s){var a=grp(g,s*.24,1.39,0);add(a,cyl(.052,.046,.6),coat,0,-.3);add(a,ball(.052),skin,0,-.66);return a});
 g.userData.arm=arms[0];return g}
function person(p,shirt,skin,s){var g=grp(p);var legs=[-1,1].map(function(d){var l=grp(g,d*.11,.8,0);add(l,cyl(.08,.07,.8),0x2f3a52,0,-.4);return l});
 add(g,cyl(.19,.17,.65),shirt,0,1.13);add(g,ball(.2),skin,0,1.66);add(g,new THREE.SphereGeometry(.212,16,10,0,6.29,0,1.5),0x2b1b12,0,1.68,-.01);g.userData.arms=[-1,1].map(function(d){var a=grp(g,d*.25,1.38,0);add(a,cyl(.052,.045,.56),shirt,0,-.28);add(a,ball(.055),skin,0,-.6);return a});g.scale.setScalar(s||1);g.userData.legs=legs;return g}
function dog(p,c){var g=grp(p);add(g,box(.32,.3,.7),c,0,.45);add(g,ball(.2),c,0,.72,.42);add(g,box(.14,.12,.18),0x3a2a1c,0,.67,.6);
 [-1,1].forEach(function(s){add(g,box(.07,.2,.1),0x3a2a1c,s*.17,.8,.38)});
 g.userData.legs=[[-.11,.25],[.11,.25],[-.11,-.25],[.11,-.25]].map(function(q){var l=grp(g,q[0],.34,q[1]);add(l,box(.09,.34,.09),c,0,-.17);return l});
 var t=add(g,box(.06,.06,.3),c,0,.62,-.44);t.rotation.x=.7;g.userData.tail=t;return g}

/* ===== outside ===== */
var out=new THREE.Scene(),tick=[];
var hemi=new THREE.HemisphereLight(0xdff2ff,0x5a7a3a,.75);out.add(hemi);
var sun=new THREE.DirectionalLight(0xfff2d8,.9);sun.position.set(20,35,18);sun.castShadow=true;sun.shadow.mapSize.set(1024,1024);['left','bottom'].forEach(function(k){sun.shadow.camera[k]=-42});['right','top'].forEach(function(k){sun.shadow.camera[k]=42});out.add(sun);
function disc(a,b,c,y){var m=add(out,a?new THREE.RingGeometry(a,b,64):new THREE.CircleGeometry(b,64),c,0,y);m.rotation.x=-Math.PI/2;m.castShadow=false}
disc(0,80,0x6aa84f,0);disc(11,17,0x565b63,.02);disc(17,19.5,0xd9d2c5,.03);disc(0,11,0xc99a66,.04);
for(var i=0;i<24;i++){var a=i/24*6.283;add(out,box(.18,.03,1.2),0xf0d58c,Math.sin(a)*14,.04,Math.cos(a)*14).rotation.y=a+1.571}
var solid=[];
function building(x,z){var g=grp(out,x,0,z);g.rotation.y=Math.atan2(-x,-z);solid.push([x,z,4.6]);return g}
/* house */
var H=grp(out,0,0,-25.2);var home=window.buildGioHouse(H,out,add,grp,box,cyl,ball,M,sign,tick);
/* bank: stone and brass */
var B=building(21.6,10.8);solid.pop();var bankWalls=[];
function bankWall(x,z,w,d,h=5){add(B,box(w,h,d),0xe7e0d0,x,h/2,z);bankWalls.push([x,z,w,d]);}
bankWall(-4.5,0,.25,6);bankWall(4.5,0,.25,6);bankWall(0,-3,9,.25);bankWall(-2.95,3,3.1,.25);bankWall(2.95,3,3.1,.25);add(B,box(2.8,2,.25),0xe7e0d0,0,4,3);add(B,box(9,.11,6),0xb4a48d,0,.055,0);
add(B,box(6.6,1.08,.95),0x48382c,0,.54,-1.8);add(B,box(6.8,.12,1.1),0x273c3a,0,1.12,-1.8);bankWalls.push([0,-1.8,6.8,1.1]);
for(var x of [-2.8,0,2.8]){add(B,box(1.4,.12,.65),0xc99d4b,x,1.2,-1.8);add(B,box(.8,.65,.12),0x173739,x,1.6,-1.8);}
sign(B,'GIO BANK • MONEY SCHOOL',5,0,3.2,-2.82,0,'#153c36','#ffe1a4');
sign(B,'Checking · Allowance · Savings',4.6,0,2.45,-2.8,0,'#153c36','#ffe1a4');
var bankLocal=new THREE.Vector3();function bankBlocked(x,z){B.worldToLocal(bankLocal.set(x,0,z));return bankWalls.some(function(w){return Math.abs(bankLocal.x-w[0])<w[2]/2+.32&&Math.abs(bankLocal.z-w[1])<w[3]/2+.32;});}
add(B,box(10,.6,7),0x0f1f3d,0,5.3);var pd=add(B,cyl(3,3,.7,3),0xd4af37,0,6.4,3.1);pd.rotation.x=-1.571;pd.scale.z=.4;
[-3.3,-1.6,1.6,3.3].forEach(function(x){add(B,cyl(.28,.34,4.6),0xfaf6ec,x,2.3,3.5)});add(B,box(.12,2.8,.2),0x0f1f3d,-1.38,1.4,3.05);add(B,box(.12,2.8,.2),0x0f1f3d,1.38,1.4,3.05);add(B,box(9.6,.25,2),0xd9d2c5,0,.12,3.9);sign(B,'GIO BANK',4,0,4.2,3.95,0,'#0f1f3d','#f3d27a');
// The lobby is not yet walkable: mount two portraits in the sheltered entrance alcoves.
if(window.GioFamilyFrames){
  GioFamilyFrames.mount(THREE,B,'banker',[-2.45,1.94,3.12],0,.76,.96,{frame:0x14263e,trim:0xc99d4b});
  GioFamilyFrames.mount(THREE,B,1,[2.45,1.94,3.12],0,.92,.76,{frame:0x14263e,trim:0xc99d4b});
}
/* walk-up ATM on the sidewalk */
var A=grp(B,4.4,0,4.2);add(A,box(1.4,2.5,.8),0x0f1f3d,0,1.25);add(A,box(1.7,.15,1.15),0xd4af37,0,2.95,.1);add(A,box(1.2,.5,.5),0x0f1f3d,0,2.65);sign(A,'ATM  24/7',1.2,0,2.67,.26,0,'#d4af37','#0f1f3d');
add(A,box(1.15,1.5,.06),M(0xc3c9d2,{metalness:.6,roughness:.35}),0,1.45,.42);
var sc=document.createElement('canvas');sc.width=256;sc.height=192;(function(q){q.fillStyle='#06305c';q.fillRect(0,0,256,192);q.textAlign='center';q.fillStyle='#ffd978';q.font='700 34px Georgia';q.fillText('GIO BANK',128,70);q.fillStyle='#eaf6ff';q.font='22px sans-serif';q.fillText('Please insert your card',128,130)})(sc.getContext('2d'));
var am=new THREE.Mesh(new THREE.PlaneGeometry(.8,.6),new THREE.MeshBasicMaterial({map:new THREE.CanvasTexture(sc)}));am.position.set(-.1,1.8,.46);A.add(am);
for(i=0;i<4;i++){add(A,box(.08,.07,.05),0x333942,-.57,1.62+i*.13,.46);add(A,box(.08,.07,.05),0x333942,.38,1.62+i*.13,.46)}
for(i=0;i<12;i++)add(A,box(.11,.08,.06),0xf4f5f7,-.25+(i%3)*.15,1.28-Math.floor(i/3)*.11,.47);
var cardM=M(0x49d17d,{emissive:0x22aa55});const cardSlot=add(A,box(.06,.3,.05),cardM,.45,1.2,.47);add(A,box(.7,.07,.06),0x111111,-.1,.78,.47);
const practiceCard=add(A,box(.13,.19,.023),0x416bbc,.33,1.02,.56),practiceCash=add(A,box(.30,.025,.15),0x76ad82,-.10,.80,.58);practiceCash.visible=false;
const cardHome=practiceCard.position.clone(),bankTemp=new THREE.Vector3(),bankTarget=new THREE.Vector3();let bankHand=null,cashPending=0;
function bankRelease(ctrl){if(bankHand!==ctrl)return;A.attach(practiceCard);practiceCard.position.copy(cardHome);practiceCard.rotation.set(0,0,0);bankHand=null;}
function bankPick(obj,ctrl,grip){if(obj===practiceCash){if(!practiceCash.visible)return false;if(ctrl&&!grip){toast('Hold grip to collect the practice slips');return true;}practiceCash.visible=false;toast('Collected '+cashPending+' practice coins (already in wallet)');cashPending=0;return true;}if(obj===practiceCard){if(ctrl&&!grip){toast('Grip card and move to green slot');return true;}if(!ctrl){toast('Practice card ready — tap the ATM screen');return true;}if(!bankHand&&!home.holding()){ctrl.attach(practiceCard);practiceCard.position.set(0,-.03,-.16);practiceCard.rotation.set(0,0,0);bankHand=ctrl;toast('Hold card near green slot');}return true;}return false;}
function bankNear(ctrl){if(!ctrl.visible)return false;ctrl.getWorldPosition(bankTemp);for(const obj of [practiceCash,practiceCard]){if(!obj.visible||obj===practiceCard&&bankHand)continue;obj.getWorldPosition(bankTarget);if(bankTemp.distanceTo(bankTarget)<.24)return bankPick(obj,ctrl,true);}return false;}
function bankUpdate(){if(!bankHand)return;if(!bankHand.visible){bankRelease(bankHand);return;}practiceCard.getWorldPosition(bankTemp);cardSlot.getWorldPosition(bankTarget);if(bankTemp.distanceTo(bankTarget)<.13){bankRelease(bankHand);showATM();toast('Practice card read');}}
tick.push(function(t){cardM.emissiveIntensity=.4+Math.abs(Math.sin(t*3))});
var af=new THREE.Vector3();A.updateWorldMatrix(true,false);A.getWorldPosition(af);solid.push([af.x,af.z,.6]);
var ast=A.localToWorld(new THREE.Vector3(0,0,1.5)),albl=A.localToWorld(new THREE.Vector3(0,3.4,0));
/* library: its own look, brick and arched windows */
var L=building(-21.6,10.8);add(L,box(8.5,5.4,6),0xa9563a,0,2.7);var lr=add(L,cyl(3.4,3.4,9,3),0x1e6e69,0,6.2);lr.rotation.z=1.571;lr.rotation.x=-1.571;lr.scale.z=.55;
add(L,box(1.8,2.6,.2),0x1e6e69,0,1.3,3.05);[-2.9,2.9].forEach(function(x){add(L,box(1.5,2,.15),0xffe2a0,x,2.3,3.05);var ar=add(L,cyl(.75,.75,.15,20),0xffe2a0,x,3.3,3.05);ar.rotation.x=1.571});sign(L,"GIO'S LIBRARY",4.4,0,4.4,3.1,0,'#fbf6ea','#1e6e69');
// Rear garden gate in the library's local coordinates. Leave both sides open.
L.updateWorldMatrix(true,false);
const gatePoint=L.localToWorld(new THREE.Vector3(0,0,-7.4));
for(const side of [-1,1]){
  add(L,box(.32,2.95,.32),0xb79462,side*1.5,1.48,-8);
  add(L,ball(.24),0xffdf8c,side*1.5,3.06,-8);
  add(L,box(3.7,2.2,1),0x32613a,side*3.47,1.1,-8);
  for(let n=0;n<5;n++){
    const x=side*(1.86+n*.78);
    add(L,ball(.59),n%2?0x497b3e:0x3e713f,x,2,-8);
    const hedge=L.localToWorld(new THREE.Vector3(x,0,-8));
    solid.push([hedge.x,hedge.z,.59]);
  }
}
add(L,box(3.2,.7,.18),0x174337,0,2.62,-8);
sign(L,'HEDGE MAZE',2.57,0,2.62,-7.89,0,'#174337','#ffe2a4');
sign(L,'HEDGE MAZE',2.57,0,2.62,-8.11,Math.PI,'#174337','#ffe2a4');
for(const side of [-1,1])sign(L,side>0?'MAZE  →':'←  MAZE',2.1,side*4.28,2.1,0,side*Math.PI/2,'#174337','#ffe2a4');
/* trees, flowers, fence */
var crowns=[];[[-11,-18],[11,-18],[-22,-5],[22,-5],[-9,21],[9,21],[0,25],[-19,-14],[19,-14],[-24,19],[24,19]].forEach(function(p,i){p=[p[0]*1.28,p[1]*1.28];add(out,cyl(.25,.38,2.2,8),0x6b4c35,p[0],1.1,p[1]);var c=grp(out,p[0],3,p[1]);[[0,.2,0,1.5],[.9,-.3,.3,1],[-.8,-.2,-.3,1.1]].forEach(function(b){add(c,ball(b[3]),i%3?0x4f8f43:0xe59ab0,b[0],b[1],b[2])});crowns.push(c);solid.push([p[0],p[1],.5])});
for(i=0;i<90;i++){a=i*2.39996;var r=i%3?20.3+(i%5)*.4:21+(i%9)*.8;if(Math.cos(a)*r<-21.8&&Math.abs(Math.sin(a)*r)<12.4)continue;add(out,ball(.11),[0xf25f5c,0xffd166,0xffffff,0xb388eb][i%4],Math.sin(a)*r,.16,Math.cos(a)*r)}
for(i=0;i<60;i++){a=i/60*6.283;if(Math.cos(a)<-.95)continue;add(out,box(.2,1,.2),0xf6f1e6,Math.sin(a)*37,.5,Math.cos(a)*37)}
tick.push(function(t){crowns.forEach(function(c,i){c.rotation.z=Math.sin(t*1.3+i)*.04})});
/* life: neighbours, kids with a ball, dogs, birds, butterflies, clouds, mail truck, sprinkler */
function walkRing(o,r,sp,ph){tick.push(function(t){var a=t*sp/r+ph;o.position.set(Math.sin(a)*r,0,Math.cos(a)*r);o.rotation.y=a+(sp>0?1.571:-1.571);(o.userData.legs||[]).forEach(function(l,i){l.rotation.x=Math.sin(t*7+(i%2)*3.14)*.5});if(o.userData.tail)o.userData.tail.rotation.y=Math.sin(t*14)*.6})}
walkRing(person(out,0xb2425b,0xf1c9a5),18.3,1.3,0);walkRing(dog(out,0xc98b5a),18.3,1.3,-.08);walkRing(person(out,0x2f5f8a,0x8d5524),18.6,-1.1,2.5);walkRing(dog(out,0xf0e6d2),15.5,2,1);
var k1=person(out,0xe6a23c,0xc68642,.68),k2=person(out,0x6b3f86,0x5c3a21,.7),bl=add(out,ball(.28),0xf25f5c);k1.position.set(-12,0,-17);k2.position.set(-7.5,0,-19);k1.rotation.y=1.99;k2.rotation.y=-1.15;
tick.push(function(t){var k=Math.abs((t*.45)%2-1);bl.position.set(-12+4.5*k,.9+Math.sin(k*3.14)*1.8,-17-2*k)});
var birds=[];for(i=0;i<7;i++){var bd=grp(out);bd.userData.w=[-1,1].map(function(s){var w=grp(bd);add(w,box(.55,.04,.2),0x2b3445,s*.27);return w});birds.push(bd)}
var flies=[];for(i=0;i<10;i++){var f=grp(out);f.userData.w=[-1,1].map(function(s){var w=grp(f);add(w,box(.16,.01,.2),[0xffb703,0x8ecae6,0xff6fae][i%3],s*.09);return w});flies.push(f)}
var clouds=[];for(i=0;i<6;i++){var cl=grp(out,(i-3)*18,19+i%3*2,-35+i%4*16);[[0,0,2.2],[2,-.3,1.5],[-2,-.4,1.6]].forEach(function(b){add(cl,ball(b[2]),M(0xffffff,{emissive:0x555555}),b[0],b[1]).castShadow=false});clouds.push(cl)}
var truck=grp(out);add(truck,box(1.5,1.4,2.4),0xffffff,0,1.2,-.4);add(truck,box(1.5,.9,.9),0x3a66a8,0,.95,1.25);add(truck,box(1.52,.25,2.42),0xb2425b,0,1.2,-.4);
[[-.75,.8],[.75,.8],[-.75,-1],[.75,-1]].forEach(function(p){add(truck,cyl(.35,.35,.25),0x1f1f24,p[0],.38,p[1]).rotation.z=1.571});
var spray=[];for(i=0;i<24;i++)spray.push(add(out,ball(.05),0xd6f2ff));
tick.push(function(t,dt){
 birds.forEach(function(b,i){var a=t*.35+i*.22;b.position.set(Math.sin(a)*(18+i),11+Math.sin(t+i)*.8+i*.3,Math.cos(a)*(18+i));b.rotation.y=a+1.571;b.userData.w.forEach(function(w,j){w.rotation.z=(j?1:-1)*Math.sin(t*8+i)*.6})});
 flies.forEach(function(f,i){var a=t*(.3+i*.03)+i*2;f.position.set(Math.sin(a)*(3+i%4),1+Math.sin(t*3+i)*.4,Math.cos(a*1.3)*(3+i%5));f.rotation.y=a;f.userData.w.forEach(function(w,j){w.rotation.z=(j?1:-1)*Math.sin(t*18)})});
 clouds.forEach(function(c){c.position.x+=dt*.8;if(c.position.x>60)c.position.x=-60});
 var a=-t*.22;truck.position.set(Math.sin(a)*15,0,Math.cos(a)*15);truck.rotation.y=a-1.571;
 spray.forEach(function(s,i){var k=(t*.9+i/24)%1,d=Math.sin(t*1.5)*.8+.9;s.position.set(9+Math.sin(d)*k*3,.1+Math.sin(k*3.14),-20.6+Math.cos(d)*k*3)})});
var og=gio(out,1.6,12.5,-.15);solid.push([1.6,12.5,.4]);
const manager=gio(H,-1.72,-1.58,0);
manager.position.y=.07;
const banker=gio(A,1.46,1.26,0);
const bankSpot=banker.getWorldPosition(new THREE.Vector3());
solid.push([bankSpot.x,bankSpot.z,.36],[-1.72,-26.78,.36]);
const guides=[manager,banker,og];
for(const actor of guides){
  const target=add(actor,box(.65,1.95,.45),new THREE.MeshBasicMaterial({visible:false}),0,1,0);
  target.userData.kind='gio';
  actor.userData.target=target;
}
let currentGuide,guideWaveUntil=0,guideNear=false;
function placeGuide(dt){
  const local=Math.abs(me.x)<12.5&&me.z<-19;
  const bank=Math.hypot(me.x-bankSpot.x,me.z-bankSpot.z)<7;
  const actor=local?manager:bank?banker:og;
  guides.forEach(g=>g.visible=g===actor);
  currentGuide=actor;
  if(window.GioActor)GioActor.update(actor,local?'manager':bank?'banker':'adventure',dt);
  const pos=actor.getWorldPosition(guidePos);
  if(Math.hypot(me.x-pos.x,me.z-pos.z)<4)actor.rotation.y=Math.atan2(me.x-pos.x,me.z-pos.z)-(bank?B.rotation.y:0);
}
const guidePos=new THREE.Vector3();

/* ===== playground in the middle, simulated ===== */
function sit(p,x,y,z,ry){var k=person(p,x>0?0x2a9d8f:0xe76f51,0xc68642,.62);k.position.set(x,y-.5,z);k.rotation.y=ry||0;k.userData.legs.forEach(function(l){l.rotation.x=-1.45});k.userData.arms.forEach(function(a){a.rotation.x=-.9});return k}
function bar(p,a,b,rad,c){var d=new THREE.Vector3().subVectors(b,a),m=add(p,cyl(rad,rad,d.length(),8),c);m.position.copy(a).addScaledVector(d,.5);m.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),d.normalize());return m}
var V=function(x,y,z){return new THREE.Vector3(x,y,z)};
/* swings */
var SW=grp(out,-5.5,0,-4);[-2.8,2.8].forEach(function(x){bar(SW,V(x,0,-.9),V(x,3,0),.08,0xd1495b);bar(SW,V(x,0,.9),V(x,3,0),.08,0xd1495b);solid.push([-5.5+x,-4,.45])});bar(SW,V(-2.8,3,0),V(2.8,3,0),.09,0xd1495b);
var swings=[-1.8,0,1.8].map(function(x,i){var p=grp(SW,x,3,0);[-.35,.35].forEach(function(d){bar(p,V(d,0,0),V(d,-2.3,0),.02,0x555b66)});add(p,box(.85,.08,.35),0x1f1f24,0,-2.3);var kid=sit(p,0,-2.25,0);kid.visible=i<2;return {kid:kid,p:p,a:[.75,-.5,0][i],w:0}});
var helper=person(SW,0x457b9d,0x8d5524,.9);helper.position.set(-1.8,0,-2.05);
tick.push(function(t,dt){swings.forEach(function(q,i){var old=q.a;q.w+=(-4.3*Math.sin(q.a)-(q.kid.visible||(mode&&mode.type==='swing'&&mode.i===i)?.06:.5)*q.w)*dt;q.a+=q.w*dt;if(old*q.a<0&&Math.abs(q.w)<1.7&&q.kid.visible)q.w*=1.2;q.p.rotation.x=q.a});
 var push=Math.max(0,swings[0].a-.35)*2.2;helper.userData.arms.forEach(function(a){a.rotation.x=-1-push});helper.rotation.x=push*.15});
swings.push({kid:{visible:false},p:home.swing,a:0,w:0}); // backyard swing (index 3)
/* merry-go-round: one pushes, one rides */
var MG=grp(out,5.8,0,-4.2),disk=grp(MG,0,.35,0);add(MG,cyl(.2,.25,.35),0x555b66,0,.17);add(disk,cyl(1.45,1.45,.14,32),0x2a9d8f);
for(var i=0;i<6;i++){var an=i*1.047,px=Math.sin(an)*1.25,pz=Math.cos(an)*1.25;bar(disk,V(0,.75,0),V(px,.75,pz),.035,0xf4d35e);bar(disk,V(px,.05,pz),V(px,.75,pz),.035,0xf4d35e)}add(disk,cyl(.06,.06,.8),0xf4d35e,0,.4);
var rider=sit(disk,.55,.2,.55,.785);var pusher=person(MG,0x6b3f86,0xf1c9a5,.85),mw=2.4,pa=0,pushing=false;solid.push([5.8,-4.2,1.9]);
tick.push(function(t,dt){mw*=Math.exp(-.3*dt);var mine=mode&&mode.type==='push';if(!mine){if(mw<.9)pushing=true;if(mw>2.6)pushing=false;if(pushing){mw+=1.3*dt;pa+=mw*dt}}else pushing=false;disk.rotation.y+=mw*dt;
 pusher.position.set(Math.sin(pa)*1.75,0,Math.cos(pa)*1.75);pusher.rotation.y=pa+1.571;pusher.userData.legs.forEach(function(l,i){l.rotation.x=pushing?Math.sin(t*11+i*3.14)*.7:0});pusher.userData.arms.forEach(function(a){a.rotation.x=pushing?-1.3:0})});
/* seesaw: two kids together */
var SS=grp(out,-6,0,4);add(SS,cyl(.12,.45,.7,3),0x457b9d,0,.35);var plank=grp(SS,0,.75,0);add(plank,box(4,.1,.45),0xf4a261);
[-1,1].forEach(function(d){sit(plank,d*1.75,.12,0,-d*1.571);bar(plank,V(d*1.3,0,0),V(d*1.3,.5,0),.035,0x1f1f24)});var seatKid=plank.children.filter(function(o){return o.userData.legs})[1];var sa=.27,sv=0;[-1.4,0,1.4].forEach(function(x){solid.push([-6+x,4,.5])});
tick.push(function(t,dt){sv+=-sa*.8*dt;sa+=sv*dt;if(sa>.27){sa=.27;sv=-.85}if(sa<-.27){sa=-.27;sv=.85}plank.rotation.z=sa});
/* monkey bars with a climber */
var MB=grp(out,6.5,0,4);[-.5,.5].forEach(function(x){[-1.8,1.8].forEach(function(z){bar(MB,V(x,0,z),V(x,2.4,z),.07,0x457b9d)});bar(MB,V(x,2.4,-1.8),V(x,2.4,1.8),.06,0x457b9d)});for(i=0;i<8;i++)bar(MB,V(-.5,2.4,-1.6+i*.46),V(.5,2.4,-1.6+i*.46),.035,0xf4d35e);
var hang=grp(MB,0,2.4,0),mk=person(hang,0xf25f5c,0x5c3a21,.65);mk.position.y=-1.3;solid.push([6.5,2.2,.5],[6.5,5.8,.5]);
tick.push(function(t){var k=(t*.16)%2;hang.position.z=-1.4+2.8*(k<1?k:2-k);hang.rotation.x=Math.sin(t*4)*.18;mk.userData.arms.forEach(function(a,i){a.rotation.x=Math.PI+Math.max(0,Math.sin(t*4+i*3.14))*.45});mk.userData.legs.forEach(function(l,i){l.rotation.x=Math.sin(t*4+i)*.35})});
/* jungle gym with slide and flip tic-tac-toe */
var JG=grp(out,0,0,-.8);[[-1,-1],[1,-1],[-1,1],[1,1]].forEach(function(p){add(JG,cyl(.09,.09,3.3),0x2a9d8f,p[0],1.65,p[1])});add(JG,box(2.2,.14,2.2),0xf4a261,0,1.85);
add(JG,new THREE.ConeGeometry(1.75,.9,4),0xd1495b,0,3.7).rotation.y=.785;var sl=add(JG,box(2.8,.08,.8),0xf4d35e,2.25,1,-.3);sl.rotation.z=-.68;for(i=0;i<5;i++)bar(JG,V(-1.55+i*.11,.3+i*.35,-.4),V(-1.55+i*.11,.3+i*.35,.4),.035,0xf4d35e);
solid.push([0,-.8,1.45],[2.2,-1.1,.7]);
function face(ch,col){var c=document.createElement('canvas');c.width=c.height=64;var q=c.getContext('2d');q.fillStyle='#fff3c4';q.fillRect(0,0,64,64);q.fillStyle=col;q.font='900 54px sans-serif';q.textAlign='center';q.textBaseline='middle';q.fillText(ch,32,36);return new THREE.MeshBasicMaterial({map:new THREE.CanvasTexture(c)})}
var plain=face('','#000'),faces=[plain,plain,face('X','#d1495b'),plain,plain,face('O','#1d5fa8')],tiles=[],marks=[];
for(i=0;i<9;i++){var tl=add(JG,box(.36,.36,.36),faces,(i%3-1)*.42,1.45-Math.floor(i/3)*.42,1.08);tl.userData={i:i,to:0};tiles.push(tl);marks.push(0)}
[1.24,.82].forEach(function(y){add(JG,box(1.3,.07,.05),0x2a9d8f,0,y,1.27)});[-.21,.21].forEach(function(x){add(JG,box(.06,1.26,.05),0x2a9d8f,x,1.03,1.27)});
[1.7,.34].forEach(function(y){bar(JG,V(-1,y,1),V(1,y,1),.04,0x2a9d8f)});
tick.push(function(t,dt){tiles.forEach(function(q){q.rotation.x+=(q.userData.to-q.rotation.x)*Math.min(1,dt*10)})});

function flip(q){var i=q.userData.i;q.userData.to+=marks[i]===2?Math.PI:Math.PI/2;marks[i]=(marks[i]+1)%3;beep(500+marks[i]*200);
 [[0,1,2],[3,4,5],[6,7,8],[0,3,6],[1,4,7],[2,5,8],[0,4,8],[2,4,6]].some(function(l){var m=marks[l[0]];if(m&&marks[l[1]]===m&&marks[l[2]]===m){toast((m===1?'X':'O')+' wins!');return true}})}

/* ===== riding, climbing, jumping: walk or jump on; only ask when someone is using it ===== */
var mode=null,h=0,vy=0,W=new THREE.Vector3(),waiter=person(out,0xe76f51,0xc68642,.62),lent=null;waiter.visible=false;
function hint(m){toast(m)}
function lend(kid,x,z){lent=kid;kid.visible=false;waiter.position.set(x,0,z);waiter.rotation.y=Math.atan2(-x,-z);waiter.visible=true}
function giveBack(){if(lent){lent.visible=true;lent=null;waiter.visible=false}}
function getOn(type,i){mode={type:type,i:i,k:0};h=0;vy=0;
 var yaw={climb:-1.571,swing:0,monkey:3.1416,seesaw:1.571}[type];if(yaw!==undefined){me.yaw=yaw;me.pitch=0}
 if(type==='monkey')hang.visible=false;
 hint({climb:'Push forward to climb',swing:'Push to pump · Jump to get off',monkey:'Push forward · Jump to drop',push:'Push forward to run · Jump to stop',ride:'Hold on! Jump to hop off',seesaw:'Up and down! Jump to get off'}[type])}
function getOff(){if(!mode)return;var t=mode.type;
 if(t==='swing'){if(mode.i===3){me.x=home.swingSpot.x;me.z=home.swingSpot.z+1.3}else{me.x=-5.5+[-1.8,0,1.8][mode.i];me.z=-2.2}}
 if(t==='seesaw'){me.x=-4.2;me.z=5.4}
 if(t==='ride'||t==='push'){var dx=W.x-5.8,dz=W.z+4.2,d=Math.hypot(dx,dz)||1;me.x=5.8+dx/d*2.8;me.z=-4.2+dz/d*2.8}
 if(t==='monkey'){me.x=5.4;me.z=W.z;hang.visible=true}
 if(t==='climb'){me.x=-2.3;me.z=-.8}
 h=0;vy=0;mode=null;giveBack()}
function reset(){if(mode){if(mode.type==='monkey')hang.visible=true;mode=null}giveBack();h=0;vy=0}
function jump(){if(inMaze||lounge||loungeBusy)return;
 if(mode){if(mode.type==='top'){if(!vy&&!h)vy=4.2}else if(mode.type!=='slide'){getOff();vy=3}return}
 if(where===out&&Math.hypot(me.x-5.8,me.z+4.2)<3.3){getOn('ride');return}
 if(!vy&&h===0)vy=onTramp()?6.5:4.2}
function onTramp(){return where===out&&Math.hypot(me.x-home.trampoline.x,me.z-home.trampoline.z)<home.trampolineRadius}
/* who can be asked for a turn right here */
// Household practice stays in this page session and never modifies a child's account.
const routine=['Put a book back','Clear a place at the table','Pack a school bag'];
let done=new Set(),panelSeq=0;
function options(title,subtitle,items){
  closeRead();
  items.push({label:'Close',fn:closeRead});
  if(R3.xr.isPresenting){
    atmOpen=true;
    atmPanel.show('guide'+(++panelSeq),title,subtitle,items);
    return;
  }
  readBox=document.createElement('section');
  readBox.setAttribute('role','dialog');readBox.setAttribute('aria-label',title);
  readBox.style.cssText='position:fixed;z-index:110;top:50%;left:50%;transform:translate(-50%,-50%);width:min(390px,90vw);max-height:82vh;overflow:auto;box-sizing:border-box;background:#143a35;color:#fff4db;padding:24px;border:2px solid #dbb578;border-radius:18px;box-shadow:0 12px 70px #120e09a0;font:17px/1.4 Georgia';
  const heading=document.createElement('h2');heading.textContent=title;heading.style.margin='0';
  const note=document.createElement('p');note.textContent=subtitle;
  readBox.append(heading,note);
  items.forEach(item=>{
    const button=document.createElement('button');
    button.style.cssText='display:block;width:100%;white-space:normal;text-align:left;background:#fff0cd;color:#153632;border-radius:10px;padding:12px;margin:8px 0;font:700 16px system-ui;border:0;cursor:pointer';
    button.textContent=item.label;button.onclick=item.fn;readBox.append(button);
  });
  document.body.append(readBox);readBox.querySelector('button').focus();
}
async function householdMenu(isRoom){
 var A=window.GioAuth;if(!A||!A.token){options('Household card required','Sign in with your household card.',[]);return;}
 try{var d=await A.api('/api/household/bank');if(d.error||!d.balances)throw Error(d.error||'Household service is not deployed yet.');var dollars=b=>((d.balances.find(x=>x.bucket===b)||{}).cents||0)/100;
 var items=[];if(!d.account)items.push({label:'Open checking • $5 welcome',fn:async()=>{var r=await A.api('/api/household/open',{body:{}});if(r.ok)householdMenu(isRoom);else toast(r.error||'Unable to open');}});
 if(isRoom)d.chores.filter(x=>['assigned','returned'].includes(x.status)).forEach(x=>items.push({label:x.title+' · $'+(x.cents/100).toFixed(2),fn:()=>options(x.title,(x.detail||'Complete the real-world job before submitting.')+(x.due?' Due '+x.due:''),[{label:'I finished this job',fn:async()=>{var r=await A.api('/api/household/chore/submit',{body:{id:x.id}});if(r.ok)householdMenu(true);else toast(r.error||'Unable to submit');}}])}));
 items.push({label:isRoom?'Full private chore board':'Money school and statement',fn:()=>go(isRoom?'/room/':'/bank/')});options(isRoom?'My private allowance':'Gio Bank','Checking: '+(d.account?'$'+dollars('checking').toFixed(2):'Not open')+' · Cash due: $'+dollars('cash').toFixed(2),items);
 }catch(e){options(isRoom?'My private room':'Gio Bank',e.message||'Service unavailable.',[{label:'Open '+(isRoom?'room':'money school'),fn:()=>go(isRoom?'/room/':'/bank/')}]);}
}
function chores(){
  options('Household practice',done.size===3?'Remarkable! Civilization has been restored.':done.size+' of 3 done this visit. Mark what you did.',
    [{label:'Try physical chores',fn:()=>options('Practice with tools','Grip tools near the marked areas: broom and sponge in the main room, towel in the bedroom, mop in the bath, can, seeds and rake in the garden. No real allowance changes.',[])}].concat(routine.map((task,i)=>({label:(done.has(i)?'✓  ':'○  ')+task,fn(){
      if(done.has(i))done.delete(i);else done.add(i);
      if(window.GioActor)GioActor.play(done.size===3?'cheer':'point');
      chores();
    }}))));
}
function numbers(){
  const a=2+Math.floor(Math.random()*8),b=2+Math.floor(Math.random()*7),n=a*b;
  const choices=[n+a,n,n-b];
  choices.push(...choices.splice(0,Math.floor(Math.random()*3)));
  function round(hint){
    options('Number Club',hint||a+' rows of '+b+' books. How many books?',choices.map(value=>({
      label:String(value),fn(){
        if(value!==n)return round('Try adding '+b+' together '+a+' times.');
        if(window.GioActor)GioActor.play('cheer');
        options('Nicely reasoned!',a+' × '+b+' = '+n+'. Try swapping rows and columns.',[{label:'Play again',fn:numbers}]);
      }
    })));
  }
  round();
}
function study(){
  options('Study with Gio','What do you want to figure out?',[
    {label:'Practice multiplication',fn:numbers},
    {label:'Choose a book',fn:openRead},
    {label:'I’m stuck on homework',fn:()=>options('Try a smaller step','What do you know? Draw it. What is missing?',[
      {label:'One more hint',fn:()=>options('Test your idea','Try a simple example. Ask an adult to check.',[])}
    ])}
  ]);
}
function guide(){
  if(currentGuide===banker){
    options('Gio at the bank','A deposit moves coins from wallet to bank.',[
      {label:'VR turning controls',fn:turnOptions},{label:'Motion gestures',fn:motionOptions},
      {label:'Try the practice ATM',fn:()=>{closeRead();if(R3.xr.isPresenting)showATM();else toast('Tap Withdraw or Deposit on the ATM.')}}]);
    return;
  }
  if(currentGuide===og){
    options('Adventure Gio','I know the way out, naturally. Probably.',[
      {label:'VR turning controls',fn:turnOptions},{label:'Motion gestures',fn:motionOptions},
      {label:'Explore the hedge maze',fn:()=>{closeRead();ctx.onMaze()}},
      {label:'Visit the house',fn:()=>{closeRead();ctx.onHouse()}}
    ]);
    return;
  }
  if(window.GioActor)GioActor.play('talk');
  options('Ask Gio','A curious mind is always welcome here.',[
    {label:'Find my way',fn:()=>options('From the front door','Left to study. Right to bed. Straight to the yard.',[])},
    {label:'VR turning controls',fn:turnOptions},{label:'Motion gestures',fn:motionOptions},{label:'Household practice',fn:chores},{label:'Study and play',fn:study},
    {label:'Reading corner',fn:openRead},
    {label:'How does the ATM work?',fn:()=>options('Practice coins','Deposits move wallet coins into savings.',[
      {label:'What about withdrawals?',fn:()=>options('Withdrawals','Move coins back to your wallet. The total stays put.',[])}
    ])}
  ]);
}
const stations=[
  [-2.5,1.96,'Household practice',chores],[-10,2.1,'Play Number Club',numbers],
  [-10,-2.32,'Study with Gio',study],[-6,1.84,'Read on the sofa',openRead],
  [6,-1.75,'Bedtime reading',openRead]
];
for(const [x,z,label,fn] of stations){
  const hit=add(H,box(1.6,.94,.85),new THREE.MeshBasicMaterial({visible:false}),x,.56,z);
  hit.userData.station=fn;home.targets.push(hit);
}

// South side, opposite the house. The lounge verifies the session again.
const club=building(0,24.5),brass=0xc99452;solid.pop();
function clubBlocked(x,z){return Math.abs(x)<4.3&&z>21.18&&z<27.85;}
add(club,box(8,4.8,6),0x173739,0,2.4,0);
for(const y of [.2,3.15,4.75])add(club,box(8.3,.13,6.25),brass,0,y,0);
for(const side of [-1,1]){
  add(club,box(2.25,2,.1),0xffca82,side*2.5,1.68,3);
  for(const x of [1.32,2.5,3.68])add(club,box(.09,2.3,.14),brass,side*x,1.68,3.07);
  add(club,box(.94,2.92,.15),0x60243a,side*.5,1.46,3);
  add(club,box(.06,.55,.16),brass,side*.15,1.32,3.12);
}
sign(club,'The Velvet Room',4.9,0,3.95,3.15,0,'#291526','#ffd890');
sign(club,'JUICE BAR',1.8,0,2.24,3.16,0,'#291526','#ffd890');
let lounge=null,loungeModule=null,loungeEpoch=0,loungeBusy=false,loungePortalArmed=false;
function headOffset(){if(!R3.xr.isPresenting)return 0;return new THREE.Euler().setFromQuaternion(R3.xr.getCamera(camera).getWorldQuaternion(new THREE.Quaternion()),'YXZ').y-rig.rotation.y;}
function loungeFade(fn){const fd=document.getElementById('fade');fd?.classList.add('on');setTimeout(()=>{try{fn()}finally{fd?.classList.remove('on')}},240)}
function positionAt(x,z,yaw){me.x=x;me.z=z;me.yaw=yaw-headOffset();me.pitch=0;controls={};reset();lastKind='';blend=1;seen.set(x,1.65,z);goal.copy(seen);from.copy(seen);
 if(R3.xr.isPresenting){rig.position.set(x,0,z);rig.rotation.y=me.yaw}else{rig.position.set(0,0,0);rig.rotation.y=0;camera.position.copy(seen);camera.rotation.set(0,me.yaw,0,'YXZ')}rig.updateMatrixWorld(true);}
function closeLounge(){if(!lounge)return;const old=lounge;lounge=null;out.add(rig);old.dispose();api.scene=out;where=out;}
function exitLounge(key='exit'){if(!lounge||loungeBusy)return;loungeBusy=true;const seq=++loungeEpoch;closeRead();
 loungeFade(()=>{if(seq!==loungeEpoch||!api.on)return;closeLounge();positionAt(0,key==='house'?-19.84:19.6,key==='house'?0:0);loungeBusy=false;loungePortalArmed=false;toast(key==='house'?'Welcome to Gio’s house':'Welcome back to the cul-de-sac');});}
async function visitClub(adult=false){if(loungeBusy||inMaze||!api.on)return;const seq=++loungeEpoch;loungeBusy=true;closeRead();toast('Opening the Velvet Room…');
 try{const A=window.GioAuth;if(!A?.token)throw Error('Sign in with an approved library card first.');
  const apiRoot=(window.GIO_CONFIG?.api||'').replace(/\/$/,'');
  loungeModule=loungeModule||await import('./lounge/estate-room.js');
  const permission=await loungeModule.authorizeLounge(apiRoot,A.token,adult);
  if(seq!==loungeEpoch||!api.on)return;
  // Build before switching, so a failed load does not strand the player.
  let next;
  next=loungeModule.createEstateLounge(THREE,{renderer:R3,camera,adult,permission,api:apiRoot,token:A.token,show:options,hide:closeRead,announce:toast,exit:exitLounge,switchMode:visitClub,active:()=>lounge===next&&api.on});
  if(seq!==loungeEpoch||!api.on){next.dispose();return;}
  loungeFade(()=>{if(seq!==loungeEpoch||!api.on){next.dispose();return;}closeRead();leaveRoom();[0,1].forEach(i=>{home.release(R3.xr.getController(i),false);bankRelease(R3.xr.getController(i));});closeLounge();lounge=next;api.scene=next.scene;where=next.scene;next.scene.add(rig);positionAt(-3,9.4,0);next.activate();loungePortalArmed=false;loungeBusy=false;toast('Welcome to the Velvet Room');});
 }catch(e){if(seq===loungeEpoch&&api.on){loungeBusy=false;toast(e.message||'The lounge is unavailable');options('Velvet Room',e.message||'Please try again.',[{label:'Try again',fn:()=>visitClub(adult)}]);}}
}
function loungeAction(){if(lounge&&!loungeBusy&&!atmOpen&&!readBox&&!lounge.modal())lounge.menu();}
function loungeFrame(dt,time,inp){
 const vr=R3.xr.isPresenting;let f=inp.f,s=inp.s,head=me.yaw,dx=0,dz=0;
 const paused=loungeBusy||atmOpen||!!readBox||lounge.modal();
 if(vr){const loc=GioVR.movement(R3.xr.getSession(),controls,dt,1);if(paused){controls.speed=controls.side=0}else{me.yaw+=loc.snap;head=new THREE.Euler().setFromQuaternion(R3.xr.getCamera(camera).getWorldQuaternion(new THREE.Quaternion()),'YXZ').y+loc.snap;const speed=Math.max(-2.0,Math.min(2.0,loc.speed)),side=Math.max(-1.8,Math.min(1.8,loc.side));dx=(-Math.sin(head)*speed+Math.cos(head)*side)*dt;dz=(-Math.cos(head)*speed-Math.sin(head)*side)*dt;}}
 else if(!paused){me.yaw-=inp.turn*2*dt;me.pitch=Math.max(-.6,Math.min(.6,me.pitch+inp.up*1.2*dt));head=me.yaw;const sp=3.1*dt/Math.max(1,Math.hypot(f,s));dx=(-Math.sin(head)*f+Math.cos(head)*s)*sp;dz=(-Math.cos(head)*f-Math.sin(head)*s)*sp;}
 if(!paused){if(!lounge.layout.blocked(me.x+dx,me.z))me.x+=dx;if(!lounge.layout.blocked(me.x,me.z+dz))me.z+=dz;}
 const y=lounge.layout.height(me.x,me.z);if(vr){rig.position.set(me.x,y,me.z);rig.rotation.y=me.yaw}else{rig.position.set(0,0,0);rig.rotation.y=0;camera.position.set(me.x,1.65+y,me.z);camera.rotation.set(me.pitch,me.yaw,0,'YXZ')}
 rig.updateMatrixWorld(true);lounge.tick(dt);if(!vr&&atmOpen){atmOpen=false;atmPanel.hide()}
 ask=paused?null:{label:'Velvet Room menu',quiet:true,yes:loungeAction};prompt.visible=vr&&!paused;prompt.set('Trigger: select a station or open menu');if(time>msgUntil)msg.visible=false;
 if(vr)lines.forEach(line=>{const ctrl=line.parent;if(!ctrl.visible)return;ctrl.updateWorldMatrix(true,false);ray.ray.origin.setFromMatrixPosition(ctrl.matrixWorld);ray.ray.direction.set(0,0,-1).transformDirection(ctrl.matrixWorld);const hit=atmOpen?ray.intersectObject(atmPanel.mesh)[0]:lounge.target(ray);line.scale.z=hit?hit.distance/3:1;GioVR.mark(line,hit||null);line.material.color.setHex(hit?0x54ffdc:0xffd978);});
 if(me.z<10.4)loungePortalArmed=true;const portal=loungeModule.portalAt(me.x,me.z);if(!paused&&portal&&loungePortalArmed){loungePortalArmed=false;exitLounge(portal);}
}

function asking(){if(mode||where!==out)return null;var list=[],near=function(x,z,d){return Math.hypot(me.x-x,me.z-z)<d};
 B.worldToLocal(bankLocal.set(me.x,0,me.z));if(Math.abs(bankLocal.x)<3.5&&bankLocal.z<2.5&&bankLocal.z>-.9)list.push({label:'Gio Bank • my account',quiet:true,yes:()=>householdMenu(false)});
 if(near(0,21.5,3.3))list.push({label:"Enter the Velvet Room",quiet:true,yes:visitClub});
 if(currentGuide&&near(guidePos.x,guidePos.z,2.25))list.push({label:'Ask Gio',quiet:true,yes:guide});
 for(const [x,z,label,fn] of stations)if(near(x,z-25.2,1.8))list.push({label,quiet:true,yes:fn});
 if(near(gatePoint.x,gatePoint.z,1.85))list.push({label:'Enter hedge maze',quiet:true,yes:ctx.onMaze});
 [0,1].forEach(function(i){var x=-5.5+[-1.8,0][i];if(swings[i].kid.visible&&near(x,-3.2,.9))list.push({label:'Ask for a turn',yes:function(){lend(swings[i].kid,x-.6,-2.2);getOn('swing',i)}})});
 if(home.readSpots.some(function(p){return near(p.x,p.z,1.15)}))list.push({label:'\ud83d\udcd6 Read here',quiet:true,yes:openRead});
 if(near(-4.25,5,1.2))list.push({label:'Ask for a turn',yes:function(){lend(seatKid,-3.4,5.6);getOn('seesaw')}});
 if(near(5.3,2.2,1.2))list.push({label:'Ask for a turn',yes:function(){getOn('monkey')}});
 if(near(5.8+pusher.position.x,-4.2+pusher.position.z,1.3))list.push({label:'Ask to push',yes:function(){lend(pusher,8.6,-2.4);getOn('push')}});
 return list[0]||null}
/* free things start by themselves */
function freeThings(){if(mode||where!==out||h)return;
 if(Math.hypot(me.x+3.7,me.z+3.4)<.9)getOn('swing',2);
 else if(Math.hypot(me.x+2.1,me.z+.8)<.75)getOn('climb')
 else if(Math.hypot(me.x-home.swingSpot.x,me.z-home.swingSpot.z)<.6)getOn('swing',3)}
/* where the player's eyes are while using something, or null when walking */
function ride(f,dt){if(!mode)return null;var t=mode.type;
 if(t==='climb'){mode.k=Math.max(0,mode.k+f*.7*dt);if(mode.k>=1){mode={type:'top',k:0};me.x=-.7;me.z=-.8;hint('Walk to the yellow slide')}else if(f<0&&mode.k===0){getOff();return null}else W.set(-1.75+mode.k*.6,1.65+mode.k*1.9,-.8)}
 if(t==='swing'){var q=swings[mode.i];q.w+=Math.abs(f)*(q.w<0?-1:1)*1.4*dt;if(Math.abs(q.a)>1.1)q.w*=.95;q.p.updateWorldMatrix(true,false);q.p.localToWorld(W.set(0,-2.25,0));W.y+=.8}
 if(t==='ride'){disk.updateWorldMatrix(true,false);disk.localToWorld(W.set(-.6,.2,-.6));W.y+=.85;me.yaw+=mw*dt}
 if(t==='push'){if(f>0){mw=Math.min(3.2,mw+f*1.6*dt);pa+=Math.max(mw,.8)*dt;me.yaw+=Math.max(mw,.8)*dt}W.set(5.8+Math.sin(pa)*1.9,1.6,-4.2+Math.cos(pa)*1.9);if(!mode.faced){me.yaw=pa-1.571;mode.faced=1}}
 if(t==='seesaw'){plank.updateWorldMatrix(true,false);plank.localToWorld(W.set(1.75,.12,0));W.y+=.8}
 if(t==='monkey'){mode.k=Math.max(0,Math.min(2.8,mode.k-f*Math.cos(me.yaw)*1.1*dt));W.set(6.5,1.95+(f?Math.abs(Math.sin(mode.k*7))*.08:0),2.6+mode.k)}
 if(mode.type==='top'){if(vy||h){h+=vy*dt;vy-=11*dt;if(h<=0){h=0;vy=0}}var sp=1.6*dt,s0=Math.sin(me.yaw),c0=Math.cos(me.yaw),side=mode.side||0;me.x=Math.max(-.8,Math.min(.95,me.x+(-s0*f+c0*side)*sp));me.z=Math.max(-1.6,Math.min(0,me.z+(-c0*f-s0*side)*sp));W.set(me.x,3.37+h,me.z);if(me.x>.85){mode={type:'slide',k:0};h=0;vy=0}}
 if(mode.type==='slide'){mode.k+=dt/1.1;var k=Math.min(1,mode.k),e=k*k;W.set(.95+2.75*e,3.37-1.97*e+(k===1?.25:0),-1.1);if(k===1){me.x=3.7;me.z=-1.1;mode=null;hint('Wheee!')}}
 return W}


/* ===== doors, walking, rides ===== */
where=out;out.background=new THREE.Color(0x9ed3f0);
var ast0=ast;
var door=[-17.8,8.9],armed=false,soon=[[17.8,8.9,'The Bank lobby opens soon'],[ast0.x,ast0.z,'Point at the ATM and pull the trigger']],lastSoon=-1;
var outSign=note('Walk here for the Library',560,90,34);outSign.material.depthTest=true;outSign.position.set(-18.6,3,9.3);outSign.rotation.y=Math.atan2(18.6,-9.3);outSign.scale.setScalar(2.4);outSign.visible=true;out.add(outSign);
const doors=[outSign];
outSign.userData.enter=ctx.onLibrary;
outSign.set('Select to enter the library');
for(const [parent,z,enter] of [[club,3.23,visitClub],[L,3.22,ctx.onLibrary],[H,3.15,ctx.onHouse]]){
  const doorTarget=add(parent,box(1.95,2.88,.09),new THREE.MeshBasicMaterial({visible:false}),0,1.45,z);
  doorTarget.userData.enter=enter;doors.push(doorTarget);
}
function travel(){
  options('Explore with Gio','Left stick moves; right stick turns. Look up and down with your headset.',[
    {label:'VR turning controls',fn:turnOptions},
    {label:'Enter the library',fn:ctx.onLibrary},
    {label:'Black Authors Wing',fn:ctx.onWing},
    {label:'Visit the house',fn:ctx.onHouse},
    {label:'Hedge maze',fn:ctx.onMaze},
    {label:'Velvet Room · Juice bar',fn:visitClub}
  ]);
}
var prompt=note('A: jump',600,96,36);prompt.position.set(0,-.36,-1.35);msg.position.set(0,.22,-1.35);
var ray=new THREE.Raycaster(),rm=new THREE.Matrix4(),lines=[],controls={},atmPanel=GioVR.panel(rig,R3,camera),atmOpen=false,atmBalance=100,atmWallet=0;
try{var saved=JSON.parse(localStorage.getItem('gioPracticeATM')||'null');if(saved&&Number.isInteger(saved.balance)&&Number.isInteger(saved.wallet)&&saved.balance>=0&&saved.wallet>=0&&saved.balance+saved.wallet===100){atmBalance=saved.balance;atmWallet=saved.wallet;}}catch(e){}
function saveATM(){try{localStorage.setItem('gioPracticeATM',JSON.stringify({balance:atmBalance,wallet:atmWallet}));}catch(e){}}
function atmChoose(action){var before=atmBalance;if(action==='withdraw'&&atmBalance>=10){atmBalance-=10;atmWallet+=10;cashPending+=10;practiceCash.visible=true;}else if(action==='deposit'&&atmWallet>=10){atmBalance+=10;atmWallet-=10;cashPending=Math.max(0,cashPending-10);practiceCash.visible=cashPending>0;}else if(action==='reset'){atmBalance=100;atmWallet=0;cashPending=0;practiceCash.visible=false;}saveATM();drawATM();
 if(R3.xr.isPresenting)toast(action==='reset'?'Practice reset':before===atmBalance?'Not enough coins':action==='withdraw'?'10 coins to wallet':'10 coins to bank');if(atmOpen&&R3.xr.isPresenting)showATM();}
function drawATM(){var c=sc.getContext('2d');c.fillStyle='#06305c';c.fillRect(0,0,256,192);c.textAlign='center';c.fillStyle='#ffd978';c.font='bold 19px sans-serif';c.fillText('GIO PRACTICE ATM',128,25);c.fillStyle='#fff';c.font='16px sans-serif';c.fillText('Bank: '+atmBalance+'  Wallet: '+atmWallet,128,49);[['Withdraw 10',65],['Deposit 10',104],['Reset practice',143]].forEach(function(a){c.fillStyle='#325979';c.fillRect(12,a[1],232,33);c.fillStyle='#fff';c.fillText(a[0],128,a[1]+22);});am.material.map.needsUpdate=true;}
function showATM(){atmOpen=true;atmPanel.show('atm:'+atmBalance+':'+atmWallet,'Gio Bank · Practice','Pretend coins only • Bank: '+atmBalance+' • Wallet: '+atmWallet,[{label:'Withdraw 10 coins',fn:function(){atmChoose('withdraw');}},{label:'Deposit 10 coins',fn:function(){atmChoose('deposit');}},{label:'Reset practice balance',fn:function(){atmChoose('reset');}},{label:'Close ATM',fn:function(){atmOpen=false;atmPanel.hide();}}]);}
drawATM();
function hitObject(ctrl,grip=false){if(lounge){if(loungeBusy||lounge.modal())return true;if(atmPanel.hit(ray))return true;if(atmOpen){atmPanel.recenter();return true;}if(readBox)return true;if(ctrl&&grip)return lounge.grab(ctrl);if(ctrl&&lounge.trigger(ctrl))return true;return lounge.hit(ray);}if(loungeBusy)return true;if(inMaze)return false;out.updateMatrixWorld(true);if(atmPanel.hit(ray))return true;if(atmOpen){atmPanel.recenter();return true;}var pals=Object.keys(others).map(function(k){return others[k].g});if(pals.length&&ray.intersectObjects(pals,true).length){doEmote('wave');return true}if(currentGuide&&Math.hypot(me.x-guidePos.x,me.z-guidePos.z)<3.8&&ray.intersectObject(currentGuide.userData.target).length){guide();return true}
var list=[am,practiceCard].concat(practiceCash.visible?[practiceCash]:[],doors,home.targets,tiles);var h=ray.intersectObjects(list,false)[0];if(!h||h.distance>8)return false;if((h.object===practiceCard||h.object===practiceCash)&&h.distance<2.5)return bankPick(h.object,ctrl,grip);if(h.object.userData.enter){h.object.userData.enter();return true}if(h.object.userData.station){if(h.distance>3)return false;h.object.userData.station();return true}if(h.object.userData.read){openRead();return true}if(h.object===am){if(R3.xr.isPresenting){showATM();return true;}var yy=(1-h.uv.y)*192;if(yy>=65&&yy<98)atmChoose('withdraw');else if(yy>=104&&yy<137)atmChoose('deposit');else if(yy>=143&&yy<176)atmChoose('reset');toast('Practice bank: '+atmBalance+' coins · wallet: '+atmWallet);return true;}if((h.object.userData.practiceTool||h.object.userData.pickup)&&bankHand){toast('Return the practice card first');return true;}if((h.object.userData.practiceTool||h.object.userData.pickup)&&ctrl&&!grip){toast('Hold grip to pick up');return true;}if((h.object.userData.practiceTool||h.object.userData.pickup)&&h.distance>2.5){toast('Walk closer to pick up');return true;}if(home.pick(h.object,ctrl)){return true;}flip(h.object);return true;}

function hitTile(){out.updateMatrixWorld();var h=ray.intersectObjects(tiles)[0];if(h&&h.distance<9){flip(h.object);return true}return false}
var ask=null;
function act(){if(!readBox&&ask){ask.yes();if(!ask||!ask.quiet)toast('Sure, your turn!')}}
/* Read menu at the picnic spot: a panel in the headset, a card on screens. */
var readBox=null;
function closeRead(){if(readBox){readBox.remove();readBox=null}atmOpen=false;atmPanel.hide()}
function go(url){var s=R3.xr.getSession&&R3.xr.getSession();if(s)s.end().then(function(){location.href=url});else location.href=url}
function openRead(){
 var titles=Object.keys(window.BOOKS||{});
 if(R3.xr.isPresenting){atmOpen=true;atmPanel.show('read','Picnic reading spot','Pick a book for the 3D reading room',titles.map(function(t){return {label:t,fn:function(){go('realms/fireside/?book='+encodeURIComponent(t))}}}).concat([{label:'Close',fn:closeRead}]));return}
 closeRead();readBox=document.createElement('div');
 readBox.style.cssText='position:fixed;left:10px;right:10px;bottom:calc(env(safe-area-inset-bottom) + 14px);max-width:440px;max-height:75vh;overflow:auto;margin:auto;z-index:8500;background:#fbf6ea;color:#2a1d52;border-radius:20px;padding:16px;font:700 16px Figtree,system-ui,sans-serif;box-shadow:0 10px 30px #0008';
 function add_(tag,text,css,parent){var e=document.createElement(tag);e.textContent=text;e.style.cssText=css||'';(parent||readBox).appendChild(e);return e}
 var chip='display:inline-block;margin:6px 8px 0 0;padding:10px 14px;border-radius:12px;background:#ffd54a;color:#2a1d52;text-decoration:none;border:0;font:800 14px Figtree,system-ui,sans-serif';
 add_('div','\ud83d\udcd6 Read under the tree','font-size:21px;margin-bottom:6px');
 titles.forEach(function(t){add_('div',t,'margin-top:12px');
  var a=add_('a','Read or listen',chip);a.href='story/?from=yard#'+encodeURIComponent(t);
  var b=add_('a','3D room',chip+';background:#e8e0ff');b.href='realms/fireside/?book='+encodeURIComponent(t)});
 var more=add_('a','More books',chip+';margin-top:14px;background:#e8e0ff');more.href='story/?from=yard';
 add_('button','Close',chip+';margin-top:14px').onclick=closeRead;
 document.body.appendChild(readBox)}
[0,1].forEach(function(n){var c=R3.xr.getController(n);rig.add(c);var ln=new THREE.Line(new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(),new THREE.Vector3(0,0,-3)]),new THREE.LineBasicMaterial({color:0xffd978}));ln.visible=false;c.add(ln);lines.push(ln);
 GioVR.listen(c,'selectstart',function(){if(!api.on)return;rm.extractRotation(c.matrixWorld);ray.ray.origin.setFromMatrixPosition(c.matrixWorld);ray.ray.direction.set(0,0,-1).applyMatrix4(rm);if(!hitObject(c)){if(lounge)loungeAction();else if(ask)act();else if(!mode&&!inMaze)travel()}});GioVR.listen(c,'squeezestart',function(){if(!api.on)return;rm.extractRotation(c.matrixWorld);ray.ray.origin.setFromMatrixPosition(c.matrixWorld);ray.ray.direction.set(0,0,-1).applyMatrix4(rm);if(lounge){hitObject(c,true);return;}if(loungeBusy)return;if(!readBox&&bankNear(c))return;if(!atmOpen&&!readBox&&!bankHand){const near=home.nearPick(c);if(near&&home.pick(near,c))return;}hitObject(c,true);});GioVR.listen(c,'squeezeend',function(){if(api.on){if(lounge)lounge.drop(c,true);else{home.release(c);bankRelease(c);}}});});
/* household members see each other outside: position only, no chat or voice */
var room=null,others={},sent='',nextSend=0,SHIRTS=[0xe76f51,0x2a9d8f,0x6b3f86,0x2f5f8a,0xe6a23c,0xb2425b];
function joinRoom(){var A=window.GioAuth;if(room||!A||A.mode!=='live'||!A.token)return;var me_=A.card||A.user;if(!me_||me_.role==='guest')return;room=A.connectRoom('street')}
var motion=GioVR.motionGestures(R3,camera),motionOn=true,armedGreeting='',greetingUntil=0;
try{motionOn=localStorage.getItem('gioMotionEmotes')!=='off'}catch(_){}
function turnOptions(){options('Quest turning','Left stick moves. Right stick turns horizontally. Reduced motion uses snap turns.',[
 ...[['smooth','Smooth turning'],['snap','30° snap turning'],['off','Head-only turning']].map(([id,label])=>({label:label+(GioVR.turnStyle()===id?' · Selected':''),fn:()=>{GioVR.turnStyle(id);turnOptions()}}))
]);}
function motionOptions(){options('Motion gestures','Wave, clap without contact, cheer or choose a greeting to perform.',[
 {label:'Motion gestures: '+(motionOn?'On':'Off'),fn:()=>{motionOn=!motionOn;motion.reset();try{localStorage.setItem('gioMotionEmotes',motionOn?'on':'off')}catch(_){}motionOptions()}},
 ...EMOTES.map(e=>({label:e[1],fn:()=>{closeRead();if(R3.xr.isPresenting&&motionOn&&['highfive','fistbump','handshake'].includes(e[0])){armedGreeting=e[0];greetingUntil=clockNow+8;motion.reset();toast({highfive:'Raise one hand forward',fistbump:'Reach one hand forward gently',handshake:'Reach forward and move gently up and down'}[e[0]])}else doEmote(e[0])}}))]);}
var emote='',emoteEnd=0,emoteN=0,bar_=null,bWas=false,used={},EMOTES=[['wave','\ud83d\udc4b Wave'],['clap','\ud83d\udc4f Clap'],['cheer','\ud83c\udf89 Cheer'],['dance','\ud83d\udc83 Dance'],['highfive','High-five invitation'],['fistbump','Fist-bump invitation'],['handshake','Handshake invitation']];
function doEmote(k){if(emote&&clockNow<emoteEnd)return;emote=k;emoteEnd=clockNow+3;emoteN++;nextSend=0;toast({wave:'You waved',clap:'You clapped',cheer:'You cheered',dance:'You are dancing',highfive:'You offered a high-five',fistbump:'You offered a fist bump',handshake:'You offered a handshake'}[k])}
function emoteButtons(show){if(show&&!bar_){
 bar_=document.createElement('div');bar_.id='sEmotes';bar_.style.cssText='position:fixed;left:10px;top:calc(env(safe-area-inset-top) + 70px);z-index:60;display:flex;flex-direction:column;align-items:flex-start;gap:4px;max-width:calc(100vw - 20px)';
 var toggle=document.createElement('button'),panel=document.createElement('div');panel.id='sEmoteOptions';panel.hidden=true;panel.style.cssText='background:#231946ee;border:1px solid #ffd54a66;border-radius:12px;padding:5px;max-height:min(42vh,260px);overflow:auto;overscroll-behavior:contain;max-width:calc(100vw - 20px)';
 toggle.textContent='👋 Emotes ▾';toggle.setAttribute('aria-expanded','false');toggle.setAttribute('aria-controls',panel.id);toggle.style.cssText='border:0;border-radius:999px;padding:6px 11px;min-height:44px;background:#ffd54a;color:#2a1d52;font:800 13px system-ui,sans-serif';
 function set(open){panel.hidden=!open;toggle.setAttribute('aria-expanded',String(open));toggle.textContent=open?'👋 Emotes ▴':'👋 Emotes ▾'}
 toggle.onclick=function(){set(panel.hidden)};bar_.appendChild(toggle);
 EMOTES.forEach(function(e){var b=document.createElement('button');b.textContent=e[1];b.style.cssText='display:block;width:100%;border:0;border-radius:8px;padding:6px 10px;min-height:44px;background:transparent;color:#fff2c9;font:700 13px system-ui,sans-serif;text-align:left';b.onclick=function(){doEmote(e[0]);set(false)};panel.appendChild(b)});
 bar_.appendChild(panel);bar_._collapse=function(){set(false)};document.body.appendChild(bar_)}
 if(bar_){if(!show)bar_._collapse();bar_.style.display=show?'flex':'none'}}
/* a friend on a swing moves the real seat; the neighbour kid makes room */
function freeSwing(i){var u=used[i];if(u){if(u.had&&lent!==swings[i].kid)swings[i].kid.visible=true;delete used[i]}}
function leaveRoom(){Object.keys(used).forEach(freeSwing);emoteButtons(false);emote='';if(room){room.close();room=null}sent='';Object.keys(others).forEach(function(k){out.remove(others[k].g);delete others[k]})}
function friend(name){var n=0;for(var i=0;i<name.length;i++)n+=name.charCodeAt(i);var g=person(out,SHIRTS[n%SHIRTS.length],0xc68642,.75);
 var c=document.createElement('canvas');c.width=256;c.height=64;var q=c.getContext('2d');q.fillStyle='rgba(15,31,61,.86)';q.fillRect(0,0,256,64);q.fillStyle='#fff';q.font='800 34px Figtree,sans-serif';q.textAlign='center';q.textBaseline='middle';q.fillText(name,128,33,240);
 var tag=new THREE.Sprite(new THREE.SpriteMaterial({map:new THREE.CanvasTexture(c)}));tag.scale.set(1.3,.33,1);tag.position.y=2.25;g.add(tag);return g}
function friends(t,dt){
 if(!room)return;
 if(t>=nextSend){nextSend=t+.12;var p={x:+seen.x.toFixed(2),z:+seen.z.toFixed(2),y:+(seen.y-1.65).toFixed(2),r:+me.yaw.toFixed(2),m:mode?1:0,e:'',n:emoteN};if(mode&&mode.type==='swing'){p.s=mode.i;p.a=+swings[mode.i].a.toFixed(2)}else if(!mode&&onTramp())p.t=1;if(emote&&clockNow<emoteEnd){p.e=emote;p.n=emoteN}var s=JSON.stringify(p);if(s!==sent){sent=s;room.presence(p)}}
 emoteButtons(!R3.xr.isPresenting);var here={},onSwing={};room.peers().forEach(function(u){var p=u.presence||{};if(u.isMe||![p.x,p.y,p.z,p.r].every(Number.isFinite))return;here[u.peer]=1;
  var o=others[u.peer];if(!o){o=others[u.peer]={g:friend(String(u.name||'Friend').slice(0,20))};o.g.position.set(p.x,p.y,p.z);toast((u.name||'A friend')+' is outside')}
  var k=Math.min(1,dt*10);o.g.position.x+=(p.x-o.g.position.x)*k;o.g.position.z+=(p.z-o.g.position.z)*k;o.g.position.y+=(Math.max(-.6,Math.min(4,p.y))-o.g.position.y)*k;o.g.rotation.y=p.r+Math.PI;
  var sw=Number.isInteger(p.s)&&swings[p.s]&&Number.isFinite(p.a)&&!(mode&&mode.type==='swing'&&mode.i===p.s)?p.s:null;
  if(sw!==null){onSwing[sw]=1;var q=swings[sw];if(!used[sw])used[sw]={had:q.kid.visible||lent===q.kid};q.kid.visible=false;q.a+=(Math.max(-1.3,Math.min(1.3,p.a))-q.a)*k;q.w=0;q.p.rotation.x=q.a;o.g.position.y+=.25}
  var e=p.e;if(e&&o.n!==p.n){o.n=p.n;o.actionUntil=t+3;if(['wave','clap','cheer','highfive','fistbump','handshake'].includes(e))toast((u.name||'A friend')+' '+({wave:'waved',clap:'clapped',cheer:'cheered',highfive:'offered a high-five',fistbump:'offered a fist bump',handshake:'offered a handshake'}[e]))}
  if(!e||!o.actionUntil||t>=o.actionUntil)e='';
  var w=Math.sin(t*10),L=o.g.userData.arms[0],Rt=o.g.userData.arms[1],air=p.t&&p.y>.6;L.rotation.set(0,0,0);Rt.rotation.set(0,0,0);o.g.rotation.z=0;
  if(e==='wave')Rt.rotation.z=2.5+w*.35;else if(e==='highfive'){Rt.rotation.z=2.6;Rt.rotation.x=-.45}else if(e==='fistbump'){Rt.rotation.x=-1.58}else if(e==='handshake'){Rt.rotation.x=-1.2+w*.18}else if(e==='clap'){L.rotation.x=Rt.rotation.x=-1.2;L.rotation.z=.43+.21*w;Rt.rotation.z=-.43-.21*w}else if(e==='cheer'){L.rotation.z=-2.7-w*.15;Rt.rotation.z=2.7+w*.15;o.g.position.y+=Math.abs(w)*.06}else if(e==='dance'){L.rotation.z=-1.4-w;Rt.rotation.z=1.4-w;o.g.rotation.z=w*.12;o.g.rotation.y+=Math.sin(t*4)*.8}else if(air){L.rotation.z=-2.4;Rt.rotation.z=2.4}else if(p.m){L.rotation.x=Rt.rotation.x=-.9}
  o.g.userData.legs.forEach(function(l,i){l.rotation.x=p.m?-1.45:e==='dance'?(i?w:-w)*.4:0})});
 Object.keys(used).forEach(function(i){if(!onSwing[i])freeSwing(i)});
 Object.keys(others).forEach(function(k){if(!here[k]){out.remove(others[k].g);delete others[k]}})}
var v=new THREE.Vector3(),goal=new THREE.Vector3(),seen=new THREE.Vector3(),from=new THREE.Vector3(),blend=1,lastKind='',q=new THREE.Quaternion(),eu=new THREE.Euler(0,0,0,'YXZ'),snapped=false,xrJ=false,gpA=false,gpJ=false;
let mazeScene, inMaze=false, solved=false;
function resetMaze(turn=0){
  [me.x,me.z]=GioEstate.spawn;
  me.yaw=-Math.PI/2-turn;
  me.pitch=0;controls={};reset();
}
var api={on:false,scene:out,me:me,
 enter:function(headTurn,maze,house){loungeEpoch++;loungeBusy=false;loungePortalArmed=false;closeLounge();motion.reset();armedGreeting='';guideNear=false;guideWaveUntil=0;emote='';emoteEnd=0;api.on=true;me.x=-15.4;me.z=7.7;me.yaw=-1.107-(headTurn||0);me.pitch=-.04;armed=false;lastKind='';blend=1;reset();if(/start=yard/.test(location.search)&&!api.seenYard){api.seenYard=true;me.x=home.readSpots[0].x+3.4;me.z=home.readSpots[0].z+4.6;me.yaw=.65}if(/(?:\?|&)start=lounge(?:&|$)/.test(location.search)&&!api.seenLounge&&!house&&!maze){api.seenLounge=true;me.x=0;me.z=18.6;me.yaw=Math.PI-(headTurn||0);me.pitch=0}out.add(rig);camera.add(prompt);camera.add(msg);lines.forEach(function(l){l.visible=true});if(maze){
   inMaze=true;solved=false;ask=null;
   if(!mazeScene)mazeScene=GioEstate.maze();
   api.scene=mazeScene;mazeScene.add(rig);resetMaze(headTurn);
   toast('Find the golden gate');
 }else if(house){
   me.x=0;me.z=-19.84;me.yaw=-(headTurn||0);toast('Welcome to Gio’s house');
 }else toast('Welcome to the cul-de-sac')},
 leave:function(){loungeEpoch++;loungeBusy=false;closeLounge();motion.reset();armedGreeting='';api.on=false;inMaze=false;api.scene=out;ask=null;prompt.visible=false;msg.visible=false;leaveRoom();closeRead();[0,1].forEach(function(i){home.release(R3.xr.getController(i),false);bankRelease(R3.xr.getController(i));});reset();camera.remove(prompt);camera.remove(msg);lines.forEach(function(l){l.visible=false;if(l.userData.cursor)l.userData.cursor.visible=false})},
 jump:function(){jump()},act:act,inLounge:()=>!!lounge,exitLounge:()=>exitLounge('exit'),visitLounge:()=>visitClub(false),
 look:function(dx,dy){if(lounge&&(lounge.modal()||loungeBusy||readBox))return;me.yaw+=dx*.005;me.pitch=Math.max(-.6,Math.min(.6,me.pitch+dy*.003))},
 tap:function(x,y){if(lounge?.modal())return;ray.setFromCamera({x:x/innerWidth*2-1,y:1-y/innerHeight*2},camera);hitObject(null)},
 label:function(){return ask?ask.label:''},
 riding:function(){return mode?mode.type:null},
 update:function(dt,time,inp){
  clockNow=time;if(lounge){loungeFrame(dt,time,inp);return;}if(loungeBusy)return;if(emote&&time>=emoteEnd){emote='';nextSend=0;}var f=inp.f,s=inp.s,turn=inp.turn,up=inp.up,vr=R3.xr.isPresenting,head=me.yaw,vrSpeed=0,vrSide=0;
  var p=!vr&&navigator.getGamepads&&navigator.getGamepads()[0];if(p){var A=p.buttons[0]&&p.buttons[0].pressed;if(A&&!gpA)act();gpA=A;var J=p.buttons[2]&&p.buttons[2].pressed;if(J&&!gpJ)jump();gpJ=J}
  if(vr){var ses=R3.xr.getSession(),loc=GioVR.movement(ses,controls,dt,1);f=loc.speed/2.6;s=0;turn=0;up=0;vrSpeed=loc.speed;vrSide=loc.side;me.yaw+=loc.snap;
   q.setFromRotationMatrix(R3.xr.getCamera(camera).matrixWorld);head=eu.setFromQuaternion(q).y+loc.snap;
   if(atmOpen||readBox){me.yaw-=loc.snap;vrSpeed=vrSide=0;f=0;controls.speed=controls.side=0;}}
  if(vr){if(armedGreeting&&time>greetingUntil){armedGreeting='';motion.reset();toast('Greeting cancelled')}var gesture=motion.update(time,!motionOn||inMaze||!!mode||!!h||atmOpen||!!readBox||home.holding()||!!bankHand||Math.hypot(vrSpeed,vrSide)>.12,armedGreeting);if(gesture){armedGreeting='';doEmote(gesture)}}else{motion.reset();armedGreeting='';}
  if(readBox){turn=up=0;}
  me.yaw-=turn*2*dt;if(!vr)head=me.yaw;if(mode&&mode.type==='top')mode.side=s;me.pitch=Math.max(-.6,Math.min(.6,me.pitch+up*1.2*dt));
  if(readBox){f=s=0;}
  if(!mode){if(vy||h){h+=vy*dt;vy-=11*dt;if(h<=0){h=0;vy=0}}
   var len=Math.max(1,Math.hypot(f,s)),sp=6*dt/len,sx=Math.sin(head),cz=Math.cos(head),dx=vr?(-sx*vrSpeed+cz*vrSide)*dt:(-sx*f+cz*s)*sp,dz=vr?(-cz*vrSpeed-sx*vrSide)*dt:(-cz*f-sx*s)*sp;
   [[me.x+dx,me.z],[null,me.z+dz]].forEach(function(w){var x=w[0]===null?me.x:w[0],z=w[1];
    if(inMaze?!GioEstate.blocked(x,z):(Math.hypot(x,z)<36||(Math.abs(x)<6.5&&z>-39&&z<-21))&&!home.blocked(x,z)&&!bankBlocked(x,z)&&!clubBlocked(x,z)&&!solid.some(function(c){return Math.hypot(x-c[0],z-c[1])<c[2]+.4})){me.x=x;me.z=z}})}
  if(!inMaze)tick.forEach(function(fn){fn(time,dt)});
  var eye=ride(Math.max(-1,Math.min(1,f)),dt);
  if(!inMaze)placeGuide(dt);
  const closeGuide=currentGuide===og&&Math.hypot(me.x-guidePos.x,me.z-guidePos.z)<5;if(closeGuide&&!guideNear)guideWaveUntil=time+3;guideNear=closeGuide;og.userData.arm.rotation.z=closeGuide&&time<guideWaveUntil?-2.4+Math.sin(time*5)*.3:0;
  var kind=mode?mode.type:'';goal.copy(eye||goal.set(me.x,1.65+h+(!inMaze&&onTramp()?.55:0),me.z));if(kind!==lastKind){from.copy(seen);blend=0;lastKind=kind}blend=Math.min(1,blend+dt/.4);seen.copy(from).lerp(goal,blend*blend*(3-2*blend));if(blend===1)seen.copy(goal);
  if(!vr&&atmOpen){atmOpen=false;atmPanel.hide();}if(vr){rig.position.set(seen.x,seen.y-1.65,seen.z);rig.rotation.y=me.yaw}
  else{rig.position.set(0,0,0);rig.rotation.y=0;camera.position.copy(seen);camera.rotation.set(me.pitch,me.yaw,0,'YXZ')}
  if(inMaze){
    ask=vr?{label:'Return to library',quiet:true,yes:ctx.onLibrary}:null;
    prompt.visible=vr;prompt.set('Trigger: Return to library');
    if(clockNow>msgUntil)msg.visible=false;
    if(!solved&&Math.hypot(me.x-GioEstate.goal[0],me.z-GioEstate.goal[1])<1){
      solved=true;toast('Golden gate found!');
      setTimeout(()=>{if(inMaze&&solved)ctx.onLibrary()},1150);
    }
    return;
  }
  bankUpdate();var practiceFeedback=home.update(dt,time);if(practiceFeedback)toast(practiceFeedback);
  freeThings();
  if(where===out&&me.x>4.25&&me.x<11.8&&me.z>-28.05&&me.z<-22.35){if(room)leaveRoom();}else{joinRoom();friends(time,dt);}
  if(vr){var src=R3.xr.getSession().inputSources,bNow=false;for(var si=0;si<src.length;si++){var gp=src[si].gamepad;if(gp&&gp.buttons[5]&&gp.buttons[5].pressed)bNow=true}if(bNow&&!bWas&&!atmOpen&&!readBox&&!mode&&!home.holding())doEmote('wave');bWas=bNow}
  ask=atmOpen||readBox?null:asking();
  if(vr)lines.forEach(line=>{
    const c=line.parent;
    if(!c.visible)return;
    c.updateWorldMatrix(true,false);
    ray.ray.origin.setFromMatrixPosition(c.matrixWorld);
    ray.ray.direction.set(0,0,-1).transformDirection(c.matrixWorld);
    const target=atmOpen?[atmPanel.mesh]:[am,practiceCard,currentGuide.userData.target].concat(practiceCash.visible?[practiceCash]:[],doors,home.targets,tiles);
    const hit=ray.intersectObjects(target,false)[0];
    const active=hit&&hit.distance<=(hit.object.userData.station?3:8);
    line.scale.z=active?hit.distance/3:1;
    GioVR.mark(line,active?hit:null);
    line.material.color.setHex(active?0x54ffdc:0xffd978);
  });
  prompt.visible=vr&&!!(ask||mode);if(ask)prompt.set('Trigger: '+ask.label);else if(mode)prompt.set('A: jump off');
  if(clockNow>msgUntil)msg.visible=false;
  var near=-1;soon.forEach(function(d,i){if(!mode&&Math.hypot(me.x-d[0],me.z-d[1])<1.6)near=i});if(near>=0&&near!==lastSoon)toast(soon[near][2]);lastSoon=near;
  if(!mode&&!atmOpen&&!readBox){if(me.z<19.5||Math.abs(me.x)>2)loungePortalArmed=true;else if(loungePortalArmed&&me.z>20.75&&Math.abs(me.x)<1.15){loungePortalArmed=false;visitClub(false);return;}}
  var dd=Math.hypot(me.x-door[0],me.z-door[1]);if(dd>2)armed=true;else if(armed&&dd<1.4&&!mode){armed=false;ctx.onLibrary()}
 }
};
return api;
};
})();

