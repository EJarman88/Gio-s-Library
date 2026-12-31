/* A meter-scale local room. No camera-relative scenery: geometry stays fixed as the head translates. */
window.GioSpatialRoom=function(THREE,scene,woodMap){
 const room=new THREE.Group(); scene.add(room);
 const mat=(color,roughness=.85,metalness=0)=>new THREE.MeshStandardMaterial({color,roughness,metalness});
 const oak=new THREE.MeshStandardMaterial({map:woodMap,color:0xc59b72,roughness:.74}),dark=mat(0x392218),stone=mat(0x9c8871),trim=mat(0x664325),wall=mat(0x65503b),ceiling=mat(0x443021),brass=mat(0xb28b48,.35,.6),rugMat=mat(0x753d31),seatMat=mat(0x3b493b),black=mat(0x181513);
 const B=(p,m,w,h,d,x,y,z)=>{const o=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),m);o.position.set(x,y,z);p.add(o);return o};
 B(room,oak,8,.14,8,0,-.08,-1);B(room,ceiling,8,.15,8,0,3.35,-1);
 B(room,wall,8,3.3,.18,0,1.65,-5);B(room,wall,.18,3.3,8,-4,1.65,-1);B(room,wall,.18,3.3,8,4,1.65,-1);B(room,wall,8,3.3,.18,0,1.65,3);
 for(const z of [-4.86,2.86]){B(room,trim,7.8,.16,.14,0,.1,z);B(room,dark,7.8,.23,.18,0,3.16,z);}
 for(const x of [-3.86,3.86]){B(room,trim,.14,.16,7.8,x,.1,-1);B(room,dark,.18,.23,7.8,x,3.16,-1);}
 // Real individual book spines batched into a single instanced mesh.
 const palettes=[0x714135,0x314438,0x927748,0x34445c,0x6b523b,0x8c614c].map(c=>new THREE.Color(c));
 const volumes=[];let seed=91;const rand=()=>{seed=seed*16807%2147483647;return seed/2147483647};
 function shelf(x,z,ry){const s=new THREE.Group();s.position.set(x,0,z);s.rotation.y=ry;room.add(s);
  B(s,dark,2.06,2.74,.35,0,1.37,0);B(s,oak,.09,2.8,.51,-1,1.4,.08);B(s,oak,.09,2.8,.51,1,1.4,.08);B(s,trim,2.1,.13,.53,0,2.76,.08);
  for(let row=0;row<5;row++){let y=.14+row*.49;B(s,oak,1.9,.065,.46,0,y,.08);let x=-.91;while(x<.86){let w=.065+rand()*.10,h=.28+rand()*.125;volumes.push({s,x:x+w/2,y:y+.035+h/2,z:.25,w,h,c:palettes[Math.floor(rand()*palettes.length)]});x+=w+.013}}
 }
 shelf(-2.68,-4.7,0);shelf(2.68,-4.7,0);shelf(-3.72,-2.1,Math.PI/2);shelf(-3.72,.3,Math.PI/2);shelf(3.72,-2.1,-Math.PI/2);shelf(3.72,.3,-Math.PI/2);
 room.updateMatrixWorld(true);const books=new THREE.InstancedMesh(new THREE.BoxGeometry(1,1,1),mat(0xffffff),volumes.length),tmp=new THREE.Object3D();
 volumes.forEach((v,i)=>{tmp.position.set(v.x,v.y,v.z);tmp.rotation.set(0,0,0);tmp.scale.set(v.w,v.h,.20);tmp.updateMatrix();books.setMatrixAt(i,new THREE.Matrix4().multiplyMatrices(v.s.matrixWorld,tmp.matrix));books.setColorAt(i,v.c)});room.add(books);
 // Thick stone mantel and hearth, with depth, recess and logs.
 B(room,black,1.45,1.31,.45,0,.66,-4.66);for(const x of [-.83,.83])B(room,stone,.32,1.58,.65,x,.79,-4.42);
 B(room,stone,2.15,.24,.76,0,1.51,-4.4);B(room,trim,2.32,.12,.86,0,1.69,-4.35);B(room,stone,2.25,.14,1.12,0,.07,-4.22);
 for(let i=0;i<5;i++){const log=new THREE.Mesh(new THREE.CylinderGeometry(.10,.13,.66,12),dark);log.rotation.z=Math.PI/2+(i%2?.4:-.4);log.position.set((i-2)*.13,.22+(i%2)*.08,-4.20+(i%2)*.13);room.add(log)}
 const fire=new THREE.Group();fire.position.set(0,.32,-4.17);room.add(fire);
 const c=document.createElement('canvas');c.width=128;c.height=256;const g=c.getContext('2d'),gr=g.createRadialGradient(64,180,4,64,135,100);gr.addColorStop(0,'rgba(255,255,180,1)');gr.addColorStop(.25,'rgba(255,187,54,.95)');gr.addColorStop(.55,'rgba(255,75,15,.55)');gr.addColorStop(1,'rgba(255,40,0,0)');g.fillStyle=gr;g.beginPath();g.moveTo(10,239);g.quadraticCurveTo(1,160,43,116);g.quadraticCurveTo(73,75,65,0);g.quadraticCurveTo(119,80,95,122);g.quadraticCurveTo(141,180,112,239);g.closePath();g.fill();const fireTex=new THREE.CanvasTexture(c);
 for(let i=0;i<5;i++){const flame=new THREE.Mesh(new THREE.PlaneGeometry(.32,.77),new THREE.MeshBasicMaterial({map:fireTex,transparent:true,depthWrite:false,side:THREE.DoubleSide,blending:THREE.AdditiveBlending}));flame.position.set((i-2)*.15,.28+(i%2)*.06,(i%2)*.09);flame.rotation.y=(i%2)*.9;fire.add(flame)}
 // Woven patterned rug generated once as a material; physical raised edges.
 const rc=document.createElement('canvas');rc.width=512;rc.height=768;const rg=rc.getContext('2d');rg.fillStyle='#602f28';rg.fillRect(0,0,512,768);for(let i=0;i<5;i++){rg.strokeStyle=i%2?'#ad8760':'#d3b18a';rg.lineWidth=4;rg.strokeRect(12+i*9,12+i*9,488-i*18,744-i*18)}for(let y=90;y<700;y+=76)for(let x=75;x<460;x+=72){rg.strokeStyle='#bd9063';rg.beginPath();rg.moveTo(x,y-22);rg.lineTo(x+30,y);rg.lineTo(x,y+22);rg.lineTo(x-30,y);rg.closePath();rg.stroke()}const rt=new THREE.CanvasTexture(rc);rt.encoding=THREE.sRGBEncoding;const rug=new THREE.Mesh(new THREE.PlaneGeometry(3.1,4.4),new THREE.MeshStandardMaterial({map:rt,roughness:1}));rug.rotation.x=-Math.PI/2;rug.position.set(0,.014,-1.15);room.add(rug);
 // Seat to the side, leaving the player's real seated space clear.
 const chair=new THREE.Group();chair.position.set(-1.75,0,-.8);chair.rotation.y=.3;room.add(chair);B(chair,seatMat,.86,.22,.84,0,.47,0);B(chair,seatMat,.86,.81,.19,0,.93,.34);for(const x of [-.46,.46]){B(chair,seatMat,.17,.37,.84,x,.68,0);for(const z of [-.33,.33])B(chair,trim,.10,.37,.1,x,.19,z);}
 for(const x of [-2.1,2.1]){B(room,brass,.14,.17,.12,x,2.11,-4.77);B(room,new THREE.MeshBasicMaterial({color:0xffd49a}),.065,.31,.065,x,2.32,-4.65);const l=new THREE.PointLight(0xffc789,.60,4,2);l.position.set(x,2.35,-4.42);room.add(l)}
 return {group:room,fire,update(t,motion){if(motion)fire.children.forEach((f,i)=>{f.scale.y=.87+.15*Math.sin(t*.009+i*2);f.scale.x=.9+.1*Math.cos(t*.01+i)})}};
};
