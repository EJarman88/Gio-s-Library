/* Test window apertures, scene geometry and row preservation without WebGL. */
'use strict';
const assert=require('node:assert/strict'), path=require('node:path'),fs=require('node:fs'),vm=require('node:vm');
const root=path.resolve(__dirname,'..'),T=require(path.join(root,'realms/fireside/vendor/three.min.js'));
const ctx={window:{},THREE:T,GioEstate:{batch(parent,geo,mat,items){
 const group=new T.InstancedMesh(geo,mat,items.length),obj=new T.Object3D();
 items.forEach(([x,y,z,w,h,d,c],i)=>{obj.position.set(x,y,z);obj.scale.set(w,h,d);obj.updateMatrix();group.setMatrixAt(i,obj.matrix);group.setColorAt(i,new T.Color(c))});parent.add(group);
}}};
T.TextureLoader.prototype.load=function(src,onLoad){assert.ok(fs.existsSync(path.join(root,src)),src);const t=new T.Texture();onLoad(t);return t};
vm.runInNewContext(fs.readFileSync(path.join(root,'theme-windows.js'),'utf8'),ctx);
const W=ctx.window.GioThemeWindows;
const cases=[...Array.from({length:10},(_,i)=>({id:'d'+i,wall:'back',x:(i-4.5)*1.5,z:-5.79,rot:0,w:1.4})),
 ...Array.from({length:3},(_,i)=>({id:'f'+(i+1),wall:'left',x:-7.79,z:(i-1)*3.4,rot:Math.PI/2,w:2.2})),
 ...Array.from({length:3},(_,i)=>({id:'c'+(i+1),wall:'right',x:7.79,z:(i-1)*3.4,rot:-Math.PI/2,w:2.2}))];
const scene=new T.Scene(),mat=new T.MeshBasicMaterial({side:T.DoubleSide});
const walls={back:W.wall(T,scene,mat,cases,'back',16,0,-6,0),left:W.wall(T,scene,mat,cases,'left',12,-8,0,Math.PI/2),right:W.wall(T,scene,mat,cases,'right',12,8,0,-Math.PI/2)};
scene.updateMatrixWorld(true);assert.equal(Object.keys(W.themes).length,7);
for(const c of cases.filter(c=>W.themes[c.id])){
 const center=new T.Vector3(c.x,(W.low+W.high)/2,c.z),inward=new T.Vector3(Math.sin(c.rot),0,Math.cos(c.rot));
 const ray=new T.Raycaster(center.clone().addScaledVector(inward,2),inward.clone().negate());
 assert.equal(ray.intersectObject(walls[c.wall],true).length,0,'open center '+c.id);
 ray.ray.origin.y=.7;assert.ok(ray.intersectObject(walls[c.wall],true).length,'solid cabinet wall '+c.id);
 const parent=new T.Group();const g=W.mount(T,parent,c,()=>new T.Texture());assert.ok(g.children.length>10);assert.ok(g.children.some(m=>m.isInstancedMesh));assert.ok(g.children.some(m=>m.position.z<-1.4));
}
assert.equal(W.rows.length,4);assert.ok(W.rows[1]+.42<W.low);assert.ok(W.rows[2]>W.high);assert.ok(W.rows[3]+.42<3.24);
console.log('Seven themed windows: apertures, solid lower walls, 3D scenery, texture paths, four shelf rows verified.');
