import {rng} from '../geom.js';
import {atlas,surfaces} from './surfaces.js';
import {reflectPanes} from './glazing.js';
import {campusArt} from './campus-art.js';

// A single sheet for both buildings. The top half is reflective. Each
// laboratory bay has three lights, a top sash and a separate shadow box.
export function lifeArt(T){
  const {a,art,tile,rect,word,decals}=atlas(T),r=rng(215216),base=surfaces(T);
  const gradient=(h,...colours)=>{
    const g=a.createLinearGradient(0,0,0,h);
    colours.forEach((c,i)=>g.addColorStop(i/(colours.length-1),c));return g;
  };
  const disc=(x,y,r,c)=>{a.fillStyle=c;a.beginPath();a.arc(x,y,r,0,7);a.fill()};
  art.light=Array.from({length:16},(_,i)=>tile(i%4*512,Math.floor(i/4)*246,510,244,(w,h)=>{
    const frame=i<4?'#c2c2ba':i<8?'#c1c3c5':i<12?'#808b93':'#dbdfdb';
    const cols=i<4?3:i<8?4:i<12?2:1;
    rect(0,0,w,h,'#23282e');
    for(let j=0;j<cols;j++){
      const x=w*j/cols,b=w/cols;
      const cool=i>=8&&i<12;
      rect(x,0,b,h,cool?gradient(h,'#6593aa','#6d9faf','#314152','#243341'):
        gradient(h,'#39434b','#697783','#424e55','#283236'));
      rect(x,0,b,h,r()>.5?'#a5977b22':'#131e2c33');
      if(i<12){
        const d=i%4===1?87+i*2:i%4===3?143+r()*82:18+r()*45;
        rect(x,0,b,d,'#d7d2bd88');
        for(let y=2;y<d;y+=5)rect(x,y,b,1.2,'#30292242');
        rect(x,d,b,3,'#d4d3cb');
        if(d<80&&r()>.34)rect(x+13,63,b*.66,3,'#fff1c4ac');
        for(let k=0;k<8;k++){
          const u=x+5+r()*(b-14),height=r()*28;
          rect(u,h-height-18,5+r()*6,height,'#13202c77');
        }
        if(i<8&&d<105){
          rect(x,145,b,5,'#1d252a80');rect(x,203,b,9,'#2c3134ca');
          for(let k=0;k<6;k++){
            const u=x+7+r()*(b-18),height=3+r()*21;
            rect(u,145-height,7,height,k%3?'#afc0c571':'#d6bd898c');
          }
        }
        rect(x,0,b,17,'#12202b66');
      }else{
        // Reflected trees, a lit corridor beyond the two sets of doors.
        rect(x,58,b,6,'#fffada88');rect(x+36,74,12,128,'#15232e');
        rect(x+170,63,7,131,'#1d2934');rect(x,192,b,52,'#c8b6a349');
        for(let k=0;k<64;k++)disc(r()*b,72+r()*58,5+r()*36,'#263a3119');
        for(let k=0;k<8;k++)disc(31+64*k,119,3.4,'#e7edeaa1');
        for(const u of [22,197,396])rect(u,38,14,155,'#b0c4cb54');
        if(i===14){
          for(const [u,col] of [[74,'#c08e6c'],[180,'#8784a2'],[293,'#b2a061'],[417,'#b16a82']]){
            a.beginPath();a.ellipse(u,218,52,15,0,0,7);a.fillStyle=col;a.fill();
          }
          rect(0,184,w,6,'#b9c2bd');rect(0,127,w,5,'#a6b3b288');
        }
        if(i===13){
          rect(246,71,14,126,'#889495');rect(272,71,15,126,'#868c8d');
          rect(28,184,w-55,2,'#d9dbda');
        }
      }
      rect(x,0,5,h,frame);rect(x+5,0,2,h,'#1825358f');
      if(i<8)rect(x,i<4?65:52,b,5,frame);
      if(i>=4&&i<8)rect(x,169,b,4,frame);
      if(i>=8&&i<12)rect(x,191,b,38,'#b3d5dd7f');
    }
    rect(w-4,0,4,h,frame);rect(0,0,w,5,frame);rect(0,h-5,w,5,frame);
    rect(0,h-10,w,4,'#17232b77');
  }));
  reflectPanes(decals,[[0,0,2048,984]],.224,2.48);
  art.clay=tile(0,990,510,504,(w,h)=>{
    rect(0,0,w,h,'#422b23');
    for(let i=0;i<5;i++)for(let j=0;j<14;j++){
      const x=i*w/5,y=j*h/14,t=141+r()*27;
      rect(x+1,y+1,w/5-1.4,h/14-1.6,'rgb('+[t,t*.52,t*.36]+')');
      rect(x+1,y+1,w/5-1.4,1.6,'#ecd0ae73');
    }
  });
  art.metal=tile(512,990,504,504,(w,h)=>{
    rect(0,0,w,h,'#889093');
    for(let i=0;i<3;i++)for(let j=0;j<6;j++){
      const x=i*w/3,y=j*h/6,v=198+r()*12;
      rect(x+1.4,y+1.4,w/3-1.4,h/6-1.4,'rgb('+[v,v+4,v+5]+')');
      rect(x+1.4,y+1.4,w/3-1.4,1.6,'#edeef0');
    }
  });
  art.grille=tile(1020,990,250,504,(w,h)=>{
    rect(0,0,w,h,'#202832');
    for(let y=0;y<h;y+=13){
      rect(0,y,w,6,'#54606a');rect(0,y,w,2,'#889097');
    }
    for(let x=0;x<w;x+=62)rect(x,0,3,h,'#41474b');
  });
  art.access=tile(1276,990,256,250,()=>{
    a.lineWidth=14;a.strokeStyle='#f6cf51';a.beginPath();a.arc(103,158,67,.19,4.49);a.stroke();
    a.beginPath();a.moveTo(96,49);a.lineTo(108,132);a.lineTo(167,132);a.lineTo(202,193);
    a.lineTo(225,180);a.moveTo(102,94);a.lineTo(155,94);a.stroke();disc(94,28,18,'#f6cf51');
  });
  art.sign=tile(1536,990,508,504,(w,h)=>{
    rect(0,0,w,h,'#faf8f1');rect(0,194,w,310,'#1a3067');
    word('UNIVERSITY OF LIVERPOOL',26,49,31,454,'#1a3067');word('Crown Street',26,136,53,454,'#1a3067');
    ['Life Sciences   215','Biosciences   216','Ronald Ross Building'].forEach((s,i)=>{
      word(s,25,254+i*85,37,380);word('→',427,247+i*85,50,55);
    });
  });
  art.fan=tile(1276,1246,248,248,()=>{
    rect(0,0,248,248,'#969fa1');disc(124,124,108,'#394249');
    for(let i=0;i<12;i++){
      a.save();a.translate(124,124);a.rotate(Math.PI*i/6);rect(0,-4,103,7,'#748087');a.restore();
    }
    a.strokeStyle='#81878a';a.lineWidth=3;
    for(let k=0;k<6;k++){a.beginPath();a.arc(124,124,20+15*k,0,7);a.stroke()}
    disc(124,124,18,'#a1a5a5');
  });
  const campus=campusArt(T);
  return {...base,art,decals,campus};
}
