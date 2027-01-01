import {furnish} from './room.js';
import {buildCounter} from './counter.js';
import {saloonGames} from './saloon-games.js';
import {games} from './games.js';
import {live} from './live.js';

// No renderer, canvas, XR session or animation loop is created here.
export async function authorizeLounge(api,token,adult=false){
 if(!api||!token)throw Error('Sign in with an approved library card first.');
 const r=await fetch(api.replace(/\/$/,'')+'/api/lounge'+(adult?'':'?mode=family'),{headers:{Authorization:'Bearer '+token},cache:'no-store'});
 if(!r.ok)throw Error('This card is not approved for the '+(adult?'adult':'family')+' room.');
 return r.json();
}
export const PORTALS={exit:{x:-3,z:11.05},house:{x:7.8,z:11.05}};
export function portalAt(x,z){if(z<10.85)return null;for(const [key,p] of Object.entries(PORTALS))if(Math.abs(x-p.x)<.85)return key;return null}
export function createEstateLounge(T,{renderer,camera,adult,permission,api,token,show,hide,announce,exit,switchMode,active}){
 const scene=new T.Scene();scene.background=new T.Color(0x38232b);
 const layout=furnish(T,scene,adult,true),built=buildCounter(T,scene);
 const {counter,cup,juice,actor,cloth}=built;
 const V=(x=0,y=0,z=0)=>new T.Vector3(x,y,z);
 const game=saloonGames(T,scene,layout,announce);
 const drinks=[['Mango Sunshine','#ffab22'],['Berry Blast','#b92162'],['Kiwi Lime','#90cf51'],['Strawberry Cloud','#eb8d95'],['Tropical Treasure','#efbc49']];
 if(adult)drinks.push(['Sunset cocktail','#ee5545'],['Violet cocktail','#8663e9'],['Virtual beer','#d6a253']);
 let disposed=false,state='empty',index=0,level=0,elapsed=0,time=0,hand=null,sipArmed=true,effects=true,choice=null,effectTime=0,comfort=false;
 try{comfort=localStorage.getItem('gioLoungeComfort')==='1'}catch{}
 const reduced=matchMedia('(prefers-reduced-motion: reduce)');
 const effectLight=new T.Mesh(new T.SphereGeometry(.14,12,8),new T.MeshBasicMaterial({color:0xffce85}));effectLight.position.set(0,2.45,.04);counter.add(effectLight);
 function stopEffect(){effectTime=0;effectLight.material.color.setHex(0xffce85)}
 function override(){return comfort||reduced.matches}
 function change(s){state=s;elapsed=0;cup.visible=s!=='empty'}
 function order(i){if(state!=='empty')return;index=i;level=3;choice=null;stopEffect();juice.material.color.set(drinks[i][1]).convertSRGBToLinear();built.rig?.play('point');change('serve');hide();announce('Gio · One '+drinks[i][0]+' coming right up.')}
 function sip(){if(state!=='held'||!level)return;if(choice===null)choice=adult&&index>=5&&index<7&&effects&&!override();change('sip');announce('Taking a sip…')}
 function release(){hand=null;sipArmed=true;change('ready');announce(level?'On the counter.':'Gio will collect the empty glass.')}
 function toss(){hand=null;change('toss');hide();announce('Into the sink!')}
 function grab(ctrl){if(disposed)return false;if(game.grab(ctrl))return true;if(state!=='ready')return false;cup.updateWorldMatrix(true,false);if(cup.getWorldPosition(V()).distanceTo(ctrl.getWorldPosition(V()))>.65)return false;hand=ctrl;sipArmed=true;change('held');announce(drinks[index][0]+' · '+level+' sips');return true}
 function trigger(ctrl){if(game.trigger(ctrl))return true;if(hand===ctrl){sip();return true}return false}
 function drop(ctrl,throwing){if(game.release(ctrl,throwing))return true;if(hand!==ctrl)return false;const p=cup.getWorldPosition(V()),sink=counter.localToWorld(V(-1.17,.98,.66));if(throwing&&!level&&p.distanceTo(sink)<.55)toss();else release();return true}
 // Reuse the same protected family/adult signaling service. Mic starts off.
 const controls=Object.fromEntries(['mic','leave','sound','notice','presence'].map(id=>[id,document.createElement(['mic','leave','sound'].includes(id)?'button':'span')]));
 controls.mic.disabled=true;controls.mic.textContent='Turn mic on';controls.leave.hidden=true;controls.sound.hidden=true;controls.presence.textContent='Voice unavailable';
 let voice;function activate(){if(disposed||voice)return;mountDashboard();try{voice=live(api,token,adult?'':'?mode=family',controls)}catch{}}
 function voiceMenu(){show('Lounge voice',controls.presence.textContent,[
  ...(controls.mic.disabled?[]:[{label:controls.mic.textContent,fn:async()=>{await controls.mic.onclick?.();if(active())voiceMenu()}}]),
  ...(controls.sound.hidden?[]:[{label:'Enable incoming audio',fn:()=>{controls.sound.onclick?.();voiceMenu()}}]),
  ...(controls.leave.hidden?[]:[{label:controls.leave.textContent,fn:()=>{controls.leave.onclick?.();voiceMenu()}}]),
  {label:'Back',fn:menu}]);}
 function comfortMenu(){show('Optional drink effects',override()?'Comfort override active':'Decorative light only; choose before first sip',[
  {label:effects?'Effects ON — turn off':'Effects OFF — turn on',fn:()=>{if(choice===null&&!override())effects=!effects;comfortMenu()}},
  {label:comfort?'Comfort override ON':'Comfort override OFF',fn:()=>{comfort=!comfort;try{localStorage.setItem('gioLoungeComfort',comfort?'1':'0')}catch{}if(comfort){choice=false;stopEffect()}comfortMenu()}},
  {label:'Emergency: stop effects',fn:()=>{choice=false;stopEffect();comfortMenu()}},{label:'Back',fn:menu}]);}
 function barMenu(){show('Gio’s '+(adult?'cocktail':'juice')+' bar',state==='empty'?'What can I pour for you?':drinks[index][0]+' · '+level+' sips remaining',[
  ...(state==='empty'?drinks.map(([label],i)=>({label,fn:()=>order(i)})):[]),
  ...(state==='ready'&&!renderer.xr.isPresenting?[{label:'Pick up drink',fn:()=>{change('held');hide()}}]:[]),
  ...(state==='held'||state==='sip'?[{label:'Sip',fn:()=>{sip();hide()}},{label:'Put down',fn:()=>{release();hide()}},{label:'Toss in sink',fn:toss}]:[]),
  ...(state==='ready'?[{label:'Grip the glass in VR',fn:hide},{label:'Clear glass',fn:toss}]:[]),
  ...(adult?[{label:'Effects and comfort',fn:comfortMenu}]:[]),{label:'Back',fn:menu}]);}
 const instructions={pool:'Grip cue. Gently touch white ball or point and trigger.',pong:'Grip paddle. Trigger serves; move paddle to meet ball.',darts:'Grip dart, aim and gently release. Trigger assists.',cups:'Grip ball, aim toward cups, gently release. Trigger assists.',karaoke:'Grip microphone prop. Enable voice deliberately.',checkers:'Play on the screen using the table controls.',dominoes:'Play Gio on the screen using the table controls.'};
 let overlay=null,gameUI=null,trackUrl=null,audio=null,dashboard=null;
 const controlRows=[['Move','Quest: left stick moves and strafes; right stick turns left or right. Look up/down with the headset. Desktop: WASD / arrows. Touch: on-screen sticks.'],['Aim & select','Point controller and pull trigger. Desktop/touch: select a station.'],['Pick up & release','Hold grip near an object or aim at it and grip; release to put it down.'],['Pool',instructions.pool],['Ping pong',instructions.pong],['Darts',instructions.darts],['Cup pong',instructions.cups],['Karaoke',instructions.karaoke],['Tabletop', 'Checkers and dominoes: browser table controls; immersive versions not yet available.']];
 function turnOptions(){show('Quest turning','Choose smooth or snap turning. Reduced motion uses snap turning.',[['smooth','Smooth turning'],['snap','30° snap turning'],['off','Head-only turning']].map(([id,label])=>({label:label+(GioVR.turnStyle()===id?' · Selected':''),fn:()=>{GioVR.turnStyle(id);turnOptions()}})).concat([{label:'Back to controls',fn:guide}]));}
 function guide(){show('Controls dashboard','Choose a control or game guide.',controlRows.map(([label,detail])=>({label,fn:()=>show(label,detail,[{label:'Back to controls',fn:guide},{label:'Return to room',fn:hide}])})).concat([{label:'VR turning controls',fn:turnOptions},{label:'Game menu',fn:menu},{label:'Close dashboard',fn:hide}]));}
 function mountDashboard(){if(dashboard)return;dashboard=document.createElement('details');dashboard.setAttribute('aria-label','Velvet Room controls');dashboard.style.cssText='position:fixed;top:calc(env(safe-area-inset-top,0px) + 86px);right:10px;z-index:75;max-width:min(320px,calc(100vw - 20px));max-height:45vh;overflow:auto;background:#221d28ed;color:#ffe9c7;border:1px solid #c89b50;border-radius:12px;padding:8px 12px;font:14px system-ui;box-shadow:0 6px 20px #0007;';
 const title=document.createElement('summary');title.textContent='Controls & games';title.style.cssText='cursor:pointer;font-weight:700;padding:5px;';dashboard.append(title);
 for(const [label,detail] of controlRows){const p=document.createElement('p'),b=document.createElement('b');b.textContent=label+': ';p.append(b,document.createTextNode(detail));p.style.margin='8px 0';dashboard.append(p);}
 const btn=document.createElement('button');btn.textContent='Open game menu';btn.style.cssText='padding:9px;margin:4px 0;';btn.onclick=()=>{dashboard.open=false;menu()};dashboard.append(btn);document.body.append(dashboard);}

 const names=['Bar','Pool','Ping pong','Darts','Karaoke',adult?'Beer pong':'Cup pong','Checkers','Dominoes'];
 function closeOverlay(){if(!overlay)return;gameUI?.close();gameUI=null;audio?.pause();if(trackUrl)URL.revokeObjectURL(trackUrl);trackUrl=null;audio=null;overlay.remove();overlay=null;}
 function desktopGame(key){
  if(renderer.xr.isPresenting)return;
  hide();closeOverlay();
  overlay=document.createElement('section');overlay.setAttribute('role','dialog');overlay.setAttribute('aria-label','Velvet Room table');
  overlay.style.cssText='position:fixed;inset:8vh max(2vw,12px) 8vh;max-width:960px;margin:auto;z-index:120;overflow:auto;padding:18px;background:#211a21ed;color:#ffe8c2;border:2px solid #c89b50;border-radius:18px;font:16px system-ui;';
  overlay.innerHTML='<button data-close style="padding:12px">Return to the room</button><nav style="display:flex;flex-wrap:wrap;gap:5px"></nav><div id="bar" hidden></div><div id="table"><p id="score"></p><button id="reset">New game</button><canvas width="840" height="460" style="width:100%;height:auto;touch-action:none"></canvas><p id="help"></p></div><div id="stage" hidden><h2>Open mic</h2><p>Use your own authorized backing track and lyrics. Voice is controlled separately.</p><label>Backing track <input type="file" accept="audio/*"></label><audio controls></audio><label>Lyrics <textarea rows="6" style="width:100%"></textarea></label></div>';
  const help=overlay.querySelector('#help');const details=document.createElement('details');details.open=true;const summary=document.createElement('summary');summary.textContent='How to play · expand / collapse';details.append(summary);help.before(details);details.append(help);
  const nav=overlay.querySelector('nav');names.forEach(n=>{let b=document.createElement('button');b.textContent=n;b.style.padding='9px';nav.append(b)});document.body.append(overlay);
  gameUI=games(overlay);nav.firstElementChild.onclick=closeOverlay;overlay.querySelector('[data-close]').onclick=closeOverlay;
  audio=overlay.querySelector('audio');overlay.querySelector('input').onchange=e=>{const f=e.target.files[0];if(!f)return;if(trackUrl)URL.revokeObjectURL(trackUrl);trackUrl=URL.createObjectURL(f);audio.src=trackUrl};
  overlay.querySelector('textarea').oninput=e=>layout.lyrics(e.target.value);
  gameUI.open({pool:0,pong:1,darts:2,karaoke:3,cups:4,checkers:5,dominoes:6}[key]);
 }
 function station(key){if(key==='controls'){guide();return}if(key==='exit'||key==='house'){exit(key);return}if(key==='bar'){barMenu();return}
  if(!renderer.xr.isPresenting){desktopGame(key);return}
  show(key==='cups'?'Cup toss':key==='karaoke'?'Open mic':key[0].toUpperCase()+key.slice(1),instructions[key]||'Choose an activity',[
   ...(['pool','pong','darts','cups'].includes(key)?[{label:'Reset practice',fn:()=>{game.reset(key);hide()}}]:[]),
   ...(key==='karaoke'?[{label:'Voice controls',fn:voiceMenu}]:[]),
   {label:'Return to room',fn:hide}]);}
 function menu(){show('The Velvet Room',adult?'Adults · private room':'Family · juice bar and games',[
  {label:'Controls dashboard',fn:guide},{label:'Order / handle a drink',fn:barMenu},{label:'Voice controls',fn:voiceMenu},
  ...['pool','pong','darts','cups','karaoke','checkers','dominoes'].map((key,i)=>({label:['Pool','Ping pong','Darts',adult?'Beer pong':'Cup pong','Karaoke','Checkers','Dominoes'][i],fn:()=>station(key)})),
  ...(adult||permission.canSwitch?[{label:adult?'Return to family session':'Enter private adult session',fn:()=>switchMode(!adult)}]:[]),
  {label:'Walk to cul-de-sac',fn:()=>exit('exit')},{label:'Visit house annex',fn:()=>exit('house')}]);}
 // The bar has its own ray-selectable sign, matching other physical stations.
 const cn=document.createElement('canvas');cn.width=512;cn.height=192;const cv=cn.getContext('2d');cv.fillStyle='#153c36';cv.fillRect(0,0,512,192);cv.strokeStyle='#dfbd76';cv.lineWidth=8;cv.strokeRect(8,8,496,176);cv.fillStyle='#ffeac3';cv.textAlign='center';cv.font='bold 40px Georgia';cv.fillText('Gio’s Bar',256,77);cv.font='24px sans-serif';cv.fillText('SELECT TO ORDER',256,130);
 const sign=new T.Mesh(new T.PlaneGeometry(1.8,.68),new T.MeshBasicMaterial({map:new T.CanvasTexture(cn),side:T.DoubleSide}));sign.position.set(5.5,1.65,6.23);sign.userData.action='bar';scene.add(sign);layout.hotspots.push(sign);
 const dc=document.createElement('canvas');dc.width=512;dc.height=192;const dg=dc.getContext('2d');dg.fillStyle='#251e2a';dg.fillRect(0,0,512,192);dg.strokeStyle='#dfbd76';dg.lineWidth=8;dg.strokeRect(8,8,496,176);dg.fillStyle='#ffeac3';dg.textAlign='center';dg.font='bold 45px Georgia';dg.fillText('Controls & games',256,75);dg.font='26px sans-serif';dg.fillText('POINT + TRIGGER TO OPEN',256,137);const board=new T.Mesh(new T.PlaneGeometry(2,.75),new T.MeshBasicMaterial({map:new T.CanvasTexture(dc),side:T.DoubleSide}));board.position.set(-3,1.65,7.85);board.userData.action='controls';scene.add(board);layout.hotspots.push(board);
 function target(ray){scene.updateMatrixWorld(true);return ray.intersectObjects(layout.hotspots,false).find(h=>h.distance<=5)||null}
 function hit(ray){const h=target(ray);if(!h)return false;station(h.object.userData.action);return true}
 function tick(dt){if(disposed)return;if(dashboard)dashboard.hidden=renderer.xr.isPresenting;time+=dt;elapsed+=dt;game.tick(dt);
  if(override()){choice=false;stopEffect()}if(effectTime>0){effectTime=Math.max(0,effectTime-dt);effectLight.material.color.setHSL(.1+(1-effectTime/2.7)*.12,.75,.62);if(!effectTime)stopEffect()}
  const cleaning=state==='empty'||state==='ready',x=cleaning?.64*Math.sin(time*.78):0;actor.position.x+=(x-actor.position.x)*Math.min(1,dt*5);actor.position.z=-.12;actor.rotation.y=cleaning?-.26:0;built.rig?.update(dt);cloth.visible=cleaning;cloth.position.x=actor.position.x-.31+.15*Math.sin(time*5);
  const arm=actor.getObjectByName('arm-1');if(cleaning&&arm){arm.rotation.x=-1.15;arm.rotation.y=.3*Math.sin(time*5)}
  juice.scale.y=level/3;juice.position.y=.015+.145*level/3;cup.position.set(.39,.96,.78);cup.quaternion.identity();
  if(state==='serve'){cup.position.z=.26+Math.min(1,elapsed)*.52;if(elapsed>=1){change('ready');announce('Ready · Pick up your '+drinks[index][0])}}
  if(state==='sip'&&elapsed>=.85){level--;change('held');if(!level&&choice===true&&!override())effectTime=2.7;}
  if(state==='held'||state==='sip'){if(hand&&!hand.visible){release();return}const o=hand||camera;o.updateWorldMatrix(true,false);cup.position.copy(counter.worldToLocal(o.localToWorld(hand?V(.06,-.035,-.08):V(.28,-.32,-.62))));if(hand){cup.quaternion.copy(hand.getWorldQuaternion(new T.Quaternion()));if(renderer.xr.isPresenting&&level){const head=renderer.xr.getCamera(camera).getWorldPosition(V());head.y-=.12;const rim=cup.localToWorld(V(0,.32,0)),d=rim.distanceTo(head);if(d>.40)sipArmed=true;if(state==='held'&&sipArmed&&d<.30){sipArmed=false;sip()}}}}
  if(state==='toss'){const k=Math.min(1,elapsed/.75);cup.position.set(.39*(1-k)-1.17*k,.96+Math.sin(k*Math.PI)*.58,.78-.12*k);cup.rotation.x=k*5;if(k===1){choice=null;change('empty')}}
  if(state==='ready'&&!level&&elapsed>2){choice=null;change('empty')}
 }
 change('empty');
 function dispose(){if(disposed)return;disposed=true;dashboard?.remove();dashboard=null;closeOverlay();voice?.dispose();for(let i=0;i<2;i++)drop(renderer.xr.getController(i),false);stopEffect();const geometries=new Set(),materials=new Set(),textures=new Set();scene.traverse(o=>{if(o.geometry)geometries.add(o.geometry);for(const m of [].concat(o.material||[])){materials.add(m);if(m.map)textures.add(m.map)}});for(const t of textures)t.dispose();for(const m of materials)m.dispose();for(const g of geometries)g.dispose();actor.parent?.remove(actor);}
 return {scene,layout,menu,barMenu,hit,target,grab,drop,trigger,tick,dispose,activate,adult,modal:()=>!!overlay};
}
