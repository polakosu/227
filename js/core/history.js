"use strict";
/* ============ history / persistence ============ */
const snap=()=>JSON.stringify({items:S.items,nid:S.nid,windows:S.windows});
function commit(){const s=snap();if(hist[hi]===s)return;hist=hist.slice(0,hi+1);hist.push(s);if(hist.length>150)hist.shift();hi=hist.length-1;save();btns();}
function migrate(){S.items.forEach(i=>{if(i.key==='mon'&&i.kind!=='monitor'){i.kind='monitor';if(i.h===36){i.h=46;}if(i.z===76)i.z=75;if(i.d===20)i.d=22;}});}
function load(s){const o=JSON.parse(s);S.items=o.items;migrate();S.nid=o.nid;S.windows=o.windows||defWin();if(!S.items.find(i=>i.id===S.sel))S.sel=null;if(!S.windows.find(w=>w.id===S.selWin))S.selWin=null;renderPlan();buildInspector();}
function undo(){if(hi>0){hi--;load(hist[hi]);save();render();}}
function redo(){if(hi<hist.length-1){hi++;load(hist[hi]);save();render();}}
function save(){try{localStorage.setItem(LS,JSON.stringify({items:S.items,nid:S.nid,windows:S.windows,o:S.o}));}catch(e){}}
function btns(){$('#b-undo').disabled=hi<=0;$('#b-redo').disabled=hi>=hist.length-1;}
function render(){renderDyn();btns();}
function toast(t){const e=$('#toast');e.textContent=t;e.classList.add('show');clearTimeout(toast.t);toast.t=setTimeout(()=>e.classList.remove('show'),1800);}
