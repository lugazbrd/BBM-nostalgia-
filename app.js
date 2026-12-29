const {createClient}=supabase;
const BBM_REMEMBER_KEY='bbm-nostalgia-remember-session';
function rememberSessionEnabled(){try{return localStorage.getItem(BBM_REMEMBER_KEY)!=='false'}catch(error){return true}}
const sessionStorageAdapter={
 getItem:async key=>{try{return (rememberSessionEnabled()?localStorage:sessionStorage).getItem(key)}catch(error){return null}},
 setItem:async(key,value)=>{try{(rememberSessionEnabled()?localStorage:sessionStorage).setItem(key,value);(rememberSessionEnabled()?sessionStorage:localStorage).removeItem(key)}catch(error){}},
 removeItem:async key=>{try{localStorage.removeItem(key);sessionStorage.removeItem(key)}catch(error){}}
};
const sb=createClient(BBM_CONFIG.supabaseUrl,BBM_CONFIG.supabaseAnonKey,{auth:{storage:sessionStorageAdapter,persistSession:true,autoRefreshToken:true,detectSessionInUrl:true}});
const app=document.getElementById('app');
const $=id=>document.getElementById(id);
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
let me=null,profile=null,myPin='',active=null,activeGroup=null,channel=null,friendshipChannel=null,friends=[],recentChats={},groupNames={},tab='chats',emojiOpen=false,privateOffset=0,groupOffset=0;

const BBM_SETTINGS_KEY='bbm-nostalgia-settings';
const BBM_DEFAULT_SETTINGS={
 soundEnabled:true,
 pingSoundEnabled:true,
 pingVibrateEnabled:true,
 browserNotifEnabled:false,
 enterToSend:true,
 saveChatHistory:true,
 contactsLayout:'list',
 chatFontSize:'normal',
 blockedIds:[]
};
function loadSettings(){
 try{
  const raw=JSON.parse(localStorage.getItem(BBM_SETTINGS_KEY)||'{}');
  return {...BBM_DEFAULT_SETTINGS,...(raw&&typeof raw==='object'?raw:{}),blockedIds:Array.isArray(raw?.blockedIds)?raw.blockedIds:[]};
 }catch(error){return {...BBM_DEFAULT_SETTINGS}}
}
let settings=loadSettings();
function saveSettings(patch){
 settings={...settings,...(patch||{})};
 try{localStorage.setItem(BBM_SETTINGS_KEY,JSON.stringify(settings))}catch(error){}
 applyUiSettings();
 return settings;
}
function applyUiSettings(){
 const conv=$('conversation');
 if(conv){conv.classList.remove('chat-font-small','chat-font-normal','chat-font-large');conv.classList.add('chat-font-'+(settings.chatFontSize||'normal'))}
 const list=$('peopleList');
 if(list)list.classList.toggle('contacts-grid',tab==='contacts'&&settings.contactsLayout==='grid');
}
const bbmAudio={msg:null,ping:null};
function playSound(kind='msg'){
 try{
  if(kind==='ping'&&!settings.pingSoundEnabled)return;
  if(kind==='msg'&&!settings.soundEnabled)return;
  const src=kind==='ping'?'./assets/bbm/sounds/beep.ogg':'./assets/bbm/sounds/notification_bbm.wav';
  if(!bbmAudio[kind])bbmAudio[kind]=new Audio(src);
  bbmAudio[kind].currentTime=0;
  bbmAudio[kind].play().catch(()=>{});
 }catch(error){}
}
function triggerPingShake(){
 const shell=document.querySelector('.app-shell');
 if(!shell)return;
 shell.classList.remove('ping-shake');
 void shell.offsetWidth;
 shell.classList.add('ping-shake');
}
function msgStatusIcon(m){
 if(!m||m.sender_id!==me?.id)return '';
 if(m.read_at)return '<img class="apk-icon status-ico" src="./assets/bbm/icons/ic_item_message_read.png" alt="Dibaca">';
 if(m.delivered_at)return '<img class="apk-icon status-ico" src="./assets/bbm/icons/ic_item_message_delivered.png" alt="Terkirim">';
 return '<img class="apk-icon status-ico" src="./assets/bbm/icons/ic_item_message_sent.png" alt="Terkirim">';
}
function buildPinBarcodeHTML(pinText){
 const s=String(pinText||'00000000').toUpperCase();
 let cells='';
 for(let r=0;r<15;r++){
  for(let c=0;c<15;c++){
   const inTL=r<4&&c<4,inTR=r<4&&c>10,inBL=r>10&&c<4;
   let on=false;
   if(inTL||inTR||inBL){
    const lr=r>10?r-11:r,lc=c>10?c-11:c;
    on=lr===0||lr===3||lc===0||lc===3||(lr>=1&&lr<=2&&lc>=1&&lc<=2&&lr===lc);
   }else{
    const ch=s.charCodeAt((r*15+c)%s.length);
    on=((ch*(r+3)+(c+7)*13+r*c)%7)<3;
   }
   cells+='<span class="pin-barcode-cell'+(on?' on':'')+'"></span>';
  }
 }
 return '<div class="pin-barcode-box"><div class="pin-barcode-grid">'+cells+'</div><div class="pin-chip">PIN: '+esc(s)+'</div></div>';
}

// UI preference only; authentication/session data remains managed by Supabase Auth.

