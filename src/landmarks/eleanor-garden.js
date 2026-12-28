import {rng} from '../geom.js';
import {rendall} from './rendall-plan.js';
import {beds,loungers,tableCentres,walkAxis,doorAxis,lawns,paving} from './rathbone-plan.js';
import {surface} from '../garden.js';
import {roxbyShelter,grasses} from './roxby-walk.js';

// North of the Rathbone entrance, the through path passes between the
// orange recliners and the picnic tables. Each place is usable in play.
export function studyGarden(T,m,mat,{patch,run,bollard,bin,racks}){
  const {box,solid,local,contact,obstacle,finish,profile,sit}=m,pi=Math.PI;
  const r=rng(8144),leaf=new T.IcosahedronGeometry(1,0),blossom=new T.OctahedronGeometry(1);
  const soil=0x65513e,green=0x217953,orange=0xef6225,slat=0xd8c9b8;
  function hedge(x,z,w,d,h=.81,col=0x638539){
    box(x,.067,z,w,.087,d,soil);
    const nx=Math.ceil(w/.68),nz=Math.ceil(d/.68);
    for(let i=0;i<nx;i++)for(let j=0;j<nz;j++)
      solid(leaf,x+w*((i+.5)/nx-.5),.43*h+.091,z+d*((j+.5)/nz-.5),.76*w/nx,h*(.6+.17*r()),.77*d/nz,col,mat.shrub);
    obstacle(x,z,w,d,h);
  }
  function border(a,b,w,h,col){
    run(a,b,L=>hedge(0,0,L,w,h,col));
  }
  // The banks screen the parked cars but stop before each end of the
  // pedestrian routes. Trunks sit in the beds, clear of the cycleway.
  for(const [a,b] of [[[61.24,604.91],[65.59,605.45]],[[73.48,606.06],[76.04,606.24]],[[113.1,610.75],[134.1,612.6]],
    [[139.4,613.36],[163.1,615.43]],
    [[168.7,606.4],[168.1,614.3]]])border(a,b,1.16,1.05,0x476332);
  for(const [a,b] of [[[39,596.1],[66.24,598.21]],[[73.97,598.86],[106.8,601.3]],[[108.58,600.52],[107.78,613.42]]])
    border(a,b,.97,.77,0x627d40);
  local(...rendall.xy(0,0),rendall.angle,()=>{
    const turf=surface(true);
    turf.vertexColors=turf.userData.uv=true;
    for(const ring of lawns)patch(ring,.033,turf,0xcfe1ae);
    for(const [name,y,colour,material] of [
      ['west',.041,0xd5d4d3,mat.asphalt],['front',.043,0xd5d4d3,mat.asphalt],
      ['approach',.044,0xcecece,mat.asphalt],['east',.045,0xd9d4c9,mat.flags],
      ['apron',.047,0xd6c6ac,mat.flags],['links',.049,0xffedce,mat.flags],
      ['seats',.05,0xd0c6b8,mat.flags],['walk',.052,0xc4c5c7,mat.flags],
      ['shelter',.051,0xa9a9a6,mat.flags]
    ])for(const ring of paving[name])patch(ring,y,material,colour);
    const kerb=0x8d8a80;
    for(const z of [walkAxis-1.13,walkAxis+1.13])box(20.2,.056,z,40.4,.017,.105,kerb);
    for(const z of [48.51,50.27])box(20.2,.055,z,40.23,.026,.115,kerb);
    for(const x of [-15.93,-14.02,-12.11,-10.2,-8.29,-6.38])bollard(x,50.14);
    for(const x of [doorAxis-1.86,doorAxis+1.86]){
      box(x,.695,69.21,.56,1.31,.56,0xab9384,mat.brick);
      box(x,1.359,69.21,.65,.103,.65,0xc7bca6);
      box(x,1.448,69.21,.58,.076,.58,0xd3c4ad);
      obstacle(x,69.21,.65,.65,1.49);
    }
    for(const x of [-.91,.91])bollard(doorAxis+x,69.21);
    hedge(-19.94,71.28,27.97,.84,.86);
    hedge(-23,76.36,23.1,.91,.82,0x476333);
    hedge(33.29,76.45,4.42,.84,.76);
    // Keep all three cross paths open. The poles are in the verge,
    // outside the flush strip used by walkers and scooters.
    const diffuser=new T.CylinderGeometry(.306,.101,.407,12);
    for(const x of [1.64,12.96,24.15,37.52]){
      const z=62.29;
      m.rod(x,.05,z,x,4.42,z,.058,0x8f989b);
      m.post(x,.302,z,.092,.537,0x697178);
      solid(diffuser,x,4.54,z,1,1,1,0xe1e4db);
      m.post(x,4.782,z,.348,.082,0x343d40);
      for(const d of [-1,1])m.rod(x+d*.084,4.34,z,x+d*.304,4.748,z,.016,0x323b40);
      obstacle(x,z,.17,.17,4.82);
    }
    bin(2.27,62.22);bin(24.85,62.23);
    roxbyShelter(T,m,racks);
    finish('Eleanor Rathbone Green · paths and lights',254);
    // Weathered boards have silvered on the horizontal faces. Use a
    // single repeating grain, leaving the steel cheek plates exposed.
    const grain=mat.canvas(256,32);
    grain.fillStyle='#b7aea0';grain.fillRect(0,0,256,32);
    for(let i=0;i<95;i++){
      grain.fillStyle=i%2?'#69594142':'#fffaee41';
      grain.fillRect(256*r(),32*r(),r()*135,1);
    }
    const wood=new T.MeshLambertMaterial({map:mat.texture(grain),vertexColors:true});
    wood.userData.uv=true;
    const slatBox=new T.BoxGeometry();
    function seat(u,v,w,a,lounge){
      local(u,v,a,()=>{
        const deep=lounge?1.27:.418,rise=lounge?.335:.458;
        for(const d of [-1,1])local(d*(w/2-.034),0,0,()=>{
          // Extrude the bent steel end plates across the slats.
          local(0,0,-pi/2,()=>{
            const side=lounge?[[-1.03,.05],[.696,.05],[.696,.34],[-.55,.34],[-1.05,1.03],[-1.19,1.03]]:
              [[-.29,.045],[.28,.045],[.197,.481],[-.15,.481],[-.256,.85],[-.32,.85]];
            profile(side,-.027,.054,lounge?orange:green);
          });
        });
        const n=lounge?12:4;
        for(let i=0;i<n;i++)box(0,rise,(i-(n-1)/2)*deep/n,w-.088,.061,deep/n-.012,slat,wood);
        // Tilt the back slats to follow the steel cheek, with a small
        // shadow gap between boards. Keep the seating point on the deck.
        const angle=lounge?.614:.233;
        const tilt=new T.Quaternion().setFromAxisAngle(new T.Vector3(1,0,0),-angle);
        for(let i=0;i<(lounge?8:4);i++){
          const along=(i+.5)*(lounge?.105:.099);
          solid(slatBox,0,rise+.028+Math.cos(angle)*along,-deep/2-Math.sin(angle)*along,
            w-.083,lounge?.097:.091,.05,slat,wood,null,tilt);
        }
        obstacle(0,lounge?-.218:0,w,lounge?1.77:.56,.94);
        sit(0,rise+.03,lounge?.308:.013,w-.09);
        contact(0,.065,-deep/2-.09,w+.06,deep+.24);
      });
    }
    function picnic(u,v){
      for(const d of [-1,1]){
        seat(u,v+d*.927,1.79,d>0?pi:0,false);
        box(u+d*.79,.412,v,.073,.754,.68,green);
      }
      for(let i=-2;i<=2;i++)box(u,.807,v+i*.152,1.828,.081,.14,slat,wood);
      obstacle(u,v,1.84,.75,.85);contact(u,.063,v-.56,2.08,1.12);
    }
    for(const x of tableCentres)picnic(x,67.77);
    for(const x of loungers)for(const i of [-1,0,1])seat(x+1.75*i,61.89,1.64,0,true);
    function bed(u,v,w,d){
      box(u,.064,v,w,.075,d,soil);
      for(let i=0;i<Math.round(w*d*3.34);i++){
        const x=u+(r()-.5)*(w-.63),z=v+(r()-.5)*(d-.62),h=.15+r()*.26;
        solid(leaf,x,h*.67+.09,z,.405,h,.34,[0x99b469,0x739459,0xb7b767,0x668454][i%4],mat.shrub);
        if(i%3)continue;
        const purple=i%2,tip=purple?0xad8acb:0xfff4d4;
        for(let j=0;j<5;j++){
          const a=x+r()*.37-.185,b=z+r()*.32-.16,y=h*1.61+.115+r()*.106;
          m.rod(a,y-.21,b,a,y,b,.005,0x728247);
          solid(blossom,a,y,b,.039,purple?.081:.032,.041,tip);
          solid(blossom,a+.022,y-.022,b-.024,.027,.034,.029,purple?0x9669b5:0xe7d799);
        }
      }
      obstacle(u,v,w,d,.46);
    }
    for(const [x,z,X,Z] of beds)bed((x+X)/2,(z+Z)/2,X-x,Z-z);
    for(const u of tableCentres)hedge(u,70.18,2.81,.68,.67);
    for(const x of [11.9,16.1]){
      for(let i=0;i<4;i++)box(x,.142+i*.13,65.62,.891,.12,.802,0xc8a778,mat.timber);
      solid(leaf,x,.653,65.62,.474,.299,.416,0x779449,mat.shrub);
      obstacle(x,65.62,.891,.802,.864);
    }
    grasses(T,m,r);
  });
  finish('Eleanor Rathbone · outdoor study garden and planted paths',186);
}
