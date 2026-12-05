"use strict";
/* ============ mobile bar ============ */
(function(){
 const B=document.body,tog=c=>{const o=B.classList.contains(c);B.classList.remove('sh-left','sh-right');if(!o)B.classList.add(c);setTimeout(fit,60);};
 $('#mb-add').onclick=()=>tog('sh-left');$('#mb-props').onclick=()=>tog('sh-right');
 $('#mb-fit').onclick=()=>{B.classList.remove('sh-left','sh-right');fit();};
 $('#mb-saves').onclick=()=>$('#b-saves').click();
 $('#catalog').addEventListener('click',e=>{if(e.target.closest('.cat button')&&innerWidth<=900)B.classList.remove('sh-left');});
})();