// Original BBM-era inspired vector emoticons. These are newly drawn assets, not copied BBM artwork.
const EMOTICONS=[
 ['smile','Senyum'],['grin','Nyengir'],['laugh','Tertawa'],['wink','Kedip'],
 ['love','Jatuh cinta'],['kiss','Cium'],['cool','Keren'],['sad','Sedih'],
 ['cry','Menangis'],['angry','Marah'],['shock','Kaget'],['sick','Sakit'],
 ['tongue','Melet'],['think','Mikir'],['blush','Malu'],['sleep','Tidur'],
 ['thumb','Jempol'],['heart','Hati'],['pray','Berdoa'],['party','Pesta']
];
function emoticonSVG(name,size=30){
 const eyes={wink:'<path d="M12 22q5-5 10 0" fill="none" stroke="#49351f" stroke-width="3" stroke-linecap="round"/>',sleep:'<path d="M10 22q4-4 8 0M24 22q4-4 8 0" fill="none" stroke="#49351f" stroke-width="3" stroke-linecap="round"/>',cool:'<rect x="5" y="17" width="15" height="9" rx="3" fill="#273b50" stroke="#49351f" stroke-width="1.5"/><rect x="23" y="17" width="15" height="9" rx="3" fill="#273b50" stroke="#49351f" stroke-width="1.5"/><path d="M20 20h3" stroke="#49351f" stroke-width="2"/>',angry:'<path d="m7 15 11 4m-11-4 9-2m8 6 11-4m-11 4 9-2" stroke="#49351f" stroke-width="3" stroke-linecap="round"/>',sad:'<path d="m8 18 9 2m7-2 9-2" stroke="#49351f" stroke-width="2.5" stroke-linecap="round"/>',cry:'<path d="M12 24q-4 8 1 10" fill="#55b9ed" stroke="#348dc2"/><path d="M29 24q-4 8 1 10" fill="#55b9ed" stroke="#348dc2"/>'};
 const mouth={smile:'<path d="M12 27q8 11 17 0" fill="none" stroke="#713b25" stroke-width="3" stroke-linecap="round"/>',grin:'<path d="M10 25q10 17 21 0z" fill="#fff" stroke="#713b25" stroke-width="2.5"/>',laugh:'<ellipse cx="21" cy="28" rx="9" ry="7" fill="#743d32"/>',wink:'<path d="M12 27q9 10 18 0" fill="none" stroke="#713b25" stroke-width="3" stroke-linecap="round"/>',love:'<path d="M12 27q9 12 18 0" fill="none" stroke="#713b25" stroke-width="3" stroke-linecap="round"/>',kiss:'<path d="M17 27q5-5 10 0-5 8-10 0" fill="#bd5140"/>',cool:'<path d="M15 29h13" stroke="#713b25" stroke-width="3" stroke-linecap="round"/>',sad:'<path d="M12 32q9-10 18 0" fill="none" stroke="#713b25" stroke-width="3" stroke-linecap="round"/>',cry:'<path d="M12 32q9-10 18 0" fill="none" stroke="#713b25" stroke-width="3" stroke-linecap="round"/>',angry:'<path d="M13 31q8-8 16 0" fill="none" stroke="#713b25" stroke-width="3" stroke-linecap="round"/>',shock:'<ellipse cx="21" cy="29" rx="4" ry="6" fill="#713b25"/>',sick:'<path d="M13 30q8-3 16 0" stroke="#713b25" stroke-width="3" stroke-linecap="round"/>',tongue:'<path d="M12 26q9 10 18 0" fill="#fff" stroke="#713b25" stroke-width="2"/><path d="M21 31v5q7 3 8-4" fill="#ed7184" stroke="#a94358"/>',think:'<path d="M13 30q8-6 16 0" fill="none" stroke="#713b25" stroke-width="3" stroke-linecap="round"/>',blush:'<path d="M14 29q7 8 14 0" fill="none" stroke="#713b25" stroke-width="2.5"/>',sleep:'<path d="M13 30q8 5 16 0" fill="none" stroke="#713b25" stroke-width="3" stroke-linecap="round"/>',thumb:'<path d="M13 29h16" stroke="#713b25" stroke-width="3" stroke-linecap="round"/>',heart:'<path d="M21 34 10 24q-5-8 3-10 5-1 8 5 3-6 8-5 8 2 3 10z" fill="#e94e62"/>',pray:'<path d="M13 30q8 5 16 0" fill="none" stroke="#713b25" stroke-width="3"/>',party:'<path d="M12 29q9 12 18 0" fill="none" stroke="#713b25" stroke-width="3"/>'};
 let eyesMarkup=eyes[name]||'<ellipse cx="14" cy="20" rx="2.5" ry="3.5" fill="#49351f"/><ellipse cx="28" cy="20" rx="2.5" ry="3.5" fill="#49351f"/>';
 if(name==='love')eyesMarkup='<path d="M8 18q-1-5 4-5 3 0 5 4 2-4 5-4 5 0 4 5l-9 9z" fill="#e94e62"/><path d="M25 18q-1-5 4-5 3 0 5 4 2-4 5-4 5 0 4 5l-9 9z" fill="#e94e62"/>';
 if(name==='shock')eyesMarkup='<ellipse cx="14" cy="20" rx="4" ry="5" fill="#fff" stroke="#49351f" stroke-width="2"/><ellipse cx="28" cy="20" rx="4" ry="5" fill="#fff" stroke="#49351f" stroke-width="2"/><circle cx="14" cy="21" r="2" fill="#49351f"/><circle cx="28" cy="21" r="2" fill="#49351f"/>';
 if(name==='tongue'||name==='sick'||name==='thumb'||name==='party')eyesMarkup='<ellipse cx="14" cy="20" rx="2.5" ry="3.5" fill="#49351f"/><ellipse cx="28" cy="20" rx="2.5" ry="3.5" fill="#49351f"/>';
 let extras=name==='blush'?'<ellipse cx="8" cy="28" rx="5" ry="2.5" fill="#ef9a86" opacity=".8"/><ellipse cx="34" cy="28" rx="5" ry="2.5" fill="#ef9a86" opacity=".8"/>':name==='party'?'<path d="m8 8 5 7-8-1zm25-3 3 9 5-7z" fill="#ed6b77"/>':name==='sick'?'<path d="M5 9q6-6 12 0m10 0q6-6 12 0" fill="none" stroke="#69a75a" stroke-width="3"/>':name==='thumb'?'<path d="M34 31q-1-8 3-14 3-4 5 0 1 3-2 8l-1 9q-1 5-6 5H24q-4 0-5-4l-2-8q0-3 3-3l5 4z" fill="#f4c542" stroke="#9d742d" stroke-width="1.5"/>':'';
 return '<svg class="bbm-emot" width="'+size+'" height="'+size+'" viewBox="0 0 42 42" role="img" aria-label="'+(EMOTICONS.find(x=>x[0]===name)?.[1]||name)+'"><defs><radialGradient id="g-'+name+'" cx="32%" cy="25%"><stop stop-color="#fff9a9"/><stop offset=".55" stop-color="#ffdf48"/><stop offset="1" stop-color="#e9a91d"/></radialGradient></defs><circle cx="21" cy="21" r="19" fill="url(#g-'+name+')" stroke="#bd861c" stroke-width="1.5"/><path d="M8 12q7-9 17-7" fill="none" stroke="#fff8c9" stroke-width="2" opacity=".8"/>'+eyesMarkup+ (mouth[name]||mouth.smile)+extras+'</svg>';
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
function composerText(root=$('messageInput')){
 if(!root)return '';
 const read=node=>{
  if(node.nodeType===Node.TEXT_NODE)return node.nodeValue||'';
  if(node.nodeType!==Node.ELEMENT_NODE)return '';
  if(node.dataset?.emot)return '[bbm:'+node.dataset.emot+']';
  if(node.tagName==='BR')return '\n';
  return [...node.childNodes].map(read).join('');
 };
 return [...root.childNodes].map(read).join('');
}
function appendComposerText(root,value){
 const re=/\[bbm:([a-z]+)\]/g;let last=0,match;
 while((match=re.exec(String(value||'')))){
  if(match.index>last)root.append(document.createTextNode(value.slice(last,match.index)));
  const item=EMOTICONS.find(x=>x[0]===match[1]);
  if(item){const span=document.createElement('span');span.className='composer-emot';span.dataset.emot=item[0];span.contentEditable='false';span.innerHTML=emoticonSVG(item[0],22);root.append(span)}
  else root.append(document.createTextNode(match[0]));
  last=re.lastIndex;
 }
 if(last<String(value||'').length)root.append(document.createTextNode(String(value||'').slice(last)));
}
function setComposerText(value){const input=$('messageInput');if(!input)return;input.replaceChildren();appendComposerText(input,String(value||''))}
function insertComposerText(value){
 const input=$('messageInput');if(!input)return;input.focus();
 const selection=window.getSelection();let range=selection&&selection.rangeCount?selection.getRangeAt(0):null;
 if(!range||!input.contains(range.commonAncestorContainer)){range=document.createRange();range.selectNodeContents(input);range.collapse(false)}
 range.deleteContents();const holder=document.createElement('div');appendComposerText(holder,String(value||''));const nodes=[...holder.childNodes];const fragment=document.createDocumentFragment();nodes.forEach(node=>fragment.append(node));range.insertNode(fragment);
 const last=nodes[nodes.length-1];if(last){range.setStartAfter(last);range.collapse(true);selection.removeAllRanges();selection.addRange(range)}
}
function renderEmojiPicker(mode='emoticons'){
 const panel=$('emojiPanel');if(!panel)return;
 const emoticonButtons=EMOTICONS.map(([key,label])=>'<button type="button" data-emot="'+key+'" title="'+label+'">'+emoticonSVG(key,32)+'</button>').join('');
 const autotextGroups=AUTOTEXT.map(([category,items])=>'<section class="autotext-category"><strong>'+category+'</strong><div class="autotext-grid">'+items.map(value=>'<button type="button" class="autotext-item" data-autotext="'+encodeURIComponent(value)+'" title="Masukkan '+esc(value)+'">'+esc(value)+'</button>').join('')+'</div></section>').join('');
 panel.innerHTML='<div class="emoji-modebar"><button type="button" data-picker-mode="emoticons" class="'+(mode==='emoticons'?'active':'')+'">Emotikon gambar</button><button type="button" data-picker-mode="autotext" class="'+(mode==='autotext'?'active':'')+'">AutoText klasik</button></div><div class="emoji-picker-content">'+(mode==='emoticons'?'<div class="emoticon-grid">'+emoticonButtons+'</div>':autotextGroups)+'</div>';
 panel.querySelectorAll('[data-picker-mode]').forEach(button=>button.onclick=()=>renderEmojiPicker(button.dataset.pickerMode));
 panel.querySelectorAll('[data-emot]').forEach(button=>button.onclick=()=>insertComposerText('[bbm:'+button.dataset.emot+']'));
 panel.querySelectorAll('[data-autotext]').forEach(button=>button.onclick=()=>insertComposerText(decodeURIComponent(button.dataset.autotext)));
}
function renderEmoticonText(node,value){
 const re=/\[bbm:([a-z]+)\]/g;let last=0,match;
 while((match=re.exec(String(value||'')))){if(match.index>last)node.append(document.createTextNode(value.slice(last,match.index)));const item=EMOTICONS.find(x=>x[0]===match[1]);if(item){const span=document.createElement('span');span.className='inline-emot';span.innerHTML=emoticonSVG(item[0],26);node.append(span)}else node.append(document.createTextNode(match[0]));last=re.lastIndex}
 if(last<String(value||'').length)node.append(document.createTextNode(String(value||'').slice(last)));
}
function emoticonHTML(value,size=16){
 const re=/\[bbm:([a-z]+)\]/g;let last=0,match,out='';
 while((match=re.exec(String(value||'')))){
  if(match.index>last)out+=esc(value.slice(last,match.index));
  const item=EMOTICONS.find(x=>x[0]===match[1]);
  out+=item?'<span class="preview-emot">'+emoticonSVG(item[0],size)+'</span>':esc(match[0]);last=re.lastIndex;
 }
 if(last<String(value||'').length)out+=esc(String(value||'').slice(last));
 return out;
}
function toast(s){const n=document.createElement('div');n.className='toast';n.textContent=s;document.body.append(n);setTimeout(()=>n.remove(),2600)}
function avatar(name,url=''){return url?'<img src="'+esc(url)+'" alt="Foto profil" loading="lazy">':esc((name||'?').trim().charAt(0).toUpperCase())}
let passwordRecoveryMode=false;
function isPasswordRecoveryRoute(){
 const query=new URLSearchParams(window.location.search);
 const hash=new URLSearchParams(window.location.hash.replace(/^#/,''));
 return query.get('reset')==='1'||hash.get('type')==='recovery';
}
async function start(){
 try{
  const {data,error}=await sb.auth.getSession();if(error)throw error;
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
 app.innerHTML=`<main class="auth-wrap"><section class="auth"><div class="logo">🔐</div><h1>Atur password baru</h1><p>Buat password baru untuk akun BBM Nostalgia.</p><form id="resetPasswordForm"><input id="newPassword" type="password" placeholder="Password baru (min. 6 karakter)" minlength="6" autocomplete="new-password" required><input id="confirmPassword" type="password" placeholder="Ulangi password baru" minlength="6" autocomplete="new-password" required><button class="primary" type="submit" id="saveNewPassword">Simpan password</button></form><small id="resetNote">Gunakan password unik yang tidak dipakai di akun lain.</small></section></main>`;
 $('resetPasswordForm').onsubmit=async event=>{
  event.preventDefault();
  const password=$('newPassword').value,confirmPassword=$('confirmPassword').value,note=$('resetNote'),button=$('saveNewPassword');
  if(password.length<6){note.textContent='Password minimal 6 karakter.';return}
  if(password!==confirmPassword){note.textContent='Kedua password belum sama.';return}
  button.disabled=true;button.textContent='Menyimpan…';
  try{
   const {data,error}=await sb.auth.updateUser({password});
   if(error)throw error;
   me=data.user;passwordRecoveryMode=false;history.replaceState({},document.title,window.location.pathname);note.textContent='Password berhasil diperbarui. Membuka BBM Nostalgia…';
   await renderHome();
  }catch(error){note.textContent='Gagal memperbarui password: '+(error?.message||'Tautan mungkin kedaluwarsa. Minta tautan reset baru.');button.disabled=false;button.textContent='Simpan password'}
 };
}
function setRememberSessionPreference(enabled){
 try{
  const remember=Boolean(enabled);
  localStorage.setItem(BBM_REMEMBER_KEY,String(remember));
  const keys=[...new Set([...Object.keys(localStorage),...Object.keys(sessionStorage)].filter(key=>key.startsWith('sb-')&&key.endsWith('-auth-token')))];
  keys.forEach(key=>{
   const source=remember?sessionStorage:localStorage;
   const target=remember?localStorage:sessionStorage;
   const value=source.getItem(key);
   if(value!==null)target.setItem(key,value);
   source.removeItem(key);
  });
  return true;
 }catch(error){return false}
}
function settingsDialog(){
 const blockedCount=(settings.blockedIds||[]).length;
 const html=`<div class="modal-back" id="settingsModal"><div class="modal settings-modal" role="dialog" aria-modal="true" aria-label="Pengaturan BBM">
  <div class="settings-head"><h3>⚙ Pengaturan BBM</h3><button type="button" class="icon-btn" id="closeSettingsTop" title="Tutup" style="color:#fff">✕</button></div>
  <div class="settings-body">
   <div class="settings-section-title">Profil &amp; PIN BBM</div>
   <button type="button" class="settings-btn-row" id="setEditProfileBtn"><span class="settings-row-text"><strong>${esc(profile?.display_name||me?.email||'Pengguna')}</strong><small>PIN: ${esc(myPin||'Belum aktif')} · Ketuk untuk edit profil, foto &amp; pesan pribadi</small></span><span>›</span></button>
   <button type="button" class="settings-btn-row" id="setCopyPinBtn"><span class="settings-row-text"><strong>Salin PIN BBM</strong><small>Bagikan PIN untuk menambah kontak baru</small></span><span class="pin-chip">${esc(myPin||'—')}</span></button>

   <div class="settings-section-title">Tampilan &amp; Kontak</div>
   <label class="settings-row"><span class="settings-row-text"><strong>Tata letak kontak</strong><small>Sesuai pengaturan Contacts Layout di BBM asli</small></span><select id="settingContactsLayout"><option value="list">Daftar</option><option value="grid">Grid</option></select></label>
   <label class="settings-row"><span class="settings-row-text"><strong>Ukuran teks obrolan</strong><small>Terapkan langsung pada percakapan</small></span><select id="settingChatFont"><option value="small">Kecil</option><option value="normal">Normal</option><option value="large">Besar</option></select></label>

   <div class="settings-section-title">Obrolan &amp; Riwayat</div>
   <label class="settings-row"><span class="settings-row-text"><strong>Kirim dengan tombol Enter</strong><small>Matikan jika ingin Enter membuat baris baru</small></span><input id="settingEnterSend" type="checkbox"></label>
   <label class="settings-row"><span class="settings-row-text"><strong>Simpan riwayat obrolan</strong><small>Simpan percakapan di tampilan perangkat ini</small></span><input id="settingSaveHistory" type="checkbox"></label>
   <button type="button" class="settings-btn-row danger" id="setClearHistoryBtn"><span class="settings-row-text"><strong>Hapus tampilan riwayat chat</strong><small>Bersihkan daftar pesan yang sedang terbuka</small></span><span>›</span></button>

   <div class="settings-section-title">Notifikasi &amp; Suara</div>
   <label class="settings-row"><span class="settings-row-text"><strong>Suara notifikasi BBM</strong><small>Gunakan nada klasik notification_bbm.wav</small></span><input id="settingSoundEnabled" type="checkbox"></label>
   <label class="settings-row"><span class="settings-row-text"><strong>Suara Ping!!!</strong><small>Putar beep.ogg saat menerima atau mengirim Ping</small></span><input id="settingPingSound" type="checkbox"></label>
   <label class="settings-row"><span class="settings-row-text"><strong>Getar saat Ping!!!</strong><small>Getarkan perangkat bila didukung browser</small></span><input id="settingPingVibrate" type="checkbox"></label>
   <label class="settings-row"><span class="settings-row-text"><strong>Notifikasi browser</strong><small>Tampilkan pemberitahuan saat tab di latar</small></span><input id="settingBrowserNotif" type="checkbox"></label>
   <button type="button" class="settings-btn-row" id="setTestSoundBtn"><span class="settings-row-text"><strong>Uji suara BBM</strong><small>Dengarkan nada pesan &amp; Ping asli dari APK</small></span><span>♪</span></button>

   <div class="settings-section-title">Privasi &amp; Keamanan</div>
   <label class="settings-row"><span class="settings-row-text"><strong>Ingat sesi login</strong><small>Simpan sesi di browser ini. Matikan pada perangkat umum.</small></span><input id="settingRememberSession" type="checkbox"></label>
   <button type="button" class="settings-btn-row" id="setBlockedBtn"><span class="settings-row-text"><strong>Kontak diblokir</strong><small>${blockedCount?blockedCount+' kontak dalam daftar blokir':'Belum ada kontak diblokir'}</small></span><span>›</span></button>

   <div class="settings-section-title">Tentang</div>
   <div class="settings-row" style="cursor:default"><span class="settings-row-text"><strong>BBM Nostalgia (Port 2013 APK)</strong><small>Independen · Pembuat: Lugas Firdaus · Target biaya Rp0</small></span></div>
  </div>
  <div class="settings-foot"><small id="settingsNote">Tersimpan otomatis di perangkat ini.</small><button class="primary" id="closeSettings">Tutup</button></div>
 </div></div>`;
 document.body.insertAdjacentHTML('beforeend',html);
 const note=msg=>{const n=$('settingsNote');if(n)n.textContent=msg};
 $('settingContactsLayout').value=settings.contactsLayout||'list';
 $('settingChatFont').value=settings.chatFontSize||'normal';
 $('settingEnterSend').checked=settings.enterToSend!==false;
 $('settingSaveHistory').checked=settings.saveChatHistory!==false;
 $('settingSoundEnabled').checked=settings.soundEnabled!==false;
 $('settingPingSound').checked=settings.pingSoundEnabled!==false;
 $('settingPingVibrate').checked=settings.pingVibrateEnabled!==false;
 $('settingBrowserNotif').checked=Boolean(settings.browserNotifEnabled);
 $('settingRememberSession').checked=rememberSessionEnabled();

 $('settingContactsLayout').onchange=e=>{saveSettings({contactsLayout:e.target.value});if(tab==='contacts')renderPeople();note('Tata letak kontak diperbarui.')};
 $('settingChatFont').onchange=e=>{saveSettings({chatFontSize:e.target.value});note('Ukuran teks obrolan diperbarui.')};
 $('settingEnterSend').onchange=e=>{saveSettings({enterToSend:e.target.checked});note(e.target.checked?'Enter akan mengirim pesan.':'Enter membuat baris baru.')};
 $('settingSaveHistory').onchange=e=>{saveSettings({saveChatHistory:e.target.checked});note(e.target.checked?'Riwayat chat disimpan.':'Riwayat chat tidak disimpan lokal.')};
 $('settingSoundEnabled').onchange=e=>{saveSettings({soundEnabled:e.target.checked});note(e.target.checked?'Suara BBM aktif.':'Suara BBM nonaktif.')};
 $('settingPingSound').onchange=e=>{saveSettings({pingSoundEnabled:e.target.checked});note(e.target.checked?'Suara Ping aktif.':'Suara Ping nonaktif.')};
 $('settingPingVibrate').onchange=e=>{saveSettings({pingVibrateEnabled:e.target.checked});note(e.target.checked?'Getar Ping aktif.':'Getar Ping nonaktif.')};
 $('settingBrowserNotif').onchange=async e=>{
  if(e.target.checked&&typeof Notification!=='undefined'&&Notification.permission==='default'){
   const perm=await Notification.requestPermission().catch(()=>'denied');
   if(perm!=='granted'){e.target.checked=false;saveSettings({browserNotifEnabled:false});note('Izin notifikasi browser ditolak.');return}
  }
  saveSettings({browserNotifEnabled:e.target.checked});
  note(e.target.checked?'Notifikasi browser diaktifkan.':'Notifikasi browser dimatikan.');
 };
 $('settingRememberSession').onchange=()=>{const ok=setRememberSessionPreference($('settingRememberSession').checked);note(ok?($('settingRememberSession').checked?'Sesi akan disimpan di browser ini.':'Sesi hanya disimpan sementara di tab ini.'):'Browser tidak mengizinkan perubahan penyimpanan sesi.')};
 $('setEditProfileBtn').onclick=()=>{$('settingsModal').remove();editProfile()};
 $('setCopyPinBtn').onclick=async()=>{
  if(!myPin){toast('PIN belum tersedia.');return}
  try{await navigator.clipboard.writeText(myPin);toast('PIN '+myPin+' disalin')}catch{prompt('Salin PIN BBM:',myPin)}
 };
 $('setTestSoundBtn').onclick=()=>{playSound('msg');setTimeout(()=>playSound('ping'),650);note('Memutar notification_bbm.wav & beep.ogg…')};
 $('setClearHistoryBtn').onclick=()=>{const c=$('conversation');if(c)c.innerHTML='<div class="welcome"><strong>Riwayat dibersihkan</strong><span>Tampilan percakapan saat ini sudah dikosongkan.</span></div>';toast('Tampilan riwayat dibersihkan');note('Tampilan chat dibersihkan.')};
 $('setBlockedBtn').onclick=()=>{$('settingsModal').remove();blockedContactsDialog()};
 const close=()=>$('settingsModal').remove();
 $('closeSettings').onclick=close;
 $('closeSettingsTop').onclick=close;
 $('settingsModal').onclick=e=>{if(e.target.id==='settingsModal')close()};
}
function blockedContactsDialog(){
 const list=settings.blockedIds||[];
 const rows=list.length?list.map(id=>{
  const f=friends.find(x=>x.id===id);
  return '<div class="settings-row"><span class="settings-row-text"><strong>'+esc(f?.display_name||id)+'</strong><small>Diblokir secara lokal</small></span><button type="button" class="accept-btn" data-unblock="'+esc(id)+'">Buka</button></div>';
 }).join(''):'<div class="empty-list">Tidak ada kontak yang diblokir.</div>';
 document.body.insertAdjacentHTML('beforeend','<div class="modal-back" id="blockedModal"><div class="modal settings-modal"><div class="settings-head"><h3>Kontak Diblokir</h3><button type="button" class="icon-btn" id="closeBlockedTop" style="color:#fff">✕</button></div><div class="settings-body">'+rows+'</div><div class="settings-foot"><small>'+list.length+' kontak</small><button class="primary" id="closeBlocked">Tutup</button></div></div></div>');
 document.querySelectorAll('[data-unblock]').forEach(btn=>btn.onclick=()=>{
  saveSettings({blockedIds:(settings.blockedIds||[]).filter(x=>x!==btn.dataset.unblock)});
  toast('Kontak dibuka dari blokir');$('blockedModal').remove();blockedContactsDialog();
 });
 const close=()=>$('blockedModal').remove();
 $('closeBlocked').onclick=close;$('closeBlockedTop').onclick=close;
 $('blockedModal').onclick=e=>{if(e.target.id==='blockedModal')close()};
}
function renderAuth(){app.innerHTML=`<main class="auth-wrap"><section class="auth"><div class="auth-brand"><img class="bm-mark auth-mark bbm-original-logo" src="./icons/bbm-nostalgia.svg" alt="Logo BBM Nostalgia"><div class="auth-brand-name">BBM Nostalgia</div><div class="auth-tagline">Balik ke obrolan klasik</div></div><div class="auth-panel"><div class="auth-panel-title">Masuk ke BBM Nostalgia</div><form id="authForm"><input id="email" type="email" placeholder="Email" autocomplete="email" required><input id="password" type="password" placeholder="Password" minlength="6" autocomplete="current-password" required><label class="remember-session"><input id="rememberSession" type="checkbox" checked><span><strong>Ingat sesi login</strong><small>Jangan aktifkan di perangkat umum</small></span></label><button class="primary" type="submit" id="signInBtn">Masuk</button><button class="auth-link" type="button" id="forgotPasswordBtn">Lupa password?</button><div class="auth-register"><span>Belum punya akun?</span><button type="button" id="signUpBtn">Daftar sekarang</button></div></form></div><small id="authNote" role="status" aria-live="polite">Gunakan email aktif dan password minimal 6 karakter.</small><div class="auth-footer"><button type="button" class="auth-link" data-legal="about">Tentang</button><button type="button" class="auth-link" data-legal="terms">Syarat &amp; Ketentuan</button><button type="button" class="auth-link" data-legal="privacy">Kebijakan Privasi</button><div>BBM Nostalgia independen · Tidak berafiliasi dengan BlackBerry</div><div>Created by Lugas Firdaus</div></div></section></main>`;
const rememberBox=$('rememberSession');if(rememberBox){rememberBox.checked=rememberSessionEnabled();rememberBox.onchange=()=>{setRememberSessionPreference(rememberBox.checked);$('authNote').textContent=rememberBox.checked?'Sesi login akan disimpan di perangkat ini.':'Sesi login hanya disimpan sementara di tab/peramban ini.'}}

document.querySelectorAll('[data-legal]').forEach(button=>button.onclick=()=>{const pages={about:['Tentang BBM Nostalgia','BBM Nostalgia adalah proyek komunitas independen untuk menghadirkan pengalaman obrolan bergaya klasik melalui web. BBM Nostalgia bukan produk resmi BlackBerry dan tidak berafiliasi dengan BlackBerry Limited.'],terms:['Syarat & Ketentuan','Dengan menggunakan BBM Nostalgia, Anda setuju untuk: (1) menggunakan layanan secara sah dan tidak mengganggu pengguna lain; (2) tidak mengirim spam, ancaman, konten ilegal, atau menyalahgunakan fitur; (3) menjaga kerahasiaan kata sandi dan akses akun; (4) memahami bahwa layanan masih dikembangkan dan dapat mengalami gangguan, perubahan, atau kehilangan data; (5) tidak menganggap BBM Nostalgia sebagai layanan resmi BlackBerry. Pengelola dapat membatasi akses bila terjadi penyalahgunaan. Gunakan layanan atas risiko Anda sendiri dan jangan mengirim informasi sangat sensitif. Ketentuan ini dapat diperbarui seiring pengembangan.'],privacy:['Kebijakan Privasi','BBM Nostalgia memproses informasi yang diperlukan untuk akun dan fungsi chat, seperti email akun, profil, PIN, daftar kontak/relasi, pesan, serta file yang Anda kirim. Autentikasi dan penyimpanan data menggunakan layanan Supabase yang dikonfigurasi aplikasi. Data digunakan untuk menyediakan fitur, keamanan, dan pemeliharaan layanan; jangan mengirim data sensitif. Pesan dan data profil dapat terlihat oleh penerima atau anggota grup yang dituju. Kami tidak menjanjikan layanan bebas risiko atau ketersediaan tanpa gangguan. Untuk permintaan terkait akun atau data, hubungi pengelola proyek. Kebijakan ini dapat diperbarui saat fitur dan infrastruktur berubah.']};const page=pages[button.dataset.legal];if(!page)return;const back=document.createElement('div');back.className='modal-back';back.innerHTML='<section class="modal legal-modal" role="dialog" aria-modal="true" aria-labelledby="legalTitle"><h3 id="legalTitle">'+page[0]+'</h3><p>'+page[1]+'</p><button type="button" class="primary" data-legal-close>Tutup</button></section>';back.onclick=e=>{if(e.target===back||e.target.closest('[data-legal-close]'))back.remove()};document.body.append(back)});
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
async function renderHome(){const {data}=await sb.from('profiles').select('display_name,is_verified,status,avatar_url,status_text').eq('id',me.id).maybeSingle();profile=data||{};const myAvatarResult=profile.avatar_url?await sb.storage.from('profile-avatars').createSignedUrl(profile.avatar_url,3600):{data:null};const myAvatarUrl=myAvatarResult.data?.signedUrl||'';profile.avatar_signed_url=myAvatarUrl;const pinResult=await sb.rpc('get_my_bbm_pin');myPin=pinResult.error?'':(pinResult.data||'');const name=profile.display_name||me.email||'Pengguna';const presence=profile.status==='Busy'?'Sibuk':'Tersedia';const verified=profile.is_verified?'<span class="verified" title="Pemilik BBM Nostalgia">✓</span>':'';app.innerHTML=`<div class="app-shell"><header class="topbar"><div class="brand"><img class="bm-mark" src="./assets/bbm/icons/ic_launcher.png" alt="BBM"><span>BBM Nostalgia</span></div><div class="top-spacer"></div><span class="account-chip">${esc(name)}</span><button class="icon-btn" id="menuBtn" title="Menu"><img class="apk-icon" src="./assets/bbm/icons/ic_tab_taboverflow.png" alt="Menu"></button></header><nav class="main-tabs"><button class="tab active" data-tab="chats"><span class="tab-icon"><img src="./assets/bbm/icons/ic_tab_chats.png" alt=""></span>OBROLAN</button><button class="tab" data-tab="contacts"><span class="tab-icon"><img src="./assets/bbm/icons/ic_tab_contacts.png" alt=""></span>KONTAK</button><button class="tab" data-tab="groups"><span class="tab-icon"><img src="./assets/bbm/icons/ic_tab_groups.png" alt=""></span>GRUP</button><button class="tab" data-tab="feeds"><span class="tab-icon"><img src="./assets/bbm/icons/ic_tab_updates.png" alt=""></span>UPDATE</button><button class="tab" data-tab="invites"><span class="tab-icon"><img src="./assets/bbm/icons/ic_tab_invites.png" alt=""></span>UNDANGAN</button></nav><main class="workspace" id="workspace"><aside class="sidebar"><div class="self-card" id="selfCard"><div class="avatar">${avatar(name,myAvatarUrl)}</div><div class="self-info"><strong>${esc(name)} ${verified}</strong><div class="status ${presence==='Sibuk'?'busy':''}">${esc(presence)} · PIN ${esc(myPin||'Belum aktif')}</div>${profile.status_text?'<div class="personal-message">'+esc(profile.status_text)+'</div>':''}</div><button class="icon-btn" id="profileBtn" title="Profil & PIN"><img class="apk-icon sm" src="./assets/bbm/icons/ic_navigationbar_profile.png" alt="Profil"></button></div><div class="searchbox"><input id="filter" placeholder="Cari kontak atau percakapan…"></div><div class="list-heading" id="listHeading">OBROLAN TERBARU</div><div class="people-list" id="peopleList"><div class="empty-list">Memuat kontak…</div></div></aside><section class="chat-panel"><div class="chat-head" id="chatHead"><div class="welcome"><strong>BBM Nostalgia</strong><small>Pilih kontak untuk memulai obrolan</small></div></div><div class="conversation chat-font-${esc(settings.chatFontSize||'normal')}" id="conversation"><div class="welcome"><div class="welcome-icon"><img src="./assets/bbm/icons/ic_launcher.png" alt="" style="width:52px;height:52px;opacity:.5"></div><strong>Ayo mulai obrolan</strong><span>Obrolan klasik dimulai dari sini.</span></div></div><div class="composer" id="composer" hidden><button id="emojiToggle" title="Emoticon"><img class="apk-icon" src="./assets/bbm/icons/emoticon_button.png" alt="Emotikon"></button><button id="attachBtn" title="Kirim file"><img class="apk-icon" src="./assets/bbm/icons/chat_attachment_button.png" alt="Lampiran"></button><input id="fileInput" type="file" hidden accept="image/*,.pdf,.txt,.zip,.mp3,.ogg,.webm"><div id="messageInput" class="composer-input" contenteditable="true" role="textbox" aria-label="Ketik pesan" aria-multiline="false" data-placeholder="Ketik pesan…"></div><button id="pingBtn" title="Kirim Ping!!!"><img class="apk-icon" src="./assets/bbm/icons/ic_overflow_ping.png" alt="Ping"></button><button class="send-btn" id="sendBtn">KIRIM</button></div><div class="emoji-panel" id="emojiPanel" hidden></div></section></main></div>`;
document.querySelectorAll('[data-tab]').forEach(button=>button.onclick=()=>switchTab(button.dataset.tab));$('menuBtn').onclick=showMenu;$('profileBtn').onclick=editProfile;$('selfCard').onclick=e=>{if(e.target.closest('#profileBtn'))return;editProfile()};$('filter').oninput=renderPeople;$('sendBtn').onclick=sendMsg;document.getElementById('messageInput').oninput=()=>{const input=$('messageInput');let value=composerText(input);if(value.length>4000){value=value.slice(0,4000);setComposerText(value)}else if(/\[bbm:[a-z]+\]/.test(value)){setComposerText(value)}};$('messageInput').onkeydown=e=>{if(e.key==='Enter'){if(settings.enterToSend===false&&!e.ctrlKey&&!e.metaKey)return;e.preventDefault();if(e.shiftKey)insertComposerText('\n');else tab==='groups'&&activeGroup?sendGroupMsg():sendMsg()}};$('emojiToggle').onclick=()=>{emojiOpen=!emojiOpen;$('emojiPanel').hidden=!emojiOpen};$('pingBtn').onclick=sendPing;$('attachBtn').onclick=()=>{if(!active||activeGroup){toast('Lampiran saat ini tersedia di chat pribadi.');return}$('fileInput').click()};$('fileInput').onchange=uploadAttachment;renderEmojiPicker();applyUiSettings();
if(friendshipChannel)sb.removeChannel(friendshipChannel);
friendshipChannel=sb.channel('friendships-'+me.id).on('postgres_changes',{event:'*',schema:'public',table:'friendships'},payload=>{
 const row=payload.new||payload.old;
 if(row&&(row.user_id===me.id||row.friend_id===me.id))loadFriends();
}).subscribe();
await loadFriends()}
async function switchTab(t){tab=t;activeGroup=null;active=null;$('workspace').classList.remove('chat-open');if(channel){sb.removeChannel(channel);channel=null}document.querySelectorAll('[data-tab]').forEach(b=>b.classList.toggle('active',b.dataset.tab===t));$('listHeading').textContent=({chats:'OBROLAN TERBARU',contacts:'KONTAK',feeds:'PEMBARUAN',groups:'GRUP CHAT',invites:'UNDANGAN MASUK & TERKIRIM'})[t];$('composer').hidden=true;$('chatHead').innerHTML='<div class="welcome"><strong>BBM Nostalgia</strong><small>Pilih obrolan</small></div>';applyUiSettings();if(t==='feeds'){await loadFeed();return}if(t==='groups'){await loadGroups();return}renderPeople()}
async function loadFriends(){const {data,error}=await sb.from('friendships').select('id,user_id,friend_id,status').or('user_id.eq.'+me.id+',friend_id.eq.'+me.id);if(error){$('peopleList').innerHTML='<div class="empty-list">Database belum siap. Jalankan migrasi Supabase terlebih dahulu.</div>';return}const ids=[...new Set((data||[]).map(x=>x.user_id===me.id?x.friend_id:x.user_id).filter(x=>x&&x!==me.id))];if(!ids.length){friends=[];await loadRecentChats();if(['chats','contacts','invites'].includes(tab))renderPeople();return}const p=await sb.from('profiles').select('id,display_name,avatar_url,status,status_text,is_verified').in('id',ids);if(p.error){friends=[];if(['chats','contacts','invites'].includes(tab))$('peopleList').innerHTML='<div class="empty-list">Profil kontak gagal dimuat: '+esc(p.error.message)+'</div>';return}friends=await Promise.all((p.data||[]).map(async x=>{const link=(data||[]).find(f=>f.user_id===x.id||f.friend_id===x.id);const image=x.avatar_url?await sb.storage.from('profile-avatars').createSignedUrl(x.avatar_url,3600):{data:null};return {...x,presence:x.status,avatar_signed_url:image.data?.signedUrl||'',status:link?.status||'friend',request_id:link?.id,incoming:link?.friend_id===me.id}}));await loadRecentChats();if(['chats','contacts','invites'].includes(tab))renderPeople()}
async function loadRecentChats(){recentChats={};const {data,error}=await sb.from('messages').select('sender_id,recipient_id,body,created_at,read_at,retracted_at,attachment_name').or('sender_id.eq.'+me.id+',recipient_id.eq.'+me.id).order('created_at',{ascending:false}).limit(500);if(error)return;(data||[]).forEach(m=>{const id=m.sender_id===me.id?m.recipient_id:m.sender_id;if(!recentChats[id])recentChats[id]={message:m,unread:0};if(m.recipient_id===me.id&&!m.read_at&&!m.retracted_at)recentChats[id].unread++})}
function chatTime(value){if(!value)return '';const d=new Date(value),now=new Date();return d.toDateString()===now.toDateString()?d.toLocaleTimeString('id-ID',{hour:'2-digit',minute:'2-digit'}):d.toLocaleDateString('id-ID',{day:'2-digit',month:'short'})}
async function refreshChatList(){await loadRecentChats();if(tab==='chats'&&$('peopleList'))renderPeople()}
async function loadFeed(){const box=$('peopleList');box.innerHTML='<div class="empty-list">Memuat update…</div>';const {data,error}=await sb.from('status_posts').select('id,user_id,body,created_at,expires_at').gt('expires_at',new Date().toISOString()).order('created_at',{ascending:false}).limit(50);if(error){box.innerHTML='<div class="empty-list">Feed gagal dimuat: '+esc(error.message)+'</div>';return}if(tab!=='feeds')return;const ids=[...new Set((data||[]).map(x=>x.user_id))];let names={};if(ids.length){const p=await sb.from('profiles').select('id,display_name').in('id',ids);if(tab!=='feeds')return;if(p.error){box.innerHTML='<div class="empty-list">Nama pemilik status gagal dimuat: '+esc(p.error.message)+'</div>';return}(p.data||[]).forEach(x=>names[x.id]=x.display_name||'BBM Nostalgia user')}box.innerHTML='<div style="padding:12px"><button class="primary" id="newStatus" style="width:100%">＋ Bagikan status</button></div>'+((data||[]).length?(data||[]).map(x=>'<article style="padding:13px 15px;border-bottom:1px solid #e5ece7"><strong>'+esc(names[x.user_id]||'BBM Nostalgia user')+'</strong><small style="display:block;color:#91a099;margin:4px 0 9px">'+new Date(x.created_at).toLocaleString('id-ID')+'</small><div style="white-space:pre-wrap;overflow-wrap:anywhere">'+esc(x.body)+'</div></article>').join(''):'<div class="empty-list">Belum ada update. Jadilah yang pertama berbagi.</div>');$('newStatus').onclick=()=>statusDialog()}
function statusDialog(){document.body.insertAdjacentHTML('beforeend','<div class="modal-back" id="statusModal"><div class="modal"><h3>Bagikan status</h3><textarea id="statusBody" maxlength="1000" placeholder="Apa yang sedang kamu pikirkan?" style="width:100%;min-height:110px;padding:12px;border:1px solid #d6e1db;font:inherit"></textarea><button class="primary" id="publishStatus">Bagikan (24 jam)</button><button class="primary" id="cancelStatus" style="background:#71827a">Batal</button></div></div>');$('cancelStatus').onclick=()=>$('statusModal').remove();$('publishStatus').onclick=async()=>{const body=$('statusBody').value.trim();if(!body)return;const {error}=await sb.from('status_posts').insert({user_id:me.id,body});if(error){toast(error.message);return}$('statusModal').remove();toast('Status dibagikan');loadFeed()}}
async function loadGroups(){const box=$('peopleList');box.innerHTML='<div style="padding:12px"><button class="primary" id="newGroup" style="width:100%">＋ Buat grup</button></div><div class="empty-list">Memuat grup…</div>';$('newGroup').onclick=groupDialog;const {data,error}=await sb.from('group_members').select('group_id,role,chat_groups(id,name,description,owner_id)').eq('user_id',me.id);if(error){box.innerHTML='<div style="padding:12px"><button class="primary" id="newGroup">＋ Buat grup</button></div><div class="empty-list">Grup gagal dimuat: '+esc(error.message)+'<br>Periksa migrasi 0004 dan 0012 serta akses database.</div>';$('newGroup').onclick=groupDialog;return}if(tab!=='groups')return;const groups=(data||[]).filter(x=>x.chat_groups);box.innerHTML='<div style="padding:12px"><button class="primary" id="newGroup" style="width:100%">＋ Buat grup</button></div>'+(groups.length?groups.map(x=>'<div class="person" data-group="'+esc(x.group_id)+'"><div class="avatar small">♧</div><div class="person-copy"><strong>'+esc(x.chat_groups.name)+'</strong><small>Group chat</small></div></div>').join(''):'<div class="empty-list">Belum ada grup. Buat grup pertamamu.</div>');$('newGroup').onclick=groupDialog;box.querySelectorAll('[data-group]').forEach(el=>el.onclick=()=>openGroup(el.dataset.group))}
function groupDialog(){document.body.insertAdjacentHTML('beforeend','<div class="modal-back" id="groupModal"><div class="modal"><h3>Buat grup baru</h3><input id="groupName" maxlength="60" placeholder="Nama grup"><input id="groupDesc" maxlength="160" placeholder="Deskripsi (opsional)" style="margin-top:9px"><button class="primary" id="createGroup">Buat grup</button><button class="primary" id="cancelGroup" style="background:#71827a">Batal</button></div></div>');$('cancelGroup').onclick=()=>$('groupModal').remove();$('createGroup').onclick=async()=>{const name=$('groupName').value.trim();if(!name)return;const {data,error}=await sb.from('chat_groups').insert({name,description:$('groupDesc').value.trim(),owner_id:me.id}).select().single();if(error){toast(error.message);return}const joined=await sb.from('group_members').insert({group_id:data.id,user_id:me.id});if(joined.error){await sb.from('chat_groups').delete().eq('id',data.id);toast('Gagal menambahkan pemilik ke grup: '+joined.error.message);return}$('groupModal').remove();toast('Grup berhasil dibuat');loadGroups()}}
async function openGroup(id){activeGroup=id;active=null;$('sendBtn').onclick=sendGroupMsg;$('workspace').classList.add('chat-open');if(channel)sb.removeChannel(channel);const {data:group,error:groupError}=await sb.from('chat_groups').select('id,name,owner_id').eq('id',id).single();if(activeGroup!==id)return;if(groupError){toast('Grup tidak dapat dibuka: '+groupError.message);return}const membership=await sb.from('group_members').select('role').eq('group_id',id).eq('user_id',me.id).maybeSingle();if(activeGroup!==id)return;if(membership.error){toast('Hak akses grup gagal diperiksa: '+membership.error.message);return}const canInvite=group.owner_id===me.id||['owner','admin'].includes(membership.data?.role);groupNames={};$('chatHead').innerHTML='<button class="icon-btn mobile-back" id="backBtn">‹</button><div class="avatar small">♧</div><div><strong>'+esc(group?.name||'Grup')+'</strong><small>Grup BBM Nostalgia</small></div><button class="icon-btn" id="searchGroup" title="Cari pesan">⌕</button>'+(canInvite?'<button class="icon-btn" id="inviteGroup" title="Undang anggota">＋</button>':'');$('backBtn').onclick=()=>$('workspace').classList.remove('chat-open');$('searchGroup').onclick=searchMessages;if(canInvite)$('inviteGroup').onclick=async()=>{const email=prompt('Email akun yang ingin diundang ke grup:');if(!email)return;const {error}=await sb.rpc('add_group_member',{p_group_id:id,p_email:email.trim()});if(error)toast('Undangan gagal: '+error.message);else toast('Anggota berhasil ditambahkan')};$('composer').hidden=false;$('pingBtn').hidden=true;$('messageInput').placeholder='Pesan ke grup…';$('conversation').innerHTML='';channel=sb.channel('group-'+id).on('postgres_changes',{event:'INSERT',schema:'public',table:'group_messages',filter:'group_id=eq.'+id},async p=>{if(activeGroup!==id||p.new.sender_id===me.id)return;if(!groupNames[p.new.sender_id]){const who=await sb.from('profiles').select('display_name').eq('id',p.new.sender_id).maybeSingle();groupNames[p.new.sender_id]=who.data?.display_name||'Anggota'}drawGroup(p.new)}).subscribe();groupOffset=0;const {data,error}=await sb.from('group_messages').select('*').eq('group_id',id).order('created_at',{ascending:false}).order('id',{ascending:false}) .range(0,50);if(activeGroup!==id)return;if(error){$('conversation').innerHTML='<div class="welcome">Tidak dapat memuat pesan grup.</div>';return}const senderIds=[...new Set((data||[]).map(m=>m.sender_id).filter(Boolean))];if(senderIds.length){const people=await sb.from('profiles').select('id,display_name').in('id',senderIds);(people.data||[]).forEach(p=>groupNames[p.id]=p.display_name||'Anggota')}[...(data||[]).slice(0,50)].reverse().forEach(m=>drawGroup(m));groupOffset=Math.min((data||[]).length,50);if((data||[]).length>50)addOlderButton('group',id);$('sendBtn').onclick=sendGroupMsg}
function drawGroup(m){const c=$('conversation');if(!c)return;if(m.id&&c.querySelector('[data-message-id="'+m.id+'"]'))return;const d=document.createElement('div');d.className='bubble '+(m.sender_id===me.id?'mine':'')+(m.body==='📣 PING!'?' ping-message':'');if(m.id)d.dataset.messageId=m.id;if(m.sender_id!==me.id){const sender=document.createElement('small');sender.className='group-sender';sender.textContent=groupNames[m.sender_id]||'Anggota';d.append(sender)}const body=document.createElement('div');body.className='message-body';renderEmoticonText(body,m.body);d.append(body);addMessageAction(d,m,true);const meta=document.createElement('span');meta.className='bubble-meta';meta.textContent=new Date(m.created_at||Date.now()).toLocaleTimeString('id-ID',{hour:'2-digit',minute:'2-digit'});d.append(meta);c.append(d);renderReactions(d,m,true);c.scrollTop=c.scrollHeight}
async function reactMessage(message,isGroup=false){const emoji=prompt('Pilih reaksi: 👍 ❤️ 😂 😮 😢 🔥 👏 🙏');if(!emoji)return;const allowed=['👍','❤️','😂','😮','😢','🔥','👏','🙏'];if(!allowed.includes(emoji.trim())){toast('Emoji belum didukung');return}const column=isGroup?'group_message_id':'message_id';const {data,error}=await sb.from('message_reactions').select('id,emoji').eq(column,message.id).eq('user_id',me.id).maybeSingle();if(error){toast('Reaksi belum siap. Jalankan migrasi 0009.');return}if(data){const removed=await sb.from('message_reactions').delete().eq('id',data.id);if(removed.error){toast(removed.error.message);return}if(data.emoji!==emoji.trim()){const added=await sb.from('message_reactions').insert({[column]:message.id,user_id:me.id,emoji:emoji.trim()});if(added.error){toast(added.error.message);return}}}else{const added=await sb.from('message_reactions').insert({[column]:message.id,user_id:me.id,emoji:emoji.trim()});if(added.error){toast(added.error.message);return}}const bubble=document.querySelector('[data-message-id="'+message.id+'"]');if(bubble)renderReactions(bubble,message,isGroup)}
async function renderReactions(bubble,message,isGroup=false){if(!message?.id||message.retracted_at)return;const column=isGroup?'group_message_id':'message_id';const {data,error}=await sb.from('message_reactions').select('emoji,user_id').eq(column,message.id);if(error)return;let wrap=bubble.querySelector('.message-reactions');if(!wrap){wrap=document.createElement('div');wrap.className='message-reactions';const meta=bubble.querySelector('.bubble-meta');bubble.insertBefore(wrap,meta||null)}wrap.innerHTML='';const counts={};(data||[]).forEach(r=>{counts[r.emoji]??={count:0,mine:false};counts[r.emoji].count++;if(r.user_id===me.id)counts[r.emoji].mine=true});Object.entries(counts).forEach(([emoji,v])=>{const chip=document.createElement('span');chip.className='reaction-chip'+(v.mine?' mine-reaction':'');chip.textContent=emoji+' '+v.count;wrap.append(chip)});if(!Object.keys(counts).length)wrap.remove()}
function addMessageAction(bubble,message,isGroup=false){if(message.retracted_at)return;const action=document.createElement('button');action.type='button';action.className='message-action';action.textContent='⋯';action.title='Aksi pesan';action.setAttribute('aria-label','Buka aksi pesan');action.onclick=()=>showMessageMenu(message,isGroup);bubble.append(action)}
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
  catch{prompt('Salin pesan ini:',text)}
 });
 addOption('Balas pesan',()=>{
  const input=$('messageInput');if(!input)return;
  setComposerText('↪ '+text.slice(0,180)+'\n'+composerText(input));input.focus();
 });
 if(!isGroup)addOption('Teruskan ke kontak',async()=>{
  const email=prompt('Email kontak tujuan:');if(!email)return;
  const found=await sb.rpc('find_profile_by_email',{p_email:email.trim()});
  const target=Array.isArray(found.data)?found.data[0]:found.data;
  if(found.error||!target){toast('Kontak tidak ditemukan');return}
  const sent=await sb.from('messages').insert({sender_id:me.id,recipient_id:target.id,body:text}).select().single();
  if(sent.error)toast('Gagal meneruskan: '+sent.error.message);else toast('Pesan diteruskan');
 });
 addOption('Beri reaksi',()=>reactMessage(message,isGroup));
 if(own)addOption('Edit pesan',async()=>{
  const edited=prompt('Edit pesan (maks. 4000 karakter):',text);
  if(edited===null||!edited.trim())return;
  const result=await sb.rpc('edit_message',{p_message_id:message.id,p_new_body:edited.trim()});
  if(result.error){toast('Edit gagal: '+result.error.message);return}
  toast('Pesan diperbarui');openChat(active);
 });
 if(own)addOption('Tarik pesan',async()=>{
  if(!confirm('Tarik pesan ini untuk semua peserta?'))return;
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
function renderPeople(){const box=$('peopleList');if(!box)return;box.classList.toggle('contacts-grid',tab==='contacts'&&settings.contactsLayout==='grid');const q=$('filter').value.toLowerCase();const blocked=new Set(settings.blockedIds||[]);let list=friends.filter(f=>!blocked.has(f.id)&&(f.display_name||'BBM Nostalgia user').toLowerCase().includes(q)&&(tab==='invites'?f.status==='pending':(tab!=='chats'||f.status==='accepted')));if(tab==='chats')list.sort((a,b)=>{const ta=recentChats[a.id]?.message?.created_at||'',tb=recentChats[b.id]?.message?.created_at||'';return tb.localeCompare(ta)});box.innerHTML=list.map(f=>{const recent=recentChats[f.id],m=recent?.message,preview=m?(m.retracted_at?'Pesan ditarik':m.attachment_name?'📎 '+m.attachment_name:(m.body||'Lampiran')):'Mulai obrolan';const snippet=tab==='chats'?preview:(f.status==='accepted'?(f.status_text||(f.presence==='Busy'?'Sibuk':'Tersedia')):f.incoming?'Permintaan masuk':'Permintaan terkirim · menunggu');return `<div class="person ${active===f.id?'selected':''}" data-id="${esc(f.id)}"><div class="avatar small">${avatar(f.display_name||'BBM Nostalgia user',f.avatar_signed_url)}</div><div class="person-copy"><strong>${esc(f.display_name||'BBM Nostalgia user')}${f.is_verified?' <span class="verified" title="Pemilik BBM Nostalgia">✓</span>':''}</strong><small class="person-preview">${emoticonHTML(snippet,16)}</small></div>${tab==='chats'&&m?`<span class="person-time">${chatTime(m.created_at)}${recent.unread?`<i class="unread-count">${recent.unread>99?'99+':recent.unread}</i>`:''}</span>`:f.status==='pending'&&f.incoming?'<button class="accept-btn" data-accept="'+esc(f.request_id)+'">TERIMA</button>':'<span class="person-time">›</span>'}</div>`}).join('')||'<div class="empty-list">Belum ada kontak di sini.<br>Tambahkan teman melalui menu di kanan atas.</div>';box.querySelectorAll('[data-id]').forEach(x=>x.onclick=()=>{const f=friends.find(y=>y.id===x.dataset.id);if(f?.status==='accepted')openChat(x.dataset.id);else toast('Terima permintaan kontak dulu')});box.querySelectorAll('[data-accept]').forEach(b=>b.onclick=async e=>{e.stopPropagation();const {error}=await sb.from('friendships').update({status:'accepted'}).eq('id',b.dataset.accept);if(error)toast(error.message);else{toast('Kontak ditambahkan');loadFriends()}})}

async function openChat(id){active=id;activeGroup=null;$('sendBtn').onclick=sendMsg;$('messageInput').placeholder='Ketik pesan…';const friend=friends.find(f=>f.id===id);$('workspace').classList.add('chat-open');$('chatHead').innerHTML='<button class="icon-btn mobile-back" id="backBtn">‹</button><div class="avatar small">'+avatar(friend?.display_name||'BBM Nostalgia contact',friend?.avatar_signed_url)+'</div><div><strong>'+esc(friend?.display_name||'BBM Nostalgia contact')+(friend?.is_verified?' <span class="verified" title="Pemilik BBM Nostalgia">✓</span>':'')+'</strong><small>'+esc(friend?.status_text||(friend?.presence==='Busy'?'Sibuk':'Tersedia'))+'</small></div><div class="chat-actions"><button id="searchChat" title="Cari pesan"><img class="apk-icon sm" src="./assets/bbm/icons/ic_tab_search.png" alt="Cari"></button><button id="pingHead" title="Kirim Ping!!!"><img class="apk-icon sm" src="./assets/bbm/icons/ic_overflow_ping.png" alt="Ping"></button><button id="chatMenu" title="Menu lainnya"><img class="apk-icon sm" src="./assets/bbm/icons/ic_tab_actionoverflow.png" alt="Menu"></button></div>';$('backBtn').onclick=()=>$('workspace').classList.remove('chat-open');$('searchChat').onclick=searchMessages;$('pingHead').onclick=sendPing;$('chatMenu').onclick=()=>showMenu();$('composer').hidden=false;$('pingBtn').hidden=false;$('conversation').innerHTML='';applyUiSettings();if(channel)sb.removeChannel(channel);channel=sb.channel('chat-'+[me.id,id].sort().join('-')).on('postgres_changes',{event:'INSERT',schema:'public',table:'messages'},p=>{const m=p.new;if((m.sender_id===active&&m.recipient_id===me.id)||(m.sender_id===me.id&&m.recipient_id===active)){if(m.sender_id!==me.id){draw(m,true);refreshChatList()}}}).on('postgres_changes',{event:'UPDATE',schema:'public',table:'messages'},p=>{const m=p.new;if((m.sender_id===active&&m.recipient_id===me.id)||(m.sender_id===me.id&&m.recipient_id===active))draw(m)}).subscribe();const {data,error}=await sb.from('messages').select('*').or('and(sender_id.eq.'+me.id+',recipient_id.eq.'+id+'),and(sender_id.eq.'+id+',recipient_id.eq.'+me.id+')').order('created_at',{ascending:false}).order('id',{ascending:false}) .range(0,50);if(active!==id)return;if(error){$('conversation').innerHTML='<div class="welcome">Belum dapat memuat pesan. Periksa migrasi database Supabase.</div>';return}[...(data||[]).slice(0,50)].reverse().forEach(m=>draw(m));privateOffset=Math.min((data||[]).length,50);if((data||[]).length>50)addOlderButton('private',id)}
function addOlderButton(kind,id){const c=$('conversation');if(!c)return;const old=$('loadOlderMessages');if(old)old.remove();const button=document.createElement('button');button.id='loadOlderMessages';button.className='load-older';button.type='button';button.textContent='Muat sebelumnya';button.onclick=()=>loadOlderMessages(kind,id,button);c.prepend(button)}
async function loadOlderMessages(kind,id,button){if(button.disabled)return;button.disabled=true;button.textContent='Memuat…';const offset=kind==='group'?groupOffset:privateOffset;let query;if(kind==='group'){query=sb.from('group_messages').select('*').eq('group_id',id).order('created_at',{ascending:false}).order('id',{ascending:false}) .range(offset,offset+50)}else{query=sb.from('messages').select('*').or('and(sender_id.eq.'+me.id+',recipient_id.eq.'+id+'),and(sender_id.eq.'+id+',recipient_id.eq.'+me.id+')').order('created_at',{ascending:false}).order('id',{ascending:false}).range(offset,offset+50)}const {data,error}=await query;const stillOpen=kind==='group'?activeGroup===id:active===id&&!activeGroup;if(!stillOpen)return;if(error){button.disabled=false;button.textContent='Coba muat sebelumnya lagi';toast('Riwayat gagal dimuat: '+error.message);return}const c=$('conversation'),beforeHeight=c.scrollHeight,beforeTop=c.scrollTop,known=new Set([...c.querySelectorAll('.bubble[data-message-id]')].map(n=>n.dataset.messageId));[...(data||[]).slice(0,50)].reverse().forEach(message=>kind==='group'?drawGroup(message):draw(message));const added=[...c.querySelectorAll('.bubble[data-message-id]')].filter(n=>!known.has(n.dataset.messageId));const fragment=document.createDocumentFragment();added.forEach(n=>fragment.append(n));const firstBubble=[...c.children].find(n=>n.classList?.contains('bubble'));c.insertBefore(fragment,firstBubble||button.nextSibling);c.scrollTop=beforeTop+(c.scrollHeight-beforeHeight);if(kind==='group')groupOffset+=Math.min(data.length,50);else privateOffset+=Math.min(data.length,50);if(data.length<=50)button.remove();else{button.disabled=false;button.textContent='Muat sebelumnya'}}
function searchMessages(){const q=prompt('Cari kata atau kalimat dalam percakapan ini:');if(q===null)return;const term=q.trim().toLocaleLowerCase();const bubbles=[...$('conversation').querySelectorAll('.bubble')];if(!term){bubbles.forEach(b=>b.hidden=false);toast('Filter pencarian dibersihkan');return}let count=0;bubbles.forEach(b=>{const hit=b.textContent.toLocaleLowerCase().includes(term);b.hidden=!hit;if(hit)count++});toast(count+' pesan cocok');}
function draw(m,notify=false){const c=$('conversation');if(!c)return;const isPing=m.body==='📣 PING!'||m.body==='PING!!!';const setMeta=(meta,msg)=>{const t=new Date(msg.created_at||Date.now()).toLocaleTimeString('id-ID',{hour:'2-digit',minute:'2-digit'});meta.innerHTML=esc(t+(msg.edited_at?' · diedit':''))+msgStatusIcon(msg);meta.title=msg.sender_id===me.id?(msg.read_at?'Sudah dibaca':'Terkirim'):'Pesan masuk'};let d=m.id?c.querySelector('[data-message-id="'+m.id+'"]'):null;if(d){let body=d.querySelector('.message-body');if(m.body&&!body){body=document.createElement('div');body.className='message-body';d.insertBefore(body,d.querySelector('.bubble-meta')||null)}if(body){body.replaceChildren();if(isPing){body.innerHTML='<img class="apk-icon sm" src="./assets/bbm/icons/ic_item_message_ping.png" alt=""><span>PING!!!</span>'}else if(m.body)renderEmoticonText(body,m.body)}if(m.retracted_at){const file=d.querySelector('.attachment-link');if(file)file.remove();const action=d.querySelector('.message-action');if(action)action.remove()}const meta=d.querySelector('.bubble-meta');if(meta)setMeta(meta,m);return}d=document.createElement('div');d.className='bubble '+(m.sender_id===me.id?'mine':'')+(isPing?' ping-message':'');if(m.id)d.dataset.messageId=m.id;if(m.body){const body=document.createElement('div');body.className='message-body';if(isPing)body.innerHTML='<img class="apk-icon sm" src="./assets/bbm/icons/ic_item_message_ping.png" alt=""><span>PING!!!</span>';else renderEmoticonText(body,m.body);d.append(body)}if(m.attachment_path){const file=document.createElement('a');file.className='attachment-link';file.textContent='📎 '+(m.attachment_name||'Lampiran');file.href='#';file.style.display='block';file.style.marginTop='5px';file.onclick=async e=>{e.preventDefault();const {data,error}=await sb.storage.from('chat-attachments').createSignedUrl(m.attachment_path,3600);if(error){toast('File tidak dapat dibuka: '+error.message);return}window.open(data.signedUrl,'_blank','noopener')};d.append(file)}addMessageAction(d,m,false);const meta=document.createElement('span');meta.className='bubble-meta';setMeta(meta,m);d.append(meta);c.append(d);renderReactions(d,m,false);c.scrollTop=c.scrollHeight;if(notify&&m.sender_id!==me.id){if(isPing){playSound('ping');triggerPingShake();if(settings.pingVibrateEnabled&&typeof navigator!=='undefined'&&navigator.vibrate)navigator.vibrate([120,60,120]);toast('PING!!! diterima!')}else{playSound('msg')}if(settings.browserNotifEnabled&&document.hidden&&typeof Notification!=='undefined'&&Notification.permission==='granted'){new Notification('BBM Nostalgia',{body:isPing?'PING!!!':(m.body||'Pesan baru'),icon:'./assets/bbm/icons/ic_launcher.png'})}}if(m.sender_id!==me.id&&m.id&&!m.read_at)sb.rpc('mark_message_read',{p_message_id:m.id}).then(()=>refreshChatList())}
async function uploadAttachment(){const input=$('fileInput'),file=input.files&&input.files[0];if(!file)return;if(!active||activeGroup){toast('Pilih chat pribadi dulu.');input.value='';return}if(file.size>10*1024*1024){toast('Ukuran maksimal file 10 MB.');input.value='';return}const safe=file.name.replace(/[^a-zA-Z0-9._-]/g,'_').slice(-90)||'file';const path=me.id+'/'+active+'/'+Date.now()+'-'+safe;toast('Mengunggah lampiran…');const uploaded=await sb.storage.from('chat-attachments').upload(path,file,{upsert:false,contentType:file.type||'application/octet-stream'});if(uploaded.error){toast('Upload gagal: '+uploaded.error.message);input.value='';return}const result=await sb.from('messages').insert({sender_id:me.id,recipient_id:active,body:'',attachment_path:path,attachment_name:file.name,attachment_type:file.type||'application/octet-stream'}).select().single();if(result.error){await sb.storage.from('chat-attachments').remove([path]);toast('Pesan gagal dikirim: '+result.error.message);input.value='';return}draw(result.data);toast('Lampiran terkirim');input.value=''}
async function sendMsg(){const input=$('messageInput'),body=composerText(input).trim();if(!body||!active)return;const {data,error}=await sb.from('messages').insert({sender_id:me.id,recipient_id:active,body}).select().single();if(error){toast(error.message);return}draw(data||{sender_id:me.id,body,created_at:new Date().toISOString()});input.replaceChildren();input.focus();refreshChatList()}
async function sendPing(){if(!active){toast('Pilih kontak dulu');return}const {data,error}=await sb.from('messages').insert({sender_id:me.id,recipient_id:active,body:'📣 PING!'}).select().single();if(error){toast(error.message);return}draw(data);playSound('ping');triggerPingShake();refreshChatList();toast('PING!!! terkirim!')}
function showMenu(){
 const name=profile?.display_name||me?.email||'Pengguna';
 const html=`<div class="modal-back slide-menu-back" id="modalBack"><nav class="slide-menu" aria-label="Menu BBM">
  <div class="slide-menu-head"><div class="avatar small">${avatar(name,profile?.avatar_signed_url||'')}</div><div><strong>${esc(name)}</strong><small>PIN: ${esc(myPin||'Belum aktif')}</small></div></div>
  <button type="button" class="slide-menu-item" id="menuProfileBtn"><img class="apk-icon" src="./assets/bbm/icons/ic_navigationbar_profile.png" alt=""><span>Profil &amp; Barcode PIN<small>Ubah foto, status &amp; pesan pribadi</small></span></button>
  <button type="button" class="slide-menu-item" id="addFriendBtn"><img class="apk-icon" src="./assets/bbm/icons/ic_tab_add.png" alt=""><span>Tambah Kontak<small>Undang via PIN atau email</small></span></button>
  <button type="button" class="slide-menu-item" id="settingsBtn"><img class="apk-icon" src="./assets/bbm/icons/ic_navigationbar_settings.png" alt=""><span>Pengaturan<small>Tampilan, suara, Ping, riwayat &amp; privasi</small></span></button>
  ${active?`<button type="button" class="slide-menu-item" id="menuBlockContactBtn"><img class="apk-icon" src="./assets/bbm/icons/ic_overflow_delete.png" alt=""><span>Blokir kontak ini<small>Sembunyikan dari daftar kontak lokal</small></span></button>`:''}
  <button type="button" class="slide-menu-item" id="menuTestSoundBtn"><img class="apk-icon" src="./assets/bbm/icons/ic_overflow_ping.png" alt=""><span>Uji Ping &amp; Suara<small>beep.ogg &amp; notification_bbm.wav</small></span></button>
  <button type="button" class="slide-menu-item" id="logoutBtn"><img class="apk-icon" src="./assets/bbm/icons/ic_navigationbar_help.png" alt=""><span>Keluar<small>Akhiri sesi akun BBM Nostalgia</small></span></button>
  <div class="slide-menu-foot">BBM Nostalgia · Referensi APK Android 2013<br>Independen · Pembuat: Lugas Firdaus</div>
 </nav></div>`;
 document.body.insertAdjacentHTML('beforeend',html);
 const close=()=>$('modalBack').remove();
 $('modalBack').onclick=e=>{if(e.target.id==='modalBack')close()};
 $('menuProfileBtn').onclick=()=>{close();editProfile()};
 $('addFriendBtn').onclick=()=>{close();addFriendDialog()};
 $('settingsBtn').onclick=()=>{close();settingsDialog()};
 if($('menuBlockContactBtn'))$('menuBlockContactBtn').onclick=()=>{
  saveSettings({blockedIds:[...new Set([...(settings.blockedIds||[]),active])]});
  active=null;$('workspace').classList.remove('chat-open');close();renderPeople();toast('Kontak diblokir secara lokal.');
 };
 $('menuTestSoundBtn').onclick=()=>{playSound('ping');triggerPingShake();toast('Tes PING!!! & suara APK')};
 $('logoutBtn').onclick=()=>sb.auth.signOut().then(()=>{close();me=null;renderAuth()});
}
async function lookupFriendIdentifier(identifier){
 if(identifier.includes('@'))return sb.rpc('find_profile_by_email',{p_email:identifier});
 return sb.rpc('find_profile_by_pin',{p_pin:identifier.toUpperCase().replace(/\s/g,'')});
}
function addFriendDialog(){
 document.body.insertAdjacentHTML('beforeend','<div class="modal-back" id="addModal"><div class="modal"><h3>Tambah kontak</h3><input id="friendIdentifier" type="text" autocomplete="off" placeholder="Email atau PIN BBM Nostalgia"><small style="display:block;margin:6px 0 12px;color:#71827a">Masukkan email terdaftar atau PIN BBM Nostalgia teman.</small><button class="primary" id="addSubmit">Kirim permintaan</button><button class="primary" id="cancelAdd" style="background:#71827a">Batal</button></div></div>');
 $('cancelAdd').onclick=()=>$('addModal').remove();
 $('addSubmit').onclick=async()=>{
  const identifier=$('friendIdentifier').value.trim();
  if(!identifier){toast('Masukkan email atau PIN BBM Nostalgia.');return}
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
   toast('Permintaan teman yang masuk diterima!');$('addModal').remove();loadFriends();return;
  }
  const r=await sb.from('friendships').insert({user_id:me.id,friend_id:target.id,status:'pending'});
  if(r.error)toast(r.error.message);else{toast('Permintaan kontak dikirim');$('addModal').remove();loadFriends()}
 };
}
function editProfile(){
 const old=profile.avatar_url||'';
 const preview=profile.avatar_signed_url||'';
 const pinDisplay=myPin||'Belum aktif';
 const html='<div class="modal-back" id="profileModal"><div class="modal profile-modal"><h3>Profil &amp; PIN BBM</h3><div class="profile-avatar-editor"><div class="avatar profile-avatar-preview" id="avatarPreview">'+avatar(profile.display_name||me.email,preview)+'</div><div><label class="primary avatar-pick" for="avatarFile">Ganti foto profil</label><input id="avatarFile" type="file" accept="image/jpeg,image/png,image/webp,image/gif" hidden><small>JPG, PNG, WebP atau GIF · maks. 3 MB</small></div></div><div class="settings-row" style="padding:8px 10px;border:1px solid #c8c8c8;background:#f3f3f3;margin-bottom:10px;cursor:default"><span class="settings-row-text"><strong>PIN BBM</strong><small style="font-family:monospace;font-size:13px;color:#000;font-weight:700">'+esc(pinDisplay)+'</small></span><div style="display:flex;gap:5px"><button type="button" class="accept-btn" id="copyMyPinBtn">Salin</button><button type="button" class="accept-btn" id="toggleBarcodeBtn" style="background:#313131;border-color:#121212">Barcode</button></div></div><div id="myBarcodeWrap" hidden>'+buildPinBarcodeHTML(myPin||'BBM00000')+'</div><label class="profile-label" for="displayName">Nama tampilan</label><input id="displayName" maxlength="40" placeholder="Nama tampilan" value="'+esc(profile.display_name||'')+'"><label class="profile-label" for="profilePresence">Ketersediaan</label><select id="profilePresence"><option value="Available" '+((profile.status||'Available')==='Available'?'selected':'')+'>● Tersedia</option><option value="Busy" '+(profile.status==='Busy'?'selected':'')+'>● Sibuk</option></select><label class="profile-label" for="profileStatusText">Pesan pribadi</label><textarea id="profileStatusText" maxlength="80" rows="2" placeholder="Apa yang sedang kamu pikirkan?">'+esc(profile.status_text||'')+'</textarea><small class="profile-hint">Pesan ini akan terlihat oleh kontak BBM Nostalgia kamu.</small><button class="primary" id="saveProfile">Simpan perubahan</button><button class="primary" id="cancelProfile" style="background:#71827a">Batal</button></div></div>';
 document.body.insertAdjacentHTML('beforeend',html);
 let selectedAvatar=null;
 $('cancelProfile').onclick=()=>$('profileModal').remove();
 $('profileModal').onclick=e=>{if(e.target.id==='profileModal')$('profileModal').remove()};
 $('copyMyPinBtn').onclick=async()=>{
  if(!myPin){toast('PIN belum aktif.');return}
  try{await navigator.clipboard.writeText(myPin);toast('PIN '+myPin+' disalin')}catch{prompt('Salin PIN BBM:',myPin)}
 };
 $('toggleBarcodeBtn').onclick=()=>{const w=$('myBarcodeWrap');if(w)w.hidden=!w.hidden};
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
sb.auth.onAuthStateChange((event,session)=>{if(event==='SIGNED_OUT'){if(friendshipChannel){sb.removeChannel(friendshipChannel);friendshipChannel=null}passwordRecoveryMode=false;me=null;renderAuth()}else if(event==='PASSWORD_RECOVERY'){passwordRecoveryMode=true;me=session?.user||null;renderPasswordReset()}});start();if('serviceWorker'in navigator)navigator.serviceWorker.register('sw.js').catch(()=>{});