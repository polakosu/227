"use strict";
/* ============ catalog / rooms ============ */
function buildCatalog(){
 const q=(S.catq||'').trim().toLowerCase();let open={};try{open=JSON.parse(localStorage.getItem('fp-cat-open')||'{}');}catch(e){}
 const opt=(n)=>[1,2,3,4,5].map(i=>`<option value="${i}" ${i===n?'selected':''}>${i}</option>`).join('');
 const kxBox=`<div style="color:var(--mut);font-size:11px;margin:8px 0 4px">IKEA Kallax — every size</div>
  <div style="display:flex;gap:5px;align-items:center;flex-wrap:wrap"><select id="kx-c">${opt(2)}</select>wide ×<select id="kx-r">${opt(2)}</select>tall<button id="kx-add">Add</button></div>
  <div id="kx-info" style="color:var(--mut);font-size:11px;margin-top:4px"></div>`;
 let html='';
 CAT.forEach(([g,l],gi)=>{
  const items=l.filter(a=>!q||(a[1]+' '+g+' '+a[0]).toLowerCase().includes(q)),showKx=g==='Storage & shelving'&&(!q||'kallax ikea shelf'.includes(q)||q.includes('kallax'));
  if(!items.length&&!showKx)return;
  const isOpen=q?true:(open[g]!==undefined?open[g]:gi===0);
  html+=`<details data-g="${g}" ${isOpen?'open':''}><summary>${g}<span class="cnt">${items.length+(showKx?' + Kallax':'')}</span></summary><div class="cat">${items.map(a=>`<button data-k="${a[0]}"><span><i style="background:${a[5]}"></i>${a[1]}</span><small>${fmt(a[2])} × ${fmt(a[3])}${S.o.units==='cm'?' cm':''}</small></button>`).join('')}</div>${showKx?kxBox:''}</details>`;});
 $('#catalog').innerHTML=html||'<div style="color:var(--mut);font-size:12px;padding:6px 2px">Nothing matches "'+esc(q)+'".</div>';
 const kxi=()=>{if(!$('#kx-c'))return;const c=+$('#kx-c').value,r=+$('#kx-r').value;$('#kx-info').textContent=`${fmt(KX(c))} wide × ${fmt(KX(r))} tall × ${fmt(39)} deep${S.o.units==='cm'?' cm':''} · ${c*r} cube${c*r>1?'s':''}`;};
 if($('#kx-c')){$('#kx-c').onchange=$('#kx-r').onchange=kxi;kxi();}
 if($('#kx-add'))$('#kx-add').onclick=()=>{const c=+$('#kx-c').value,r=+$('#kx-r').value,k=addItem('kallax');k.cols=c;k.rows=r;k.w=KX(c);k.d=39;k.h=KX(r);k.name=`Kallax ${c}×${r}`;commit();render();};
 $('#catalog').querySelectorAll('button[data-k]').forEach(b=>b.onclick=()=>addItem(b.dataset.k));
 $('#rooms').innerHTML=ROOMS.map(r=>{const a=r.rects.reduce((s,q)=>s+(q[2]-q[0])*(q[3]-q[1]),0);return `<tr><td>${r.n}</td><td>${(a/10000).toFixed(1)} m²</td></tr>`;}).join('')
  +`<tr><td><b>Total (excl. loggia)</b></td><td><b>${(ROOMS.filter(r=>r.id!=='log').reduce((s,r)=>s+r.rects.reduce((t,q)=>t+(q[2]-q[0])*(q[3]-q[1]),0),0)/10000).toFixed(1)} m²</b></td></tr>`
  +`<tr><td colspan="2" style="padding-top:8px;color:var(--mut)">Official areas (from the plan)</td></tr>`+[['Entrée',4.90],['Séjour / Cuisine',21.80],['Dégagement',3.10],['Chambre 1',13.30],['Chambre 2',11.90],['Salle de bains',5.30],['WC',1.90]].map(([n,a])=>`<tr><td>${n}</td><td>${a.toFixed(2)} m²</td></tr>`).join('')+`<tr><td><b>Surface habitable</b></td><td><b>62.20 m²</b></td></tr><tr><td>Loggia</td><td>4.30 m²</td></tr><tr><td><b>Total privatif</b></td><td><b>66.50 m²</b></td></tr>`;}
