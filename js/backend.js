/* ---------- Offline-ondersteuning, Cache & PWA Installatie ---------- */
let isOffline=!navigator.onLine;
let deferredInstallPrompt=null;
const offlineBanner=()=>isOffline?`<div class="text-xs text-slate-900 bg-amber-300/95 border border-amber-400 rounded-xl px-3 py-2 mt-3 flex items-center gap-2 font-bold shadow-xs">${ic('wifi-off','w-4 h-4 shrink-0')}<span>${esc(L('offline_msg'))}</span></div>`:'';

window.addEventListener('online',()=>{isOffline=false;toast('Online 🔄');loadEvents().then(render)});
window.addEventListener('offline',()=>{isOffline=true;toast('Offline 📡',3500);render()});
window.addEventListener('beforeinstallprompt',e=>{e.preventDefault();deferredInstallPrompt=e;render()});

async function registerOfflineCache(){
 if(!('serviceWorker' in navigator))return;
 const swCode=`
  const CACHE='squadplan-offline-v2';
  self.addEventListener('install',e=>self.skipWaiting());
  self.addEventListener('activate',e=>e.waitUntil(self.clients.claim()));
  self.addEventListener('fetch',e=>{
   if(e.request.method!=='GET')return;
   const u=e.request.url;
   if(u.includes('supabase.co')||u.includes('open-meteo.com'))return;
   e.respondWith(
    caches.open(CACHE).then(async cache=>{
     const cached=await cache.match(e.request);
     const net=fetch(e.request).then(res=>{if(res&&res.ok)cache.put(e.request,res.clone());return res}).catch(()=>null);
     return cached||net;
    })
   );
  });
 `;
 try{
  const swBlob=new Blob([swCode],{type:'application/javascript'});
  const swUrl=URL.createObjectURL(swBlob);
  await navigator.serviceWorker.register(swUrl);
 }catch(e){}
}


function normalizeWaitlist(e){
 if(!e||!Array.isArray(e.rsvp))return;
 const max=parseInt(e.maxSpots,10);
 if(!max||max<=0)return;
 let goingCount=e.rsvp.filter(r=>r.s==='ja').length;
 // Als er plek vrij is, schuif de eerstvolgende op de wachtlijst door naar 'ja'
 while(goingCount<max){
  const nextWait=e.rsvp.find(r=>r.s==='wachtlijst');
  if(!nextWait)break;
  nextWait.s='ja';
  goingCount++;
  if(nextWait.uid===currentActorId()||nextWait.name.toLowerCase()===currentActorName().toLowerCase()){
   toast(L('promoted_toast'),3500);
  }
 }
}


/* ---------- State & Supabase Backend ---------- */

/* ---------- Volgen van personen & meldingen bij nieuwe plannen / volgers ---------- */
let FOLLOWING=[];
let FOLLOWERS=[];
const followKey=()=>'sp_following_'+(currentActorId()||'local');
const followersKey=()=>'sp_followers_'+(currentActorId()||'local');

function loadFollowing(){
 try{FOLLOWING=JSON.parse(localStorage.getItem(followKey()))||[]}catch(x){FOLLOWING=[]}
 try{FOLLOWERS=JSON.parse(localStorage.getItem(followersKey()))||[]}catch(x){FOLLOWERS=[]}
}

function saveFollowing(){
 try{localStorage.setItem(followKey(),JSON.stringify(FOLLOWING.slice(0,100)))}catch(x){}
 if(sb&&user){
  sb.auth.updateUser({data:{
   following_count:FOLLOWING.length,
   followers_count:FOLLOWERS.length,
   following_list:FOLLOWING.slice(0,100).map(f=>({uid:f.uid||'',name:f.name||''}))
  }}).catch(()=>{});
 }
}

function saveFollowers(){
 try{localStorage.setItem(followersKey(),JSON.stringify(FOLLOWERS.slice(0,100)))}catch(x){}
 if(sb&&user){
  sb.auth.updateUser({data:{followers_count:FOLLOWERS.length}}).catch(()=>{});
 }
}

