/* Walkable family home and fenced garden, uses the street's shared renderer. */
window.buildGioHouse=function(H,out,add,grp,box,cyl,ball,M,sign,tick){
  var blocks=[],targets=[],held=null;
  function bx(w,h,d,c,x,y,z){return add(H,box(w,h,d),c,x,y,z);}
  function block(x,z,w,d){blocks.push([x,z,w,d]);}
  function wall(x,z,w,d){bx(w,3.35,d,0xf5e7cf,x,1.675,z);block(x,z,w,d);}
  function floor(w,d,c,x,z){bx(w,.07,d,c,x,.035,z);}
  function table(x,z,w,d){bx(w,.12,d,0xa56b42,x,.78,z);[-1,1].forEach(function(s){[-1,1].forEach(function(t){bx(.09,.72,.09,0x65462c,x+s*(w/2-.15),.36,z+t*(d/2-.12));});});block(x,z,w,d);}
  function plant(x,z){add(H,cyl(.23,.18,.38),0xab714a,x,.19,z);for(var i=0;i<6;i++){var a=i*1.05;add(H,ball(.25),0x47763c,x+Math.sin(a)*.18,.58+i%2*.12,z+Math.cos(a)*.18);}}
  function seat(x,z,c){bx(.78,.37,.8,c,x,.42,z);bx(.78,.7,.17,c,x,.76,z-.39);block(x,z,.78,.8);}
  floor(8,6,0xc99b6c,0,0);floor(7.7,5.7,0xe7cba5,0,0);
  // Hollow shell, two real door openings and windows.
  wall(-4,0,.18,6);wall(4,0,.18,6);
  [-1,1].forEach(function(s){wall(s*2.55,3,2.9,.18);wall(s*2.55,-3,2.9,.18);});
  bx(2.2,.6,.18,0xf5e7cf,0,3.05,3);bx(2.2,.6,.18,0xf5e7cf,0,3.05,-3);
  bx(8.5,.18,6.5,0xf5e4ca,0,3.43,0);
  var roof=add(H,new THREE.ConeGeometry(6.0,2.4,4),0x8b4d3a,0,4.72,0);roof.rotation.y=Math.PI/4;roof.scale.z=.8;
  [-2.55,2.55].forEach(function(x){[-3.105,3.105].forEach(function(z){bx(1.7,1.35,.035,0x4e7c90,x,2.05,z);bx(.08,1.4,.05,0xfff5df,x,2.05,z);bx(1.75,.08,.05,0xfff5df,x,2.05,z);});});
  sign(H,'GIO’S HOUSE',2.3,0,2.8,3.13,0,'#456251','#fff3d6');
  floor(2.2,3,0xd6c7ac,0,4.65);floor(2.2,2.9,0xd6c7ac,0,-4.6);
  // Living room, dining kitchen, reading/bedroom corner.
  bx(2.6,.45,.85,0x72958b,-2.35,.38,.85);bx(2.6,.65,.2,0x72958b,-2.35,.78,1.25);[-1,1].forEach(function(s){bx(.18,.55,.86,0x72958b,-2.35+s*1.23,.65,.85);});block(-2.35,.85,2.6,.85);
  floor(2.8,1.9,0x846c50,-2.35,-.1);table(-2.4,-.65,1.15,.58);
  bx(1.9,.2,1.3,0x9b6d48,2.5,.28,-1.8);bx(1.8,.24,1.25,0xe6dec8,2.5,.49,-1.8);bx(1.84,.12,.85,0x7193a2,2.5,.67,-1.5);bx(.85,.16,.32,0xffffff,2.5,.68,-2.25);block(2.5,-1.8,1.9,1.3);
  bx(1.9,.9,.6,0xc9b69a,2.7,.45,2.5);bx(1.94,.08,.65,0x846c50,2.7,.95,2.5);block(2.7,2.5,1.9,.6);
  bx(.55,.04,.45,0xb9c6c4,2.15,1,2.5);bx(.67,.06,.47,0x333e41,3.18,1,2.5);
  table(2.6,.35,1.15,.8);seat(3.18,-.42,0x9a795a);plant(-3.5,-2.5);plant(3.5,1.3);
  bx(1.8,1.8,.18,0x93663f,-3.65,1.01,-1.6).rotation.y=Math.PI/2;for(var k=0;k<3;k++){for(var j=0;j<6;j++)bx(.09,.33,.21,[0xb7725d,0x66897e,0xc9a45c][j%3],-3.49,.42+k*.55,-2.14+j*.19);}
  // Backyard: fenced private lawn, patio, vegetable beds, ball, tree and reading bench.
  floor(10.8,8.9,0x78a958,0,-7.9);floor(4.2,2.4,0xd1bda2,0,-4.45);
  [-5.4,5.4].forEach(function(x){bx(.13,1.1,9.0,0xf6ead8,x,.55,-7.75);block(x,-7.75,.13,9);});
  bx(10.8,1.1,.13,0xf6ead8,0,.55,-12.2);block(0,-12.2,10.8,.13);
  [-1,1].forEach(function(s){bx(1.4,1.1,.13,0xf6ead8,s*4.7,.55,-3.35);block(s*4.7,-3.35,1.4,.13);});
  for(var i=0;i<15;i++){bx(.12,1.3,.12,0xe2cdb0,-5.4+i*.77,.65,-12.2);}
  bx(2.4,.12,.55,0xa56b42,-3.1,.48,-8.7);bx(2.4,.38,.1,0xa56b42,-3.1,.82,-8.96);[-1,1].forEach(function(s){bx(.15,.45,.45,0x68503d,-3.1+s*.9,.24,-8.7);});block(-3.1,-8.7,2.4,.6);
  add(H,cyl(.2,.36,2.3),0x71503b,-3.9,1.15,-10.7);add(H,ball(1.65),0x4f8542,-3.9,2.8,-10.7);block(-3.9,-10.7,.65,.65);
  [-1,1].forEach(function(s){floor(1.5,2.5,0x75533a,s*3.5,-6.4);for(var i=0;i<5;i++)add(H,ball(.19),0x4b8b3c,s*3.5,.2,-5.45-i*.42);block(s*3.5,-6.4,1.5,2.5);});
  var playBall=add(H,ball(.25),0xd7a449,2,.27,-9);playBall.userData.pickup=true;targets.push(playBall);
  function pick(o,ctrl){if(o!==playBall)return false;if(held){H.attach(playBall);playBall.position.y=.27;held=null;}else if(ctrl){ctrl.attach(playBall);playBall.position.set(0,-.06,-.35);held=ctrl;}else {playBall.position.x=playBall.position.x>0?-2:2;}return true;}
  function release(ctrl){if(held===ctrl){H.attach(playBall);playBall.position.y=.27;held=null;}}
  H.updateMatrixWorld(true);
  return {blocked:function(x,z){var p=H.worldToLocal(new THREE.Vector3(x,0,z));return blocks.some(function(b){return Math.abs(p.x-b[0])<b[2]/2+.29&&Math.abs(p.z-b[1])<b[3]/2+.29;});},targets:targets,pick:pick,release:release};
};
