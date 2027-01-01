export function games(root=document){
  const $=id=>root.querySelector('#'+id), canvas=root.querySelector('#table canvas'),c=canvas.getContext('2d');
  const tabs=[...root.querySelectorAll('nav button')];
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
    step=[pool,pong,darts,null,cups,checkers,dominoes][i]();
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

  function cups(){
    $('help').textContent='Aim for a cup, hold and release to toss. Clear all six cups. No drinks or penalties are involved.';
    const targets=[];for(let row=0;row<3;row++)for(let j=0;j<=row;j++)targets.push({x:510+row*70,y:230+(j-row/2)*76,hit:false});
    let t=0,flight=null,shots=0,hits=0;
    const status=()=>score(hits+' / 6 cups • '+shots+' tosses'+(hits===6?' • Cleared!':''));
    status();return{
      release(){if(flight||hits===6)return;shots++;flight={x:x+Math.sin(t)*24,y:y+Math.cos(t*1.2)*20,k:0};status()},
      move(){t+=.035;if(flight){flight.k+=.018;if(flight.k>=1){const h=targets.find(v=>!v.hit&&dist(v.x-flight.x,v.y-flight.y)<34);if(h){h.hit=true;hits++}flight=null;status()}}},
      draw(){rect(0,0,840,460,'#694532');rect(18,35,804,390,'#274a39');rect(416,35,3,390,cream);for(const p of targets){if(!p.hit){dot(p.x,p.y,31,gold);dot(p.x,p.y,27,red);dot(p.x,p.y,20,'#552232')}}if(down&&!flight){dot(x+Math.sin(t)*24,y+Math.cos(t*1.2)*20,8,gold)}if(flight){const k=Math.min(1,flight.k);dot(100+(flight.x-100)*k,230+(flight.y-230)*k-Math.sin(Math.PI*k)*110,12,cream)}else dot(100,230,12,cream);label(180,65,'TOSS',18)}
    }
  }
  function checkers(){
    $('help').textContent='Two players on this device. Select a checker, then a highlighted square. Captures are required; continue a multiple jump. Reach the far row to make a king.';
    const board=Array.from({length:8},(_,r)=>Array.from({length:8},(_,q)=>(r+q)%2===1?r<3?-1:r>4?1:0:0));
    const X=190,Y=10,S=55;let side=1,selected=null,forced=false,won=false;
    function moves(r,c,only=false){const p=board[r][c];if(!p||Math.sign(p)!==side)return[];let a=[];for(const dr of Math.abs(p)===2?[-1,1]:[-side])for(const dc of [-1,1]){const rr=r+dr,cc=c+dc;if(rr<0||rr>7||cc<0||cc>7)continue;const b=board[rr][cc];if(!b&&!only)a.push({r:rr,c:cc});else if(b&&Math.sign(b)!==side){let j=rr+dr,k=cc+dc;if(j>=0&&j<8&&k>=0&&k<8&&!board[j][k])a.push({r:j,c:k,cap:[rr,cc]})}}return a}
    function captures(){return board.some((row,r)=>row.some((p,c)=>Math.sign(p)===side&&moves(r,c,true).length))}
    function options(){return selected?moves(...selected,forced||captures()):[]}
    function status(){const has=board.some((row,r)=>row.some((p,c)=>Math.sign(p)===side&&moves(r,c,captures()).length));won=!has;score(won?(side===1?'Burgundy':'Gold')+' wins':(side===1?'Gold':'Burgundy')+' to move'+(captures()?' • Capture required':''))}
    status();return {move(){},release(){if(won)return;let col=Math.floor((x-X)/S),row=Math.floor((y-Y)/S);if(row<0||row>7||col<0||col>7)return;const m=options().find(m=>m.r===row&&m.c===col);if(m){const [r,c]=selected,p=board[r][c];board[r][c]=0;board[row][col]=p;if(m.cap)board[m.cap[0]][m.cap[1]]=0;const king=Math.abs(p)===1&&(row===0&&side===1||row===7&&side===-1);if(king)board[row][col]=side*2;if(m.cap&&!king&&moves(row,col,true).length){selected=[row,col];forced=true;status();return}side=-side;selected=null;forced=false;status()}else if(!forced&&Math.sign(board[row][col])===side)selected=[row,col]},
      draw(){rect(0,0,840,460,'#34241d');for(let r=0;r<8;r++)for(let c=0;c<8;c++){let xx=X+c*S,yy=Y+r*S;rect(xx,yy,S,S,(r+c)%2?'#744b35':'#e8c996');const p=board[r][c];if(p){dot(xx+S/2,yy+S/2,23,p>0?'#e1b75a':'#a13648');dot(xx+S/2,yy+S/2,18,p>0?'#b78b3c':'#6d273b');if(Math.abs(p)===2)label(xx+S/2,yy+S/2+7,'K',19)}}
        if(selected){const [r,c]=selected;dot(X+c*S+S/2,Y+r*S+S/2,7,'#fff');for(const m of options())dot(X+m.c*S+S/2,Y+m.r*S+S/2,8,'#6be3bd')}}
    }
  }
  function dominoes(){
    $('help').textContent='Draw dominoes against Gio. Select a tile matching either end; if there is no match, tap Draw or Pass. First to empty their hand wins.';
    const deck=[];for(let a=0;a<=6;a++)for(let b=a;b<=6;b++)deck.push([a,b]);for(let i=deck.length-1;i>0;i--){let j=Math.floor(Math.random()*(i+1));[deck[i],deck[j]]=[deck[j],deck[i]]}
    let hand=deck.splice(0,7),ai=deck.splice(0,7),line=[deck.pop()],done=false,passes=0;
    function fit(t){let l=line[0][0],r=line[line.length-1][1];return t.includes(r)?'r':t.includes(l)?'l':null}
    function play(t,side){if(side==='r'){let r=line[line.length-1][1];line.push(t[0]===r?t:[t[1],t[0]])}else{let l=line[0][0];line.unshift(t[1]===l?t:[t[1],t[0]])}}
    function state(){if(!hand.length){done=true;score('You win!')}else if(!ai.length){done=true;score('Gio wins!')}else if(passes>=2){done=true;const p=a=>a.reduce((n,t)=>n+t[0]+t[1],0);score(p(hand)===p(ai)?'Draw':p(hand)<p(ai)?'You win on pips!':'Gio wins on pips!')}else score('Your turn • Gio has '+ai.length+' tiles • '+deck.length+' in reserve')}
    function gio(){let i=ai.findIndex(fit);while(i<0&&deck.length){ai.push(deck.pop());i=ai.findIndex(fit)}if(i>=0){let t=ai.splice(i,1)[0];play(t,fit(t));passes=0}else passes++;state()}
    function tile(t,x,y,w=62,h=40){rect(x,y,w,h,cream);rect(x+w/2-1,y+3,2,h-6,ink);c.font='bold 18px Georgia';c.fillStyle=ink;c.textAlign='center';c.fillText(t[0],x+w/4,y+h/2+6);c.fillText(t[1],x+3*w/4,y+h/2+6)}
    state();return{move(){},release(){if(done)return;if(y>350&&x>680){if(hand.some(fit))return;if(deck.length){hand.push(deck.pop());passes=0;state();return}else{passes++;gio();return}}if(y<315||y>435)return;let i=Math.floor((x-20)/60)+Math.floor((y-315)/48)*11;if(x>680||i<0||i>=hand.length)return;let t=hand[i],f=fit(t);if(!f)return;hand.splice(i,1);play(t,f);passes=0;if(!hand.length)state();else gio()},
    draw(){rect(0,0,840,460,'#21493b');label(420,35,'Gio • '+ai.length+' tiles',24);const l=line[0][0],r=line[line.length-1][1];label(420,78,'Open ends: '+l+' and '+r,21);line.slice(-20).forEach((t,i)=>tile(t,28+(i%10)*78,100+Math.floor(i/10)*58));label(350,297,'Your tiles',24);hand.forEach((t,i)=>tile(t,20+(i%11)*60,315+Math.floor(i/11)*48,54,37));rect(680,365,140,60,gold);label(750,401,deck.length?'Draw':'Pass',20)}}
  }

  start(-1);
  return {open:start,close:()=>{start(-1);cancelAnimationFrame(frame)}};
}

