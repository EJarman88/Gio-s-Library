// Rotate the room around the seat. Keep the book and tracked devices in reference space.
window.seatedReader=function(book,anchor){
  const seat=new THREE.Vector3(),origin=new THREE.Vector3(),forward=new THREE.Vector3();
  let ready=false,locked=false,clicked=false,yaw=0,distance=1.25;
  function place(){
    book.position.copy(origin).addScaledVector(forward,distance);
    book.lookAt(origin);
    book.updateMatrixWorld(true);
  }
  function center(pose){
    const {position,orientation}=pose.transform;
    forward.set(0,0,-1).applyQuaternion(orientation);
    forward.y=0;
    if(forward.lengthSq()<.001)forward.set(-Math.sin(yaw),0,-Math.cos(yaw));
    forward.normalize();
    origin.copy(position);origin.y-=.12;
    distance=1.25;
    if(!ready){
      seat.copy(position);
      yaw=Math.atan2(-forward.x,-forward.z);
      anchor(seat.x,seat.y,seat.z,yaw);
      ready=true;
    }
    place();book.visible=true;
  }
  return function update(frame,space,dt){
    if(!space||!frame)return;
    if(!ready){
      const pose=frame.getViewerPose(space);
      if(!pose)return;
      center(pose);
    }
    let pad;
    for(const source of frame.session.inputSources){
      if(source.handedness==='right'&&source.gamepad){pad=source.gamepad;break}
    }
    if(!pad){locked=clicked=false;return}
    const axes=pad.axes,i=axes.length>=4?2:0,x=axes[i]||0,y=axes[i+1]||0;
    const press=!!pad.buttons?.[3]?.pressed;
    if(press&&!clicked){
      const pose=frame.getViewerPose(space);
      if(pose)center(pose);
      locked=true;
    }
    clicked=press;
    if(press)return;
    if(Math.max(Math.abs(x),Math.abs(y))<.28)locked=false;
    if(locked)return;
    if(Math.abs(x)>.67&&Math.abs(x)>Math.abs(y)){
      locked=true;
      yaw+=Math.sign(x)*Math.PI/6;
      anchor(seat.x,seat.y,seat.z,yaw);
    }else if(Math.abs(y)>.25&&Math.abs(y)>Math.abs(x)){
      const speed=Math.sign(y)*(Math.abs(y)-.25)/.75;
      const next=Math.max(.88,Math.min(1.65,distance-speed*.62*dt));
      if(next!==distance){distance=next;place()}
    }
  };
};
