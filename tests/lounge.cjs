const assert=require('node:assert/strict');
(async()=>{
  const {eligible}=await import('../worker/src/lounge.js');
  const worker=(await import('../worker/src/index.js')).default;
  const row={role:'parent',status:'active'};
  const env={TOKEN_SECRET:'local',ADMIN_KEY:'local',LOUNGE_ADULT_GUEST_IDS:'allowed',
    ALLOWED_ORIGIN:'https://visitgio.win', DB:{prepare:()=>({bind:()=>({first:async()=>row})})}};
  for(const role of ['kid','guest','parent','admin']){
    const me={role,uid:'allowed'};
    assert.equal(await eligible(env,me),['parent','admin'].includes(role));
    row.role=role;
    assert.equal(await eligible(env,me),role!=='kid');
    row.role='parent';
  }
  row.role='kid';
  assert(await eligible(env,{role:'kid',uid:'k'},true));
  assert(!await eligible(env,{role:'kid',uid:'k'},false));
  row.role='guest';
  assert(!await eligible(env,{role:'guest',uid:'allowed'},true));
  env.LOUNGE_FAMILY_GUEST_IDS='family';
  assert(await eligible(env,{role:'guest',uid:'family'},true));
  assert(!await eligible(env,{role:'guest',uid:'family'},false));
  assert(!await eligible(env,{role:'guest',uid:'other'}));
  row.status='revoked';
  assert(!await eligible(env,{role:'guest',uid:'allowed'}));
  row.status='active';row.expires_at=Date.now()-1;
  assert(!await eligible(env,{role:'guest',uid:'allowed'}));
  for(const path of ['lounge','lounge/live','room/private:velvet']){
    const r=await worker.fetch(new Request('https://example.org/api/'+path),env);
    assert([401,403].includes(r.status));
  }
  console.log('Lounge permissions, expiry, guest allowlist and unauthenticated routes passed');
})().catch(e=>{console.error(e);process.exitCode=1});
