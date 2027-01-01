// North extension of the study hall. Coordinates are local to the upper floor.
window.buildVoicesWing=function(parent,pickables,display,texture,browse){
  const blocks=[],inlay=[],gold=0xe6ac52,ink=0x17162b,teal=0x165465,plum=0x402551;
  const box=(x,y,z,w,h,d,col)=>blocks.push([x,y,z,w,h,d,col]);
  const light=(x,y,z,w,h,d,col)=>inlay.push([x,y,z,w,h,d,col]);
  function panel(w,h,x,y,z,ry,map){
    const m=new THREE.Mesh(new THREE.PlaneGeometry(w,h),new THREE.MeshBasicMaterial({map}));
    m.position.set(x,y,z);m.rotation.y=ry;parent.add(m);return m;
  }
  function label(title,sub){
    return texture(1024,192,(g,w,h)=>{
      g.fillStyle='#131126';g.fillRect(0,0,w,h);
      g.strokeStyle='#eeba63';g.lineWidth=5;g.strokeRect(8,8,w-16,h-16);
      g.textAlign='center';g.fillStyle='#ffe0a0';g.font='bold 73px Georgia';g.fillText(title,w/2,94,936);
      g.font='bold 30px sans-serif';g.fillStyle='#73eada';g.fillText(sub,w/2,153,950);
    });
  }
  const sign=label('Black Authors Wing','POETRY     ◆     MEMORY     ◆     FUTURES');
  panel(4.35,.82,0,3.05,-5.86,0,sign);
  panel(4.3,.81,0,3.06,-6.14,Math.PI,label('Study Hall','GAMES     ◆     STAIRS     ◆     LIBRARY'));
  box(0,-.085,-11,12,.17,10,ink);box(0,3.83,-11,12,.26,10,ink);
  const city=texture(1536,512,(g,w,h)=>{
    const sky=g.createLinearGradient(0,0,0,h);
    ['#181435','#653884','#db7785','#ffce7b'].forEach((c,i)=>sky.addColorStop(i/3,c));
    g.fillStyle=sky;g.fillRect(0,0,w,h);
    g.fillStyle='#ffe6aa';g.beginPath();g.arc(768,225,107,0,Math.PI*2);g.fill();
    for(let i=1;i<195;i++)g.fillRect(i*641%w,i*271%170,2,2);
    for(let j=0;j<3;j++)for(let i=0;i<30;i++){
      const x=i*54-30+j*14,y=235+j*75+Math.sin(i*73+j)*68+Math.cos(i*11)*41;
      g.fillStyle=['#68426e','#37284f','#1c1839'][j];
      g.beginPath();g.moveTo(x-37,h);g.lineTo(x-19,y+31);g.lineTo(x,y-24);
      g.lineTo(x+18,y+31);g.lineTo(x+36,h);g.fill();
      g.fillRect(x-1,y-49,2,58);
      g.fillStyle=j===1?'#ffc369':'#69dbdc';
      for(let k=y+35;k<h;k+=13)g.fillRect(x-10,k,20,2);
    }
  });
  panel(12,3.7,0,1.85,-15.99,0,city);
  panel(5,.94,0,3.04,-15.76,0,sign);
  // A low octagonal catalogue is visible even in the narrow portrait field of view.
  for(const [top,bottom,height,y,color] of [[1.23,1.38,.16,.08,teal],[.82,1.15,.84,.58,ink],[1.12,.85,.17,1.07,gold]]){
    const base=new THREE.Mesh(new THREE.CylinderGeometry(top,bottom,height,8),new THREE.MeshLambertMaterial({color}));
    base.position.set(0,y,-13.9);parent.add(base);
  }
  const directory=panel(2.62,.78,0,1.57,-13.4,0,texture(896,270,(g,w,h)=>{
    g.fillStyle='#112937';g.fillRect(0,0,w,h);
    g.lineWidth=7;g.strokeStyle='#6df5e5';g.strokeRect(6,6,w-12,h-12);
    g.textAlign='center';g.fillStyle='#ffdc94';g.font='bold 82px Georgia';g.fillText('Meet the writers',448,119);
    g.fillStyle='#b4fff7';g.font='bold 38px sans-serif';g.fillText('OPEN THE COLLECTION   →',448,207);
  }));
  directory.userData={kind:'spot',fn:browse};pickables.push(directory);
  for(const s of [-1,1]){
    box(4.1*s,1.85,-6.04,3.8,3.7,.09,plum);
    box(2.04*s,1.85,-6,.32,3.7,.38,ink);
    light(1.87*s,1.85,-6,.04,3.7,.4,0x68ffed);
    box(6*s,1.85,-11,.12,3.7,10,plum);
    for(const x of [1.62,1.73,4.49])light(x*s,.008,-11,.028,.012,9.95,x===1.73?0x50dcd4:gold);
    for(const x of [1.85,3.81,5.8])box(x*s,1.85,-15.9,.086,3.7,.13,gold);
    for(let j=0;j<=4;j++){
      const z=-6.39-j*2.3;
      box(5.53*s,1.84,z,.83,3.68,.16,ink);
      light(5.1*s,1.85,z,.025,3.7,.061,j%2?gold:0x54dfdb);
      box(s*2.61,3.57,z,5.22,.24,.16,teal);
      light(s*2.61,3.43,z,5.22,.025,.057,gold);
      if(j===4)continue;
      const title=VOICES[(s===-1?0:4)+j],mid=z-1.15;
      for(const y of [.23,.72,1.13,2.21,2.66,3.1]){
        box(s*5.58,y,mid,.8,.065,2.18,ink);
        light(s*5.17,y,mid,.02,.018,2.16,gold);
        if(y===1.13||y===3.1)continue;
        for(let k=0;k<22;k++){
          const h=.28+.1*Math.abs(Math.sin(k*7+j+y));
          box(s*5.54,y+.035+h/2,mid-1+k*.095,.44,h,.083,[gold,teal,0x994676,0x6ab0a2,0x944134][(k*7+j)%5]);
        }
      }
      const ry=-s*Math.PI/2;
      panel(2.09,.39,s*5.15,1.99,mid,ry,label(title.author,j<2&&s>0?'FUTURES':s>0?'MEMORY':'POETRY'));
      display(parent,title,5.18*s,1.475,mid,ry,.6);
    }
  }
  for(let j=0;j<4;j++){
    const z=-7.54-j*2.3;
    const ring=new THREE.Mesh(new THREE.TorusGeometry(.79,.034,6,8),new THREE.MeshBasicMaterial({color:j%2?gold:0x6ff5de}));
    ring.rotation.x=Math.PI/2;ring.position.set(0,3.44,z);parent.add(ring);
    const tile=ring.clone();tile.scale.setScalar(.77);tile.position.y=.03;if(j<3)parent.add(tile);
  }
  GioEstate.batch(parent,new THREE.BoxGeometry(),new THREE.MeshLambertMaterial(),blocks);
  GioEstate.batch(parent,new THREE.BoxGeometry(),new THREE.MeshBasicMaterial(),inlay);
};
