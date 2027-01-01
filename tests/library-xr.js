// Injected only into a local test page by library-xr.py.
window.exercise=function(){
  renderer.setAnimationLoop(null);
  const xr=renderer.xr,src=['right','left'].map(handedness=>({handedness,gamepad:{buttons:[{pressed:false},{pressed:false}],axes:[0,0,0,0]}}));
  const session={inputSources:src};
  xr.isPresenting=true;xr.getSession=()=>session;xr.getCamera=()=>camera;
  camera.position.set(0,1.6,0);camera.rotation.set(0,0,0);
  vrRig.position.set(0,16,-7);vrRig.rotation.y=0;scene.updateMatrixWorld(true);
  const assert=(pass,msg)=>{if(!pass)throw Error(msg)};
  for(let i=0;i<2;i++){
    const ctrl=xr.getController(i),book=volumes.find(o=>o.userData.volume.t===(i?'Dreams':'Seeds of Tomorrow'));
    ctrl.visible=true;pollHands();
    function aim(target,y=0){
      scene.updateMatrixWorld(true);
      ctrl.matrix.makeTranslation(0,y,1).premultiply(target.matrixWorld).premultiply(vrRig.matrixWorld.clone().invert());
      ctrl.matrixWorldNeedsUpdate=true;ctrl.updateWorldMatrix(true,true);
    }
    function press(j){
      src[i].gamepad.buttons[j].pressed=true;pollHands();
      ctrl.dispatchEvent({type:j?'squeezestart':'selectstart',data:src[i]});
      src[i].gamepad.buttons[j].pressed=false;pollHands();
      vrCarry();vrTextMenu();
    }
    aim(book);aimLibrary(vrLines[i]);press(1);
    assert(HELD===book.userData.volume&&!book.visible,'failed grip '+i);
    assert(vrBookMeshes[i].visible&&!vrBookMeshes[1-i].visible,'wrong hand');
    press(0);assert(vrMenu.mesh.visible,'menu missing');
    aim(vrMenu.mesh,(.5-165/780)*1.2);press(0);
    assert(vrPages&&vrPages.length>1,'no pages');
    press(1);assert(!HELD&&book.visible&&!vrMenu.mesh.visible,'release');
    aim(book);press(0);assert(HELD&&vrMenu.mesh.visible,'trigger pickup');press(1);
  }
  for(let z=-4;z>=-11;z-=.25)assert(!blocked2(0,z),'wing entrance blocked');
  assert(blocked2(4,-6)&&blocked2(5,-11)&&blocked2(-3,-10.9)&&!blocked2(0,-15.5),'missing wing collision');
  lvl=1;walk.x=0;walk.z=2;vrRig.position.set(0,0,2);
  const ctrl=xr.getController(0);
  npcs[0].root.position.set(-6.75,0,-4.7);
  scene.updateMatrixWorld(true);
  ctrl.matrix.makeTranslation(-6.75,1.45,-5);ctrl.matrixWorldNeedsUpdate=true;
  ctrl.dispatchEvent({type:'selectstart',data:src[0]});
  assert(S.case?.id==='d0'&&vrMenu.mesh.visible,JSON.stringify([S.case?.id,vrMenu.mesh.visible,vrTarget()?.object.userData.kind,ctrl.matrixWorld.elements.slice(12),HELD?.t,document.getElementById('sheet').className]));
  closeSheet();vrMenu.hide();
  src[0].gamepad.axes[2]=1;
  vrWalk(.1);
  assert(walk.x>0&&Math.abs(walk.z-2)<.001,'right strafe');
  src[0].gamepad.axes[2]=0;src[1].gamepad.axes[2]=-1;
  vrWalk(.1);vrWalk(.1);
  assert(walk.x<0,'left strafe');
  return 'both controllers passed';
};
