/* Short original environmental sound effects; no music, no external audio. */
(function(){
'use strict';
const cues=[
 ['rain',/\b(raindrops|rain (?:fell|pattered|beat|poured|drummed)|pattering rain|downpour)\b/i],
 ['thunder',/\b(thunder|thunderclap)\b/i],
 ['waves',/\b(waves|surf|ocean (?:roared|washed)|seashore)\b/i],
 ['birds',/\b(birds? (?:sang|chirped|twittered|called)|birdsong|chirping|twittering birds|songbirds)\b/i],
 ['wind',/\b(wind (?:blew|howled|whistled|rustled|rushed)|gust of wind|rustling leaves)\b/i],
 ['fire',/\b(crackling fire|fire (?:crackled|roared)|fireplace|crackled)\b/i],
 ['steps',/\b(footsteps|footfalls|hooves|hoofbeats|knock(?:ed|ing) (?:at|on) the door)\b/i],
 ['water',/\b(babbling brook|rippling water|stream (?:flowed|babbled)|waterfall|splash(?:ed|ing) in (?:the )?water)\b/i],
 ['door',/\b(door (?:creaked|squeaked)|creaking door)\b/i]
];
function detect(text){return (cues.find(x=>x[1].test(text))||[])[0]||null}
function create(){
 let ctx,active;
 function stop(){if(active){try{active.stop()}catch{}active=null}}
 function play(text,volume=.25){
  stop();const kind=detect(text);if(!kind)return null;
  try{const AC=window.AudioContext||window.webkitAudioContext;if(!AC)return kind;ctx=ctx||new AC();ctx.resume().catch(()=>{});
  const dur=2.4,n=Math.floor(ctx.sampleRate*dur),b=ctx.createBuffer(1,n,ctx.sampleRate),a=b.getChannelData(0);
  let low=0,phase=0;for(let i=0;i<n;i++){const t=i/ctx.sampleRate,z=Math.random()*2-1;low+=(z-low)*.015;
   const env=Math.min(1,t/.18,(dur-t)/.5);let v=0;
   if(kind==='rain')v=z*.23+(Math.random()<.008?z*.5:0);
   if(kind==='thunder')v=low*.7*Math.exp(-t*1.2);
   if(kind==='waves'||kind==='wind'||kind==='water')v=(low*1.7+z*.07)*(.4+.6*Math.sin(2.3*t)**2);
   if(kind==='fire')v=low*.2+(Math.random()<.004?z*.65:0);
   if(kind==='steps')v=low*1.8*Math.exp(-(((t%.55)/.075)**2));
   if(kind==='birds'||kind==='door'){const local=t%.65;phase+=2*Math.PI*(kind==='birds'?1800+900*Math.sin(local*18):190+80*Math.sin(t*9))/ctx.sampleRate;v=Math.sin(phase)*Math.exp(-(((local-.12)/.07)**2))*.15}
   a[i]=v*env;
  }
  const s=ctx.createBufferSource(),g=ctx.createGain();s.buffer=b;g.gain.value=Math.max(0,Math.min(.35,Number(volume)||0));s.connect(g);g.connect(ctx.destination);s.onended=()=>{s.disconnect();g.disconnect();if(active===s)active=null};active=s;s.start();
  }catch{}return kind;
 }
 return {play,stop};
}
window.GioStorySound={detect,create};
})();