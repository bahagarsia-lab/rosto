import {initializeApp} from 'https://www.gstatic.com/firebasejs/10.12.2/firebase-app.js';
import {getAuth,onAuthStateChanged,createUserWithEmailAndPassword,signInWithEmailAndPassword,signOut,updateProfile} from 'https://www.gstatic.com/firebasejs/10.12.2/firebase-auth.js';
import {getFirestore,doc,getDoc,setDoc,collection,query,orderBy,limit,onSnapshot} from 'https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore.js';
import {firebaseConfig as C} from './firebase-config.js';
const $=i=>document.getElementById(i);
if(C.apiKey&&!C.apiKey.includes('PASTE')){
 const auth=getAuth(initializeApp(C)),db=getFirestore(auth.app);
 let uid=null,nick='',unsub=null,reg=false;
 window.pushMe=function(){
  if(!uid)return;let n=0,m=0,d=0;
  store.trees.forEach(x=>{if(x.ok){n++;m+=x.m}else d++});
  setDoc(doc(db,'players',uid),{n,m,d,nm:nick,trees:store.trees.slice(-200),u:Date.now()}).catch(()=>{});
 };
 window.renderBoard=function(){
  const b=$('board');b.textContent='';
  const ids=Object.keys(rows).sort((x,y)=>(rows[y].m||0)-(rows[x].m||0));
  if(!ids.length){const e=document.createElement('div');e.className='row';e.textContent='Пока никого. Вырасти первое дерево.';b.appendChild(e);return}
  ids.forEach((id,i)=>{
   const r=document.createElement('div');r.className='row'+(id===uid?' me':'');
   const a=document.createElement('span');a.className='rk';a.textContent=i+1;
   const c=document.createElement('span');c.className='nm';c.textContent=id===uid?'Ты':(rows[id].nm||'Игрок');
   const e=document.createElement('span');e.className='pt';e.textContent=(rows[id].n||0)+' 🌳 · '+(rows[id].m||0)+' мин';
   r.append(a,c,e);b.appendChild(r);
  });
 };
 const ERR={'auth/invalid-credential':'Неверная почта или пароль.','auth/email-already-in-use':'Эта почта уже занята. Нажми «Войти».','auth/weak-password':'Пароль короче 6 символов.','auth/invalid-email':'Проверь почту, в ней ошибка.','auth/network-request-failed':'Нет интернета. Попробуй позже.','auth/missing-password':'Введи пароль.'};
 function mode(r){reg=r;$('nick').hidden=!r;$('ok').textContent=r?'Создать аккаунт':'Войти';$('sw').textContent=r?'Уже есть аккаунт? Войти':'Нет аккаунта? Создать';$('at').textContent=r?'Новый аккаунт':'Росток';$('er').textContent=''}
 $('sw').onclick=()=>mode(!reg);
 $('ok').onclick=async()=>{
  $('er').textContent='';
  try{
   if(reg){
    const n=$('nick').value.trim();if(!n){$('er').textContent='Придумай ник.';return}
    const cr=await createUserWithEmailAndPassword(auth,$('em').value.trim(),$('pw').value);
    await updateProfile(cr.user,{displayName:n});nick=n;uid=cr.user.uid;pushMe();
   }else await signInWithEmailAndPassword(auth,$('em').value.trim(),$('pw').value);
  }catch(e){$('er').textContent=ERR[e.code]||'Не получилось. Попробуй ещё раз.'}
 };
 $('logout').onclick=()=>{try{localStorage.removeItem('rosto')}catch(e){}store.trees=[];signOut(auth).then(()=>location.reload())};
 onAuthStateChanged(auth,async u=>{
  if(!u){uid=null;$('auth').hidden=false;$('logout').hidden=true;if(unsub)unsub();return}
  uid=u.uid;nick=u.displayName||'Игрок';$('auth').hidden=true;$('logout').hidden=false;
  try{
   const s=await getDoc(doc(db,'players',uid));
   if(s.exists()){const r=s.data().trees||[];
    if(r.length>store.trees.length){store.trees=r;try{localStorage.setItem('rosto',JSON.stringify(store))}catch(e){}renderForest()}else pushMe();
   }else pushMe();
  }catch(e){}
  unsub=onSnapshot(query(collection(db,'players'),orderBy('m','desc'),limit(50)),q=>{const o={};q.forEach(d=>{o[d.id]=d.data()});window.rows=o;renderBoard()},()=>{});
 });
 mode(false);
}