function recordFollower(followerUid,followerName){
 loadFollowing();
 const u=(followerUid||'').trim();
 const nm=(followerName||'').trim()||'Iemand';
 const meId=currentActorId(),meName=currentActorName();
 if((u&&u===meId)||(meName&&nm.toLowerCase()===meName.toLowerCase()))return;
 const exists=FOLLOWERS.some(f=>(u&&f.uid&&f.uid===u)||(f.name.toLowerCase()===nm.toLowerCase()));
 if(!exists){
  FOLLOWERS.unshift({uid:u,name:nm,t:Date.now()});
  saveFollowers();
  addNotif('','SquadPlan','follow',`${nm} ${L('started_following_notif')}`);
 }
}

function getSocialCounts(targetUid,targetName){
 loadFollowing();
 const u=(targetUid||'').trim();
 const nm=(targetName||'').trim().toLowerCase();
 const isSelf=(u&&u===currentActorId())||(!u&&nm&&nm===currentActorName().toLowerCase());
 if(isSelf){
  return{followers:FOLLOWERS.length,following:FOLLOWING.length};
 }
 const prof=getPublicProfile(u,targetName);
 return{
  followers:Math.max(0,prof.followersCount||0),
  following:Math.max(0,prof.followingCount||0)
 };
}

function isFollowingPerson(uid,name){
 loadFollowing();
 const u=(uid||'').trim();
 const n=(name||'').trim().toLowerCase();
 if(!u&&!n)return false;
 return FOLLOWING.some(f=>{
  const fu=(f.uid||'').trim();
  const fn=(f.name||'').trim().toLowerCase();
  return(u&&fu&&fu===u)||(n&&fn&&fn===n);
 });
}

function toggleFollowPerson(uid,name,avatar='',bio='',favSport=''){
 loadFollowing();
 let u=(uid||'').trim();
 const cleanName=(name||'').trim();
 const n=cleanName.toLowerCase();
 if(!u&&n){
  const matchEv=EV.find(evItem=>(evItem.ownerName||'').trim().toLowerCase()===n);
  if(matchEv&&matchEv.owner)u=String(matchEv.owner).trim();
 }
 if(!u&&!n)return false;
 const idx=FOLLOWING.findIndex(f=>(u&&f.uid&&f.uid===u)||(n&&f.name.toLowerCase()===n));
 if(idx>=0){
  FOLLOWING.splice(idx,1);
  saveFollowing();
  toast(L('unfollowed_toast')+' '+cleanName);
  return false;
 }
 FOLLOWING.unshift({uid:u,name:cleanName,avatar:avatar||'',bio:bio||'',favSport:favSport||'',t:Date.now()});
 saveFollowing();
 toast(L('followed_toast')+' '+cleanName+' ✨');

 const curProf=getPublicProfile(u,cleanName);
 const nextFollowers=Math.max(0,(curProf.followersCount||0)+(idx>=0?-1:1));
 syncPublicProfileCache({uid:u,name:cleanName,followersCount:nextFollowers});
 // Stuur ook een realtime follow-melding indien verbonden met Supabase
 if(sb&&globalRtChannel){
  globalRtChannel.send({
   type:'broadcast',
   event:'follow_user',
   payload:{
    targetUid:u,
    targetName:cleanName,
    fromUid:currentActorId(),
    fromName:currentActorName()||'Iemand',
    delta:idx>=0?-1:1
   }
  }).catch(()=>{});
 }
 return idx<0;
}

const notifiedNewEventIds=new Set();
function checkFollowedCreatorEvent(evObj){
 if(!evObj||mine(evObj))return;
 if(evObj.vis==='private')return;
 if(notifiedNewEventIds.has(evObj.id))return;
 if(isFollowingPerson(evObj.owner,evObj.ownerName)){
  notifiedNewEventIds.add(evObj.id);
  const who=evObj.ownerName||'Iemand die je volgt';
  addNotif(evObj.id,evObj.title,'plan',`${who} ${L('new_plan_notif')} "${evObj.title}" (${fmtShort(evObj.date)})`);
 }
}

let S={me:'',ev:null},EV=[],sb=null,user=null,guestId='',draft=null,maps=[],activeMap=null,hoverMarker=null,climbHighlight=null,geo=null,sortBy='date',filterSport='all',searchQ='',filterGpx=false,filterCarpool=false,msgs=[],rtChannel=null,wxData=null;
const clean=o=>JSON.parse(JSON.stringify(o));
const today=()=>new Date().toISOString().slice(0,10);
const currentActorId=()=>user?user.id:guestId;
const currentActorName=()=>(user?(user.user_metadata?.full_name||user.email?.split('@')[0]):'')||S.me.trim();
const mine=e=>e.owner===currentActorId();
const inv=e=>(e.rsvp||[]).find(r=>(r.uid&&r.uid===currentActorId())||r.name.toLowerCase()===currentActorName().toLowerCase());

