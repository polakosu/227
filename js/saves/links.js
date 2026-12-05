"use strict";
/* ============ plan links ============
   ?plan=<id>    a built-in plan from plans/
   #plan=<data>  a whole plan packed into the link itself (compressed), so it needs no server */
const LINK_MAX=2000000; // bytes of unpacked JSON we accept

const builtinLink=id=>location.origin+location.pathname+'?plan='+encodeURIComponent(id);

async function packPlan(name,data){
 const z=new Blob([JSON.stringify({name,data})]).stream().pipeThrough(new CompressionStream('deflate-raw'));
 const bytes=new Uint8Array(await new Response(z).arrayBuffer());
 let s='';for(let i=0;i<bytes.length;i+=8192)s+=String.fromCharCode(...bytes.subarray(i,i+8192));
 return btoa(s).replace(/\+/g,'-').replace(/\//g,'_').replace(/=+$/,'');}

async function unpackPlan(text){
 const bytes=Uint8Array.from(atob(text.replace(/-/g,'+').replace(/_/g,'/')),c=>c.charCodeAt(0));
 const r=new Blob([bytes]).stream().pipeThrough(new DecompressionStream('deflate-raw')).getReader(),parts=[];let n=0;
 for(;;){const{done,value}=await r.read();if(done)break;n+=value.length;if(n>LINK_MAX){r.cancel();throw new Error('plan too large');}parts.push(value);}
 const p=JSON.parse(await new Blob(parts).text());
 return{name:String(p.name||'Shared plan').slice(0,80),data:cleanLayout(p.data)};}

const packedLink=async(name,data)=>location.origin+location.pathname+'#plan='+await packPlan(name,cleanLayout(data));

/* Runs at start and when a link is pasted into an open tab. The plan is then dropped from the
   address so a reload keeps your own edits. */
async function openPlanFromLink(hadWork){
 const id=new URLSearchParams(location.search).get('plan'),packed=location.hash.startsWith('#plan=')?location.hash.slice(6):'';
 if(!id&&!packed)return;
 history.replaceState(null,'',location.pathname);
 let p=null;
 try{p=packed?await unpackPlan(packed):await builtinStore.get(id);}
 catch(_){alert(packed?'This plan link is damaged or incomplete. Ask for it again.':'Could not load this plan. Check your connection.');return;}
 if(!p){alert('This plan link no longer works: the plan was not found.');return;}
 if(hadWork&&!confirm('Open "'+p.name+'"? It replaces the layout you have open here. (Undo brings the furniture back)'))return;
 applyLayout(p.data);curPlan.id=packed?null:id;toast('Opened "'+p.name+'"');}
addEventListener('hashchange',()=>openPlanFromLink(true));
