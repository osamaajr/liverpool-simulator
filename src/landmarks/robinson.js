import {line} from './exterior.js';
import {labParts,annex} from './grove-court-plan.js';
import {robinsonFront} from './robinson-front.js';
import {robinsonPlant} from './robinson-plant.js';

const steel=0xbabdbb, zinc=0x898f91, coping=0xd5d1bf, sash=0xdedfd3;
const dark=0x363839, shadow=0x222931, red=0xb66550, brickwork=0xad5841;
const glass=[0x56646b,0x829197,0x697a82,0x505c66,0x7d8383];

// Keep the gatehouse, enclosed link and detached service buildings in
// the same batches as the two principal laboratory elevations.
export function robinson(T,m,mat,stencil,service){
  const {box,finish,local,solid,post,rod,slab}=m;
  function shell(ring,h,colour,elevation){
    slab(ring,h-.23,.27,0x999c99);
    ring.forEach((end,i)=>{
      const start=ring[(i+1)%ring.length],f=line(start,end),w=f.len;
      local(...start,f.angle,()=>{
        box(w/2,h/2-.12,-.119,w+.015,h,.24,colour,mat.brick);
        box(w/2,.24,.013,w,.48,.072,0x5c5250);
        box(w/2,h-.085,-.085,w+.09,.17,.367,coping);
        box(w/2,h-.236,.032,w,.054,.085,dark);
        elevation(i,w);
      });
    });
  }
  function casement(x,y,w,h,n,seed){
    box(x,y,.033,w+.17,h+.18,.081,0x504741);
    box(x,y-h/2-.063,.123,w+.32,.123,.323,coping);
    box(x,y+h/2+.057,.087,w+.19,.114,.173,zinc);
    const pitch=w/n;
    for(let k=0;k<n;k++){
      const u=x-w/2+pitch*(k+.5);
      box(u,y,.083,pitch,h,.033,glass[(seed+k)%glass.length]);
      if((k+seed)%7===3)box(u,y+h*.3,.108,pitch,.4*h,.017,0xb4b5a9);
      m.glass(u,y,.125,pitch,h,0xc1d3d5);
    }
    for(let k=0;k<=n;k++)box(x-w/2+k*pitch,y,.153,.066,h+.064,.096,sash);
    for(const j of (h>1.3?[-.5,.195,.5]:[-.5,.5]))box(x,y+j*h,.151,w+.065,.057,.093,sash);
  }
  function drain(x,h){
    post(x,h*.49,.156,.059,h*.98,dark);
    for(let y=.68;y<h-.14;y+=2.87)box(x,y,.121,.184,.072,.258,zinc);
  }
  function door(x,w,y=0){
    box(x,1.18+y,.086,w,2.36,.189,shadow);
    for(const s of [-1,1]){
      const u=x+s*w*.247;
      box(u,y+1.15,.19,w*.47,2.232,.038,0x545e61);
      box(u,y+1.58,.218,w*.266,.731,.03,shadow);
      rod(x+s*.143,y+.81,.274,x+s*.143,y+1.23,.274,.021,steel);
      box(u,.21+y,.218,w*.465,.22,.016,zinc);
    }
    box(x,y+2.56,.26,.54,.114,.159,0xeeeada);
  }
  robinsonFront(T,m,mat,stencil);
  for(const [j,[,ring,h]] of labParts.entries()){
    if(!j)continue;
    shell(ring,h,brickwork,(i,w)=>{
      if(j===1){
        if(i===3||i===1)for(let k=0;k<3;k++)for(let t=0;t<2;t++)
          casement(w*(.27+.46*t),2.04+k*3.34,w*.361,2.21,4,k+t);
        if(i===0){door(2.4,1.83);casement(9.9,7.97,4.87,1.74,5,3)}
        drain(.428,h-.19);
      }else if(i%2)casement(w/2,2.6,3.68,2.48,4,2);
    });
  }
  finish('Robert Robinson · north laboratories and Centre for Materials Discovery');
  const fan=new T.CylinderGeometry(1,1,1,16);
  function cabinet(x,y,z,w,d,h){
    box(x,y+h/2,z,w,h,d,0xb8bcb7);
    box(x,y+.115,z,w+.067,.23,d+.064,dark);
    box(x,y+h,z,w+.07,.123,d+.06,zinc);
    for(const s of [-1,1]){
      for(let j=0;j<7;j++)box(x,y+.29+j*(h-.36)/7,z+s*d*.505,w-.169,.045,.089,0x535e60);
      solid(fan,x+w*s*.238,y+h+.087,z,.525,.087,.525,dark);
      post(x+w*s*.238,y+h+.17,z,.17,.103,zinc);
    }
  }
  robinsonPlant(T,m,cabinet);
  local(...annex[0],line(annex[0],annex[1]).angle,()=>{
    box(6.95,10.297,5.67,13.45,.111,11.01,0x8d9d92);
    for(let i=.6;i<13.67;i+=.62)box(i,10.384,5.66,.047,.085,11.01,0xa9b4ad);
    for(const u of [6.4,7.55])post(u,10.73,4.43,.216,.84,steel);
  });
  finish('Chemistry · ductwork, extract flues and maintenance walks',292);
  // The four shafts stand above one continuous brick enclosure. Their
  // recesses and metal screens have independent heights and openings.
  shell(service,3.51,red,(i,w)=>{
    if(i===13||i===12){
      for(let j=0;j<(i===13?3:1);j++){
        const x=i===13?2.53+j*6.19:3.92;
        door(x,2.77);
        box(x,2.89,.077,2.82,.531,.172,shadow);
        for(let k=0;k<7;k++)box(x,2.68+k*.07,.18,2.77,.027,.064,zinc);
      }
      if(i===13){drain(6.38,3.32);drain(17.72,3.32)}
      if(i===12){
        box(6.27,1.52,.092,.72,1.57,.168,0x223659);
        for(let k=0;k<4;k++)box(6.27,2.07-.078*k,.181,.51,.038,.012,sash);
      }
    }else if(i===11)door(3.66,2.06);
  });
  const stacks=[[302.48,114.17,3.87,6.18],[309.45,111.97,4.14,7.31],
    [309.11,117.67,3.65,6.62],[302.7,120.09,3.2,5.47]];
  // Flat sides meet at the boundary between adjacent cells.
  for(const [x,z,r,h] of stacks){
    const p=Array.from({length:6},(_,i)=>[x+r*Math.cos(i*Math.PI/3),z+r*Math.sin(i*Math.PI/3)]);
    shell(p,h,red,()=>{});
    slab(p,h-.19,.08,h<6?0x838578:0x393b3f);
    if(h>6)cabinet(x,h-.16,z,3.23,1.82,.79);
    for(const s of [-1,1])box(x,h+.205,z+s*1.12,2.41,.28,.26,zinc);
  }
  finish('Crown Place · brick plant enclosure and four vent courts');
}
