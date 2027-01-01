/* Dependency-free functional harness and 3D projection check. Does not render WebGL. */
const vm=require('node:vm'),fs=require('node:fs'),assert=require('node:assert/strict'),path=require('node:path');
const root=path.join(__dirname,'..'),Three=require(path.join(root,'vendor/three.min.js'));
class Element{constructor(){this.style={setProperty:(k,v)=>this.style[k]=v};this.attrs={};this.hidden=false;this.textContent='';this.children=[];this.dataset={};this.classList={toggle(){}};}
 setAttribute(k,v){this.attrs[k]=v} getAttribute(k){return this.attrs[k]} replaceChildren(...a){this.children=a} addEventListener(){} cloneNode(){return new Element()} removeAttribute(){} querySelectorAll(){return []} }
const ids='viewStyle atmosphere closeScenes sceneDrawer sceneName chapter chapterTitle passage passageRight page leftNum rightNum prev next bookmark ribbon spread flipSheet flipFront flipBack leftLeaf rightLeaf mood ambience illumination font motion pageSound vout lout fout reader sound settings drawer closeSettings minimize resume reset viewport vr status spatial'.split(' ');
const els=Object.fromEntries(ids.map(k=>[k,new Element()]));els.drawer.hidden=true;els.resume.hidden=true;
const moods=['gold','soft','night'].map(m=>{const e=new Element();e.dataset.mood=m;return e});
let storage={};let ctx={location:{search:''},URLSearchParams,window:{},document:{getElementById:x=>els[x],createElement:()=>new Element(),querySelectorAll:()=>moods,querySelector:()=>new Element()},localStorage:{getItem:k=>storage[k],setItem:(k,v)=>{storage[k]=v}},addEventListener(){},setTimeout(fn){fn();return 0},clearTimeout(){},console};
vm.runInNewContext(fs.readFileSync(path.join(root,'realm.js'),'utf8'),ctx);
assert.equal(els.page.textContent,'1–2 / 8');assert.equal(els.passage.children.length,1);
els.next.onclick();assert.equal(els.page.textContent,'3–4 / 8');
els.prev.onclick();assert.equal(els.page.textContent,'1–2 / 8');assert.equal(els.prev.disabled,true);
for(let i=0;i<6;i++)els.next.onclick();assert.equal(els.page.textContent,'7–8 / 8');assert.equal(els.next.disabled,true);
els.settings.onclick();assert.equal(els.drawer.hidden,false);els.closeSettings.onclick();assert.equal(els.drawer.hidden,true);
els.illumination.oninput({target:{value:'65'}});assert.equal(els.lout.textContent,'65%');
els.ambience.oninput({target:{value:'42'}});assert.equal(els.vout.textContent,'42%');
els.font.oninput({target:{value:'25'}});assert.equal(els.reader.style['--book-font'],'25px');
moods[2].onclick();assert.equal(els.mood.textContent,'Quiet night');
els.motion.onchange({target:{checked:false}});const settings=JSON.parse(storage.gio_fireside_demo_v1);assert.equal(settings.motion,false);assert.equal(settings.page,3);
els.bookmark.onclick();assert.equal(els.bookmark.getAttribute('aria-pressed'),'true');assert.equal(JSON.parse(storage.gio_fireside_demo_v1).bookmark,3);els.bookmark.onclick();assert.equal(els.bookmark.getAttribute('aria-pressed'),'false');els.minimize.onclick();assert.equal(els.reader.hidden,true);els.resume.onclick();assert.equal(els.reader.hidden,false);
const sphere=new Three.Mesh(new Three.SphereGeometry(35,96,64).scale(-1,1,1),new Three.MeshBasicMaterial());sphere.rotation.y=-Math.PI/2;sphere.position.y=1.25;sphere.updateMatrixWorld();
const hit=new Three.Raycaster(new Three.Vector3(0,1.25,0),new Three.Vector3(0,0,-1)).intersectObject(sphere)[0];assert.ok(Math.abs(hit.uv.x-.5)<1e-5);assert.ok(Math.abs(hit.uv.y-.5)<1e-5);
console.log('PASS: reading navigation, page boundaries, settings, lighting, sound-volume setting, font, motion, hide/resume, saved preferences, forward 360 texture orientation.');
