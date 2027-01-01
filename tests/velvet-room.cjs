// Run from repo root: node tests/velvet-room.cjs. Tests actual room geometry,
// collision routes, drink states, and comfort controls with a mocked renderer.
const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const context={console};vm.createContext(context);
vm.runInContext(fs.readFileSync('realms/fireside/vendor/three.min.js','utf8'),context);
const T=context.THREE;
class Element{
  constructor(){this.children=[];this.style={};this.dataset={};this.hidden=false;this.disabled=false;this.checked=false;this.clientWidth=900;this.textContent='';this.listeners={}}
  append(x){this.children.push(x)}
  querySelector(){return this.input||(this.input=new Element())}
  addEventListener(n,f){this.listeners[n]=f}
  setAttribute(){}
  click(){if(!this.disabled)this.onclick?.()}
  getContext(){return {fillRect(){},strokeRect(){},fillText(){}}}
}
const elements={};const $=id=>elements[id]||(elements[id]=new Element());
const reduced={matches:false,addEventListener(n,cb){this.change=cb}};
const win={THREE:T};let loop;
const mock={console,window:win,document:{getElementById:$,createElement:()=>new Element(),querySelectorAll:()=>[],querySelector:()=>null,activeElement:{tagName:'BODY'}},navigator:{},matchMedia:()=>reduced,localStorage:{getItem:()=>null,setItem(){}},addEventListener(){},performance:{now:()=>1}};
T.WebGLRenderer=class {constructor(){this.domElement=new Element();this.xr={isPresenting:false}}setSize(){}setAnimationLoop(f){loop=f}render(){}};
T.GLTFLoader=class{load(){}};
T.Clock=class{getDelta(){return .1}};
const s=fs.readFileSync('lounge/room.js','utf8').replace('export function','function')+'\nthis.furnish=furnish;';
vm.createContext(mock);vm.runInContext(s,mock);
const layout=mock.furnish(T,new T.Scene());
assert(!layout.blocked(-2.8,9.5),'foyer is clear');
assert(!layout.blocked(0,0),'central aisle clear');
assert(!layout.blocked(0,-14),'terrace open');
assert(layout.blocked(-6.8,.2),'pool table collision');
assert(layout.blocked(5.5,5.63),'bar collision');
assert(layout.blocked(0,-18),'terrace railing/boundary');
assert(layout.hotspots.length>=9);assert(layout.hotspots.some(o=>o.userData.action==='cups'));assert(layout.height(5.5,-8.5)>.35);
// Verify reachable floor routes using the same collision predicate.
const seen=new Set(),q=[[-3,9.5]];
for(let i=0;i<q.length;i++){const [x,z]=q[i];for(const [a,b] of [[.5,0],[-.5,0],[0,.5],[0,-.5]]){const nx=x+a,nz=z+b,k=nx+','+nz;if(!seen.has(k)&&!layout.blocked(nx,nz)){seen.add(k);q.push([nx,nz])}}}
for(const p of [[0,-14],[-6,8],[-4,0],[5,7.5],[0,-8],[7,2]])assert(seen.has(p.join(',')),'reachable '+p);
vm.runInContext(fs.readFileSync('lounge/walk.js','utf8').replace('export function','function')+'\nthis.walk=walk;',mock);
vm.runInContext(fs.readFileSync('lounge/saloon-games.js','utf8').replace('export function','function')+'\nthis.saloonGames=saloonGames;',mock);
vm.runInContext(fs.readFileSync('lounge/counter.js','utf8').replace('export function','function')+'\nthis.buildCounter=buildCounter;',mock);
vm.runInContext(fs.readFileSync('lounge/bar.js','utf8').replace(/^import.*$/gm,'').replace('export function','function')+'\nthis.bar=bar;',mock);
$('motion').querySelector().checked=true;
mock.bar(true);
const frames=n=>{for(let i=0;i<n;i++)loop()};
function order(on){$('orders').children[5].click();frames(12);$('motion').querySelector().checked=on;$('motion').querySelector().onchange();$('lift').click();for(let j=0;j<3;j++){$('sip').click();frames(10);assert($('motion').querySelector().disabled)}}
order(true);assert.match($('effect-status').textContent,/active/);
$('effect-reset').click();assert.match($('effect-status').textContent,/stopped/);
$('sink').click();frames(10);order(false);assert.doesNotMatch($('effect-status').textContent,/active/);
$('sink').click();frames(10);
$('comfort').querySelector().checked=true;$('comfort').querySelector().onchange();assert($('motion').querySelector().disabled);
$('comfort').querySelector().checked=false;$('comfort').querySelector().onchange();
reduced.matches=true;reduced.change();assert($('motion').querySelector().disabled);
console.log('PASS room collision, foyer-to-terrace routes, enabled effect, opt-out, emergency reset, comfort override and reduced motion');
// Exercise the real Three object grips and practice scoring, without XR hardware.
const gameScene=new T.Scene(),game=mock.saloonGames(T,gameScene,layout,()=>{});
const hand=new T.Group();gameScene.add(hand);
function grab(id,yaw=0,pitch=0,dy=0){const t=game.tools.find(t=>t.id===id);hand.position.copy(t.home);hand.position.y+=dy;hand.rotation.set(pitch,yaw,0,'YXZ');gameScene.updateMatrixWorld(true);assert(game.grab(hand),id+' grip')}
function tick(n){for(let j=0;j<n;j++){gameScene.updateMatrixWorld(true);game.tick(1/60)}}
grab('pool',Math.PI/2);const start=game.balls()[0].mesh.position.x;assert(game.trigger(hand));tick(20);assert(game.balls()[0].mesh.position.x<start);game.release(hand,false);
grab('pong',Math.PI/2);assert(game.trigger(hand));tick(20);game.release(hand,false);
grab('darts',0,.18,.08);assert(game.trigger(hand));tick(40);assert(game.scores.darts>0,'darts score');game.release(hand,false);
grab('cups',Math.PI/2);assert(game.trigger(hand));tick(45);assert.equal(game.scores.cups,1,'cup target scores');game.release(hand,false);
grab('mic');assert(game.holding());assert(game.trigger(hand));game.release(hand,false);assert(!game.holding());
console.log('PASS physical practice: cue, paddle, dart, cup toss and microphone props');
// Verify targeted skin recoloring doesn't touch other vertex colors.
const e=fs.readFileSync('estate.js','utf8');mock.THREE=T;mock.window=win;vm.runInContext(e,mock);
const geom=new T.BufferGeometry();geom.setAttribute('color',new T.Float32BufferAttribute([120/255,61/255,38/255,32/255,23/255,24/255],3));
const m=new T.Mesh(geom);m.name='Gio';const model=new T.Group();model.add(m);
win.GioWarmComplexion(model);assert(Math.abs(geom.attributes.color.getX(0)-152/255)<.0001);assert(Math.abs(geom.attributes.color.getX(1)-32/255)<.0001);
console.log('PASS complexion change targets skin only');
const tabs=Array.from({length:8},()=>new Element()),canvas=new Element();
const noop=()=>{},ctx=new Proxy({},{get:(o,k)=>o[k]||noop});
canvas.getContext=()=>ctx;canvas.getBoundingClientRect=()=>({left:0,top:0,width:840,height:460});
canvas.setPointerCapture=noop;
mock.document.querySelector=s=>s==='#table canvas'?canvas:s.startsWith('#')?$(s.slice(1)):null;
mock.document.querySelectorAll=s=>s==='nav button'?tabs:[];
mock.requestAnimationFrame=()=>1;mock.cancelAnimationFrame=noop;
vm.runInContext(fs.readFileSync('lounge/games.js','utf8').replace('export function','function')+'\nthis.games=games;',mock);
mock.games();
for(let i of [1,2,3,5,6,7]){tabs[i].click();assert(!$('table').hidden);assert($('score').textContent.length);canvas.onpointerdown({clientX:400,clientY:200,pointerId:1});canvas.onpointerup({clientX:400,clientY:200,pointerId:1})}
tabs[4].click();assert(!$('stage').hidden);
console.log('PASS six desktop games initialize and accept pointer input');

