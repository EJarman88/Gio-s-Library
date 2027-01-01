/* Gio Reading Realms v0.3 — photographic depth, movable atmosphere, Three.js r128. */
(async () => {
'use strict';
const $=id=>document.getElementById(id);
const pages=[
 {chapter:'Chapter one · The quiet room',text:['When Amara stepped into the library, the rain had already stopped. The windows glowed gold, and the old fireplace whispered and crackled.','On the smallest shelf, a little brass lantern waited beside a book with no title.']},
 {chapter:'Chapter two · A curious discovery',text:['She opened the book. On the first page, someone had drawn a map of a garden she had never seen. A handwritten note read: Every good question is a door.','Amara wondered which door her question would open.']},
 {chapter:'Chapter three · The first question',text:['She carried the book to her favorite chair and began to read. The garden was full of towering trees, bright feathers and paths that curled toward the sea.','For a moment, she forgot all about the rain.']},
 {chapter:'Chapter four · Tomorrow',text:['As the fire settled into glowing embers, Amara slipped a bookmark between the pages. There were still more questions to ask and more places to discover.','She smiled. Tomorrow, the adventure would be waiting for her.']}
];
const requested=new URLSearchParams(location.search).get('book');
const pgId=new URLSearchParams(location.search).get('pg');
let selected=requested&&window.BOOKS&&Object.prototype.hasOwnProperty.call(window.BOOKS,requested)?window.BOOKS[requested]:null;
if(window.GioAuth?.ready)await GioAuth.ready;
const bagKey=pgId?'pg:'+pgId:selected?GioCatalog.bookKey(selected):null;
if(!bagKey||!GioCatalog.bag.has(bagKey)){location.replace('../../?start=library'+(pgId?'&pg='+encodeURIComponent(pgId):selected?'&choose='+encodeURIComponent(selected.t):'&bag=1'));return;}
addEventListener('storage',()=>{if(!GioCatalog.bag.has(bagKey))location.replace('../../?start=library&bag=1')});
if(pgId){$('reader').hidden=true;$('status').textContent='Loading the complete book…';try{selected=await GioCatalog.load(pgId);$('reader').hidden=false;$('status').textContent='';}catch(e){$('status').textContent=e.message+' Return to the library to retry.';return;}}
const bookTitle=selected?selected.t:'The Lantern in the Library';
if(selected){const review=$('realmReview');if(review){review.href=selected.pgId?'../../?start=library&pg='+selected.pgId+'&review=1':'../../?start=library&review='+encodeURIComponent(selected.t);review.hidden=false;}}
if(selected){pages.length=0;selected.ch.forEach((chapter,i)=>{
 const leaves=[];let leaf='';
 chapter.p.forEach(paragraph=>{paragraph.split(/\s+/).forEach(word=>{if(leaf.length+word.length>185&&leaf){leaves.push(leaf);leaf=''}leaf+=(leaf?' ':'')+word});if(leaf){leaves.push(leaf);leaf=''}});
 for(let j=0;j<leaves.length;j+=2)pages.push({chapter:'Chapter '+(i+1)+' · '+(j===0?chapter.t:''),text:[leaves[j],leaves[j+1]||'']});
});}
const saveKey=selected?'gio_fireside_book_'+(GioCatalog.scope()+'_'+(selected.pgId||bookTitle)):'gio_fireside_demo_v1';
document.querySelector('.running-head').textContent=bookTitle.toUpperCase();
document.querySelector('#resume strong').textContent=bookTitle;
const libraryScenes={
 fire:{name:'Fireside Library',file:'fireside-panorama.jpg',mood:'Golden evening'},
 rain:{name:'Rainy Cottage',file:'rain-panorama.jpg',mood:'Soft rain'},
 beach:{name:'Golden Beach',file:'beach-panorama.jpg',mood:'Ocean sunset'},
 garden:{name:'Secret Garden',file:'garden-panorama.jpg',mood:'Garden daylight'},
 space:{name:'Space Observatory',file:'space-panorama.jpg',mood:'Starlight'},
 mountain:{name:'Mountain Retreat',file:'mountain-panorama.jpg',mood:'Alpine dawn'},
 underwater:{name:'Underwater Observatory',file:'underwater-panorama.jpg',mood:'Reef light'},
 forest:{name:'Enchanted Forest',file:'forest-panorama.jpg',mood:'Firefly dusk'},
 treehouse:{name:'Cozy Treehouse',file:'treehouse-panorama.jpg',mood:'Autumn glow'}
};
const prefs={scene:'fire',viewStyle:'living',page:0,vol:25,light:86,font:20,mood:'gold',motion:true,pageSound:true,storySound:false,storyVolume:25,bookmark:-1};
try{Object.assign(prefs,JSON.parse(localStorage.getItem(saveKey)||'{}'));}catch(_){}
if(!libraryScenes[prefs.scene])prefs.scene='fire';if(!prefs.livingUpgrade){if(prefs.viewStyle==='depth')prefs.viewStyle='living';prefs.livingUpgrade=true;}if(!['living','depth','panorama','model'].includes(prefs.viewStyle))prefs.viewStyle='living';
prefs.page=Math.min(pages.length-1,Math.max(0,Number(prefs.page)||0));
const sfx=window.GioStorySound?.create();let lastFx=-1;
function storyCue(){if(!prefs.storySound||lastFx===prefs.page)return;lastFx=prefs.page;sfx?.play(pages[prefs.page].text.join(' '),prefs.storyVolume/100)}
function toggleStory(){prefs.storySound=!prefs.storySound;lastFx=-1;if(prefs.storySound)storyCue();else sfx?.stop();$('storySound').textContent='Story sounds '+(prefs.storySound?'on':'off');$('storySound').setAttribute('aria-pressed',String(prefs.storySound));drawVRBook();save()}
function readSpread(){if(!window.speechSynthesis){status('Read aloud is unavailable on this device.');return}if(speechSynthesis.speaking){speechSynthesis.cancel();return}sfx?.stop();const u=new SpeechSynthesisUtterance(pages[prefs.page].text.join(' '));u.rate=.85;speechSynthesis.speak(u)}
const save=()=>{try{localStorage.setItem(saveKey,JSON.stringify(prefs))}catch(_){}};
let livingRoom,realmPanel,walking=false,seatIndex=0,pendingSeat=null,vrReady=false,vrMotion={},vrYaw=0,seatViewDistance=1.16,stickClick=false,deskKeys=new Set(),deskX=0,deskZ=1.3;let seatedUpdate,depthRoom,world,spatialRoom,outdoor,ambientFilter,ambientSwell,activeTex,loadSeq=0,loadedId='',anchorYaw=0,lean=0,renderer,scene,camera,rig,sky,baseLight,book,bookTex,bookCanvas,bookContext,bookSurface,turnLeaf,turnLeafCanvas,turnLeafTex,vrTurn,embers,clock,fireLight,table,vrMode=false,audioCtx,gain,noise,crackleTimer,sounding=false,viewYaw=0,viewPitch=0,fov=82,drag=null,textureReady=false;
const moodMap={gold:{label:'Golden evening',color:0xffffff,light:0xffb46a,intensity:1.45},soft:{label:'Soft daylight',color:0xe4e7eb,light:0xffd9a3,intensity:1},night:{label:'Quiet night',color:0x827d9e,light:0xffb062,intensity:.6}};
function status(s){$('status').textContent=s;clearTimeout(status.t);status.t=setTimeout(()=>{$('status').textContent=''},5000)}
function mesh(geo,mat,p,x,y,z){const m=new THREE.Mesh(geo,mat);m.position.set(x,y,z);p.add(m);return m}
function woodTexture(){const c=document.createElement('canvas');c.width=512;c.height=128;const g=c.getContext('2d');g.fillStyle='#573820';g.fillRect(0,0,512,128);let seed=278;const rand=()=>{seed=(seed*16807)%2147483647;return seed/2147483647};for(let i=0;i<350;i++){let y=rand()*128;g.strokeStyle=rand()<.5?'rgba(20,9,3,.15)':'rgba(230,156,79,.15)';g.lineWidth=.5+rand()*2;g.beginPath();g.moveTo(0,y);for(let x=0;x<513;x+=16)g.lineTo(x,y+Math.sin(x*.018+i)*2+rand());g.stroke()}const t=new THREE.CanvasTexture(c);t.encoding=THREE.sRGBEncoding;return t}
function init(){
 if(!window.THREE){status('3D library could not load. Reading controls remain available.');return}
 try{renderer=new THREE.WebGLRenderer({antialias:true,alpha:false,powerPreference:'high-performance'});}catch(e){status('3D is unavailable on this device. Reading is still available.');return}
 renderer.setPixelRatio(Math.min(devicePixelRatio||1,1.7));renderer.setSize(innerWidth,innerHeight);renderer.outputEncoding=THREE.sRGBEncoding;renderer.xr.enabled=true;renderer.xr.setReferenceSpaceType('local-floor');$('viewport').appendChild(renderer.domElement);
 scene=new THREE.Scene();scene.background=new THREE.Color(0x292018);world=new THREE.Group();scene.add(world);
 camera=new THREE.PerspectiveCamera(fov,innerWidth/innerHeight,.04,65);
 rig=new THREE.Group();rig.position.set(0,1.25,0);rig.add(camera);scene.add(rig);
 const sg=new THREE.SphereGeometry(35,96,64);sg.scale(-1,1,1);
 const sm=new THREE.MeshBasicMaterial({color:0xffffff});sky=new THREE.Mesh(sg,sm);sky.rotation.y=-Math.PI/2;sky.position.y=1.25;scene.add(sky);
 if(window.GioPhotoDepth)depthRoom=window.GioPhotoDepth(THREE,scene);
 baseLight=new THREE.HemisphereLight(0xffead3,0x382a1e,.78);scene.add(baseLight);fireLight=new THREE.PointLight(0xffb46a,1.25,5,2);fireLight.position.set(0,.7,-2.5);world.add(fireLight);
 // Genuine near-field geometry gives the stationary panorama local depth.
 table=new THREE.Group();table.position.set(1.24,0,-1.25);world.add(table);
 const wood=new THREE.MeshStandardMaterial({map:woodTexture(),roughness:.65,metalness:0});const brass=new THREE.MeshStandardMaterial({color:0xb78c49,metalness:.72,roughness:.29});
 mesh(new THREE.CylinderGeometry(.34,.35,.065,48),wood,table,0,.61,0);
 mesh(new THREE.CylinderGeometry(.065,.105,.55,24),wood,table,0,.31,0);
 mesh(new THREE.CylinderGeometry(.24,.28,.055,32),wood,table,0,.04,0);
 mesh(new THREE.CylinderGeometry(.095,.11,.035,32),brass,table,0,.67,0);
 mesh(new THREE.CylinderGeometry(.02,.026,.32,16),brass,table,0,.84,0);
 mesh(new THREE.CylinderGeometry(.12,.22,.20,40,1,true),new THREE.MeshStandardMaterial({color:0xeac995,roughness:.8,side:THREE.DoubleSide,emissive:0x6e4c25,emissiveIntensity:.2}),table,0,1.04,0);
 if(window.GioSpatialRoom){spatialRoom=window.GioSpatialRoom(THREE,world,wood.map);}
 if(window.GioLivingRealm){livingRoom=GioLivingRealm.create(THREE,world,wood.map);livingRoom.select(prefs.scene);livingRoom.group.visible=false;}
 outdoor=new THREE.Group();outdoor.position.set(1.22,0,-1.14);world.add(outdoor);
 const natural=new THREE.MeshStandardMaterial({color:0x96764d,map:wood.map,roughness:.88}),ceramic=new THREE.MeshStandardMaterial({color:0xe5e1ca,roughness:.42});
 mesh(new THREE.CylinderGeometry(.35,.35,.055,40),natural,outdoor,0,.55,0);
 for(let i=0;i<3;i++){const a=i*Math.PI*2/3;mesh(new THREE.CylinderGeometry(.031,.045,.54,12),natural,outdoor,Math.cos(a)*.21,.27,Math.sin(a)*.21);}
 mesh(new THREE.CylinderGeometry(.065,.052,.115,24,1,true),ceramic,outdoor,.12,.637,.06);
 mesh(new THREE.CylinderGeometry(.048,.048,.006,24),new THREE.MeshStandardMaterial({color:0x594332}),outdoor,.12,.662,.06);
 mesh(new THREE.TorusGeometry(.042,.009,8,20),ceramic,outdoor,.186,.637,.06);
 mesh(new THREE.BoxGeometry(.21,.029,.15),new THREE.MeshStandardMaterial({color:0x506b50,roughness:.9}),outdoor,-.11,.593,-.04);
 loadScene(prefs.scene);applySpatial();
 const point=new THREE.PointLight(0xffd2a0,.55,2,2);point.position.set(0,.96,0);table.add(point);
 // Ember particles, constrained to a tiny area over the fireplace in the panorama.
 const arr=new Float32Array(36*3),sizes=[];for(let j=0;j<36;j++){arr[j*3]=(Math.random()-.5)*.43;arr[j*3+1]=.0+Math.random()*.80;arr[j*3+2]=-4.5+Math.random()*.12;sizes.push(.04+Math.random()*.12)}
 const eg=new THREE.BufferGeometry();eg.setAttribute('position',new THREE.BufferAttribute(arr,3));
 const ec=document.createElement('canvas');ec.width=ec.height=64;let ectx=ec.getContext('2d'),gr=ectx.createRadialGradient(32,32,1,32,32,30);gr.addColorStop(0,'rgba(255,221,142,1)');gr.addColorStop(.25,'rgba(255,158,53,.85)');gr.addColorStop(1,'rgba(255,95,20,0)');ectx.fillStyle=gr;ectx.fillRect(0,0,64,64);
 embers=new THREE.Points(eg,new THREE.PointsMaterial({color:0xffad5d,map:new THREE.CanvasTexture(ec),size:.045,transparent:true,opacity:.7,depthWrite:false,blending:THREE.AdditiveBlending}));world.add(embers);
 // A world-space reader is available inside an immersive session; desktop uses accessible HTML.
 bookCanvas=document.createElement('canvas');bookCanvas.width=1536;bookCanvas.height=1024;bookContext=bookCanvas.getContext('2d');bookTex=new THREE.CanvasTexture(bookCanvas);bookTex.encoding=THREE.sRGBEncoding;bookTex.anisotropy=4;
 book=new THREE.Group();book.position.set(0,1.16,-1.25);scene.add(book);
 const leather=new THREE.MeshStandardMaterial({color:0x4c3423,roughness:.94}),edge=new THREE.MeshStandardMaterial({color:0xd4be95,roughness:.95}),gold=new THREE.MeshStandardMaterial({color:0xa68248,metalness:.4,roughness:.6});
 mesh(new THREE.BoxGeometry(1.10,.735,.024),leather,book,0,0,-.035);
 for(const side of [-1,1]){mesh(new THREE.BoxGeometry(.532,.688,.030),edge,book,side*.267,0,-.014);for(let i=0;i<3;i++)mesh(new THREE.BoxGeometry(.532,.0018,.001),gold,book,side*.267,-.345+i*.004,-.014+i*.007);}
 mesh(new THREE.BoxGeometry(.021,.727,.025),leather,book,0,0,-.015);
 const paperGeom=new THREE.PlaneGeometry(1.05,.68,40,2),pa=paperGeom.attributes.position;
 for(let i=0;i<pa.count;i++){let x=pa.getX(i);pa.setZ(i,.012*Math.sin(Math.PI*Math.abs(x)/.525));}paperGeom.computeVertexNormals();
 bookSurface=mesh(paperGeom,new THREE.MeshBasicMaterial({map:bookTex,side:THREE.DoubleSide}),book,0,0,.004);
 turnLeafCanvas=document.createElement('canvas');turnLeafCanvas.width=768;turnLeafCanvas.height=1024;turnLeafTex=new THREE.CanvasTexture(turnLeafCanvas);turnLeafTex.encoding=THREE.sRGBEncoding;
 const flipGeo=new THREE.PlaneGeometry(.525,.68,32,4);flipGeo.translate(.2625,0,0);turnLeaf=mesh(flipGeo,new THREE.MeshBasicMaterial({map:turnLeafTex,side:THREE.DoubleSide}),book,0,0,.021);turnLeaf.visible=false;
 book.visible=false;drawVRBook();
 const ray=new THREE.Raycaster(),rot=new THREE.Matrix4(),lineMat=new THREE.LineBasicMaterial({color:0xf9d38a});
 const pollHands=GioVR.controllers(renderer);realmPanel=GioVR.panel(rig,renderer,camera);
 for(let i=0;i<2;i++){let c=renderer.xr.getController(i);rig.add(c);let line=new THREE.Line(new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(0,0,0),new THREE.Vector3(0,0,-3)]),lineMat);c.add(line);GioVR.listen(c,'selectstart',()=>{if(!vrMode)return;rot.identity().extractRotation(c.matrixWorld);ray.ray.origin.setFromMatrixPosition(c.matrixWorld);ray.ray.direction.set(0,0,-1).applyMatrix4(rot);if(realmPanel.mesh.visible){realmPanel.hit(ray);return;}if(isLiving()&&walking){showRealmPanel();return;}const hits=book.visible?ray.intersectObject(bookSurface):[];if(!hits.length&&isLiving()){showRealmPanel();return;}if(hits.length){const x=hits[0].uv.x,y=1-hits[0].uv.y;if(realmWord){if(x<.45&&y>.58&&y<.74)GioBookWords.say(realmWord);else{realmWord=null;drawVRBook()}return}if(vrTurn)return;if(y>.82){if(x<.23)turn(-1);else if(x>.74)turn(1);else if(x>.23&&x<=.41)toggleStory();else if(x>.41&&x<.59)toggleSound();else if(x>=.59&&x<=.74)readSpread();}else if(y<.13&&x>.81){renderer.xr.getSession()?.end();}else if(y<.09&&x<.43){cycleScene();}else if(y<.09&&x>=.43&&x<=.78&&isLiving()){showRealmPanel();}else if(window.GioBookWords){const hit=wordHits.find(h=>x*1536>=h.x&&x*1536<=h.x+h.w&&y*1024>=h.y&&y*1024<=h.y+h.h);if(hit){realmWord=GioBookWords.norm(hit.word);drawVRBook()}}}});}
 // A single draw for suspended motes, outside the reading plane.
 const dots=[];
 for(let i=0;i<90;i++)dots.push(Math.sin(i*4)*5,Math.random()*4,Math.cos(i*4)*5);
 const drift=new THREE.Points(new THREE.BufferGeometry().setAttribute('position',new THREE.Float32BufferAttribute(dots,3)),new THREE.PointsMaterial({size:.022,transparent:true,opacity:.62,depthWrite:false}));
 world.add(drift);
 clock=new THREE.Clock();renderer.setAnimationLoop((time,frame)=>{
 const dt=Math.min(.05,clock.getDelta());
 if(vrMode&&frame){
   if(isLiving())updateLivingXR(frame,dt);else if(seatedUpdate)seatedUpdate(frame,renderer.xr.getReferenceSpace(),dt);
   pollHands();
 }
 if(!vrMode){camera.rotation.order='YXZ';camera.rotation.set(viewPitch,viewYaw,0);if(isLiving()){updateLivingDesktop(dt);camera.position.set(0,0,0);}else camera.position.x+=(lean-camera.position.x)*.12;camera.fov=fov;camera.updateProjectionMatrix()}if(vrTurn&&turnLeaf)animateVRPage(performance.now());drift.visible=!isLiving()&&prefs.motion&&['forest','treehouse','space','underwater','mountain'].includes(loadedId);
 if(drift.visible){
   drift.material.color.setHex(['forest','treehouse'].includes(loadedId)?0xffda75:0xc6edff);
   drift.position.y=.24*Math.sin(performance.now()*.0006);
   drift.rotation.y+=dt*.012;
 }
 if(embers){embers.visible=!isLiving()&&prefs.motion&&textureReady&&loadedId==='fire'&&prefs.viewStyle!=='model';if(prefs.motion){const a=embers.geometry.attributes.position.array;for(let i=0;i<36;i++){a[i*3+1]+=sizes[i]*dt;a[i*3]+=Math.sin(i+performance.now()*.001)*dt*.015;if(a[i*3+1]>.95){a[i*3+1]=.14;a[i*3]=(Math.random()-.5)*.43}}embers.geometry.attributes.position.needsUpdate=true;}}if(spatialRoom&&spatialRoom.group.visible)spatialRoom.update(performance.now(),prefs.motion);if(isLiving())livingRoom.update(performance.now()/1000,dt,prefs.motion&&!window.matchMedia?.('(prefers-reduced-motion: reduce)').matches);if(ambientSwell&&audioCtx){ambientSwell.gain.setTargetAtTime(loadedId==='beach'?.65+.3*Math.sin(performance.now()*.00085):1,audioCtx.currentTime,.12)}fireLight.intensity=(moodMap[prefs.mood]||moodMap.gold).intensity*(prefs.motion?1+.07*Math.sin(performance.now()*.007):1);renderer.render(scene,camera)});
 addEventListener('resize',()=>{camera.aspect=innerWidth/innerHeight;camera.updateProjectionMatrix();renderer.setSize(innerWidth,innerHeight)});
 if(navigator.xr&&isSecureContext){navigator.xr.isSessionSupported('immersive-vr').then(ok=>{$('vr').hidden=!ok;if(ok)$('hint').textContent='Quest: choose a seat · Left stick explores, right stick turns'}).catch(()=>{})}
}
const wordHits=[];let realmWord=null;
function wrap(ctx,text,x,y,max,line,track=false){const words=text.split(' ');let row='';function drawRow(){ctx.fillText(row,x,y);if(track){for(const m of row.matchAll(/[A-Za-z'’]+(?:-[A-Za-z'’]+)*/g)){wordHits.push({word:m[0],x:x+ctx.measureText(row.slice(0,m.index)).width,y:y-line+9,w:ctx.measureText(m[0]).width,h:line});}}y+=line}for(const word of words){const candidate=row?row+' '+word:word;if(ctx.measureText(candidate).width>max&&row){drawRow();row=word}else row=candidate;}if(row)drawRow();return y}
function pagePaper(g,x,W,H,b,side){
 g.fillStyle=`rgb(${Math.round(245*(.72+b*.28))},${Math.round(231*(.72+b*.28))},${Math.round(204*(.72+b*.28))})`;g.fillRect(x,0,W,H);
 let shade=g.createLinearGradient(x,0,x+W,0);if(side<0){shade.addColorStop(0,'rgba(111,79,39,.12)');shade.addColorStop(.13,'rgba(111,79,39,0)');shade.addColorStop(.83,'rgba(111,79,39,0)');shade.addColorStop(1,'rgba(75,48,26,.36)')}else{shade.addColorStop(0,'rgba(75,48,26,.36)');shade.addColorStop(.17,'rgba(111,79,39,0)');shade.addColorStop(.87,'rgba(111,79,39,0)');shade.addColorStop(1,'rgba(111,79,39,.12)')}g.fillStyle=shade;g.fillRect(x,0,W,H);
}
function drawVRBook(){if(!bookContext)return;wordHits.length=0;const g=bookContext,W=1536,H=1024,b=prefs.light/100,p=pages[prefs.page],title=p.chapter.split(' · ');pagePaper(g,0,768,H,b,-1);pagePaper(g,768,768,H,b,1);
 g.textAlign='center';g.fillStyle='#8e7450';g.font='24px Georgia';g.fillText(bookTitle.toUpperCase(),384,66,620);g.fillText('GIO’S LIBRARY',1152,66);g.strokeStyle='#b8a083';g.beginPath();g.moveTo(65,90);g.lineTo(703,90);g.moveTo(833,90);g.lineTo(1471,90);g.stroke();
 g.font='italic 28px Georgia';g.fillText(title[0],384,155);g.font='bold 48px Georgia';g.fillStyle='#38291b';g.fillText(title[1]||'',384,213,620);g.font=`${Math.min(48,prefs.font*2)}px Georgia`;g.textAlign='left';wrap(g,p.text[0],72,305,620,61,true);wrap(g,p.text[1],837,205,620,61,true);
 g.font='40px Georgia';g.fillStyle='#a58a5e';g.textAlign='center';g.fillText('❧',1152,725);g.font='25px Georgia';g.fillText(String(2*prefs.page+1),384,933);g.fillText(String(2*prefs.page+2),1152,933);
 g.font='bold 38px Georgia';g.textAlign='left';g.fillStyle='#775930';g.fillText('‹',72,941);g.textAlign='right';g.fillText('›',1464,941);g.font='24px sans-serif';g.fillText('Exit VR ×',1466,38);g.textAlign='left';g.fillText('✦ '+libraryScenes[prefs.scene].name+'  ›',72,38,600);if(isLiving()){g.textAlign='center';g.fillText('Seats / explore',936,38);g.textAlign='left';}g.textAlign='center';g.font='22px sans-serif';g.fillText(prefs.storySound?'Story FX on':'Story FX off',480,994);g.fillText(sounding?'Sound on':'Sound off',768,994);g.fillText('Read / stop',1030,994);if(realmWord&&window.GioBookWords){
   g.fillStyle='#243a32';g.fillRect(170,285,1196,465);g.strokeStyle='#d7b77a';g.lineWidth=5;g.strokeRect(180,295,1176,445);
   const def=GioBookWords.find(realmWord);g.textAlign='left';g.fillStyle='#fff1d4';g.font='bold 46px Georgia';g.fillText(realmWord,220,360,1080);g.font='38px Georgia';wrap(g,def?def.meaning:'No definition yet. You can hear this word or ask a grown-up.',220,435,1080,50);
   g.font='bold 30px sans-serif';g.fillText('Hear word',240,698);g.fillText('Close word help',1000,698);
 }bookTex.needsUpdate=true;
}
function animateVRPage(now){
 const t=Math.min(1,(now-vrTurn.start)/740),ease=t*t*(3-2*t),d=vrTurn.dir;turnLeaf.rotation.y=d>0?-Math.PI*ease:Math.PI*(1-ease);
 let a=turnLeaf.geometry.attributes.position;for(let j=0;j<a.count;j++){const x=a.getX(j);a.setZ(j,Math.sin(Math.PI*x/.525)*Math.sin(Math.PI*t)*.065)}a.needsUpdate=true;
 if(t>=1){turnLeaf.visible=false;vrTurn=null;}
}
function renderPage(){realmWord=null;const p=pages[prefs.page],title=p.chapter.split(' · ');$('chapter').textContent=title[0];$('chapterTitle').textContent=title[1]||'';for(const [id,t] of [['passage',p.text[0]],['passageRight',p.text[1]]]){const e=document.createElement('p');e.textContent=t;$(id).replaceChildren(e)}$('page').textContent=(2*prefs.page+1)+'–'+(2*prefs.page+2)+' / '+(2*pages.length);$('leftNum').textContent=String(2*prefs.page+1);$('rightNum').textContent=String(2*prefs.page+2);$('prev').disabled=prefs.page===0;$('next').disabled=prefs.page===pages.length-1;const bookmarked=prefs.bookmark===prefs.page;$('bookmark').setAttribute('aria-pressed',String(bookmarked));$('bookmark').textContent=bookmarked?'◆ Bookmarked':'◇ Bookmark';$('ribbon').classList.toggle('active',bookmarked);drawVRBook();save();storyCue()}
let flipping=false;
function cloneLeaf(id){const leaf=$(id).cloneNode(true);leaf.removeAttribute('id');leaf.querySelectorAll('[id]').forEach(el=>el.removeAttribute('id'));leaf.querySelectorAll('button').forEach(el=>{el.disabled=true;el.tabIndex=-1});return leaf}
function paperSound(){if(!prefs.pageSound)return;try{startSound();if(!audioCtx)return;const dur=.45,n=Math.floor(audioCtx.sampleRate*dur),buf=audioCtx.createBuffer(1,n,audioCtx.sampleRate),a=buf.getChannelData(0);let prev=0;for(let i=0;i<n;i++){const t=i/n,env=Math.sin(Math.PI*t)**.8*(.5+.5*Math.sin(t*23)**2);prev=(prev+.26*(Math.random()*2-1))/1.26;a[i]=prev*env;}const src=audioCtx.createBufferSource(),filter=audioCtx.createBiquadFilter(),vol=audioCtx.createGain();src.buffer=buf;filter.type='bandpass';filter.frequency.value=2200;filter.Q.value=.7;vol.gain.value=.34;src.connect(filter);filter.connect(vol);vol.connect(audioCtx.destination);src.start();src.onended=()=>{src.disconnect();filter.disconnect();vol.disconnect()}}catch(_){}}
function turn(n){const target=Math.min(pages.length-1,Math.max(0,prefs.page+n));if(target===prefs.page||flipping||vrTurn)return;
 window.speechSynthesis?.cancel();paperSound();
 if(vrMode&&turnLeaf&&prefs.motion){const g=turnLeafCanvas.getContext('2d');g.clearRect(0,0,768,1024);g.drawImage(bookCanvas,n>0?768:0,0,768,1024,0,0,768,1024);turnLeafTex.needsUpdate=true;turnLeaf.rotation.y=n>0?0:Math.PI;turnLeaf.visible=true;vrTurn={start:performance.now(),dir:n};prefs.page=target;renderPage();return}
 if(!prefs.motion||window.matchMedia?.('(prefers-reduced-motion: reduce)').matches){prefs.page=target;renderPage();return}
 flipping=true;const overlay=$('flipSheet'),front=cloneLeaf(n>0?'rightLeaf':'leftLeaf');$('flipFront').replaceChildren(front);overlay.hidden=false;overlay.className='flip-sheet '+(n>0?'forward':'backward');prefs.page=target;renderPage();$('flipBack').replaceChildren(cloneLeaf(n>0?'leftLeaf':'rightLeaf'));
 let fallback;const finish=()=>{clearTimeout(fallback);overlay.hidden=true;overlay.className='flip-sheet';flipping=false;};overlay.addEventListener('animationend',finish,{once:true});fallback=setTimeout(finish,850);
}
function applySpatial(){
 const id=loadedId||prefs.scene,inside=id==='fire'||id==='rain';
 const living=isLiving(),model=prefs.viewStyle==='model'&&id==='fire',depth=prefs.viewStyle==='depth'&&textureReady;
 if(livingRoom){const changed=livingRoom.id!==id;if(living&&changed){livingRoom.select(id);seatIndex=0;if(vrMode){walking=false;pendingSeat=0;}else chooseSeat(0,true);}livingRoom.group.visible=living;livingRoom.setMood(prefs.mood);}if(baseLight)baseLight.visible=!living;if(scene)scene.background.setHex(living&&id==='rain'?0x738a92:0x292018);
 if(spatialRoom)spatialRoom.group.visible=model;
 if(depthRoom){depthRoom.select(id);depthRoom.group.visible=depth}
 if(sky)sky.visible=textureReady&&!model&&!(depth&&inside)&&!(living&&inside);
 if(table)table.visible=!living&&inside;
 if(outdoor)outdoor.visible=!living&&!inside;if(fireLight)fireLight.visible=!living;
 if(fireLight)fireLight.position.set(0,.7,model||depth?-4:-2.5);
 $('viewStyle').value=prefs.viewStyle;
 if($('viewStyle').options)$('viewStyle').options[3].disabled=prefs.scene!=='fire';$('seats').hidden=!living;renderSeats();
 save();
}
function loadScene(id){
 if(!libraryScenes[id])return;
 prefs.scene=id;if(prefs.viewStyle==='model'&&id!=='fire')prefs.viewStyle='living';
 $('sceneName').textContent=libraryScenes[id].name;
 document.querySelectorAll('[data-scene]').forEach(e=>e.setAttribute('aria-pressed',String(e.dataset.scene===id)));
 applyMood();drawVRBook();save();if(!renderer||!sky)return;
 const sequence=++loadSeq;const src='assets/'+libraryScenes[id].file;
 $('viewport').style.backgroundImage='url("'+src+'")';
 new THREE.TextureLoader().load(src,tex=>{
   if(sequence!==loadSeq){tex.dispose();return}
   tex.encoding=THREE.sRGBEncoding;tex.anisotropy=Math.min(4,renderer.capabilities.getMaxAnisotropy());tex.wrapS=THREE.RepeatWrapping;
   const old=activeTex;activeTex=tex;sky.material.map=tex;sky.material.needsUpdate=true;if(depthRoom)depthRoom.setTexture(tex);
   loadedId=id;textureReady=true;applyMood();applySpatial();updateSoundProfile();if(old)old.dispose();status(libraryScenes[id].name);
 },undefined,()=>{if(sequence===loadSeq){status('This atmosphere could not load. Your book is still available.');if(loadedId){prefs.scene=loadedId;$('sceneName').textContent=libraryScenes[loadedId].name;applySpatial();}}});
}

