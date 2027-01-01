const assert=require('node:assert/strict');
global.window=global;
global.THREE=require('../realms/fireside/vendor/three.min.js');
require('../estate.js');
require('../gio-vr.js');
const {step,blocked,spawn,goal,cells}=GioEstate;
const queue=[spawn.map(v=>Math.round(v/step))],seen=new Set();
for(const [x,z] of queue){
  if(seen.has(x+','+z))continue;
  seen.add(x+','+z);
  assert(!blocked(x*step,z*step));
  for(const [a,b] of [[1,0],[-1,0],[0,1],[0,-1]]){
    const wall=cells[z+b][x+a];
    assert.equal(blocked((x+a*.49)*step,(z+b*.49)*step),!!wall);
    if(wall)continue;
    for(let i=0;i<=20;i++)assert(!blocked((x+a*i/20)*step,(z+b*i/20)*step));
    queue.push([x+a,z+b]);
  }
}
assert.equal(seen.size,cells.flat().filter(x=>!x).length);
assert(seen.has(goal.map(v=>Math.round(v/step)).join(',')));
console.log('Connected path cells:',seen.size);
for(const hand of ['left','right']){
 const state={},axes=[0,0,0,-1],session={inputSources:[{handedness:hand,gamepad:{axes}}]};
 const move=()=>GioVR.movement(session,state,1/72,1);
 const initial=move().speed;
 for(let i=0;i<144;i++)move();
 assert(initial>0&&initial<state.speed);
 assert(Math.abs(state.speed-(hand==='left'?2.6:1.35))<.01);
 axes[3]=0;for(let i=0;i<72;i++)move();
 assert.equal(state.speed,0);
 axes[2]=1;
 for(let i=0;i<144;i++)assert.equal(move().snap,0);
 assert(Math.abs(state.side-(hand==='left'?2.6:1.35))<.01);
 axes[2]=-1;for(let i=0;i<144;i++)move();assert(state.side<0);
 axes[3]=-1;for(let i=0;i<144;i++)move();
 assert(Math.hypot(state.speed,state.side)<=(hand==='left'?2.601:1.351));
 session.inputSources[0].gamepad.buttons=[{},{},{},{pressed:true}];
 assert.equal(move().snap,hand==='right'?-Math.PI/6:Math.PI/6);assert.equal(move().snap,0);
}
const slot={root:new THREE.Group()},model=new THREE.Group();
assert.throws(()=>attachGioRig(slot,{scene:model,animations:[]}));
const skin=new THREE.SkinnedMesh();skin.bind(new THREE.Skeleton([]));model.add(skin);
for(const role of ['storyteller','banker']){
 const outfit=new THREE.Group();outfit.name='outfit_'+role;model.add(outfit);
}
const rig=attachGioRig(slot,{scene:model,animations:['idle','wave'].map(name=>new THREE.AnimationClip(name,1,[]))});
assert(rig.dress('banker'));assert(!model.getObjectByName('outfit_storyteller').visible);
rig.play('wave');rig.update(1.1);
console.log('Controller movement and synthetic rig passed');
assert.equal(GioVR.pace(.45),.45);
const slow={};
for(let i=0;i<150;i++)GioVR.movement({inputSources:[{handedness:'right',gamepad:{axes:[0,-1]}}]},slow,1/72,1);
assert(Math.abs(slow.speed-.45*1.35)<.01);
assert.equal(GioVR.pace(-1),.45);