function fixG(g){try{if(!g)return null;let p=g.pts;if(typeof p==='string')p=JSON.parse(p);if(p&&!Array.isArray(p))p=Object.values(p);p=(p||[]).map(q=>Array.isArray(q)?q:Object.values(q||{})).filter(q=>q.length>=2);return p.length<2?null:stats(p)}catch(x){return null}}

const seed=()=>({type:'wielrennen',title:'Zondagsrit Mont Cenis',date:'2027-06-20',time:'08:30',loc:'Lanslebourg-Mont-Cenis (parkeerplaats bij de kerk)',
 desc:'Rustig klimmen naar de col (±2.080 m), koffie bij het meer en dezelfde weg terug. Tempo: groep blijft samen op de klim, regroeperen boven. Lunch in Lanslebourg.',
 gpx:demoRoute,vis:'public',carpool:true,gearOn:true,lat:45.2917,lon:6.8667,
 rsvp:[{uid:'demo1',name:'Sanne',s:'ja'},{uid:'demo2',name:'Jeroen',s:'ja'},{uid:'demo3',name:'Mila',s:'misschien'},{uid:'demo4',name:'Tim',s:'nee'}],
 cars:[{id:uid(),driverUid:'demo2',driver:'Jeroen',seats:3,rack:true,riders:[{uid:'demo1',name:'Sanne'}]}],
 gear:[{id:uid(),text:'Reservebanden & pomp',by:'Jeroen',byUid:'demo2'},{id:uid(),text:'EHBO-setje',by:'',byUid:''},{id:uid(),text:'Bidons + gels voor de groep',by:'Sanne',byUid:'demo1'},{id:uid(),text:'Regenjasjes (voor de afdaling)',by:'',byUid:''},{id:uid(),text:'Zonnebrand',by:'',byUid:''}],
 chat:[]});

const mkDemo=()=>{const b=clean(seed()),o={owner:currentActorId(),ownerName:currentActorName()||'Jij'};return[{...b,...o,id:uid()},{...clean(b),...o,id:uid(),title:'Herfstrit rond Mont Cenis',date:'2026-10-11',rsvp:b.rsvp.slice(0,3)}]};

function getSbCreds(){
 const url=localStorage.getItem('sp_sb_url')||DEFAULT_SB_URL;
 const key=localStorage.getItem('sp_sb_key')||DEFAULT_SB_KEY;
 if(url&&key&&url.startsWith('http')&&!url.includes('YOUR_'))return{url,key};
 return null;
}

async function initSupabase(){
 const creds=getSbCreds();
 if(!creds||!window.supabase){sb=null;return false}
 try{
  sb=window.supabase.createClient(creds.url,creds.key);
  const {data:{session}}=await sb.auth.getSession();
  user=session?.user||null;
  if(user&&currentActorName()){S.me=currentActorName();localStorage.setItem('sp_me',S.me)}
  sb.auth.onAuthStateChange((_ev,sess)=>{
   user=sess?.user||null;
   if(user&&currentActorName()){S.me=currentActorName();localStorage.setItem('sp_me',S.me)}
   loadFollowing();
 loadNotifs();
   render();
  });
  startGlobalRealtime();
  return true;
 }catch(x){console.error(x);sb=null;return false}
}

async function loadEvents(){
 if(sb&&navigator.onLine){
  try{
   const {data,error}=await sb.from('events').select('*').order('date',{ascending:true});
   if(!error&&data){
    const prevIds=new Set(EV.map(x=>x.id));
    EV=data.map(row=>{
     const item={...row.data,id:row.id,owner:row.owner,ownerName:row.owner_name,vis:row.vis,date:row.date};
     syncPublicProfileCache({
      uid:item.owner,
      name:item.ownerName,
      avatar:item.ownerAvatar||'',
      bio:item.ownerBio||'',
      favSport:item.ownerFavSport||'',
      followersCount:typeof item.ownerFollowers==='number'?item.ownerFollowers:undefined,
      followingCount:typeof item.ownerFollowing==='number'?item.ownerFollowing:undefined
     });
     (item.rsvp||[]).forEach(r=>{
      if(r.uid||r.name){
       syncPublicProfileCache({
        uid:r.uid||'',
        name:r.name||'',
        avatar:r.avatar||'',
        bio:r.bio||'',
        favSport:r.favSport||'',
        followersCount:typeof r.followersCount==='number'?r.followersCount:undefined,
        followingCount:typeof r.followingCount==='number'?r.followingCount:undefined
       });
      }
     });
     return item;
    });
    saveLocal();
    if(prevIds.size>0){
     EV.forEach(item=>{if(!prevIds.has(item.id))checkFollowedCreatorEvent(item);});
    }
    return;
   }
  }catch(x){}
 }
 try{EV=JSON.parse(localStorage.getItem('squadplan2'))}catch(x){}
 if(!Array.isArray(EV)||!EV.length){EV=mkDemo();saveLocal()}
}

