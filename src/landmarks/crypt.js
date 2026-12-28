// Lutyens' north elevation. +x is west along the wall, +z faces Brownlow
// Hill. Station zero is where the mapped upper flight meets the piazza.
import * as T from 'three';
import {inside,toPts,rng} from '../geom.js';
import {exterior,line} from './exterior.js';
import {cathedralArt} from './cathedral-art.js';
import {terraceGarden} from './cathedral-garden.js';
import {cathedralApproach} from './pleasant-steps.js';
import {steps} from './cathedral-steps.js';
import {garagePlan,eastPodium} from './cathedral-east.js';
import {upperChurch} from './metropolitan.js';
import {lower} from './precinct-plan.js';

export const podium=7.81;
const north=line([-76.6,93.5],[-76.6-Math.cos(.344),93.5-Math.sin(.344)]);
// Trace the diagonal kerb and the two pavements beside the crypt. Use
// this outline for the flags and for the ground cover underneath them.
const forecourt=[[-47.7,-55],[-41,-55],[-41,-1],[40,-1],[40,-10.1],[41.12,-10.1],[41.12,-1.8],[46,-1.8],
  [46,1.9],[-14,32.7],[-23.5,16.5],[-32,8],[-47.7,5]];
export const cryptPaving={k:'paving',rings:[forecourt.flatMap(([x,z])=>north.xy(x,z))]};
const pi=Math.PI,ivory=0xe2ded4,stone=0xc1bdb4,grey=0x928e87,iron=0x24262b;

// Both elevations are exposed to runoff from the cornice. Vary the
// traces over the full elevation, keeping them behind the stone surrounds.
function weatheredStone(m,mat,w,base){
  const a=mat.canvas(2048,512),r=rng(1933);
  for(let i=0;i<8;i++)for(let j=0;j<2;j++)
    a.drawImage(mat.granite.map.image,i*280,j*280,280,280);
  function shade(x,y,width,height,alpha){
    const g=a.createLinearGradient(0,y,0,y+height);
    g.addColorStop(0,'rgba(40,36,31,'+alpha+')');
    g.addColorStop(1,'rgba(48,45,39,0)');
    a.fillStyle=g;a.fillRect(x,y,width,height);
  }
  for(const y of [0,75,87,118]){
    shade(0,y,2048,53,.29);
    for(let i=0;i<42;i++){
      const u=r()*2048,len=r()**2*158;
      for(let j=0;j<13;j++)shade(u+r()*12-6,y,3+r()*14,len*r(),.084);
    }
  }
  shade(0,512,2048,-103,.41);
  const surface=new T.MeshLambertMaterial({map:mat.texture(a),vertexColors:true});
  surface.userData.uv=true;
  m.solid(new T.PlaneGeometry(),w/2,(8.62+base)/2,.203,w,8.62-base,1,0xddd9d2,surface);
}

