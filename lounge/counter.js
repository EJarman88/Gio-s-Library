// Shared counter geometry and character for standalone and estate lounge.
export function buildCounter(T,scene){
  const counter=new T.Group();counter.position.set(5.5,0,5);scene.add(counter);
  const wood=0x613327,trim=0xd8a456,teal=0x124949;
  function mesh(parent,g,color,x,y,z){
    const m=new T.Mesh(g,new T.MeshLambertMaterial({color}));
    m.material.color.convertSRGBToLinear();
    m.position.set(x,y,z);parent.add(m);return m;
  }
  const box=(w,h,d,color,x,y,z)=>mesh(counter,new T.BoxGeometry(w,h,d),color,x,y,z);
  const cyl=(parent,a,b,h,color,x,y,z)=>mesh(parent,new T.CylinderGeometry(a,b,h,24),color,x,y,z);
  scene.add(new T.HemisphereLight(0xffebcd,0xb9b5e1,.72));
  const lamp=new T.DirectionalLight(0xffe1bc,.88);lamp.position.set(-2,4,3);scene.add(lamp);
  box(9,5,.2,teal,0,1,-1.5);
  for(let j=-8;j<=8;j++)box(.024,4,.025,trim,j*.45,1.5,-1.38);
  for(const side of [-1,1]){
    for(const h of [1.06,1.62,2.18]){
      box(2,.065,.34,wood,side*1.95,h,-1.17);
      box(2,.018,.02,trim,side*1.95,h,-.99);
      for(let j=0;j<6;j++){
        const x=side*(1.2+.3*j),color=[0xa03554,0xf39e31,0x398474][j%3];
        cyl(counter,.074,.08,.26,color,x,h+.165,-1.16);
        cyl(counter,.032,.07,.085,color,x,h+.33,-1.16);
        cyl(counter,.035,.035,.065,trim,x,h+.4,-1.16);
        cyl(counter,.08,.081,.1,0xffdea4,x,h+.17,-1.16);
      }
    }
    cyl(counter,.012,.012,1,trim,side*1.44,2.72,.12);
    cyl(counter,.065,.24,.22,trim,side*1.44,2.19,.12);
    mesh(counter,new T.SphereGeometry(.105,16,12),0xffda81,side*1.44,2.07,.12).material.emissive.setHex(0xffad43);
  }
  box(6,.96,.9,wood,0,.4,.63);
  box(6,.09,1,0x292437,0,.905,.63);
  for(let j=-10;j<=10;j++)box(.028,.82,.03,trim,j*.2,.42,1.09);
  box(6,.04,.05,trim,0,.82,1.1);
  box(.69,.03,.53,0xb5acab,-1.17,.959,.66);
  box(.61,.036,.45,0x152432,-1.17,.96,.66);
  // Batch the fixed shelving and bottles by shape and color.
  const groups=new Map();
  for(const m of counter.children.filter(m=>m.isMesh)){
    const key=JSON.stringify(m.geometry.parameters)+m.material.color.getHexString();
    if(!groups.has(key))groups.set(key,[]);
    groups.get(key).push(m);
  }
  for(const group of groups.values()){
    if(group.length<2)continue;
    const mesh=new T.InstancedMesh(group[0].geometry,group[0].material,group.length);
    group.forEach((m,i)=>{m.updateMatrix();mesh.setMatrixAt(i,m.matrix);counter.remove(m)});
    counter.add(mesh);
  }
  // Retain the family gallery around the bar, including the Gio portrait.
  if(window.GioFamilyFrames){
    GioFamilyFrames.mount(T,counter,5,[-.64,2.10,-1.34],0,.50,.55,{frame:0x562b34,trim:0xc99452});
    GioFamilyFrames.mount(T,counter,'storyteller',[0,2.12,-1.34],0,.50,.66,{frame:0x562b34,trim:0xc99452});
    GioFamilyFrames.mount(T,counter,0,[.64,2.10,-1.34],0,.50,.55,{frame:0x562b34,trim:0xc99452});
  }
  // Bar stools, brass foot rail and a serving station — keep customer aisle clear.
  for(let i=0;i<4;i++){const x=-2.4+i*.70;cyl(counter,.045,.075,.55,trim,x,.30,1.50);cyl(counter,.26,.26,.12,0x733d35,x,.62,1.50)}
  box(5.6,.06,.08,trim,0,.29,1.14);
  const cloth=box(.28,.028,.18,0xffedcf,0,.97,.35);
  const actor=new T.Group();counter.add(actor);
  let rig;
  if(T.GLTFLoader)new T.GLTFLoader().load('/models/gio.glb',g=>{
    if(!actor.parent)return;rig=attachGioRig({root:actor},g);rig.dress('manager');rig.play('wave');
  },undefined,()=>{});
  const cup=new T.Group();counter.add(cup);
  const glass=cyl(cup,.113,.079,.32,0xd3ffff,0,.16,0);
  Object.assign(glass.material,{transparent:true,opacity:.25,depthWrite:false});
  const juice=cyl(cup,.104,.075,.29,0xffac22,0,.15,0);
  cyl(cup,.081,.081,.018,trim,0,.009,0);
  cyl(cup,.009,.009,.34,0xffe4af,.03,.28,0).rotation.z=-.32;
  cyl(cup,.065,.065,.019,0xbedb42,-.081,.31,0).rotation.x=1.57;
  return {counter,cup,juice,actor,cloth,get rig(){return rig}};
}