// The shared scene uses an existing renderer and neither entry nor exit ends XR.
const estateLayout=mock.furnish(T,new T.Scene(),false,true);
const reachable=new Set(['-3,9.5']),queue=[[-3,9.5]];
for(let i=0;i<queue.length;i++){const [x,z]=queue[i];for(const [dx,dz] of [[.5,0],[-.5,0],[0,.5],[0,-.5]]){const a=x+dx,b=z+dz,k=a+','+b;if(!reachable.has(k)&&!estateLayout.blocked(a,b)){reachable.add(k);queue.push([a,b])}}}
assert(reachable.has('-3,11'),'street exit reachable');assert(reachable.has('8,11'),'house portal reachable');
const estateSource=fs.readFileSync('lounge/estate-room.js','utf8');
vm.runInContext(estateSource.replace(/^import.*$/gm,'').replace(/export /g,'')+'\nthis.portalAt=portalAt;this.authorizeLounge=authorizeLounge;this.createEstateLounge=createEstateLounge;',mock);
assert.equal(mock.portalAt(-3,11),'exit');assert.equal(mock.portalAt(7.8,11),'house');assert.equal(mock.portalAt(0,11),null);
const renderer={xr:{isPresenting:false,getController:()=>new T.Group()}};
const cam=new T.PerspectiveCamera(),room=mock.createEstateLounge(T,{renderer,camera:cam,adult:false,permission:{canSwitch:false},api:'https://example.test',token:'token',show(){},hide(){},announce(){},exit(){},switchMode(){},active:()=>true});
room.tick(.1);room.dispose();assert(!estateSource.includes('new T.WebGLRenderer'));
(async()=>{await assert.rejects(mock.authorizeLounge('',null));mock.fetch=async()=>({ok:false});await assert.rejects(mock.authorizeLounge('https://example.test','token',true));mock.fetch=async(url)=>{assert(url.endsWith('?mode=family'));return{ok:true,json:async()=>({canSwitch:false})}};assert.equal((await mock.authorizeLounge('https://example.test','token')).canSwitch,false);console.log('PASS shared renderer lounge, both portals, authorization fail-closed and disposal');})().catch(e=>{console.error(e);process.exitCode=1});