export function cathedral(plot,buildings){
  const mat=cathedralArt(T),m=exterior(T,buildings,mat),stairs=steps(T,m,mat);
  const {root,box,slab,obstacle,finish}=m;
  const ring=toPts(plot.rings[0]);
  // OSM w371020464 is the upper podium. The south-east segment of
  // the outer footprint belongs to the lower terrace, w15435548.
  const outline=[...ring.slice(0,24),[-111.09,239.62],ring[30]];
  const record=buildings.records.find(b=>b.id===plot.id);
  const garage=garagePlan(outline);
  record.rings[0]=garage.recess;
  // The footprint includes the lower garden. Its median is above the
  // stair landing, which would leave a solid lip across all three lanes.
  // Anchor the mesh and collision top to the interior of the upper deck.
  const datum=buildings.shift?.(-110,190)??0;
  record.roofLift=datum;
  slab(garage.recess,podium,podium-lower+.12,0xebe8e2);
  eastPodium(T,m,mat,stairs,ring,garage,podium);
  finish('Metropolitan Cathedral · car park and east staircase');
  // Follow the uninterrupted deck edge over the car park and leave
  // openings for the three approaches in the parapet.
  for(let j=0;j<ring.length;j++){
    if(j>24&&j<30)continue;
    const side=j===30?line(ring[30],ring[0]):line(outline[j],outline[j+1]);
    m.orient(side);
    function edge(a,b){
      const x=(a+b)/2,w=b-a;
      if(j>=18&&j<=22){
        box(x,podium+.504,0,w,1.01,.445,0xc9c7c3,mat.aggregate);
        // Chamfered concrete cap to the return above the east stair.
        m.local(a-.04,0,-pi/2,()=>m.profile([[-.29,podium+1],[-.29,podium+1.08],
          [-.218,podium+1.15],[.218,podium+1.15],[.29,podium+1.08],[.29,podium+1]],-w-.08,w+.08,grey));
      }else{
        box(x,podium+.504,0,w,1.01,.445,0xf8f7f5,mat.granite);
        box(x,podium+1.059,0,w+.1,.13,.555,grey);
        box(x,podium+1.132,0,w+.095,.063,.55,iron);
      }
      obstacle(x,0,w,.45,podium+1.15,podium-.2);
    }
    if(j===30){edge(0,1.05);edge(21.87,side.len)}
    else if(j===20){edge(0,24.34);edge(27.12,side.len)}
    else if(j===13){edge(0,24.52);edge(34.32,side.len)}
    else edge(0,side.len);
  }
  cathedralApproach(m,mat,stairs,podium);
  const gardenFloor=terraceGarden(T,m,mat,buildings,ring,outline[24],podium);
  m.orient(north);
  northFace(m,mat,stairs);
  approach(m,mat,stairs);
  finish('Lutyens Crypt · Brownlow Hill');
  roofCourt(m,mat,stairs);
  finish('Metropolitan Cathedral · crypt roof and open-air altar');
  upperChurch(T,m,mat,podium);
  finish('Metropolitan Cathedral · chapels and lantern');
  buildings.cathedralFloor=(x,z,feet=Infinity)=>{
    if(x<-168||x>-34||z<68||z>310)return 0;
    const h=stairs.heightAt(x,z);
    // The outer flights bridge a usable space at pavement level.
    if(h)return h<=feet+.62?h:0;
    if(inside([outline],x,z)){
      const deck=podium+datum-(buildings.shift?.(x,z)??0);
      if(feet>=deck-.62)return deck;
    }
    return gardenFloor(x,z,feet);
  };
  return root;
}