function isLiving(){return prefs.viewStyle==='living'&&!!livingRoom;}
function renderSeats(){if(!livingRoom)return;const root=$('seatChoices');root.replaceChildren();livingRoom.seats.forEach((seat,i)=>{const b=document.createElement('button');b.textContent=seat.name;b.onclick=()=>{chooseSeat(i,true);$('seatPicker').hidden=true};root.append(b)});}
function chooseSeat(i,open=true){
 if(!isLiving())return;const s=livingRoom.seats[i]||livingRoom.seats[0];seatIndex=livingRoom.seats.indexOf(s);walking=false;deskKeys.clear();$('realmWalk').hidden=true;
 if(vrMode){pendingSeat=seatIndex;realmPanel?.hide();return;}
 deskX=s.x;deskZ=s.z;viewYaw=s.yaw;viewPitch=0;if(rig)rig.position.set(deskX,1.18,deskZ);
 if(open){$('reader').hidden=false;$('resume').hidden=true;}
 $('hint').textContent=s.name+' · Seats & explore';
}
function explore(){
 if(!isLiving())return;const s=livingRoom.seats[seatIndex]||livingRoom.seats[0];
 if(walking){$('seatPicker').hidden=true;return;}walking=true;deskKeys.clear();sfx?.stop();window.speechSynthesis?.cancel();
 if(vrMode){realmPanel?.hide();pendingSeat=-1;book.visible=false;return;}
 // Step out in front of the chair, into the clear central walkway.
 deskX=s.x;deskZ=s.z-.95;viewYaw=0;viewPitch=0;rig.position.set(deskX,1.60,deskZ);
 $('reader').hidden=true;$('resume').hidden=true;$('realmWalk').hidden=false;$('seatPicker').hidden=true;$('hint').textContent='Explore nearby · Choose a seat to read again';
}
function showRealmPanel(){
 if(!isLiving()||!realmPanel)return;
 realmPanel.show('realm-seats:'+livingRoom.id+':'+walking,'Choose a reading place','Point and pull trigger. Your page is saved.',livingRoom.seats.map((s,i)=>({label:s.name,fn:()=>chooseSeat(i,true)})).concat([
 {label:walking?'Keep exploring':'Explore a little',fn:()=>walking?realmPanel.hide():explore()},
 {label:'Change atmosphere',fn:()=>{realmPanel.hide();cycleScene()}},
 {label:'Close menu',fn:()=>realmPanel.hide()}
 ]));
}
function updateLivingDesktop(dt){
 if(walking&&!$('seatPicker').hidden)return;
 if(walking){const has=(...ks)=>ks.some(k=>deskKeys.has(k)),f=Number(has('w','arrowup','forward'))-Number(has('s','arrowdown','back')),s=Number(has('d','arrowright','right'))-Number(has('a','arrowleft','left')),n=Math.max(1,Math.hypot(f,s)),sp=1.35*dt/n;const dx=(-Math.sin(viewYaw)*f+Math.cos(viewYaw)*s)*sp,dz=(-Math.cos(viewYaw)*f-Math.sin(viewYaw)*s)*sp;if(!livingRoom.blocked(deskX+dx,deskZ))deskX+=dx;if(!livingRoom.blocked(deskX,deskZ+dz))deskZ+=dz;}
 rig.position.set(deskX,walking?1.60:1.18,deskZ);
}
function seatBook(pose){
 const position=pose.transform.position,q=pose.transform.orientation;
 rig.updateMatrixWorld(true);const head=new THREE.Vector3(position.x,position.y,position.z).applyMatrix4(rig.matrixWorld);
 const forward=new THREE.Vector3(0,0,-1).applyQuaternion(q).applyAxisAngle(new THREE.Vector3(0,1,0),vrYaw);forward.y=0;if(forward.lengthSq()<.001)forward.set(-Math.sin(vrYaw),0,-Math.cos(vrYaw));forward.normalize();
 const eye=head.clone();book.position.copy(eye).addScaledVector(forward,seatViewDistance);book.position.y-=.35;book.lookAt(eye);book.visible=true;book.updateMatrixWorld(true);
}
function updateLivingXR(frame,dt){
 const space=renderer.xr.getReferenceSpace(),pose=space&&frame.getViewerPose(space);if(!pose)return;
 const h=pose.transform.position,q=pose.transform.orientation;
 if(!vrReady){vrReady=true;pendingSeat=seatIndex;anchorEnvironment(0,1.25,0,0);}
 if(pendingSeat!==null){
   const s=livingRoom.seats[pendingSeat===-1?seatIndex:pendingSeat]||livingRoom.seats[0];const walk=pendingSeat===-1;
   const forward=new THREE.Vector3(0,0,-1).applyQuaternion(q),headYaw=Math.atan2(-forward.x,-forward.z);vrYaw=s.yaw-headYaw;
   const offset=new THREE.Vector3(h.x,0,h.z).applyAxisAngle(new THREE.Vector3(0,1,0),vrYaw);
   rig.rotation.y=vrYaw;rig.position.set(s.x-offset.x,(walk?1.60:1.18)-h.y,s.z-(walk?.95:0)-offset.z);rig.updateMatrixWorld(true);
   walking=walk;pendingSeat=null;vrMotion={};seatViewDistance=1.16;book.visible=!walk;if(!walk)seatBook(pose);
 }
 if(realmPanel?.mesh.visible){vrMotion.speed=vrMotion.side=0;return;}
 const m=GioVR.movement(frame.session,vrMotion,dt,.55);let hOffset=new THREE.Vector3(h.x,0,h.z).applyAxisAngle(new THREE.Vector3(0,1,0),vrYaw);
 if(m.snap){const next=hOffset.clone().applyAxisAngle(new THREE.Vector3(0,1,0),m.snap);rig.position.x+=hOffset.x-next.x;rig.position.z+=hOffset.z-next.z;vrYaw+=m.snap;rig.rotation.y=vrYaw;hOffset=next;}
 if(walking){
   const f=new THREE.Vector3(0,0,-1).applyQuaternion(q).applyAxisAngle(new THREE.Vector3(0,1,0),vrYaw);f.y=0;if(f.lengthSq()<.001)f.set(-Math.sin(vrYaw),0,-Math.cos(vrYaw));f.normalize();const dx=(f.x*m.speed-f.z*m.side)*dt,dz=(f.z*m.speed+f.x*m.side)*dt;
   const x=rig.position.x+hOffset.x,z=rig.position.z+hOffset.z;if(!livingRoom.blocked(x+dx,z))rig.position.x+=dx;if(!livingRoom.blocked(rig.position.x+hOffset.x,z+dz))rig.position.z+=dz;
 }else{
   vrMotion.speed=vrMotion.side=0;
   const pad=Array.from(frame.session.inputSources).find(s=>s.handedness==='right')?.gamepad;
   if(pad){const a=pad.axes,i=a.length>=4?2:0,x=a[i]||0,y=a[i+1]||0,press=!!pad.buttons?.[3]?.pressed;if(press&&!stickClick)seatBook(pose);stickClick=press;
    if(Math.abs(y)>.27&&Math.abs(y)>Math.abs(x)){const n=Math.max(.88,Math.min(1.62,seatViewDistance-y*dt*.47));if(n!==seatViewDistance){seatViewDistance=n;seatBook(pose);}}
   }
 }
}
$('seats').onclick=()=>{if(isLiving()){$('seatPicker').hidden=!$('seatPicker').hidden;renderSeats();}};
$('sitRealm').onclick=()=>{$('seatPicker').hidden=false;renderSeats()};
$('closeSeats').onclick=()=>{$('seatPicker').hidden=true};
$('walkRealm').onclick=explore;
document.querySelectorAll('[data-walk]').forEach(b=>{const k=b.dataset.walk;b.onpointerdown=e=>{e.preventDefault();b.setPointerCapture(e.pointerId);deskKeys.add(k)};for(const name of ['pointerup','pointercancel','lostpointercapture'])b.addEventListener(name,()=>deskKeys.delete(k));});

