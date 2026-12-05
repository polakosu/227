"use strict";
/* ============ keyboard ============ */
addEventListener('keydown',e=>{
 if(typeof on3!=='undefined'&&on3&&T3&&T3.walk)return;
 const tag=(e.target.tagName||'').toLowerCase();
 if(tag==='input'&&e.key!=='Escape')return;
 const it=selItem(),k=e.key.toLowerCase();
 if((e.ctrlKey||e.metaKey)&&k==='z'){e.preventDefault();e.shiftKey?redo():undo();return;}
 if((e.ctrlKey||e.metaKey)&&k==='y'){e.preventDefault();redo();return;}
 if((e.ctrlKey||e.metaKey)&&k==='d'){e.preventDefault();dupSel();return;}
 if(k==='escape'){S.pend=null;if(S.draft){S.draft=null;drag=null;}if(document.activeElement)document.activeElement.blur();select(null);return;}
 if(!e.ctrlKey&&!e.metaKey){const tk={v:'select',m:'measure',p:'pen',l:'line',b:'rect',o:'ellipse',t:'text'}[k];if(tk){setTool(tk);return;}}
 if((e.ctrlKey||e.metaKey)&&k==='a'){e.preventDefault();setGroup(S.items.map(i=>i.id));return;}
 const tg=targets();if(!tg.length)return;
 if(k==='delete'||k==='backspace'){e.preventDefault();delSel();}
 else if(k==='r'){rotSel(e.shiftKey?-90:90);}
 else if(k==='pageup'||k==='pagedown'){e.preventDefault();shiftZ(tg,(k==='pageup'?1:-1)*(e.shiftKey?20:5));}
 else if(k.startsWith('arrow')){e.preventDefault();const n=e.shiftKey?10:1;
  for(const t of tg){if(t.locked)continue;if(k==='arrowleft')t.x-=n;if(k==='arrowright')t.x+=n;if(k==='arrowup')t.y-=n;if(k==='arrowdown')t.y+=n;}
  clearTimeout(keyboardCommit.t);keyboardCommit.t=setTimeout(keyboardCommit,400);renderDyn();}
});
function keyboardCommit(){commit();}
