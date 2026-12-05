"use strict";
/* ============ boot ============ */
(function(){
 let saved=null;try{saved=JSON.parse(localStorage.getItem(LS)||'null');}catch(e){}
 if(saved&&Array.isArray(saved.items)){S.items=saved.items;migrate();S.nid=saved.nid||saved.items.length+1;S.windows=saved.windows||defWin();Object.assign(S.o,saved.o||{});}
 else S.items=starter();
 syncOptionInputs();
 bindInsp();buildCatalog();renderPlan();buildInspector();
 hist=[snap()];hi=0;btns();fit();watchSize();
 openPlanFromLink(!!saved);
})();
