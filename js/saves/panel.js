"use strict";
/* ============ saves window ============ */
const curPlan={ // id of the plan you last loaded or saved
 get id(){try{return localStorage.getItem('fp-cur-save');}catch(_){return null;}},
 set id(v){try{v?localStorage.setItem('fp-cur-save',v):localStorage.removeItem('fp-cur-save');}catch(_){}}};

(function(){
 const bg=$('#sv-bg'),L=$('#sv-list'),nameIn=$('#sv-name');
 const when=t=>new Date(t*1000).toLocaleString([],{dateStyle:'medium',timeStyle:'short'});
 const GROUPS=[
  {title:'Your saves',store:localStore,edit:true,empty:'No saves yet. Name one below.'},
  {title:'Built in',store:builtinStore,edit:false,empty:'None.'}];

 async function copyLink(url){try{await navigator.clipboard.writeText(url);toast('Link copied');}catch(_){prompt('Copy this link',url);}}

 const ACTIONS={
  async load(g,s){const p=await g.store.get(s.id);if(!p)throw new Error('This plan no longer exists');applyLayout(p.data);curPlan.id=s.id;toast('Loaded "'+s.name+'"');},
  async link(g,s){
   if(g.store===builtinStore)return copyLink(builtinLink(s.id));
   const p=await g.store.get(s.id);if(!p)throw new Error('This plan no longer exists');
   return copyLink(await packedLink(p.name,p.data));},
  async over(g,s){if(!confirm('Overwrite "'+s.name+'" with the current layout? Links you already sent keep the old version.'))return;await g.store.update(s.id,{data:layoutState()});curPlan.id=s.id;toast('Saved');},
  async ren(g,s){const n=(prompt('New name',s.name)||'').trim().slice(0,80);if(n)await g.store.update(s.id,{name:n});},
  async del(g,s){if(!confirm('Delete "'+s.name+'"? This can\'t be undone.'))return;await g.store.remove(s.id);if(curPlan.id===s.id)curPlan.id=null;}};

 function row(g,s){
  const d=document.createElement('div');d.className='sv-row'+(s.id===curPlan.id?' cur':'');
  const b=[['load','Load','on'],['link','Copy link','']];
  if(g.edit)b.push(['over','Overwrite',''],['ren','Rename',''],['del','Delete','danger']);
  d.innerHTML='<div class="nm">'+esc(s.name)+(s.updated?'<small>Updated '+esc(when(s.updated))+'</small>':'')+'</div>'
   +b.map(([a,t,c])=>`<button data-a="${a}" class="${c}">${t}</button>`).join('');
  d.onclick=async e=>{const a=e.target.dataset&&e.target.dataset.a;if(!a)return;
   try{await ACTIONS[a](g,s);}catch(err){alert('Could not do that: '+err.message);}
   refresh();};
  return d;}

 let run=0;
 async function refresh(){
  const me=++run,lists=await Promise.all(GROUPS.map(g=>g.store.list().catch(err=>err)));
  if(me!==run)return; // a newer refresh is on its way
  L.innerHTML='<div class="sv-none">Your saves stay in this browser. To show a plan to someone, send them its <b>Copy link</b>.</div>';
  let cur='';
  GROUPS.forEach((g,k)=>{const l=lists[k];
   L.insertAdjacentHTML('beforeend','<h3>'+g.title+'</h3>');
   if(l instanceof Error)L.insertAdjacentHTML('beforeend','<div class="msg bad">Can\'t load these: '+esc(l.message)+'</div>');
   else if(!l.length)L.insertAdjacentHTML('beforeend','<div class="sv-none">'+g.empty+'</div>');
   else l.forEach(s=>{if(s.id===curPlan.id)cur=s.name;L.appendChild(row(g,s));});});
  $('#sv-cur').textContent=cur?'— current: '+cur:'';
 }

 $('#b-saves').onclick=()=>{bg.classList.add('show');refresh();};
 $('#sv-x').onclick=()=>bg.classList.remove('show');
 bg.onclick=e=>{if(e.target===bg)bg.classList.remove('show');};
 $('#sv-add').onclick=async()=>{
  const n=nameIn.value.trim()||('Plan '+new Date().toLocaleString());
  try{const s=await localStore.create(n,layoutState());curPlan.id=s.id;nameIn.value='';toast('Saved "'+n+'"');}
  catch(err){alert('Not saved: '+err.message);}
  refresh();};
 nameIn.onkeydown=e=>{if(e.key==='Enter')$('#sv-add').click();};
})();
