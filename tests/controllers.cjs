// Regression coverage for Quest sessions where Three missed inputsourceschange.
global.window=global;
global.THREE=require('../realms/fireside/vendor/three.min.js');
const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
require('../gio-vr.js');
const hands=[new THREE.Group(),new THREE.Group()];
const inputSources=['right','left'].map(handedness=>({handedness,gamepad:{buttons:[{pressed:false},{pressed:false}]}}));
const renderer={xr:{getController:i=>hands[i],getSession:()=>({inputSources})}};
const poll=GioVR.controllers(renderer);
poll();
hands.forEach((hand,i)=>{
 const src=inputSources[i];
 assert(hand.children[0].visible);
 assert.equal(hand.children[0].scale.x,i===0?-1:1);
 ['select','squeeze'].forEach((action,j)=>{
   let count=0;
   GioVR.listen(hand,action+'start',()=>count++);
   const button=src.gamepad.buttons[j];
   button.pressed=true;poll();poll();assert.equal(count,1);
   hand.dispatchEvent({type:action+'start',data:src});assert.equal(count,1);
   button.pressed=false;poll();
   hand.dispatchEvent({type:action+'start',data:src});button.pressed=true;
   poll();assert.equal(count,2);button.pressed=false;poll();
 });
});
inputSources.reverse();poll();assert.equal(hands[0].children[0].scale.x,1);
inputSources.pop();poll();assert(!hands[1].children[0].visible);
const env={window:{}};
for(const file of ['books','voices'])vm.runInNewContext(fs.readFileSync(require.resolve('../'+file+'.js'),'utf8'),env);
assert.equal(env.window.VOICES.length,8);
for(const b of env.window.VOICES){
 const book=env.BOOKS[b.t],pages=GioVR.pages(book);
 assert(pages.length>=2&&pages.every(p=>p.length<=10));
 for(const q of book.quiz)assert(q.o[q.a]&&book.ch[q.c[0]].p[q.c[1]]);
}
console.log('Gloves, native/polled input, source reordering and eight VR readings passed');
