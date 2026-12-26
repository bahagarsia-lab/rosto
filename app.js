import {initializeApp} from 'https://www.gstatic.com/firebasejs/10.12.2/firebase-app.js';
import {getAuth,onAuthStateChanged,createUserWithEmailAndPassword,signInWithEmailAndPassword,signOut,updateProfile,sendPasswordResetEmail,deleteUser} from 'https://www.gstatic.com/firebasejs/10.12.2/firebase-auth.js';
import {getFirestore,doc,getDoc,setDoc,deleteDoc,deleteField,serverTimestamp,collection,query,orderBy,limit,onSnapshot,getDocs} from 'https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore.js';
import {firebaseConfig as C} from './firebase-config.js';
const $=i=>document.getElementById(i);
if(C.apiKey&&!C.apiKey.includes('PASTE')){
 const auth=getAuth(initializeApp(C)),db=getFirestore(auth.app);
 const ADMIN='x8yus0UaRUcPu4RTCmdmCasJVb03';
 let uid=null,nick='',unsub=null,reg=false,cloudM,lastAv='';
 window.isAdmin=()=>!!uid&&uid===ADMIN;
 let pt=null;window.pushMe=function(){if(pt)return;pt=setTimeout(()=>{pt=null;pushNow()},1500)};
 function pushNow(){
  if(!uid)return Promise.resolve();let n=0,m=0,d=0;const mm={};
  store.trees.forEach(x=>{if(x.ok){n++;m+=x.m;const k=mk(x.t);mm[k]=(mm[k]||0)+x.m}else d++});
  const dt={n,m,d,mm,nm:nick,th:(window.myTh&&window.myTh.length<29000)?window.myTh:'',av:deleteField(),cc:window.myCountry||'',lr:(store.logic&&store.logic.r)||0,lt:(store.logic&&store.logic.t)||0,ln:(store.logic&&store.logic.n)||0,trees:store.trees.slice(-500)};
  if(m!==cloudM)dt.u=serverTimestamp();
  const ref=doc(db,'players',uid),ok=()=>{cloudM=m;window.pushErr=''};
  const pp=setDoc(ref,dt,{merge:true}).then(ok).catch(e=>{window.pushErr=(e&&e.code)||String(e);
   const lite=Object.assign({},dt);delete lite.trees;delete lite.th;delete lite.av;
   return setDoc(ref,lite,{merge:true}).then(ok)}).catch(e=>{window.pushErr=(e&&e.code)||String(e);throw e});pp.catch(()=>{});
  if(window.myAv&&window.myAv!==lastAv){const a=window.myAv;setDoc(doc(db,'avatars',uid),{av:a}).then(()=>{lastAv=a}).catch(()=>{})}
  return pp};
 setInterval(()=>{try{let m=0;store.trees.forEach(x=>{if(x.ok)m+=x.m});if(uid&&m!==cloudM)pushNow()}catch(e){}},60000);
 window.syncNow=()=>{try{window.autoSync()}catch(e){}};

 window.autoSync=async()=>{if(!uid)return;try{const s=await getDoc(doc(db,'players',uid));if(s.exists())mergeCloud(s)}catch(e){}try{await pushNow()}catch(e){}};
 document.addEventListener('visibilitychange',()=>{if(!document.hidden)window.autoSync()});
 setInterval(()=>{if(!document.hidden)window.autoSync()},120000);

 async function loadMsgs(){
  const out=[],rd=(c,p)=>getDocs(query(c,orderBy('ts','desc'),limit(5))).then(q=>q.forEach(d=>{const x=d.data();out.push({id:(p?'p':'n')+d.id,t:String(x.t||'').slice(0,300),ts:x.ts&&x.ts.toMillis?x.ts.toMillis():0,p})}));
  try{await rd(collection(db,'news'),0);window.msgsOk=1}catch(e){}
  if(uid){try{await rd(collection(db,'inbox',uid,'items'),1)}catch(e){}}
  out.sort((x,y)=>y.ts-x.ts);window.msgs=out;if(window.msgsUpd)window.msgsUpd()};
 window.loadMsgs=loadMsgs;
 window.sendMsg=async(to,text)=>{text=String(text||'').trim().slice(0,300);if(!text||uid!==ADMIN)return false;
  const ref=to==='all'?doc(collection(db,'news')):doc(collection(db,'inbox',to,'items'));
  await setDoc(ref,{t:text,ts:serverTimestamp(),from:'admin'});
  if(to==='all'||to===uid){const l=(window.msgs||[]).slice();l.unshift({id:(to==='all'?'n':'p')+ref.id,t:text,ts:Date.now(),p:to==='all'?0:1});window.msgs=l;if(window.msgsUpd)window.msgsUpd()}
  return true};
 setInterval(()=>{if(!document.hidden)loadMsgs()},600000);
 document.addEventListener('visibilitychange',()=>{if(!document.hidden)loadMsgs()});
 const avc={},JPG=/^data:image\/jpeg;base64,[A-Za-z0-9+\/=]+$/;
 window.fetchAv=async id=>{if(avc[id]!==undefined)return avc[id];try{const s=await getDoc(doc(db,'avatars',id));const v=s.exists()?s.data().av:'';avc[id]=JPG.test(v||'')?v:''}catch(e){return ''}return avc[id]};
 window.setNick=async function(v){v=v.trim().slice(0,20);if(!v||!auth.currentUser)return;await updateProfile(auth.currentUser,{displayName:v});nick=v;window.myNick=v;pushMe()};
 window.renderBoard=function(){
  const b=$('board');b.textContent='';
  if(uid&&window.rows){let n=0,m=0;store.trees.forEach(x=>{if(x.ok){n++;m+=x.m}});rows[uid]=Object.assign({},rows[uid]||{nm:nick,th:window.myTh||''},{n,m})}
  const ids=Object.keys(rows).sort((x,y)=>(rows[y].m||0)-(rows[x].m||0)),W=winners(),L=leader();
  if(!ids.length){const e=document.createElement('div');e.className='row';e.textContent='Пока никого. Вырасти первое дерево.';b.appendChild(e);return}
  ids.forEach((id,i)=>{
   const r=document.createElement('div');r.className='row'+(id===uid?' me':'');
   const nm=id===uid?tx('Ты'):(rows[id].nm||tx('Игрок'));
   r.innerHTML='<span class="rk">'+(i+1)+'</span>'+avh(rows[id].th||rows[id].av,rows[id].nm,'')+'<span class="nm"></span><span class="pt"></span>';
   r.querySelector('.nm').textContent=(flag(rows[id].cc)?flag(rows[id].cc)+' ':'')+nm+(id===L?' 👑':'')+((W[id]||[]).length?' 🏆'+W[id].length:'');
   r.querySelector('.pt').textContent=(rows[id].n||0)+' 🌳 · '+tx('{0} мин',rows[id].m||0);
   r.onclick=()=>openProfile(id);b.appendChild(r);
  });renderHof();
 };
 const ERR={'auth/invalid-credential':'Неверная почта или пароль.','auth/email-already-in-use':'Эта почта уже занята. Нажми «Войти».','auth/weak-password':'Пароль короче 6 символов.','auth/invalid-email':'Проверь почту, в ней ошибка.','auth/network-request-failed':'Нет интернета. Попробуй позже.','auth/missing-password':'Введи пароль.','auth/too-many-requests':'Слишком много попыток. Подожди немного.'};
 function mode(r){reg=r;$('fp').hidden=r;$('nick').hidden=!r;$('fp').hidden=r;$('ok').textContent=r?'Создать аккаунт':'Войти';$('sw').textContent=r?'Уже есть аккаунт? Войти':'Нет аккаунта? Создать';$('at').textContent=r?'Новый аккаунт':'Sprout';$('er').textContent=''}
 $('sw').onclick=()=>mode(!reg);
 $('fp').onclick=async()=>{const e=$('em').value.trim();if(!e){$('er').textContent='Введи почту.';return}
  try{await sendPasswordResetEmail(auth,e);$('er').textContent='Письмо для сброса пароля отправлено.'}catch(x){$('er').textContent=ERR[x.code]||'Не получилось. Попробуй ещё раз.'}};
 $('ok').onclick=async()=>{
  $('er').textContent='';
  try{
   if(reg){
    const n=$('nick').value.trim().slice(0,20);if(!n){$('er').textContent='Придумай ник.';return}
    const cr=await createUserWithEmailAndPassword(auth,$('em').value.trim(),$('pw').value);
    await updateProfile(cr.user,{displayName:n});nick=n;uid=cr.user.uid;window.myUid=uid;window.myNick=n;pushMe();
   }else await signInWithEmailAndPassword(auth,$('em').value.trim(),$('pw').value);
  }catch(e){$('er').textContent=ERR[e.code]||'Не получилось. Попробуй ещё раз.'}
 };
 function wipe(){try{['rosto','rosto_av','rosto_th','rosto_nick','rosto_cc','rosto_run'].forEach(k=>localStorage.removeItem(k))}catch(e){}store.trees=[];store.nextPlot=null;store.logic=null}
 $('logout').onclick=()=>{wipe();signOut(auth).then(()=>location.reload())};
 $('delacc').onclick=async()=>{
  if(!confirm(tx('Удалить аккаунт и все данные? Это нельзя отменить.')))return;
  try{try{await deleteDoc(doc(db,'avatars',uid))}catch(e){}await deleteDoc(doc(db,'players',uid));await deleteUser(auth.currentUser);wipe();location.reload()}
  catch(e){alert(tx(e.code==='auth/requires-recent-login'?'Для удаления войди заново и повтори.':'Не получилось удалить. Попробуй ещё раз.'))}
 };
 function mergeCloud(s){const dt=cleanRow(s.data()),r=dt.trees;cloudM=dt.m;
    if(dt.av&&!window.myAv){window.myAv=dt.av;try{localStorage.setItem('rosto_av',dt.av)}catch(e){}}
    if(dt.cc&&!window.myCountry){window.myCountry=dt.cc;try{localStorage.setItem('rosto_cc',dt.cc)}catch(e){}}
    {const nl=window.lgPick&&window.lgPick(store.logic,dt);if(nl){store.logic=nl;try{if(!window.tq&&document.getElementById('s-test').classList.contains('on'))window.openTest()}catch(e){}}}
    const mp=new Map();[...store.trees,...r].forEach(x=>{const k=x.t+'|'+x.m+'|'+x.ok,e=mp.get(k);if(!e)mp.set(k,x);else if(e.gx==null&&x.gx!=null){e.gx=x.gx;e.gy=x.gy;if(x.s!=null)e.s=x.s}});
    const mg=[...mp.values()];mg.sort((p,q)=>p.t-q.t);store.trees=mg;try{window.WORLD&&WORLD.placeAll()}catch(e){}try{localStorage.setItem('rosto',JSON.stringify(store))}catch(e){}renderForest();}
 onAuthStateChanged(auth,async u=>{
  document.documentElement.classList.toggle('guest',!u);
  if(!u){uid=null;window.myUid=null;window.rows={};$('auth').hidden=true;$('logout').hidden=true;$('delacc').hidden=true;if(unsub)unsub();loadMsgs();return}
  uid=u.uid;window.myUid=uid;nick=u.displayName||'Игрок';window.myNick=nick;$('auth').hidden=true;$('logout').hidden=false;$('delacc').hidden=false;
  loadMsgs();
  try{
   const s=await getDoc(doc(db,'players',uid));
   try{const as=await getDoc(doc(db,'avatars',uid));if(as.exists()){const v=as.data().av;if(JPG.test(v||'')){lastAv=v;if(!window.myAv){window.myAv=v;try{localStorage.setItem('rosto_av',v)}catch(e){}}}}}catch(e){}
   if(s.exists()){mergeCloud(s);pushMe()
   }else pushMe();
  }catch(e){}
  unsub=onSnapshot(query(collection(db,'players'),orderBy('m','desc'),limit(50)),q=>{const o={};q.forEach(d=>{o[d.id]=cleanRow(d.data())});window.rows=o;renderBoard()},()=>{});
 });
 window.openAuth=()=>{mode(false);$('auth').hidden=false};
 ['glogin','login2','flogin'].forEach(i=>{const e=$(i);if(e)e.onclick=window.openAuth});
  $('aclose').onclick=()=>{$('auth').hidden=true};
 mode(false);
}
