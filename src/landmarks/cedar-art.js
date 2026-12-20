// Printed panels and cut lettering on Ashton Street. All lettering, the glass
// etching and the block paving are drawn locally for the standalone game.
import {atlas,surfaces} from './surfaces.js';
import {campusArt} from './campus-art.js';
import {rng} from '../geom.js';

export function cedarArt(T){
  const {a,art,tile,rect,decals}=atlas(T);
  const {canvas,texture}=surfaces(T),rand=rng(1933);
  const logo=canvas(812,212);
  logo.drawImage(campusArt(T).decals.map.image,0,0,1160,303,0,0,812,212);
  logo.globalCompositeOperation='source-in';
  logo.fillStyle='#f6f6ff';logo.fillRect(0,0,812,212);

  function path(d,fill,stroke,width=1){
    const p=new Path2D(d);
    if(fill){a.fillStyle=fill;a.fill(p)}
    if(stroke){a.lineWidth=width;a.strokeStyle=stroke;a.stroke(p)}
  }
  // Place each baseline independently so the raised type retains its
  // proportions on browsers with different system font metrics.
  function fit(s,x,y,w,h,font,ink,bold=0){
    a.save();a.font=font;a.textBaseline='alphabetic';a.textAlign='left';
    const metrics=a.measureText(s);
    a.translate(x,y);a.scale(w/metrics.width,h/(metrics.actualBoundingBoxAscent||70));
    a.fillStyle=ink;a.fillText(s,0,0);
    if(bold){a.shadowColor='transparent';a.lineWidth=bold;a.strokeStyle=ink;a.strokeText(s,0,0)}
    a.restore();
  }
  const heavy='900 100px "Arial Black",Arial,sans-serif';
  const light='100px "Avenir Next",Arial,sans-serif';
  const serif='100px "Times New Roman",serif';
  const gold='#f3bd50';
  function school(x,y,scale){
    a.save();a.translate(x,y);a.scale(scale,scale);
    for(const [s,dy,w,h,font,colour,weight] of [
      ['LIVERPOOL',0,883,99,heavy,gold,3.2],
      ['SCHOOL',115,647,103,light,'#ffce65',0],
      ['OF',227,231,103,light,'#ffce65',0],
      ['MEDICINE',356,780,101,heavy,'#fffdf4',3.2]
    ]){
      a.shadowColor='#0d1647a9';a.shadowOffsetY=7*scale;a.shadowOffsetX=3*scale;a.shadowBlur=7*scale;
      fit(s,0,dy,w,h,font,colour,weight);
    }
    a.restore();
  }
  art.welcome=tile(0,0,1200,1000,(w,h)=>{
    const blue=a.createLinearGradient(50,0,390,960);
    blue.addColorStop(0,'#122463');blue.addColorStop(.53,'#22337a');blue.addColorStop(1,'#384c86');
    rect(0,0,w,h,blue);
    path('M0 944L964 0H1200V1000H0Z','#9697d138');
    path('M0 0H890L1200 300V574L570 0Z','#070c2b25');
    // Reflections of the brick bays and tall casements opposite.
    for(let k=0;k<10;k++){
      const x=130*k,y=236+34*Math.sin(k);
      rect(x,y,112,566,'#0a16300e');
      for(let j=0;j<3;j++)rect(x+9,y+147*j,81,100,'#bfdaf014');
      rect(x+51,y,6,540,'#1118330e');
    }
    // Arc of the white lecture theatre facade reflected across the street.
    path('M392 15Q944 124 1142 500L1142 846Q987 610 392 584Z','#b8cce522');
    for(let j=0;j<3;j++){
      a.save();a.translate(0,j*129);
      path('M434 140Q924 203 1133 530L1133 609Q920 307 434 235Z','#12184730');
      a.restore();
    }
    path('M0 860Q685 679 1200 910V1000H0Z','#16264828');
    rect(0,982,w,18,'#f6bc43');
    a.drawImage(logo.canvas,67,55,450,118);
    fit('welcome to the',65,306,562,73,'italic 100px Georgia,serif','#ffd271');
    school(65,454,1);
    // Seams and pairs of polished fixings in the clear cover.
    for(const x of [302,601,900]){
      rect(x,0,2,980,'#1016394d');rect(x+2,0,1.5,980,'#bfe0fc44');
    }
    for(const y of [312,670])rect(0,y,w,2,'#a7bdff3a');
    for(const x of [9,294,311,593,610,892,909,1190])for(const y of [10,303,321,661,679,969]){
      a.beginPath();a.arc(x,y,3.2,0,Math.PI*2);a.fillStyle='#28335e';a.fill();
      a.beginPath();a.arc(x,y-1,2.5,0,Math.PI*2);a.fillStyle='#d6d9dd';a.fill();
    }
  });

  // Gold film on the right-hand doors and sidelights, drawn on a single
  // coordinate system so the section continues through the mullions.
  art.section=tile(1208,0,836,1000,()=>{
    const foil=a.createLinearGradient(86,650,816,367);
    foil.addColorStop(0,'#6c5639');foil.addColorStop(.48,'#92764b');foil.addColorStop(1,'#9e8255');
    path('M0 578L640 0H840V1000H0Z',foil);
    a.save();
    a.clip(new Path2D('M0 578L640 0H840V1000H0Z'));
    a.translate(123,42);a.scale(.83,.93);
    const ivory='#e2d3ad',ink='#946e43',shade='#b89966';
    const outline='M379 102C531 32 802 97 855 308Q913 548 762 688L715 748Q683 818 710 950L455 960L439 860Q413 838 305 871Q227 880 229 817L232 790L214 770L227 753L207 737L224 699L178 685Q147 681 179 637L242 527Q199 426 237 338Q252 179 379 102Z';
    path(outline,ivory,ivory,7);
    path('M243 460C211 267 396 89 603 126C793 136 895 365 782 517Q731 595 628 554Q510 509 423 456Q383 429 243 460Z',shade,ink,3);
    // Engraved contours around the vault and radial hatching.
    a.save();a.clip(new Path2D(outline));
    for(let j=0;j<128;j++){
      const t=3.06+j*.026,c=Math.cos(t),s=Math.sin(t),r=1+rand()*.065;
      path('M'+(525+289*c)+' '+(413+303*s)+'l'+(r*62*c)+' '+(r*57*s),null,ink,rand()*1.6+.6);
    }
    for(let j=0;j<4;j++){
      a.beginPath();a.ellipse(524,395,291+j*6,280+j*6,-.05,Math.PI,6.7);
      a.strokeStyle=j%2?ivory:ink;a.lineWidth=2;a.stroke();
    }
    a.restore();
    for(let j=0;j<60;j++){
      const y=134+6.65*j;
      path('M225 '+y+'q236 -36 615 44',null,'#ffecca66',1.4);
    }
    // Scalloped cortical folds either side of the arch of the callosum.
    for(let j=0;j<23;j++){
      const t=3.02+j*.157;
      a.save();a.translate(521+245*Math.cos(t),389+221*Math.sin(t));a.rotate(t+Math.PI/2);
      const depth=45+rand()*49;
      path('M-19 20Q-27 -31 0 -30Q25 -31 19 23L12 '+depth+'Q-12 88 -19 20',ivory,ink,2.25);
      path('M-14 3Q-7 -42 12 -8L5 19Q-10 8 0 2L-6 '+depth,null,shade,3.2);
      a.restore();
    }
    path('M309 414C339 293 475 241 598 290Q703 321 668 410Q650 449 606 448L517 426Q451 480 333 441Z',ivory,ink,3);
    path('M354 411C354 317 562 265 621 350Q670 424 541 405L485 380L433 409Z',ink,shade,5);
    path('M339 429Q436 442 528 391L574 432L629 547L593 585L507 506L407 490Z',ivory,shade,4);
    path('M692 518Q805 532 730 647Q686 714 589 632Q553 605 610 568Z',ivory,ink,3);
    for(let i=0;i<27;i++)path('M623 631Q'+(653+4*i)+' '+(592+2*i)+' '+(598+5*i)+' '+(595-37*Math.sin(i*.13)),null,ink,2);
    path('M488 508L569 552Q593 616 623 653L609 715L668 918L612 918L542 705L525 655L479 613Z',ivory,ink,5);
    path('M241 535Q329 459 444 492L475 611Q396 585 186 663Z',shade,ink,5);
    for(let i=0;i<10;i++)path('M239 '+(584+i*6)+'q75 -64 180 -57',null,ivory,2);
    path('M213 698Q300 653 415 649Q487 658 461 769L388 742Q292 692 218 743Z',ink,shade,3);
    path('M231 761Q374 653 449 773L452 846Q344 796 231 794Z',shade,ivory,4);
    path('M238 490Q229 461 282 469Q303 511 271 531L239 523Z',ink,shade,4);
    path('M229 499Q175 560 163 608L116 669Q103 690 178 698L199 721L182 746L206 757L193 769L224 795Q176 879 287 886L392 873',null,ivory,9);
    for(let i=0;i<21;i++)path('M'+(272+i*8)+' 756q22 -40 18 26',null,ink,1.5);
    for(let i=0;i<13;i++)path('M'+(617+i*6)+' 702l56 211',null,shade,1.7);
    for(let i=0;i<9;i++){
      const y=635+i*35;a.save();a.translate(527+i*7,y);a.rotate(-.16);
      path('M0 0L52 0L63 22L12 29L-4 21Z',shade,ink,2);a.restore();
    }
    for(let i=0;i<26000;i++)rect(rand()*840,87+rand()*872,1+rand()*2,1+rand()*4,rand()<.5?'#fff2c139':'#5b401e47');
    rect(-148,0,1010,1040,'#283e474d');
    a.restore();
  });
  art.letters=tile(0,1008,1680,164,()=>{
    fit('SCHOOL OF MEDICINE',20,141,1640,119,serif,'#fff',1.4);
  });
  art.pioneers=tile(0,1180,552,226,()=>{
    fit('MEDICAL',10,100,447,89,heavy,'white',2.5);
    fit('PIONEERS',10,207,532,89,heavy,'white',2.5);
  });
  art.automatic=tile(560,1180,236,230,(w,h)=>{
    rect(0,0,w,h,'#f9f9f2');
    a.beginPath();a.arc(118,82,69,0,Math.PI*2);a.fillStyle='#1c509e';a.fill();
    rect(114,33,8,94,'#fff');
    for(const s of [1,-1]){
      a.save();a.translate(118,82);a.scale(s,1);
      path('M14 -5H39V-18L58 0L39 18V5H14Z','#fff');a.restore();
    }
    fit('Automatic',18,186,200,29,heavy,'#194893');fit('door',78,221,80,28,heavy,'#194893');
  });
  art.direction=tile(0,1420,794,420,(w,h)=>{
    rect(0,0,w,h,'#193274');path('M0 311L352 0H794V420H0Z','#3459ad');
    a.drawImage(logo.canvas,30,18,223,58);rect(0,406,w,14,gold);
    path('M22 269L114 199V234H204V302H114V333Z','#f7f7f2');
    fit('Entrance',91,278,101,22,light,'#112658');
    school(243,172,.58);
  });
  art.recycle=tile(0,1852,340,192,(w,h)=>{
    rect(0,0,w,h,'#ededdf');rect(0,0,w,35,'#79ac45');
    fit('Mixed recycling',23,91,295,37,heavy,'#163341');
    for(let i=0;i<5;i++){
      rect(22+i*62,111,46,59,['#e49948','#518aac','#c4cb82','#a8a8aa','#bd8652'][i]);
      rect(29+i*62,124,32,19,'#f5f5ee');
    }
  });
  art.mat=tile(350,1852,446,192,(w,h)=>{
    rect(0,0,w,h,'#241f24');
    for(let i=4;i<h-3;i+=5)rect(0,i,w,2,'#52494a');
    for(let i=0;i<w;i+=49)rect(i,0,3,h,'#28262b');
  });
  // Cool spandrels, glimpses of the lift core, and reflected sashes.
  art.tower=tile(812,1184,944,860,(w,h)=>{
    const tint=a.createLinearGradient(0,0,0,h);
    tint.addColorStop(0,'#254557');tint.addColorStop(.36,'#618b93');
    tint.addColorStop(.68,'#417579');tint.addColorStop(1,'#234751');rect(0,0,w,h,tint);
    for(let i=0;i<17;i++){
      const x=i*76,y=384+71*Math.cos(i*.37);
      rect(x,y,77,525,'#16293757');
      for(let j=0;j<3;j++)rect(x+13,y+15+92*j,34,53,'#8599a033');
    }
    for(let i=0;i<5;i++){
      const x=30+i*265;
      rect(x,0,29,h,'#10252f42');rect(x+1,0,4,h,'#efffff3e');
      rect(x,416,177,11,'#ebf0eb29');rect(x+11,426,159,400,'#75bbbd1e');
    }
    path('M60 860L652 0H933L341 860Z','#d5ffff0a');
    for(let k=0;k<2;k++)rect(0,777+k*19,w,7,'#192a3888');
  });
  // Interpret the small temporary prints in the 2026 photograph without
  // inventing event dates, directions or access instructions.
  art.notice=tile(1768,1184,272,385,(w,h)=>{
    rect(0,0,w,h,'#efebf3');rect(0,0,w,50,'#392b63');
    a.drawImage(logo.canvas,12,8,116,31);
    fit('School of Medicine',18,97,233,19,heavy,'#302b55');
    for(let i=0;i<12;i++)rect(18,128+18*i,i%4===3?136:232,4,'#8a869c');
  });
  art.board=tile(1768,1580,272,460,(w,h)=>{
    rect(0,0,w,h,'#f3e2df');
    fit('UNIVERSITY OF LIVERPOOL',16,44,240,15,heavy,'#5c4456');
    fit('School of Medicine',17,86,238,22,light,'#502741');
    rect(17,104,237,3,'#995373');
    for(let j=0;j<5;j++){
      for(let i=0;i<4;i++){
        const x=27+i*56,y=152+j*55;
        path('M'+x+' '+y+'v-11a18 18 0 0 1 36 0v29h-36Z',i===1?'#b77b7c':'#986b70');
        rect(x+7,y-15,23,26,'#644458');rect(x+17,y-16,3,30,'#d9b4ac');
      }
    }
    rect(0,h-40,w,40,'#76374c');
  });
  art.floor=tile(1690,1008,350,164,(w,h)=>{
    rect(0,0,w,h,'#143689');fit('G',42,144,120,128,heavy,gold);rect(215,0,8,h,gold);
  });
  // Brick courses run alternately along and across the approach.
  const paving=canvas(512,512);
  paving.fillStyle='#693f37';paving.fillRect(0,0,512,512);
  for(let i=-1;i<=16;i++)for(let j=-1;j<=16;j++){
    const k=(i-j+20)%4;
    if(k!==0&&k!==3)continue;
    const x=i*32,y=j*32,w=k?32:64,h=k?64:32;
    paving.fillStyle='hsl('+(10+rand()*8)+' 39% '+(49+rand()*11)+'%)';
    paving.fillRect(x+1,y+1,w-1,h-1);
    paving.fillStyle='#fce0bb66';paving.fillRect(x+1,y+1,w-1,1.5);
    paving.fillStyle='#472e2a5f';paving.fillRect(x+1,y+h-2,w-1,2);
  }
  for(let i=0;i<37000;i++){
    paving.fillStyle=rand()>.5?'#fff6ed21':'#37180823';
    paving.fillRect(rand()*512,rand()*512,2,1);
  }
  const pavers=new T.MeshLambertMaterial({map:texture(paving),vertexColors:true});
  pavers.userData.uv=true;
  const print=new T.MeshBasicMaterial({map:decals.map,vertexColors:true,alphaTest:.38,side:T.DoubleSide});
  return {art,print,pavers,decals};
}