function cycleScene(){const list=Object.keys(libraryScenes);loadScene(list[(list.indexOf(prefs.scene)+1)%list.length]);}
function anchorEnvironment(x,y,z,a){
 anchorYaw=a;
 if(world){world.position.set(x,0,z);world.rotation.y=a}
 if(depthRoom)depthRoom.setAnchor(x,y,z,a);
 if(sky){sky.position.set(x,y,z);sky.rotation.y=-Math.PI/2+a}
}
function applyMood(){const m=moodMap[prefs.mood]||moodMap.gold;$('mood').textContent=prefs.mood==='gold'?libraryScenes[prefs.scene].mood:m.label;document.querySelectorAll('[data-mood]').forEach(x=>x.setAttribute('aria-pressed',String(x.dataset.mood===prefs.mood)));if(sky)sky.material.color.setHex(m.color);if(depthRoom)depthRoom.setMood(m.color);if(fireLight)fireLight.color.setHex(m.light);if(isLiving())livingRoom.setMood(prefs.mood);save()}
function updateSoundProfile(){if(!ambientFilter)return;ambientFilter.type=(loadedId||prefs.scene)==='rain'?'highpass':'lowpass';ambientFilter.frequency.setTargetAtTime(({fire:720,rain:650,beach:480,garden:900,treehouse:760,forest:850,underwater:310,mountain:540,space:230})[loadedId||prefs.scene]||720,audioCtx.currentTime,.2)}
function applySettings(){$('ambience').value=prefs.vol;$('illumination').value=prefs.light;$('font').value=prefs.font;$('motion').checked=prefs.motion;$('pageSound').checked=prefs.pageSound;$('vout').textContent=prefs.vol+'%';$('lout').textContent=prefs.light+'%';$('fout').textContent=prefs.font+' px';$('reader').style.setProperty('--book-font',prefs.font+'px');const b=prefs.light/100;$('reader').style.setProperty('--paper',`rgb(${Math.round(245*(.72+b*.28))},${Math.round(231*(.72+b*.28))},${Math.round(204*(.72+b*.28))})`);if(gain)gain.gain.setTargetAtTime(sounding?prefs.vol/100*.27:0,audioCtx.currentTime,.2);drawVRBook();save()}
function startSound(){const AC=window.AudioContext||window.webkitAudioContext;if(!AC)return;if(!audioCtx){audioCtx=new AC();gain=audioCtx.createGain();gain.gain.value=0;gain.connect(audioCtx.destination);const buf=audioCtx.createBuffer(1,audioCtx.sampleRate*4,audioCtx.sampleRate),a=buf.getChannelData(0);let last=0;for(let i=0;i<a.length;i++){last=(last+.06*(Math.random()*2-1))/1.06;a[i]=last*3;}noise=audioCtx.createBufferSource();noise.buffer=buf;noise.loop=true;ambientFilter=audioCtx.createBiquadFilter();ambientSwell=audioCtx.createGain();ambientSwell.gain.value=1;updateSoundProfile();noise.connect(ambientFilter);ambientFilter.connect(ambientSwell);ambientSwell.connect(gain);noise.start();crackleTimer=setInterval(()=>{if(!sounding||audioCtx.state!=='running'||(loadedId||prefs.scene)!=='fire')return;const len=Math.floor(audioCtx.sampleRate*(.018+Math.random()*.035)),b=audioCtx.createBuffer(1,len,audioCtx.sampleRate),v=b.getChannelData(0);for(let j=0;j<len;j++)v[j]=(Math.random()*2-1)*Math.pow(1-j/len,3)*(.15+Math.random()*.5);let src=audioCtx.createBufferSource(),f=audioCtx.createBiquadFilter();src.buffer=b;f.type='bandpass';f.frequency.value=1200+Math.random()*1800;src.connect(f);f.connect(gain);src.start();src.onended=()=>{src.disconnect();f.disconnect()};},170)}audioCtx.resume().catch(()=>{})}
function toggleSound(){sounding=!sounding;try{if(sounding)startSound()}catch(e){sounding=false;status('Audio is not available on this device.')} $('sound').setAttribute('aria-pressed',String(sounding));$('sound').innerHTML='♫ <span>Sound '+(sounding?'on':'off')+'</span>';$('sound').setAttribute('aria-label','Sound '+(sounding?'on':'off'));applySettings()}
function setDrawer(on){if(on)setScenes(false);$('drawer').hidden=!on;$('settings').setAttribute('aria-expanded',String(on))}
function setScenes(on){if(on){$('drawer').hidden=true;$('settings').setAttribute('aria-expanded','false')}$('sceneDrawer').hidden=!on;$('atmosphere').setAttribute('aria-expanded',String(on))}
function resetView(){viewYaw=viewPitch=0;lean=0;fov=82;if(isLiving())chooseSeat(0,true);status('View centered')}
$('viewStyle').onchange=e=>{prefs.viewStyle=e.target.value;if(prefs.viewStyle==='model'&&prefs.scene!=='fire')prefs.viewStyle='living';walking=false;$('realmWalk').hidden=true;$('seatPicker').hidden=true;anchorEnvironment(0,1.25,0,0);if(rig)rig.position.set(0,1.25,0);applySpatial();if(isLiving())chooseSeat(0,true);else{$('reader').hidden=false;$('resume').hidden=true;} };
$('atmosphere').onclick=()=>setScenes($('sceneDrawer').hidden);
$('closeScenes').onclick=()=>setScenes(false);
document.querySelectorAll('[data-scene]').forEach(e=>e.onclick=()=>{loadScene(e.dataset.scene);setScenes(false)});

