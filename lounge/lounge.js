import {bar} from './bar.js';
import { games } from './games.js';
import { live } from './live.js';
const $=id=>document.getElementById(id);
const token=sessionStorage.getItem('gio_token'), api=window.GIO_CONFIG?.api;
async function get(path){
  const r=await fetch(api+'/api/'+path,{headers:{Authorization:'Bearer '+token},cache:'no-store'});
  if(path.startsWith('lounge') && r.status===404) return null;
  if(!r.ok) throw Error();
  return r.json();
}
async function enter(){
  if(!token || !api) throw Error();
  let adult=false,canSwitch=false;
  const query=location.search==='?adults'?'':'?mode=family';
  const room=await get('lounge'+query);
  if(!room){
    // Older Workers still verify adult cards, but have no voice service.
    const {user}=await get('me');
    const role=user.role==='admin'?'admin':(await get('card')).card?.role;
    if(role!==user.role||!['admin','parent','kid'].includes(role)) throw Error();
    canSwitch=role!=='kid';
    if(!query&&!canSwitch)throw Error();
    $('presence').textContent='House audio offline';
    $('notice').textContent='Use an invitation under Karaoke for a separate call.';
  }
  adult=!query;
  $('external').hidden=!adult;
  $('mode').textContent=adult?'ADULTS':'FAMILY';
  $('switch').hidden=!(adult||canSwitch||room?.canSwitch);
  $('switch').textContent=adult?'Back to family':'Enter adult room';
  $('switch').onclick=()=>location.replace(adult?'/lounge/':'/lounge/?adults');
  if(!adult&&!room)$('notice').textContent='Family voice needs the updated house server.';
  games();
  $('gate').hidden=true;
  document.querySelector('main').hidden=false;
  if(room){
    invite(room.meeting,room.phone,room.instructions);
    live(api,token,query);
  }
  bar(adult);
}
function invite(url,number,notes){
  const phone=(number||'').replace(/[ ().-]/g,'');
  let link;
  try {link=new URL(url);} catch {}
  const online=link?.protocol==='https:' && !link.username && !link.password;
  const dial=/^\+[1-9]\d{6,14}$/.test(phone);
  $('web').hidden=!online;
  $('dial').hidden=!dial;
  if(online){
    $('web').href=link.href;
    $('web').textContent='Join on '+link.hostname+' ↗';
  }
  if(dial){
    $('dial').href='tel:'+phone;
    $('dial').textContent='Dial '+phone;
  }
  $('instructions').textContent=notes||'';
  if(online||dial) $('call').textContent='Separate conference • Leave house audio before joining.';
}
document.querySelector('form').onsubmit=e=>{
  e.preventDefault();
  if(!/^https:\/\//i.test($('meeting').value)||($('phone').value&&!/^\+[1-9]\d{6,14}$/.test($('phone').value.replace(/[ ().-]/g,''))))
    return alert('Use an HTTPS meeting link and an international number starting with +.');
  invite($('meeting').value,$('phone').value,$('notes').value);
  document.querySelector('details').open=false;
};
$('jitsi').onclick=()=>{
  $('meeting').value='https://meet.jit.si/Gio-'+crypto.randomUUID();
  $('phone').value=$('notes').value='';
  document.querySelector('details').open=true;
  $('meeting').select();
  invite($('meeting').value);
};
let track;
$('track').onchange=e=>{
  const file=e.target.files[0];
  if(!file) return;
  if(track) URL.revokeObjectURL(track);
  document.querySelector('audio').src=track=URL.createObjectURL(file);
};
window.addEventListener('pagehide',()=>document.querySelector('audio').pause());
window.addEventListener('pageshow',e=>{if(e.persisted) location.reload()});
enter().catch(()=>{$('gate').textContent='Sign in on the cul-de-sac with a card approved for this room.'});
