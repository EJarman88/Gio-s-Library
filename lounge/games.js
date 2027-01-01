export function games(){
  const $=id=>document.getElementById(id), canvas=document.querySelector('#table canvas'),c=canvas.getContext('2d');
  const tabs=[...document.querySelectorAll('nav button')];
  const cream='#ffe8c2',gold='#e2a95f',ink='#141522',red='#ce4557',green='#16836b';
  const dist=Math.hypot, clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
  function rect(x,y,w,h,color){c.fillStyle=color;c.fillRect(x,y,w,h)}
  function dot(x,y,r,color){c.beginPath();c.arc(x,y,r,0,Math.PI*2);c.fillStyle=color;c.fill()}
  function label(x,y,s,size=20){c.fillStyle=cream;c.font=size+'px Georgia';c.textAlign='center';c.fillText(s,x,y)}
  function score(s){$('score').textContent=s}
  let mode,frame,down,x,y,step;
  function start(i){
    cancelAnimationFrame(frame);
    down=false;
    mode=i;
    tabs.forEach((t,j)=>t.setAttribute('aria-pressed',i===j-1));
    $('stage').hidden=i!==3;
    $('table').hidden=i===3||i===-1;
    $('bar').hidden=i!==-1;
    if(i===-1)return;
    if(i===3)return;
    x=420;y=230;
    step=[pool,pong,darts][i]();
    let last=performance.now(),acc=0;
    function tick(now){
      acc+=Math.min(50,now-last);last=now;
      while(acc>=1000/120){step.move();acc-=1000/120}
      step.draw();
      frame=requestAnimationFrame(tick);
    }
    tick(last);
  }
  tabs.forEach((t,i)=>t.onclick=()=>start(i-1));
  $('reset').onclick=()=>start(mode);
  function aim(e){
    const r=canvas.getBoundingClientRect();
    x=(e.clientX-r.left)*840/r.width;y=(e.clientY-r.top)*460/r.height;
  }
  canvas.onpointermove=aim;
  canvas.onpointerdown=e=>{aim(e);canvas.setPointerCapture(e.pointerId);down=true;step.press?.()};
  canvas.onpointerup=e=>{aim(e);if(down)step.release?.();down=false};
  canvas.onpointercancel=()=>down=false;
  function pool(){
    $('help').textContent='Aim anywhere toward a pocket and release. The farther from the white ball, the harder the shot. Clear six in as few shots as possible.';
    const holes=[30,420,810].flatMap(a=>[30,430].map(b=>[a,b]));
    const balls=[];
    function ball(x,y,color){const b={x,y,color,u:0,v:0};balls.push(b);return b}
    const cue=ball(200,230,'#fffaf0');
    for(let i=0;i<3;i++)for(let j=0;j<=i;j++)ball(585+i*25,230+(j-i/2)*28,[gold,red,'#3572db'][i]);
    let shots=0,moving=false;
    const update=()=>score(balls.length===1?'Cleared in '+shots+' shots':(7-balls.length)+' / 6 pocketed · '+shots+(shots===1?' shot':' shots'));
    update();
    return {
      release(){
        const d=dist(x-cue.x,y-cue.y);
        if(moving||balls.length===1||d<10)return;
        const power=Math.min(.031,9/d);
        cue.u=(x-cue.x)*power;cue.v=(y-cue.y)*power;moving=true;shots++;update();
      },
      move(){
        if(!moving)return;
        for(const b of [...balls]){
          if(b.off)continue;
          b.x+=b.u;b.y+=b.v;
          if(holes.some(([a,d])=>dist(a-b.x,d-b.y)<25)){
            if(b===cue){b.off=true;b.u=b.v=0}
            else balls.splice(balls.indexOf(b),1);
            update();continue;
          }
          if(b.x<43||b.x>797)b.u*=-.91;
          if(b.y<43||b.y>417)b.v*=-.91;
          b.x=clamp(b.x,43,797);b.y=clamp(b.y,43,417);
          b.u*=.991;b.v*=.991;
        }
        for(const [i,a] of balls.entries())for(const b of balls.slice(i+1)){
          const dx=b.x-a.x,dy=b.y-a.y,d=dist(dx,dy);
          if(a.off||b.off||!d||d>=26)continue;
          const nx=dx/d,ny=dy/d,k=Math.max(0,(a.u-b.u)*nx+(a.v-b.v)*ny);
          for(const [p,s] of [[a,-1],[b,1]]){
            p.u+=s*k*nx;p.v+=s*k*ny;p.x+=s*(26-d)*nx/2;p.y+=s*(26-d)*ny/2;
          }
        }
        moving=balls.some(b=>dist(b.u,b.v)>.06);
        if(!moving){
          for(const b of balls)b.u=b.v=0;
          if(cue.off){
            cue.off=false;cue.x=200;
            for(let j=0;j<12;j++){cue.y=230+(j%2?-1:1)*Math.ceil(j/2)*30;if(!balls.slice(1).some(b=>dist(b.x-200,b.y-cue.y)<27))break}
          }
        }
      },
      draw(){
        rect(0,0,840,460,'#673824');rect(13,13,814,434,gold);rect(16,16,808,428,'#074037');rect(30,30,780,400,green);
        for(const [a,b] of holes){dot(a,b,24,gold);dot(a,b,21,ink)}
        if(!moving&&down){c.strokeStyle=cream;c.beginPath();c.moveTo(cue.x,cue.y);c.lineTo(x,y);c.stroke()}
        for(const b of balls)if(!b.off){dot(b.x+2,b.y+3,14,'#0005');dot(b.x,b.y,13,b.color);dot(b.x-4,b.y-5,4,'#fff9')}
      }
    };
  }
  function pong(){
    $('help').textContent='Tap to serve. Move up and down on the table to control the left paddle. First to seven wins.';
    let a=0,b=0,bx=420,by=230,u=0,v=0,ai=230;
    function update(){score('You '+a+'  ·  '+b+' Gio'+(Math.max(a,b)===7?(a>b?'  • You win!':'  • Gio wins') : u?'':'  • Tap to serve'))}
    update();
    return {
      press(){if(!u&&Math.max(a,b)<7){u=-4;v=Math.random()*5-2.5;update()}},
      move(){
        y=clamp(y,58,402);ai=clamp(ai+clamp(by-ai,-2.5,2.5),58,402);
        bx+=u;by+=v;if(by<20||by>440)v=-v;
        if((u<0&&bx<=53&&bx>38&&Math.abs(by-y)<58)||(u>0&&bx>=787&&bx<802&&Math.abs(by-ai)<58)){
          v=(by-(u<0?y:ai))*.104;u=-clamp(u*1.07,-8,8);
        }
        if(bx<0||bx>840){if(bx<0)b++;else a++;u=v=0;bx=420;by=230;update()}
      },
      draw(){
        rect(0,0,840,460,cream);rect(7,7,826,446,'#1a536a');rect(7,229,826,2,cream);
        for(let j=10;j<450;j+=16)rect(417,j,6,10,cream);
        rect(30,y-50,14,100,gold);rect(796,ai-50,14,100,red);dot(bx,by,10,cream);
      }
    };
  }
  function darts(){
    $('help').textContent='Hold to aim. Release when the moving gold sight crosses your target. Nine darts. Outer band doubles, inner band triples.';
    const nums=[20,1,18,4,13,6,10,15,2,17,3,19,7,16,8,11,14,9,12,5],arc=Math.PI/10,hits=[];
    let t=0,sum=0;
    const sight=()=>[x+28*Math.sin(t),y+27*Math.cos(t*1.42)];
    score('Nine darts · 0 points');
    return {
      move(){t+=.026},
      release(){
        if(hits.length>=9)return;
        const [a,b]=sight(),dx=a-420,dy=b-230,r=dist(dx,dy);
        const n=nums[(Math.round(Math.atan2(dx,-dy)/arc)+20)%20];
        const points=r>186?0:r<10?50:r<23?25:n*(r>=171?2:r>=98&&r<113?3:1);
        hits.push([a,b]);sum+=points;score((hits.length===9?'Final':hits.length+' / 9')+' · '+sum+' points  (+'+points+')');
      },
      draw(){
        rect(0,0,840,460,'#2b1825');dot(420,230,226,gold);dot(420,230,223,ink);
        for(let i=0;i<20;i++){
          const a=i*arc-Math.PI/2;
          for(const r of [186,171,113,98]){
            c.beginPath();c.moveTo(420,230);c.arc(420,230,r,a-arc/2,a+arc/2);
            c.fillStyle=r===186||r===113?(i%2?green:red):(i%2?cream:'#221e29');c.fill();
          }
          label(420+204*Math.cos(a),237+204*Math.sin(a),nums[i]);
        }
        dot(420,230,23,green);dot(420,230,10,red);
        for(const [a,b] of hits){dot(a,b,6,ink);dot(a,b,3,cream)}
        if(down){const [a,b]=sight();dot(a,b,10,gold);dot(a,b,4,ink)}
      }
    };
  }
  start(-1);
}
