// Report fatal runtime errors on-screen so they are diagnosable on mobile without DevTools.
// Default to the source-based BBM Android 1.0.0.72 interface.
// The 2013 skin styles are scoped to this root attribute; without it they silently never apply.
document.documentElement.setAttribute('data-bbm-ui','android');
(function installBBMErrorScreen(){
 const show=(kind,message,line)=>{
  try{
   const root=document.getElementById('app')||document.body;
   if(!root)return;
   let panel=document.getElementById('bbm-runtime-error');
   if(!panel){panel=document.createElement('main');panel.id='bbm-runtime-error';panel.setAttribute('role','alert');panel.style.cssText='min-height:100vh;box-sizing:border-box;padding:24px;background:#f5f7f8;color:#18232b;font:14px/1.5 system-ui, sans-serif;white-space:pre-wrap;overflow-wrap:anywhere';root.replaceChildren(panel)}
   const heading=document.createElement('h2');heading.textContent='BBMate mengalami error';heading.style.cssText='margin:0 0 12px;font-size:20px';
   const detail=document.createElement('pre');detail.style.cssText='white-space:pre-wrap;overflow-wrap:anywhere;margin:0';
   detail.textContent=kind+': '+String(message||'Error tidak diketahui')+(line?'\nBaris: '+line:'');
   panel.replaceChildren(heading,detail);
  }catch(_){}
 };
 window.addEventListener('error',event=>show('JavaScript error',event.message||event.error?.message,event.lineno));
 window.addEventListener('unhandledrejection',event=>show('Promise rejection',event.reason?.message||event.reason));
})();
const {createClient}=supabase;
const BBM_REMEMBER_KEY='bbmate-remember-session';
function rememberSessionEnabled(){try{return localStorage.getItem(BBM_REMEMBER_KEY)!=='false'}catch(error){return true}}
const sessionStorageAdapter={
 getItem:async key=>{try{return (rememberSessionEnabled()?localStorage:sessionStorage).getItem(key)}catch(error){return null}},
 setItem:async(key,value)=>{try{(rememberSessionEnabled()?localStorage:sessionStorage).setItem(key,value);(rememberSessionEnabled()?sessionStorage:localStorage).removeItem(key)}catch(error){}},
 removeItem:async key=>{try{localStorage.removeItem(key);sessionStorage.removeItem(key)}catch(error){}}
};
const sb=createClient(BBM_CONFIG.supabaseUrl,BBM_CONFIG.supabaseAnonKey,{auth:{storage:sessionStorageAdapter,persistSession:true,autoRefreshToken:true,detectSessionInUrl:true}});
// User-overridable local asset slots. Missing files resolve to authored BBMate fallbacks without console noise.
const BBM_ASSET_FALLBACKS={logo:'./icons/bbmate.svg',chats:'./assets/bbm/custom/ui-chat.svg',contacts:'./assets/bbm/custom/ui-contacts.svg',groups:'./assets/bbm/custom/ui-groups.svg',updates:'./assets/bbm/custom/ui-updates.svg',invites:'./assets/bbm/custom/ui-invites.svg',ping:'./assets/bbm/custom/ui-ping.svg',pingMessage:'./assets/bbm/custom/ui-ping.svg',send:'./assets/bbm/custom/ui-send.svg',attach:'./assets/bbm/custom/ui-attach.svg',emoji:'./assets/bbm/custom/ui-emoji.svg',avatar:null,receiptSent:null,receiptDelivered:null,receiptRead:null,availability:null,emoticon:null,pingSound:'./assets/bbm/android2013/res/raw/notification_bbm.wav',notificationSound:'./assets/bbm/android2013/res/raw/notification_bbm.wav',messageSound:'./assets/bbm/android2013/res/raw/beep.ogg'};
let BBM_ASSET_MAP={};
async function fetchBBMAssetManifest(){const controller=new AbortController(),timer=setTimeout(()=>controller.abort(),2500);try{const response=await fetch('./assets/bbm/manifest.json',{cache:'no-store',signal:controller.signal});return response.ok?await response.json():null}finally{clearTimeout(timer)}}
async function initBBMAssets(){try{const manifest=await fetchBBMAssetManifest();if(manifest)BBM_ASSET_MAP=manifest.slots||manifest}catch{}finally{applyBBMAssets()}}
function bbmAsset(slot){const file=BBM_ASSET_MAP[slot];if(typeof file!=='string'||!file)return BBM_ASSET_FALLBACKS[slot]??null;const clean=file.replace(/^\/+/, '');if(clean.startsWith('../assets-reserve/'))return './'+clean.slice(3);return './assets/bbm/'+clean.replace(/\.\./g,'')}
function applyBBMAssets(){document.querySelectorAll('[data-bbm-asset]').forEach(img=>{const fallback=BBM_ASSET_FALLBACKS[img.dataset.bbmAsset]??'';img.onerror=()=>{img.onerror=null;if(fallback)img.src=fallback;else img.remove()};const src=bbmAsset(img.dataset.bbmAsset);if(src)img.src=src;else img.remove()})}
const bbmAssetsReady=initBBMAssets();
const app=document.getElementById('app');
const $=id=>document.getElementById(id);
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
let voiceRecorder=null,voiceChunks=[],voiceStream=null,voiceRecipient=null,voiceStartedAt=0;
let inviteView='received';
let contactLayout='grid';
try{contactLayout=localStorage.getItem('bbmate-contact-layout')==='list'?'list':'grid'}catch(error){}
// Ephemeral BBM-style typing indicator. Uses Realtime Broadcast only; no database/schema changes.
let typingChannel=null,typingClearTimer=null,typingLastSent=0;
function stopTypingChannel(){if(typingClearTimer)clearTimeout(typingClearTimer);typingClearTimer=null;if(typingChannel){sb.removeChannel(typingChannel);typingChannel=null}}
function startTypingChannel(peerId){stopTypingChannel();if(!me||!peerId)return;const pair=[me.id,peerId].sort().join('-');typingChannel=sb.channel('typing-'+pair,{config:{broadcast:{self:false}}}).on('broadcast',{event:'typing'},({payload})=>{if(active!==peerId||payload?.user_id!==peerId)return;const line=$('chatPeerStatus');if(!line)return;line.textContent='sedang mengetik…';if(typingClearTimer)clearTimeout(typingClearTimer);typingClearTimer=setTimeout(()=>{if(active===peerId&&line.isConnected)line.textContent=line.dataset.idle||'Tersedia'},1800)}).subscribe()}
function sendTypingSignal(){if(!typingChannel||!active)return;const now=Date.now();if(now-typingLastSent<900)return;typingLastSent=now;typingChannel.send({type:'broadcast',event:'typing',payload:{user_id:me.id}}).catch(()=>{})}

// ===== BBMate FX: bunyi buatan sendiri via Web Audio; tidak memakai aset BBM tanpa izin. =====
function soundEnabled(){try{return localStorage.getItem('bbmate-sound')!=='off'}catch(e){return true}}
function setSoundEnabled(on){try{localStorage.setItem('bbmate-sound',on?'on':'off')}catch(e){}}
let bbmAudioContext=null,bbmAudioPlayers={},bbmAudioUnlockers={};
const BBM_SOUND_SLOT={ping:'pingSound',notification:'notificationSound',message:'messageSound'};
function getBBMAudioPlayer(kind){
 const slot=BBM_SOUND_SLOT[kind],src=slot?bbmAsset(slot):null;
 if(!src||typeof Audio==='undefined')return null;
 if(!bbmAudioPlayers[kind]||bbmAudioPlayers[kind].src!==new URL(src,location.href).href){
  const player=new Audio(src);player.preload='auto';player.volume=.9;bbmAudioPlayers[kind]=player;
 }
 return bbmAudioPlayers[kind];
}
function getBBMAudioContext(){
 const AudioContextClass=window.AudioContext||window.webkitAudioContext;
 if(!AudioContextClass)return null;
 if(!bbmAudioContext||bbmAudioContext.state==='closed'){try{bbmAudioContext=new AudioContextClass()}catch(error){console.warn('BBMate AudioContext unavailable:',error?.message||error);return null}}
 return bbmAudioContext;
}
// Unlock HTML audio and Web Audio together from a real tap/key gesture on mobile.
function unlockAudio(){
 const context=getBBMAudioContext();
 let contextReady=Promise.resolve(false);
 if(context){try{contextReady=context.resume().then(()=>context.state==='running').catch(error=>{console.warn('BBMate audio unlock failed:',error?.message||error);return false})}catch(error){console.warn('BBMate audio unlock failed:',error?.message||error)}}
 for(const kind of Object.keys(BBM_SOUND_SLOT)){
  const player=getBBMAudioPlayer(kind);if(!player)continue;
  // Use a separate muted element for the unlock gesture so it cannot interrupt
  // the real PING that may be triggered by the same tap.
  let unlocker=bbmAudioUnlockers[kind];
  if(!unlocker||unlocker.src!==player.src){unlocker=new Audio(player.src);unlocker.preload='auto';bbmAudioUnlockers[kind]=unlocker}
  unlocker.muted=true;
  try{const started=unlocker.play();if(started&&typeof started.then==='function')started.then(()=>{unlocker.pause();try{unlocker.currentTime=0}catch(_){} }).catch(()=>{})}catch(_){}
 }
 return contextReady;
}
document.addEventListener('pointerdown',()=>{unlockAudio()},{capture:true,passive:true});
document.addEventListener('keydown',()=>{unlockAudio()},{capture:true});
const BBM_SOUND_PATTERNS={
 ping:[{frequency:784,duration:.10,delay:0,gain:.13,type:'triangle'},{frequency:1046.5,duration:.13,delay:.12,gain:.12,type:'sine'},{frequency:1318.5,duration:.10,delay:.29,gain:.075,type:'sine'}],
 notification:[{frequency:659.25,duration:.12,delay:0,gain:.065,type:'sine'}],
 message:[{frequency:880,duration:.065,delay:0,gain:.05,type:'triangle'}]
};
async function playBbmSound(kind){
 if(!soundEnabled())return false;
 const player=getBBMAudioPlayer(kind);
 if(player){
  try{player.pause();player.currentTime=0;player.muted=false;await player.play();return true}
  catch(error){console.warn('BBMate original audio playback failed:',error?.message||error)}
 }
 const context=getBBMAudioContext(),tones=BBM_SOUND_PATTERNS[kind];if(!context||!tones)return false;
 try{
  if(context.state!=='running')await context.resume();
  if(context.state!=='running'||!soundEnabled())return false;
  const base=context.currentTime+.025;
  for(const tone of tones){
   const start=base+tone.delay,oscillator=context.createOscillator(),gain=context.createGain();
   oscillator.type=tone.type;oscillator.frequency.setValueAtTime(tone.frequency,start);
   gain.gain.setValueAtTime(.0001,start);gain.gain.exponentialRampToValueAtTime(tone.gain,start+.012);gain.gain.exponentialRampToValueAtTime(.0001,start+tone.duration);
   oscillator.connect(gain);gain.connect(context.destination);oscillator.start(start);oscillator.stop(start+tone.duration+.025);
  }
  return true;
 }catch(error){console.warn('BBMate sound playback failed:',error?.message||error);return false}
}
function playPingSound(){return playBbmSound('ping')}
function playNotificationSound(){return playBbmSound('notification')}
function playMessageSound(){return playBbmSound('message')}
function shakeScreen(){const el=document.querySelector('.app-shell')||document.body;el.classList.remove('ping-shake');void el.offsetWidth;el.classList.add('ping-shake');setTimeout(()=>el.classList.remove('ping-shake'),700)}
function vibrateEnabled(){try{return localStorage.getItem('bbmate-vibrate')!=='off'}catch(error){return true}}
function setVibrateEnabled(on){try{localStorage.setItem('bbmate-vibrate',on?'on':'off')}catch(error){}}
function doPingEffects(){playPingSound();shakeScreen();if(vibrateEnabled())try{if(navigator.vibrate)navigator.vibrate([200,80,200,80,300])}catch(e){}}
// ===== Dialog buatan sendiri: pengganti prompt()/confirm() bawaan browser =====
function askDialog({title,message='',input=false,value='',placeholder='',okText='OK',cancelText='Batal'}){
 return new Promise(resolve=>{
  const back=document.createElement('div');back.className='modal-back';
  const box=document.createElement('div');box.className='modal ask-dialog';box.setAttribute('role','dialog');box.setAttribute('aria-modal','true');
  const h=document.createElement('h3');h.textContent=title;box.append(h);
  if(message){const p=document.createElement('p');p.textContent=message;box.append(p)}
  let field=null;if(input){field=document.createElement('input');field.type='text';field.value=value;field.placeholder=placeholder;field.maxLength=4000;box.append(field)}
  const ok=document.createElement('button');ok.type='button';ok.className='primary';ok.textContent=okText;
  const cancel=document.createElement('button');cancel.type='button';cancel.className='primary ask-cancel';cancel.textContent=cancelText;
  const onKey=e=>{if(e.key==='Escape')close(null);else if(e.key==='Enter'&&input)close(field.value)};
  const close=v=>{document.removeEventListener('keydown',onKey);back.remove();resolve(v)};
  ok.onclick=()=>close(input?field.value:true);cancel.onclick=()=>close(null);back.onclick=e=>{if(e.target===back)close(null)};
  document.addEventListener('keydown',onKey);box.append(ok,cancel);back.append(box);document.body.append(back);(field||ok).focus();
 });
}
const askText=(title,placeholder,value='')=>askDialog({title,input:true,placeholder,value});
const askConfirm=(title,message)=>askDialog({title,message}).then(v=>v===true);
const REACTIONS=['👍','❤️','😂','😮','😢','🔥','👏','🙏'];
function pickReaction(){
 return new Promise(resolve=>{
  const back=document.createElement('div');back.className='modal-back';
  const box=document.createElement('div');box.className='modal ask-dialog';box.setAttribute('role','dialog');box.setAttribute('aria-modal','true');
  const h=document.createElement('h3');h.textContent='Pilih reaksi';box.append(h);
  const row=document.createElement('div');row.className='reaction-pick';
  const close=v=>{back.remove();resolve(v)};
  REACTIONS.forEach(e=>{const b=document.createElement('button');b.type='button';b.textContent=e;b.setAttribute('aria-label','Reaksi '+e);b.onclick=()=>close(e);row.append(b)});
  const cancel=document.createElement('button');cancel.type='button';cancel.className='primary ask-cancel';cancel.textContent='Batal';cancel.onclick=()=>close(null);
  back.onclick=e=>{if(e.target===back)close(null)};box.append(row,cancel);back.append(box);document.body.append(back);
 });
}

// ===== Realtime sejak login: satu kanal untuk semua pesan masuk, pembaruan baca, edit, dan tarik pesan =====
let inbox=null;
function stopInbox(){if(inbox){sb.removeChannel(inbox);inbox=null}}
function refreshVisibleReactions(){const isGroup=!!activeGroup;document.querySelectorAll('#conversation [data-message-id]').forEach(b=>renderReactions(b,{id:b.dataset.messageId},isGroup))}
function startInbox(){
 stopInbox();if(!me)return;
 const uid=me.id;
 inbox=sb.channel('inbox-'+uid)
  .on('postgres_changes',{event:'INSERT',schema:'public',table:'messages',filter:'recipient_id=eq.'+uid},onIncomingMessage)
  .on('postgres_changes',{event:'UPDATE',schema:'public',table:'messages',filter:'recipient_id=eq.'+uid},onMessageChanged)
  .on('postgres_changes',{event:'UPDATE',schema:'public',table:'messages',filter:'sender_id=eq.'+uid},onMessageChanged)
  .on('postgres_changes',{event:'*',schema:'public',table:'friendships'},()=>loadFriends())
  .on('postgres_changes',{event:'*',schema:'public',table:'message_reactions'},()=>refreshVisibleReactions())
  .on('postgres_changes',{event:'*',schema:'public',table:'status_posts'},()=>{if(tab==='feeds')loadFeed()})
  .on('postgres_changes',{event:'*',schema:'public',table:'group_members'},()=>{if(tab==='groups')loadGroups()})
  .subscribe();
}
function onIncomingMessage(payload){
 const m=payload&&payload.new;if(!m||!me)return;
 if(m.id&&m.recipient_id===me.id)sb.rpc('mark_message_delivered',{p_ids:[m.id]}).then(({error})=>{if(error)console.warn('Delivered receipt failed',error.message)});
 const isPing=m.body==='📣 PING!';
 if(active&&!activeGroup&&m.sender_id===active){draw(m,true);refreshChatList();return}
 refreshChatList();
 const friend=friends.find(f=>f.id===m.sender_id);const who=friend?.display_name||'Seseorang';
 if(isPing){doPingEffects();toast('📣 PING dari '+who+'!')}
 else{playNotificationSound();toast('Pesan baru dari '+who)}
}
function onMessageChanged(payload){
 const m=payload&&payload.new;if(!m||!me)return;
 if(active&&!activeGroup&&((m.sender_id===active&&m.recipient_id===me.id)||(m.sender_id===me.id&&m.recipient_id===active)))draw(m);
 refreshChatList();
}
document.addEventListener('visibilitychange',()=>{if(document.visibilityState==='visible'&&me&&$('peopleList')){refreshChatList()}});

let me=null,profile=null,active=null,activeGroup=null,channel=null,friends=[],recentChats={},groupNames={},tab='chats',emojiOpen=false,privateOffset=0,groupOffset=0;

// UI preference only; authentication/session data remains managed by Supabase Auth.
function getBBMUiMode(){return 'android'}
function setBBMUiMode(){document.documentElement.dataset.bbmUi='android';return 'android'}
document.documentElement.dataset.bbmUi='android';

