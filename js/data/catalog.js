"use strict";
/* ============ catalog ============ */
const CAT_RAW=[
['Living',[
 ['sofa3','Sofa',210,95,'sofa','#a9bdd3'],['sofa2','Sofa 2-seat',160,90,'sofa','#a9bdd3'],['arm','Armchair',80,85,'sofa','#c6b4d6'],
 ['coffee','Coffee table',110,60,'rect','#d8c3a5'],['coffeeR','Round table',80,80,'round','#d8c3a5'],['tv','TV unit',160,40,'rect','#c9b595'],
 ['shelf','Bookshelf',80,30,'rect','#c9b595'],['side','Sideboard',160,40,'rect','#c9b595'],['rug','Rug',200,140,'rug','#e8b9a3'],['rugR','Round rug',160,160,'rug','#e8b9a3'],['lamp','Lamp',35,35,'round','#f2d98a'],['arclamp','Arc lamp',140,50,'arclamp','#1b1b1f',{h:210}],['bean','Beanbag',90,90,'bean','#e6794f',{h:60}],['beanL','Beanbag XL',110,110,'bean','#4f8fe6',{h:70}]]],
['Gaming setup',[
 ['fltv','Floating TV unit',200,40,'rect','#e8ecf3',{h:40,z:30}],['tvw','TV 65"',145,8,'rect','#0b0d12',{h:84,z:95}],
 ['gdesk','Gaming desk',160,70,'rect','#2a2d36',{h:75}],['gchair','Gaming chair',65,65,'chair','#1c1f26',{h:125}],
 ['mon','27" monitor',62,22,'monitor','#14161b',{h:46,z:75}],['monU','34" ultrawide',82,24,'monitor','#14161b',{h:47,z:75}],['pc','PC tower',22,45,'rect','#15181f',{h:46}],
 ['kbd','Keyboard',44,14,'kbd','#1b1d24',{h:3,z:75}],['kbdT','Keyboard (TKL)',36,14,'kbd','#1b1d24',{h:3,z:75}],['mouse','Gaming mouse',7,12,'mouse','#1b1d24',{h:4,z:75}],
 ['mpad','Mouse pad',35,30,'mat','#1a2a55',{h:.3,z:75}],['mat','Desk mat',90,40,'mat','#1a2a55',{h:.4,z:75}],['matXL','Desk mat XL',120,60,'mat','#1a2a55',{h:.4,z:75}],
 ['hset','Headset + stand',12,12,'hset','#2a2d36',{h:26,z:75}],['ctrl','Controller',16,11,'ctrl','#1b1d24',{h:6,z:75}],['ps5','Game console',10,26,'console','#f2f2f2',{h:39}],
 ['spk','Speaker',13,15,'spk','#1b1d24',{h:24,z:75}],['sbar','Soundbar',90,9,'sbar','#1b1d24',{h:6,z:70}],['mic','Mic + boom arm',40,12,'mic','#6b7280',{h:34,z:75}],
 ['dlamp','Desk lamp',20,20,'dlamp','#e6e6e6',{h:42,z:75}],['lap','Laptop',34,24,'laptop','#8d97a6',{h:23,z:75}],['webc','Webcam',8,5,'webc','#1b1d24',{h:5,z:121}],
 ['coffeeD','Coffee table (dark)',110,60,'rect','#15171d',{h:40}],['frame','Poster / frame',40,3,'rect','#e8e8e8',{h:60,z:160}],
 ['neon','Neon sign',60,3,'led','#5aa0ff',{h:35,z:160}]]],
['Room dividers',[
 ['shoji3','Shoji screen 3-panel',110,26,'screen','#1b1b1b',{h:180}],['shoji4','Shoji screen 4-panel',147,26,'screen','#1b1b1b',{h:180}],['shoji6','Shoji screen 6-panel',220,26,'screen','#1b1b1b',{h:180}]]],
['Shelves & lights',[
 ['wshelfS','Wall shelf short',50,20,'rect','#d8c3a5',{h:4,z:140}],['wshelf','Wall shelf',80,25,'rect','#d8c3a5',{h:4,z:140}],['wshelfL','Wall shelf long',120,25,'rect','#d8c3a5',{h:4,z:140}],
 ['led','LED strip (warm)',200,4,'led','#ffcf6b',{h:2,z:235}],['ledC','LED strip (cool)',200,4,'led','#9fd4ff',{h:2,z:235}],['ledP','LED strip (pink)',200,4,'led','#ff6bd6',{h:2,z:235}]]],
['Dining & kitchen',[
 ['dt140','Dining table',140,80,'rect','#e0c9a6'],['dt180','Dining table L',180,90,'rect','#e0c9a6'],['dtR','Round table',110,110,'round','#e0c9a6'],
 ['chair','Chair',45,48,'chair','#bfa27a'],['stool','Bar stool',38,38,'round','#bfa27a'],['isl','Island',120,60,'rect','#d6d2c8'],
 ['fridge','Fridge',60,65,'rect','#dfe4ea'],['fridgeL','Fridge XL',90,70,'rect','#dfe4ea'],['dish','Dishwasher',60,60,'rect','#dfe4ea'],
 ['wash','Washer',60,60,'rect','#dfe4ea'],['dryer','Dryer',60,60,'rect','#dfe4ea']]],
['Bedroom',[
 ['bed90','Single bed',90,200,'bed','#b6cfc0'],['bed140','Double bed 140',140,190,'bed','#b6cfc0'],['bed160','Double bed',160,200,'bed','#b6cfc0'],['bed180','King bed',180,200,'bed','#b6cfc0'],
 ['night','Nightstand',45,40,'rect','#c9b595'],['ward100','Wardrobe',100,60,'rect','#cdbfa8'],['ward200','Wardrobe L',200,60,'rect','#cdbfa8'],
 ['dress','Dresser',120,50,'rect','#cdbfa8'],['crib','Crib',60,120,'bed','#e6d7a8']]],
['Office & other',[
 ['desk','Desk',140,70,'rect','#d3bf9f'],['ochair','Office chair',55,55,'chair','#8d97a6'],['plant','Plant',40,40,'round','#9cc79a'],['cust','Custom box',100,50,'rect','#c8ccd2']]]
];
const CAT_NAMES={sofa3:'Sofa 3-seat',coffeeR:'Round coffee table',dtR:'Round dining table',chair:'Dining chair',bed160:'Double bed 160',tv:'TV unit (floor)',tvw:'TV 65" (wall)',cust:'Custom box'};
const CAT_GROUPS=[
 ['Seating',['sofa3','sofa2','arm','bean','beanL','chair','stool','ochair','gchair']],
 ['Tables & desks',['coffee','coffeeR','coffeeD','dt140','dt180','dtR','desk','gdesk']],
 ['Bedroom',['bed90','bed140','bed160','bed180','crib','night','dress','ward100','ward200']],
 ['Storage & shelving',['shelf','side','tv','fltv','wshelfS','wshelf','wshelfL']],
 ['Kitchen & appliances',['isl','fridge','fridgeL','dish','wash','dryer']],
 ['Lighting',['lamp','arclamp','dlamp','led','ledC','ledP','neon']],
 ['Gaming & tech',['tvw','mon','monU','pc','lap','kbd','kbdT','mouse','mpad','mat','matXL','hset','ctrl','ps5','spk','sbar','mic','webc']],
 ['Decor & dividers',['rug','rugR','plant','frame','shoji3','shoji4','shoji6','cust']]];
const CAT=(()=>{const by={},used=new Set();CAT_RAW.forEach(([g,l])=>l.forEach(a=>{by[a[0]]=a;if(CAT_NAMES[a[0]])a[1]=CAT_NAMES[a[0]];}));
 const out=CAT_GROUPS.map(([g,ks])=>[g,ks.filter(k=>by[k]).map(k=>{used.add(k);return by[k];})]);
 const rest=Object.keys(by).filter(k=>!used.has(k)).map(k=>by[k]);if(rest.length)out.push(['Other',rest]);return out;})();
const CATMAP={};CAT_RAW.forEach(([g,l])=>l.forEach(a=>CATMAP[a[0]]={key:a[0],name:a[1],w:a[2],d:a[3],kind:a[4],color:a[5],...(a[6]||{})}));
CATMAP.kallax={key:'kallax',name:'Kallax',w:77,d:39,kind:'kallax',color:'#f1efe9'};
const KX=n=>7+35*n; // IKEA Kallax outer size for n cells (42, 77, 112, 147, 182)