function northFace(m,mat,stairs){
  const {box,local,face,solid,overhang,obstacle}=m;
  const {art,granite}=mat;
  const wall=(x,y,z,w,h,d,c=0xffffff)=>box(x,y,z,w,h,d,c,granite);
  wall(-.06,3.85,-.1,80.94,7.7,.58);
  for(const [y,h,d,c] of [[.44,.87,.74,grey],[.93,.118,.79,stone],[6.98,.18,.8,stone],
    [7.18,.235,.99,ivory],[7.43,.226,1.17,stone],[8.72,.17,1.06,ivory],[8.91,.178,1.29,stone]]){
    for(const x of y>podium?[-22.7,22.7]:[0]){
      const width=x?35.6:81;
      box(x,y,-.046,width,h,d,c);overhang(x,y-h/2,.211,width,h*1.35);
    }
  }
  for(const x of [-22.7,22.7])wall(x,8.146,.067,35.6,.957,.49,0xe0e0df);
  // A semicircular light recessed beneath a ring of individually jointed
  // voussoirs. The smaller arches at the ends contain timber doors.
  function opening(x,r,spring,bottom,door=false){
    const h=spring-bottom;
    box(x,spring-h/2,.242,2*r,h,.095,iron);
    const fan=new T.CircleGeometry(r,48,0,pi);
    if(!door)solid(fan,x,spring,.308,1,1,1,0xffffff,mat.decals,art.glass);
    const trim=door?.36:.52,n=door?13:21;
    for(let j=0;j<n;j++){
      const key=j===(n-1)/2;
      const a=j*pi/n+.003,b=(j+1)*pi/n-.003;
      const p=(radius,t)=>[x+radius*Math.cos(t),spring+radius*Math.sin(t)];
      const outer=r+trim+(key?.187:0);
      m.profile([p(r,a),p(outer,a),p(outer,b),p(r,b)],.195,key?.396:.278,key?ivory:j%3===0?0xc4bfb6:0xd5d1c8);
    }
    for(const s of [-1,1]){
      box(x+s*(r+trim/2),bottom+h/2,.336,trim,h,.278,stone);
      box(x+s*(r+trim/2),spring,.355,trim+.21,.151,.354,ivory);
    }
    if(door){
      solid(fan,x,spring,.323,1,1,1,0x512520);
      box(x,spring-h/2,.315,2*r,h,.056,0x642620);
      for(let j=0;j<12;j++)box(x-r+(j+.5)*r/6,spring-h/2,.357,r/6-.013,h,.044,j%3?0x812c24:0x78271f);
      box(x,spring-h/2,.389,.037,h,.051,iron);
      box(x+.173,bottom+.91,.417,.058,.25,.063,0xc4a45e);
      return;
    }
    face(x,spring-h/2,.315,2*r,h,art.glass);
    box(x,bottom,.371,r*2+.24,.22,.418,ivory);
    box(x,spring,.373,2*r,.09,.086,iron);
    for(let k=-4;k<=4;k++){
      const offset=r*k/5,H=h+Math.sqrt(r*r-offset*offset);
      box(x+offset,bottom+H/2,.359,.049,H,.075,0x34353a);
    }
  }
  for(const x of [-19.85,-9.925,0,9.925,19.85])opening(x,3.36,2.69,1.38);
  for(const s of [-1,1]){
    const x=s*27.45;
    opening(x,1.025,4.334,2.04,true);
    stairs.landing(x,2.04,1.28,5.04,2.05,2.04);
    stairs.flight(x,6.145,pi/2,0,2.04,3.842,5.04,12);
    for(const dx of [-2.43,2.43])local(x+dx,2.302,pi/2,()=>stairs.railing(0,2.04,0,2.031));
    box(x-2*s,2.64,.39,1.19,.421,.15,ivory);
    face(x-2*s,2.64,.477,1.154,.271,art.crypt);
    face(x-2.62*s,4.385,.318,.552,.552,art.plaque);
    // Projecting corner stair turrets and shallow, square pyramid caps.
    local(35.464*s,-6.14,0,()=>{
      wall(0,4.65,0,10.78,9.3,11.07);
      for(const [y,h,w] of [[.64,1.28,11.36],[6.94,.21,11.24],[7.24,.4,11.72],[9.43,.3,11.2]]){
        box(0,y,0,w,h,w+.3,stone);
      }
      const cap=new T.ConeGeometry(7.41,4.83,4,1,false,pi/4).toNonIndexed();
      cap.computeVertexNormals();
      solid(cap,0,11.99,0,1,1,1,0xf6f4f1,mat.decals,art.pyramid);
      obstacle(0,0,11.15,11.55,14.43);
    });
  }
  // The mapped returns diverge slightly. Keep the glazing and doorways
  // outside the undercroft on both sides, even at the far corners.
  // Continue the rusticated plinth and cornice around the east stair
  // turret. The edge of the podium projects beyond the stair enclosure.
  local(-41.3,-11.55,-pi/2,()=>{
    wall(5.78,4.33,-.08,11.68,8.66,.48);
    for(const [y,h,d,c] of [[.44,.87,.46,grey],[.93,.118,.54,stone],
      [6.94,.21,.53,stone],[7.24,.4,.73,ivory],[8.7,.15,.51,stone]]){
      box(5.78,y,.066,11.74,h,d,c);
      overhang(5.78,y-h/2,.169,11.71,h*1.44);
    }
  });
  local(-42.31,-55.09,-pi/2,()=>side(43.58));
  local(42.01,-12.45,pi/2+.0287,()=>side(43.9,lower));
  function side(w,base=0){
    wall(w/2,4.31+base/2,-.134,w,8.62-base,.66,base?0xd5d2cc:0xffffff);
    weatheredStone(m,mat,w,base);
    if(base){
      wall(-.385,base/2,-.616,.82,-base,2.13,0xb4aca1);
      wall(-5.77,base/2,-1.224,10.41,-base,.354,0xcac2b7);
      obstacle(-5.77,-1.224,10.41,.36,podium,base);
      for(const y of [6.72,7.034,7.594,8.45])box(w/2,y,.265,w,.087,.364,grey);
      overhang(w/2,7.13,.209,w,1.32);
    }
    for(const y of [7.2,8.73])box(w/2,y,.18,w,.32,.71,stone);
    for(const s of [-1,1])box(w/2+s*14.76,.55+base,.18,w-29.52,.26,.71,stone);
    for(const x of [4.2,11.24,32.56,39.6]){
      opening(x,1.435,3.355+base*.41,.955+base);
      box(x,6.078,.228,1.152,.96,.142,iron);
      face(x,6.08,.315,1.05,.863,art.glass);
    }
    opening(w/2,3.79,2.927,.771+base);
    for(const s of [-1,1]){
      const x=w/2+s*6.289;
      const h=3.46-base*.48;
      box(x,base+h/2,.33,2.19,h,.163,base?0x332424:0x6f2020);
      box(x,base+h/2,.42,.027,h,.04,iron);
      for(const k of [-1,1]){
        for(let j=0;j<6;j++)box(x+k*(j+.5)*.177,base+h/2,.423,.17,h,.019,base?(j%3?0x482e25:0x422a23):(j%3?0x772d26:0x65251e));
        box(x+.135*k,base+1.04,.457,.041,.292,.064,0xafa07e);
        for(let j=1;j<=(base?5:4);j++)box(x+1.292*k,base+.876*j,.744,.442,.023,.015,grey);
      }
      box(x,base+h-.611,.442,2.19,.129,.055,iron);
      box(x,base+.064,.61,2.23,.128,.72,stone);
      for(const k of [-1,1]){
        box(x+1.292*k,base+(h+.464)/2,.48,.453,h+.464,.52,stone);
        for(const y of [3.43,3.71])box(x+1.292*k,y+base*.52,.53,.604,.145,.61,ivory);
      }
      const y=4+base*.52;
      box(x,y,.482,3.43,.36,.66,ivory);
      m.profile([[x-1.93,y+.18],[x,y+1.134],[x+1.93,y+.18]],.21,.6,stone);
      m.profile([[x-1.55,y+.24],[x,y+.99],[x+1.55,y+.24]],.804,.02,grey);
      obstacle(x,.55,3.04,.47,y+.17,base);
      box(w/2+1.53*s,2.68+base/2,.508,.31,4.2-base,.42,ivory);
    }
    box(w/2,5.63,.55,.318,3.13,.52,ivory);
    box(w/2,4.219,.55,3.17,.31,.52,ivory);
    for(const dir of [-1,1])box(w/2+dir*2.701,2.745,.54,2.108,.254,.4,ivory);
    obstacle(w/2,.106,w,.458,podium,base);
  }
}

