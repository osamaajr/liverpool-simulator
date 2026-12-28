import {oxfordYard} from './mulberry-yard-oxford.js';
import {hallRoof,precastEnd,gravelTile} from './mulberry-hall-details.js';
import {toPts,rng} from '../geom.js';
import {exterior,line} from './exterior.js';
import {atlas} from './surfaces.js';
import {crossingArt} from './crossing-art.js';
import {northHall,eastHall,hallHeight,courtBase,garden} from './mulberry-plan.js';
import {carParks} from './mulberry-parking.js';
import {courtGarden} from './mulberry-garden.js';

const pi=Math.PI,ink=0x292b2c,bronze=0x493936,light=0xd1cab9,concrete=0xb6aa97;
function finishes(T){
  const {a,art,tile,rect,word,decals}=atlas(T);
  const rand=rng(12826),navy='#293551';
  art.wrap=tile(0,0,1536,640,(w,h)=>{
    rect(0,0,w,h,'#dee2e4');
    for(let i=0;i<19;i++){
      const x=i*w/18;
      const g=a.createLinearGradient(x-26,0,x+20,0);
      g.addColorStop(0,'#34435600');g.addColorStop(.48,'#55607231');
      g.addColorStop(.51,'#fff8');g.addColorStop(1,'#ffffff00');
      rect(x-26,0,46,h,g);
    }
    for(let y=0;y<h;y+=4)rect(0,y,w,1,'#56657115');
    for(let y=0;y<h;y+=312){
      for(let j=0;j<8;j++)rect(0,y+j*2,w,2,j%2?'#b1bac3':'#d0d4d7');
      word('UQ',121,y+161,192,219,navy,'bold @px Arial');
      word('UNIVERSITY QUARTER',370,y+124,34,336,navy);
      word('PARTNERSHIPS',370,y+175,47,328,navy);
      a.lineWidth=6;a.strokeStyle='#52657e';
      a.beginPath();a.arc(868,y+149,68,0,2*pi);a.stroke();
      word('ROOMS',813,y+149,31,110,navy);
      word('ROOMS GROUP',964,y+117,62,468,navy);
      word('LIMITED',967,y+177,43,360,navy);
    }
  });
  art.mesh=tile(1550,0,490,536,(w,h)=>{
    rect(0,0,w,h,'#328acf88');
    for(let i=0;i<w;i+=7)rect(i,0,2,h,'#3981be');
    for(let i=0;i<h;i+=7)rect(0,i,w,2,'#579bd2');
  });
  art.sign=tile(0,655,512,550,(w,h)=>{
    rect(0,0,w,h,'#f1f0ea');rect(8,10,496,172,'#aa3430');
    word('Construction site',256,97,64,453,'white','bold @px Arial','center');
    rect(9,205,494,208,'#f6d146');
    word('!',24,301,166,144,'#111');word('Keep',130,266,81,277,'#161716');
    word('clear',130,362,81,287,'#161716');
    word('Authorised access only',24,472,42,470,navy);
  });
  art.office=tile(530,663,680,288,(w,h)=>{
    rect(0,0,w,h,'#efeee9');word('Site Office',46,82,91,577,navy);
    rect(128,195,455,24,navy);
    a.beginPath();a.moveTo(72,205);a.lineTo(166,144);a.lineTo(166,266);a.fill();
  });
  art.blind=tile(1230,655,400,384,(w,h)=>{
    rect(0,0,w,h,'#b4afa3');
    for(let i=0;i<h;i+=14){
      rect(0,i,w,3,'#51504a');
      rect(0,i+3,w,2,'#ded6c8');
    }
  });
  art.rib=tile(532,966,666,440,(w,h)=>{
    rect(0,0,w,h,'#1a3c7d');
    for(let i=1;i<h;i+=9){
      rect(0,i,w,2,'#19274b');rect(0,i+2,w,2,'#485f9a');
    }
  });
  art.concrete=tile(1650,655,380,768,(w,h)=>{
    rect(0,0,w,h,'#fbf8f4');
    for(let i=0;i<520;i++)rect(rand()*w,0,rand()*6,rand()*h,'#422b1507');
    for(let i=0;i<17000;i++)rect(rand()*w,rand()*h,2,2,'#705b4527');
    for(let i=0;i<95;i++)rect(rand()*w,0,rand()*8,rand()*h*.35,'#2a25160d');
    const g=a.createLinearGradient(0,0,0,h);
    g.addColorStop(0,'#352a1f3d');g.addColorStop(.105,'#352a1f00');
    g.addColorStop(.88,'#ffffff00');g.addColorStop(1,'#493c311c');
    rect(0,0,w,h,g);
  });
  // Timetable and screen markings fit the gap below the site signs.
  art.transit=tile(0,1216,120,120,()=>{
    a.fillStyle='white';a.beginPath();a.arc(60,60,58,0,2*pi);a.fill();
    word('M',60,63,91,93,'#45494b','bold @px Arial','center');
  });
  art.busFlag=tile(131,1216,192,80,()=>{
    rect(0,0,192,80,'#242935');rect(2,2,188,45,'#f8c849');
    word('Bus Stop',24,25,32,154,'#2a2523');
    word('Oxford Street',17,64,21,160);
  });
  art.times=tile(331,1216,183,277,()=>{
    rect(0,0,183,277,'#fffdf8');
    for(let i=0;i<3;i++){
      const y=91*i+4;
      rect(3,y,177,22,'#1a335e');
      word(['Bus information','Monday – Friday','Weekend'][i],8,y+11,14,170);
      for(let j=0;j<8;j++)for(let k=0;k<9;k++)rect(7+k*19,y+28+j*7,14,3,j%2?'#777d81':'#9a9b9c');
    }
  });
  art.gravel=gravelTile(a,tile,rect);
  const materials=crossingArt(T),g=materials.canvas(512,512);
  const turf=g.createImageData(512,512);
  for(let y=0;y<512;y++)for(let x=0;x<512;x++){
    const j=4*(y*512+x),t=173+rand()*65+6*Math.cos(y*pi/128)+3*Math.cos(x*pi/64);
    turf.data.set([t,t-2,t-9,255],j);
  }
  g.putImageData(turf,0,0);
  const lawn=new T.MeshLambertMaterial({map:materials.texture(g),vertexColors:true});
  lawn.map.userData.footing='grass';
  lawn.map.repeat.setScalar(.124);
  lawn.userData.uv=true;
  return {...materials,art,decals,lawn};
}
export function mulberryCourt(T,buildings,data,root,parts){
  const mat=finishes(T),m=exterior(T,buildings,mat);
  buildCourt(T,m,mat,data,parts);
  root.add(m.root);
}