$('settings').onclick=()=>setDrawer($('drawer').hidden);$('closeSettings').onclick=()=>setDrawer(false);
$('storySound').onclick=toggleStory;$('storySound').textContent='Story sounds '+(prefs.storySound?'on':'off');$('storySound').setAttribute('aria-pressed',String(prefs.storySound));$('readSpread').onclick=readSpread;$('storyVolume').value=prefs.storyVolume;$('storyVolume').oninput=e=>{prefs.storyVolume=+e.target.value;save();};$('sound').onclick=toggleSound;$('prev').onclick=()=>turn(-1);$('next').onclick=()=>turn(1);
$('bookmark').onclick=()=>{prefs.bookmark=prefs.bookmark===prefs.page?-1:prefs.page;renderPage();status(prefs.bookmark<0?'Bookmark removed':'Bookmark placed')};
$('pageSound').onchange=e=>{prefs.pageSound=e.target.checked;save()};
let pageDrag=null;$('spread').addEventListener('pointerdown',e=>{pageDrag={x:e.clientX,y:e.clientY}},{passive:true});$('spread').addEventListener('pointerup',e=>{if(!pageDrag)return;const dx=e.clientX-pageDrag.x,dy=e.clientY-pageDrag.y;pageDrag=null;if(Math.abs(dx)>55&&Math.abs(dx)>Math.abs(dy)*1.5)turn(dx<0?1:-1)},{passive:true});$('spread').addEventListener('pointercancel',()=>{pageDrag=null});
$('minimize').onclick=()=>{sfx?.stop();window.speechSynthesis?.cancel();$('reader').hidden=true;$('resume').hidden=false};$('resume').onclick=()=>{$('reader').hidden=false;$('resume').hidden=true};$('reset').onclick=resetView;
$('ambience').oninput=e=>{prefs.vol=+e.target.value;applySettings()};$('illumination').oninput=e=>{prefs.light=+e.target.value;applySettings()};$('font').oninput=e=>{prefs.font=+e.target.value;applySettings()};$('motion').onchange=e=>{prefs.motion=e.target.checked;applySettings()};document.querySelectorAll('[data-mood]').forEach(e=>e.onclick=()=>{prefs.mood=e.dataset.mood;applyMood()});
const v=$('viewport');v.addEventListener('pointerdown',e=>{drag={x:e.clientX,y:e.clientY};v.setPointerCapture(e.pointerId)});v.addEventListener('pointermove',e=>{if(!drag)return;viewYaw+=(e.clientX-drag.x)*.004;viewPitch=Math.max(-1.1,Math.min(1.1,viewPitch+(e.clientY-drag.y)*.004));drag={x:e.clientX,y:e.clientY}});for(const event of ['pointerup','pointercancel','lostpointercapture'])v.addEventListener(event,()=>{drag=null});v.addEventListener('wheel',e=>{e.preventDefault();fov=Math.min(95,Math.max(45,fov+e.deltaY*.04))},{passive:false});
addEventListener('keydown',e=>{if(/INPUT|TEXTAREA|SELECT/.test(document.activeElement?.tagName))return;if(isLiving()&&walking){let k=e.key.toLowerCase();if(['w','a','s','d','arrowup','arrowdown','arrowleft','arrowright'].includes(k)){e.preventDefault();deskKeys.add(k);return;}}if(/BUTTON/.test(document.activeElement?.tagName))return;if(e.key==='ArrowRight')turn(1);if(e.key==='ArrowLeft')turn(-1);if(!isLiving()&&e.key.toLowerCase()==='a')lean=-.43;if(!isLiving()&&e.key.toLowerCase()==='d')lean=.43;if(e.key==='Escape'){setDrawer(false);setScenes(false)}});
addEventListener('keyup',e=>{deskKeys.delete(e.key.toLowerCase());if(['a','d'].includes(e.key.toLowerCase()))lean=0});addEventListener('blur',()=>deskKeys.clear());
function exitReaderVR(){
 vrMode=false;seatedUpdate=null;vrReady=false;pendingSeat=null;realmPanel?.hide();walking=false;vrYaw=0;if(rig)rig.rotation.y=0;
 if(book)book.visible=false;
 if(rig)rig.position.set(0,1.25,0);
 if(camera)camera.position.set(0,0,0);
 anchorEnvironment(0,1.25,0,0);if(isLiving())chooseSeat(seatIndex,true);
 document.body.classList.remove('in-xr');
}
$('vr').onclick=async()=>{
 let session;
 try{
   session=await navigator.xr.requestSession('immersive-vr',{optionalFeatures:['local-floor']});
   session.addEventListener('end',exitReaderVR,{once:true});
   vrMode=true;document.body.classList.add('in-xr');
   rig.position.set(0,0,0);camera.position.set(0,0,0);camera.rotation.set(0,0,0);
   book.visible=false;
   walking=false;vrReady=false;vrMotion={};vrYaw=0;stickClick=false;pendingSeat=seatIndex;realmPanel.hide();anchorEnvironment(0,1.25,0,0);seatedUpdate=isLiving()?null:seatedReader(book,anchorEnvironment);
   drawVRBook();
   await renderer.xr.setSession(session);
 }catch(e){
   if(session)await session.end().catch(()=>{});
   exitReaderVR();status('VR could not start. Open this page in Quest Browser.');
 }
};
addEventListener('pagehide',()=>{sfx?.stop();window.speechSynthesis?.cancel();if(crackleTimer)clearInterval(crackleTimer);if(audioCtx)audioCtx.close().catch(()=>{})});
applySettings();applyMood();renderPage();init();applySpatial();if(isLiving())chooseSeat(0,false);
})();
