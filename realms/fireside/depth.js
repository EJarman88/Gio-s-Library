/* Project the photographic environment on a fixed, meter-scale local room shell.
   The origin remains fixed while the headset moves; only head pose changes. */
window.GioPhotoDepth=function(THREE,scene) {
 const group=new THREE.Group();scene.add(group);
 const origin={value:new THREE.Vector3(0,1.25,0)},yaw={value:0};
 const material=new THREE.MeshBasicMaterial({color:0xffffff,side:THREE.DoubleSide});
 material.onBeforeCompile=shader=>{
   shader.uniforms.gioOrigin=origin;shader.uniforms.gioYaw=yaw;
   shader.vertexShader='varying vec3 gioWorld;\n'+shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\ngioWorld=(modelMatrix*vec4(position,1.0)).xyz;');
   shader.fragmentShader='uniform vec3 gioOrigin; uniform float gioYaw; varying vec3 gioWorld;\n'+shader.fragmentShader.replace('#include <map_fragment>',`
   #ifdef USE_MAP
     vec3 v=gioWorld-gioOrigin;
     float cs=cos(gioYaw),sn=sin(gioYaw);
     vec3 d=normalize(vec3(cs*v.x-sn*v.z,v.y,sn*v.x+cs*v.z));
     vec2 uv=vec2(fract(1.0-atan(d.x,d.z)/6.28318530718),0.5+asin(clamp(d.y,-1.0,1.0))/3.14159265359);
     vec4 texelColor=texture2D(map,uv);
     texelColor=mapTexelToLinear(texelColor);
     diffuseColor*=texelColor;
   #endif`);
 };
 function box(w,h,d,x,y,z,parent){let m=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),material);m.position.set(x,y,z);parent.add(m);return m;}
 const shell=new THREE.Group();group.add(shell);box(8,3.4,8,0,1.7,-1,shell);
 const relief=new THREE.Group();shell.add(relief);
 for(const x of [-2.65,2.65])box(2.05,2.72,.36,x,1.36,-4.76,relief);
 // A shallow mantel relief; the photographic details remain on the surface.
 box(2.05,.22,.30,0,1.53,-4.68,relief);
 const ground=new THREE.Mesh(new THREE.PlaneGeometry(44,44,1,1),material);ground.rotation.x=-Math.PI/2;ground.position.y=.005;group.add(ground);
 group.visible=false;
 return {
  group,material,
  setTexture(tex){material.map=tex;material.needsUpdate=true},
  setMood(color){material.color.setHex(color)},
  select(id){const inside=id==='fire'||id==='rain';shell.visible=inside;relief.visible=id==='fire';ground.visible=!inside},
  setAnchor(x,y,z,a){group.position.set(x,0,z);group.rotation.y=a;origin.value.set(x,y,z);yaw.value=a;},
 };
};