export function buildCourt(T,m,mat,data,parts){
  const {orient,matrix,local,solid,box,slab,glass,overhang,face,finish}=m;
  const {art}=mat;
  function ground(points,y,c,t){
    matrix.identity();
    const path=new T.Shape(points.map(([x,z])=>new T.Vector2(x,-z)));
    solid(new T.ShapeGeometry(path).rotateX(-pi/2),0,y,0,1,1,1,c,t);
  }
  carParks(T,m,mat,ground);
  ground(courtBase,.054,0xdfd2bf,mat.flags);
  ground(garden,.068,0xb0c771,mat.lawn);
  function pane(x,y,z,w,h,seed){
    box(x,y,z,w+.093,h+.09,.095,ink);
    box(x,y,z+.054,w,h,.021,seed%5===1?0x525255:0x2e353a);
    if(seed%4===0)face(x,y+.09,z+.071,w,h-.18,art.blind);
    glass(x,y,z+.082,w,h,[0xabc2ca,0x8eaaab,0xc7caca,0x87a9b5][seed%4]);
    box(x,y-h/2-.029,z+.088,w+.085,.062,.166,bronze);
  }
  // Both rings contain the long outer wall between the two short gables.
  // The internal courts differ, with a deep projection on the north wing.
  function halls(frame,id){
    const r=toPts(data.buildings.find(b=>b.id===id).rings[0]),h=hallHeight;
    const [u,v]=frame.xy(0,0);
    const outside=r.findIndex(([x,z])=>Math.hypot(x-u,z-v)<.1);
    matrix.identity();slab(r,h-.145,h,0x554e46);
    orient(frame);
    const w=frame.len;
    // The two external faces look out over the trees and the sports lane.
    local(w,0,pi,()=>{
      box(w/2,1.276,.008,w,2.535,.115,0x615e57);
      for(let j=0;j<10;j++){
        const x=(j+.5)*w/10;
        box(x,1.147,.077,w/10-.04,2.335,.085,0x918778);
        if(j%4===2){
          box(x,1.106,.142,1.94,2.212,.109,ink);
          for(const s of [-1,1]){
            pane(x+s*.468,1.264,.226,.848,1.636,j+1);
            box(x+s*.084,1.09,.36,.043,.51,.092,light);
          }
          box(x,2.036,.322,1.9,.071,.11,ink);
        }else if(j%3!==1){
          pane(x,1.291,.133,2.39,1.62,j);
          box(x,1.291,.246,.057,1.66,.066,ink);
        }
        box(j*w/10+.115,1.21,.204,.259,2.422,.442,concrete);
      }
      box(w/2,2.692,.149,w+.25,.994,.516,concrete);
      overhang(w/2,2.191,.426,w,1.35);
      box(w/2,2.235,.398,w+.22,.065,.076,0x696053);
      box(w/2,h-.154,.291,w+.24,.469,.841,concrete);
      box(w/2,h+.102,.309,w+.317,.076,.88,light);
      box(w/2,h-.397,.332,w,.036,.733,0x514e4a);
      for(let i=0;i<4;i++){
        const y=4.507+i*2.685;
        box(w/2,y,.043,w,2.68,.166,i%2?0x383736:0x423f3f);
        for(let k=0;k<22;k++){
          const x=(k+.5)*w/22;
          pane(x,y+.312,.151,w/22-.105,1.897,k+3*i);
          box(x,y-.975,.184,w/22-.034,.672,.089,0x3a3532);
          const left=(k%2?1:-1)*.358;
          box(x+left,y+.307,.258,.044,1.908,.051,ink);
          box(x,y+.876,.261,w/22,.043,.074,ink);
        }
      }
      for(let j=0;j<=22;j++){
        const x=j*w/22;
        box(x,8.551,.394,.169,10.808,.576,concrete);
        for(let floor=0;floor<4;floor++)
          face(x,4.507+2.69*floor,.686,.165,2.659,art.concrete,light);
        if(j%3===1)box(x+.394,8.551,.342,.132,10.808,.506,light);
      }
    });
    // Stair enclosures and parapets follow the actual returns in plan.
    for(let i=0;i<r.length;i++){
      const f=line(r[(i+1)%r.length],r[i]),len=f.len;
      orient(f);
      box(len/2,h-.055,0,len+.063,.292,.163,light);
      if(i===outside)continue;
      if(i===outside-1||i===outside+1){
        precastEnd(m,art,len,pane);
        continue;
      }
      box(len/2,7,0,len,13.96,.132,concrete);
      // Only recessed edges carry balconies. The projecting return of
      // the north block narrows its western stair opening to 2.2 m.
      const balcony=i===1||i===(frame===eastHall?5:7);
      if(len<3.45&&!balcony)continue;
      const rails=Math.round(len/.213);
      for(let j=0;j<4;j++){
        const y=3.18+j*2.685;
        if(balcony){
          const panels=len<3?2:4,step=(len-.23)/panels;
          for(let k=0;k<panels;k++){
            const x=.115+(k+.5)*step;
            pane(x,y+1.22,.101,step-.098,2.124,j+k);
            box(x,y+1.886,.207,step,.053,.062,ink);
          }
          box(len/2,y,.895,len+.043,.17,1.94,light);
          for(let k=0;k<=rails;k++)box(len*k/rails,y+.551,1.801,.032,.968,.033,ink);
          for(const v of [.186,1.024])box(len/2,y+v,1.801,len,.044,.061,ink);
          overhang(len/2,y+2.57,.19,len,1.039);
        }else{
          const n=Math.round(len/1.5);
          for(let k=0;k<n;k++){
            pane((k+.5)*len/n,y+1.542,.122,len/n-.11,1.94,j+k);
            box(k*len/n,y+1.3,.31,.142,2.7,.533,light);
          }
        }
      }
      box(len/2,2.746,.157,len,.77,.346,concrete);
      overhang(len/2,2.366,.352,len,1.02);
      for(let k=0;k<3;k++){
        const x=(k+.5)*len/3;
        pane(x,1.193,.097,len/3-.12,2.212,k);
        box(x,1.911,.205,len/3-.047,.056,.044,ink);
      }
    }
    hallRoof(T,m,mat,frame,r);
  }
  halls(northHall,'w1509755885');
  halls(eastHall,'w1509755886');
  finish('Mulberry Court · concrete halls',239);

  oxfordYard(T,m,mat,parts,pane);
  courtGarden(T,m,mat,ground);
}
