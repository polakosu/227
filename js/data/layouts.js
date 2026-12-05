"use strict";
function gamingRoom(){ // Blue gaming room fitted into Chambre 2 (x 436-679, y -155-295); rest of the flat keeps the starter layout
 S.nid=1;const B='#7b93c7',N='#5aa0ff';
 const base=starter().filter(i=>!(i.x>436&&i.x<679&&i.y<295));
 return base.concat([
  mk('rug',540,115,90,{w:190,d:130,color:'#33447a'}),
  mk('fltv',457,115,270,{w:180}),mk('tvw',440,115,270),mk('led',477,115,270,{w:170,z:26,color:N}),mk('neon',438,115,270,{w:60,z:188}),
  mk('coffeeD',530,115,90,{w:90,d:50}),mk('led',505,115,90,{w:80,z:8,color:N}),
  mk('sofa2',633,115,90,{color:B}),
  mk('bean',535,248,0,{w:80,d:80,color:'#7d96c8'}),
  mk('gdesk',609,-119,0,{w:140}),mk('gchair',609,-48,180),mk('mon',575,-141,0),mk('mon',640,-141,0),mk('pc',527,-120,0),
  mk('mat',612,-104,0),mk('kbd',601,-99,0),mk('mouse',643,-99,0),mk('hset',664,-104,0),mk('ctrl',553,-98,0),mk('webc',575,-141,0,{z:121}),
  mk('ps5',456,58,270,{z:70}),mk('sbar',456,118,270,{w:90}),
  mk('wshelf',622,-141,0,{w:90,z:130}),mk('led',622,-130,0,{w:80,z:127,color:N}),mk('wshelf',622,-141,0,{w:90,z:165}),mk('led',622,-130,0,{w:80,z:162,color:N}),
  mk('frame',677,55,90,{z:130}),mk('frame',677,115,90,{z:130}),mk('frame',677,175,90,{z:130}),
  mk('arclamp',462,250,270,{w:90,d:45})]);}
// Chambre 1 (x 689-985, y -155-295) arranged by feng shui rules; every other room is left exactly as it is.
function fengChambre1(){
 const inRoom=i=>i.x>689&&i.x<985&&i.y>-155&&i.y<295;
 S.items=S.items.filter(i=>!inRoom(i));
  S.items.push(
  mk('rug',850,20,90,{w:240,d:170,color:'#cdb89a'}),                        // soft rug, extends past both sides and the foot of the bed
  mk('bed160',884,20,90),                                                    // solid wall behind the head, not under the window, feet not in line with the door
  mk('night',964,-82,90),mk('night',964,122,90),                             // matching pair of bedside tables (balance)
  mk('dlamp',964,-82,90,{z:50}),mk('dlamp',964,122,90,{z:50}),               // soft warm light each side
  mk('led',982,20,90,{w:150,z:100,color:'#ffcf6b'}),                         // warm indirect glow behind the headboard
  mk('frame',983.5,20,90,{w:80,z:140,color:'#d8c9b2'}),                      // calm artwork above the bed
  mk('cust',765,20,90,{name:'Bench',w:110,d:38,h:45,color:'#b99a78'}),       // solid support at the foot of the bed
  mk('kallax',863.5,275.5,180,{cols:4,rows:4,w:147,d:39,h:147,name:'Kallax 4×4'}),   // storage on the entrance wall, away from the bed (the wardrobe is in the office)
  mk('kallax',965,220,90,{cols:4,rows:2,w:147,d:39,h:77,name:'Kallax 4×2'}),          // low unit beside the bed, below the bedside-table height line
  mk('plant',955,-135,0),                                                    // one healthy plant, far corner from the bed
  // reading corner by the window (top-left): beanbag, small table for the morning lens routine, soft lamp
  mk('bean',736,-108,0,{w:90,d:90,color:'#c9a98a'}),
  mk('stool',805,-120,0,{name:'Side table (lenses)',w:38,d:38,h:50,color:'#b99a78'}),
  mk('cust',805,-120,180,{name:'Mirror (lenses)',w:18,d:3,h:24,z:50,color:'#d7e3ea'}),   // faces the window wall, never the bed
  mk('lamp',708,-34,0));
 S.o.wallc=S.o.wallc||{};['ch1:0','ch1:2','ch1:3'].forEach(id=>S.o.wallc[id]='#eadfce');S.o.wallc['ch1:1']='#d9c6ae';   // warm, calm earth tones
 save();renderPlan();}
function starter(){S.nid=1;return[
 mk('sofa2',46,187,270),mk('coffee',150,187,90),mk('tv',405,187,90,{w:140}),mk('arm',65,60,0),mk('rug',130,187,90,{w:200,d:140,x:128}),
 mk('dt140',200,360,0),mk('chair',165,293,0),mk('chair',235,293,0),mk('chair',165,427,180),mk('chair',235,427,180),mk('fridge',32,470,0),
 mk('bed160',840,-54,0),mk('night',738,-130,0),mk('night',942,-130,0),mk('ward200',720,90,270),
 mk('bed90',625,-54,0),mk('desk',643,130,90),mk('ochair',595,130,270),mk('ward100',467,215,270),
 mk('wash',952,338,0)];}
