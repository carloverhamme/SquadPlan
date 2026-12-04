/* ---------- Actions ---------- */
function share(){const e=S.ev,t=T[e.type]||T.wielrennen,n=s=>(e.rsvp||[]).filter(r=>r.s===s).map(r=>r.name);
 const free=(e.cars||[]).reduce((a,c)=>a+c.seats-c.riders.length,0);
 const txt=`${t.emoji} *${e.title}*\n📅 ${fmtDate(e.date)} · ${e.time}\n📍 ${e.loc}\n`+(e.gpx?`🗺️ ${e.gpx.dist.toFixed(1)} km · +${e.gpx.gain} hm\n`:'')+`\n✅ ${n('ja').length} ${L('going_count')}${n('ja').length?' ('+n('ja').join(', ')+')':''}\n🤔 ${n('misschien').length} ${L('grp_maybe')}${e.carpool===false?'':'\n🚗 '+free+' '+L('free')}${e.gearOn===false?'':'\n🎒 '+(e.gear||[]).filter(g=>!g.by).length}\n\n👉 ${location.href.split('#')[0]}#event-${e.id}`;
 const done=()=>toast('✅');
 const fb=()=>{const a=document.createElement('textarea');a.value=txt;document.body.appendChild(a);a.select();try{document.execCommand('copy');done()}catch(x){}a.remove()};
 try{navigator.clipboard.writeText(txt).then(done,fb)}catch(x){fb()}}