function saveLocal(){try{localStorage.setItem('squadplan2',JSON.stringify(EV))}catch(x){}}

function syncPublicProfileCache(prof){
 if(!prof||(!prof.uid&&!prof.name))return;
 try{
  const map=JSON.parse(localStorage.getItem('sp_public_profiles')||'{}');
  const key=prof.uid||('name:'+String(prof.name).toLowerCase());
  map[key]={...(map[key]||{}),...prof,updatedAt:Date.now()};
  if(prof.uid&&prof.name)map['name:'+String(prof.name).toLowerCase()]=map[key];
  localStorage.setItem('sp_public_profiles',JSON.stringify(map));
 }catch(x){}
}

function getPublicProfile(targetUid,targetName){
 const u=(targetUid||'').trim();
 const nm=(targetName||'').trim().toLowerCase();
 let cached=null;
 try{
  const map=JSON.parse(localStorage.getItem('sp_public_profiles')||'{}');
  cached=(u&&map[u])||(nm&&map['name:'+nm])||null;
 }catch(x){}

 let fromEv={};
 for(const evItem of EV){
  if((u&&evItem.owner===u)||(!u&&nm&&(evItem.ownerName||'').toLowerCase()===nm)){
   fromEv={
    uid:evItem.owner||u,
    name:evItem.ownerName||targetName,
    avatar:evItem.ownerAvatar||'',
    bio:evItem.ownerBio||'',
    favSport:evItem.ownerFavSport||'',
    followersCount:typeof evItem.ownerFollowers==='number'?evItem.ownerFollowers:0,
    followingCount:typeof evItem.ownerFollowing==='number'?evItem.ownerFollowing:0
   };
  }
  for(const r of (evItem.rsvp||[])){
   if((u&&r.uid===u)||(!u&&nm&&(r.name||'').toLowerCase()===nm)){
    fromEv={
     uid:r.uid||fromEv.uid||u,
     name:r.name||fromEv.name||targetName,
     avatar:r.avatar||fromEv.avatar||'',
     bio:r.bio||fromEv.bio||'',
     favSport:r.favSport||fromEv.favSport||'',
     followersCount:typeof r.followersCount==='number'?r.followersCount:(fromEv.followersCount??0),
     followingCount:typeof r.followingCount==='number'?r.followingCount:(fromEv.followingCount??0)
    };
   }
  }
 }
 return{
  uid:u||fromEv.uid||cached?.uid||'',
  name:targetName||fromEv.name||cached?.name||'',
  avatar:cached?.avatar||fromEv.avatar||'',
  bio:cached?.bio??fromEv.bio??'',
  favSport:cached?.favSport||fromEv.favSport||'',
  followersCount:typeof cached?.followersCount==='number'?cached.followersCount:(fromEv.followersCount??0),
  followingCount:typeof cached?.followingCount==='number'?cached.followingCount:(fromEv.followingCount??0)
 };
}

async function saveEvent(e){
 if(!e)return;
 if(mine(e)){
  loadFollowing();
  e.ownerAvatar=getUserAvatar()||e.ownerAvatar||'';
  e.ownerBio=getUserBio()||e.ownerBio||'';
  e.ownerFavSport=getUserFavSport()||e.ownerFavSport||'';
  e.ownerFollowers=FOLLOWERS.length;
  e.ownerFollowing=FOLLOWING.length;
  syncPublicProfileCache({
   uid:e.owner,
   name:e.ownerName,
   avatar:e.ownerAvatar,
   bio:e.ownerBio,
   favSport:e.ownerFavSport,
   followersCount:FOLLOWERS.length,
   followingCount:FOLLOWING.length
  });
 }
 saveLocal();
 if(sb){
  const payload={id:e.id,owner:e.owner,owner_name:e.ownerName,vis:e.vis||'public',date:e.date,data:clean(e)};
  const {error}=await sb.from('events').upsert(payload);
  if(error)toast('Sync error: '+error.message);
 }
}

