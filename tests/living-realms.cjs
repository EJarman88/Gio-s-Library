// Uses bundled Three.js and a minimal canvas shim, no network or browser.
const assert=require('node:assert/strict'),T=require('../realms/fireside/vendor/three.min.js');
global.window=global;
const gradient={addColorStop(){}},ctx={fillRect(){},beginPath(){},moveTo(){},bezierCurveTo(){},closePath(){},fill(){},createRadialGradient(){return gradient}};
global.document={createElement:()=>({width:0,height:0,getContext:()=>ctx})};
require('../realms/fireside/living.js');
const world=new T.Group(),room=GioLivingRealm.create(T,world,new T.Texture());
assert.equal(Object.keys(GioLivingRealm.themes).length,9);
for(const id of Object.keys(GioLivingRealm.themes)){
 room.select(id);room.update(1,.016,true);room.update(1.1,.016,false);
 assert.equal(room.seats.length,3,id);assert(room.seats.every(s=>s.name&&room.blocked(s.x,s.z)),id);
 assert(room.seats.every(s=>!room.blocked(s.x,s.z-.95)),id+' clear step-out');
 assert(room.blocked(5,0)&&room.blocked(0,-5),id+' boundary');
 assert(!room.blocked(0,-1.5),id+' aisle');
 let count=0;room.group.traverse(o=>{if(o.isMesh||o.isPoints||o.isLineSegments)count++;});
 assert(count>15&&count<450,id+' draw budget: '+count);
 if(id==='rain'){
   const lines=room.group.children.find(o=>o.isLineSegments);assert(lines,'rain geometry');
   room.update(2,.02,true);let y=lines.geometry.attributes.position.getY(0);
   room.update(3,.02,true);assert.notEqual(lines.geometry.attributes.position.getY(0),y);
   room.update(3,.02,false);assert.equal(lines.visible,false);
 }
 if(id==='fire'){
   const embers=room.group.children.find(o=>o.isPoints);assert(embers);let y=embers.geometry.attributes.position.getY(0);room.update(2,.05,true);assert.notEqual(embers.geometry.attributes.position.getY(0),y);
 }
 console.log(id,'seats, bounds, geometry and animation passed',count);
}
room.clear();assert.equal(room.group.children.length,0);console.log('All nine living realms passed');
