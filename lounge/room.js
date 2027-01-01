// Walkable Velvet Room. World units are metres. Fixed furniture shares meshes.
// Coordinates follow the owner's plan: north terrace, south foyer and annex.
export function furnish(T,scene,adult=false,estate=false){
  const colliders=[],hotspots=[],batches=new Map(),cube=new T.BoxGeometry(1,1,1);
  const M={walnut:0x512c24, dark:0x281914, brass:0xc89b50, emerald:0x17483f, burgundy:0x69283d, leather:0x965633, marble:0x24262c, ivory:0xffe4b4, glass:0x566d78, floor:0x634333, felt:0x17594c, blue:0x244f65, black:0x171418};
  function box(x,y,z,w,h,d,c,solid=false){
    if(!batches.has(c)) batches.set(c,[]);
    batches.get(c).push([x,y,z,w,h,d]);
    if(solid)colliders.push({x,z,w,d});
  }
  function block(x,z,w,d){colliders.push({x,z,w,d})}
  function sign(title,sub,x,y,z,angle=0,action){
    const c=document.createElement('canvas');c.width=768;c.height=256;
    const g=c.getContext('2d');g.fillStyle='#152923';g.fillRect(0,0,768,256);
    g.strokeStyle='#e0b77a';g.lineWidth=7;g.strokeRect(12,12,744,232);
    g.textAlign='center';g.fillStyle='#ffe5b5';g.font='bold 60px Georgia';g.fillText(title,384,112,700);
    g.font='31px sans-serif';g.fillText(sub,384,183,685);
    const tex=new T.CanvasTexture(c);tex.encoding=T.sRGBEncoding;
    const m=new T.Mesh(new T.PlaneGeometry(2.5,.83),new T.MeshBasicMaterial({map:tex,side:T.DoubleSide}));
    m.position.set(x,y,z);m.rotation.y=angle;scene.add(m);
    if(action){m.userData.action=action;hotspots.push(m)}
    m.userData.canvas=c;m.userData.context=g;return m;
  }
  const {walnut,dark,brass,emerald,burgundy,leather,marble,ivory,glass,floor,felt,blue,black}=M;
  box(0,-.11,0,22,.2,24,floor);box(0,4.45,0,22,.24,24,dark);
  // Repeated parquet strips, wall panelling and brass Art Deco trim.
  for(let x=-10.5;x<=10.5;x+=.5)box(x,.001,0,.018,.009,24,dark);
  for(const x of [-10.9,10.9]){
    box(x,2.2,0,.2,4.4,24,walnut,true);
    box(x,1.12,0,.26,.09,24,brass);
    for(let z=-11;z<12;z+=1.8){
      box(x,2.6,z,.28,3.0,.055,brass);
      if(z<8){box(x+(x<0?.13:-.13),2.7,z+.83,.035,1.95,1.43,glass);
        box(x+(x<0?.16:-.16),2.7,z+.83,.06,1.95,.046,brass);}
    }
  }
  // Doors shown as architectural openings, with safe room boundary at exterior.
  for(const z of [-11.9,11.9]){
    if(z<0){box(-6.65,2.2,z,8.7,4.4,.2,walnut,true);box(6.65,2.2,z,8.7,4.4,.2,walnut,true);box(0,3.9,z,4.6,1,.2,walnut)}else if(estate){for(const [a,b] of [[-11,-4.2],[-1.8,6.6],[9,11]])box((a+b)/2,2.2,z,b-a,4.4,.2,walnut,true);for(const x of [-3,7.8]){box(x,3.72,z,2.4,1.36,.2,walnut);for(const side of [-1,1])box(x+side*1.23,1.5,z,.10,3,.25,brass)}}else{box(0,2.2,z,22,4.4,.2,walnut,true);box(0,1.1,z,22,.09,.25,brass)}
    for(let x=-10;x<=10;x+=2)if((z>0&&(!estate||Math.abs(x+3)>1.35&&Math.abs(x-7.8)>1.35))||(z<0&&Math.abs(x)>2.3))box(x,2.7,z,.045,3,.24,brass);
  }
  for(let x=-9;x<=9;x+=3){if(Math.abs(x)<2.3)continue;
    box(x,2.65,-11.76,2.75,2.55,.055,glass);
    box(x,2.65,-11.70,.055,2.56,.07,brass);
    box(x,1.38,-11.7,2.75,.07,.07,brass);
  }
  // Rugs, with repeated inlaid borders.
  function rug(x,z,w,d,color){
    box(x,.026,z,w,.035,d,color);
    for(const k of [-1,1]){box(x+k*(w/2-.14),.05,z,.045,.012,d-.22,brass);box(x,.05,z+k*(d/2-.14),w-.22,.012,.045,brass)}
  }
  function table(x,z,w=1.2,d=.85){
    box(x,.48,z,w,.09,d,marble,true);box(x,.23,z,.24,.46,.24,brass);
  }
  function couch(x,z,w=2.6,dir=1,color=emerald){
    box(x,.36,z,w,.54,.91,color,true);
    box(x,.87,z+dir*.35,w,.52,.22,color);
    for(const k of [-1,1])box(x+k*(w/2-.15),.75,z,.22,.31,.9,color);
    for(let j=0;j<Math.floor(w/.7);j++)box(x-w/2+.49+j*.7,.67,z,.63,.18,.65,color);
    box(x,.09,z,w,.09,.87,brass);
  }
  // Foyer & private booths.
  rug(-3,9.5,5,3,burgundy);sign('The Velvet Room','CUL-DE-SAC  •  EXIT',-3,2,11.72,Math.PI,'exit');
  if(!estate)for(const x of [-3.79,-2.21]){box(x,1.18,11.58,.77,1.07,.15,leather);box(x,1.70,11.57,.76,.07,.18,brass);for(let i=0;i<5;i++)box(x-.3+i*.15,1.18,11.47,.018,.92,.025,brass);}
  sign('House annex','SELECT TO VISIT HOUSE',7.8,2,11.47,Math.PI,'house');
  if(!estate)box(7.8,1.2,11.62,2.15,2.4,.13,dark);box(7.8,2.42,11.53,2.25,.06,.08,brass);
  for(const x of estate?[3.8,9.1]:[4.6,8.6]){couch(x,9.8,estate?1.55:2.65,1,burgundy);table(x,8.65,estate?1.1:1.55,.74)}
  // Ping pong and pool on west flank; leave a wide north/south central aisle.
  rug(-6.8,5.9,5.5,4.2,emerald);
  box(-6.8,.76,5.9,2.74,.12,1.53,blue,true);box(-6.8,.925,5.9,.025,.17,1.56,ivory);
  box(-6.8,.83,5.9,2.6,.009,.022,ivory);
  for(const x of [-7.9,-5.7])for(const z of [5.35,6.45])box(x,.37,z,.095,.74,.095,dark);
  sign('Ping pong','SELECT TO PLAY',-6.8,1.85,5.9,0,'pong');
  rug(-6.8,.2,5.8,4.6,burgundy);
  box(-6.8,.79,.2,3.12,.37,1.77,walnut,true);
  box(-6.8,1.0,.2,2.89,.08,1.54,felt);
  for(const x of [-8.22,-5.38])for(const z of [-.52,.92])box(x,.42,z,.14,.82,.14,brass);
  for(const z of [-.64,1.04])box(-6.8,1.08,z,3.18,.12,.15,dark);
  for(const x of [-8.37,-5.23])box(x,1.08,.2,.15,.12,1.6,dark);
  // Real practice balls and pockets are mounted by saloon-games.js.
  sign('Pool','SELECT TO PLAY',-6.8,1.85,.2,0,'pool');
  // Cup pong: a separate long table, no alcohol necessary or simulated drinking penalty.
  rug(-6.8,-3.9,5.25,2.6,emerald);
  box(-6.8,.76,-3.9,2.45,.11,1.05,walnut,true);
  box(-6.8,.826,-3.9,2.36,.025,.97,0x614238);
  for(const x of [-7.8,-5.8])for(const z of [-4.25,-3.55])box(x,.36,z,.085,.72,.085,dark);
  sign(adult?'Beer pong':'Cup pong','TARGET TOSS • NO DRINKING REQUIRED',-6.8,1.85,-3.9,0,'cups');
  // Darts station.
  rug(-7.6,-6.8,4.7,4,emerald);
  const board=new T.Group();board.position.set(-7.6,1.75,-10.6);scene.add(board);
  for(const [r,col,z] of [[.53,dark,0],[.45,ivory,.015],[.37,black,.025],[.23,burgundy,.035],[.12,ivory,.045],[.05,emerald,.055]]){
    const m=new T.Mesh(new T.CircleGeometry(r,40),new T.MeshLambertMaterial({color:col}));m.position.z=z;board.add(m);
  }
  box(-7.6,1.55,-10.74,2.25,2.5,.2,walnut,true);
  sign('Darts','SELECT TO PLAY',-7.6,2.74,-10.52,0,'darts');
  box(-7.6,.028,-7.7,2.3,.025,.08,brass);
  // Lounge seating and tables, east-central.
  rug(5.8,-1.6,8.1,5.1,emerald);
  couch(6,-.9,3.3,1,leather);couch(6,-3.4,3.3,-1,burgundy);table(6,-2.05,2.0,.85);
  couch(9.2,-.2,1.9,1,emerald);table(9.2,-1.1,1.1,.75);
  // Stage north-east, raised stage, curtain sections, floor monitors, mics.
  box(5.5,.18,-8.55,8.6,.36,4.15,walnut);
  box(5.5,.39,-8.55,8.6,.08,4.15,walnut);box(5.5,.24,-6.32,3.4,.24,.40,walnut);box(5.5,.08,-5.96,3.4,.16,.35,walnut);
  for(let x=1.45;x<=9.6;x+=.23)box(x,2.15,-10.57,.24,3.35,.21,x%1>.5?burgundy:0x571e30);
  box(5.5,3.88,-10.35,8.6,.24,.4,brass);
  for(const x of [2.1,8.9]){box(x,.54,-7.0,.7,.33,.55,black);box(x,2.91,-8.3,.5,.23,.5,brass)}
  for(const x of [4.6,6.4]){box(x,.47,-8.5,.38,.045,.38,black);box(x,1.05,-8.5,.045,1.25,.045,brass);box(x,1.71,-8.5,.15,.16,.18,black)}
  sign('Open mic','KARAOKE  •  MUSIC',5.5,3.05,-10.29,0,'karaoke');
  // Large lyrics display and warm spotlights on the stage.
  box(5.5,2.10,-10.26,3.9,1.2,.12,black);
  const lyricsScreen=sign('VELVET STAGE','BRING YOUR OWN TRACK',5.5,2.10,-10.18,0);lyricsScreen.scale.set(1.4,1.15,1);
  function lyrics(text){const c=lyricsScreen.userData.context;c.fillStyle='#161815';c.fillRect(0,0,768,256);c.textAlign='center';c.fillStyle='#fff0c8';c.font='bold 36px Georgia';const lines=String(text||'Your lyrics appear here').split(/\n/).flatMap(line=>line.match(/.{1,46}(?:\s|$)|.{1,46}/g)||['']).slice(0,5);lines.forEach((line,i)=>c.fillText(line.trim(),384,45+i*42,720));lyricsScreen.material.map.needsUpdate=true}
  for(const x of [2.1,8.9]){
    const lamp=new T.Mesh(new T.CylinderGeometry(.24,.16,.35,12),new T.MeshLambertMaterial({color:black}));lamp.rotation.x=.6;lamp.position.set(x,3.72,-6.8);scene.add(lamp);
    const bulb=new T.Mesh(new T.SphereGeometry(.14,12,8),new T.MeshBasicMaterial({color:0xffd1a0}));bulb.position.set(x,3.53,-6.65);scene.add(bulb);
  }
  // Small social-game tables along the east wall, with pieces ready for practice.
  function gameTable(x,z,title,key){
    box(x,.74,z,1.20,.11,1.20,walnut,true);box(x,.36,z,.22,.70,.22,dark);
    for(const a of [-1,1]){box(x+a*.94,.39,z,.48,.16,.5,leather,true);box(x+a*.94,.72,z,.13,.52,.5,leather);}
    sign(title,'TABLE GAME',x,1.68,z,0,key);
  }
  gameTable(8.6,1.65,'Checkers','checkers');gameTable(8.6,-5.6,'Dominoes','dominoes');
  for(let x=0;x<8;x++)for(let z=0;z<8;z++)box(8.6+(x-3.5)*.103,.809,1.65+(z-3.5)*.103,.103,.012,.103,(x+z)%2?dark:ivory);
  for(let j=0;j<6;j++){box(8.40+j%3*.19,.815,-5.70+Math.floor(j/3)*.21,.15,.035,.09,ivory);box(8.40+j%3*.19,.837,-5.70+Math.floor(j/3)*.21,.012,.005,.085,black)}
  // Shuffleboard and cards are future table games; do not label them playable.

  sign('Outdoor terrace','OPEN AIR  •  WALK THROUGH',0,3.62,-11.65,0);
  box(0,-.12,-14.5,12,.2,5.2,0x947657);
  for(const x of [-5.85,5.85]){box(x,.56,-14.5,.14,1.12,5.1,brass,true);for(let z=-16.8;z<-12;z+=.55)box(x,.55,z,.06,1.1,.06,dark)}
  box(0,.55,-17.05,12,1.1,.12,brass,true);
  for(let x=-5.5;x<6;x+=.55)box(x,.55,-17,.06,1.1,.06,dark);
  couch(-3.8,-15.2,2.6,-1,leather);table(-3.8,-14.2);couch(3.8,-15.2,2.6,-1,emerald);table(3.8,-14.2);
  for(let j=0;j<9;j++){const x=(j-4)*2.1;box(x,.4,-18.1,.7,.8,.7,walnut);const tree=new T.Mesh(new T.SphereGeometry(1,12,8),new T.MeshLambertMaterial({color:0x36563a}));tree.position.set(x,1.8,-18.1);tree.scale.set(.85,1.55,.75);scene.add(tree)}
  
  // Chandelier fixtures, planters, wall accents.
  const round=new T.SphereGeometry(1,12,8);
  const glow=new T.MeshBasicMaterial({color:0xffd49a});
  const leaves=new T.MeshLambertMaterial({color:0x365b35});
  for(const [x,z] of [[-6,5],[-6,-1],[0,-6],[5,0],[5,8]]){
    box(x,4.05,z,.055,.7,.055,brass);box(x,3.68,z,1.28,.085,.12,brass);box(x,3.68,z,.12,.085,1.28,brass);
    for(const [a,b] of [[.58,0],[-.58,0],[0,.58],[0,-.58],[0,0]]){
      const l=new T.Mesh(round,glow);l.position.set(x+a,3.56,z+b);l.scale.set(.12,.16,.12);scene.add(l)
    }
  }
  for(const [x,z] of [[-9.8,9.4],[9.85,7.6],[-9.8,-9.8],[9.8,-5.6]]){
    box(x,.3,z,.54,.6,.54,marble,true);
    for(let j=0;j<7;j++){const l=new T.Mesh(round,leaves);const a=j*2.4;l.position.set(x+Math.sin(a)*.28,.86+j%3*.17,z+Math.cos(a)*.28);l.scale.set(.19,.42,.11);l.rotation.z=Math.sin(a)*.5;scene.add(l)}
  }
  // Existing bar is mounted at (5.5, 0, 5); its customer side remains open.
  block(5.5,5.63,6,1.05);block(5.5,3.55,9,.2);
  for(let i=0;i<4;i++)block(3.1+i*.7,6.5,.46,.46);
  block(1.24,-8.55,.12,4.15);block(9.80,-8.55,.12,4.15);block(5.5,-10.65,8.6,.10);
  // Saloon floor and walnut grain: shared textures, no external asset dependency.
  function grain(color){
    const c=document.createElement('canvas');c.width=128;c.height=128;const g=c.getContext('2d');g.fillStyle='#fff';g.fillRect(0,0,128,128);
    for(let i=0;i<32;i++){g.fillStyle=i%3?'#d9c4ae':'#bda18b';g.fillRect(0,(i*17)%128,128,i%3?1:2);}
    const t=new T.CanvasTexture(c);t.encoding=T.sRGBEncoding;return t;
  }
  for(const [c,items] of batches){
    const mat=new T.MeshLambertMaterial({color:c,map:c===walnut||c===floor?grain(c):null});
    const mesh=new T.InstancedMesh(cube,mat,items.length),o=new T.Object3D();
    items.forEach(([x,y,z,w,h,d],i)=>{o.position.set(x,y,z);o.scale.set(w,h,d);o.updateMatrix();mesh.setMatrixAt(i,o.matrix)});
    scene.add(mesh);
  }
  function blocked(x,z,r=.32){
    return Math.abs(x)>10.55-r||z>11.55-r||z<-16.8+r||(z<-11.65&&Math.abs(x)>5.6-r)||colliders.some(b=>Math.abs(x-b.x)<b.w/2+r&&Math.abs(z-b.z)<b.d/2+r);
  }
  return {blocked,hotspots,lyrics,height:(x,z)=>x>1.3&&x<9.7&&z>-10.65&&z<-5.78?Math.max(0,Math.min(.43,(-z-5.78)*.62)):0};
}