async function deleteEvent(id){
 EV=EV.filter(x=>x.id!==id);
 saveLocal();
 if(sb){
  const {error}=await sb.from('events').delete().eq('id',id);
  if(error){
   toast('Error: '+error.message, 4500);
   await loadEvents();
   return false;
  }
 }
 return true;
}

let globalRtChannel=null;
function summarizeEventChange(oldE,newE){
 if(!oldE)return'Event updated';
 const diffs=[];
 if(oldE.date!==newE.date)diffs.push(fmtShort(newE.date));
 if(oldE.time!==newE.time)diffs.push(newE.time);
 if(oldE.loc!==newE.loc)diffs.push(newE.loc);
 if(oldE.title!==newE.title)diffs.push('"'+newE.title+'"');
 if(oldE.desc!==newE.desc)diffs.push('info');
 if(Boolean(oldE.gpx)!==Boolean(newE.gpx)||(oldE.gpx&&newE.gpx&&oldE.gpx.dist!==newE.gpx.dist))diffs.push('GPX');
 return diffs.length?('Update: '+diffs.join(', ')):'Event updated';
}

function startGlobalRealtime(){
 if(globalRtChannel){sb?.removeChannel(globalRtChannel);globalRtChannel=null}
 if(!sb)return;
 globalRtChannel=sb.channel('global-squadplan-notifs')
  .on('postgres_changes',{event:'INSERT',schema:'public',table:'events'},payload=>{
   if(!payload.new||!payload.new.data)return;
   const created={...payload.new.data,id:payload.new.id,owner:payload.new.owner,ownerName:payload.new.owner_name,vis:payload.new.vis,date:payload.new.date};
   if(!EV.some(x=>x.id===created.id)){EV.push(created);saveLocal();}
   checkFollowedCreatorEvent(created);
   if(!['event-','nieuw'].some(p=>location.hash.slice(1).startsWith(p)))render();
  })
  .on('postgres_changes',{event:'UPDATE',schema:'public',table:'events'},payload=>{
   if(!payload.new||!payload.new.data)return;
   const updated={...payload.new.data,id:payload.new.id,owner:payload.new.owner,ownerName:payload.new.owner_name,vis:payload.new.vis,date:payload.new.date};
   const idx=EV.findIndex(x=>x.id===updated.id);
   const oldE=idx>=0?EV[idx]:null;
   if(idx>=0)EV[idx]=updated;else EV.push(updated);
   saveLocal();

   if(isFollowingEvent(updated)&&!mine(updated)){
    const orgChanged=oldE&&(
     oldE.title!==updated.title||oldE.date!==updated.date||oldE.time!==updated.time||
     oldE.loc!==updated.loc||oldE.desc!==updated.desc||
     (oldE.carpool!==false)!==(updated.carpool!==false)||(oldE.gearOn!==false)!==(updated.gearOn!==false)||
     Boolean(oldE.gpx)!==Boolean(updated.gpx)||(oldE.gpx&&updated.gpx&&oldE.gpx.dist!==updated.gpx.dist)
    );
    if(orgChanged){
     addNotif(updated.id,updated.title,'update',summarizeEventChange(oldE,updated));
    }
   }

   if(S.ev&&S.ev.id===updated.id&&!/INPUT|TEXTAREA/.test(document.activeElement.tagName)){
    S.ev=updated;render();
   }
  })
  .on('postgres_changes',{event:'DELETE',schema:'public',table:'events'},payload=>{
   const delId=payload.old&&payload.old.id;
   if(!delId)return;
   const oldE=EV.find(x=>x.id===delId);
   if(oldE&&isFollowingEvent(oldE)&&!mine(oldE)){
    addNotif(delId,oldE.title,'update','Event cancelled');
   }
   EV=EV.filter(x=>x.id!==delId);
   saveLocal();
   if(S.ev&&S.ev.id===delId){S.ev=null;location.hash='explore'}
  })
  .on('postgres_changes',{event:'INSERT',schema:'public',table:'messages'},payload=>{
   const p=payload.new;
   if(!p)return;
   const evObj=EV.find(x=>x.id===p.event_id);
   const isOwnMsg=(p.uid&&p.uid===currentActorId())||(p.name&&p.name.toLowerCase()===currentActorName().toLowerCase());

   if(S.ev&&S.ev.id===p.event_id){
    if(!msgs.some(m=>m.id===p.id)){
     const idx=msgs.findIndex(m=>m._pending&&m.uid===p.uid&&m.text===p.text);
     if(idx>=0)msgs[idx]=p;else msgs.push(p);
     paintChat();
    }
   }

   if(evObj&&isFollowingEvent(evObj)&&!isOwnMsg){
    const preview=p.text.length>60?p.text.slice(0,57)+'…':p.text;
    addNotif(evObj.id,evObj.title,'chat',`${p.name}: "${preview}"`);
   }
  })
  .on('broadcast',{event:'follow_user'},payload=>{
   const p=payload?.payload;
   if(!p)return;
   const meId=currentActorId(),meName=currentActorName().toLowerCase();
   const isForMe=(p.targetUid&&p.targetUid===meId)||(p.targetName&&meName&&p.targetName.toLowerCase()===meName);
   if(isForMe){
    recordFollower(p.fromUid,p.fromName);
    syncPublicProfileCache({uid:currentActorId(),name:currentActorName(),followersCount:FOLLOWERS.length,followingCount:FOLLOWING.length});
    render();
   }
  })
  .subscribe();
}

