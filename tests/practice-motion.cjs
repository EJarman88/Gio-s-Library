const assert=require('node:assert/strict');
global.window=global;global.THREE=require('../realms/fireside/vendor/three.min.js');
require('../gio-house.js');
const H=new THREE.Group(),out=new THREE.Scene();out.add(H);
const M=c=>new THREE.MeshStandardMaterial({color:c});
const add=(p,g,c,x=0,y=0,z=0)=>{const o=new THREE.Mesh(g,typeof c==='number'?M(c):c);o.position.set(x,y,z);p.add(o);return o;};
const grp=(p,x=0,y=0,z=0)=>{const o=new THREE.Group();o.position.set(x,y,z);p.add(o);return o;};
const box=(...a)=>new THREE.BoxGeometry(...a),cyl=(...a)=>new THREE.CylinderGeometry(...a),ball=r=>new THREE.SphereGeometry(r,8,8);
const h=buildGioHouse(H,out,add,grp,box,cyl,ball,M,()=>{},[]);
const ctrl=new THREE.Group();out.add(ctrl);
let now=0;
function step(){out.updateMatrixWorld(true);return h.update(.1,now+=.1)}
function aimTool(t,s,dx=0,y=0){
 out.updateMatrixWorld(true);const p=t.root.localToWorld(t.tip.clone());
 const dest=s.home.clone().add(new THREE.Vector3(dx,y,0));
 ctrl.position.add(dest.sub(p));out.updateMatrixWorld(true);
}
for(const id of ['water','sweep','mop','rake','plant','fold','wash']){
 const item=h.targets.find(o=>o.userData.practiceTool?.id===id),target=h.targets.find(o=>o.userData.practiceStation?.id===id);
 assert(item&&target,id);
 const t=item.userData.practiceTool,s=target.userData.practiceStation;
 ctrl.position.set(0,1,0);ctrl.rotation.set(0,0,id==='water'||id==='fold'?1.2:0);
 assert(h.pick(item,ctrl));assert(h.holding());
 for(let n=0;n<100&&s.progress<1;n++){aimTool(t,s,n%2?.12:-.12,id==='water'?.36:.02);step()}
 assert.equal(s.progress,1,id+' should complete from physical movement');
 h.release(ctrl,false);assert.equal(t.root.parent,H);assert(!h.holding());
}
const o=h.targets.find(o=>o.userData.practiceDrawer);const z=o.position.z;h.pick(o,null);assert.notEqual(z,o.position.z);
const b=h.targets.find(o=>o.userData.pickup);ctrl.rotation.set(0,0,0);ctrl.position.set(0,1,-9);
h.pick(b,ctrl);step();ctrl.position.x+=.2;step();ctrl.position.x+=.2;step();h.release(ctrl);
const x=b.position.x;step();assert(b.position.x>x,'ball moves after controller throw');
console.log('Physical chores, drawer and throw simulations passed');