function approach(m,mat,stairs){
  const {box,rod,post,solid,local,obstacle,contact}=m;
  const {landing,flight,railing}=stairs;
  const flags=new T.ShapeGeometry(new T.Shape(forecourt.map(([x,z])=>new T.Vector2(x,-z))));
  const uv=flags.attributes.uv;
  for(let i=0;i<uv.count;i++)uv.setXY(i,uv.getX(i)/6,uv.getY(i)/6);
  solid(flags.rotateX(-pi/2),0,.027,0,1,1,1,0xd7d5d2,mat.pavers);
  for(const s of [-1,1]){
    for(const x of [s*5.92,s*12.96])box(x,.03,7.49,.25,.012,14.91,0xc4c2be);
  }
  box(0,.033,12.814,29.61,.014,.31,0xc4c2be);
  // The two raised side flights meet a landing in front of the central
  // lunette. The upper flight returns at right angles towards the roof.
  const halfway=3.96;
  landing(0,halfway,9.5,11.7,4.16,.63);
  box(0,1.677,9.44,7.41,3.361,3.05,0xd4d3c9,mat.granite);
  obstacle(0,9.44,7.41,3.05,3.34);
  railing(-5.844,halfway,11.48,11.688);
  for(const s of [-1,1]){
    flight(12.802*s,9.5,s>0?pi:0,0,halfway,6.952,4.16,22,true);
    railing(s>0?4.8:-5.85,halfway,7.51,1.05);
    box(s*4.38,2.445,5.16,.41,4.89,.52,grey);
    obstacle(s*4.38,5.16,.41,.52,4.89);
  }
  // Extend the last tread a player's radius in front of the solid crypt.
  // Feet must be level with the deck before the capsule touches its edge.
  flight(0,7.42,pi/2,halfway,podium,7.23,9.72,22,true);
  landing(0,podium,.015,9.72,.35);
  // Stainless steel bollards and paired shepherd's crook lanterns.
  for(let j=-7;j<=7;j++){
    const x=j*1.41,z=15.174;
    post(x,.555,z,.077,1.081,0xb3b7b6);
    post(x,1.023,z,.08,.036,0x707574);
    post(x,1.103,z,.08,.037,ivory);
    contact(x,.038,z-.12,.192,.42);
    obstacle(x,z,.172,.172,1.12);
  }
  for(const s of [-1,1]){
    const x=6.52*s,z=7.17;
    post(x,3.17,z,.078,6.34,iron);
    post(x,.57,z,.119,1.14,iron);
    obstacle(x,z,.218,.218,6.37);
    for(const k of [-1,1]){
      let a=x,b=6.31;
      for(let j=1;j<=10;j++){
        const X=x+k*.462*(1-Math.cos(j*pi/10)),Y=6.31+.561*Math.sin(j*pi/10);
        rod(a,b,z,X,Y,z,.037,iron);
        a=X;b=Y;
      }
      post(a,6.19,z,.114,.277,iron);
      solid(new T.CylinderGeometry(.104,.351,.251,20),a,5.979,z,1,1,1,0x384345);
      post(a,5.843,z,.329,.037,0xffefd0);
    }
  }
  // Distinct warm and cool faces on opposite sides of the glass pylons.
  for(const s of [-1,1]){
    const x=7.12*s,z=-1.245;
    box(x,podium+.62,z,2.19,1.24,1.93,grey);
    for(const u of [-.965,.965])box(x+u,podium+4.45,z,.145,8.9,.674,iron);
    for(const angle of [0,pi])local(x,z,angle,()=>{
      box(0,podium+5.33,0,1.82,9.08,.291,0x6c3e61);
      m.face(0,podium+5.33,.155,1.82,9.08,mat.art.pylons[+(s>0)]);
      for(let i=0;i<4;i++){
        box(-.834+i*.554,podium+5.33,.181,.031,9.08,.077,0x873443);
      }
      for(let i=1;i<6;i++)box(0,podium+.79+i*1.514,.192,1.863,.04,.061,0x6f6471);
    });
    obstacle(x,z,2.19,1.93,podium+9.87,podium-.1);
  }
}

