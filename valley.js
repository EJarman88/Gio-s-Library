// Coordinates in metres relative to the sill. Only the far mountain layer is a panorama.
window.buildValley=function(parent){
  const T=THREE,world=new T.Group(),tau=2*Math.PI;
  parent.add(world);world.position.z=-16;
  const mat=new T.MeshLambertMaterial({vertexColors:true,fog:false,side:T.DoubleSide});
  const lit=new T.MeshBasicMaterial({vertexColors:true,fog:false,side:T.DoubleSide});
  let seed=1936;
  function rand(){seed=seed*16807%2147483647;return seed/2147483647}
  // Merge coloured detail into a single indexed mesh for each moving assembly.
  function assembly(){
    const vertices=[],indices=[],colors=[];
    function add(shape,color,x=0,y=0,z=0,rx=0,ry=0,rz=0){
      const base=vertices.length/3,c=new T.Color(color);
      shape.rotateX(rx);shape.rotateY(ry);shape.rotateZ(rz);shape.translate(x,y,z);
      const p=shape.attributes.position;
      for(let j=0;j<p.count;j++){
        vertices.push(p.getX(j),p.getY(j),p.getZ(j));colors.push(c.r,c.g,c.b);
      }
      if(shape.index){for(const i of shape.index.array)indices.push(i+base)}
      else for(let j=0;j<p.count;j++)indices.push(j+base);
      shape.dispose();
    }
    function box(c,x,y,z,w,h,d,ry=0){add(new T.BoxGeometry(w,h,d),c,x,y,z,0,ry)}
    function disc(c,x,y,z,top,bottom,h,n=12){add(new T.CylinderGeometry(top,bottom,h,n),c,x,y,z)}
    function shell(c,x,y,z,w,h,d){add(new T.SphereGeometry(1,10,6).scale(w,h,d),c,x,y,z)}
    function finish(material=mat){
      const g=new T.BufferGeometry();
      g.setAttribute('position',new T.Float32BufferAttribute(vertices,3));
      g.setAttribute('color',new T.Float32BufferAttribute(colors,3));
      g.setIndex(indices);g.computeVertexNormals();
      const m=new T.Mesh(g,material);world.add(m);return m;
    }
    return {add,box,disc,shell,finish};
  }
  const bronze=0xb98e55,ivory=0xe6debb,slate=0x233947,glass=0x28515a,dark=0x122332;
  // Curved image plane covers the full opening even when viewed from either jamb.
  const horizon=new T.PlaneGeometry(1,1,80,20),pos=horizon.attributes.position;
  for(let i=0;i<pos.count;i++){
    const u=pos.getX(i)*2,v=pos.getY(i)*2;
    const angle=.89*u+.9*u*u*u;
    pos.setXYZ(i,32*Math.sin(angle),1.6+14*v+6*v**3+13*v**31,-32*Math.cos(angle));
  }
  const skyMat=new T.MeshBasicMaterial({color:0xaccbd5,fog:false,side:T.DoubleSide});
  world.add(new T.Mesh(horizon,skyMat));
  const sky=new T.TextureLoader().load('assets/valley.jpg',tex=>{
    skyMat.map=tex;skyMat.color.setHex(0xffffff);skyMat.needsUpdate=true;
  });
  sky.anisotropy=2;

  const city=assembly(),windows=assembly(),trees=[],facades=[];
  // Bake the shadow lines, glazing, gold fretwork and balcony rails into one repeatable tile.
  const cv=document.createElement('canvas');cv.width=512;cv.height=512;
  const paint=cv.getContext('2d');
  for(let deck=0;deck<25;deck++){
    const y=deck*21;
    for(let pane=0;pane<64;pane++){
      const v=41+Math.floor(33*rand()+26*Math.sin(pane*.41));
      paint.fillStyle=rand()>.95?'#ffe0a4':'rgb('+v+','+(v+33)+','+(v+45)+')';
      paint.fillRect(pane*8,y,8,21);
      paint.fillStyle='#1b283b';paint.fillRect(pane*8,y,1,20);
    }
    paint.fillStyle='#1a2832';paint.fillRect(0,y+15,512,6);
    paint.fillStyle=deck%4?'#ac9b78':'#ffe4ad';paint.fillRect(0,y+14,512,deck%4?2:4);
    for(let rib=0;rib<8;rib++){
      const x=rib*64;
      paint.fillStyle='#c5b695';paint.fillRect(x,y,5,21);
      paint.fillStyle='#4f4938';paint.fillRect(x+5,y,2,21);
      paint.strokeStyle='#d3ad69';paint.lineWidth=2;
      paint.beginPath();paint.moveTo(x+6,y+18);paint.lineTo(x+17,y+1);paint.lineTo(x+28,y+18);paint.stroke();
    }
  }
  const facadeTex=new T.CanvasTexture(cv);
  facadeTex.anisotropy=2;
  city.box(0x304741,0,-9.2,-13,64,.5,26);
  // Terraced skyline beyond the rail. The central gap frames the distant citadel.
  for(let j=0;j<4;j++){
    for(let k=-9;k<=9;k++){
      const x=k*2.22+rand()*.67,z=-11-j*3.85-rand()*1.5;
      if(Math.hypot(x,z)>29)continue;
      const high=Math.abs(x)>5&&Math.abs(x)<15&&j>0;
      const y=high?-3+rand()*5.4:-3.5+rand()*2.8;
      const r=.29+rand()*.45;
      const stone=[0x8d9faf,0xbed7c8,0xc7b08b,0xe1daca][(k*k+j)&3];
      const tall=(j+k)%3===0;
      facades.push([x,(y-9)/2,z,r,y+9,r,stone]);
      city.disc(bronze,x,y,z,r*.9,r*.92,.072,10);
      for(let n=1;n<=3;n++){
        const w=r*(.9+n*.07);
        city.add(new T.CylinderGeometry(w,w+.02,.083,10,1,true),stone,x,y-n*(y+9)/4,z);
      }
      if(tall){
        city.disc(slate,x,y+.48*r,z,.15*r,.85*r,r);
        city.disc(bronze,x,y+r,z,.014,.18*r,r*.38);
        for(let n=0;n<4;n++){
          const a=n*tau/4;
          city.box(ivory,x+Math.sin(a)*.92*r,y-.84,z+Math.cos(a)*.92*r,.032,1.84,.042,a);
        }
      }else{
        city.disc(0x446e56,x,y+.05,z,r*.79,r*.82,.07);
        city.shell(bronze,x,y+.09,z,r*.51,r*.33,r*.51);
      }
    }
  }
  GioEstate.batch(world,new T.CylinderGeometry(.87,1.12,1,10,1,true),
    new T.MeshLambertMaterial({map:facadeTex,fog:false}),facades);
  for(let i=0;i<106;i++){
    const x=rand()*42-21,z=-1-rand()*8.3,y=-2.3-rand()*4.9;
    const w=.32+rand()*1.15;
    city.box(0x58645e,x,(y-9)/2,z,w,y+9,w);
    city.box(i%2?bronze:ivory,x,y,z,w*1.15,.1,w*1.15);
    city.box(i%3?slate:0x487844,x,y+.09,z,w*.73,.11,w*.73);
  }
  for(let i=0;i<215;i++){
    const x=rand()*36-18,z=-1.45-rand()*10,r=.27+rand()*.79;
    const y=-3.35-rand()*3.5+Math.min(3.3,Math.max(0,Math.abs(x)-5)*.51);
    trees.push([x,y,z,r,r*1.4,r,[0x34553a,0x274b39,0x4c7645,0x578440][i%4]]);
  }
  GioEstate.batch(world,new T.IcosahedronGeometry(1,0),new T.MeshLambertMaterial({fog:false}),trees);

  // Both rails and all car bogies follow the same horizontal curve.
  function rail(x){return -6+1.36*Math.sin(x*.197)}
  function heading(x){return -Math.atan(.197*1.36*Math.cos(x*.197))}
  const path=new T.CatmullRomCurve3(Array.from({length:53},(_,i)=>new T.Vector3(i-26,-.26,rail(i-26))));
  city.add(new T.TubeGeometry(path,68,.2,6,false),slate);
  for(const d of [-1,1]){
    const curve=new T.CatmullRomCurve3(path.points.map(p=>new T.Vector3(p.x,-.14,p.z+d*.17)));
    city.add(new T.TubeGeometry(curve,68,.047,5,false),bronze);
    windows.add(new T.TubeGeometry(curve,68,.013,4,false),0x87f9ff,0,.043,d*.03);
  }
  for(let x=-24;x<=24;x+=4){
    city.disc(0x88795e,x,-4.7,rail(x),.15,.33,8.8,8);
    for(const d of [-1,1])city.add(new T.CylinderGeometry(.086,.127,1.81,6),bronze,x+d*.58,-.99,rail(x+d*.58),0,0,-d*.69);
  }
  // The rail continues behind these headlands at each end.
  for(const d of [-1,1]){
    city.shell(0x365849,d*23,-3,-3.26,5.3,6,2.52);
    city.shell(0x476242,d*20,-3.7,-2.54,3.76,5,1.42);
  }
  city.finish();windows.finish(lit);
  function carriage(end){
    const car=assembly();
    car.box(0x153547,0,.092,0,1.31,.31,.434);
    car.box(slate,0,.087,0,1.48,.25,.33);
    car.box(0xa58b58,0,-.016,0,1.35,.085,.45);
    car.box(0xb8ccce,0,.261,0,1.34,.07,.446);
    for(const d of [-1,1]){
      car.box(0x59c6c6,0,.044,.222*d,1.31,.026,.014);
      for(let i=-2;i<=2;i++){
        car.box(0x76b9c6,i*.239,.151,.22*d,.189,.108,.012);
        car.box(0xe9cb83,i*.239,.207,.226*d,.189,.013,.01);
      }
    }
    if(end){
      car.shell(0xd2c9a3,.61,.079,0,.535,.202,.225);
      car.shell(0x163541,.685,.169,0,.34,.117,.21);
      car.box(0x92faff,1.064,.081,0,.07,.034,.289);
    }
    return car.finish();
  }
  const front=carriage(true),middle=carriage(false),train=[front,middle];
  for(let i=2;i<6;i++){const m=(i===5?front:middle).clone();train.push(m);world.add(m)}

  // Original split-wing transports with a glazed cockpit and concentric lift fans.
  const hull=assembly(),jets=assembly();
  hull.shell(0x182936,0,0,0,1.18,.19,.33);
  hull.shell(0x437586,.41,.108,0,.5,.153,.233);
  hull.shell(0xb29866,.84,-.042,0,.39,.073,.209);
  for(const d of [-1,1]){
    const shape=new T.Shape();
    shape.moveTo(.68,.14);shape.lineTo(-.24,1.26);shape.lineTo(-1.21,1.45);
    shape.lineTo(-.56,.7);shape.lineTo(-1.14,.45);shape.lineTo(-.72,.11);shape.closePath();
    const wing=new T.ExtrudeGeometry(shape,{depth:.035,bevelSize:.026,bevelThickness:.021,bevelSegments:1});
    hull.add(wing,0x213641,0,0,0,d*Math.PI/2);
    hull.box(bronze,.19,.048,d*.745,1.35,.043,.046,d*.88);
    hull.shell(0x1b222b,-.54,.036,d*.65,.63,.141,.144);
    hull.disc(bronze,-.49,.045,d*1.03,.254,.254,.081,20);
    hull.disc(0x142535,-.49,.047,d*1.03,.22,.22,.096,20);
    jets.add(new T.TorusGeometry(.169,.022,5,20),0x77ebff,-.49,.1,d*1.03,Math.PI/2);
    jets.shell(0x55e6ff,-1.14,.04,d*.65,.12,.064,.085);
    jets.shell(0x97fcff,-.85,.06,d*1.33,.048,.025,.04);
  }
  const craft=hull.finish(),engines=jets.finish(lit);craft.add(engines);
  const ships=[craft,craft.clone(),craft.clone()];world.add(ships[1],ships[2]);
  const routes=[[-3.6,2.62,-8,1.02,1],[7,3.96,-12,.81,-1],[9.2,3.33,-13,.58,-1]];
  let time=0;
  function animate(dt){
    time+=dt;
    train.forEach((car,i)=>{
      const x=((time*3.45+27-i*1.405)%54)-27;
      car.position.set(x,0,rail(x));car.rotation.y=heading(x)+(i===5?Math.PI:0);
    });
    ships.forEach((ship,i)=>{
      const [start,y,z,size,dir]=routes[i],phase=time*(i?.112:.155)+Math.asin(start/21);
      const angle=phase*dir+Math.asin(start/21)*(1-dir);
      const x=21*Math.sin(angle),slope=Math.cos(angle)*dir;
      ship.position.set(x,y+.49*Math.sin(time*.43+i),z+1.2*Math.cos(angle));
      ship.scale.setScalar(size);
      ship.rotation.set(.45+.16*Math.sin(phase),Math.atan2(.057*Math.sin(angle)*dir,slope),.07*Math.cos(time*.43+i),'YXZ');
    });
  }
  animate(0);
  return {world,train,ships,animate};
};
