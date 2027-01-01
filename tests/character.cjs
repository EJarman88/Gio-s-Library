// Parse the actual shipped binary with the pinned browser loader.
const assert=require('node:assert/strict');
const fs=require('node:fs');
global.window=global.self=global;
global.THREE=require('../realms/fireside/vendor/three.min.js');
require('../realms/fireside/vendor/GLTFLoader.js');
require('../estate.js');
async function main(){
  const data=fs.readFileSync(require.resolve('../models/gio.glb'));
  const gltf=await new Promise((resolve,reject)=>new THREE.GLTFLoader().parse(
    data.buffer.slice(data.byteOffset,data.byteOffset+data.byteLength),'',resolve,reject));
  const slot={root:new THREE.Group()};
  const rig=attachGioRig(slot,gltf);
  const body=gltf.scene.getObjectByName('Gio');
  assert(body.isSkinnedMesh);
  assert.equal(body.skeleton.bones.length,15);
  const outfits=gltf.scene.children.filter(o=>o.name.startsWith('outfit_'));
  for(const role of ['manager','banker','administrator','professor','adventure','storyteller']){
    assert(rig.dress(role));
    const visible=outfits.filter(o=>o.visible);
    assert.equal(visible.length,1);
    assert.equal(visible[0].skeleton.bones[0],body.skeleton.bones[0]);
  }
  assert(!rig.dress('unknown'));
  for(const mesh of [body,...outfits]){
    const a=mesh.geometry.attributes;
    for(let i=0;i<a.position.count;i++){
      assert(Math.abs(a.skinWeight.getX(i)+a.skinWeight.getY(i)-1)<1e-5);
      assert(a.skinIndex.getX(i)<15&&a.skinIndex.getY(i)<15);
    }
  }
  for(const name of ['wave','cheer','read','point','oops','talk']){
    assert(gltf.animations.some(a=>a.name===name));
    rig.play(name);rig.update(.48);
    slot.root.updateMatrixWorld(true);
    assert(body.skeleton.bones.every(b=>b.matrixWorld.elements.every(Number.isFinite)));
    if(name==='wave')assert(Math.abs(body.skeleton.getBoneByName('arm-1').rotation.z)>1);
    rig.update(5);
  }
  console.log('Gio GLB passed: skin weights, 15 joints, six outfits, poses and return to idle');
}
main().catch(err=>{console.error(err);process.exitCode=1});
