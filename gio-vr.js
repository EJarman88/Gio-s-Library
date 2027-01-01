/* Shared Quest locomotion and world-space controller menu. */
(function(){
  let scale=1;
  function pace(value){
    if([1,.65,.45].includes(value)){
      scale=value;
      try{localStorage.setItem('gioVRPace',String(value))}catch(_){}
    }
    return scale;
  }
  try{const saved=Number(localStorage.getItem('gioVRPace'));if([1,.65,.45].includes(saved))scale=saved}catch(_){}
  function movement(session, state, dt, speedScale){
    var right=0,left=0,turn=0;
    Array.from(session?session.inputSources:[]).forEach(function(src){
      var gp=src.gamepad;if(!gp)return;
      var a=gp.axes||[],x=a.length>=4?a[2]:a[0],y=a.length>=4?a[3]:a[1];
      function dead(v){return Math.abs(v||0)<.22?0:Math.sign(v)*(Math.abs(v)-.22)/.78;}
      if(src.handedness==='right'){right=-dead(y);turn=x||0;}
      if(src.handedness==='left')left=-dead(y);
    });
    var target=(left?left*2.6:right*1.35)*(speedScale||1)*scale;
    // Ease acceleration but stop promptly when released. No artificial head rotation.
    state.speed=(state.speed||0)+(target-(state.speed||0))*(1-Math.exp(-dt*(target?7:16)));
    if(Math.abs(state.speed)<.015)state.speed=0;
    var snap=0;if(Math.abs(turn)<.3)state.snap=false;
    else if(!state.snap&&Math.abs(turn)>.78){state.snap=true;snap=-Math.sign(turn)*Math.PI/6;}
    return {speed:state.speed,snap:snap};
  }
  function panel(rig,renderer,camera){
    var cv=document.createElement('canvas');cv.width=960;cv.height=780;
    var c=cv.getContext('2d'),tex=new THREE.CanvasTexture(cv);
    tex.minFilter=THREE.LinearFilter;
    var mesh=new THREE.Mesh(new THREE.PlaneGeometry(1.48,1.2),new THREE.MeshBasicMaterial({map:tex,depthTest:false,transparent:false,side:THREE.DoubleSide}));
    mesh.renderOrder=1000;mesh.visible=false;rig.add(mesh);
    var items=[],hits=[],page=0,key='',title='',subtitle='';
    function draw(){
      c.fillStyle='#182e35';c.fillRect(0,0,960,780);c.strokeStyle='#daba7e';c.lineWidth=6;c.strokeRect(12,12,936,756);
      c.fillStyle='#f9eac9';c.font='bold 42px Georgia';c.fillText(title.slice(0,40),42,68,875);
      c.font='24px sans-serif';c.fillStyle='#e4eae8';c.fillText(subtitle.slice(0,75),42,105,875);
      hits=[];
      function button(x,y,w,h,label,fn){c.fillStyle='#375b60';c.fillRect(x,y,w,h);c.strokeStyle='#8ea9a8';c.lineWidth=2;c.strokeRect(x,y,w,h);c.font='bold 30px sans-serif';c.fillStyle='#fff8e5';c.fillText(label.slice(0,75),x+17,y+h/2+11,w-32);hits.push({x:x,y:y,w:w,h:h,fn:fn});}
      var count=6, pages=Math.max(1,Math.ceil(items.length/count));page=Math.min(page,pages-1);
      items.slice(page*count,page*count+count).forEach(function(item,i){button(42,130+i*85,876,70,item.label,item.fn);});
      if(page>0)button(42,674,260,62,'‹ Previous',function(){page--;draw();});
      if(page<pages-1)button(658,674,260,62,'Next ›',function(){page++;draw();});
      c.font='24px sans-serif';c.fillStyle='#e4eae8';c.textAlign='center';c.fillText((page+1)+' / '+pages,480,714);c.textAlign='left';tex.needsUpdate=true;
    }
    function place(){
      var head=renderer.xr.getCamera(camera);
      var p=new THREE.Vector3(),q=new THREE.Quaternion(),e=new THREE.Euler(0,0,0,'YXZ');
      p.setFromMatrixPosition(head.matrixWorld);q.setFromRotationMatrix(head.matrixWorld);e.setFromQuaternion(q);
      p.add(new THREE.Vector3(-Math.sin(e.y)*1.65,-.06,-Math.cos(e.y)*1.65));rig.updateWorldMatrix(true,false);rig.worldToLocal(p);
      mesh.position.copy(p);mesh.rotation.set(0,e.y-rig.rotation.y,0);mesh.updateMatrixWorld(true);
    }
    return {mesh:mesh,show:function(k,t,s,list){if(k===key&&mesh.visible)return;var was=mesh.visible;key=k;title=t;subtitle=s;items=list;page=0;mesh.visible=true;if(!was)place();draw();},hide:function(){mesh.visible=false;key='';},recenter:place,hit:function(ray){if(!mesh.visible)return false;var h=ray.intersectObject(mesh)[0];if(!h||!h.uv)return false;var x=h.uv.x*960,y=(1-h.uv.y)*780;var b=hits.find(function(a){return x>=a.x&&x<=a.x+a.w&&y>=a.y&&y<=a.y+a.h;});if(b)b.fn();return true;}};
  }
  window.GioVR={pace:pace,movement:movement,panel:panel};
})();
