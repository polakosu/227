"use strict";
/* ============ where plans live. Every store has list() and get(id); writable ones also create / update / remove ============ */

/* plans/*.json in this repository: published with the site, read-only in the app */
const builtinStore={
 async list(){const r=await fetch('plans/index.json',{cache:'no-cache'});if(!r.ok)throw new Error('HTTP '+r.status);return r.json();},
 async get(id){
  const p=(await this.list()).find(q=>q.id===id);if(!p)return null;
  const r=await fetch('plans/'+encodeURIComponent(id)+'.json',{cache:'no-cache'});if(!r.ok)throw new Error('HTTP '+r.status);
  return{...p,data:await r.json()};}
};

/* this browser only (same storage key as before, so older saves still show up) */
const localStore={
 KEY:'fp-pages-saves',
 read(){let v=null;try{v=JSON.parse(localStorage.getItem(this.KEY));}catch(_){}return v&&v.saves?v:{saves:{},gone:[]};},
 write(v){localStorage.setItem(this.KEY,JSON.stringify(v));},
 async list(){return Object.values(this.read().saves).map(({data,...s})=>s).sort((a,b)=>b.updated-a.updated);},
 async get(id){return this.read().saves[id]||null;},
 async create(name,data){
  const v=this.read(),id=Array.from(crypto.getRandomValues(new Uint8Array(16)),x=>x.toString(16).padStart(2,'0')).join(''),now=Math.floor(Date.now()/1000);
  v.saves[id]={id,name,created:now,updated:now,data};this.write(v);return v.saves[id];},
 async update(id,patch){const v=this.read();if(!v.saves[id])throw new Error('This save no longer exists');Object.assign(v.saves[id],patch,{updated:Math.floor(Date.now()/1000)});this.write(v);},
 async remove(id){const v=this.read();delete v.saves[id];this.write(v);}
};
