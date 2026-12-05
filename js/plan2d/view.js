"use strict";
/* ============ view ============ */
function setView(){const r=svg.getBoundingClientRect();if(!r.width||!r.height)return;svg.setAttribute('viewBox',`${V.x} ${V.y} ${r.width/V.k} ${r.height/V.k}`);}
function fit(){const r=svg.getBoundingClientRect();if(!r.width||!r.height)return;const w=BOUNDS.x1-BOUNDS.x0,h=BOUNDS.y1-BOUNDS.y0;V.k=Math.min(r.width/w,r.height/h);V.x=BOUNDS.x0-(r.width/V.k-w)/2;V.y=BOUNDS.y0-(r.height/V.k-h)/2;setView();renderDyn();}
function zoomAt(f,cx,cy){const r=svg.getBoundingClientRect(),wx=V.x+(cx-r.left)/V.k,wy=V.y+(cy-r.top)/V.k;V.k=Math.min(8,Math.max(.25,V.k*f));V.x=wx-(cx-r.left)/V.k;V.y=wy-(cy-r.top)/V.k;setView();renderDyn();}
const world=e=>{const r=svg.getBoundingClientRect();return[V.x+(e.clientX-r.left)/V.k,V.y+(e.clientY-r.top)/V.k];};
let fitted=false;
/* started by boot.js: the callback needs every script to be loaded */
function watchSize(){new ResizeObserver(()=>{const r=svg.getBoundingClientRect();if(!r.width||!r.height)return;if(!fitted){fitted=true;fit();return;}setView();renderDyn();}).observe(svg);}