document.addEventListener('click',async ev=>{const b=ev.target.closest('[data-act]');if(!b)return;const a=b.dataset.act,e=S.ev;
 if(a==='openlang'){openLangModal();return}
 if(a==='setlang'){readForm();setLang(b.dataset.code);openLangModal();render();return}
 if(a==='membercard'){
  if(!e)return;
  const r=(e.rsvp||[]).find(x=>x.name.toLowerCase()===b.dataset.name.toLowerCase());
  if(!r)return;
  const isMe=(r.uid&&r.uid===currentActorId())||r.name.toLowerCase()===currentActorName().toLowerCase();
  const pub=getPublicProfile(r.uid,r.name);
  const av=r.avatar||(isMe?getUserAvatar():pub.avatar)||'';
  const bio=r.bio||(isMe?getUserBio():pub.bio)||'';
  const sp=r.favSport||(isMe?getUserFavSport():pub.favSport)||'';
  const st=({ja:L('tag_yes'),misschien:L('tag_maybe'),nee:L('tag_no'),wachtlijst:'⏳ '+L('waitlist_lbl')})[r.s]||'';
  openMemberCard(r.name,av,bio,sp,st,r.uid||pub.uid||'');
  return;
 }
 if(a==='orgcard'){
  const nm=(b.dataset.name||'').trim();
  const oUid=(b.dataset.uid||'').trim();
  if(!nm)return;
  const isMe=(oUid&&oUid===currentActorId())||nm.toLowerCase()===currentActorName().toLowerCase();
  const pub=getPublicProfile(oUid,nm);
  openMemberCard(
   nm,
   isMe?(getUserAvatar()||pub.avatar):(e?.ownerAvatar||pub.avatar||''),
   isMe?(getUserBio()||pub.bio):(e?.ownerBio||pub.bio||''),
   isMe?(getUserFavSport()||pub.favSport):(e?.ownerFavSport||pub.favSport||''),
   L('tag_org'),
   oUid||pub.uid||''
  );
  return;
 }
 if(a==='togglefollow'){
  const nm=b.dataset.name||'';
  const oUid=b.dataset.uid||'';
  const av=b.dataset.avatar||'';
  const bio=b.dataset.bio||'';
  const sp=b.dataset.sport||'';
  const stLabel=e?({ja:L('tag_yes'),misschien:L('tag_maybe'),nee:L('tag_no'),wachtlijst:'⏳ '+L('waitlist_lbl')})[(e.rsvp||[]).find(x=>x.name.toLowerCase()===nm.toLowerCase())?.s]||L('tag_org'):L('tag_org');
  toggleFollowPerson(oUid,nm,av,bio,sp);
//   openMemberCard(nm,av,bio,sp,stLabel,oUid);
  render();return;
 }
 if(a==='openfullprofile'){
  const nm=(b.dataset.name||b.dataset.uid||'').trim();
  if(!nm)return;
  closeModal();
  location.hash='profile-'+encodeURIComponent(nm);
  return;
 }
 if(a==='unfollow'){
  toggleFollowPerson(b.dataset.uid,b.dataset.name);
  openNotifsModal();return;
 }
 if(a==='myfollowers'){openMySocialListModal('followers');return}
 if(a==='myfollowing'){openMySocialListModal('following');return}
 if(a==='openpersonprofile'){
  const nm=(b.dataset.name||'').trim();
  const pUid=(b.dataset.uid||'').trim();
  if(!nm)return;
  const pub=getPublicProfile(pUid,nm);
  openMemberCard(nm,pub.avatar||'',pub.bio||'',pub.favSport||'',pub.favSport?sportLabel(pub.favSport):'',pUid||pub.uid||'');
  return;
 }
 if(a==='chatprofile'){
  const nm=(b.dataset.name||'').trim();
  const cUid=(b.dataset.uid||'').trim();
  if(!nm)return;
  const isMe=(cUid&&cUid===currentActorId())||nm.toLowerCase()===currentActorName().toLowerCase();
  const pub=getPublicProfile(cUid,nm);
  const rsvpMatch=e?(e.rsvp||[]).find(r=>(cUid&&r.uid===cUid)||r.name.toLowerCase()===nm.toLowerCase()):null;
  const isOrg=e&&((cUid&&e.owner===cUid)||(!cUid&&(e.ownerName||'').toLowerCase()===nm.toLowerCase()));
  const stLabel=isOrg?L('tag_org'):(rsvpMatch?({ja:L('tag_yes'),misschien:L('tag_maybe'),nee:L('tag_no'),wachtlijst:'⏳ '+L('waitlist_lbl')})[rsvpMatch.s]||'':'');
  openMemberCard(
   nm,
   isMe?(getUserAvatar()||pub.avatar):(rsvpMatch?.avatar||pub.avatar||''),
   isMe?(getUserBio()||pub.bio):(rsvpMatch?.bio||pub.bio||''),
   isMe?(getUserFavSport()||pub.favSport):(rsvpMatch?.favSport||pub.favSport||''),
   stLabel,
   cUid||pub.uid||''
  );
  return;
 }
 if(a==='unfollow_from_list'){
  toggleFollowPerson(b.dataset.uid,b.dataset.name);
  openMySocialListModal('following');
  render();return;
 }
 if(a==='zoomclimb'){
  const g=(draft&&draft.gpx)?draft.gpx:(e&&e.gpx);
  const c=g&&g.climbs&&g.climbs[+b.dataset.idx];
  if(c&&activeMap&&window.L){
   if(climbHighlight)activeMap.removeLayer(climbHighlight);
   const seg=g.pts.slice(c.startIdx,c.endIdx+1).map(p=>[p[0],p[1]]);
   climbHighlight=L.polyline(seg,{color:'#dc2626',weight:7,opacity:1}).addTo(activeMap);
   activeMap.fitBounds(climbHighlight.getBounds(),{padding:[32,32]});
   $('#map')?.scrollIntoView({behavior:'smooth',block:'center'});
   toast(`${L('climb_word')} ${+b.dataset.idx+1}: ${c.lenKm} km @ ${c.avgGrade}% (Cat ${c.cat})`);
  }
  return;
 }
 if(a==='notifs'){openNotifsModal();return}
 if(a==='readallnotifs'){
  loadNotifs();
  NOTIFS=NOTIFS.map(n=>({...n,read:true}));
  saveNotifs();updateBellBadges();openNotifsModal();
  return;
 }
 if(a==='clearnotifs'){
  NOTIFS=[];saveNotifs();updateBellBadges();openNotifsModal();
  return;
 }
 if(a==='opennotif'){
  loadNotifs();
  NOTIFS=NOTIFS.map(n=>n.id===b.dataset.nid?{...n,read:true}:n);
  saveNotifs();updateBellBadges();closeModal();
  if(b.dataset.evid)location.hash='event-'+b.dataset.evid;
  return;
 }
 if(a==='auth'){openAuthModal('login');return}
 if(a==='modaltab_open'){openAuthModal('db');return}
 if(a==='modaltab'){openAuthModal(b.dataset.tab);return}
 if(a==='closemodal'){closeModal();return}
 if(a==='deleteev'){
  const target=draft&&draft.editId?EV.find(x=>x.id===draft.editId):e;
  if(!target||!mine(target))return;
  S.ev=target;
  confirmDeleteModal(target);
  return;
 }
 if(a==='confirmdelete'){
  if(!S.ev||!mine(S.ev))return;
  const id=S.ev.id;
  closeModal();
  const ok=await deleteEvent(id);
  if(ok){S.ev=null;draft=null;toast('🗑️');location.hash='explore';}
  return;
 }
 if(a==='savesb'){
  const u=$('#sb-url').value.trim(),k=$('#sb-key').value.trim();
  if(!u.startsWith('http')||!k)return;
  localStorage.setItem('sp_sb_url',u);localStorage.setItem('sp_sb_key',k);
  closeModal();await initSupabase();await loadEvents();render();return;
 }
 if(a==='dologin'){
  const email=$('#auth-email').value.trim(),password=$('#auth-pass').value;
  if(!email||!password)return;
  const {error}=await sb.auth.signInWithPassword({email,password});
  if(error)return toast(error.message);
  closeModal();toast('👋');await loadEvents();render();return;
 }
 if(a==='dosignup'){
  const name=$('#auth-name').value.trim(),email=$('#auth-email').value.trim(),password=$('#auth-pass').value;
  if(!name||!email||password.length<6)return;
  const {data,error}=await sb.auth.signUp({email,password,options:{data:{full_name:name}}});
  if(error)return toast(error.message);
  S.me=name;localStorage.setItem('sp_me',name);
  if(data.session){closeModal();toast('✅');render();}
  else{openAuthModal('login','Confirm email 📧',email);}
  return;
 }
 if(a==='saveprofile'){
  if(!user)return;
  const newName=$('#prof-name').value.trim();
  const newSport=$('#prof-sport').value;
  const newBio=$('#prof-bio').value.trim();
  const newLang=$('#prof-lang')?.value;
  if(!newName)return;
  if(newLang)setLang(newLang);
  const {data,error}=await sb.auth.updateUser({data:{full_name:newName,fav_sport:newSport,bio:newBio}});
  if(error)return toast(error.message);
  user=data.user;
  S.me=newName;localStorage.setItem('sp_me',newName);
  try{localStorage.setItem('sp_bio_'+user.id,newBio);localStorage.setItem('sp_sport_'+user.id,newSport);}catch(x){}
  const curAv=getUserAvatar();
  loadFollowing();
  syncPublicProfileCache({uid:user.id,name:newName,avatar:curAv,bio:newBio,favSport:newSport,followersCount:FOLLOWERS.length,followingCount:FOLLOWING.length});
  for(const evItem of EV){
   let changed=false;
   if(evItem.owner===user.id){
    evItem.ownerName=newName;evItem.ownerAvatar=curAv;evItem.ownerBio=newBio;evItem.ownerFavSport=newSport;
    evItem.ownerFollowers=FOLLOWERS.length;evItem.ownerFollowing=FOLLOWING.length;
    changed=true;
   }
   (evItem.rsvp||[]).forEach(r=>{
    if(r.uid===user.id){
     r.name=newName;r.bio=newBio;r.favSport=newSport;r.avatar=curAv;
     r.followersCount=FOLLOWERS.length;r.followingCount=FOLLOWING.length;
     changed=true;
    }
   });
   if(changed)await saveEvent(evItem);
  }
  closeModal();toast('✅');render();
  return;
 }
 if(a==='removeavatar'){
  if(!user)return;
  try{localStorage.removeItem('sp_avatar_'+user.id)}catch(x){}
  const {data,error}=await sb.auth.updateUser({data:{avatar_url:''}});
  if(!error&&data.user)user=data.user;
  openAuthModal();render();
  return;
 }
 if(a==='installpwa'){
  if(!deferredInstallPrompt)return;
  deferredInstallPrompt.prompt();
  await deferredInstallPrompt.userChoice;
  deferredInstallPrompt=null;
  closeModal();render();return;
 }
 if(a==='logout'){await sb.auth.signOut();user=null;closeModal();render();return}

 if(a==='new'){draft=null;location.hash='nieuw';return}
 if(a==='back'){location.hash='explore';return}
 if(a==='go'){location.hash=b.dataset.h;return}
 if(a==='open'){location.hash='event-'+b.dataset.id;return}
 if(a==='vis'){readForm();draft.vis=b.dataset.k;render();return}
 if(a==='bannermode'){readForm();draft.bannerStyle=b.dataset.k;render();return}
 if(a==='clearbannerphoto'){readForm();draft.bannerPhoto='';render();return}
 if(a==='sportfilter'){filterSport=b.dataset.k;render();return}
 if(a==='togglefilter'){
  if(b.dataset.k==='gpx')filterGpx=!filterGpx;
  if(b.dataset.k==='carpool')filterCarpool=!filterCarpool;
  render();return;
 }
 if(a==='clearsearch'){searchQ='';render();$('#list-search')?.focus();return}
 if(a==='resetfilters'){searchQ='';filterSport='all';filterGpx=false;filterCarpool=false;render();return}
 if(a==='sort'){
  const k=b.dataset.k;
  if(k==='dist'){
   if(!geo){
    const ok=await resolveUserLocation();
    if(!ok)return;
   }
   for(const item of EV){
    if(item.date>=today()&&evCoords(item)==null&&item.loc){
     const g=await geocodeLoc(item.loc);
     if(g){item.lat=g.lat;item.lon=g.lon;}
    }
   }
  }
  sortBy=k;
  render();
  return;
 }
 if(a==='demo'){for(const x of mkDemo()){EV.push(x);await saveEvent(x)}render();return}
 if(a==='edit'){if(!mine(e))return;draft={...clean(e),gear:'',editId:e.id,vis:e.vis||'public'};location.hash='nieuw';render();return}
 if(a==='send'){const i=$('#chatin'),v=i.value.trim();if(!v||!needName())return;sendMsg(v);i.value='';return}
 if(a==='replan'){const w=new Date(e.date+'T12:00').getDay(),d=new Date();d.setDate(d.getDate()+7);while(d.getDay()!==w)d.setDate(d.getDate()+1);
  const n={...clean(e),id:uid(),owner:currentActorId(),ownerName:currentActorName()||'Organisator',date:d.toLocaleDateString('sv'),rsvp:[],cars:[],chat:[],gear:(e.gear||[]).map(g=>({id:uid(),text:g.text,by:'',byUid:''}))};EV.push(n);S.ev=n;await saveEvent(n);location.hash='event-'+n.id;toast('🔁');return}
 if(a==='type'){
  readForm();
  const newType=b.dataset.k;
  draft.type=newType;
  if(!draft.editId&&!draft.gearCustom){
   draft.gear=getGearTemplate(newType);
  }
  render();
  return;
 }
 if(a==='resetgear'){
  readForm();
  draft.gear=getGearTemplate(draft.type);
  draft.gearCustom=false;
  render();
  toast('✨');
  return;
 }
 if(a==='dtoggle'){readForm();draft[b.dataset.k]=!draft[b.dataset.k];render();return}
 if(a==='create'){readForm();if(!draft.title.trim())return;
  const prevEv=draft.editId?EV.find(x=>x.id===draft.editId):null;
  const locChanged=prevEv&&(prevEv.loc||'').trim()!==(draft.loc||'').trim();
  let lat=draft.gpx?draft.gpx.pts[0][0]:(locChanged?null:(draft.lat??null));
  let lon=draft.gpx?draft.gpx.pts[0][1]:(locChanged?null:(draft.lon??null));
  if((lat==null||lon==null)&&draft.loc.trim()){const g=await geocodeLoc(draft.loc);if(g){lat=g.lat;lon=g.lon;}}
  const maxSpotsVal=Math.max(0,parseInt(draft.maxSpots,10)||0)||null;
  const bStyle=draft.bannerStyle||'sport';
  const bPhoto=bStyle==='photo'?(draft.bannerPhoto||''):'';
  const base={type:draft.type,title:draft.title.trim().slice(0,120),date:draft.date||today(),time:String(draft.time||'09:00').slice(0,10),loc:String(draft.loc||'—').trim().slice(0,160)||'—',desc:String(draft.desc||'').slice(0,4000),gpx:draft.gpx,vis:draft.vis==='private'?'private':'public',bannerStyle:bStyle,bannerPhoto:bPhoto,maxSpots:maxSpotsVal,carpool:draft.carpool,gearOn:draft.gearOn,lat,lon};
  let n;if(draft.editId){n=EV.find(x=>x.id===draft.editId);if(!n||!mine(n))return;Object.assign(n,base);normalizeWaitlist(n)}else{n={...base,id:uid(),owner:currentActorId(),ownerName:currentActorName()||'—',rsvp:[],cars:[],gear:draft.gearOn?draft.gear.split('\n').map(s=>s.trim()).filter(Boolean).map(text=>({id:uid(),text,by:'',byUid:''})):[]};EV.push(n)}
  S.ev=n;draft=null;await saveEvent(n);checkFollowedCreatorEvent(n);location.hash='event-'+n.id;toast('✅');return}
 if(a==='share'){share();return}
 if(a==='gpxshare'){shareGPX();return}
 if(a==='gpxdl'){dlGPX();return}
 if(e&&e.date<today()&&['rsvp','join','leave','claim','release','addcar','delcar','addgear','send','etoggle','kick'].includes(a))return;
 const nm=$('#me');if(nm){S.me=nm.value;localStorage.setItem('sp_me',S.me)}
 const actor=currentActorName(),actorId=currentActorId();
 if(a==='etoggle'){if(!mine(e))return;e[b.dataset.k]=e[b.dataset.k]===false}
 if(a==='kick'){
  if(!mine(e))return;
  const target=b.dataset.name.toLowerCase();
  e.rsvp=(e.rsvp||[]).filter(r=>r.name.toLowerCase()!==target);
  e.cars=(e.cars||[]).filter(c=>c.driver.toLowerCase()!==target).map(c=>({...c,riders:c.riders.filter(r=>(r.name||r).toLowerCase()!==target)}));
  e.gear=(e.gear||[]).map(g=>g.by&&g.by.toLowerCase()===target?{...g,by:'',byUid:''}:g);
  normalizeWaitlist(e);
 }
 if(a==='rsvp'){
  if(!needName())return;
  const r=e.rsvp.find(r=>(r.uid&&r.uid===actorId)||r.name.toLowerCase()===actor.toLowerCase());
  const myAv=getUserAvatar(),myBio=getUserBio(),mySp=getUserFavSport();
  const maxS=parseInt(e.maxSpots,10)||0;
  let targetStatus=b.dataset.s;
  if(targetStatus==='ja'&&maxS>0){
   const curGoing=e.rsvp.filter(x=>x.s==='ja'&&x!==r).length;
   if(curGoing>=maxS){
    targetStatus='wachtlijst';
    toast(L('joined_waitlist'));
   }
  }
  if(r){
   // Verplaats achteraan in de rij als iemand nieuw op de wachtlijst komt
   if(targetStatus==='wachtlijst'&&r.s!=='wachtlijst'){
    e.rsvp=e.rsvp.filter(x=>x!==r);
    e.rsvp.push({uid:actorId,name:actor,s:'wachtlijst',avatar:myAv,bio:myBio,favSport:mySp});
   }else{
    r.s=targetStatus;r.name=actor;r.uid=actorId;r.avatar=myAv;r.bio=myBio;r.favSport=mySp;
   }
  }else{
   e.rsvp.push({uid:actorId,name:actor,s:targetStatus,avatar:myAv,bio:myBio,favSport:mySp});
  }
  normalizeWaitlist(e);
 }
 if(a==='addcar'){if(!needName())return;const s=Math.max(1,Math.min(8,+$('#seats').value||1));e.cars.push({id:uid(),driverUid:actorId,driver:actor,seats:s,rack:$('#rack').checked,riders:[]});toast('🚗')}
 if(a==='delcar'){const c=e.cars.find(c=>c.id===b.dataset.id);if(!c||((c.driverUid&&c.driverUid!==actorId)&&c.driver.toLowerCase()!==actor.toLowerCase()))return;e.cars=e.cars.filter(x=>x.id!==c.id)}
 if(a==='join'){if(!needName())return;const c=e.cars.find(c=>c.id===b.dataset.id);if((c.driverUid&&c.driverUid===actorId)||c.driver.toLowerCase()===actor.toLowerCase())return;
  e.cars.forEach(x=>x.riders=x.riders.filter(r=>(r.uid?r.uid!==actorId:(r.name||r).toLowerCase()!==actor.toLowerCase())));if(c.riders.length<c.seats)c.riders.push({uid:actorId,name:actor})}
 if(a==='leave'){const c=e.cars.find(c=>c.id===b.dataset.id);c.riders=c.riders.filter(r=>(r.uid?r.uid!==actorId:(r.name||r).toLowerCase()!==actor.toLowerCase()))}
 if(a==='claim'){if(!needName())return;const g=e.gear.find(g=>g.id===b.dataset.id);g.by=actor;g.byUid=actorId}
 if(a==='release'){const g=e.gear.find(g=>g.id===b.dataset.id);if((g.byUid&&g.byUid===actorId)||g.by.toLowerCase()===actor.toLowerCase()||!actor){g.by='';g.byUid=''}else return toast(g.by)}
 if(a==='addgear'){const i=$('#newgear'),v=i.value.trim();if(!v)return;e.gear.push({id:uid(),text:v,by:'',byUid:''})}
 await saveEvent(e);render()});