function roofCourt(m,mat,stairs){
  const {box,obstacle,local,solid,rod,post,glass,profile,contact}=m;
  const {landing,flight,railing,tiles}=stairs;
  const y=podium;
  // Dark stone strips define the long sequence of rectangular panels
  // between the two pyramid roofs. Pale joints divide the paving.
  tiles(-.11,y+.009,-28.26,80.61,56.26,0xf2efeb);
  tiles(-.37,y+.009,-71.17,81.86,29.52,0xf2efeb);
  for(const s of [-1,1]){
    box(s*7.49,y+.013,-27.17,.56,.013,47.64,0x817971);
    for(let j=0;j<4;j++)box(s*(9.26+j*7.17),y+.013,-34.8,.084,.014,69,0x938c84);
  }
  for(let j=0;j<5;j++){
    box(0,y+.014,-3.61-j*11.79,14.92,.018,.565,0x867d72);
    box(0,y+.014,-5.42-j*11.79,79.42,.016,.092,0x88827d);
  }
  for(const s of [-1,1]){
    // A clear, continuous return along the side wall of the podium.
    for(let j=0;j<6;j++){
      const x=s*37.7,z=-14.47-j*10.98;
      box(x,y+.024,z,.425,.023,.425,0x787a76);
      for(let k=-2;k<=2;k++)box(x+.071*k,y+.041,z,.034,.013,.376,iron);
    }
  }
  // The altar faces north, under an open hood. Both side cheeks taper
  // back into the grey mosaic, leaving the lower corners open.
  const height=y+1.885;
  local(0,-61.18,0,()=>{
    box(0,y+8.01,-.62,15.34,16.02,1.38,0xdcdad3);
    box(0,y+8.959,.106,14.75,14.16,.108,0xfffbf6,mat.tesserae);
    obstacle(0,-.62,15.34,1.73,y+16.01,y);
    box(0,y+16.054,2.38,15.51,.417,6.236,ivory);
    obstacle(0,2.38,15.51,6.236,y+16.26,y+15.83);
    for(const s of [-1,1]){
      local(7.548*s,0,-pi/2,()=>{
        profile([[0,y+2.33],[5.51,y+4.92],[5.51,y+16.19],[0,y+16.19]],-.205,.41,0xe9e7e1);
      });
      box(s*7.543,y+3.04,-1.02,.402,6.08,2.288,ivory);
      obstacle(s*7.55,2.735,.408,5.49,y+16.19,y+3.14);
    }
    const timber=0x593b2e;
    box(0,y+8.326,.479,.378,6.338,.576,timber,mat.timber);
    box(0,y+9.888,.496,4.377,.379,.596,timber,mat.timber);
    landing(0,height,2.335,12.2,4.48,1.885);
    flight(0,8.204,pi/2,y,height,3.629,10.61,11,false,true);
    for(const s of [-1,1]){
      railing(s===1?5.22:-6.033,height,4.468,.813,0,true);
      local(s*6.01,4.47,pi/2,()=>railing(0,height,0,4.29,0,true));
    }
    box(0,height+.495,2.334,1.55,.99,1.071,stone,mat.granite);
    box(0,height+1.064,2.334,2.81,.19,1.289,ivory);
    contact(0,height+.012,1.862,1.84,1.47);
    obstacle(0,2.334,2.81,1.289,height+1.15,height-.06);
  });
  // The round glass enclosure and short enclosed link lead into the crypt.
  local(-17.84,-63.25,0,()=>{
    const radius=7.17;
    post(0,y+.221,0,radius,.442,0x64727a);
    post(0,y+1.91,0,radius-.12,3.08,0x3d5965);
    for(let j=0;j<40;j++){
      const a=j*pi/20;
      local(radius*Math.sin(a),radius*Math.cos(a),a,()=>{
        glass(0,y+1.89,.012,1.131,2.943,0xc1def0);
        box(0,y+1.893,-.051,1.136,2.971,.042,j%5===0?0x445866:0x56727e);
        box(.562,y+1.88,-.012,.044,3.032,.087,0x242f38);
        rod(-.51,y+.64,-.013,.51,y+.919,-.013,.018,0xa2b3bc);
        obstacle(0,-.18,1.15,.39,y+3.572,y);
      });
    }
    for(const h of [.434,3.345,3.56])post(0,y+h,0,7.33,.132,0x40525a);
    post(0,y+3.49,0,7.28,.137,0xb8babb);
    post(0,y+3.677,0,1.975,.245,0xa6adb4);
    box(0,y+1.674,-9.35,3.27,3.348,5.49,0x364854);
    box(0,y+3.41,-9.35,3.56,.267,5.51,grey);
    obstacle(0,-9.35,3.44,5.49,y+3.565,y);
  });
}
