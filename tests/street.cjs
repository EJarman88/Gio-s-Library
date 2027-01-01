// Exercise the real controller event listeners and Three ray intersections without a headset.
const assert=require('node:assert/strict');
global.window=global;
global.THREE=require('../realms/fireside/vendor/three.min.js');
const pen=new Proxy({},{get:(obj,k)=>obj[k]||(()=>pen)});
global.document={createElement:()=>({getContext:()=>pen})};
global.location={search:''};
let saved;
global.localStorage={getItem:()=>null,setItem:(k,v)=>saved=JSON.parse(v)};
require('../gio-vr.js');require('../gio-house.js');require('../culdesac.js');
const rig=new THREE.Group(),camera=new THREE.PerspectiveCamera(),hands=[new THREE.Group(),new THREE.Group()];
rig.add(camera);
const renderer={xr:{getCamera:()=>camera,getController:i=>hands[i],isPresenting:true}};
const street=initGioStreet({rig,camera,renderer});
street.enter(0);
const panel=rig.children.find(o=>o.renderOrder===1000);
let atm,ball;
street.scene.traverse(o=>{
 if(o.material?.map?.image?.height===192&&o.geometry.parameters.width===.8)atm=o;
 if(o.userData.pickup)ball=o;
});
function point(hand,item,y=0,event='selectstart'){
 street.scene.updateMatrixWorld(true);
 hand.position.copy(item.localToWorld(new THREE.Vector3(0,y,1)));
 hand.quaternion.copy(item.getWorldQuaternion(new THREE.Quaternion()));
 hand.updateMatrixWorld();
 hand.dispatchEvent({type:event});
}
for(const h of hands){
 point(h,atm);
 assert(panel.visible);
 const choose=i=>point(h,panel,(.5-(165+85*i)/780)*1.2);
 choose(0);assert.deepEqual(saved,{balance:90,wallet:10});
 choose(1);assert.deepEqual(saved,{balance:100,wallet:0});
 choose(1);assert.equal(saved.wallet,0);
 choose(3);assert(!panel.visible);
 const home=ball.parent;
 point(h,ball,0,'squeezestart');assert.equal(ball.parent===h,true);
 h.dispatchEvent({type:'squeezeend'});assert.equal(ball.parent===home,true);
}
street.leave();
console.log('Both simulated hands passed ATM selection, transfer and ball grip/release');
renderer.xr.isPresenting=false;
if(!global.navigator)global.navigator={};
street.enter(0);
const gate=new THREE.Vector3(0,0,-7.4).applyAxisAngle(new THREE.Vector3(0,1,0),Math.atan2(21.6,-10.8));
street.me.x=gate.x-21.6;street.me.z=gate.z+10.8;
street.update(.016,1,{f:0,s:0,turn:0,up:0});
assert.equal(street.label(),'Enter hedge maze');
street.leave();
require('../estate.js');
street.enter(0,true);
const start=street.me.x;
for(let i=0;i<90;i++)street.update(1/60,i/60,{f:1,s:0,turn:0,up:0});
assert(street.me.x>start+4&&!GioEstate.blocked(street.me.x,street.me.z));
street.leave();
console.log('Rear gate proximity and maze spawn movement passed');