document.addEventListener('change',async ev=>{
 if(ev.target.id==='prof-avatar-file'){
  const f=ev.target.files[0];if(!f||!user)return;
  try{
   const dataUrl=await compressAvatar(f);
   try{localStorage.setItem('sp_avatar_'+user.id,dataUrl)}catch(x){}
   const {data,error}=await sb.auth.updateUser({data:{avatar_url:dataUrl}});
   if(error)return toast(error.message);
   if(data.user)user=data.user;
   for(const evItem of EV){
    let changed=false;
    (evItem.rsvp||[]).forEach(r=>{if(r.uid===user.id){r.avatar=dataUrl;changed=true;}});
    if(changed)await saveEvent(evItem);
   }
   toast('✅');
   openAuthModal();render();
  }catch(x){}
  return;
 }
 if(ev.target.id==='f-banner-photo'){
  const f=ev.target.files[0];if(!f||!draft)return;
  try{
   toast('Bannerfoto verwerken…',1500);
   draft.bannerPhoto=await compressBannerPhoto(f);
   draft.bannerStyle='photo';
   render();
  }catch(x){toast('Kon foto niet laden')}
  return;
 }
 if(ev.target.id!=='f-gpx')return;const f=ev.target.files[0];if(!f)return;readForm();
 const r=new FileReader();r.onload=()=>{try{draft.gpx=parseGPX(r.result);toast(draft.gpx.dist.toFixed(1)+' km')}catch(x){toast('GPX error')}render()};r.readAsText(f)});
