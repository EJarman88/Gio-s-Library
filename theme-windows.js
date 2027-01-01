/* Original themed landscape windows. Real 3D foregrounds inside a wall opening;
 * panoramic textures are reused from the existing reading realms as distant scenery.
 * No new renderer, offscreen camera, XR session, or animation loop. */
(function(){
'use strict';
const themes={
 f1:{name:'The Starlight Kingdom',scene:'space',color:0x1b3551,key:'fantasy',crop:[.32,.44,.50,.58]},
 f2:{name:'The Expedition Trail',scene:'mountain',color:0x65757d,key:'adventure',crop:[.32,.47,.50,.55]},
 c2:{name:'The Enchanted Storybook Forest',scene:'forest',color:0x274c39,key:'children',crop:[.44,.65,.50,.50]},
 d5:{name:'The Ocean Discovery Reef',scene:'underwater',color:0x1c6178,key:'science',crop:[.32,.51,.50,.59]},
 d9:{name:'The Harbor Through Time',scene:'beach',color:0x7f938c,key:'history',crop:[.32,.46,.50,.55]},
 d8:{name:'The Poet’s Secret Garden',scene:'garden',color:0x557254,key:'poetry',crop:[.38,.53,.50,.56]},
 c1:{name:'The Old Literary Quarter',scene:'rain',color:0x647176,key:'classics',crop:[.32,.45,.50,.56]}
};
const low=1.04,high=2.29,rows=[.14,.58,2.32,2.77];
function openings(cases,wall){
 return cases.filter(c=>c.wall===wall&&themes[c.id]).map(c=>({center:wall==='back'?c.x:wall==='left'?-c.z:c.z,width:c.w-.12})).sort((a,b)=>a.center-b.center);
}
function wall(T,scene,mat,cases,side,width,x,z,ry){
 const group=new T.Group();group.position.set(x,0,z);group.rotation.y=ry;scene.add(group);
 function panel(x0,x1,y0,y1){if(x1-x0<.001||y1-y0<.001)return;const m=new T.Mesh(new T.PlaneGeometry(x1-x0,y1-y0),mat);m.position.set((x0+x1)/2,(y0+y1)/2,0);group.add(m)}
 panel(-width/2,width/2,0,low);panel(-width/2,width/2,high,4.4);
 let left=-width/2;for(const o of openings(cases,side)){const a=o.center-o.width/2,b=o.center+o.width/2;panel(left,a,low,high);left=b;}panel(left,width/2,low,high);return group;
}
const textures={};
function backdrop(T,theme){
 const name=theme.scene;if(textures[name])return textures[name];
 const material=new T.MeshBasicMaterial({color:theme.color,fog:false,side:T.DoubleSide});
 textures[name]=material;
 new T.TextureLoader().load('realms/fireside/assets/'+name+'-panorama.jpg',tex=>{
   const [sx,sy,cx,cy]=theme.crop;
   // Upload only the visible crop, not seven full-size panoramas, to Quest GPU memory.
   let display=tex;const im=tex.image;
   if(im&&im.width&&im.height&&typeof document!=='undefined'){
     const canvas=document.createElement('canvas'),w=im.width*sx,h=im.height*sy;canvas.width=Math.max(1,Math.min(1024,Math.round(w)));canvas.height=Math.max(1,Math.min(768,Math.round(h)));
     const ctx=canvas.getContext('2d');if(ctx){ctx.drawImage(im,im.width*(cx-sx/2),im.height*(1-cy-sy/2),w,h,0,0,canvas.width,canvas.height);display=new T.CanvasTexture(canvas);tex.dispose();}
   }
   if(display===tex){tex.repeat.set(sx,sy);tex.offset.set(cx-sx/2,cy-sy/2);}
   display.anisotropy=2;if('encoding' in display)display.encoding=T.sRGBEncoding;
   material.map=display;material.color.setHex(0xffffff);material.needsUpdate=true;
 },undefined,()=>{});
 return material;
}
function mount(T,parent,def,tex){
 const theme=themes[def.id];if(!theme)return;
 const W=def.w-.12,H=high-low,cy=(low+high)/2,front=.23,back=-1.47,half=W/2;
 const g=new T.Group();g.name='Themed window: '+theme.name;parent.add(g);
 const wood=new T.MeshLambertMaterial({color:0x4d2b1c}),brass=new T.MeshLambertMaterial({color:0xc29b57});
 function mesh(geo,mat,x,y,z,rx=0,ry=0,rz=0){const m=new T.Mesh(geo,mat);m.position.set(x,y,z);m.rotation.set(rx,ry,rz);g.add(m);return m}
 function frame(x,y,z,w,h,d,m=wood){return mesh(new T.BoxGeometry(w,h,d),m,x,y,z)}
 // A true wall opening and an enclosed little outdoor world behind the sill.
 const far=backdrop(T,theme);mesh(new T.PlaneGeometry(W+.01,H+.01),far,0,cy,back);
 const sideMat=new T.MeshBasicMaterial({color:theme.color,fog:false,side:T.DoubleSide});
 for(const s of [-1,1])mesh(new T.PlaneGeometry(front-back,H),sideMat,s*half,cy,(front+back)/2,0,s*Math.PI/2);
 mesh(new T.PlaneGeometry(W,front-back),sideMat,0,high,(front+back)/2,Math.PI/2);
 mesh(new T.PlaneGeometry(W,front-back),new T.MeshLambertMaterial({color:theme.color,fog:false,side:T.DoubleSide}),0,low,(front+back)/2,-Math.PI/2);
 for(const s of [-1,1]){frame(s*(half+.016),cy,front,.08,H+.10,.09);frame(s*(half-.035),cy,front+.04,.025,H,.035,brass);}
 for(const y of [low,high]){frame(0,y,front,W+.13,.08,.12);frame(0,y+(y===low?.045:-.045),front+.045,W,.021,.035,brass);}
 frame(0,low-.035,front+.04,W+.17,.071,.23);
 // A narrow bronze mullion grounds the view in the real wall, but leaves ample open glass.
 frame(0,cy,front+.018,.025,H,.028,brass);
 const map=tex(768,126,(c,w,h)=>{c.fillStyle='#332820';c.fillRect(0,0,w,h);c.strokeStyle='#d9b876';c.lineWidth=5;c.strokeRect(4,4,w-8,h-8);c.textAlign='center';c.fillStyle='#ffedca';c.font='bold 43px Georgia';c.fillText(theme.name,w/2,79,w-26);});
 mesh(new T.PlaneGeometry(W-.16,.13),new T.MeshBasicMaterial({map}),0,high-.09,front+.072);
 // All foreground shapes fit inside the window pocket. The real eye positions, not a camera
 // effect, create head-tracked parallax; nothing is parented to the player's head.
 const blocks=[],spheres=[],cones=[],cylinders=[];
 let seed=def.id.charCodeAt(0)*31+def.id.charCodeAt(1);
 const rand=()=>{seed=seed*16807%2147483647;return seed/2147483647};
 const bx=(x,y,z,w,h,d,c)=>blocks.push([x*W,y+low,z,w*W,h,d,c]);
 const ball=(x,y,z,w,h,d,c)=>spheres.push([x*W,y+low,z,w*W,h,d,c]);
 const cone=(x,y,z,w,h,d,c)=>cones.push([x*W,y+low,z,w*W,h,d,c]);
 const cyl=(x,y,z,w,h,d,c)=>cylinders.push([x*W,y+low,z,w*W,h,d,c]);
 function tree(x,z,s=1){cyl(x,.21*s,z,.028*s,.43*s,.035*s,0x5c4332);for(let i=0;i<5;i++){const a=i*Math.PI*2/5;ball(x+Math.sin(a)*.045*s,.41*s+rand()*.12*s,z+Math.cos(a)*.049*s,.075*s,.16*s,.075*s,[0x265039,0x537247,0x698954,0x335b45][i%4]);}}
 function pine(x,z,s=1){cyl(x,.13*s,z,.019*s,.26*s,.026*s,0x59473a);for(let i=0;i<3;i++)cone(x,.23*s+i*.11*s,z,.12*s*(1-i*.22),.25*s,.12*s*(1-i*.22),[0x385546,0x4a6a52,0x66816b][i])}
 function tower(x,z,s=1){bx(x,.20*s,z,.11*s,.40*s,.17*s,0xafa28d);bx(x,.41*s,z,.15*s,.05*s,.21*s,0xc3b59c);for(const a of [-1,1])for(const b of [-1,1])bx(x+a*.052*s,.46*s,z+b*.075*s,.035*s,.075*s,.045*s,0xb7aa94);bx(x,.25*s,z+.089*s,.032*s,.11*s,.006,0x393e3e);}
 function flowers(x,z){for(let i=0;i<8;i++){const a=x+(rand()-.5)*.15,b=z+(rand()-.5)*.16,h=.055+rand()*.12;cyl(a,h/2,b,.005,h,.008,0x3d6941);ball(a,h,b,.015,.021,.027,[0xd9b5d0,0xc7988f,0xe9d1a4,0xf1e6cf][i%4]);}}
 function house(x,z,s=1){bx(x,.17*s,z,.15*s,.34*s,.23*s,0xc2ad94);const roof=mesh(new T.ConeGeometry(1,1,4),new T.MeshLambertMaterial({color:0x573f35,fog:false}),x*W,low+.405*s,z,0,Math.PI/4);roof.scale.set(.13*W*s,.15*s,.18*s);for(let k=0;k<2;k++){bx(x+(k-.5)*.064*s,.22*s,z+.118*s,.025*s,.07*s,.008,0xe7bc69);}bx(x,.07*s,z+.118*s,.042*s,.14*s,.009,0x4b493b);}
 const k=theme.key;
 if(k==='children'){
   for(const s of [-1,1]){tree(s*.39,-.55,1.52);tree(s*.31,-1.05,1.15);flowers(s*.24,-.43);for(let j=0;j<9;j++)ball(s*(.28+rand()*.14),.03,-.25-rand()*.95,.04,.035,.08,0x58734b);}
   for(let j=0;j<8;j++)bx(0,.035,-.23-j*.105,.19,.056,.09,0x9c7750);
   for(const s of [-1,1]){cyl(s*.12,.093,-.35,.013,.19,.013,0x77573c);cyl(s*.12,.093,-.89,.013,.19,.013,0x77573c);bx(s*.12,.19,-.62,.013,.018,.55,0x9f7e52);}
 }else if(k==='adventure'){
   for(const s of [-1,1]){for(let i=0;i<5;i++)pine(s*(.24+rand()*.18),-.25-rand()*.83,.7+rand()*.7);tower(s*.31,-1.06,.9);}
   for(let j=0;j<12;j++)ball((rand()-.5)*.18,.016,-.26-j*.085,.07,.026,.055,0xb79a7c);
 }else if(k==='fantasy'){
   // Original ringed moon, orbital observatory and star-lit garden, not a franchise asset.
   const p=mesh(new T.SphereGeometry(.22,24,14),new T.MeshLambertMaterial({color:0xc8a681,fog:false}),W*.19,low+.76,-.98);
   const ring=mesh(new T.RingGeometry(.28,.39,48),new T.MeshBasicMaterial({color:0xcabfa7,side:T.DoubleSide,fog:false}),p.position.x,p.position.y,p.position.z,1.12,.23,-.25);
   ball(-.30,.87,-1.16,.069,.085,.069,0xadc6dc);for(const s of [-1,1]){cyl(s*.36,.12,-.52,.065,.24,.09,0x56677e);ball(s*.36,.26,-.52,.07,.08,.10,0x91aebf);cone(s*.36,.36,-.52,.05,.15,.07,0x9fbcc6);}
 }else if(k==='science'){
   for(const s of [-1,1])for(let j=0;j<9;j++){let x=s*(.19+rand()*.22),z=-.25-rand()*.85,h=.06+rand()*.32;cyl(x,h/2,z,.01,h,.017,[0xc58075,0xc99b78,0x856ba3,0x5f907b][j%4]);ball(x,h,z,.035,.055,.055,[0xd5a68a,0xca827e,0x8b80b0][j%3]);}
   for(let j=0;j<5;j++){const x=-.27+j*.13,y=.42+(j%3)*.13,z=-.65-j*.07;ball(x,y,z,.035,.041,.018,0xe3be78);cone(x-.044,y,z,.023,.055,.018,0xcaa15f);}
 }else if(k==='history'){
   for(const s of [-1,1]){for(let i=0;i<4;i++)bx(s*.34,.08,-.25-i*.24,.18,.16,.24,0x8f8476);tower(s*.34,-1.08,.85);}
   bx(.0,.10,-.65,.18,.085,.40,0x72523b);cyl(0,.31,-.74,.009,.43,.015,0x685244);
   const sail=mesh(new T.PlaneGeometry(W*.16,.32),new T.MeshLambertMaterial({color:0xe6d8b9,fog:false,side:T.DoubleSide}),W*.07,low+.35,-.72,0,-.22,.055);
 }else if(k==='poetry'){
   for(const s of [-1,1]){for(let j=0;j<4;j++)flowers(s*.30,-.28-j*.24);cyl(s*.30,.25,-.88,.026,.50,.035,0xb29c7b);}
   bx(0,.51,-.88,.69,.035,.10,0xb29c7b);for(let j=0;j<5;j++)ball((rand()-.5)*.55,.54,-.90,.08,.05,.08,0x78945a);
   for(let j=0;j<10;j++)bx(0,.015,-.22-j*.105,.20,.027,.08,0xb7aa91);
 }else if(k==='classics'){
   for(const s of [-1,1]){house(s*.34,-.68,1.15);house(s*.34,-1.13,.82);cyl(s*.22,.22,-.35,.014,.44,.018,0x383b3c);ball(s*.22,.47,-.35,.032,.047,.042,0xe8bb76);}
   for(let j=0;j<15;j++)bx((j%3-1)*.10,.016,-.28-Math.floor(j/3)*.17,.09,.022,.16,0x989088);
 }
 const m=new T.MeshLambertMaterial({color:0xffffff,fog:false});
 if(blocks.length)GioEstate.batch(g,new T.BoxGeometry(),m,blocks);
 if(spheres.length)GioEstate.batch(g,new T.SphereGeometry(1,8,6),m,spheres);
 if(cones.length)GioEstate.batch(g,new T.ConeGeometry(1,1,9),m,cones);
 if(cylinders.length)GioEstate.batch(g,new T.CylinderGeometry(.7,1,1,8),m,cylinders);
 return g;
}
window.GioThemeWindows={themes,low,high,rows,openings,wall,mount};
})();