function subscribeRealtime(eventId){
 if(rtChannel){sb?.removeChannel(rtChannel);rtChannel=null}
 if(!sb||!eventId)return;
 rtChannel=sb.channel('event-'+eventId)
  .on('postgres_changes',{event:'*',schema:'public',table:'events',filter:`id=eq.${eventId}`},payload=>{
   if(payload.eventType==='DELETE'){
    EV=EV.filter(x=>x.id!==eventId);
    saveLocal();
    if(S.ev&&S.ev.id===eventId){S.ev=null;location.hash='explore'}
    return;
   }
   if(payload.new&&payload.new.data){
    const updated={...payload.new.data,id:payload.new.id,owner:payload.new.owner,ownerName:payload.new.owner_name,vis:payload.new.vis,date:payload.new.date};
    const idx=EV.findIndex(x=>x.id===updated.id);
    if(idx>=0)EV[idx]=updated;else EV.push(updated);
    if(S.ev&&S.ev.id===updated.id&&!/INPUT|TEXTAREA/.test(document.activeElement.tagName)){S.ev=updated;render()}
   }
  })
  .on('postgres_changes',{event:'INSERT',schema:'public',table:'messages',filter:`event_id=eq.${eventId}`},payload=>{
   if(payload.new){
    const p=payload.new;
    if(!msgs.some(m=>m.id===p.id)){
     const idx=msgs.findIndex(m=>m._pending&&m.uid===p.uid&&m.text===p.text);
     if(idx>=0)msgs[idx]=p;else msgs.push(p);
     paintChat();
    }
   }
  })
  .subscribe();
}

async function boot(){
 document.documentElement.lang=curLang;
 registerOfflineCache();
 guestId=localStorage.getItem('sp_guest_id')||('guest_'+uid());
 localStorage.setItem('sp_guest_id',guestId);
 S.me=localStorage.getItem('sp_me')||'';
 await initSupabase();
 loadNotifs();
 await loadEvents();
 render();
}

/* ---------- Locatie voor Afstand-sortering ---------- */
async function resolveUserLocation(){
 toast('📍...', 1500);
 const getBrowserGeo=()=>new Promise((res,rej)=>{
  if(!navigator.geolocation)return rej();
  navigator.geolocation.getCurrentPosition(p=>res({lat:p.coords.latitude,lon:p.coords.longitude,src:'gps'}),rej,{timeout:6000,maximumAge:300000});
 });
 try{
  geo=await getBrowserGeo();
  return true;
 }catch(x){
  try{
   const r=await fetch('https://ipapi.co/json/');
   const d=await r.json();
   if(d&&isFinite(d.latitude)&&isFinite(d.longitude)){
    geo={lat:+d.latitude,lon:+d.longitude,src:'ip'};
    toast((d.city||'IP')+' 📍');
    return true;
   }
  }catch(y){}
 }
 toast('📍 unavailable');
 return false;
}