// Original BBM emoticon files with legacy token aliases.
const LEGACY_EMOTICON_MAP={"smile":"01","grin":"03","laugh":"04","wink":"02","love":"0b","kiss":"0c","cool":"25","sad":"18","cry":"19","angry":"1a","shock":"1e","sick":"16","tongue":"09","think":"34","blush":"1b","sleep":"41","thumb":"36","heart":"38","pray":"06","party":"08"};
const BBM2013_EMOTICONS=[["01","SMILE"],["02","WINK"],["03","BIG_SMILE"],["04","LAUGHING"],["05","ROTFL"],["06","BIG_HUG"],["07","DANCING"],["08","PARTY"],["09","TONGUE_OUT"],["0a","EYELASHES"],["0b","LOVE_STRUCK"],["0c","KISS"],["0d","STRAIGHT_FACE"],["0e","RAISED_EYEBROW"],["0f","SARCASTIC"],["10","NOT_INTERESTED"],["12","TALK_TO_THE_HAND"],["13","EYES_ROLLING"],["14","DONT_KNOW"],["15","CONFUSED"],["16","SICK"],["17","FEELING_BEAT_UP"],["18","SAD"],["19","CRYING"],["1a","ANGRY"],["1b","EMBARRASSED"],["1c","WHEW"],["1d","HUH"],["1e","SURPRISED"],["1f","CANT_WATCH"],["20","YAWN"],["21","LIPS_SEALED"],["22","ANGEL"],["23","DEVIL"],["24","NERD"],["25","COOL"],["26","ON_THE_PHONE"],["27","ONE_MOMENT"],["28","CALL_ME"],["29","COFFEE"],["2a","BEER"],["2b","WINE"],["2c","DINNERWARE"],["2d","ROSE_FLOWER"],["2e","GIFT"],["2f","BIRTHDAY_CAKE"],["30","GOLD_STAR"],["31","AEROPLANE"],["32","DRIVING"],["33","MUSIC_NOTE"],["34","THINKING"],["35","WAITING"],["36","YES"],["37","NO"],["38","HEART"],["39","BROKEN_HEART"],["3c","EARS_COVERED"],["3d","ROCK_ON"],["41","SLEEPING"],["42","CRAZY"],["43","DIZZY"],["44","DROOLING"],["45","DOH"],["46","STEAM_FROM_EARS"],["48","PEACE_SIGN"],["4c","SNOW"],["4d","SUN"],["4e","RAIN"],["4f","STORM"],["53","PICTURE"],["55","IDEA"],["58","GTG"],["5b","BLANK"]];
let EMOTICONS=BBM2013_EMOTICONS;
let BBM_ORIGINAL_EMOTICON_ASSET_IDS={};
function customEmoticonData(name){
 const raw=String(LEGACY_EMOTICON_MAP[String(name||'')]||String(name||'').replace(/^emoticon_/, '').replace(/^0x/i,'')).toLowerCase();
 const direct=raw.padStart(2,'0');
 if(raw.length<=2&&BBM2013_EMOTICONS.some(([id])=>id===direct))return './assets/bbm/android2013/res/drawable/emoticon_0x'+direct+'.png';
 const order=String(parseInt(raw,10)||0).padStart(3,'0');
 const sourceId=BBM_ORIGINAL_EMOTICON_ASSET_IDS[order];
 if(sourceId&&BBM2013_EMOTICONS.some(([id])=>id===sourceId))return './assets/bbm/android2013/res/drawable/emoticon_0x'+sourceId+'.png';
 const numeric=/^\d{3}$/.test(raw)?parseInt(raw,10):(parseInt(raw,16)||1);
 return './assets/bbm/emoticon/emoticon_'+String(numeric).padStart(3,'0')+'.png';
}
function emoticonFile(name){return customEmoticonData(name)}
function emoticonHTMLImage(name,size=26){const src=emoticonFile(name);return src?'<img class="bbm-emoticon-image" src="'+esc(src)+'" alt="Emotikon" width="'+size+'" height="'+size+'" loading="lazy">':''}
function composerText(root=$('messageInput')){
 if(!root)return '';
 const read=node=>{
  if(node.nodeType===Node.TEXT_NODE)return node.nodeValue||'';
  if(node.nodeType!==Node.ELEMENT_NODE)return '';
  if(node.dataset?.emot)return '[bbm:'+node.dataset.emot+']';
  if(node.dataset?.flag)return '[bbmflag:'+node.dataset.flag+']';
  if(node.tagName==='BR')return '\n';
  return [...node.childNodes].map(read).join('');
 };
 return [...root.childNodes].map(read).join('');
}
function appendComposerText(root,value){
 const source=String(value||''),re=/\[bbm:([a-z0-9_-]+)\]|\[bbmflag:([a-z0-9_]+)\]/gi;let last=0,match;
 while((match=re.exec(source))){
  if(match.index>last)root.append(document.createTextNode(source.slice(last,match.index)));
  if(match[2]){const span=document.createElement('span');span.className='composer-emot bbm-flag-emoji';span.dataset.flag=match[2];span.contentEditable='false';span.textContent=bbmFlagEmoji(match[2]);root.append(span);last=re.lastIndex;continue}
  const src=emoticonFile(match[1]);
  if(src){
   const span=document.createElement('span');span.className='composer-emot';span.dataset.emot=match[1];span.contentEditable='false';
   const img=document.createElement('img');img.className='bbm-emoticon-image';img.src=src;img.alt='Emotikon';img.width=22;img.height=22;img.onerror=()=>span.remove();
   span.append(img);root.append(span);
  }else root.append(document.createTextNode(match[0]));
  last=re.lastIndex;
 }
 if(last<source.length)root.append(document.createTextNode(source.slice(last)));
}
function setComposerText(value){const input=$('messageInput');if(!input)return;input.replaceChildren();appendComposerText(input,value)}
function insertComposerText(value){
 const input=$('messageInput');if(!input)return;input.focus();
 const selection=window.getSelection();let range=selection&&selection.rangeCount?selection.getRangeAt(0):null;
 if(!range||!input.contains(range.commonAncestorContainer)){range=document.createRange();range.selectNodeContents(input);range.collapse(false)}
 range.deleteContents();const holder=document.createElement('div');appendComposerText(holder,value);
 const nodes=[...holder.childNodes],fragment=document.createDocumentFragment();nodes.forEach(node=>fragment.append(node));range.insertNode(fragment);
 const last=nodes[nodes.length-1];if(last){range.setStartAfter(last);range.collapse(true);selection.removeAllRanges();selection.addRange(range)}
}
const AUTOTEXT=[
 ['Senang, Ketawa & Semangat',['(n_n)','(∩_∩)','☺','ツ','(✿◠‿✿)','ヽ(*´∀｀)ノ','ː̗(^▽^)ː̖','ヾ( ﾟ∀ﾟ)ﾉﾞ','=D','=))','нªª˘°˘нªª˘°˘нªª˘°˘','Wɑº°˚ ˚°º≈kɑº°˚ ˚°º≈=))','(*^▽^*)','ヽ(・∀・*)ﾉ','(˘-˘)ง','\\(^o^)/','\\(≧∇≦)/','╭(^▽^)╯','ヾ(´^ω^)ノ♪','(^o^)V','♉ (˘♢˘) ♉','(y)˚°◦(y)','( >͡ .̮ Ơ̴͡ )*',';)']],
 ['Cinta, Sayang & Manja',['( ♥͡▽♥͡ )','(♥ε♥)','ƪ(♥ε♥)ʃ','(♥͡з♥͡)','ヽ（´３）ﾉ♪','( ° -⌣ ´ -)ε ´ - °)','({})','(˘ʃƪ˘)',"(っ'з')っ(˘ε˘)",'(‾▽‾)♥(‾⌣‾)','(ɔ ˘⌣˘)♥(˘⌣˘ c)','(з´⌣ε)','(´⌣ʃƪ)♡']],
 ['Sedih, Galau & Nangis',['(⌣́_⌣̀)','(⌣_ ⌣!!)','(◡‿◡)','(╯︵╰,)','(っ╯_╰˘)','(˘ε˘ƪ)','(-̩̩̩-͡ ̗--̩̩̩͡ )','(Ｔ^Ｔ)','(╥_╥)','(Ｔ▽Ｔ)',"(⌣́_⌣̀)\\('́⌣'̀ )",'(╯• ε •╰)','\\(´ー｀)┌']],
 ['Marah, Kesal & Berantem',['(⌂´#)','(╯҂ ‵□′)╯\u0060','Щ(ºДºщ)','(۳ ˚Д˚)۳','( ° -ω´-)','(¬¬")','(¬ ¬)','(‾^‾)','(Q╰_╯)==○☆‎(x,☉")','(“¬_¬)–o)*з*)ː̖́','( ˚☐° >ɔ-(´̩ε ̩ƍ)\u0060','(!☐´)づ)˚з°)','Ψ(▸_ ◂✗)']],
 ['Kaget, Bingung & Panik',['(!!˚☐˚)','(˚☐˚!!)','( ゜O ゜)','（￣□￣；）','ƪ(° ̯˚ ʃ)','O.o','(๑_๑)','(>_<)','ヽ(´Д;)ﾉ','ヽ(´Д｀;≡;´Д｀)丿','~ ~ (\\ ‾o‾)/','~ ~ \\(!!˚☐˚)/','┐(´_)┌']],
 ['Ngantuk, Capek & Malas',['(Θ˛Θƪ)','(* O *)','*yawn*','(@_@)','(✗_✘)','ƪ(‾ε‾“)ʃ','╮(^▽^)╭','~╮(╯_╰")╭','(•͡˘˛˘ •͡)','( ..•˘___˘• .. )']],
 ['Aksi, Lucu & Random',['(˘ڡ˘)','(ʃƪ˘ڡ˘)','♪(´ε )','(~_~)','(♉ . ♉)','(˘ʃƪ)','(*＾□＾)八(＾□＾*)','(ノ＾ω＾)ハ(＾ω＾ )ノ','(ʃ⌣ƪ) Ciluuuuk ƪ_(☉▿▿▿▿▿▿☉)_ʃ Baaa',"┐('o'┐)(┌','┐)┐(˘–˘ )┌",'┌(_o_)┐','\\__~(˘▾˘~)','( ´(oo) )']],
 ['Simbol & Zodiak',['♈','♉','♊','♋','♌','♍','♎','♏','♐','♑','♒','♓','☮','☯','☽','☾','☠','☢','☣','★','☆','♩','♪','♫','♬','♥','♡','✿','❀']]
];
let emoticonPage=0;
const EMOTICONS_PER_PAGE=40;
async function renderEmojiPicker(mode='emoticons'){
 const panel=$('emojiPanel');if(!panel)return;
 await bbmEmoticonMapReady;
 if(mode!=='emoticons')emoticonPage=0;
 const first=emoticonPage*EMOTICONS_PER_PAGE;
 const visibleEmoticons=EMOTICONS.slice(first,first+EMOTICONS_PER_PAGE);
 const emoticonButtons=visibleEmoticons.map(([key,label])=>'<button type="button" data-emot="'+key+'" title="'+label+'">'+emoticonHTMLImage(key,34)+'</button>').join('');
 const pageCount=Math.ceil(EMOTICONS.length/EMOTICONS_PER_PAGE);
 const pager='<div class="emoticon-pager"><button type="button" data-emot-page="-1" '+(emoticonPage===0?'disabled':'')+' aria-label="Emotikon sebelumnya">‹</button><span>'+(first+1)+'–'+Math.min(first+EMOTICONS_PER_PAGE,EMOTICONS.length)+' / '+EMOTICONS.length+'</span><button type="button" data-emot-page="1" '+(emoticonPage>=pageCount-1?'disabled':'')+' aria-label="Emotikon berikutnya">›</button></div>';
 const autotextGroups=AUTOTEXT.map(([category,items])=>'<section class="autotext-category"><strong>'+category+'</strong><div class="autotext-grid">'+items.map(value=>'<button type="button" class="autotext-item" data-autotext="'+encodeURIComponent(value)+'" title="Masukkan '+esc(value)+'">'+esc(value)+'</button>').join('')+'</div></section>').join('');
 panel.innerHTML='<div class="emoji-modebar"><button type="button" data-picker-mode="emoticons" class="'+(mode==='emoticons'?'active':'')+'">Emotikon nostalgia</button><button type="button" data-picker-mode="autotext" class="'+(mode==='autotext'?'active':'')+'">AutoText klasik</button></div><div class="emoji-picker-content">'+(mode==='emoticons'?'<div class="emoticon-grid">'+emoticonButtons+'</div>'+pager:autotextGroups)+'</div>';
 panel.querySelectorAll('[data-picker-mode]').forEach(button=>button.onclick=()=>renderEmojiPicker(button.dataset.pickerMode));
 panel.querySelectorAll('[data-emot-page]').forEach(button=>button.onclick=()=>{emoticonPage=Math.max(0,Math.min(pageCount-1,emoticonPage+Number(button.dataset.emotPage)));renderEmojiPicker('emoticons')});
 panel.querySelectorAll('[data-emot]').forEach(button=>button.onclick=()=>insertComposerText('[bbm:emoticon_'+button.dataset.emot+']'));
 panel.querySelectorAll('[data-autotext]').forEach(button=>button.onclick=()=>insertComposerText(decodeURIComponent(button.dataset.autotext)));
}
let BBM_ORIGINAL_TEXT_EMOTICONS=[];
let BBM_ORIGINAL_FLAG_TOKENS=[];
const bbmFlagMapReady=(async()=>{
 try{
  const response=await fetch('./assets-reserve/bbm-all/res/raw/flags.json',{cache:'force-cache'});
  if(!response.ok)return;
  const entries=await response.json();
  BBM_ORIGINAL_FLAG_TOKENS=entries.flatMap(entry=>(entry.texts||[]).map(token=>({token,code:String(entry.screenshot||entry.name||'').toLowerCase().replace(/^flag_/,'')}))).filter(item=>item.token&&item.code).sort((a,b)=>b.token.length-a.token.length);
 }catch(error){BBM_ORIGINAL_FLAG_TOKENS=[]}
})();
function bbmFlagEmoji(code){
 const key=String(code||'').toLowerCase();
 const tags={
  eng:[0x1F3F4,0xE0067,0xE0062,0xE0065,0xE006E,0xE0067,0xE007F],
  sct:[0x1F3F4,0xE0067,0xE0062,0xE0073,0xE0063,0xE0074,0xE007F],
  wls:[0x1F3F4,0xE0067,0xE0062,0xE0077,0xE006C,0xE0073,0xE007F]
 };
 if(tags[key])return String.fromCodePoint(...tags[key]);
 if(key==='ks')return '🇽🇰';
 if(/^[a-z]{2}$/.test(key))return String.fromCodePoint(...[...key.toUpperCase()].map(char=>127397+char.charCodeAt(0)));
 return '🏳️';
}
const bbmEmoticonMapReady=(async()=>{
 try{
  const response=await fetch('./assets-reserve/bbm-all/res/raw/emoticons.json',{cache:'force-cache'});
  if(!response.ok)return;
  const entries=await response.json();
  const usableEntries=entries.filter(entry=>Number(entry.order)>0);
  BBM_ORIGINAL_EMOTICON_ASSET_IDS=Object.fromEntries(usableEntries.map(entry=>[String(entry.order).padStart(3,'0'),String(entry.hex||'').replace(/^0x/i,'').toLowerCase().padStart(2,'0')]));
  BBM_ORIGINAL_TEXT_EMOTICONS=entries.flatMap(entry=>Number(entry.order)>0?(entry.texts||[]).map(token=>({token,id:String(entry.order).padStart(3,'0')})):[]).filter(item=>item.token).sort((a,b)=>b.token.length-a.token.length);
  await bbmFlagMapReady;
  EMOTICONS=usableEntries.slice().sort((a,b)=>a.order-b.order).map(entry=>[String(entry.order).padStart(3,'0'),entry.name||('Emotikon '+entry.order)]);
 }catch(error){BBM_ORIGINAL_EMOTICON_ASSET_IDS={};BBM_ORIGINAL_TEXT_EMOTICONS=[]}
})();
function normalizeBBMEmoticons(value){
 let text=String(value??'');
 if(BBM_ORIGINAL_FLAG_TOKENS.length)for(const item of BBM_ORIGINAL_FLAG_TOKENS)if(text.includes(item.token))text=text.split(item.token).join('[bbmflag:'+item.code+']');
 if(BBM_ORIGINAL_TEXT_EMOTICONS.length){
  for(const item of BBM_ORIGINAL_TEXT_EMOTICONS)if(text.includes(item.token))text=text.split(item.token).join('[bbm:'+item.id+']');
  return text;
 }
 return text.replace(/(:-\)|:\)|:-\(|:\(|:-D|:D|;-\)|;\))/g,token=>({':)': '[bbm:smile]',':-)':'[bbm:smile]',':(': '[bbm:sad]',':-(':'[bbm:sad]',':D':'[bbm:grin]',':-D':'[bbm:grin]',';)':'[bbm:wink]',';-)':'[bbm:wink]'}[token]||token));
}
function renderEmoticonText(node,value){const text=normalizeBBMEmoticons(value),re=/\[bbm:([a-z0-9_-]+)\]|\[bbmflag:([a-z0-9_]+)\]/gi;let last=0,match;while((match=re.exec(text))){if(match.index>last)node.append(document.createTextNode(text.slice(last,match.index)));if(match[2]){const flag=document.createElement('span');flag.className='inline-emot bbm-flag-emoji';flag.setAttribute('role','img');flag.setAttribute('aria-label','Bendera '+match[2].toUpperCase());flag.textContent=bbmFlagEmoji(match[2]);node.append(flag);last=re.lastIndex;continue}const src=emoticonFile(match[1]);if(src){const img=document.createElement('img');img.className='inline-emot bbm-emoticon-image';img.src=src;img.alt='Emotikon';img.width=26;img.height=26;img.loading='lazy';img.onerror=()=>img.remove();node.append(img)}else node.append(document.createTextNode(match[0]));last=re.lastIndex}if(last<text.length)node.append(document.createTextNode(text.slice(last)))}
function emoticonHTML(value,size=16){const re=/\[bbm:([a-z0-9_-]+)\]|\[bbmflag:([a-z0-9_]+)\]/gi;let last=0,match,out='',source=String(value||'');while((match=re.exec(source))){if(match.index>last)out+=esc(source.slice(last,match.index));if(match[2]){out+='<span class="preview-emot bbm-flag-emoji" role="img" aria-label="Bendera '+esc(match[2].toUpperCase())+'">'+esc(bbmFlagEmoji(match[2]))+'</span>';last=re.lastIndex;continue}const src=emoticonFile(match[1]);out+=src?'<img class="preview-emot bbm-emoticon-image" src="'+esc(src)+'" alt="Emotikon" width="'+size+'" height="'+size+'" loading="lazy">':esc(match[0]);last=re.lastIndex}if(last<source.length)out+=esc(source.slice(last));return out}
function toast(s){const n=document.createElement('div');n.className='toast';n.textContent=s;document.body.append(n);setTimeout(()=>n.remove(),2600)}
function avatar(name,url=''){const src=url||bbmAsset('avatar');return src?'<img src="'+esc(src)+'" alt="Foto profil" loading="lazy">':esc((name||'?').trim().charAt(0).toUpperCase())}
let passwordRecoveryMode=false;
function isPasswordRecoveryRoute(){
 const query=new URLSearchParams(window.location.search);
 const hash=new URLSearchParams(window.location.hash.replace(/^#/,''));
 return query.get('reset')==='1'||hash.get('type')==='recovery';
}
async function start(){
 try{
  await bbmEmoticonMapReady;
  await bbmFlagMapReady;
  const {data,error}=await withUiTimeout(sb.auth.getSession(),8000,'Sesi login');if(error)throw error;
  if(passwordRecoveryMode||isPasswordRecoveryRoute()){
   if(data?.session){passwordRecoveryMode=true;me=data.session.user;renderPasswordReset();return}
   if(isPasswordRecoveryRoute()){
    renderAuth();const note=$('authNote');if(note)note.textContent='Tautan reset tidak valid atau sudah kedaluwarsa. Minta tautan reset baru.';return;
   }
  }
  if(data?.session){me=data.session.user;await renderHome()}else renderAuth()
 }catch(error){renderAuth();const note=$('authNote');if(note)note.textContent='Tidak dapat memeriksa sesi. Periksa koneksi internet lalu coba masuk kembali. '+(error?.message||'')}
}

function renderPasswordReset(){
 app.innerHTML=`<main class="auth-wrap"><section class="auth"><div class="logo">🔐</div><h1>Atur password baru</h1><p>Buat password baru untuk akun BBMate.</p><form id="resetPasswordForm"><input id="newPassword" type="password" placeholder="Password baru (min. 6 karakter)" minlength="6" autocomplete="new-password" required><input id="confirmPassword" type="password" placeholder="Ulangi password baru" minlength="6" autocomplete="new-password" required><button class="primary" type="submit" id="saveNewPassword">Simpan password</button></form><small id="resetNote">Gunakan password unik yang tidak dipakai di akun lain.</small></section></main>`;
 $('resetPasswordForm').onsubmit=async event=>{
  event.preventDefault();
  const password=$('newPassword').value,confirmPassword=$('confirmPassword').value,note=$('resetNote'),button=$('saveNewPassword');
  if(password.length<6){note.textContent='Password minimal 6 karakter.';return}
  if(password!==confirmPassword){note.textContent='Kedua password belum sama.';return}
  button.disabled=true;button.textContent='Menyimpan…';
  try{
   const {data,error}=await sb.auth.updateUser({password});
   if(error)throw error;
   me=data.user;passwordRecoveryMode=false;history.replaceState({},document.title,window.location.pathname);note.textContent='Password berhasil diperbarui. Membuka BBMate…';
   await renderHome();
  }catch(error){note.textContent='Gagal memperbarui password: '+(error?.message||'Tautan mungkin kedaluwarsa. Minta tautan reset baru.');button.disabled=false;button.textContent='Simpan password'}
 };
}
function renderAuth(){app.innerHTML=`<main class="auth-wrap"><section class="auth"><div class="auth-brand"><img class="bm-mark auth-mark bbm-original-logo" data-bbm-asset="logo" src="./icons/bbmate.svg" alt="Logo BBMate"><div class="auth-brand-name">BBMate</div><div class="auth-tagline">Balik ke obrolan klasik</div></div><div class="auth-panel"><div class="auth-panel-title">Masuk ke BBMate</div><form id="authForm"><input id="email" type="email" placeholder="Email" autocomplete="email" required><input id="password" type="password" placeholder="Password" minlength="6" autocomplete="current-password" required><label class="remember-session"><input id="rememberSession" type="checkbox" checked><span><strong>Ingat sesi login</strong><small>Jangan aktifkan di perangkat umum</small></span></label><button class="primary" type="submit" id="signInBtn">Masuk</button><button class="auth-link" type="button" id="forgotPasswordBtn">Lupa password?</button><div class="auth-register"><span>Belum punya akun?</span><button type="button" id="signUpBtn">Daftar sekarang</button></div></form></div><small id="authNote" role="status" aria-live="polite">Gunakan email aktif dan password minimal 6 karakter.</small><div class="auth-footer"><button type="button" class="auth-link" data-legal="about">Tentang</button><button type="button" class="auth-link" data-legal="terms">Syarat &amp; Ketentuan</button><button type="button" class="auth-link" data-legal="privacy">Kebijakan Privasi</button><div>BBMate independen · Tidak berafiliasi dengan BlackBerry</div><div>Created by Lugas Firdaus</div></div></section></main>`;
setBBMUiMode();applyBBMAssets();

const rememberBox=$('rememberSession');if(rememberBox){rememberBox.checked=rememberSessionEnabled();rememberBox.onchange=()=>{try{localStorage.setItem(BBM_REMEMBER_KEY,String(rememberBox.checked));const keys=[...new Set([...Object.keys(localStorage),...Object.keys(sessionStorage)].filter(key=>key.startsWith('sb-')&&key.endsWith('-auth-token')))];keys.forEach(key=>{const source=rememberBox.checked?sessionStorage:localStorage,target=rememberBox.checked?localStorage:sessionStorage;const value=source.getItem(key);if(value!==null)target.setItem(key,value);source.removeItem(key)});$('authNote').textContent=rememberBox.checked?'Sesi login akan disimpan di perangkat ini.':'Sesi login hanya disimpan sementara di tab/peramban ini.'}catch(error){}}}

document.querySelectorAll('[data-legal]').forEach(button=>button.onclick=()=>{const pages={about:['Tentang BBMate','BBMate adalah proyek komunitas independen untuk menghadirkan pengalaman obrolan bergaya klasik melalui web. BBMate bukan produk resmi BlackBerry dan tidak berafiliasi dengan BlackBerry Limited.'],terms:['Syarat & Ketentuan','Dengan menggunakan BBMate, Anda setuju untuk: (1) menggunakan layanan secara sah dan tidak mengganggu pengguna lain; (2) tidak mengirim spam, ancaman, konten ilegal, atau menyalahgunakan fitur; (3) menjaga kerahasiaan kata sandi dan akses akun; (4) memahami bahwa layanan masih dikembangkan dan dapat mengalami gangguan, perubahan, atau kehilangan data; (5) tidak menganggap BBMate sebagai layanan resmi BlackBerry. Pengelola dapat membatasi akses bila terjadi penyalahgunaan. Gunakan layanan atas risiko Anda sendiri dan jangan mengirim informasi sangat sensitif. Ketentuan ini dapat diperbarui seiring pengembangan.'],privacy:['Kebijakan Privasi','BBMate memproses informasi yang diperlukan untuk akun dan fungsi chat, seperti email akun, profil, PIN, daftar kontak/relasi, pesan, serta file yang Anda kirim. Autentikasi dan penyimpanan data menggunakan layanan Supabase yang dikonfigurasi aplikasi. Data digunakan untuk menyediakan fitur, keamanan, dan pemeliharaan layanan; jangan mengirim data sensitif. Pesan dan data profil dapat terlihat oleh penerima atau anggota grup yang dituju. Kami tidak menjanjikan layanan bebas risiko atau ketersediaan tanpa gangguan. Untuk permintaan terkait akun atau data, hubungi pengelola proyek. Kebijakan ini dapat diperbarui saat fitur dan infrastruktur berubah.']};const page=pages[button.dataset.legal];if(!page)return;const back=document.createElement('div');back.className='modal-back';back.innerHTML='<section class="modal legal-modal" role="dialog" aria-modal="true" aria-labelledby="legalTitle"><h3 id="legalTitle">'+page[0]+'</h3><p>'+page[1]+'</p><button type="button" class="primary" data-legal-close>Tutup</button></section>';back.onclick=e=>{if(e.target===back||e.target.closest('[data-legal-close]'))back.remove()};document.body.append(back)});
function authErrorText(error,mode){const message=String(error?.message||'').toLowerCase();if(mode==='signin'){if(message.includes('invalid login credentials')||message.includes('invalid email or password')||message.includes('invalid credentials'))return 'Email atau kata sandi salah. Periksa kembali, lalu coba lagi.';if(message.includes('email not confirmed'))return 'Email belum dikonfirmasi. Periksa kotak masuk email untuk tautan konfirmasi.';if(message.includes('too many requests')||message.includes('rate limit'))return 'Terlalu banyak percobaan. Tunggu sebentar sebelum mencoba lagi.';if(message.includes('fetch')||message.includes('network')||message.includes('timeout'))return 'Koneksi bermasalah. Periksa internet, lalu coba masuk lagi.';return 'Login belum berhasil. Periksa email dan kata sandi, lalu coba lagi.'}if(message.includes('already registered')||message.includes('already been registered'))return 'Email ini sudah terdaftar. Silakan masuk atau gunakan fitur lupa password.';if(message.includes('password should be at least')||message.includes('weak password'))return 'Kata sandi terlalu lemah. Gunakan kata sandi yang lebih kuat.';if(message.includes('fetch')||message.includes('network')||message.includes('timeout'))return 'Koneksi bermasalah. Periksa internet, lalu coba daftar lagi.';return 'Pendaftaran belum berhasil. Periksa data dan coba lagi.'}
async function authenticate(mode){const email=$('email').value.trim(),password=$('password').value;if(!email||password.length<6){$('authNote').textContent='Masukkan email dan password minimal 6 karakter.';return}const btn=$(mode==='signup'?'signUpBtn':'signInBtn');btn.disabled=true;btn.textContent=mode==='signup'?'Mendaftarkan…':'Memasuki…';try{const result=mode==='signup'?await sb.auth.signUp({email,password}):await sb.auth.signInWithPassword({email,password});if(result.error)throw result.error;if(mode==='signup'&&!result.data.session){$('authNote').textContent='Akun berhasil dibuat. Periksa email untuk konfirmasi, lalu masuk.';return}me=result.data.user;await renderHome()}catch(error){const note=$('authNote');if(note)note.textContent=authErrorText(error,mode)}finally{if(btn.isConnected){btn.disabled=false;btn.textContent=mode==='signup'?'Daftar sekarang':'Masuk'}}}
$('authForm').onsubmit=async e=>{e.preventDefault();await authenticate('signin')};
$('signUpBtn').onclick=()=>authenticate('signup');
$('forgotPasswordBtn').onclick=async()=>{
 const email=$('email').value.trim();
 if(!email||!email.includes('@')){$('authNote').textContent='Masukkan email akun terlebih dahulu.';return}
 const button=$('forgotPasswordBtn');button.disabled=true;button.textContent='Mengirim tautan…';
 try{
  const {error}=await sb.auth.resetPasswordForEmail(email,{redirectTo:window.location.origin+window.location.pathname+'?reset=1'});
  if(error)throw error;
  $('authNote').textContent='Jika email terdaftar, tautan reset password akan dikirim. Periksa Inbox dan folder Spam.';
 }catch(error){$('authNote').textContent='Gagal mengirim tautan reset: '+(error?.message||'Coba lagi.')}
 finally{if(button.isConnected){button.disabled=false;button.textContent='Lupa password?'}}
};
}
function startNewChat(){
 const accepted=friends.filter(friend=>friend.status==='accepted');
 const back=document.createElement('div');back.className='modal-back';
 const panel=document.createElement('section');panel.className='modal new-chat-dialog';panel.setAttribute('role','dialog');panel.setAttribute('aria-modal','true');
 const title=document.createElement('h3');title.textContent='Mulai obrolan';panel.append(title);
 const close=()=>back.remove();
 accepted.forEach(friend=>{const button=document.createElement('button');button.type='button';button.className='new-chat-contact';button.textContent=friend.display_name||'BBMate user';button.onclick=()=>{close();switchTab('chats').then(()=>openChat(friend.id))};panel.append(button)});
 const add=document.createElement('button');add.type='button';add.className='primary';add.textContent='＋ Tambah kontak';add.onclick=()=>{close();addFriendDialog()};panel.append(add);
 const cancel=document.createElement('button');cancel.type='button';cancel.className='primary ask-cancel';cancel.textContent='Batal';cancel.onclick=close;panel.append(cancel);
 back.onclick=e=>{if(e.target===back)close()};back.append(panel);document.body.append(back);
}
function withUiTimeout(promise,ms,label){
 let timer;
 return Promise.race([
  Promise.resolve(promise),
  new Promise((_,reject)=>{timer=setTimeout(()=>reject(new Error(label+' belum merespons. Periksa koneksi lalu coba lagi.')),ms)})
 ]).finally(()=>clearTimeout(timer));
}
async function renderHome(){
 profile={display_name:me?.user_metadata?.display_name||me?.email||'Pengguna',status:'Available'};
 const name=profile.display_name;
 app.innerHTML=`<div class="app-shell" data-screen="chats"><header class="topbar"><div class="brand"><img class="bm-mark bbm-original-logo" data-bbm-asset="logo" src="./icons/bbmate.svg" alt="Logo BBMate"><span>Chats</span></div><div class="top-spacer"></div><button class="icon-btn" id="menuBtn" title="Menu">⋮</button></header><nav class="main-tabs" aria-label="Navigasi BBM 2013"><button class="tab bbm-tab-menu" id="leftMenuBtn" type="button" aria-label="Menu navigasi"><img src="./assets/bbm/android2013/res/drawable-mdpi-v4/ic_tab_taboverflow.png" alt=""></button><button class="tab active" data-tab="chats"><span class="tab-icon"><img src="./assets/bbm/android2013/res/drawable-mdpi-v4/ic_tab_chats.png" alt=""></span><span>Chats</span></button><button class="tab" data-tab="contacts"><span class="tab-icon"><img src="./assets/bbm/android2013/res/drawable-mdpi-v4/ic_tab_contacts.png" alt=""></span><span>Contacts</span></button><button class="tab" data-tab="groups"><span class="tab-icon"><img src="./assets/bbm/android2013/res/drawable-mdpi-v4/ic_tab_groups.png" alt=""></span><span>Groups</span></button><button class="tab bbm-tab-overflow" id="rightOverflowBtn" type="button" aria-label="Menu lainnya"><img src="./assets/bbm/android2013/res/drawable-mdpi-v4/ic_tab_actionoverflow_centered.png" alt=""></button><button class="tab bbm-overflow-route" data-tab="feeds">Updates</button><button class="tab bbm-overflow-route" data-tab="invites">Invites</button></nav><main class="workspace" id="workspace"><aside class="sidebar"><div class="self-card"><div class="avatar">${avatar(name,'')}</div><div class="self-info"><strong>${esc(name)}</strong><div class="status">Memuat profil…</div></div><button class="icon-btn" id="sharePinBtn" title="Bagikan PIN dan QR">▦</button><button class="icon-btn" id="profileBtn" title="Profil">✎</button></div><div class="searchbox"><input id="filter" placeholder="Search contacts"></div><div class="bbm-2013-invite-segments" id="inviteSegments" hidden><button type="button" class="active" data-invite-view="received">Received</button><button type="button" data-invite-view="sent">Sent</button></div><div class="list-heading" id="listHeading">OBROLAN TERBARU</div><div class="people-list" id="peopleList"><div class="empty-list">Memuat kontak…</div></div></aside><section class="chat-panel"><div class="chat-head" id="chatHead"><div class="welcome"><strong>BBMate</strong><small>Pilih kontak untuk memulai obrolan</small></div></div><div class="conversation" id="conversation"><div class="welcome"><div class="welcome-icon">✉</div><strong>Ayo mulai obrolan</strong><span>Obrolan klasik dimulai dari sini.</span></div></div><div class="composer" id="composer" hidden><button id="emojiToggle" title="Emoticon"><img data-bbm-asset="emoji" src="./icons/bbmate.svg" alt="Emotikon"></button><button id="attachBtn" title="Kirim file"><img data-bbm-asset="attach" src="./icons/bbmate.svg" alt="Lampiran"></button><button id="shareLocationBtn" type="button" title="Bagikan lokasi" aria-label="Bagikan lokasi"><img src="./assets/bbm/android2013/res/drawable-mdpi-v4/ic_attach_location.png" alt=""></button><button id="voiceNoteBtn" class="voice-note-btn" type="button" title="Rekam pesan suara" aria-label="Rekam pesan suara"><img src="./assets/bbm/android2013/res/drawable-mdpi-v4/voicenote_record.png" alt=""></button><input id="fileInput" type="file" hidden accept="image/*,.pdf,.txt,.zip,.mp3,.ogg,.webm"><div id="messageInput" class="composer-input" contenteditable="true" role="textbox" aria-label="Ketik pesan" aria-multiline="false" data-placeholder="Ketik pesan…"></div><button id="pingBtn" title="Kirim Ping"><img data-bbm-asset="ping" src="./icons/bbmate.svg" alt="PING"></button><button class="send-btn" id="sendBtn"><img data-bbm-asset="send" src="./icons/bbmate.svg" alt="">KIRIM</button></div><div id="attachmentPreview" class="attachment-preview" hidden></div><div class="emoji-panel" id="emojiPanel" hidden></div></section></main><button class="android-fab" id="newChatFab" type="button" aria-label="Mulai chat baru" title="Mulai chat baru">＋</button></div>`;
 setBBMUiMode(getBBMUiMode());applyBBMAssets();
 const newChatFab=$('newChatFab');if(newChatFab)newChatFab.onclick=startNewChat;
 const sharePinButton=$('sharePinBtn');if(sharePinButton)sharePinButton.disabled=true;
 document.querySelectorAll('[data-tab]').forEach(button=>button.onclick=()=>switchTab(button.dataset.tab));$('leftMenuBtn').onclick=show2013NavigationDrawer;$('rightOverflowBtn').onclick=show2013OverflowMenu;
 $('menuBtn').onclick=showMenu;$('profileBtn').onclick=editProfile;$('sharePinBtn').onclick=()=>showMyPinQr(profile?.bbm_pin||'');
 $('filter').oninput=renderPeople;document.querySelectorAll('[data-invite-view]').forEach(button=>button.onclick=()=>{inviteView=button.dataset.inviteView;document.querySelectorAll('[data-invite-view]').forEach(item=>item.classList.toggle('active',item===button));renderPeople()});$('sendBtn').onclick=sendMsg;
 $('messageInput').oninput=()=>{sendTypingSignal();const input=$('messageInput');let value=composerText(input);if(value.length>4000){value=value.slice(0,4000);setComposerText(value)}else if(/\\[bbm:[a-z0-9_-]+\\]/.test(value)){setComposerText(value)}};
 $('messageInput').onkeydown=e=>{if(e.key==='Enter'){e.preventDefault();if(e.shiftKey)insertComposerText('\n');else tab==='groups'&&activeGroup?sendGroupMsg():sendMsg()}};
 $('emojiToggle').onclick=()=>{emojiOpen=!emojiOpen;$('emojiPanel').hidden=!emojiOpen;if(emojiOpen)renderEmojiPicker('emoticons')};
 $('pingBtn').onclick=sendPing;
 $('attachBtn').onclick=()=>{if(!active||activeGroup){toast('Lampiran saat ini tersedia di chat pribadi.');return}$('fileInput').click()};
 $('fileInput').onchange=prepareAttachment;$('voiceNoteBtn').onclick=toggleVoiceNoteRecording;$('shareLocationBtn').onclick=shareCurrentLocation;
 startInbox();

 // Load nonessential profile metadata in parallel; never block the first paint.
 const profileTask=Promise.all([
  withUiTimeout(sb.from('profiles').select('display_name,is_verified,status,avatar_url,status_text').eq('id',me.id).maybeSingle(),8000,'Profil'),
  withUiTimeout(sb.rpc('get_my_bbm_pin'),8000,'PIN')
 ]).then(async([profileResult,pinResult])=>{
  if(profileResult.error)throw profileResult.error;
  profile=profileResult.data||{};
  profile.bbm_pin=pinResult.error?'':pinResult.data;
  const displayName=profile.display_name||me.email||'Pengguna';
  let avatarUrl='';
  if(profile.avatar_url){
   const signed=await withUiTimeout(sb.storage.from('profile-avatars').createSignedUrl(profile.avatar_url,3600),6000,'Foto profil');
   avatarUrl=signed.data?.signedUrl||'';
  }
  const selfAvatar=document.querySelector('.self-card .avatar');
  if(selfAvatar)selfAvatar.innerHTML=avatar(displayName,avatarUrl);
  const selfInfo=document.querySelector('.self-card .self-info');
  if(sharePinButton)sharePinButton.disabled=!profile.bbm_pin;
  if(selfInfo){
   const verified=profile.is_verified?'<span class="verified" title="Pemilik BBMate">✓</span>':'';
   const presence=profile.status==='Busy'?'Sibuk':'Tersedia';
   selfInfo.innerHTML='<strong>'+esc(displayName)+' '+verified+'</strong><div class="status '+(presence==='Sibuk'?'busy':'')+'">'+esc(presence)+' · PIN '+esc(profile.bbm_pin||'Belum aktif')+'</div>'+(profile.status_text?'<div class="personal-message">'+esc(profile.status_text)+'</div>':'');
  }
 }).catch(error=>{
  const selfInfo=document.querySelector('.self-card .self-info');
  if(selfInfo)selfInfo.innerHTML='<strong>'+esc(me?.email||'Pengguna')+'</strong><div class="status">Profil belum tersedia · data akan dimuat ulang saat dibuka</div>';
  console.warn('Profile metadata delayed:',error?.message||error);
 });

 // Contact loading also runs in the background. A slow backend gets a retry affordance.
 withUiTimeout(loadFriends(),12000,'Daftar kontak').catch(error=>{
  const box=$('peopleList');if(!box)return;
  box.innerHTML='<div class="empty-list">Koneksi kontak lambat atau terputus.<br><button type="button" class="primary" id="retryContacts">Coba lagi</button></div>';
  const retry=$('retryContacts');if(retry)retry.onclick=async()=>{retry.disabled=true;retry.textContent='Memuat…';try{await withUiTimeout(loadFriends(),12000,'Daftar kontak')}catch(err){retry.disabled=false;retry.textContent='Coba lagi';toast(err.message)}};
  console.warn('Contact list delayed:',error?.message||error);
 });
 profileTask.catch(()=>{});
}
async function switchTab(t){stopTypingChannel();if(voiceRecorder?.state==='recording')voiceRecorder.stop();tab=t;document.querySelector('.app-shell')?.setAttribute('data-screen',t);document.querySelector('.bbm-tab-overflow')?.classList.toggle('active',['feeds','invites'].includes(t));const inviteSegments=$('inviteSegments');if(inviteSegments)inviteSegments.hidden=t!=='invites';const peopleList=$('peopleList');if(peopleList){peopleList.classList.toggle('bbm-2013-contacts-grid',t==='contacts');peopleList.classList.toggle('bbm-2013-groups-grid',t==='groups')}const title=document.querySelector('.topbar .brand span');if(title)title.textContent=({chats:'Chats',contacts:'Contacts',groups:'Groups',feeds:'Updates',invites:'Invites'})[t]||'BBMate';activeGroup=null;active=null;$('workspace').classList.remove('chat-open');if(channel){sb.removeChannel(channel);channel=null}document.querySelectorAll('[data-tab]').forEach(b=>b.classList.toggle('active',b.dataset.tab===t));$('listHeading').textContent=({chats:'Chats',contacts:'Contacts',feeds:'Updates',groups:'Groups',invites:'Invites'})[t];$('composer').hidden=true;$('chatHead').innerHTML='<div class="welcome"><strong>BBMate</strong><small>Pilih obrolan</small></div>';if(t==='feeds'){await loadFeed();return}if(t==='groups'){await loadGroups();return}renderPeople()}
async function loadFriends(){const {data,error}=await sb.from('friendships').select('id,user_id,friend_id,status').or('user_id.eq.'+me.id+',friend_id.eq.'+me.id);if(error){$('peopleList').innerHTML='<div class="empty-list">Database belum siap. Jalankan migrasi Supabase terlebih dahulu.</div>';return}const blockedResult=await sb.from('blocks').select('blocked_id').eq('blocker_id',me.id);if(blockedResult.error)console.warn('Blocked contacts could not be loaded:',blockedResult.error.message);const blockedIds=new Set((blockedResult.data||[]).map(x=>x.blocked_id));const visibleLinks=(data||[]).filter(x=>x.status!=='blocked'&&!blockedIds.has(x.user_id===me.id?x.friend_id:x.user_id));const ids=[...new Set(visibleLinks.map(x=>x.user_id===me.id?x.friend_id:x.user_id).filter(x=>x&&x!==me.id))];if(!ids.length){friends=[];await loadRecentChats();if(['chats','contacts','invites'].includes(tab))renderPeople();return}const p=await sb.from('profiles').select('id,display_name,avatar_url,status,status_text,is_verified').in('id',ids);if(p.error){friends=[];if(['chats','contacts','invites'].includes(tab))$('peopleList').innerHTML='<div class="empty-list">Profil kontak gagal dimuat: '+esc(p.error.message)+'</div>';return}friends=await Promise.all((p.data||[]).map(async x=>{const links=visibleLinks.filter(f=>f.user_id===x.id||f.friend_id===x.id);const link=links.find(f=>f.status==='accepted')||links.find(f=>f.status==='pending'&&f.friend_id===me.id)||links.find(f=>f.status==='pending')||links[0];const image=x.avatar_url?await sb.storage.from('profile-avatars').createSignedUrl(x.avatar_url,3600):{data:null};return {...x,presence:x.status,avatar_signed_url:image.data?.signedUrl||'',status:link?.status||'friend',request_id:link?.id,incoming:link?.friend_id===me.id}}));await loadRecentChats();if(['chats','contacts','invites'].includes(tab))renderPeople()}
async function loadRecentChats(){recentChats={};const {data,error}=await sb.from('messages').select('sender_id,recipient_id,body,created_at,read_at,retracted_at,attachment_name').or('sender_id.eq.'+me.id+',recipient_id.eq.'+me.id).order('created_at',{ascending:false}).limit(500);if(error)return;(data||[]).forEach(m=>{const id=m.sender_id===me.id?m.recipient_id:m.sender_id;if(!recentChats[id])recentChats[id]={message:m,unread:0};if(m.recipient_id===me.id&&!m.read_at&&!m.retracted_at)recentChats[id].unread++})}
function chatTime(value){if(!value)return '';const d=new Date(value),now=new Date();return d.toDateString()===now.toDateString()?d.toLocaleTimeString('id-ID',{hour:'2-digit',minute:'2-digit'}):d.toLocaleDateString('id-ID',{day:'2-digit',month:'short'})}
async function refreshChatList(){await loadRecentChats();if(tab==='chats'&&$('peopleList'))renderPeople()}
async function loadFeed(){const box=$('peopleList');box.innerHTML='<div class="empty-list">Memuat update…</div>';const ids=friends.filter(f=>f.status==='accepted').map(f=>f.id);const compose='<div class="story-compose"><label for="storyStatus">Perbarui status</label><textarea id="storyStatus" maxlength="1000" placeholder="Apa kabar hari ini?"></textarea><button class="primary" id="publishStory">Bagikan status (24 jam)</button></div>';const publish=()=>{const b=$('publishStory');if(b)b.onclick=async()=>{const body=normalizeBBMEmoticons($('storyStatus').value.trim());if(!body)return;const result=await sb.from('status_posts').insert({user_id:me.id,body});if(result.error){toast(result.error.message);return}toast('Status dibagikan');loadFeed()}};if(!ids.length){box.innerHTML=compose+'<div class="empty-list">Belum ada kontak untuk update.</div>';publish();return}const result=await sb.from('status_posts').select('id,user_id,body,created_at,expires_at').in('user_id',ids).gt('expires_at',new Date().toISOString()).order('created_at',{ascending:false}).limit(50);if(result.error){box.innerHTML='<div class="empty-list">Feed gagal dimuat: '+esc(result.error.message)+'</div>';return}if(tab!=='feeds')return;const posts=result.data||[];const ids2=[...new Set(posts.map(x=>x.user_id))];const p=ids2.length?await sb.from('profiles').select('id,display_name,avatar_url').in('id',ids2):{data:[]};const names={},avatars={};await Promise.all((p.data||[]).map(async x=>{names[x.id]=x.display_name||'BBMate user';const u=x.avatar_url?await sb.storage.from('profile-avatars').createSignedUrl(x.avatar_url,3600):{data:null};avatars[x.id]=u.data?.signedUrl||''}));box.innerHTML=compose+(posts.length?posts.map(x=>'<article class="story-row"><div class="avatar story-avatar">'+avatar(names[x.user_id]||'BBMate user',avatars[x.user_id]||'')+'</div><div class="story-copy"><strong>'+esc(names[x.user_id]||'BBMate user')+'</strong><small>'+new Date(x.created_at).toLocaleString('id-ID')+'</small><div class="story-text">'+emoticonHTML(normalizeBBMEmoticons(x.body),20)+'</div></div></article>').join(''):'<div class="empty-list">Belum ada update dari kontakmu.</div>');publish()}
function statusDialog(){document.body.insertAdjacentHTML('beforeend','<div class="modal-back" id="statusModal"><div class="modal"><h3>Bagikan status</h3><textarea id="statusBody" maxlength="1000" placeholder="Apa yang sedang kamu pikirkan?" style="width:100%;min-height:110px;padding:12px;border:1px solid #d6e1db;font:inherit"></textarea><button class="primary" id="publishStatus">Bagikan (24 jam)</button><button class="primary" id="cancelStatus" style="background:#71827a">Batal</button></div></div>');$('cancelStatus').onclick=()=>$('statusModal').remove();$('publishStatus').onclick=async()=>{const body=$('statusBody').value.trim();if(!body)return;const {error}=await sb.from('status_posts').insert({user_id:me.id,body:normalizeBBMEmoticons(body)});if(error){toast(error.message);return}$('statusModal').remove();toast('Status dibagikan');loadFeed()}}
async function loadGroups(){const box=$('peopleList');box.classList.remove('bbm-2013-contacts-grid');box.classList.add('bbm-2013-groups-grid');box.innerHTML='<div style="padding:12px"><button class="primary" id="newGroup" style="width:100%">＋ Buat grup</button></div><div class="empty-list">Memuat grup…</div>';$('newGroup').onclick=groupDialog;const {data,error}=await sb.from('group_members').select('group_id,role,chat_groups(id,name,description,owner_id)').eq('user_id',me.id);if(error){box.innerHTML='<div style="padding:12px"><button class="primary" id="newGroup">＋ Buat grup</button></div><div class="empty-list">Grup gagal dimuat: '+esc(error.message)+'<br>Periksa migrasi 0004 dan 0012 serta akses database.</div>';$('newGroup').onclick=groupDialog;return}if(tab!=='groups')return;const groups=(data||[]).filter(x=>x.chat_groups);box.innerHTML='<div class="bbm-2013-group-create"><button class="primary" id="newGroup">＋ Create Group</button></div>'+(groups.length?groups.map(x=>'<div class="person bbm-group-grid-card" data-group="'+esc(x.group_id)+'"><div class="avatar small"><img src="./assets/bbm/android2013/res/drawable-mdpi-v4/ic_mainmenu_groups.png" alt=""></div><div class="person-copy"><strong>'+esc(x.chat_groups.name)+'</strong></div></div>').join(''):'<div class="empty-list">No Groups</div>');$('newGroup').onclick=groupDialog;box.querySelectorAll('[data-group]').forEach(el=>el.onclick=()=>openGroup(el.dataset.group))}
function groupDialog(){document.body.insertAdjacentHTML('beforeend','<div class="modal-back" id="groupModal"><div class="modal"><h3>Buat grup baru</h3><input id="groupName" maxlength="60" placeholder="Nama grup"><input id="groupDesc" maxlength="160" placeholder="Deskripsi (opsional)" style="margin-top:9px"><textarea id="groupInviteEmails" rows="3" maxlength="1200" placeholder="Email anggota untuk chat multi-orang (pisahkan dengan koma)" style="margin-top:9px"></textarea><button class="primary" id="createGroup">Buat grup / chat multi-orang</button><button class="primary" id="cancelGroup" style="background:#71827a">Batal</button></div></div>');$('cancelGroup').onclick=()=>$('groupModal').remove();$('createGroup').onclick=async()=>{const name=$('groupName').value.trim();if(!name)return;const {data,error}=await sb.from('chat_groups').insert({name,description:$('groupDesc').value.trim(),owner_id:me.id}).select().single();if(error){toast(error.message);return}const joined=await sb.from('group_members').insert({group_id:data.id,user_id:me.id});if(joined.error){await sb.from('chat_groups').delete().eq('id',data.id);toast('Gagal menambahkan pemilik ke grup: '+joined.error.message);return}const inviteEmails=[...new Set($('groupInviteEmails').value.split(/[;,\n]+/).map(value=>value.trim().toLowerCase()).filter(value=>value.includes('@')))];let inviteFailures=0;for(const email of inviteEmails){const invited=await sb.rpc('add_group_member',{p_group_id:data.id,p_email:email});if(invited.error)inviteFailures++}$('groupModal').remove();toast(inviteFailures?'Grup dibuat; '+(inviteEmails.length-inviteFailures)+' anggota ditambahkan, '+inviteFailures+' gagal.':'Grup berhasil dibuat'+(inviteEmails.length?' bersama '+inviteEmails.length+' anggota':'')+'.');loadGroups()}}
async function showGroupMembers(groupId){
 const modal=document.createElement('div');modal.className='modal-back group-members-back';modal.id='groupMembersModal';modal.innerHTML='<div class="modal group-members-modal"><h3>Anggota grup</h3><div class="empty-list">Memuat anggota…</div><button class="primary" id="closeGroupMembers">Tutup</button></div>';document.body.append(modal);const close=()=>modal.remove();modal.querySelector('#closeGroupMembers').onclick=close;modal.onclick=e=>{if(e.target===modal)close()};
 const members=await sb.from('group_members').select('user_id,role').eq('group_id',groupId);if(members.error){modal.querySelector('.empty-list').textContent='Daftar anggota tidak dapat dimuat: '+members.error.message;return}
 const ids=[...new Set((members.data||[]).map(x=>x.user_id).filter(Boolean))];const people=ids.length?await sb.from('profiles').select('id,display_name,avatar_url').in('id',ids):{data:[]};const map={};(people.data||[]).forEach(person=>map[person.id]=person);
 const rows=await Promise.all((members.data||[]).map(async member=>{const person=map[member.user_id]||{};const signed=person.avatar_url?await sb.storage.from('profile-avatars').createSignedUrl(person.avatar_url,1800):{data:null};const name=member.user_id===me.id?'Kamu':person.display_name||'Anggota BBMate';const role=member.role==='owner'?'Pemilik':member.role==='admin'?'Admin':'Anggota';return '<div class="group-member-row"><div class="avatar small">'+avatar(name,signed.data?.signedUrl||'')+'</div><div><strong>'+esc(name)+'</strong><small>'+role+'</small></div></div>'}));
 modal.querySelector('.empty-list').outerHTML=rows.length?'<div class="group-member-list">'+rows.join('')+'</div>':'<div class="empty-list">Belum ada anggota.</div>';
}
async function openGroup(id){activeGroup=id;active=null;$('sendBtn').onclick=sendGroupMsg;$('workspace').classList.add('chat-open');$('chatHead').innerHTML='<button class="icon-btn mobile-back" id="backBtn">‹</button><div><strong>Memuat grup…</strong><small>Menyiapkan ruang grup</small></div>';$('backBtn').onclick=()=>{$('workspace').classList.remove('chat-open');stopTypingChannel()};$('conversation').innerHTML='<div class="welcome"><strong>Memuat pesan grup…</strong><small>Sebentar ya</small></div>';if(channel)sb.removeChannel(channel);let groupResult;try{groupResult=await withUiTimeout(sb.from('chat_groups').select('id,name,owner_id').eq('id',id).single(),10000,'Data grup')}catch(loadError){if(activeGroup!==id)return;$('conversation').innerHTML='<div class="welcome"><strong>Grup belum bisa dibuka</strong><small>'+esc(loadError.message)+'</small><button type="button" class="primary" id="retryGroupOpen">Coba lagi</button></div>';$('retryGroupOpen').onclick=()=>openGroup(id);return}const {data:group,error:groupError}=groupResult;if(activeGroup!==id)return;if(groupError){toast('Grup tidak dapat dibuka: '+groupError.message);return}let membership;try{membership=await withUiTimeout(sb.from('group_members').select('role').eq('group_id',id).eq('user_id',me.id).maybeSingle(),10000,'Keanggotaan grup')}catch(loadError){if(activeGroup!==id)return;$('conversation').innerHTML='<div class="welcome"><strong>Keanggotaan grup belum bisa diperiksa</strong><small>'+esc(loadError.message)+'</small><button type="button" class="primary" id="retryGroupOpen">Coba lagi</button></div>';$('retryGroupOpen').onclick=()=>openGroup(id);return}if(activeGroup!==id)return;if(membership.error){toast('Hak akses grup gagal diperiksa: '+membership.error.message);return}const canInvite=group.owner_id===me.id||['owner','admin'].includes(membership.data?.role);groupNames={};$('chatHead').innerHTML='<button class="icon-btn mobile-back" id="backBtn">‹</button><div class="avatar small">♧</div><div><strong>'+esc(group?.name||'Grup')+'</strong><small>Grup BBMate</small></div><button class="icon-btn" id="searchGroup" title="Cari pesan">⌕</button><button class="icon-btn" id="groupMembers" title="Anggota grup">♟</button><button class="icon-btn" id="groupTools" title="Acara dan daftar grup">☷</button><button class="icon-btn" id="groupLobby" title="Beranda grup">▦</button>'+(canInvite?'<button class="icon-btn" id="inviteGroup" title="Undang anggota">＋</button>':'');$('backBtn').onclick=()=>{$('workspace').classList.remove('chat-open');stopTypingChannel();if(voiceRecorder?.state==='recording')voiceRecorder.stop()};$('searchGroup').onclick=searchMessages;$('groupMembers').onclick=()=>showGroupMembers(id);$('groupTools').onclick=()=>showGroupTools(id);$('groupLobby').onclick=()=>showBBM2013GroupHub(id,'lobby');if(canInvite)$('inviteGroup').onclick=async()=>{const email=await askText('Undang ke grup','Email akun yang ingin diundang');if(!email||!email.trim())return;const {error}=await sb.rpc('add_group_member',{p_group_id:id,p_email:email.trim()});if(error)toast('Undangan gagal: '+error.message);else toast('Anggota berhasil ditambahkan')};$('composer').hidden=false;$('pingBtn').hidden=true;$('voiceNoteBtn').hidden=true;$('messageInput').placeholder='Pesan ke grup…';$('conversation').innerHTML='';channel=sb.channel('group-'+id).on('postgres_changes',{event:'INSERT',schema:'public',table:'group_messages',filter:'group_id=eq.'+id},async p=>{if(activeGroup!==id||p.new.sender_id===me.id)return;if(!groupNames[p.new.sender_id]){const who=await sb.from('profiles').select('display_name').eq('id',p.new.sender_id).maybeSingle();groupNames[p.new.sender_id]=who.data?.display_name||'Anggota'}drawGroup(p.new)}).subscribe();groupOffset=0;let history;try{history=await withUiTimeout(sb.from('group_messages').select('*').eq('group_id',id).order('created_at',{ascending:false}).order('id',{ascending:false}).range(0,50),12000,'Riwayat grup')}catch(loadError){if(activeGroup!==id)return;$('conversation').innerHTML='<div class="welcome"><strong>Pesan grup belum bisa dimuat</strong><small>'+esc(loadError.message)+'</small><button type="button" class="primary" id="retryGroupOpen">Coba lagi</button></div>';$('retryGroupOpen').onclick=()=>openGroup(id);return}const {data,error}=history;if(activeGroup!==id)return;if(error){$('conversation').innerHTML='<div class="welcome">Tidak dapat memuat pesan grup.</div>';return}const senderIds=[...new Set((data||[]).map(m=>m.sender_id).filter(Boolean))];if(senderIds.length){const people=await sb.from('profiles').select('id,display_name').in('id',senderIds);(people.data||[]).forEach(p=>groupNames[p.id]=p.display_name||'Anggota')}[...(data||[]).slice(0,50)].reverse().forEach(m=>drawGroup(m));groupOffset=Math.min((data||[]).length,50);if((data||[]).length>50)addOlderButton('group',id);$('sendBtn').onclick=sendGroupMsg}

function bbmFeatureId(){if(window.crypto&&typeof window.crypto.randomUUID==='function')return window.crypto.randomUUID();return Date.now().toString(36)+'-'+Math.random().toString(36).slice(2)+'-'+Math.random().toString(36).slice(2)}
function parseGroupPayload(body,prefix){try{return JSON.parse(decodeURIComponent(String(body).slice(prefix.length)))}catch(error){return null}}
function groupFeatureBody(type,data){return 'BBMATE_'+type+'::'+encodeURIComponent(JSON.stringify(data))}
async function sendGroupFeatureMessage(body){if(!activeGroup){toast('Buka grup dulu.');return false}const result=await sb.from('group_messages').insert({group_id:activeGroup,sender_id:me.id,body}).select().single();if(result.error){toast('Fitur grup gagal dikirim: '+result.error.message);return false}drawGroup(result.data);return true}
function renderGroupEvent(data){const card=document.createElement('article');card.className='group-feature-card group-event-card';card.dataset.groupEventId=data.id;const title=document.createElement('strong');title.textContent=data.title||'Acara grup';card.append(title);const when=document.createElement('div');when.className='group-feature-meta';when.textContent=data.when?new Date(data.when).toLocaleString('id-ID'):'Waktu belum ditentukan';card.append(when);if(data.location){const place=document.createElement('div');place.className='group-feature-meta';place.textContent='📍 '+data.location;card.append(place)}if(data.notes){const notes=document.createElement('p');notes.textContent=data.notes;card.append(notes)}const summary=document.createElement('small');summary.className='event-rsvp-summary';summary.textContent='Konfirmasi kehadiran melalui tombol di bawah.';card.append(summary);const rsvpList=document.createElement('div');rsvpList.className='event-rsvp-list';card.append(rsvpList);const actions=document.createElement('div');actions.className='group-feature-actions';[['Ikut','yes'],['Tidak bisa','no']].forEach(([label,response])=>{const button=document.createElement('button');button.type='button';button.textContent=label;button.onclick=()=>sendGroupFeatureMessage(groupFeatureBody('RSVP',{eventId:data.id,userId:me.id,name:profile.display_name||'Anggota',response}));actions.append(button)});card.append(actions);return card}
function renderGroupList(data){const card=document.createElement('article');card.className='group-feature-card group-list-card';card.dataset.groupListId=data.id;card.dataset.listData=JSON.stringify(data);const title=document.createElement('strong');title.textContent=data.title||'Daftar grup';card.append(title);const items=document.createElement('div');items.className='group-list-items';(data.items||[]).forEach((item,index)=>{const label=document.createElement('label');label.className='group-list-item';const input=document.createElement('input');input.type='checkbox';input.checked=!!item.done;input.onchange=async()=>{const next=input.checked;input.disabled=true;const ok=await sendGroupFeatureMessage(groupFeatureBody('LIST_PATCH',{id:data.id,index,done:next,updatedBy:me.id,updatedAt:new Date().toISOString()}));if(!ok){input.checked=!next;text.classList.toggle('done',!next)}else{text.classList.toggle('done',next);const count=items.querySelectorAll('input:checked').length;meta.textContent=count+' / '+(data.items||[]).length+' selesai'}input.disabled=false};const text=document.createElement('span');text.textContent=item.text||'';if(item.done)text.classList.add('done');label.append(input,text);items.append(label)});card.append(items);const meta=document.createElement('small');meta.className='group-feature-meta';const done=(data.items||[]).filter(item=>item.done).length;meta.textContent=done+' / '+(data.items||[]).length+' selesai';card.append(meta);return card}
function renderGroupRsvp(data){const line=document.createElement('small');line.className='group-rsvp-line';line.dataset.userId=String(data.userId||'');line.dataset.eventId=String(data.eventId||'');line.textContent=(data.name||'Anggota')+(data.response==='yes'?' ikut acara':' tidak bisa ikut');return line}
function showGroupTools(groupId){document.body.insertAdjacentHTML('beforeend','<div class="modal-back" id="groupToolsModal"><div class="modal"><h3>Fitur grup</h3><button class="primary" id="createGroupEvent">＋ Buat acara</button><button class="primary" id="createGroupList">☷ Buat daftar bersama</button><button class="primary" id="closeGroupTools" style="background:#71827a">Tutup</button></div></div>');$('closeGroupTools').onclick=()=>$('groupToolsModal').remove();$('groupToolsModal').onclick=e=>{if(e.target.id==='groupToolsModal')$('groupToolsModal').remove()};$('createGroupEvent').onclick=()=>{$('groupToolsModal').remove();createGroupEventDialog(groupId)};$('createGroupList').onclick=()=>{$('groupToolsModal').remove();createGroupListDialog(groupId)}}
function createGroupEventDialog(groupId){document.body.insertAdjacentHTML('beforeend','<div class="modal-back" id="groupEventModal"><div class="modal"><h3>Buat acara grup</h3><input id="groupEventTitle" maxlength="80" placeholder="Nama acara"><input id="groupEventWhen" type="datetime-local" style="margin-top:8px"><input id="groupEventLocation" maxlength="120" placeholder="Lokasi (opsional)" style="margin-top:8px"><textarea id="groupEventNotes" maxlength="300" rows="2" placeholder="Catatan (opsional)" style="margin-top:8px"></textarea><button class="primary" id="saveGroupEvent">Bagikan acara</button><button class="primary" id="cancelGroupEvent" style="background:#71827a">Batal</button></div></div>');$('cancelGroupEvent').onclick=()=>$('groupEventModal').remove();$('saveGroupEvent').onclick=async()=>{const title=$('groupEventTitle').value.trim();if(!title){toast('Nama acara wajib diisi.');return}const data={id:bbmFeatureId(),title,when:$('groupEventWhen').value||'',location:$('groupEventLocation').value.trim(),notes:$('groupEventNotes').value.trim(),createdBy:me.id};$('groupEventModal').remove();if(activeGroup!==groupId){toast('Grup sudah berubah.');return}await sendGroupFeatureMessage(groupFeatureBody('EVENT',data))}}
function createGroupListDialog(groupId){document.body.insertAdjacentHTML('beforeend','<div class="modal-back" id="groupListModal"><div class="modal"><h3>Buat daftar bersama</h3><input id="groupListTitle" maxlength="80" placeholder="Judul daftar"><textarea id="groupListItems" rows="6" maxlength="1800" placeholder="Satu item per baris"></textarea><button class="primary" id="saveGroupList">Bagikan daftar</button><button class="primary" id="cancelGroupList" style="background:#71827a">Batal</button></div></div>');$('cancelGroupList').onclick=()=>$('groupListModal').remove();$('saveGroupList').onclick=async()=>{const title=$('groupListTitle').value.trim(),items=$('groupListItems').value.split(/\n+/).map(text=>text.trim()).filter(Boolean).slice(0,25).map(text=>({text:text.slice(0,120),done:false}));if(!title||!items.length){toast('Isi judul dan minimal satu item.');return}const data={id:bbmFeatureId(),title,items,createdBy:me.id,updatedAt:new Date().toISOString()};$('groupListModal').remove();if(activeGroup!==groupId){toast('Grup sudah berubah.');return}await sendGroupFeatureMessage(groupFeatureBody('LIST',data))}}
function drawGroup(m){const c=$('conversation');if(!c)return;if(m.id&&c.querySelector('[data-message-id="'+m.id+'"]'))return;
 if(m.body?.startsWith('BBMATE_PICTURE_COMMENT::')){
  const data=parseGroupPayload(m.body,'BBMATE_PICTURE_COMMENT::');if(data?.text){
   const bubble=document.createElement('div');bubble.className='bubble '+(m.sender_id===me.id?'mine':'');if(m.id)bubble.dataset.messageId=m.id;
   const sender=document.createElement('small');sender.className='group-sender';sender.textContent=m.sender_id===me.id?'You':groupNames[m.sender_id]||'Anggota';
   const textNode=document.createElement('div');textNode.className='group-picture-comment-message';textNode.textContent='▧ '+data.text;bubble.append(sender,textNode);c.append(bubble);c.scrollTop=c.scrollHeight;return;
  }
 }
 if(m.body?.startsWith('BBMATE_PICTURE::')){
  const data=parseGroupPayload(m.body,'BBMATE_PICTURE::');if(data?.path){
   const bubble=document.createElement('div');bubble.className='bubble '+(m.sender_id===me.id?'mine':'');if(m.id)bubble.dataset.messageId=m.id;
   if(m.sender_id!==me.id){const sender=document.createElement('small');sender.className='group-sender';sender.textContent=groupNames[m.sender_id]||'Anggota';bubble.append(sender)}
   const caption=document.createElement('div');caption.className='group-picture-caption';caption.textContent=data.name||'Group picture';bubble.append(caption);
   const image=document.createElement('img');image.className='group-picture-message';image.alt=data.name||'Group picture';image.loading='lazy';image.src='./assets/bbm/android2013/res/drawable-mdpi-v4/ic_nopic.png';image.tabIndex=0;image.setAttribute('role','button');image.setAttribute('aria-label','Open group picture');
   const openPicture=()=>{if(!image.src||image.src.endsWith('ic_nopic.png'))return;const viewer=document.createElement('div');viewer.className='bbm13-picture-viewer';viewer.innerHTML='<button type="button" aria-label="Close" class="bbm13-picture-viewer-close">×</button><img alt=""><div class="bbm13-picture-viewer-caption"></div>';viewer.querySelector('img').src=image.src;viewer.querySelector('img').alt=data.name||'Group picture';viewer.querySelector('.bbm13-picture-viewer-caption').textContent=data.name||'Group picture';viewer.querySelector('button').onclick=()=>viewer.remove();viewer.onclick=event=>{if(event.target===viewer)viewer.remove()};document.body.append(viewer)};
   image.onclick=openPicture;image.onkeydown=event=>{if(event.key==='Enter'||event.key===' '){event.preventDefault();openPicture()}};
   bubble.append(image);
   c.append(bubble);c.scrollTop=c.scrollHeight;
   sb.storage.from('chat-attachments').createSignedUrl(data.path,3600).then(({data:signed,error})=>{if(signed?.signedUrl&&image.isConnected)image.src=signed.signedUrl;else if(error&&image.isConnected)image.alt='Picture unavailable'});
   return;
  }
 }
 if(m.body?.startsWith('BBMATE_LIST::')){const data=parseGroupPayload(m.body,'BBMATE_LIST::');if(data?.id){const card=renderGroupList(data),existing=[...c.querySelectorAll('[data-group-list-id]')].find(node=>node.dataset.groupListId===data.id);if(existing)existing.replaceWith(card);else{const bubble=document.createElement('div');bubble.className='bubble '+(m.sender_id===me.id?'mine':'');if(m.id)bubble.dataset.messageId=m.id;if(m.sender_id!==me.id){const sender=document.createElement('small');sender.className='group-sender';sender.textContent=groupNames[m.sender_id]||'Anggota';bubble.append(sender)}bubble.append(card);c.append(bubble)}c.scrollTop=c.scrollHeight;return}}
 if(m.body?.startsWith('BBMATE_LIST_PATCH::')){const patch=parseGroupPayload(m.body,'BBMATE_LIST_PATCH::');if(patch?.id&&Number.isInteger(patch.index)){const existing=[...c.querySelectorAll('[data-group-list-id]')].find(node=>node.dataset.groupListId===patch.id);if(existing){let current;try{current=JSON.parse(existing.dataset.listData||'{}')}catch{current={}}if(Array.isArray(current.items)&&current.items[patch.index]){current.items=current.items.map((item,index)=>index===patch.index?{...item,done:!!patch.done}:item);current.updatedBy=patch.updatedBy;current.updatedAt=patch.updatedAt;existing.replaceWith(renderGroupList(current))}}c.scrollTop=c.scrollHeight;return}}
 const d=document.createElement('div'),mine=m.sender_id===me.id,memberName=mine?(profile?.display_name||'You'):(groupNames[m.sender_id]||'Anggota');d.className='bubble bbm-2013-message-row '+(mine?'mine outgoing':'incoming')+(m.body==='📣 PING!'?' ping-message':'');if(m.id)d.dataset.messageId=m.id;const messageAvatar=document.createElement('div');messageAvatar.className='bbm-2013-message-avatar avatar';messageAvatar.innerHTML=avatar(memberName,mine?(profile?.avatar_signed_url||''):'');const sender=document.createElement('strong');sender.className='bbm-2013-message-sender';sender.textContent=memberName;d.append(messageAvatar,sender);const body=document.createElement('div');body.className='message-body';if(m.body==='📣 PING!')body.insertAdjacentHTML('beforeend',pingMessageHTML());else if(m.body?.startsWith('BBMATE_EVENT::')){const event=parseGroupPayload(m.body,'BBMATE_EVENT::');if(event)body.append(renderGroupEvent(event));else body.textContent='Acara grup'}else if(m.body?.startsWith('BBMATE_RSVP::')){const rsvp=parseGroupPayload(m.body,'BBMATE_RSVP::');if(rsvp){const eventCard=c.querySelector('[data-group-event-id="'+rsvp.eventId+'"]');if(eventCard){const list=eventCard.querySelector('.event-rsvp-list');if(list){const previous=[...list.querySelectorAll('.group-rsvp-line')].find(line=>line.dataset.userId===String(rsvp.userId));const line=renderGroupRsvp(rsvp);if(previous)previous.replaceWith(line);else list.append(line);const count=list.querySelectorAll('.group-rsvp-line').length;const summary=eventCard.querySelector('.event-rsvp-summary');if(summary)summary.textContent=count+' anggota sudah merespons'}}else body.append(renderGroupRsvp(rsvp))}else body.textContent='Konfirmasi acara'}else if(m.body?.startsWith('BBMATE_LOCATION::'))renderLocationMessage(body,m.body);else renderEmoticonText(body,m.body);d.append(body);addMessageAction(d,m,true);const meta=document.createElement('span');meta.className='bubble-meta';meta.textContent=new Date(m.created_at||Date.now()).toLocaleTimeString('id-ID',{hour:'2-digit',minute:'2-digit'});d.append(meta);c.append(d);renderReactions(d,m,true);c.scrollTop=c.scrollHeight}

async function reactMessage(message,isGroup=false){const emoji=await pickReaction();if(!emoji)return;const allowed=['👍','❤️','😂','😮','😢','🔥','👏','🙏'];if(!allowed.includes(emoji.trim())){toast('Emoji belum didukung');return}const column=isGroup?'group_message_id':'message_id';const {data,error}=await sb.from('message_reactions').select('id,emoji').eq(column,message.id).eq('user_id',me.id).maybeSingle();if(error){toast('Reaksi belum siap. Jalankan migrasi 0009.');return}if(data){const removed=await sb.from('message_reactions').delete().eq('id',data.id);if(removed.error){toast(removed.error.message);return}if(data.emoji!==emoji.trim()){const added=await sb.from('message_reactions').insert({[column]:message.id,user_id:me.id,emoji:emoji.trim()});if(added.error){toast(added.error.message);return}}}else{const added=await sb.from('message_reactions').insert({[column]:message.id,user_id:me.id,emoji:emoji.trim()});if(added.error){toast(added.error.message);return}}const bubble=document.querySelector('[data-message-id="'+message.id+'"]');if(bubble)renderReactions(bubble,message,isGroup)}
async function renderReactions(bubble,message,isGroup=false){if(!message?.id||message.retracted_at)return;const column=isGroup?'group_message_id':'message_id';const {data,error}=await sb.from('message_reactions').select('emoji,user_id').eq(column,message.id);if(error)return;let wrap=bubble.querySelector('.message-reactions');if(!wrap){wrap=document.createElement('div');wrap.className='message-reactions';const meta=bubble.querySelector('.bubble-meta');bubble.insertBefore(wrap,meta||null)}wrap.innerHTML='';const counts={};(data||[]).forEach(r=>{counts[r.emoji]??={count:0,mine:false};counts[r.emoji].count++;if(r.user_id===me.id)counts[r.emoji].mine=true});Object.entries(counts).forEach(([emoji,v])=>{const chip=document.createElement('span');chip.className='reaction-chip'+(v.mine?' mine-reaction':'');chip.textContent=emoji+' '+v.count;wrap.append(chip)});if(!Object.keys(counts).length)wrap.remove()}
function addMessageAction(bubble,message,isGroup=false){if(message.retracted_at)return;bubble.dataset.messageMenu='1';bubble.setAttribute('aria-label','Tekan lama untuk aksi pesan');const open=()=>showMessageMenu(message,isGroup);let timer=null;bubble.addEventListener('pointerdown',event=>{if(event.target.closest('a,button,input,textarea,.message-reactions'))return;timer=setTimeout(open,550)});['pointerup','pointerleave','pointercancel'].forEach(type=>bubble.addEventListener(type,()=>{if(timer)clearTimeout(timer);timer=null}));bubble.addEventListener('contextmenu',event=>{event.preventDefault();open()})}
function showMessageMenu(message,isGroup=false){
 const own=message.sender_id===me.id&&!isGroup;
 const text=String(message.body||'');
 const overlay=document.createElement('div');
 overlay.className='modal-back message-menu-back';
 overlay.id='messageMenuBack';
 const modal=document.createElement('div');
 modal.className='modal message-menu';
 const heading=document.createElement('h3');
 heading.textContent='Aksi pesan';
 modal.append(heading);
 const addOption=(label,handler)=>{
  const button=document.createElement('button');
  button.type='button';
  button.className='primary';
  button.textContent=label;
  button.onclick=async()=>{overlay.remove();await handler()};
  modal.append(button);
 };
 addOption('Salin pesan',async()=>{
  try{await navigator.clipboard.writeText(text);toast('Pesan disalin')}
  catch{askDialog({title:'Salin pesan ini',input:true,value:text,okText:'Tutup',cancelText:'Batal'})}
 });
 addOption('Balas pesan',()=>{
  const input=$('messageInput');if(!input)return;
  insertComposerText('↪ '+text.slice(0,180)+'\n');
 });
 if(!isGroup)addOption('Teruskan ke kontak',async()=>{
  const email=await askText('Teruskan ke kontak','Email kontak tujuan');if(!email||!email.trim())return;
  const found=await sb.rpc('find_profile_by_email',{p_email:email.trim()});
  const target=Array.isArray(found.data)?found.data[0]:found.data;
  if(found.error||!target){toast('Kontak tidak ditemukan');return}
  const sent=await sb.from('messages').insert({sender_id:me.id,recipient_id:target.id,body:text}).select().single();
  if(sent.error)toast('Gagal meneruskan: '+sent.error.message);else toast('Pesan diteruskan');
 });
 addOption('Beri reaksi',()=>reactMessage(message,isGroup));
 if(own)addOption('Edit pesan',async()=>{
  const edited=await askText('Edit pesan','Maks. 4000 karakter',text);
  if(edited===null||!edited.trim())return;
  const result=await sb.rpc('edit_message',{p_message_id:message.id,p_new_body:edited.trim()});
  if(result.error){toast('Edit gagal: '+result.error.message);return}
  toast('Pesan diperbarui');openChat(active);
 });
 if(own)addOption('Tarik pesan',async()=>{
  if(!await askConfirm('Tarik pesan','Tarik pesan ini untuk semua peserta?'))return;
  const result=await sb.rpc('retract_message',{p_message_id:message.id});
  if(result.error){toast('Gagal menarik pesan: '+result.error.message);return}
  if(result.data){const removed=await sb.storage.from('chat-attachments').remove([result.data]);if(removed.error)toast('Pesan ditarik, tetapi file lama gagal dihapus.')}
  toast('Pesan ditarik');openChat(active);
 });
 const cancel=document.createElement('button');
 cancel.type='button';cancel.className='primary';cancel.style.background='#71827a';cancel.textContent='Tutup';
 cancel.onclick=()=>overlay.remove();modal.append(cancel);
 overlay.onclick=event=>{if(event.target===overlay)overlay.remove()};
 overlay.append(modal);document.body.append(overlay);
}
async function sendGroupMsg(){const input=$('messageInput'),body=composerText(input).trim();if(!body||!activeGroup)return;const {data,error}=await sb.from('group_messages').insert({group_id:activeGroup,sender_id:me.id,body}).select().single();if(error){toast(error.message);return}drawGroup(data);input.replaceChildren()}
function bbmNativeEmptyState(asset,title,subtitle){
 const box=document.createElement('div');box.className='bbm13-native-empty-state';
 const image=document.createElement('img');image.src='./assets/bbm/android2013/res/drawable-mdpi-v4/'+asset+'.png';image.alt='';image.loading='lazy';
 const heading=document.createElement('strong');heading.textContent=title;
 const text=document.createElement('span');text.textContent=subtitle;
 box.append(image,heading,text);return box.outerHTML;
}
function renderPeople(){
 const box=$('peopleList');if(!box)return;
 box.classList.toggle('bbm-2013-contacts-grid',tab==='contacts'&&contactLayout==='grid');
 const q=$('filter').value.toLowerCase();
 let list=friends.filter(f=>(f.display_name||'BBMate user').toLowerCase().includes(q)&&(tab==='invites'?f.status==='pending'&&(inviteView==='received'?!!f.incoming:!f.incoming):(tab!=='chats'||f.status==='accepted')));
 if(tab==='chats')list.sort((a,b)=>{const ta=recentChats[a.id]?.message?.created_at||'',tb=recentChats[b.id]?.message?.created_at||'';return tb.localeCompare(ta)});
 const emptyMessage=tab==='contacts'?'You have no contacts.':tab==='invites'?'No invitations.':'No current chats.';
 const contactToolbar=tab==='contacts'?'<div class="bbm-2013-contact-toolbar"><strong>Contacts · '+list.length+'</strong><div><button type="button" data-contact-layout="grid" class="'+(contactLayout==='grid'?'active':'')+'" aria-label="Tampilan grid">▦</button><button type="button" data-contact-layout="list" class="'+(contactLayout==='list'?'active':'')+'" aria-label="Tampilan daftar">☷</button></div></div>':'';
 const rows=list.map(f=>{
  const recent=recentChats[f.id],m=recent?.message;
  const preview=m?(m.retracted_at?'Pesan ditarik':m.attachment_name?'📎 '+m.attachment_name:(m.body||'Lampiran')):'Mulai obrolan';
  const snippet=tab==='chats'?preview:(f.status==='accepted'?(f.status_text||(f.presence==='Busy'?'Sibuk':'Tersedia')):f.incoming?'Permintaan masuk':'Permintaan terkirim · menunggu');
  const profileButton=f.status==='accepted'&&(tab==='chats'||tab==='contacts')?'<button type="button" class="contact-profile-trigger" data-profile-view="'+esc(f.id)+'" title="Lihat profil" aria-label="Lihat profil '+esc(f.display_name||'kontak')+'">ⓘ</button>':'';
  const trailing=tab==='chats'&&m?'<span class="person-time">'+chatTime(m.created_at)+(recent.unread?'<i class="unread-count">'+(recent.unread>99?'99+':recent.unread)+'</i>':'')+'</span>':f.status==='pending'&&f.incoming?'<button class="accept-btn" data-accept="'+esc(f.request_id)+'">TERIMA</button>':'<span class="person-time">›</span>';
  const avatarMarkup='<div class="avatar small">'+avatar(f.display_name||'BBMate user',f.avatar_signed_url)+(f.status==='accepted'?(f.presence==='Busy'?'<span class="availability-indicator busy" title="Sibuk"></span>':'<img class="availability-indicator available" src="'+esc(bbmAsset('availability')||'')+'" alt="" title="Tersedia">'):'')+'</div>';
  if(tab==='contacts')return '<div class="person bbm-contact-grid-card '+(active===f.id?'selected':'')+'" data-id="'+esc(f.id)+'">'+avatarMarkup+'<div class="person-copy"><strong>'+esc(f.display_name||'BBMate user')+'</strong></div>'+profileButton+'</div>';
  return '<div class="person '+(active===f.id?'selected':'')+'" data-id="'+esc(f.id)+'">'+avatarMarkup+'<div class="person-copy"><strong>'+esc(f.display_name||'BBMate user')+'</strong><small class="person-preview">'+emoticonHTML(snippet,16)+'</small></div>'+trailing+profileButton+'</div>';
 }).join('');const emptyAsset=tab==='contacts'?'no_contacts_guy':tab==='invites'?'no_invitations':'no_chats_guy';const emptyTitle=tab==='contacts'?'No contacts yet':tab==='invites'?'No invitations':'No recent chats';const emptySubtitle=tab==='contacts'?'Add friends to start chatting.':tab==='invites'?'New BBM invitations will appear here.':'Your conversations will appear here.';box.innerHTML=contactToolbar+(rows||bbmNativeEmptyState(emptyAsset,emptyTitle,emptySubtitle));
 box.querySelectorAll('[data-contact-layout]').forEach(button=>button.onclick=()=>{contactLayout=button.dataset.contactLayout;try{localStorage.setItem('bbmate-contact-layout',contactLayout)}catch(error){}renderPeople()});
 box.querySelectorAll('[data-id]').forEach(row=>{
  row.onclick=()=>{const friend=friends.find(item=>item.id===row.dataset.id);if(friend?.status!=='accepted'){toast('Terima permintaan kontak dulu');return}if(tab==='contacts')showContactProfile(friend);else openChat(row.dataset.id)};
  const av=row.querySelector('.avatar');if(av)av.onclick=event=>{event.stopPropagation();const friend=friends.find(item=>item.id===row.dataset.id);if(friend)showContactProfile(friend)};
 });
 box.querySelectorAll('[data-profile-view]').forEach(button=>button.onclick=event=>{event.stopPropagation();const friend=friends.find(item=>item.id===button.dataset.profileView);if(friend)showContactProfile(friend)});
 box.querySelectorAll('[data-accept]').forEach(button=>button.onclick=async event=>{event.stopPropagation();const {error}=await sb.from('friendships').update({status:'accepted'}).eq('id',button.dataset.accept);if(error)toast(error.message);else{toast('Kontak ditambahkan');loadFriends()}});
}
function showContactProfile(friend){
 if(!friend||friend.status!=='accepted'){toast('Profil kontak hanya tersedia untuk kontak yang diterima');return}
 const status=friend.status_text||'Tidak ada pesan status';
 const presence=friend.presence==='Busy'?'Sibuk':'Tersedia';
 const back=document.createElement('div');back.className='modal-back contact-profile-back';
 const panel=document.createElement('section');panel.className='modal contact-profile';panel.setAttribute('role','dialog');panel.setAttribute('aria-modal','true');
 panel.innerHTML='<button type="button" class="profile-close" aria-label="Tutup">×</button><div class="bbm13-contact-cover"><span>BBM</span><small>CONTACT PROFILE</small></div><div class="bbm13-contact-identity"><div class="profile-large-avatar avatar">'+avatar(friend.display_name||'BBMate user',friend.avatar_signed_url)+'</div><h2>'+esc(friend.display_name||'BBMate user')+'</h2><span class="bbm13-contact-presence '+(friend.presence==='Busy'?'busy':'available')+'">● '+esc(presence)+'</span></div><div class="bbm13-contact-status"><small>STATUS MESSAGE</small><p>'+esc(status)+'</p></div><div class="profile-actions bbm13-contact-actions"><button type="button" class="primary" data-profile-chat><span>✉</span> Chat</button><button type="button" class="primary" data-profile-ping><span>⌁</span> PING</button></div><div class="bbm13-contact-options"><div><span>♙</span><strong>BBM Contact</strong><small>Connected contact</small></div><button type="button" class="danger" data-profile-remove>Block contact</button></div>';
 const close=()=>back.remove();panel.querySelector('.profile-close').onclick=close;back.onclick=e=>{if(e.target===back)close()};
 panel.querySelector('[data-profile-chat]').onclick=()=>{close();openChat(friend.id)};
 panel.querySelector('[data-profile-ping]').onclick=()=>{close();openChat(friend.id).then(()=>sendPing())};
 panel.querySelector('[data-profile-remove]').onclick=async()=>{const confirmed=await askConfirm('Blokir kontak','Kontak ini akan disembunyikan dari daftar dan tidak bisa kamu hubungi melalui BBMate.');if(!confirmed)return;const result=await sb.from('blocks').insert({blocker_id:me.id,blocked_id:friend.id});if(result.error){toast('Kontak gagal diblokir: '+result.error.message);return}close();if(active===friend.id){active=null;stopTypingChannel();if(channel){sb.removeChannel(channel);channel=null}$('workspace').classList.remove('chat-open');$('composer').hidden=true;$('conversation').innerHTML='<div class="welcome"><strong>Kontak diblokir</strong><small>Obrolan disembunyikan.</small></div>'}await loadFriends();toast('Kontak diblokir.');};
 back.append(panel);document.body.append(back);
}
async function openChat(id){active=id;activeGroup=null;$('sendBtn').onclick=sendMsg;$('messageInput').placeholder='Ketik pesan…';const friend=friends.find(f=>f.id===id);$('workspace').classList.add('chat-open');$('chatHead').innerHTML='<button class="icon-btn mobile-back" id="backBtn">‹</button><div class="avatar small profile-open-avatar" role="button" tabindex="0" title="Lihat profil">'+avatar(friend?.display_name||'BBMate contact',friend?.avatar_signed_url)+'</div><div><strong>'+esc(friend?.display_name||'BBMate contact'||'BBMate contact')+'</strong><small id="chatPeerStatus" data-idle="'+(friend?.presence==='Busy'?'Sibuk':'Tersedia')+'">'+(friend?.presence==='Busy'?'Sibuk':'Tersedia')+'</small></div><div class="chat-actions"><button id="profileHead" type="button" title="Lihat profil kontak" aria-label="Lihat profil kontak">ⓘ</button><button id="searchChat" title="Cari pesan">⌕</button><button id="pingHead" title="Ping"><img src="'+esc(bbmAsset('ping')||'./icons/bbmate.svg')+'" alt="PING"></button><button id="chatMenu" title="Menu lainnya">⋮</button></div>';$('backBtn').onclick=()=>{$('workspace').classList.remove('chat-open');stopTypingChannel();if(voiceRecorder?.state==='recording')voiceRecorder.stop()};const headAvatar=$('chatHead').querySelector('.profile-open-avatar');if(headAvatar){headAvatar.onclick=()=>{const f=friends.find(x=>x.id===id);if(f)showContactProfile(f)};headAvatar.onkeydown=e=>{if(e.key==='Enter'||e.key===' ')headAvatar.onclick()}}$('profileHead').onclick=()=>{const contact=friends.find(item=>item.id===id);if(contact)showContactProfile(contact)};$('searchChat').onclick=searchMessages;$('pingHead').onclick=sendPing;$('chatMenu').onclick=()=>showMenu();startTypingChannel(id);$('composer').hidden=false;$('pingBtn').hidden=false;$('voiceNoteBtn').hidden=false;$('conversation').innerHTML='<div class="welcome"><strong>Memuat percakapan…</strong><small>Menyiapkan pesan</small></div>';if(channel){sb.removeChannel(channel);channel=null}let history;try{history=await withUiTimeout(sb.from('messages').select('*').or('and(sender_id.eq.'+me.id+',recipient_id.eq.'+id+'),and(sender_id.eq.'+id+',recipient_id.eq.'+me.id+')').order('created_at',{ascending:false}).order('id',{ascending:false}).range(0,50),12000,'Riwayat pesan')}catch(loadError){if(active!==id)return;$('conversation').innerHTML='<div class="welcome"><strong>Pesan belum bisa dimuat</strong><small>'+esc(loadError.message)+'</small><button type="button" class="primary" id="retryChatHistory">Coba lagi</button></div>';const retry=$('retryChatHistory');if(retry)retry.onclick=()=>openChat(id);return}const {data,error}=history;if(active!==id)return;if(error){$('conversation').innerHTML='<div class="welcome">Belum dapat memuat pesan. Periksa koneksi atau migrasi database Supabase.</div>';return}[...(data||[]).slice(0,50)].reverse().forEach(m=>draw(m));privateOffset=Math.min((data||[]).length,50);if((data||[]).length>50)addOlderButton('private',id)}
function addOlderButton(kind,id){const c=$('conversation');if(!c)return;const old=$('loadOlderMessages');if(old)old.remove();const button=document.createElement('button');button.id='loadOlderMessages';button.className='load-older';button.type='button';button.textContent='Muat sebelumnya';button.onclick=()=>loadOlderMessages(kind,id,button);c.prepend(button)}
async function loadOlderMessages(kind,id,button){if(button.disabled)return;button.disabled=true;button.textContent='Memuat…';const offset=kind==='group'?groupOffset:privateOffset;let query;if(kind==='group'){query=sb.from('group_messages').select('*').eq('group_id',id).order('created_at',{ascending:false}).order('id',{ascending:false}) .range(offset,offset+50)}else{query=sb.from('messages').select('*').or('and(sender_id.eq.'+me.id+',recipient_id.eq.'+id+'),and(sender_id.eq.'+id+',recipient_id.eq.'+me.id+')').order('created_at',{ascending:false}).order('id',{ascending:false}).range(offset,offset+50)}const {data,error}=await query;const stillOpen=kind==='group'?activeGroup===id:active===id&&!activeGroup;if(!stillOpen)return;if(error){button.disabled=false;button.textContent='Coba muat sebelumnya lagi';toast('Riwayat gagal dimuat: '+error.message);return}const c=$('conversation'),beforeHeight=c.scrollHeight,beforeTop=c.scrollTop,known=new Set([...c.querySelectorAll('.bubble[data-message-id]')].map(n=>n.dataset.messageId));[...(data||[]).slice(0,50)].reverse().forEach(message=>kind==='group'?drawGroup(message):draw(message));const added=[...c.querySelectorAll('.bubble[data-message-id]')].filter(n=>!known.has(n.dataset.messageId));const fragment=document.createDocumentFragment();added.forEach(n=>fragment.append(n));const firstBubble=[...c.children].find(n=>n.classList?.contains('bubble'));c.insertBefore(fragment,firstBubble||button.nextSibling);c.scrollTop=beforeTop+(c.scrollHeight-beforeHeight);if(kind==='group')groupOffset+=Math.min(data.length,50);else privateOffset+=Math.min(data.length,50);if(data.length<=50)button.remove();else{button.disabled=false;button.textContent='Muat sebelumnya'}}
async function searchMessages(){const q=await askText('Cari kata atau kalimat dalam percakapan ini','Kata kunci');if(q===null||q===undefined)return;const term=q.trim().toLocaleLowerCase();const bubbles=[...$('conversation').querySelectorAll('.bubble')];if(!term){bubbles.forEach(b=>b.hidden=false);toast('Filter pencarian dibersihkan');return}let count=0;bubbles.forEach(b=>{const hit=b.textContent.toLocaleLowerCase().includes(term);b.hidden=!hit;if(hit)count++});toast(count+' pesan cocok');}
function receiptHTML(message){if(message.sender_id!==me?.id)return '';const slot=message.read_at?'receiptRead':message.delivered_at?'receiptDelivered':'receiptSent';const mark=message.read_at?'R':message.delivered_at?'D':'S',src=bbmAsset(slot);return src?'<img class="receipt-icon" src="'+esc(src)+'" alt="'+mark+'" title="'+mark+'" width="13" height="13">':'<span class="receipt-fallback">'+mark+'</span>'}
function pingMessageHTML(){const src=bbmAsset('pingMessage');return src?'<img class="ping-message-icon" src="'+esc(src)+'" alt="PING" width="20" height="20">':'📣 PING!'}
function draw(m,notify=false){const c=$('conversation');if(!c)return;let d=m.id?c.querySelector('[data-message-id="'+m.id+'"]'):null;if(d){d.classList.toggle('mine',m.sender_id===me.id);d.classList.toggle('incoming',m.sender_id!==me.id);d.classList.toggle('outgoing',m.sender_id===me.id);d.classList.toggle('ping-message',m.body==='📣 PING!');const sender=d.querySelector('.bbm-2013-message-sender');if(sender)sender.textContent=m.sender_id===me.id?(profile?.display_name||'You'):(friends.find(f=>f.id===m.sender_id)?.display_name||'Contact');let body=d.querySelector('.message-body');if(m.body&&!body){body=document.createElement('div');body.className='message-body';d.insertBefore(body,d.querySelector('.bubble-meta')||null)}if(body){body.replaceChildren();if(m.body==='📣 PING!')body.insertAdjacentHTML('beforeend',pingMessageHTML());else if(m.body?.startsWith('BBMATE_LOCATION::'))renderLocationMessage(body,m.body);else if(m.body)renderEmoticonText(body,m.body)}if(m.retracted_at){const file=d.querySelector('.attachment-link');if(file)file.remove();const action=d.querySelector('.message-action');if(action)action.remove()}const meta=d.querySelector('.bubble-meta');if(meta){meta.innerHTML=esc(new Date(m.created_at||Date.now()).toLocaleTimeString('id-ID',{hour:'2-digit',minute:'2-digit'}))+receiptHTML(m);meta.title=m.sender_id===me.id?(m.read_at?'R Dibaca':m.delivered_at?'D Delivered':'S · Terkirim'):'Pesan masuk'}return}d=document.createElement('div');const mine=m.sender_id===me.id,peer=friends.find(f=>f.id===m.sender_id);d.className='bubble bbm-2013-message-row '+(mine?'mine outgoing':'incoming')+(m.body==='📣 PING!'?' ping-message':'');if(m.id)d.dataset.messageId=m.id;const messageAvatar=document.createElement('div');messageAvatar.className='bbm-2013-message-avatar avatar';messageAvatar.innerHTML=avatar(mine?(profile?.display_name||'You'):(peer?.display_name||'Contact'),mine?(profile?.avatar_signed_url||''):(peer?.avatar_signed_url||''));const messageSender=document.createElement('strong');messageSender.className='bbm-2013-message-sender';messageSender.textContent=mine?(profile?.display_name||'You'):(peer?.display_name||'Contact');d.append(messageAvatar,messageSender);if(m.body){const body=document.createElement('div');body.className='message-body';if(m.body==='📣 PING!')body.insertAdjacentHTML('beforeend',pingMessageHTML());else if(m.body?.startsWith('BBMATE_LOCATION::'))renderLocationMessage(body,m.body);else renderEmoticonText(body,m.body);d.append(body)}if(m.attachment_path){if((m.attachment_type||'').startsWith('image/')){
 const link=document.createElement('a');link.className='attachment-image-link';link.href='#';link.setAttribute('aria-label','Buka gambar lampiran');
 const image=document.createElement('img');image.className='attachment-image-preview';image.alt=m.attachment_name||'Gambar lampiran';image.loading='lazy';link.append(image);
 const label=document.createElement('small');label.className='attachment-image-name';label.textContent=m.attachment_name||'Gambar';d.append(link,label);
 sb.storage.from('chat-attachments').createSignedUrl(m.attachment_path,3600).then(({data,error})=>{if(!error&&data?.signedUrl&&image.isConnected){image.src=data.signedUrl;link.href=data.signedUrl;link.target='_blank';link.rel='noopener'}else if(error&&image.isConnected){label.textContent='Gambar tidak dapat dibuka: '+error.message}});
}else if((m.attachment_type||'').startsWith('audio/')){const audio=document.createElement('audio');audio.className='voice-note-player';audio.controls=true;audio.preload='none';audio.setAttribute('aria-label','Pesan suara');d.append(audio);sb.storage.from('chat-attachments').createSignedUrl(m.attachment_path,3600).then(({data,error})=>{if(!error&&data?.signedUrl&&audio.isConnected)audio.src=data.signedUrl;else if(error)toast('Pesan suara tidak dapat dibuka: '+error.message)});}else{const file=document.createElement('a');file.className='attachment-link';file.textContent='📎 '+(m.attachment_name||'Lampiran');file.href='#';file.style.display='block';file.style.marginTop='5px';file.onclick=async e=>{e.preventDefault();const {data,error}=await sb.storage.from('chat-attachments').createSignedUrl(m.attachment_path,3600);if(error){toast('File tidak dapat dibuka: '+error.message);return}window.open(data.signedUrl,'_blank','noopener')};d.append(file)}}addMessageAction(d,m,false);const meta=document.createElement('span');meta.className='bubble-meta';meta.innerHTML=esc(new Date(m.created_at||Date.now()).toLocaleTimeString('id-ID',{hour:'2-digit',minute:'2-digit'}))+receiptHTML(m);meta.title=m.sender_id===me.id?(m.read_at?'R Dibaca':m.delivered_at?'D Delivered':'S · Terkirim'):'Pesan masuk';d.append(meta);c.append(d);renderReactions(d,m,false);c.scrollTop=c.scrollHeight;if(notify&&m.body==='📣 PING!'&&m.sender_id!==me.id){doPingEffects();toast('📣 Kamu menerima Ping!')}if(m.sender_id!==me.id&&m.id&&!m.read_at)sb.rpc('mark_message_read',{p_message_id:m.id}).then(()=>refreshChatList())}
let pendingAttachmentFile=null,pendingAttachmentUrl='';
function clearAttachmentPreview(){
 if(pendingAttachmentUrl){URL.revokeObjectURL(pendingAttachmentUrl);pendingAttachmentUrl=''}
 pendingAttachmentFile=null;
 const preview=$('attachmentPreview');if(preview){preview.replaceChildren();preview.hidden=true}
 const input=$('fileInput');if(input)input.value='';
}
function prepareAttachment(){
 const input=$('fileInput'),file=input?.files?.[0];if(!file)return;
 if(!active||activeGroup){toast('Lampiran saat ini tersedia di chat pribadi.');clearAttachmentPreview();return}
 if(file.size>10*1024*1024){toast('Ukuran maksimal file 10 MB.');clearAttachmentPreview();return}
 clearAttachmentPreview();pendingAttachmentFile=file;
 const preview=$('attachmentPreview');if(!preview)return;
 preview.hidden=false;
 const card=document.createElement('div');card.className='attachment-preview-card';
 if(file.type.startsWith('image/')){
  pendingAttachmentUrl=URL.createObjectURL(file);
  const image=document.createElement('img');image.className='attachment-preview-image';image.src=pendingAttachmentUrl;image.alt='Pratinjau lampiran';card.append(image);
 }else{
  const icon=document.createElement('span');icon.className='attachment-preview-icon';icon.textContent=file.type.startsWith('audio/')?'♫':'▤';card.append(icon);
 }
 const details=document.createElement('div');details.className='attachment-preview-details';
 const name=document.createElement('strong');name.textContent=file.name;name.title=file.name;
 const size=document.createElement('small');size.textContent=(file.size/1024/1024).toFixed(file.size>=1024*1024?2:3)+' MB';
 details.append(name,size);card.append(details);
 const actions=document.createElement('div');actions.className='attachment-preview-actions';
 const cancel=document.createElement('button');cancel.type='button';cancel.textContent='Batal';cancel.onclick=clearAttachmentPreview;
 const send=document.createElement('button');send.type='button';send.className='attachment-preview-send';send.textContent='Kirim';send.onclick=uploadAttachment;
 actions.append(cancel,send);card.append(actions);preview.append(card);
}
async function uploadAttachment(){
 const file=pendingAttachmentFile;if(!file)return;
 if(!active||activeGroup){toast('Pilih chat pribadi dulu.');clearAttachmentPreview();return}
 if(file.size>10*1024*1024){toast('Ukuran maksimal file 10 MB.');clearAttachmentPreview();return}
 const recipient=active,safe=file.name.replace(/[^a-zA-Z0-9._-]/g,'_').slice(-90)||'file';
 const path=me.id+'/'+recipient+'/'+Date.now()+'-'+safe;
 const sendButton=$('attachmentPreview')?.querySelector('.attachment-preview-send');
 if(sendButton){sendButton.disabled=true;sendButton.textContent='Mengirim…'}
 const uploaded=await sb.storage.from('chat-attachments').upload(path,file,{upsert:false,contentType:file.type||'application/octet-stream'});
 if(uploaded.error){toast('Upload gagal: '+uploaded.error.message);if(sendButton){sendButton.disabled=false;sendButton.textContent='Coba lagi'}return}
 const result=await sb.from('messages').insert({sender_id:me.id,recipient_id:recipient,body:'',attachment_path:path,attachment_name:file.name,attachment_type:file.type||'application/octet-stream'}).select().single();
 if(result.error){await sb.storage.from('chat-attachments').remove([path]);toast('Pesan gagal dikirim: '+result.error.message);if(sendButton){sendButton.disabled=false;sendButton.textContent='Coba lagi'}return}
 if(active===recipient)draw(result.data);clearAttachmentPreview();refreshChatList();toast('Lampiran terkirim');
}

async function toggleVoiceNoteRecording(){
 const button=$('voiceNoteBtn');if(!button)return;
 if(voiceRecorder&&voiceRecorder.state==='recording'){button.disabled=true;button.setAttribute('aria-label','Stop and send voice note');const icon=button.querySelector('img');if(icon)icon.src='./assets/bbm/android2013/res/drawable-mdpi-v4/voicenote_stop.png';voiceRecorder.stop();return}
 if(!active||activeGroup){toast('Pilih chat pribadi untuk mengirim pesan suara.');return}
 if(!navigator.mediaDevices?.getUserMedia||!window.MediaRecorder){toast('Browser ini belum mendukung rekaman suara.');return}
 try{
  voiceRecipient=active;voiceStream=await navigator.mediaDevices.getUserMedia({audio:{echoCancellation:true,noiseSuppression:true,autoGainControl:true}});
  const mimeType=['audio/webm;codecs=opus','audio/ogg;codecs=opus','audio/webm'].find(type=>MediaRecorder.isTypeSupported(type))||'';
  voiceRecorder=mimeType?new MediaRecorder(voiceStream,{mimeType}):new MediaRecorder(voiceStream);voiceChunks=[];voiceStartedAt=Date.now();
  voiceRecorder.ondataavailable=event=>{if(event.data?.size)voiceChunks.push(event.data)};
  voiceRecorder.onerror=event=>toast('Rekaman suara gagal: '+(event.error?.message||'kesalahan perangkat'));
  voiceRecorder.onstop=async()=>{const type=voiceRecorder?.mimeType||'audio/webm';const duration=Math.max(1,Math.round((Date.now()-voiceStartedAt)/1000));const blob=new Blob(voiceChunks,{type});voiceStream?.getTracks().forEach(track=>track.stop());voiceStream=null;voiceRecorder=null;voiceChunks=[];button.disabled=false;button.querySelector('img')?.setAttribute('src','./assets/bbm/android2013/res/drawable-mdpi-v4/voicenote_record.png');button.setAttribute('aria-label','Rekam pesan suara');button.classList.remove('recording');const recipient=voiceRecipient;voiceRecipient=null;if(blob.size)await sendVoiceNote(blob,type,recipient,duration)};
  voiceRecorder.start(250);const icon=button.querySelector('img');if(icon)icon.src='./assets/bbm/android2013/res/drawable-mdpi-v4/voicenote_stop.png';button.setAttribute('aria-label','Stop and send voice note');button.disabled=false;button.classList.add('recording');toast('Merekam… tekan tombol untuk mengirim pesan suara.');
 }catch(error){voiceStream?.getTracks().forEach(track=>track.stop());voiceStream=null;voiceRecorder=null;button.disabled=false;button.querySelector('img')?.setAttribute('src','./assets/bbm/android2013/res/drawable-mdpi-v4/voicenote_record.png');button.setAttribute('aria-label','Rekam pesan suara');button.classList.remove('recording');toast('Mikrofon tidak bisa diakses: '+(error?.message||'izin mikrofon ditolak'))}
}
async function sendVoiceNote(blob,type,recipient,duration){
 if(!recipient||blob.size>10*1024*1024){toast(blob.size>10*1024*1024?'Pesan suara maksimal 10 MB.':'Penerima chat tidak tersedia.');return}
 const ext=type.includes('ogg')?'ogg':'webm',path=me.id+'/'+recipient+'/'+Date.now()+'-voice-note.'+ext,name='Pesan suara · '+duration+' dtk';toast('Mengirim pesan suara…');
 const uploaded=await sb.storage.from('chat-attachments').upload(path,blob,{upsert:false,contentType:type});
 if(uploaded.error){toast('Upload pesan suara gagal: '+uploaded.error.message);return}
 const result=await sb.from('messages').insert({sender_id:me.id,recipient_id:recipient,body:'',attachment_path:path,attachment_name:name,attachment_type:type}).select().single();
 if(result.error){await sb.storage.from('chat-attachments').remove([path]);toast('Pesan suara gagal dikirim: '+result.error.message);return}
 if(active===recipient)draw(result.data);refreshChatList();toast('Pesan suara terkirim.');
}


function renderLocationMessage(container,body){const match=String(body||'').match(/^BBMATE_LOCATION::(-?\d+(?:\.\d+)?),(-?\d+(?:\.\d+)?)$/);if(!match){container.textContent='📍 Lokasi dibagikan';return}const lat=Number(match[1]),lon=Number(match[2]);if(!Number.isFinite(lat)||!Number.isFinite(lon)||Math.abs(lat)>90||Math.abs(lon)>180){container.textContent='📍 Lokasi tidak valid';return}const link=document.createElement('a');link.className='location-message-link';link.href='https://maps.google.com/?q='+lat+','+lon;link.target='_blank';link.rel='noopener noreferrer';link.textContent='📍 Lihat lokasi di peta';container.append(link)}
async function shareCurrentLocation(){if(!navigator.geolocation){toast('Browser tidak mendukung lokasi.');return}if(!active&&!activeGroup){toast('Pilih chat atau grup dulu.');return}toast('Meminta izin lokasi…');navigator.geolocation.getCurrentPosition(async position=>{const body='BBMATE_LOCATION::'+position.coords.latitude.toFixed(6)+','+position.coords.longitude.toFixed(6);if(activeGroup){const result=await sb.from('group_messages').insert({group_id:activeGroup,sender_id:me.id,body}).select().single();if(result.error){toast('Lokasi gagal dikirim: '+result.error.message);return}drawGroup(result.data)}else{const recipient=active;const result=await sb.from('messages').insert({sender_id:me.id,recipient_id:recipient,body}).select().single();if(result.error){toast('Lokasi gagal dikirim: '+result.error.message);return}if(active===recipient)draw(result.data);refreshChatList()}toast('Lokasi terkirim')},error=>toast('Lokasi tidak bisa diakses: '+(error.message||'izin ditolak')),{enableHighAccuracy:false,timeout:12000,maximumAge:30000})}

async function sendMsg(){const input=$('messageInput'),body=composerText(input).trim();if(!body||!active)return;const {data,error}=await sb.from('messages').insert({sender_id:me.id,recipient_id:active,body:normalizeBBMEmoticons(body)}).select().single();if(error){toast(error.message);return}draw(data||{sender_id:me.id,body,created_at:new Date().toISOString()});input.replaceChildren();input.focus();refreshChatList()}
async function sendPing(){if(!active){toast('Pilih kontak dulu');return}const {data,error}=await sb.from('messages').insert({sender_id:me.id,recipient_id:active,body:'📣 PING!'}).select().single();if(error){toast(error.message);return}draw(data);refreshChatList();toast('PING terkirim!')}
function show2013NavigationDrawer(){
 if(document.querySelector('.bbm-2013-drawer-back'))return;
 const routes=[['chats','ic_mainmenu_chats','Chats'],['contacts','ic_mainmenu_contacts','Contacts'],['groups','ic_mainmenu_groups','Groups'],['feeds','ic_mainmenu_updates','Updates'],['invites','ic_mainmenu_invite','Invites']];
 const rows=routes.map(([tab,icon,label])=>'<button type="button" class="bbm-2013-drawer-item" data-nav-tab="'+tab+'"><img src="./assets/bbm/android2013/res/drawable-mdpi-v4/'+icon+'.png" alt=""><span>'+label+'</span></button>').join('')+'<button type="button" class="bbm-2013-drawer-item" data-nav-help><img src="./assets/bbm/android2013/res/drawable-mdpi-v4/ic_navigationbar_help.png" alt=""><span>Help</span></button><button type="button" class="bbm-2013-drawer-item" data-nav-settings><img src="./assets/bbm/android2013/res/drawable-mdpi-v4/ic_navigationbar_settings.png" alt=""><span>Settings</span></button>';
 const back=document.createElement('div');back.className='bbm-2013-drawer-back';
 const name=profile?.display_name||me?.email||'BBM User';
 back.innerHTML='<aside class="bbm-2013-drawer" role="dialog" aria-label="BBM navigation"><button type="button" class="bbm-2013-drawer-head" data-nav-profile><div class="avatar">'+avatar(name,profile?.avatar_signed_url||'')+'</div><div><strong>'+esc(name)+'</strong><small>My Profile · BBM</small></div><span class="bbm-2013-drawer-chevron">›</span></button><div class="bbm-2013-drawer-list">'+rows+'</div></aside>';
 const close=()=>back.remove();
 back.addEventListener('click',e=>{if(e.target===back)close()});
 back.querySelectorAll('[data-nav-tab]').forEach(button=>button.addEventListener('click',()=>{const route=button.dataset.navTab;close();switchTab(route)}));
 back.querySelector('[data-nav-profile]').addEventListener('click',()=>{close();editProfile()});
 back.querySelector('[data-nav-settings]').addEventListener('click',()=>{close();showMenu()});back.querySelector('[data-nav-help]').addEventListener('click',()=>{close();window.open('https://docs.blackberry.com/bbm/android/en-us','_blank','noopener')});
 document.body.append(back);
}
function show2013OverflowMenu(){
 if(document.querySelector('.bbm-2013-overflow-back'))return;
 const back=document.createElement('div');back.className='modal-back bbm-2013-overflow-back';
 const panel=document.createElement('div');panel.className='modal';
 panel.innerHTML='<h3>BBM</h3><button class="primary" data-overflow-new-chat>Start New Chat</button><button class="primary" data-overflow-invite>Invite to BBM</button><button class="primary" data-overflow-create-group>Create Group</button><button class="primary" data-overflow-broadcast>Broadcast Message</button><button class="primary" data-overflow-route="feeds">Updates</button><button class="primary" data-overflow-route="invites">Invites</button><button class="primary" data-overflow-settings>Settings</button><button class="primary ask-cancel" data-overflow-close>Cancel</button>';
 const close=()=>back.remove();
 back.addEventListener('click',e=>{if(e.target===back)close()});
 panel.querySelectorAll('[data-overflow-route]').forEach(button=>button.addEventListener('click',()=>{const route=button.dataset.overflowRoute;close();switchTab(route)}));
 panel.querySelector('[data-overflow-new-chat]').addEventListener('click',()=>{close();startNewChat()});
 panel.querySelector('[data-overflow-invite]').addEventListener('click',()=>{close();addFriendDialog()});
 panel.querySelector('[data-overflow-create-group]').addEventListener('click',()=>{close();switchTab('groups').then(()=>groupDialog())});
 panel.querySelector('[data-overflow-broadcast]').addEventListener('click',()=>{close();broadcastDialog()});
 panel.querySelector('[data-overflow-settings]').addEventListener('click',()=>{close();showMenu()});
 panel.querySelector('[data-overflow-close]').addEventListener('click',close);
 back.append(panel);document.body.append(back);
}
function showMenu(){
 const html='<div class="modal-back" id="modalBack"><div class="modal"><h3>BBMate</h3><button class="primary" id="addFriendBtn">＋ Tambah kontak · PIN / email</button><button class="primary" id="broadcastBtn">⇧ Siarkan pesan</button><button class="primary" id="settingsBtn">⚙ Pengaturan</button><button class="primary" id="blockedBtn">Kontak diblokir</button><button class="primary" id="soundBtn" style="background:#71827a">Suara notifikasi: '+(soundEnabled()?'nyala':'mati')+'</button><button class="primary" id="soundTestBtn" style="background:#1686b5">▶ Tes suara PING</button><button class="primary" id="logoutBtn" style="background:#71827a">Keluar</button><p style="font-size:12px;color:#81918b">Ruang nostalgia BBM independen · Buat seru-seruan · Tidak berafiliasi dengan BlackBerry · Pembuat: Lugas Firdaus</p></div></div>';
 document.body.insertAdjacentHTML('beforeend',html);
 $('modalBack').onclick=e=>{if(e.target.id==='modalBack')$('modalBack').remove()};
 $('addFriendBtn').onclick=()=>{$('modalBack').remove();addFriendDialog()};
 $('broadcastBtn').onclick=()=>{$('modalBack').remove();broadcastDialog()};
 $('settingsBtn').onclick=()=>{$('modalBack').remove();settingsDialog()};
 $('blockedBtn').onclick=()=>{$('modalBack').remove();showBlockedContacts()};
 $('soundBtn').onclick=()=>{setSoundEnabled(!soundEnabled());$('modalBack').remove();toast('Suara notifikasi '+(soundEnabled()?'dinyalakan':'dimatikan'))};
 $('soundTestBtn').onclick=async()=>{if(!soundEnabled()){toast('Aktifkan suara notifikasi dulu');return}const played=await playPingSound();toast(played?'Tes suara PING berhasil diputar':'Audio belum aktif. Ketuk layar sekali, lalu coba lagi.')};
 $('logoutBtn').onclick=()=>sb.auth.signOut().then(()=>{stopInbox();me=null;renderAuth()});
}
function settingsDialog(){
 const back=document.createElement('div');back.className='modal-back';back.id='settingsModal';
 const panel=document.createElement('section');panel.className='modal settings-modal';panel.setAttribute('role','dialog');panel.setAttribute('aria-modal','true');
 panel.innerHTML='<h3>Pengaturan BBMate</h3><button type="button" class="primary" id="open2013Catalog">BBM 2013 — Ported UI catalog (181 layouts)</button><label class="settings-option"><input type="checkbox" id="settingsSound"><span><strong>Suara notifikasi</strong><small>Putar suara pesan masuk dan PING.</small></span></label><label class="settings-option"><input type="checkbox" id="settingsVibrate"><span><strong>Getar saat PING</strong><small>Menggunakan getaran perangkat jika didukung browser.</small></span></label><div class="settings-field"><strong>Tampilan daftar kontak</strong><div class="settings-choice"><label><input type="radio" name="settingsContactLayout" value="grid"> Grid</label><label><input type="radio" name="settingsContactLayout" value="list"> Daftar</label></div></div><p class="settings-note">Riwayat chat, akun, kontak, dan file tetap tersimpan di database BBMate. Pengaturan tampilan dan notifikasi ini disimpan di perangkat/peramban.</p><button type="button" class="primary" id="saveSettings">Simpan pengaturan</button><button type="button" class="primary ask-cancel" id="closeSettings">Tutup</button>';
 back.append(panel);document.body.append(back);
 $('settingsSound').checked=soundEnabled();$('settingsVibrate').checked=vibrateEnabled();
 const choice=panel.querySelector('input[name="settingsContactLayout"][value="'+(contactLayout==='list'?'list':'grid')+'"]');if(choice)choice.checked=true;
 const close=()=>back.remove();$('closeSettings').onclick=close;back.onclick=e=>{if(e.target===back)close()};
 $('saveSettings').onclick=()=>{setSoundEnabled($('settingsSound').checked);setVibrateEnabled($('settingsVibrate').checked);const selected=panel.querySelector('input[name="settingsContactLayout"]:checked');if(selected){contactLayout=selected.value;try{localStorage.setItem('bbmate-contact-layout',contactLayout)}catch(error){}}close();if(tab==='contacts')renderPeople();toast('Pengaturan disimpan')};
 $('open2013Catalog').onclick=()=>{close();showBBM2013ResourceGallery()};
}
async function showBlockedContacts(){
 const back=document.createElement('div');back.className='modal-back';back.id='blockedContactsModal';
 const panel=document.createElement('section');panel.className='modal';panel.setAttribute('role','dialog');panel.setAttribute('aria-modal','true');
 panel.innerHTML='<h3>Kontak diblokir</h3><div class="empty-list">Memuat daftar…</div><button type="button" class="primary ask-cancel" data-close-blocked>Tutup</button>';
 back.append(panel);document.body.append(back);
 const close=()=>back.remove();panel.querySelector('[data-close-blocked]').onclick=close;back.onclick=e=>{if(e.target===back)close()};
 const result=await sb.from('blocks').select('blocked_id,created_at').eq('blocker_id',me.id).order('created_at',{ascending:false});
 if(result.error){panel.querySelector('.empty-list').textContent='Daftar blokir gagal dimuat: '+result.error.message;return}
 const ids=[...new Set((result.data||[]).map(row=>row.blocked_id))];
 if(!ids.length){panel.querySelector('.empty-list').textContent='Belum ada kontak yang diblokir.';return}
 const people=await sb.from('profiles').select('id,display_name,avatar_url').in('id',ids);
 if(people.error){panel.querySelector('.empty-list').textContent='Profil kontak gagal dimuat: '+people.error.message;return}
 const map=new Map((people.data||[]).map(person=>[person.id,person]));
 const rows=await Promise.all(ids.map(async id=>{const person=map.get(id)||{};const signed=person.avatar_url?await sb.storage.from('profile-avatars').createSignedUrl(person.avatar_url,1800):{data:null};return '<div class="blocked-contact-row"><div class="avatar small">'+avatar(person.display_name||'BBMate user',signed.data?.signedUrl||'')+'</div><strong>'+esc(person.display_name||'BBMate user')+'</strong><button type="button" data-unblock="'+esc(id)+'">Buka blokir</button></div>'}));
 panel.querySelector('.empty-list').outerHTML='<div class="blocked-contact-list">'+rows.join('')+'</div>';
 panel.querySelectorAll('[data-unblock]').forEach(button=>button.onclick=async()=>{button.disabled=true;const id=button.dataset.unblock;const removed=await sb.from('blocks').delete().eq('blocker_id',me.id).eq('blocked_id',id);if(removed.error){button.disabled=false;toast('Gagal membuka blokir: '+removed.error.message);return}button.closest('.blocked-contact-row')?.remove();toast('Blokir dibuka.');await loadFriends();if(!panel.querySelector('.blocked-contact-row'))panel.querySelector('.blocked-contact-list').innerHTML='<div class="empty-list">Belum ada kontak yang diblokir.</div>'});
}
async function lookupFriendIdentifier(identifier){
 if(identifier.includes('@'))return sb.rpc('find_profile_by_email',{p_email:identifier});
 return sb.rpc('find_profile_by_pin',{p_pin:identifier.toUpperCase().replace(/\s/g,'')});
}
function addFriendDialog(){
 document.body.insertAdjacentHTML('beforeend','<div class="modal-back" id="addModal"><div class="modal"><h3>Tambah kontak</h3><input id="friendIdentifier" type="text" autocomplete="off" placeholder="Email atau PIN BBMate"><button type="button" class="secondary-action" id="scanPinQr">▦ Scan QR PIN</button><small style="display:block;margin:6px 0 12px;color:#71827a">Masukkan email terdaftar atau PIN BBMate teman.</small><button class="primary" id="addSubmit">Kirim permintaan</button><button class="primary" id="cancelAdd" style="background:#71827a">Batal</button></div></div>');
 $('cancelAdd').onclick=()=>{$('addModal').remove();stopPinQrScan()};$('scanPinQr').onclick=scanPinQr;
 $('addSubmit').onclick=async()=>{
  const identifier=$('friendIdentifier').value.trim();
  if(!identifier){toast('Masukkan email atau PIN BBMate.');return}
  const {data,error}=await lookupFriendIdentifier(identifier);
  const target=Array.isArray(data)?data[0]:data;
  if(error){toast('Pencarian gagal: '+error.message);return}
  if(!target){toast('Akun tidak ditemukan. Periksa email atau PIN.');return}
  if(target.id===me.id){toast('Tidak bisa menambahkan diri sendiri.');return}
  const outgoing=await sb.from('friendships').select('id,status').eq('user_id',me.id).eq('friend_id',target.id).maybeSingle();
  if(outgoing.error){toast(outgoing.error.message);return}
  if(outgoing.data){toast(outgoing.data.status==='accepted'?'Kalian sudah berteman.':'Permintaan kontak sudah pernah dikirim.');return}
  const incoming=await sb.from('friendships').select('id,status').eq('user_id',target.id).eq('friend_id',me.id).maybeSingle();
  if(incoming.error){toast(incoming.error.message);return}
  if(incoming.data){
   if(incoming.data.status==='accepted'){toast('Kalian sudah berteman.');return}
   const accepted=await sb.from('friendships').update({status:'accepted'}).eq('id',incoming.data.id);
   if(accepted.error){toast(accepted.error.message);return}
   toast('Permintaan teman yang masuk diterima!');$('addModal').remove();stopPinQrScan();loadFriends();return;
  }
  const r=await sb.from('friendships').insert({user_id:me.id,friend_id:target.id,status:'pending'});
  if(r.error)toast(r.error.message);else{toast('Permintaan kontak dikirim');$('addModal').remove();stopPinQrScan();loadFriends()}
 };
}

function broadcastDialog(){
 const contacts=friends.filter(friend=>friend.status==='accepted');if(!contacts.length){toast('Belum ada kontak yang bisa menerima siaran.');return}
 const rows=contacts.map(friend=>'<label class="broadcast-contact"><input type="checkbox" data-broadcast-id="'+esc(friend.id)+'" checked><span>'+avatar(friend.display_name||'BBMate user',friend.avatar_signed_url)+'</span><strong>'+esc(friend.display_name||'BBMate user')+'</strong></label>').join('');
 document.body.insertAdjacentHTML('beforeend','<div class="modal-back" id="broadcastModal"><div class="modal broadcast-modal"><h3>Siarkan pesan</h3><p>Pesan akan dikirim sebagai chat pribadi terpisah kepada setiap kontak yang dipilih.</p><textarea id="broadcastText" maxlength="4000" placeholder="Tulis pesan siaran…"></textarea><div class="broadcast-list">'+rows+'</div><button class="primary" id="sendBroadcast">Kirim ke kontak terpilih</button><button class="primary" id="cancelBroadcast" style="background:#71827a">Batal</button></div></div>');
 $('cancelBroadcast').onclick=()=>$('broadcastModal').remove();$('sendBroadcast').onclick=async()=>{const body=normalizeBBMEmoticons($('broadcastText').value.trim());const ids=[...document.querySelectorAll('[data-broadcast-id]:checked')].map(input=>input.dataset.broadcastId);if(!body){toast('Tulis pesan siaran dulu.');return}if(!ids.length){toast('Pilih minimal satu kontak.');return}const button=$('sendBroadcast');button.disabled=true;button.textContent='Mengirim…';const rows=ids.map(recipient_id=>({sender_id:me.id,recipient_id,body}));const result=await sb.from('messages').insert(rows).select();if(result.error){button.disabled=false;button.textContent='Kirim ke kontak terpilih';toast('Siaran gagal dikirim: '+result.error.message);return}$('broadcastModal').remove();await refreshChatList();toast('Pesan siaran terkirim ke '+result.data.length+' kontak.')};
}


let pinQrStream=null,pinQrFrame=0;
function stopPinQrScan(){if(pinQrFrame)cancelAnimationFrame(pinQrFrame);pinQrFrame=0;if(pinQrStream){pinQrStream.getTracks().forEach(track=>track.stop());pinQrStream=null}const video=$('pinQrVideo');if(video)video.remove()}
function showMyPinQr(pin){if(!pin){toast('PIN belum tersedia.');return}document.body.insertAdjacentHTML('beforeend','<div class="modal-back" id="myPinQrModal"><div class="modal pin-qr-modal"><h3>PIN BBMate kamu</h3><div class="pin-qr-code" id="myPinQrCode"></div><strong class="pin-qr-number">'+esc(pin)+'</strong><p>Teman bisa memindai QR ini atau memasukkan PIN kamu untuk menambahkan kontak.</p><button class="primary" id="copyMyPin">Salin PIN</button><button class="primary" id="shareMyPin">Bagikan PIN</button><button class="primary" id="closeMyPinQr" style="background:#71827a">Tutup</button></div></div>');const modal=$('myPinQrModal');if(window.QRCode)new QRCode($('myPinQrCode'),{text:'BBMATE-PIN:'+pin,width:220,height:220,colorDark:'#111111',colorLight:'#ffffff',correctLevel:QRCode.CorrectLevel.M});else $('myPinQrCode').textContent='QR tidak tersedia; gunakan PIN di bawah.';$('copyMyPin').onclick=async()=>{try{await navigator.clipboard.writeText(pin);toast('PIN disalin')}catch(error){toast('Salin PIN manual: '+pin)}};$('shareMyPin').onclick=async()=>{if(navigator.share){try{await navigator.share({title:'PIN BBMate',text:'Tambahkan aku di BBMate. PIN: '+pin})}catch(error){if(error.name!=='AbortError')toast('PIN kamu: '+pin)}}else{try{await navigator.clipboard.writeText('Tambahkan aku di BBMate. PIN: '+pin);toast('Teks undangan disalin')}catch(error){toast('PIN kamu: '+pin)}}};$('closeMyPinQr').onclick=()=>modal.remove();modal.onclick=e=>{if(e.target===modal)modal.remove()}}
async function scanPinQr(){
 const hasNative='BarcodeDetector'in window,hasFallback=typeof window.jsQR==='function';
 if(!hasNative&&!hasFallback){toast('Scanner QR tidak tersedia. Masukkan PIN manual.');return}
 if(!navigator.mediaDevices?.getUserMedia){toast('Kamera tidak tersedia. Masukkan PIN manual.');return}
 try{
  const modal=$('addModal')?.querySelector('.modal');if(!modal)return;
  let video=$('pinQrVideo');
  if(!video){video=document.createElement('video');video.id='pinQrVideo';video.autoplay=true;video.playsInline=true;video.muted=true;video.className='pin-qr-video';modal.insertBefore(video,modal.querySelector('#addSubmit'))}
  pinQrStream=await navigator.mediaDevices.getUserMedia({video:{facingMode:{ideal:'environment'}}});
  video.srcObject=pinQrStream;await video.play();
  const detector=hasNative?new BarcodeDetector({formats:['qr_code']}):null;
  const canvas=document.createElement('canvas'),context=canvas.getContext('2d',{willReadFrequently:true});
  const scan=async()=>{
   if(!video.isConnected)return;
   try{
    let values=[];
    if(detector){const codes=await detector.detect(video);values=codes.map(code=>code.rawValue)}
    else if(video.readyState>=2&&video.videoWidth&&video.videoHeight){
     canvas.width=video.videoWidth;canvas.height=video.videoHeight;
     context.drawImage(video,0,0,canvas.width,canvas.height);
     const frame=context.getImageData(0,0,canvas.width,canvas.height);
     const decoded=window.jsQR(frame.data,frame.width,frame.height,{inversionAttempts:'attemptBoth'});
     if(decoded?.data)values.push(decoded.data);
    }
    for(const rawValue of values){
     const match=String(rawValue||'').match(/(?:BBMATE-PIN:)?([A-Z0-9]{8})/i);
     if(match){$('friendIdentifier').value=match[1].toUpperCase();stopPinQrScan();toast('PIN terbaca. Mengirim permintaan…');$('addSubmit').click();return}
    }
   }catch(error){}
   pinQrFrame=requestAnimationFrame(scan);
  };
  scan();
 }catch(error){stopPinQrScan();toast('Kamera tidak bisa dibuka: '+(error?.message||'izin kamera ditolak'))}
}

function editProfile(){
 const old=profile.avatar_url||'';
 const preview=profile.avatar_signed_url||'';
 const html='<div class="modal-back" id="profileModal"><div class="modal profile-modal"><h3>Profil BBMate</h3><div class="profile-avatar-editor"><div class="avatar profile-avatar-preview" id="avatarPreview">'+avatar(profile.display_name||me.email,preview)+'</div><div><label class="primary avatar-pick" for="avatarFile">Ganti foto profil</label><input id="avatarFile" type="file" accept="image/jpeg,image/png,image/webp,image/gif" hidden><small>JPG, PNG, WebP atau GIF · maks. 3 MB</small></div></div><label class="profile-label" for="displayName">Nama tampilan</label><input id="displayName" maxlength="40" placeholder="Nama tampilan" value="'+esc(profile.display_name||'')+'"><label class="profile-label" for="profilePresence">Ketersediaan</label><select id="profilePresence"><option value="Available" '+((profile.status||'Available')==='Available'?'selected':'')+'>● Tersedia</option><option value="Busy" '+(profile.status==='Busy'?'selected':'')+'>● Sibuk</option></select><label class="profile-label" for="profileStatusText">Pesan pribadi</label><textarea id="profileStatusText" maxlength="80" rows="2" placeholder="Apa yang sedang kamu pikirkan?">'+esc(profile.status_text||'')+'</textarea><small class="profile-hint">Pesan ini akan terlihat oleh kontak BBMate kamu.</small><button class="primary" id="saveProfile">Simpan perubahan</button><button class="primary" id="cancelProfile" style="background:#71827a">Batal</button></div></div>';
 document.body.insertAdjacentHTML('beforeend',html);
 let selectedAvatar=null;
 $('cancelProfile').onclick=()=>$('profileModal').remove();
 $('avatarFile').onchange=()=>{const file=$('avatarFile').files?.[0];if(!file)return;if(!/^image\/(jpeg|png|webp|gif)$/.test(file.type)){toast('Format foto harus JPG, PNG, WebP, atau GIF.');$('avatarFile').value='';return}if(file.size>3*1024*1024){toast('Ukuran foto maksimal 3 MB.');$('avatarFile').value='';return}selectedAvatar=file;const reader=new FileReader();reader.onload=()=>{$('avatarPreview').innerHTML='<img src="'+reader.result+'" alt="Pratinjau foto profil">'};reader.readAsDataURL(file)};
 $('saveProfile').onclick=async()=>{
  const button=$('saveProfile'),display_name=$('displayName').value.trim(),status=$('profilePresence').value,status_text=$('profileStatusText').value.trim();
  if(!display_name){toast('Nama tampilan tidak boleh kosong.');return}
  button.disabled=true;button.textContent='Menyimpan…';
  try{
   let avatar_url=old;
   if(selectedAvatar){
    const ext=({'image/jpeg':'jpg','image/png':'png','image/webp':'webp','image/gif':'gif'})[selectedAvatar.type]||'jpg';
    const path=me.id+'/'+Date.now()+'.'+ext;
    const uploaded=await sb.storage.from('profile-avatars').upload(path,selectedAvatar,{upsert:true,contentType:selectedAvatar.type,cacheControl:'3600'});
    if(uploaded.error)throw uploaded.error;
    avatar_url=path;
   }
   const {error}=await sb.from('profiles').update({display_name,status,status_text,avatar_url}).eq('id',me.id);
   if(error){if(selectedAvatar&&avatar_url!==old)await sb.storage.from('profile-avatars').remove([avatar_url]);throw error}
   profile={...profile,display_name,status,status_text,avatar_url};
   if(selectedAvatar&&old&&old!==avatar_url)await sb.storage.from('profile-avatars').remove([old]);
   $('profileModal').remove();toast('Profil berhasil diperbarui.');await renderHome();
  }catch(error){toast('Gagal menyimpan profil: '+(error?.message||'coba lagi'));button.disabled=false;button.textContent='Simpan perubahan'}
 };
}
sb.auth.onAuthStateChange((event,session)=>{if(event==='SIGNED_OUT'){passwordRecoveryMode=false;me=null;renderAuth()}else if(event==='PASSWORD_RECOVERY'){passwordRecoveryMode=true;me=session?.user||null;renderPasswordReset()}});start();if('serviceWorker'in navigator)navigator.serviceWorker.register('sw.js').catch(()=>{});

// ===== BBM Android 1.0.0.72 visual port: group lobby and group sub-screens =====
// These screens reproduce the native screen hierarchy first. Data mutations and
// server-backed actions are intentionally wired in the final functionality pass.
function showBBM2013GroupHub(groupId,initial='lobby'){
 const groupName=groupNames[groupId]||'BBM Group';
 const back=document.createElement('div');back.className='bbm13-group-hub-back';
 const icon=(name)=>'./assets/bbm/android2013/res/drawable-mdpi-v4/'+name+'.png';
 const tiles=[
  ['chat','Chats','grouplobby_chat_tile_defaultpic.png'],
  ['pictures','Pictures','grouplobby_pictures_tile_background.png'],
  ['updates','Updates','no_updates_image.png'],
  ['events','Events','grouplobby_events_tile_bkgd.png'],
  ['lists','Lists','grouplobby_list_tile_bkgd.png'],
  ['members','Members','ic_groups_invite_to_group_big.png']
 ];
 const nav=(section)=>{back.dataset.section=section;render(section)};
 const header=(title,sub='')=>'<header class="bbm13-hub-header"><button type="button" data-hub-back aria-label="Kembali">‹</button><div><strong>'+esc(title)+'</strong>'+(sub?'<small>'+esc(sub)+'</small>':'')+'</div><button type="button" data-hub-more aria-label="Menu">⋮</button></header>';
 function render(section){
  const title=({lobby:groupName,pictures:'Group Pictures',updates:'Group Updates',events:'Group Events',lists:'Group Lists',members:'Group Members',profile:'Group Profile',settings:'Group Settings'})[section]||groupName;
  let body='';
  if(section==='lobby'){
   body='<div class="bbm13-group-lobby-grid">'+tiles.map(([key,label,file])=>'<button type="button" class="bbm13-lobby-tile" data-hub-route="'+key+'"><span class="bbm13-lobby-art" style="background-image:url(\''+icon(file.replace('.png',''))+'\')"></span><strong>'+label+'</strong></button>').join('')+'</div><div class="bbm13-group-shortcuts"><button data-hub-route="profile">Group profile</button><button data-hub-route="settings">Group settings</button></div>';
  }else if(section==='pictures'){
   body='<section class="bbm13-hub-section"><h4>RECENT PICTURES</h4><div class="bbm13-empty-picture"><img src="'+icon('ic_nopic')+'" alt=""><strong>No pictures yet</strong><span>Share a picture with your group.</span><button type="button" data-hub-add-picture>Add picture</button></div><h4>ALL PICTURES</h4><div class="bbm13-picture-grid"></div></section>';
  }else if(section==='updates'){
   body='<div class="bbm13-hub-empty"><img src="'+icon('no_updates_image')+'" alt=""><strong>No updates</strong><span>Group updates will appear here.</span></div>';
  }else if(section==='events'){
   body='<div class="bbm13-hub-empty"><img src="'+icon('no_events')+'" alt=""><strong>No events</strong><span>Plan an event with your group.</span><button type="button" data-hub-create-event>Create event</button></div>';
  }else if(section==='lists'){
   body='<div class="bbm13-hub-empty"><img src="'+icon('no_lists')+'" alt=""><strong>No lists</strong><span>Make a shared list for this group.</span><button type="button" data-hub-create-list>Create list</button></div>';
  }else if(section==='members'){
   body='<div class="bbm13-hub-empty"><img src="'+icon('ic_groups_invite_to_group_big')+'" alt=""><strong>Group members</strong><span>Member list and roles.</span><button type="button" data-hub-members>View members</button></div>';
  }else if(section==='profile'){
   body='<div class="bbm13-hub-segments"><button class="active" data-hub-route="profile">Details</button><button data-hub-route="updates">Updates</button><button data-hub-route="members">Members</button></div><div class="bbm13-profile-card"><div class="bbm13-group-avatar">♧</div><h2>'+esc(groupName)+'</h2><p>Group profile</p><button type="button" data-hub-route="pictures">View group pictures</button></div>';
  }else if(section==='settings'){
   body='<div class="bbm13-settings-list"><div class="bbm13-settings-row"><span><strong>Allow members to invite</strong><small>Let group members invite other people.</small></span><input type="checkbox" checked disabled></div><button type="button" data-hub-admins>Administrators <span>›</span></button><button type="button" data-hub-password>Admin password <span>›</span></button><button type="button" data-hub-members>Manage members <span>›</span></button></div>';
  }
  back.innerHTML=header(title,section==='lobby'?'BBM Group':'')+'<main class="bbm13-hub-content">'+body+'</main>';
  if(section==='events'||section==='lists'||section==='updates'||section==='members'||section==='profile'||section==='pictures'){
   const content=back.querySelector('.bbm13-hub-content');
   const loader=document.createElement('div');loader.className='bbm13-hub-loading';loader.textContent='Memuat aktivitas grup…';content.append(loader);
   (async()=>{
    try{
     const result=await sb.from('group_messages').select('id,body,sender_id,created_at').eq('group_id',groupId).order('created_at',{ascending:false}).limit(100);
     if(!back.isConnected||back.dataset.section!==section)return;
     loader.remove();
     if(result.error)throw result.error;
     const messages=(result.data||[]).slice().reverse();
     const senderIds=[...new Set(messages.map(message=>message.sender_id).filter(Boolean))];
     const unknownSenders=senderIds.filter(id=>!groupNames[id]&&id!==me.id);
     if(unknownSenders.length){const people=await sb.from('profiles').select('id,display_name').in('id',unknownSenders);(people.data||[]).forEach(person=>groupNames[person.id]=person.display_name||'Member')}
     if(section==='pictures'){
      const content=back.querySelector('.bbm13-hub-content'),grid=content.querySelector('.bbm13-picture-grid');
      const pictureMessages=messages.filter(message=>String(message.body||'').startsWith('BBMATE_PICTURE::'));
      const pictures=pictureMessages.map(message=>({message,data:parseGroupPayload(message.body,'BBMATE_PICTURE::')})).filter(item=>item.data?.path);
      const commentMap=new Map();
      messages.filter(message=>String(message.body||'').startsWith('BBMATE_PICTURE_COMMENT::')).forEach(message=>{
       const data=parseGroupPayload(message.body,'BBMATE_PICTURE_COMMENT::');if(!data?.pictureId||!data.text)return;
       const list=commentMap.get(data.pictureId)||[];list.push({message,data});commentMap.set(data.pictureId,list);
      });
      const resolved=await Promise.all(pictures.map(async item=>{
       const signed=await sb.storage.from('chat-attachments').createSignedUrl(item.data.path,3600);
       return {...item,url:signed.data?.signedUrl||null,error:signed.error||null};
      }));
      if(!back.isConnected||back.dataset.section!==section)return;
      const empty=content.querySelector('.bbm13-empty-picture');
      if(resolved.length){
       empty?.remove();
       resolved.forEach(item=>{
        const card=document.createElement('article');card.className='bbm13-group-picture-card';
        if(item.url){const open=document.createElement('button');open.type='button';open.className='bbm13-picture-open';open.setAttribute('aria-label','View '+(item.data.name||'group picture'));const image=document.createElement('img');image.src=item.url;image.alt=item.data.name||'Group picture';image.loading='lazy';open.append(image);open.onclick=()=>{const viewer=document.createElement('div');viewer.className='bbm13-picture-viewer';viewer.innerHTML='<button type="button" aria-label="Close" class="bbm13-picture-viewer-close">×</button><img alt=""><div class="bbm13-picture-viewer-caption"></div>';viewer.querySelector('img').src=item.url;viewer.querySelector('img').alt=item.data.name||'Group picture';viewer.querySelector('.bbm13-picture-viewer-caption').textContent=(item.data.name||'Group picture')+' · '+new Date(item.data.createdAt||item.message.created_at).toLocaleString('id-ID');viewer.querySelector('button').onclick=()=>viewer.remove();viewer.onclick=event=>{if(event.target===viewer)viewer.remove()};back.append(viewer)};card.append(open)}
        else{const unavailable=document.createElement('div');unavailable.className='bbm13-picture-unavailable';unavailable.textContent='Picture unavailable';card.append(unavailable)}
        const caption=document.createElement('small');caption.textContent=(item.data.name||'Group picture')+' · '+new Date(item.data.createdAt||item.message.created_at).toLocaleDateString('id-ID');card.append(caption);
        const comments=document.createElement('div');comments.className='bbm13-picture-comments';
        (commentMap.get(item.data.id)||[]).forEach(({message,data})=>{const line=document.createElement('p');line.textContent=(groupNames[message.sender_id]||(message.sender_id===me.id?'You':'Member'))+': '+data.text;comments.append(line)});
        const composer=document.createElement('div');composer.className='bbm13-picture-comment-compose';const field=document.createElement('input');field.type='text';field.maxLength=240;field.placeholder='Write a comment…';const send=document.createElement('button');send.type='button';send.textContent='Post';send.onclick=async()=>{const textValue=field.value.trim();if(!textValue)return;send.disabled=true;const data={id:bbmFeatureId(),pictureId:item.data.id,text:textValue,createdBy:me.id,createdAt:new Date().toISOString()};const saved=await sb.from('group_messages').insert({group_id:groupId,sender_id:me.id,body:groupFeatureBody('PICTURE_COMMENT',data)});if(saved.error){send.disabled=false;toast('Comment gagal dikirim: '+saved.error.message);return}nav('pictures')};field.addEventListener('keydown',event=>{if(event.key==='Enter'){event.preventDefault();send.click()}});composer.append(field,send);comments.append(composer);card.append(comments);grid.append(card);
       });
      }else if(empty){empty.querySelector('strong').textContent='No pictures yet';empty.querySelector('span').textContent='Share a picture with your group.'}
      return;
     }
     if(section==='profile'){
      const content=back.querySelector('.bbm13-hub-content');content.querySelector('.bbm13-hub-loading')?.remove();
      const groupResult=await sb.from('chat_groups').select('id,name,owner_id').eq('id',groupId).maybeSingle();
      const membersResult=await sb.from('group_members').select('user_id,role').eq('group_id',groupId);
      if(!back.isConnected||back.dataset.section!==section)return;
      if(groupResult.error)throw groupResult.error;if(membersResult.error)throw membersResult.error;
      const ownerId=groupResult.data?.owner_id,ownerResult=ownerId?await sb.from('profiles').select('display_name,avatar_url').eq('id',ownerId).maybeSingle():{data:null};
      if(!back.isConnected||back.dataset.section!==section)return;
      if(ownerResult.error)throw ownerResult.error;
      const owner=ownerResult.data||{},card=content.querySelector('.bbm13-profile-card');
      if(card){
       const meta=document.createElement('div');meta.className='bbm13-profile-live-meta';
       const ownerLine=document.createElement('div');ownerLine.textContent='Owner · '+(owner.display_name||'Group owner');
       const memberLine=document.createElement('div');memberLine.textContent='Members · '+(membersResult.data||[]).length;
       meta.append(ownerLine,memberLine);card.append(meta);
      }
      return;
     }
     if(section==='members'){
      const content=back.querySelector('.bbm13-hub-content'),loader=content.querySelector('.bbm13-hub-loading');
      const membersResult=await sb.from('group_members').select('user_id,role').eq('group_id',groupId);
      if(!back.isConnected||back.dataset.section!==section)return;
      if(membersResult.error)throw membersResult.error;
      const ids=[...new Set((membersResult.data||[]).map(member=>member.user_id).filter(Boolean))];
      const people=ids.length?await sb.from('profiles').select('id,display_name,avatar_url').in('id',ids):{data:[]};
      if(!back.isConnected||back.dataset.section!==section)return;
      if(people.error)throw people.error;
      const byId={};(people.data||[]).forEach(person=>byId[person.id]=person);
      loader?.remove();content.querySelector('.bbm13-hub-empty')?.remove();
      const heading=document.createElement('h4');heading.textContent='GROUP MEMBERS · '+ids.length;content.append(heading);
      const memberRows=await Promise.all((membersResult.data||[]).map(async member=>{
       const person=byId[member.user_id]||{},name=member.user_id===me.id?'You':person.display_name||'BBMate member';
       const row=document.createElement('div');row.className='bbm13-hub-member-row';
       const image=person.avatar_url?await sb.storage.from('profile-avatars').createSignedUrl(person.avatar_url,1800):{data:null};
       const photo=document.createElement('div');photo.className='bbm13-hub-member-avatar';photo.innerHTML=avatar(name,image.data?.signedUrl||'');
       const copy=document.createElement('div');copy.className='bbm13-hub-member-copy';const title=document.createElement('strong');title.textContent=name;const role=document.createElement('small');role.textContent=member.role==='owner'?'Owner':member.role==='admin'?'Administrator':'Member';copy.append(title,role);row.append(photo,copy);return row;
      }));
      if(!back.isConnected||back.dataset.section!==section)return;
      content.append(...memberRows);
      if(!ids.length){const empty=document.createElement('div');empty.className='bbm13-hub-loading';empty.textContent='No members found.';content.append(empty)}
      return;
     }
     if(section==='events'||section==='lists'){
      const prefix=section==='events'?'BBMATE_EVENT::':'BBMATE_LIST::';
      const patchPrefix='BBMATE_LIST_PATCH::';
      const entries=new Map(),responses=new Map();
      for(const message of messages){
       if(typeof message.body!=='string')continue;
       if(section==='events'&&message.body.startsWith(prefix)){
        const data=parseGroupPayload(message.body,prefix);if(data?.id)entries.set(data.id,{...data,_messageId:message.id});
       }else if(section==='lists'&&message.body.startsWith(prefix)){
        const data=parseGroupPayload(message.body,prefix);if(data?.id)entries.set(data.id,{...data,_messageId:message.id});
       }else if(section==='lists'&&message.body.startsWith(patchPrefix)){
        const patchData=parseGroupPayload(message.body,patchPrefix),current=patchData?.id?entries.get(patchData.id):null;
        if(current&&Number.isInteger(patchData.index)&&current.items?.[patchData.index])current.items[patchData.index]={...current.items[patchData.index],done:!!patchData.done};
       }else if(section==='events'&&message.body.startsWith('BBMATE_RSVP::')){
        const response=parseGroupPayload(message.body,'BBMATE_RSVP::');
        if(response?.eventId&&response.userId){const list=responses.get(response.eventId)||new Map();list.set(response.userId,response);responses.set(response.eventId,list)}
       }
      }
      const values=[...entries.values()].reverse();
      if(values.length){content.querySelector('.bbm13-hub-empty')?.remove();const heading=document.createElement('h4');heading.textContent=section==='events'?'UPCOMING AND PAST EVENTS':'SHARED LISTS';content.append(heading);const target=section==='lists'?document.createElement('div'):content;if(section==='lists'){target.className='bbm13-group-list-grid';content.append(target)}values.forEach(item=>{const card=section==='events'?renderGroupEvent(item):renderGroupList(item);if(section==='events'){const list=card.querySelector('.event-rsvp-list'),attendees=[...(responses.get(item.id)?.values()||[])];attendees.forEach(response=>list.append(renderGroupRsvp(response)));const summary=card.querySelector('.event-rsvp-summary');if(summary)summary.textContent=attendees.length?attendees.length+' anggota sudah merespons':'Belum ada respons kehadiran'}target.append(card)})}
      else{const empty=document.createElement('div');empty.className='bbm13-hub-loading';empty.textContent=section==='events'?'Belum ada acara yang dibagikan di chat grup.':'Belum ada daftar yang dibagikan di chat grup.';content.append(empty)}
     }else{
      const activity=messages.filter(message=>String(message.body||'').trim()&&!String(message.body).startsWith('BBMATE_LIST_PATCH::')&&!String(message.body).startsWith('BBMATE_PICTURE_COMMENT::'));
      if(activity.length){content.querySelector('.bbm13-hub-empty')?.remove();const heading=document.createElement('h4');heading.textContent='RECENT GROUP ACTIVITY';content.append(heading);activity.slice(-20).reverse().forEach(message=>{const row=document.createElement('div');row.className='bbm13-hub-activity-row';const body=String(message.body||'');row.textContent=(groupNames[message.sender_id]|| (message.sender_id===me.id?'You':'Member'))+' · '+(body.startsWith('BBMATE_EVENT::')?'Shared an event':body.startsWith('BBMATE_LIST::')?'Shared a list':body.startsWith('BBMATE_RSVP::')?'Responded to an event':body.startsWith('BBMATE_PICTURE::')?'Shared a picture':body.startsWith('BBMATE_PICTURE_COMMENT::')?'Commented on a picture':body.slice(0,110));content.append(row)})}
      else{const empty=document.createElement('div');empty.className='bbm13-hub-loading';empty.textContent='Belum ada aktivitas grup.';content.append(empty)}
     }
    }catch(error){if(loader.isConnected)loader.textContent='Aktivitas belum dapat dimuat: '+(error.message||'Unknown error')}
   })();
  }
  back.querySelector('[data-hub-back]').onclick=()=>{if(section==='lobby')back.remove();else nav('lobby')};
  back.querySelector('[data-hub-more]').onclick=()=>nav('settings');
  back.querySelectorAll('[data-hub-route]').forEach(b=>b.onclick=()=>{const route=b.dataset.hubRoute;if(route==='chat'){back.remove();openGroup(groupId)}else nav(route)});
  const members=back.querySelector('[data-hub-members]');if(members)members.onclick=()=>{back.remove();showGroupMembers(groupId)};
  const event=back.querySelector('[data-hub-create-event]');if(event)event.onclick=()=>{back.remove();createGroupEventDialog(groupId)};
  const list=back.querySelector('[data-hub-create-list]');if(list)list.onclick=()=>{back.remove();createGroupListDialog(groupId)};
  const picture=back.querySelector('[data-hub-add-picture]');if(picture)picture.onclick=()=>{
   const panel=document.createElement('section');panel.className='bbm13-hub-subpage';
   panel.innerHTML='<header><button type="button" data-close>‹</button><strong>Add picture</strong></header><main><div class="bbm13-subpage-art">▧</div><h3>Share a picture</h3><p>Select a picture to share with this group.</p><button type="button" data-select>Choose picture</button><button type="button" data-upload disabled>Share with group</button><input type="file" accept="image/*" hidden></main>';
   let previewUrl=null,selectedFile=null;
   const picker=panel.querySelector('input'),select=panel.querySelector('[data-select]'),upload=panel.querySelector('[data-upload]');
   const closePicture=()=>{if(previewUrl)URL.revokeObjectURL(previewUrl);panel.remove()};
   panel.querySelector('[data-close]').onclick=closePicture;
   select.onclick=()=>picker.click();
   picker.onchange=()=>{
    const file=picker.files?.[0];if(!file)return;
    if(!['image/jpeg','image/png','image/webp','image/gif'].includes(file.type)){toast('Gunakan gambar JPG, PNG, WebP, atau GIF.');picker.value='';return}
    if(file.size>10*1024*1024){toast('Ukuran gambar maksimal 10 MB.');picker.value='';return}
    if(previewUrl)URL.revokeObjectURL(previewUrl);selectedFile=file;previewUrl=URL.createObjectURL(file);
    const art=panel.querySelector('.bbm13-subpage-art');art.replaceChildren();const image=document.createElement('img');image.src=previewUrl;image.alt='Picture preview';art.append(image);
    panel.querySelector('h3').textContent=file.name;panel.querySelector('p').textContent=(file.size/1024/1024).toFixed(2)+' MB · siap dibagikan';
    select.textContent='Choose another picture';upload.disabled=false;
   };
   upload.onclick=async()=>{
    if(!selectedFile)return;
    upload.disabled=true;upload.textContent='Uploading…';
    const file=selectedFile,safe=file.name.replace(/[^a-zA-Z0-9._-]/g,'_').slice(-90)||'picture.jpg';
    const path=me.id+'/groups/'+groupId+'/'+Date.now()+'-'+safe;
    try{
     const uploaded=await sb.storage.from('chat-attachments').upload(path,file,{upsert:false,contentType:file.type||'image/jpeg'});
     if(uploaded.error)throw uploaded.error;
     const data={id:bbmFeatureId(),path,name:file.name,type:file.type||'image/jpeg',size:file.size,createdBy:me.id,createdAt:new Date().toISOString()};
     const saved=await sb.from('group_messages').insert({group_id:groupId,sender_id:me.id,body:groupFeatureBody('PICTURE',data)}).select().single();
     if(saved.error){await sb.storage.from('chat-attachments').remove([path]);throw saved.error}
     if(back.isConnected&&back.dataset.section==='pictures')nav('pictures');
     toast('Picture shared with the group.');closePicture();
    }catch(error){upload.disabled=false;upload.textContent='Try again';toast('Gagal membagikan gambar: '+(error.message||'Unknown error'))}
   };
   back.append(panel)
  };
  const admins=back.querySelector('[data-hub-admins]');if(admins)admins.onclick=async()=>{const panel=document.createElement('section');panel.className='bbm13-hub-subpage';panel.innerHTML='<header><button type="button" data-close>‹</button><strong>Administrators</strong></header><main><div class="bbm13-subpage-art">♙</div><h3>Group administrators</h3><p>Administrators can manage group settings, members and content.</p><div class="bbm13-admin-list">Loading administrators…</div><button type="button" data-manage>View all members</button></main>';panel.querySelector('[data-close]').onclick=()=>panel.remove();panel.querySelector('[data-manage]').onclick=()=>{panel.remove();showGroupMembers(groupId)};back.append(panel);try{const result=await sb.from('group_members').select('user_id,role').eq('group_id',groupId).in('role',['owner','admin']);const list=panel.querySelector('.bbm13-admin-list');if(!panel.isConnected)return;if(result.error)throw result.error;const ids=[...new Set((result.data||[]).map(row=>row.user_id).filter(Boolean))];const people=ids.length?await sb.from('profiles').select('id,display_name,avatar_url').in('id',ids):{data:[]};if(!panel.isConnected)return;const names={};(people.data||[]).forEach(person=>names[person.id]=person.display_name||'BBMate member');list.innerHTML='';(result.data||[]).forEach(row=>{const line=document.createElement('div');line.className='bbm13-subpage-row';const name=document.createElement('strong');name.textContent=names[row.user_id]||(row.user_id===me.id?'You':'Member');const role=document.createElement('span');role.textContent=row.role==='owner'?'Owner':'Admin';line.append(name,role);list.append(line)});if(!result.data?.length)list.textContent='No administrators found.'}catch(error){const list=panel.querySelector('.bbm13-admin-list');if(list)list.textContent='Could not load administrators: '+(error.message||'Unknown error')}};
  const password=back.querySelector('[data-hub-password]');if(password)password.onclick=()=>{const panel=document.createElement('section');panel.className='bbm13-hub-subpage';panel.innerHTML='<header><button type="button" data-close>‹</button><strong>Admin password</strong></header><main><div class="bbm13-subpage-art">▣</div><h3>Group admin password</h3><p>Protect administrative actions with a group password.</p><label>Current password<input type="password" placeholder="Enter current password"></label><label>New password<input type="password" placeholder="Create password"></label><label>Confirm password<input type="password" placeholder="Confirm password"></label><button type="button" data-save>Save password</button></main>';panel.querySelector('[data-close]').onclick=()=>panel.remove();panel.querySelector('[data-save]').onclick=()=>toast('Penyimpanan password masuk tahap fungsi.');back.append(panel)};
 }
 back.addEventListener('click',e=>{if(e.target===back)back.remove()});
 document.body.append(back);nav(initial);
}

const BBM2013_MENU_CATALOG=["activity_conversation","blocked_invites_menu","chat_menu_conference","chats_menu","contacts_menu","contacts_select_more","encode","history"];
const BBM2013_LAYOUT_CATALOG=["activity_admin_add","activity_admin_edit","activity_admin_password","activity_attach","activity_audio_player","activity_avatar_viewer","activity_blocked_contacts","activity_change_status","activity_conversation","activity_edit_list_item","activity_first_launch_overlay","activity_group_chat_history_setting","activity_group_chats","activity_group_conversation","activity_group_events","activity_group_events_add","activity_group_invite","activity_group_list_items","activity_group_lists","activity_group_lists_comment","activity_group_lobby","activity_group_picture","activity_group_picture_comments","activity_group_picture_share","activity_group_picture_upload","activity_group_profile","activity_group_select_new_admin","activity_group_settings","activity_groups_icon","activity_image_viewer","activity_invite","activity_legal","activity_main","activity_new_group","activity_new_list","activity_own_profile","activity_profile","activity_profile_icon","activity_profile_icon_source","activity_received_pending_invite","activity_report_problem","activity_select_contact","activity_send_broadcast","activity_sent_pending_invite","activity_set_as","activity_settings","activity_setup","activity_setup_complete","activity_setup_error","activity_setup_for_all","activity_setup_in_progress","activity_setup_invite","activity_setup_loading","activity_setup_switch_devices","activity_setup_upgrade_needed","activity_share","activity_show_barcode","activity_show_group_barcode","activity_tap_to_invite","bookmark_picker_list_item","capture","cropimage","dialog_datetime","dialog_info_and_checkboxes","dialog_info_and_input","divider_common","emoticon_picker","encode","fragment_blocked_contacts","fragment_chats","fragment_contacts","fragment_group_details","fragment_group_members","fragment_group_updates","fragment_groups","fragment_invites","fragment_own_profile_details","fragment_own_profile_updates","fragment_profile_details","fragment_profile_updates","fragment_slide_menu","fragment_updates","help","history_list_item","list_contact_picker","list_group_pic","list_groups_recent_pics","list_invite_target","list_item_admin","list_item_attach","list_item_blocked_invite","list_item_bottom_slide_menu","list_item_broadcast_suggestion","list_item_category","list_item_change_status","list_item_chat","list_item_contact_grid","list_item_contact_list","list_item_contact_suggestion","list_item_empty","list_item_group","list_item_group_chat","list_item_group_chat_history_setting","list_item_group_event","list_item_group_icon","list_item_group_list","list_item_group_list_item","list_item_group_list_item_spinner","list_item_group_member","list_item_group_pic_comment","list_item_group_update","list_item_invite","list_item_message_call_event","list_item_message_incoming","list_item_message_invite_request","list_item_message_location","list_item_message_non_existent","list_item_message_not_available","list_item_message_other","list_item_message_outgoing","list_item_message_picture","list_item_message_reinvite_request","list_item_profile_icon","list_item_profile_updates","list_item_security_question_dropdown","list_item_security_question_head","list_item_select_contact","list_item_select_new_admin","list_item_set_as","list_item_slide_menu","list_item_spinner_head","list_item_spinner_item","list_item_status","list_item_top_slide_menu","list_item_update","search_book_contents","search_book_contents_header","search_book_contents_list_item","setup_report_problem","share","shunt_settings","slidingmenumain","view_actionbar_cancel","view_actionbar_contact_status","view_actionbar_group","view_actionbar_group_admin","view_actionbar_group_profile","view_actionbar_group_subtitle","view_actionbar_profile","view_actionbar_single_button","view_actionbar_title","view_actionbar_title_centered","view_actionbar_two_buttons","view_appwidget","view_appwidget_chat_row","view_back_button","view_button_settings_full_width","view_custom_action_mode","view_custom_toast","view_datetimepicker","view_emoticon_picker","view_footer_actionbar","view_footer_actionbar_item","view_invite_menu_list_item","view_list_header","view_location_timezone_container","view_main_tab_bar","view_merge_footer_actionbar_dropshadow","view_merge_header_actionbar_divider_line","view_merge_invite_pin_input","view_playback_progress_bar","view_profile_fragment_selector","view_search_edit_text","view_secondary_slide_menu","view_segmented_control","view_self_header","view_setup_footer","view_slide_menu","view_sms_actionbar","view_three_segment_control","view_voice_note_recorder"];
// Native-resource-inspired BBM 2013 UI placeholders. Backend actions intentionally deferred.
function showBBM2013FeaturePlaceholder(feature){
 const catalog={
  newGroup:{title:'New Group',icon:'♧',desc:'Create a BBM group',fields:['Group name','Group description'],rows:['Choose group picture','Invite contacts','Group privacy'],action:'Create group'},
  attach:{title:'Share',icon:'▧',desc:'Choose what to share in conversation',rows:['Picture','Take a picture','Voice note','Location','File','Contact'],action:'Continue'},
  broadcast:{title:'Broadcast message',icon:'↗',desc:'Send a message to multiple contacts',rows:['Select contacts','Selected recipients','Message preview'],fields:['Write a broadcast message'],action:'Send broadcast'},
  invite:{title:'Invite to BBM',icon:'＋',desc:'Connect with friends',rows:['Invite by PIN','Scan barcode','Invite by email','Invite by SMS'],fields:['BBM PIN'],action:'Invite'},
  blocked:{title:'Blocked contacts',icon:'⊘',desc:'Manage people you have blocked',rows:['Blocked contact list','Unblock confirmation'],fields:['Search blocked contacts'],action:'Unblock'},
  audio:{title:'Audio player',icon:'♫',desc:'Shared audio playback',rows:['Track artwork','Playback timeline','Previous','Play / Pause','Next'],action:'Play'},
  setup:{title:'Welcome to BBM',icon:'◆',desc:'Set up your BBM profile',rows:['Choose display name','Set profile picture','Create your BBM identity','Setup complete'],fields:['Display name'],action:'Continue'},
  barcode:{title:'BBM Barcode',icon:'▦',desc:'Add contacts using a barcode',rows:['My barcode','Scan barcode','PIN details'],action:'Scan'},
  selectContact:{title:'Select contacts',icon:'♙',desc:'Choose people for this action',rows:['Contact list','Select all','Selected contacts'],fields:['Search contacts'],action:'Done'},
  history:{title:'Chat history',icon:'◷',desc:'Conversation history options',rows:['View history','Clear conversation','Confirmation dialog'],action:'Open history'},
  status:{title:'Change status',icon:'●',desc:'Set your availability',rows:['Available','Busy','Personal message'],fields:['Personal message'],action:'Save status'},
  report:{title:'Report a problem',icon:'⚑',desc:'Send feedback about BBMate',rows:['Problem category','Description','Attach diagnostics'],fields:['Describe the issue'],action:'Submit report'},
  group:{title:'Group Lobby',icon:'♧',desc:'Classic BBM group dashboard',rows:['Group chat','Pictures','Updates','Events','Shared lists','Members','Group profile','Group settings'],fields:['Group name'],action:'Open group'},
  pictures:{title:'Group Pictures',icon:'▧',desc:'Shared albums and picture activity',rows:['Picture grid','Upload picture','Comments','Share','Delete confirmation'],action:'Open pictures'},
  events:{title:'Group Events',icon:'▦',desc:'Plan and view group events',rows:['Upcoming events','Create event','Date and time','Location','Attendees','Event details'],fields:['Event title','Location'],action:'Save event'},
  lists:{title:'Shared Lists',icon:'☷',desc:'Collaborative group checklists',rows:['List overview','Create list','Add item','Mark complete','Comments','List settings'],fields:['List title','New item'],action:'Save list'},
  updates:{title:'Updates',icon:'◉',desc:'Recent contact and group activity',rows:['Contact updates','Profile changes','Group updates','Recent activity','Refresh'],action:'View updates'},
  admin:{title:'Group administrators',icon:'♙',desc:'Group admin and member controls',rows:['Current administrators','Select member','Promote admin','Remove admin','Confirmation'],fields:['Search members'],action:'Apply role'},
  chat:{title:'Conversation',icon:'✉',desc:'Classic BBM chat interface',rows:['Message bubbles','Delivered / Read states','Emoticon picker','Attachment tray','PING','Chat history'],fields:['Type a message'],action:'Send message'},
  profile:{title:'Contact profile',icon:'♙',desc:'BBM contact profile and actions',rows:['Display name','Status message','PIN','Profile picture','Start chat','Block contact','Report contact'],fields:['Personal message'],action:'Save profile'},
  settings:{title:'Settings',icon:'⚙',desc:'BBM application preferences',rows:['Notifications','Sounds','Vibration','Privacy','Blocked contacts','Account','Help'],action:'Save settings'},
  pin:{title:'PIN and Barcode',icon:'▦',desc:'BBM identity and barcode actions',rows:['My PIN','My barcode','Scan barcode','Add by PIN','Share PIN'],fields:['BBM PIN'],action:'Continue'},
  contacts:{title:'BBM Contacts',icon:'♙',desc:'Classic contact list and connection states',rows:['Contact list','Online / unavailable state','Search contacts','Add contact by PIN','Invite','Contact profile'],fields:['Search contacts'],action:'Open contact'},
  emoticons:{title:'Emoticons',icon:'☺',desc:'Classic BBM expressive sticker and emoticon picker',rows:['Recent emoticons','Smileys','People','Gestures','Objects','Send selection'],action:'Insert emoticon'},
  ping:{title:'PING!',icon:'◉',desc:'Classic BBM attention ping interaction',rows:['PING animation','Vibration preference','PING received state','PING sent state'],action:'Send PING'},
  voice:{title:'Voice note',icon:'♫',desc:'Record and share a voice note',rows:['Record state','Recording timer','Playback preview','Discard confirmation','Send voice note'],action:'Record'},
  location:{title:'Share location',icon:'⌖',desc:'Location sharing chooser',rows:['Current location','Map preview','Choose duration','Share with contact'],action:'Share location'},
  camera:{title:'Camera and media',icon:'▧',desc:'Capture or choose media for chat',rows:['Camera capture','Gallery picker','Image preview','Crop / rotate','Send media'],action:'Choose media'},
  legal:{title:'Legal and About',icon:'ⓘ',desc:'BBM information and legal screens',rows:['About BBM','Terms of service','Privacy policy','Open-source notices','Version information'],action:'View details'},
  firstLaunch:{title:'First launch',icon:'◆',desc:'Classic BBM initial welcome flow',rows:['Welcome splash','Sign in / create identity','Profile setup','PIN creation','Permissions','Ready screen'],fields:['Display name'],action:'Continue setup'},
  groupInvite:{title:'Group invitation',icon:'＋',desc:'Invite and manage pending group invitations',rows:['Invite by PIN','Contact selector','Pending invitations','Accept invitation','Decline confirmation'],fields:['BBM PIN'],action:'Invite'},
  groupSettings:{title:'Group settings',icon:'⚙',desc:'Group options and administrator controls',rows:['Group name','Group description','Group picture','Chat history','Members','Administrators','Leave group confirmation'],fields:['Group name'],action:'Save settings'},
  imageViewer:{title:'Image viewer',icon:'▧',desc:'Full-screen photo viewing experience',rows:['Image canvas','Zoom controls','Previous / next','Comments','Share','Overflow actions'],action:'Open image'},
  comments:{title:'Comments',icon:'☷',desc:'Photo and group item discussion',rows:['Comment thread','Member avatar','Reply composer','Delete own comment confirmation'],fields:['Write a comment'],action:'Post comment'},
  listItem:{title:'List item editor',icon:'☑',desc:'Create and edit shared list entries',rows:['Item text','Assigned member','Due date','Completion state','Delete confirmation'],fields:['Item name'],action:'Save item'},
  eventEditor:{title:'Event editor',icon:'▦',desc:'Create or edit group event details',rows:['Event title','Date picker','Time picker','Location','Invitees','Reminder'],fields:['Event title','Location'],action:'Save event'},
  contactAdd:{title:'Add contact',icon:'＋',desc:'Classic BBM contact discovery and invitation',rows:['Enter PIN','Scan barcode','Choose from contacts','Invitation sent','Pending request'],fields:['BBM PIN'],action:'Add contact'},
  contactRequest:{title:'Contact requests',icon:'♙',desc:'Incoming and outgoing BBM invitations',rows:['Incoming requests','Accept','Decline','Pending requests','Cancel request'],action:'Manage requests'},
  chatSettings:{title:'Chat settings',icon:'⚙',desc:'Conversation-specific options',rows:['Notification sound','Vibration','Chat background','Save chat history','Clear chat confirmation'],action:'Save preferences'},
  notification:{title:'Notifications',icon:'◉',desc:'BBM notification preferences',rows:['New message alert','Group notifications','PING alert','Sound','Vibration','LED indicator'],action:'Save notifications'},
  privacy:{title:'Privacy',icon:'⊙',desc:'Account and contact privacy controls',rows:['Block list','Allow invitations','Profile visibility','Privacy policy','Confirm changes'],action:'Save privacy'},
  search:{title:'Search',icon:'⌕',desc:'Find contacts and conversations',rows:['Contact results','Conversation results','Recent searches','Clear search history'],fields:['Search BBM'],action:'Search'},
  transfer:{title:'File transfer',icon:'⇧',desc:'Choose and review shared files',rows:['Choose file','File preview','Transfer progress','Cancel transfer','Transfer complete'],action:'Select file'},
  profilePicture:{title:'Profile picture',icon:'▧',desc:'Set and preview BBM avatar',rows:['Choose from gallery','Take photo','Crop image','Preview avatar','Remove picture confirmation'],action:'Set picture'},
  statusHistory:{title:'Status history',icon:'◷',desc:'Recent personal status updates',rows:['Previous status','Edit status','Delete status','Clear history confirmation'],fields:['Personal message'],action:'Save status'},
  groupMembers:{title:'Group members',icon:'♙',desc:'Member directory and group roles',rows:['Member list','Member profile','Promote administrator','Remove member confirmation','Invite member'],fields:['Search members'],action:'Manage members'},
  divider:{title:'List divider',icon:'—',desc:'Reusable BBM Android section and list separators',rows:['Full-width divider','Inset divider','Section separator','Grouped row separator'],action:'Preview divider'},
  toast:{title:'Notification toast',icon:'▣',desc:'Native BBM short feedback message',rows:['Success feedback','Error feedback','Action confirmation','Auto-dismiss state'],fields:['Toast message'],action:'Show toast'},
  help:{title:'BBM Help',icon:'ⓘ',desc:'Help topics and support information',rows:['Help topics','Search help','Frequently asked questions','Support information'],fields:['Search help'],action:'Open help'},
 };
 const d=catalog[feature]||{title:'BBM',icon:'▣',desc:'Classic BBM feature UI',rows:['Feature overview','Options','Confirmation dialog'],action:'Continue'};
 const featureIconAssets={chat:'chats',contacts:'contacts',group:'groups',newGroup:'groups',groupMembers:'groupMember',groupSettings:'settings',groupInvite:'invite',invite:'invite',contactAdd:'addContact',contactRequest:'invite',updates:'updates',ping:'ping',attach:'attach',emoticons:'emoji',profile:'profile',profilePicture:'profile',blocked:'contacts',broadcast:'broadcast',events:'event',eventEditor:'event',lists:'list',listItem:'list',pictures:'groupPicture',imageViewer:'groupPicture',camera:'camera',location:'location',voice:'voice',barcode:'barcode',status:'status',statusHistory:'status',history:'history',search:'search',transfer:'file',admin:'admin',comments:'comments',notification:'updates',privacy:'settings',setup:'logo'};
 const iconUrl=featureIconAssets[feature]?bbmAsset(featureIconAssets[feature]):null;
 const featureIcon=iconUrl?'<img class="bbm13-feature-native-icon" src="'+esc(iconUrl)+'" alt="">':d.icon;
 const back=document.createElement('div');back.className='bbm13-feature-back';
 const rows=(d.rows||[]).map((r,i)=>'<button type="button" class="bbm13-feature-row"><span>'+['◉','▧','›'][i%3]+'</span><strong>'+r+'</strong><span>›</span></button>').join('');
 const fields=(d.fields||[]).map((v,i)=>'<label class="bbm13-feature-field">'+v+'<input '+(v.toLowerCase().includes('pin')?'inputmode="numeric"':'')+' placeholder="'+v+'"></label>').join('');
 back.innerHTML='<section class="bbm13-feature-sheet"><header><button data-back aria-label="Back">‹</button><div><strong>'+d.title+'</strong><small>BBM for Android · 2013</small></div><button data-menu>⋮</button></header><main><div class="bbm13-feature-hero"><span>'+featureIcon+'</span><h2>'+d.title+'</h2><p>'+d.desc+'</p></div>'+rows+fields+'<button class="bbm13-feature-primary">'+d.action+'</button><p class="bbm13-feature-footnote">Visual port placeholder · backend action deferred</p></main></section>';
 back.querySelector('[data-back]').onclick=()=>{if(localPreviewUrl)URL.revokeObjectURL(localPreviewUrl);back.remove()};
 back.querySelector('[data-menu]').onclick=()=>{const m=document.createElement('div');m.className='bbm13-feature-menu';m.innerHTML='<button type="button">Help</button><button type="button">Cancel</button>';m.querySelector('button:first-child').onclick=()=>{toast(d.title+' · tampilan nostalgia; layanan server belum dihubungkan.');m.remove()};m.querySelector('button:last-child').onclick=()=>m.remove();back.append(m)};
 back.querySelectorAll('.bbm13-feature-row').forEach(b=>{b.setAttribute('aria-pressed','false');b.onclick=()=>{b.classList.toggle('selected');b.setAttribute('aria-pressed',b.classList.contains('selected')?'true':'false');const label=b.querySelector('strong')?.textContent||b.textContent.trim();if(/picture|photo|avatar|file|audio|voice note/i.test(label)){const input=back.querySelector('[data-feature-file]');if(input)input.click()}else if(/scan|barcode/i.test(label)){toast('Scanner UI placeholder · kamera/backend belum dihubungkan')}else if(/confirm|delete|clear|leave|unblock|block/i.test(label)){let confirm=back.querySelector('[data-feature-confirm]');if(!confirm){confirm=document.createElement('div');confirm.dataset.featureConfirm='1';confirm.className='bbm13-feature-confirm';confirm.innerHTML='<strong>Confirmation</strong><p>Konfirmasi aksi '+label.replace(/[<>&"]/g,'')+' (demo)</p><button type="button">Cancel</button><button type="button">Confirm</button>';back.querySelector('main').append(confirm);confirm.querySelector('button:first-child').onclick=()=>confirm.remove();confirm.querySelector('button:last-child').onclick=()=>{toast('Konfirmasi demo dicatat pada UI');confirm.remove()}}}}});
 const file=document.createElement('input');file.type='file';file.accept=feature==='audio'?'audio/*':['attach','transfer'].includes(feature)?'*/*':'image/*';file.hidden=true;file.dataset.featureFile='1';let localPreviewUrl=null;file.onchange=()=>{const selectedFile=file.files?.[0];if(!selectedFile)return;const imageOnly=!['attach','transfer','audio'].includes(feature),audioOnly=feature==='audio';if(imageOnly&&!selectedFile.type.startsWith('image/')){toast('Pilih file gambar.');file.value='';return}if(audioOnly&&!selectedFile.type.startsWith('audio/')){toast('Pilih file audio.');file.value='';return}if(selectedFile.size>10*1024*1024){toast('Ukuran file maksimal 10 MB.');file.value='';return}if(localPreviewUrl)URL.revokeObjectURL(localPreviewUrl);const hero=back.querySelector('.bbm13-feature-hero');if(selectedFile.type.startsWith('image/')){localPreviewUrl=URL.createObjectURL(selectedFile);let preview=hero.querySelector('.bbm13-feature-local-preview');if(!preview){preview=document.createElement('img');preview.className='bbm13-feature-local-preview';preview.alt='Local image preview';hero.append(preview)}preview.src=localPreviewUrl}else if(selectedFile.type.startsWith('audio/')){localPreviewUrl=URL.createObjectURL(selectedFile);let preview=hero.querySelector('.bbm13-feature-file-preview');if(!preview){preview=document.createElement('div');preview.className='bbm13-feature-file-preview';hero.append(preview)}preview.replaceChildren();const player=document.createElement('audio');player.controls=true;player.src=localPreviewUrl;player.setAttribute('aria-label','Audio preview');preview.append(player);const name=document.createElement('small');name.textContent=selectedFile.name+' · '+(selectedFile.size/1024/1024).toFixed(2)+' MB';preview.append(name)}else{let preview=hero.querySelector('.bbm13-feature-file-preview');if(!preview){preview=document.createElement('div');preview.className='bbm13-feature-file-preview';hero.append(preview)}preview.textContent='▤ '+selectedFile.name+' · '+(selectedFile.size/1024/1024).toFixed(2)+' MB'}toast('Pratinjau '+selectedFile.name+' siap; upload backend belum dihubungkan.')};back.querySelector('main').append(file);
 back.querySelectorAll('.bbm13-feature-field input').forEach(input=>{input.addEventListener('input',()=>input.parentElement.classList.toggle('has-value',!!input.value.trim()))});
 back.querySelector('.bbm13-feature-primary').onclick=()=>{if(['transfer','audio','camera','pictures','profilePicture'].includes(feature)){file.click();return}const values=[...back.querySelectorAll('.bbm13-feature-field input')].map(x=>x.value.trim()).filter(Boolean);const selected=[...back.querySelectorAll('.bbm13-feature-row.selected')].map(x=>x.innerText.trim());const summary=[...values,...selected];toast(summary.length?d.action+' · '+summary.slice(0,2).join(', ')+' (demo UI)':'UI tersedia; fungsi backend belum dihubungkan.')};
 document.body.append(back);
}
function showBBM2013ResourceGallery(){
 const back=document.createElement('div');back.className='bbm13-gallery-back';back.innerHTML='<section class="bbm13-gallery"><header><button data-close aria-label="Back">‹</button><div><strong>BBM Android 2013</strong><small>Source layouts and drawable assets</small></div><span class="bbm13-gallery-count">181</span></header><div class="bbm13-gallery-modes"><button type="button" class="active" data-gallery-mode="layouts">Layouts · 181</button><button type="button" data-gallery-mode="drawables">Drawables · 302</button><button type="button" data-gallery-mode="all">All res · 2,016</button></div><div class="bbm13-gallery-search"><input type="search" placeholder="Search screens, dialogs, components…" aria-label="Search BBM 2013 resources"></div><div class="bbm13-gallery-list"></div><div class="bbm13-gallery-detail" hidden></div></section>';
 const list=back.querySelector('.bbm13-gallery-list'),search=back.querySelector('input'),detail=back.querySelector('.bbm13-gallery-detail');
 let galleryMode='layouts',drawableCatalog=null,drawableLoad=null,allCatalog=null,allLoad=null;
 const modeButtons=[...back.querySelectorAll('[data-gallery-mode]')];
 const setGalleryMode=mode=>{galleryMode=mode;modeButtons.forEach(button=>button.classList.toggle('active',button.dataset.galleryMode===mode));back.querySelector('.bbm13-gallery-count').textContent=mode==='layouts'?'181':mode==='drawables'?'302':'2,016';detail.hidden=true;search.placeholder=mode==='layouts'?'Search screens, dialogs, components…':mode==='drawables'?'Search original drawable filenames…':'Search all Android resources…';draw(search.value.trim())};
 modeButtons.forEach(button=>button.onclick=()=>setGalleryMode(button.dataset.galleryMode));
 const label=id=>id.replace(/^(activity|fragment|view|list_item|dialog)_?/,'').replace(/_/g,' ').replace(/\b\w/g,c=>c.toUpperCase());
 const group=id=>id.startsWith('activity_')?'Activities':id.startsWith('fragment_')?'Main fragments':id.startsWith('dialog_')?'Dialogs':id.startsWith('view_')?'Reusable views':id.startsWith('list_item_')?'List row components':'Other resources';
 function draw(q=''){
  list.innerHTML='';
  if(galleryMode==='drawables'){
   if(!drawableCatalog){
    list.innerHTML='<p class="bbm13-gallery-empty">Loading original drawable catalog…</p>';
    if(!drawableLoad)drawableLoad=fetch('./assets/bbm/android2013/drawable-mdpi-v4.catalog.json').then(response=>{if(!response.ok)throw new Error('Catalog unavailable');return response.json()}).then(data=>{drawableCatalog=data.assets||[];return drawableCatalog}).catch(error=>{drawableLoad=null;list.innerHTML='<p class="bbm13-gallery-empty">Could not load drawable catalog: '+esc(error.message)+'</p>';return []});
    drawableLoad.then(()=>{if(galleryMode==='drawables')draw(search.value.trim())});return;
   }
   const filtered=drawableCatalog.filter(file=>file.toLowerCase().includes(q.toLowerCase()));
   const heading=document.createElement('h4');heading.textContent='Original drawable assets · '+filtered.length+' / '+drawableCatalog.length;list.append(heading);
   const grid=document.createElement('div');grid.className='bbm13-drawable-browser-grid';
   filtered.forEach(file=>{const card=document.createElement('button');card.type='button';card.className='bbm13-drawable-browser-card';const image=document.createElement('img');image.src='./assets/bbm/android2013/res/drawable-mdpi-v4/'+file;image.alt=file;image.loading='lazy';const name=document.createElement('small');name.textContent=file;card.append(image,name);card.onclick=()=>previewDrawable(file);grid.append(card)});
   list.append(grid);if(!filtered.length)list.innerHTML='<p class="bbm13-gallery-empty">No matching drawable assets.</p>';return;
  }
  if(galleryMode==='all'){
   if(!allCatalog){
    list.innerHTML='<p class="bbm13-gallery-empty">Loading all 2,016 Android resources…</p>';
    if(!allLoad)allLoad=fetch('./assets/bbm/android2013/resources.catalog.json').then(response=>{if(!response.ok)throw new Error('Resource catalog unavailable');return response.json()}).then(data=>{allCatalog=data.resources||[];return allCatalog}).catch(error=>{allLoad=null;list.innerHTML='<p class="bbm13-gallery-empty">Could not load resource catalog: '+esc(error.message)+'</p>';return []});
    allLoad.then(()=>{if(galleryMode==='all')draw(search.value.trim())});return;
   }
   const filtered=allCatalog.filter(resource=>(resource.path+' '+resource.name).toLowerCase().includes(q.toLowerCase()));
   const groups={};filtered.forEach(resource=>(groups[resource.type]??=[]).push(resource));
   Object.entries(groups).sort(([a],[b])=>a.localeCompare(b)).forEach(([type,resources])=>{
    const heading=document.createElement('h4');heading.textContent=type+' · '+resources.length;list.append(heading);
    resources.forEach(resource=>{
     const row=document.createElement('button');row.type='button';row.className='bbm13-gallery-row';
     const visual=document.createElement('span');visual.className='bbm13-gallery-icon';visual.textContent=/\.(png|jpe?g|webp)$/i.test(resource.name)?'▧':/\.xml$/i.test(resource.name)?'⌘':/\.(wav|ogg|mp3)$/i.test(resource.name)?'♫':'◫';
     const copy=document.createElement('span');const strong=document.createElement('strong');strong.textContent=resource.name;const small=document.createElement('small');small.textContent=resource.path;copy.append(strong,small);const arrow=document.createElement('span');arrow.textContent='›';row.append(visual,copy,arrow);row.onclick=()=>previewResource(resource);list.append(row);
    });
   });
   if(!filtered.length)list.innerHTML='<p class="bbm13-gallery-empty">No matching Android resources.</p>';return;
  }
  const filtered=BBM2013_LAYOUT_CATALOG.filter(id=>id.includes(q.toLowerCase()));
  const menuFiltered=BBM2013_MENU_CATALOG.filter(id=>id.includes(q.toLowerCase()));
  const groups={};filtered.forEach(id=>(groups[group(id)]??=[]).push(id));
  Object.entries(groups).forEach(([g,ids])=>{const h=document.createElement('h4');h.textContent=g+' · '+ids.length;list.append(h);ids.forEach(id=>{const b=document.createElement('button');b.className='bbm13-gallery-row';b.innerHTML='<span class="bbm13-gallery-icon">'+(id.startsWith('activity')?'▣':id.startsWith('fragment')?'▤':id.startsWith('dialog')?'▢':'◫')+'</span><span><strong>'+label(id)+'</strong><small>'+id+'.xml</small></span><span>›</span>';b.onclick=()=>preview(id);list.append(b)})});
  if(menuFiltered.length){const h=document.createElement('h4');h.textContent='Android menus · '+menuFiltered.length;list.append(h);menuFiltered.forEach(id=>{const b=document.createElement('button');b.className='bbm13-gallery-row';b.innerHTML='<span class="bbm13-gallery-icon">⋮</span><span><strong>'+label(id)+'</strong><small>res/menu/'+id+'.xml</small></span><span>›</span>';b.onclick=()=>preview(id+'_menu');list.append(b)})}
  if(!filtered.length&&!menuFiltered.length)list.innerHTML='<p class="bbm13-gallery-empty">No matching APK resources.</p>';
 }
 function previewResource(resource){
  detail.hidden=false;
  const path='./assets/bbm/android2013/res/'+resource.path;
  detail.innerHTML='<div class="bbm13-preview-top"><button type="button" data-back>‹ All resources</button><span>Original Android resource</span></div><section class="bbm13-drawable-detail"><h3></h3><div class="bbm13-drawable-detail-image"></div><small></small></section>';
  detail.querySelector('h3').textContent=resource.name;detail.querySelector('small').textContent='res/'+resource.path;
  const stage=detail.querySelector('.bbm13-drawable-detail-image');
  if(/\.(png|jpe?g|webp|gif)$/i.test(resource.name)){
   const image=document.createElement('img');image.src=path;image.alt=resource.name;stage.append(image);
  }else if(/\.(wav|ogg|mp3)$/i.test(resource.name)){
   const audio=document.createElement('audio');audio.controls=true;audio.src=path;stage.append(audio);
  }else if(/\.xml$/i.test(resource.name)){
   stage.classList.add('bbm13-resource-source');stage.textContent='Loading XML source…';
   fetch(path).then(response=>{if(!response.ok)throw new Error('Source unavailable');return response.text()}).then(source=>{if(stage.isConnected)stage.textContent=source}).catch(error=>{if(stage.isConnected)stage.textContent=error.message});
  }else{
   stage.textContent='Imported resource · '+(resource.size||0)+' bytes · '+resource.type;
  }
  detail.querySelector('[data-back]').onclick=()=>{detail.hidden=true;draw(search.value.trim())};detail.scrollIntoView({behavior:'smooth',block:'start'});
 }
 function previewDrawable(file){
  detail.hidden=false;detail.innerHTML='<div class="bbm13-preview-top"><button type="button" data-back>‹ All resources</button><span>Original BBM drawable</span></div><section class="bbm13-drawable-detail"><h3></h3><div class="bbm13-drawable-detail-image"><img alt=""></div><small></small></section>';
  detail.querySelector('h3').textContent=file;const image=detail.querySelector('img');image.src='./assets/bbm/android2013/res/drawable-mdpi-v4/'+file;image.alt=file;detail.querySelector('small').textContent='res/drawable-mdpi-v4/'+file;
  detail.querySelector('[data-back]').onclick=()=>{detail.hidden=true;draw(search.value.trim())};detail.scrollIntoView({behavior:'smooth',block:'start'});
 }
 function preview(id){
  detail.hidden=false;
  const key=id.replace(/_menu$/,'');
  const title=label(key);
  const kind=(()=>{
  const rules=[
   [/activity_legal|^legal/,'legal'],
   [/fragment_contacts|view_main_tab_bar|view_self_header|view_appwidget/,'contacts'],
   [/^capture$/,'camera'],
   [/dialog_info_and_checkboxes|dialog_info_and_input/,'settings'],
   [/view_segmented_control|view_three_segment_control|view_back_button|view_custom_action_mode/,'chatSettings'],
   [/view_list_header/,'lists'],

   [/divider_common/,'divider'],
   [/view_custom_toast/,'toast'],
   [/^help$/,'help'],
   [/admin_(add|edit|password)|select_new_admin/,'admin'],
   [/group_picture_comments|picture_comments|lists_comment|comments/,'comments'],
   [/edit_list_item|list_item_editor/,'listItem'],
   [/group_events_add|event_add|event_editor/,'eventEditor'],
   [/group_picture_upload|picture_share|picture_upload/,'pictures'],
   [/received_pending_invite|sent_pending_invite|tap_to_invite|setup_invite/,'invite'],
   [/show_group_barcode|show_barcode|barcode/,'barcode'],
   [/activity_main|groups_icon|group_chats/,'contacts'],
   [/group_chat_history_setting/,'chatSettings'],
   [/group_conversation|activity_conversation/,'chat'],
   [/own_profile|profile_icon/,'profile'],
   [/avatar_viewer|activity_image_viewer/,'imageViewer'],
   [/activity_group_picture/,'pictures'],
   [/activity_group_events/,'events'],
   [/activity_group_lists/,'lists'],
   [/activity_group_lobby/,'group'],
   [/activity_group_profile/,'profile'],
   [/activity_group_settings/,'groupSettings'],
   [/activity_group_invite/,'groupInvite'],
   [/activity_new_list/,'lists'],
   [/activity_set_as/,'profilePicture'],
   [/activity_setup_(complete|error|in_progress|loading|switch_devices|upgrade_needed|for_all)/,'setup'],
   [/activity_admin/,'admin'],

   [/ping|vibrate/,'ping'],
   [/message_location|location_timezone/,'location'],
   [/message_picture|image_viewer|picture_viewer/,'imageViewer'],
   [/message_(outgoing|incoming|other|not_available|non_existent|invite_request|reinvite_request)/,'chat'],
   [/voice_note|playback_progress/,'voice'],
   [/emoticon/,'emoticons'],
   [/datetime|date_time|event_editor/,'eventEditor'],
   [/security_question|first_launch|setup/,'setup'],
   [/slide_menu|slidingmenu/,'settings'],
   [/actionbar_contact_status/,'status'],
   [/actionbar_group_admin/,'admin'],
   [/actionbar_group_profile|actionbar_profile/,'profile'],
   [/actionbar_group/,'group'],
   [/actionbar/,'chatSettings'],
   [/contact_(grid|list|picker)|select_contact/,'contacts'],
   [/group_pic|group_picture|picture_grid|pictures/,'pictures'],
   [/group_event|event/,'events'],
   [/group_list|shared_list|list_item/,'lists'],
   [/group_member|members|select_new_admin/,'groupMembers'],
   [/group_settings/,'groupSettings'],
   [/new_group/,'newGroup'],
   [/contact_add|add_contact/,'contactAdd'],
   [/contact_request|request/,'contactRequest'],
   [/chat_settings/,'chatSettings'],
   [/notification/,'notification'],
   [/privacy/,'privacy'],
   [/search/,'search'],
   [/transfer|file/,'transfer'],
   [/profile_picture|avatar/,'profilePicture'],
   [/status_history/,'statusHistory'],
   [/attach|share/,'attach'],
   [/broadcast/,'broadcast'],
   [/blocked/,'blocked'],
   [/audio|voice/,'audio'],
   [/barcode|encode/,'barcode'],
   [/history/,'history'],
   [/change_status|status/,'status'],
   [/report/,'report'],
   [/group_invite/,'groupInvite'],
   [/invite/,'invite'],
   [/group/,'group'],
   [/conversation|chat/,'chat'],
   [/profile/,'profile'],
   [/setting/,'settings'],
   [/update/,'updates'],
   [/admin/,'admin'],
   [/picture|image/,'pictures']
  ];
  for(const [pattern,screen] of rules)if(pattern.test(key))return screen;
  return 'generic';
})();
  const surfaces={
   newGroup:['♧','New Group',['Group name','Group description','Choose group picture','Invite contacts','Privacy options'],'Group name','Create group'],
   barcode:['▦','BBM Barcode',['My barcode','Scan barcode','PIN details'],'BBM PIN','Scan'],
   selectContact:['♙','Select contacts',['Contact list','Select all','Selected recipients'],'Search contacts','Done'],
   history:['◷','Chat history',['Conversation history','Clear history','Confirmation dialog'],'Search history','Open'],
   status:['●','Change status',['Available','Busy','Personal message'],'Personal message','Save'],
   report:['⚑','Report a problem',['Category','Description','Attach diagnostics'],'Describe problem','Submit'],
   group:['♧','Group Lobby',['Chats','Pictures','Updates','Events','Lists','Members'],'Create group','Invite members'],
   chat:['✉','Conversation',['Message bubble','Delivered / Read','Emoticon picker','Attach media','PING'],'Type a message…','Send'],
   settings:['⚙','Settings',['Notifications','Sounds','Vibration','Privacy','Blocked contacts','Account'],'Search settings','Open'],
   attach:['▧','Share / Attach',['Pictures','Camera','Voice note','Location','File','Contact'],'Choose attachment','Continue'],
   invite:['＋','Invitations',['Received','Pending','Sent','Invite by PIN','Invite by QR'],'Enter PIN','Invite'],
   events:['▦','Group Events',['Event title','Date and time','Location','Attendees'],'Create event','Save'],
   lists:['☷','Shared Lists',['List title','Items','Comments','Completed items'],'New list','Create'],
   updates:['◉','Updates',['Contact updates','Profile changes','Group updates','Recent activity'],'Filter updates','View'],
   blocked:['⊘','Blocked contacts',['Blocked list','Contact details','Blocked BBM contacts','Remove block','Unblock confirmation'],'Search contacts','Unblock'],
   broadcast:['↗','Broadcast message',['Select contacts','Recipient list','Message composer','Recipients preview'],'Write broadcast','Send'],
   audio:['♫','Audio player',['Track artwork','Track title','Playback progress','Previous / Next','Play / Pause','Duration'],'Select audio','Play'],
   pin:['▦','BBM PIN / Barcode',['Your PIN','QR code','Scan code','Add contact'],'Enter PIN','Continue'],
   admin:['♙','Group administrators',['Current admins','Select member','Admin role','Confirmation dialog'],'Find member','Manage'],
   setup:['◆','BBM Setup',['Welcome','Create profile','Choose display name','PIN assignment','Setup complete'],'Display name','Continue'],
   pictures:['▧','Group Pictures',['Recent pictures','Picture grid','Comments','Share picture'],'Choose picture','Upload'],
   ping:['◉','PING!',['Send attention ping','PING animation','Vibration preference','Received PING state','Sent PING state'],'PING!','Send PING'],
   voice:['♫','Voice note',['Record control','Recording timer','Playback preview','Discard recording','Send voice note'],'Record voice note','Record'],
   location:['⌖','Share location',['Location permission','Map preview','Current location','Sharing duration','Recipient preview'],'Choose location','Share location'],
   camera:['▧','Camera and media',['Camera capture','Gallery picker','Image preview','Crop and rotate','Send media'],'Choose picture','Continue'],
   emoticons:['☺','Emoticon picker',['Recent emoticons','Smileys','People','Gestures','Objects','AutoText','Send selection'],'Search emoticons','Insert'],
   contacts:['♙','BBM Contacts',['Contact avatar','Display name','Availability indicator','Personal message','PIN details','Contact actions'],'Search contacts','Open contact'],
   profile:['♙','BBM Profile',['Profile picture','Display name','BBM PIN','PIN details','Personal message','BBM status','Availability'],'Edit profile','Save'],
   groupMembers:['♙','Group members',['Member avatar','Display name','Owner role','Administrator role','Invite member'],'Search members','View members'],
   groupSettings:['⚙','Group settings',['Group name','Group description','Group picture','Member invitations','Administrators','Leave group confirmation'],'Group name','Save settings'],
   comments:['☷','Comments',['Member avatar','Comment thread','Reply composer','Delete comment confirmation'],'Write a comment','Post comment'],
   listItem:['☑','List item editor',['Item text','Assigned member','Due date','Completion state','Delete confirmation'],'Item name','Save item'],
   eventEditor:['▦','Event editor',['Event title','Date picker','Time picker','Location','Invitees','Reminder'],'Event title','Save event'],
   imageViewer:['▧','Image viewer',['Full-screen image','Zoom controls','Previous / next','Comments','Share'],'Image','Open image'],
   profilePicture:['▧','Profile picture',['Choose from gallery','Take photo','Crop image','Preview avatar','Remove picture confirmation'],'Choose picture','Set picture'],
   statusHistory:['◷','Status history',['Previous status','Edit status','Delete status','Clear history confirmation'],'Personal message','Save status'],
   legal:['ⓘ','Legal and About',['About BBM','Terms of service','Privacy policy','Open-source notices','Version information'],'Version','View details'],
   firstLaunch:['◆','BBM Welcome',['Welcome screen','Sign in or create identity','Profile setup','PIN creation','Permissions','Ready screen'],'Display name','Continue setup'],
   groupInvite:['＋','Group invitation',['Invite by PIN','Contact selector','Pending invitations','Accept invitation','Decline confirmation'],'BBM PIN','Invite'],
   contactAdd:['＋','Add contact',['Enter PIN','Scan barcode','Choose from contacts','Invitation sent','Pending request'],'BBM PIN','Add contact'],
   contactRequest:['♙','Contact requests',['Incoming requests','Accept request','Decline request','Pending requests','Cancel request'],'Search requests','Manage requests'],
   chatSettings:['⚙','Chat settings',['Notification sound','Vibration','Chat background','Save chat history','Clear chat confirmation'],'Chat preference','Save preferences'],
   notification:['◉','Notifications',['New message alert','Group notifications','PING alert','Sound','Vibration','LED indicator'],'Notification preference','Save notifications'],
   privacy:['⊙','Privacy',['Block list','Allow invitations','Profile visibility','Privacy policy','Confirm changes'],'Privacy setting','Save privacy'],
   search:['⌕','Search BBM',['Contact results','Conversation results','Recent searches','Clear search history'],'Search BBM','Search'],
   transfer:['⇧','File transfer',['Choose file','File preview','Transfer progress','Cancel transfer','Transfer complete'],'Choose file','Select file'],
   divider:['—','Native divider component',['List divider','Section separator','Inset divider','Full-width divider'],'Divider style','Preview'],
   toast:['▣','Native toast notification',['Short message','Icon and label','Dismiss timeout','Action feedback'],'Toast message','Show toast'],
   help:['ⓘ','BBM Help',['Help topics','Search help','Frequently asked questions','Support information'],'Search help','Open help'],
   generic:['▣',title,['Screen content','Primary action','Secondary action','Overflow menu'],'Search','Open']
  };
  const data=surfaces[kind]||surfaces.generic;
  const rows=data[2].map((x,i)=>'<div class="bbm13-port-row"><span class="bbm13-port-row-icon">'+(i===0?'●':i===1?'◉':'›')+'</span><span>'+x+'</span><span class="bbm13-port-chevron">›</span></div>').join('');
  detail.innerHTML='<div class="bbm13-preview-top"><button data-back>‹ All layouts</button><span>Native UI placeholder · backend deferred</span></div><div class="bbm13-preview-phone"><div class="bbm13-preview-status">9:41　●●●　▰</div><div class="bbm13-preview-bar"><span>‹</span><strong>'+data[1]+'</strong><span>⋮</span></div><div class="bbm13-preview-content"><div class="bbm13-preview-avatar">'+data[0]+'</div><h3>'+data[1]+'</h3><p>BBM for Android · 1.0.0.72 visual port</p><div class="bbm13-port-panel">'+rows+'</div><label class="bbm13-port-field">'+data[3]+'<input placeholder="'+data[3]+'"></label><button type="button" class="bbm13-port-primary">'+data[4]+'</button><button type="button" class="secondary bbm13-port-secondary">Cancel</button><small class="bbm13-port-note">UI placeholder — server action intentionally not connected.</small></div></div>';
  const previewLayoutType=id.startsWith('dialog_')?'dialog':id.startsWith('list_item_')?'list-item':id.startsWith('view_')?'component':id.startsWith('fragment_')?'fragment':'activity';
  const previewPhone=detail.querySelector('.bbm13-preview-phone');
  if(previewPhone){
   previewPhone.dataset.layoutType=previewLayoutType;
   const previewContent=previewPhone.querySelector('.bbm13-preview-content');
   if(previewLayoutType==='dialog'&&previewContent){
    const modal=document.createElement('section');modal.className='bbm13-native-dialog-surface';
    while(previewContent.firstChild)modal.append(previewContent.firstChild);
    previewContent.append(modal);
   }else if(previewLayoutType==='list-item'&&previewContent){
    previewContent.classList.add('bbm13-native-list-item-surface');
    const avatarNode=previewContent.querySelector('.bbm13-preview-avatar');if(avatarNode)avatarNode.textContent='♙';
   }else if(previewLayoutType==='component'&&previewContent){
    previewContent.classList.add('bbm13-native-component-surface');
   }else if(previewLayoutType==='fragment'){
    const tabs=document.createElement('div');tabs.className='bbm13-native-fragment-tabs';
    ['Chats','Contacts','Groups','Updates','Invites'].forEach((name,index)=>{const tab=document.createElement('span');tab.textContent=name;tab.className=index===1?'active':'';tabs.append(tab)});
    previewPhone.querySelector('.bbm13-preview-bar').after(tabs);
   }
  }
  const nativeAssetSets={
   chat:['chat_bubble_incoming_middle.9.png','chat_bubble_outgoing_middle.9.png','chat_input_background.9.png','send_message.png','ic_item_message_delivered.png','ic_item_message_read.png'],
   contacts:['default_avatar.png','ic_busy_grey.png','ic_busy_red.png','ic_navigationbar_contacts.png','ic_tab_add.png'],
   group:['grouplobby_chat_tile_defaultpic.png','grouplobby_pictures_tile_background.png','grouplobby_events_tile_bkgd.png','grouplobby_list_tile_bkgd.png','ic_groups_settings.png'],
   events:['no_events.png','ic_groups_add_event.png','cal_160x160.png','ic_tab_view_comments.png'],
   lists:['no_lists.png','ic_groups_add_list.png','mark_complete.png','mark_incomplete.png','list_folder_comment.png'],
   pictures:['no_events.png','ic_groups_add_picture.png','ic_nopic.png','share_picture.png','ic_group_picture_favorite.png'],
   emoticons:['emoticon_button.png','emoticon_picker_background.9.png','emoticon_page_selected.png','emoticon_page_unselected.png','emoticon_divider.9.png'],
   ping:['ic_overflow_ping.png','ic_item_message_ping.png','ic_notification.png'],
   voice:['voicenote_record.png','voicenote_stop.png','voicenote_play.png','voicenote_send.png','voicenote_cancel.png'],
   attach:['chat_attachment_button.png','ic_attach_picture.png','ic_attach_voicenote.png','ic_attach_location.png','ic_attach_file.png','ic_attach_contacts.png'],
   invite:['invite_by_pin.png','invite_by_barcode.png','invite_by_email.png','invite_by_sms.png','ic_tab_accept.png','ic_tab_ignore.png'],
   barcode:['qrcode.png','invite_by_barcode.png','ic_tab_scan_to_invite.png'],
   setup:['setup_icon.png','setup_button.9.png','setup_complete.png','setup_error.png'],
   profile:['default_avatar.png','own_profile_status_current_background_normal.9.png','ic_navigationbar_profile.png','ic_set_as_bbm_picture.png'],
   settings:['ic_navigationbar_settings.png','ic_groups_settings.png','checkbox_checked.png','checkbox_unchecked.png','radio_button_on.png'],
   admin:['admin_key.png','ic_group_badge.png','ic_groups_invite_to_group.png','ic_tab_accept.png'],
   camera:['ic_camera.png','ic_attach_picture.png','ic_addpic.png','pic_160x160.png'],
   transfer:['generic_160x160.png','doc_160x160.png','pdf_160x160.png','xls_160x160.png','ppt_160x160.png'],
   imageViewer:['ic_navigationbar_save_image.png','ic_navigationbar_share_image.png','ic_tab_view_comments.png','ic_group_picture_favorite.png'],
   status:['ic_busy_grey.png','ic_busy_red.png','high_priority.png','low_priority.png'],
   updates:['no_updates_image.png','ic_tab_updates.png','ic_hide_updates.png'],
   groupMembers:['ic_groups_invite_to_group_big.png','default_avatar.png','ic_group_badge.png']
  };
  const sourceAssets=nativeAssetSets[kind]||[];
  if(sourceAssets.length){
   const strip=document.createElement('section');strip.className='bbm13-native-resource-strip';
   const heading=document.createElement('strong');heading.textContent='ORIGINAL BBM RESOURCES';strip.append(heading);
   const grid=document.createElement('div');grid.className='bbm13-native-resource-grid';
   sourceAssets.forEach(file=>{const figure=document.createElement('figure');const image=document.createElement('img');image.src='./assets/bbm/android2013/res/drawable-mdpi-v4/'+file;image.alt=file;image.loading='lazy';image.onerror=()=>figure.remove();const caption=document.createElement('figcaption');caption.textContent=file.replace(/\.9\.png$|\.png$/,'').replace(/_/g,' ');figure.append(image,caption);grid.append(figure)});
   strip.append(grid);detail.querySelector('.bbm13-preview-content').append(strip);
  }
  if(kind==='emoticons'&&Array.isArray(EMOTICONS)){
   const grid=document.createElement('div');grid.className='bbm13-native-emoticon-grid';
   EMOTICONS.slice(0,24).forEach(([key,label])=>{const button=document.createElement('button');button.type='button';button.title=label;button.setAttribute('aria-label',label);button.innerHTML=emoticonHTMLImage(key,30);button.onclick=()=>toast(label+' · emoticon dipilih');grid.append(button)});
   detail.querySelector('.bbm13-preview-content').append(grid);
  }else if(kind==='ping'){
   const ping=document.createElement('div');ping.className='bbm13-native-ping-preview';ping.innerHTML=pingMessageHTML();detail.querySelector('.bbm13-preview-content').append(ping);
  }
  detail.querySelectorAll('.bbm13-port-row').forEach((row,i)=>{row.setAttribute('role','button');row.setAttribute('tabindex','0');row.setAttribute('aria-pressed','false');const toggle=()=>{row.classList.toggle('selected');row.setAttribute('aria-pressed',row.classList.contains('selected')?'true':'false')};row.addEventListener('click',toggle);row.addEventListener('keydown',e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();toggle()}})});
  const previewInput=detail.querySelector('.bbm13-port-field input');
  detail.querySelector('.bbm13-port-primary').onclick=()=>{const chosen=[...detail.querySelectorAll('.bbm13-port-row.selected')].map(x=>x.innerText.trim());const value=previewInput?.value?.trim();toast(data[4]+' · '+[value,...chosen].filter(Boolean).slice(0,2).join(', ')+' (visual demo; backend deferred)')};
  detail.querySelector('.bbm13-port-secondary').onclick=()=>{if(previewInput)previewInput.value='';detail.querySelectorAll('.bbm13-port-row.selected').forEach(row=>{row.classList.remove('selected');row.setAttribute('aria-pressed','false')});toast('Preview reset')};
  const full=document.createElement('button');full.type='button';full.className='bbm13-port-primary';full.textContent='Open dedicated feature screen';full.onclick=()=>{const map={newGroup:'newGroup',attach:'attach',broadcast:'broadcast',blocked:'blocked',audio:'audio',barcode:'barcode',selectContact:'selectContact',history:'history',status:'status',report:'report',setup:'setup',invite:'invite',group:'group',pictures:'pictures',events:'events',lists:'lists',updates:'updates',admin:'admin',chat:'chat',profile:'profile',settings:'settings',pin:'pin',contacts:'contacts',emoticons:'emoticons',ping:'ping',voice:'voice',location:'location',camera:'camera',legal:'legal',firstLaunch:'firstLaunch',groupInvite:'groupInvite',groupSettings:'groupSettings',imageViewer:'imageViewer',comments:'comments',listItem:'listItem',eventEditor:'eventEditor',contactAdd:'contactAdd',contactRequest:'contactRequest',chatSettings:'chatSettings',notification:'notification',privacy:'privacy',search:'search',transfer:'transfer',profilePicture:'profilePicture',statusHistory:'statusHistory',groupMembers:'groupMembers',divider:'divider',toast:'toast',help:'help'};showBBM2013FeaturePlaceholder(map[kind]||kind)};detail.querySelector('.bbm13-preview-content').append(full);detail.querySelector('[data-back]').onclick=()=>{detail.hidden=true};detail.scrollIntoView({behavior:'smooth',block:'start'})
 }
 back.querySelector('[data-close]').onclick=()=>back.remove();back.addEventListener('click',e=>{if(e.target===back)back.remove()});search.oninput=()=>draw(search.value.trim());document.body.append(back);draw();
}
