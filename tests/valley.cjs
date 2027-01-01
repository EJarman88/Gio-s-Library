const assert=require('node:assert/strict');
global.window=global;
global.THREE=require('../realms/fireside/vendor/three.min.js');
const pen=new Proxy({},{get:()=>()=>{}});
global.document={createElement:()=>({getContext:()=>pen})};
THREE.TextureLoader.prototype.load=function(url,done){
  assert(require('node:fs').existsSync(require('node:path').resolve(__dirname,'..',url)));
  const texture=new THREE.Texture();done(texture);return texture;
};
require('../estate.js');
require('../valley.js');
const scene=new THREE.Scene(),view=buildValley(scene);
const {train,ships,world}=view;
assert.equal(train.length,6);assert.equal(ships.length,3);
let tris=0,calls=0;
world.traverse(m=>{
 if(!m.isMesh)return;
 calls++;
 const g=m.geometry;
 g.computeBoundingSphere();assert(Number.isFinite(g.boundingSphere.radius));
 tris+=(g.index?g.index.count:g.attributes.position.count)/3*(m.isInstancedMesh?m.count:1);
});
const initial=[...train,...ships].map(m=>m.position.clone());
view.animate(0);
assert(initial.every((p,i)=>p.equals([...train,...ships][i].position)));
for(let frame=0;frame<3600;frame++){
 view.animate(1/60);
 for(const car of train){
   const {x,z}=car.position;
   assert(Math.abs(z+6-1.36*Math.sin(x*.197))<.00001);
 }
 for(const ship of ships)assert(ship.position.z< -6&&ship.position.y>1.9);
 if(frame===120)assert(initial.every((p,i)=>p.distanceTo([...train,...ships][i].position)>1));
}
console.log('Valley passed 60 simulated seconds:',calls,'meshes,',tris,'triangles');
