import {reflectPanes} from './glazing.js';
import {surfaces,atlas} from './surfaces.js';
// Small procedural materials and lettering for the Reilly and Guild elevations.
// All the elevation graphics share one texture. No photograph is pasted on a wall.
import {rng} from '../geom.js';

export function guildArt(T){
  const rand=rng(1913);
  const {a,art,tile,rect,word,decals}=atlas(T);
  // The same shield paths as the landing page, drawn as the open metalwork on the brick.
  function crest(x,y,s,c){
    a.save();a.translate(x,y);a.scale(s,s);a.fillStyle=a.strokeStyle=c;a.lineWidth=2.9;
    const path=q=>new Path2D(document.querySelector(q).getAttribute('d'));
    a.stroke(path('#rb-a path'));a.fill(path('#rb-a path:nth-child(2)'));
    for(const [u,v,k] of [[0,0,1],[45,0,1],[17,67.5,1.2575]]){
      a.save();a.translate(u,v);a.scale(k,k);a.fill(path('#rb-b'));a.restore();
    }
    a.globalCompositeOperation='destination-out';a.fill(path('header svg > path'));
    a.globalCompositeOperation='source-over';
    a.restore();
  }
  art.crest=tile(1028,0,478,692,()=>crest(14,9,4.65,'#fffdf4'));
  // Paired curved university banners. Printed panels are a stylised version of the references.
  art.banners=[0,1].map(i=>tile(i*512,0,508,1020,(w,h)=>{
    const grad=a.createLinearGradient(0,0,w*.25,h);
    grad.addColorStop(0,i?'#13417d':'#ca4237');grad.addColorStop(1,i?'#18a8bc':'#eb6446');
    rect(0,0,w,h,grad);
    crest(34,37,.57,'#ffffff');
    word('U N I V E R S I T Y  O F',105,59,17,223);
    word('LIVERPOOL',103,94,39,236,'white','@px Georgia');
    if(!i){
      for(let j=0;j<9;j++){
        const p=['LIVERPOOL.','HOME OF','ORIGINAL','THINKING.','RED BRICK.','BIG IDEAS.','A CITY','LIKE NO','OTHER.'][j];
        const f=j<4||j===8;
        a.font='bold 44px Arial';
        const len=a.measureText(p).width+32;
        rect(w-len,198+j*71,len,58,f?'#fff3e9':'#9d362d');
        word(p,w-14,229+j*71,44,len-24,f?'#b73126':'#fff7eb','bold @px Arial','right');
      }
      word('THE ORIGINAL RED BRICK',w-21,929,24,w-54,'#fff5e8','bold @px Arial','right');
    }else{
      a.strokeStyle='#83dae4';a.lineWidth=3.7;
      for(let j=0;j<11;j++){
        a.beginPath();a.arc(281,400,58+17*j,.25+j*.37,5.2+j*.37);a.stroke();
      }
      a.save();a.translate(139,138);a.scale(2.94,2.94);
      a.fillStyle='#b1f1f6';a.fill(new Path2D(document.querySelector('#rb-b').getAttribute('d')));a.restore();
      word('WELCOME',31,698,76,454);
      word('TO LIVERPOOL',31,782,80,454);
      word('Make it your own.',36,885,45,446,'#fce039');
    }
    rect(0,3,w,4,'#ffffff62');rect(0,h-8,w,5,'#0509104a');
  }));
  art.iridescent=tile(1515,0,529,685,(w,h)=>{
    const grad=a.createLinearGradient(45,h*.541,408,h*.463);
    grad.addColorStop(0,'#185772');grad.addColorStop(.36,'#52858e');grad.addColorStop(.56,'#859799');
    grad.addColorStop(.74,'#a19a92');grad.addColorStop(1,'#9e6279');
    rect(0,0,w,h,grad);
    for(let j=0;j<24;j++)for(let k=0;k<3;k++){
      rect(j*w/24,k*h/3,w/24,h/3,rand()<.5?'#1b234312':'#e5ffff0c');
    }
  });
  // Mount Pleasant vinyl. Two different campus elevations run between
  // the charcoal shop panels. Reserve the lower right strip for the ATM.
  const leaf='#43b95d',paper='#faf9f3',charcoal='#373b41';
  function elevation(x,y,w,h,cols,rows){
    a.strokeRect(x,y,w,h);
    const dx=w/cols,dy=h/rows;
    for(let i=0;i<cols;i++)for(let j=0;j<rows;j++)
      a.strokeRect(x+dx*(i+.21),y+dy*(j+.18),dx*.58,dy*.64);
  }
  function outline(...pts){
    a.beginPath();a.moveTo(...pts[0]);
    for(const p of pts.slice(1))a.lineTo(...p);
    a.stroke();
  }
  art.shop=tile(1024,700,624,210,(w,h)=>{
    rect(0,0,w,h,leaf);
    rect(8,11,459,28,paper);rect(8,44,230,27,paper);
    word('Welcome to Liverpool Guild of Students.',13,26,24,448,'#182633');
    word('Your Students’ Union.',13,59,23,220,'#182633');
    a.strokeStyle='#c8efd4';a.lineWidth=1.2;
    for(const r of [[-5,146,94,70,6,3],[90,126,65,88,4,4],[156,161,78,55,5,3],
      [235,104,36,110,2,5],[271,134,90,80,5,4],[362,117,65,99,4,5],[428,147,53,74,3,3],
      [481,93,41,120,2,5],[523,128,101,86,6,4]])elevation(...r);
    for(const [x,y] of [[253,104],[501,93]]){
      outline([x-18,y],[x-18,y-23],[x+18,y-23],[x+18,y]);
      outline([x-18,y-23],[x,y-56],[x+18,y-23]);
      a.beginPath();a.arc(x,y-11,8,0,7);a.stroke();
      outline([x,y-16],[x,y-11],[x+4,y-10]);
    }
    for(let i=0;i<8;i++)a.strokeRect(533+11*i,110,7,13);
    a.strokeRect(523,105,105,23);
  });
  art.shopEnd=tile(1654,700,390,210,(w,h)=>{
    rect(0,0,w,h,leaf);
    word('Where Everything',11,27,25,240,'#182633');
    word('Takes Place.',11,57,25,185,'#182633');
    a.strokeStyle='#baf0cd';a.lineWidth=1.4;
    for(const x of [188,298]){
      elevation(x,108,67,77,4,2);
      a.strokeRect(x,85,67,23);a.strokeRect(x+5,91,57,11);
    }
    rect(234,76,86,115,leaf);
    a.strokeRect(234,76,86,115);
    outline([234,76],[277,57],[320,76]);
    for(let i=0;i<6;i++)a.strokeRect(240+i*14,97,5,86);
    a.strokeRect(236,84,82,8);a.strokeRect(229,184,97,6);
    a.strokeRect(183,190,189,6);a.strokeRect(177,196,201,5);
  });
  function icons(x,y,d){
    a.save();a.translate(x,y);a.scale(d/36,d/36);
    a.strokeStyle='#eeeedd';a.lineWidth=1.45;
    // Cup, sandwich, apple and sweatshirt.
    outline([6,9],[10,32],[27,32],[31,9],[6,9],[9,4],[28,4],[31,9]);
    a.strokeRect(10,15,17,9);
    outline([46,31],[46,24],[72,4],[72,31],[46,31],[72,12]);
    outline([17,52],[12,49],[5,53],[4,62],[10,73],[18,71],[23,73],[30,62],[30,54],[25,50],[17,52],[20,43],[25,42]);
    outline([50,49],[43,55],[47,62],[51,60],[51,73],[69,73],[69,60],[73,62],[77,55],[69,49],[64,48],[60,52],[56,48],[50,49]);
    a.restore();
  }
  art.shopSigns=[['MEAL DEALS','SNACKS','COLD DRINKS','SWEETS','STATIONERY'],
    ['FOOD TO GO','UNIVERSITY GIFTS','CLOTHING','ACCESSORIES']].map((lines,i)=>tile(i*192,1031,188,232,(w,h)=>{
    rect(0,0,w,h,charcoal);
    word('Guild Shop',w/2,42,27,161,paper,'bold @px Arial','center');
    rect(14,60,160,1.5,'#78b6cc');
    lines.forEach((s,j)=>word(s,w/2,91+21*j,11,136,paper,'bold @px Arial','center'));
  }));
  art.shopHeader=tile(0,1270,377,108,(w,h)=>{
    rect(0,0,w,h,charcoal);
    for(const x of [12,274])icons(x,11,42);
    word('Guild Shop',188,57,28,141,paper,'bold @px Arial','center');
    rect(119,75,138,2,'#83bacb');
    for(const x of [105,269])rect(x,0,4,h,paper);
  });
  art.goods=tile(0,1384,105,110,(w,h)=>{
    rect(0,0,w,h,charcoal);icons(8,10,42);
  });
  art.pubName=tile(112,1384,264,110,()=>{
    for(const [s,y,w] of [['T H E',30,111],['S P H I N X',80,248]])
      word(s,132,y,45,w,'#ffffff','@px Georgia','center');
  });
  art.machine=tile(1024,1239,146,252,(w,h)=>{
    rect(0,0,w,h,'#323539');rect(6,9,134,30,'#161b20');
    word('A T M',73,25,15,92,paper,'bold @px Arial','center');
    rect(21,66,78,62,'#141a21');rect(27,73,66,48,'#628293');
    rect(31,77,58,6,'#e5f6f5');rect(109,80,28,4,'#9ac251');
    for(let i=0;i<4;i++)for(const x of [12,97])rect(x,82+10*i,9,4,'#b7c1c3');
    rect(36,149,67,24,'#9c9fa3');rect(41,156,57,7,'#15191c');
    rect(10,199,126,45,'#202224');
  });
  art.glass=tile(395,1031,628,464,(w,h)=>{
    const grad=a.createLinearGradient(0,0,0,h);
    grad.addColorStop(0,'#1f313e');grad.addColorStop(.31,'#567285');grad.addColorStop(.84,'#273744');grad.addColorStop(1,'#172835');rect(0,0,w,h,grad);
    rect(60,38,298,6,'#fff8d593');
  });
  art.sticker=tile(1024,1031,146,201,()=>{
    rect(0,0,146,201,'#f8faf2');
    a.beginPath();a.arc(73,65,46,0,7);a.fillStyle='#145492';a.fill();
    word('!',74,69,69,100,'white','bold @px Arial','center');
    word('Automatic',73,142,22,126,'#1d3763','bold @px Arial','center');word('door',73,169,22,126,'#1d3763','bold @px Arial','center');
  });
  art.poster=tile(1179,1030,283,457,(w,h)=>{
    rect(0,0,w,h,'#192f51');crest(15,21,.49,'white');
    word('UNIVERSITY OF',78,43,17,180);word('LIVERPOOL',76,69,26,181,'white','@px Georgia');
    word('Reilly Building',14,173,39,255);word('Gilmour Hall',14,226,27,255);
    rect(13,260,255,4,'#f2bd56');for(let i=0;i<7;i++)rect(16,293+i*16,122+rand()*110,4,'#abaeb2');
  });
  art.shieldName=tile(1468,1030,576,410,()=>{
    word('U N I V E R S I T Y   O F',287,129,43,544,'white','bold @px Arial','center');
    rect(10,165,555,4,'white');word('LIVERPOOL',285,239,106,557,'white','@px Georgia','center');
  });
  // The remaining strip above the reusable sign rows.
  for(const [i,name] of ['Reception','Stanley Theatre'].entries()){
    art[name]=tile(1468+288*i,1440,282,55,()=>{
      word(name,141,29,37,270,'white','bold @px Arial','center');
    });
  }
  const lights=new T.MeshBasicMaterial({vertexColors:true});
  reflectPanes(decals, [[395,1031,628,464]]);
  return {...surfaces(T),art,decals,lights};
}