document.addEventListener('input',async ev=>{
 if(ev.target.id==='me'){S.me=ev.target.value;try{localStorage.setItem('sp_me',S.me);loadNotifs();updateBellBadges()}catch(x){}}
 if(ev.target.id==='list-search'){
  const pos=ev.target.selectionStart;
  searchQ=ev.target.value;
  await render();
  const inp=$('#list-search');
  if(inp){inp.focus();try{inp.setSelectionRange(pos,pos)}catch(x){}}
 }
});
document.addEventListener('keydown',ev=>{
 if(ev.key==='Escape'){
  const m=$('#modal');
  if(m&&!m.classList.contains('hidden')){
   ev.preventDefault();
   closeModal();
  }
  return;
 }
 if(ev.key!=='Enter')return;
 const el=ev.target;
 if(el.tagName==='TEXTAREA')return;
 const map={
  'newgear':'[data-act=addgear]',
  'chatin':'[data-act=send]',
  'auth-email':'[data-act=dologin], [data-act=dosignup]',
  'auth-pass':'[data-act=dologin], [data-act=dosignup]',
  'auth-name':'[data-act=dosignup]',
  'sb-url':'[data-act=savesb]',
  'sb-key':'[data-act=savesb]',
  'seats':'[data-act=addcar]',
  'f-title':'[data-act=create]',
  'f-loc':'[data-act=create]',
  'f-owner':'[data-act=create]',
  'me':'[data-act=rsvp][data-s=ja]',
  'prof-name':'[data-act=saveprofile]',
  'prof-bio':'[data-act=saveprofile]'
 };
 if(map[el.id]){
  ev.preventDefault();
  const btn=document.querySelector(map[el.id]);
  if(btn)btn.click();
 }
});
addEventListener('hashchange',render);
boot();