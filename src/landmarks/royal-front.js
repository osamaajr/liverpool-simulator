import {exterior,line} from './exterior.js';
import {royalArt} from './royal-art.js';
import {id} from './royal-plan.js';
import {forecourt} from './royal-grounds.js';
export {trees,stops,mapAreas} from './royal-plan.js';

export const ids=[id];
const charcoal=0x31343a,stone=0xe2dac6,granite=0xb3ada4,silver=0xd4d8d9,blue=0x0b5ea0;
const roof=0x777a7a,white=0xe3e4e1;

// The two ward fronts fold in opposite directions above the stone podium.
// Their upper corners project well beyond the pavement-level wall, especially
// at the Low Hill turn. Keep the OSM ground ring for collision throughout.
// Ridges and changes of direction measured against the 1 m Environment
// Agency composite DSM. The three principal masses enclose the light wells.
const west=[[182.39,-201.15],[208.23,-181.96],[237.91,-191.8],[257.82,-183.29],
  [262.31,-194.04],[235.98,-207.54],[211.79,-201.53],[190.74,-215.22]];
const east=[[253.47,-173.62],[292.67,-149.62],[319.53,-160.75],[351.04,-145.82],
  [353.58,-161.14],[318.17,-177.99],[290.6,-164.42],[260.21,-182.32]];
const spine=[[182.12,-231.01],[221.87,-228.69],[243.81,-236.63],[268.85,-236.49],
  [271.56,-222.14],[332.32,-202.17],[354.93,-191.62],[355.37,-207.83],
  [321.89,-224.98],[283.4,-231.58],[283.63,-249.3],[245.51,-243.52],
  [242.7,-256.99],[211.54,-243.31],[182.12,-240.63]];

export function hospital(T,m,mat,record,heightAt){
  const {box,slab,solid,orient,matrix,obstacle,face,post,contact}=m;
  const plane=new T.PlaneGeometry(),ring=record.rings[0];
  const base=heightAt(248,-183),deck=16.21,top=49.76;
  record.top=base+top+4.3;
  function panes(x,y,z,w,h,k=1,c=0xffffff){
    solid(plane,x,y,z,w,h,1,c,mat.facade,[(k*128+.52)/768,.002,127/768,.996]);
  }
  function perimeter(poly,fn){
    for(let i=0;i<poly.length;i++){
      const frame=line(poly[i],poly[(i+1)%poly.length]);
      orient(frame);matrix.elements[13]=base;
      fn(i,frame.len,frame);
    }
    matrix.identity();
  }
  // Three courtyards are visible from the air. The ground floor and the
  // tall block have different outlines, and there is glazing at each return.
  const shape=points=>points.map(([x,z])=>new T.Vector2(x,-z));
  const path=new T.Shape(shape(ring));
  for(const hole of record.rings.slice(1))path.holes.push(new T.Path(shape(hole)));
  const plinth=new T.ExtrudeGeometry(path,{depth:deck+5,bevelEnabled:false}).rotateX(-Math.PI/2);
  solid(plinth,0,base-5,0,1,1,1,roof);
  function wall(i,L,f){
    const count=Math.max(1,Math.round(L/4.6)),step=L/count;
    const entrance=i===5;
    box(L/2,-.22,.066,L,8.78,.151,granite,mat.stone);
    box(L/2,8.25,.087,L,8.26,.19,stone,mat.stone);
    box(L/2,4.23,.159,L+.07,.33,.18,charcoal);
    box(L/2,14.23,.078,L+.115,4.07,.21,charcoal);
    if(entrance){
      for(let j=0;j<9;j++)for(let k=0;k<3;k++){
        const x=(j+.5)*L/9;
        panes(x,k*5.43+2.66,.24,L/9-.023,5.4,4,0xdce7eb);
        box(x+L/18,k*5.43+2.66,.28,.049,5.48,.079,charcoal);
      }
      const u=15.39,lo=heightAt(...f.xy(u,1))-base;
      for(const k of [-1,1]){
        box(u+3.41*k,6.33,.47,.19,12.7,.45,silver);
        box(u+2.13*k,1.91+lo,.507,1.97,3.86,.45,charcoal);
        panes(u+2.13*k,1.93+lo,.754,1.884,3.83,4);
        box(u+2.13*k,1.06+lo,.788,1.86,.094,.051,white);
      }
      box(u,12.63,.47,7.03,.23,.45,silver);
      box(u,1.96+lo,.41,2.41,4.06,.71,0x192225);
      face(u,7.07,.795,6.67,10.87,mat.tiles.art);
      for(const s of [-1,1]){
        box(u+s*.58,1.88+lo,.809,1.1,3.74,.067,0x344442);
        box(u+s*.58,1.143+lo,.856,1.09,.087,.025,silver);
      }
      box(u,4.31+lo,.75,10.88,.898,.65,blue);
      face(u,4.31+lo,1.089,10.76,.848,mat.tiles.entry);
      face(u,3.376+lo,.861,2.28,.591,mat.tiles.door);
      contact(u,lo+.13,.68,7.47,1.02);
      obstacle(u,.398,6.97,.84,base+4.6,base-1);
      for(let j=0;j<10;j++){
        const x=4.78+j*1.797,y=heightAt(...f.xy(x,3.68))-base;
        post(x,y+.618,3.68,.144,1.06,0xa8a8a5);
        post(x,y+1.15,3.68,.152,.042,0xd1d3d1);
        obstacle(x,3.68,.294,.294,y+base+1.2,y+base-.11);
      }
      return;
    }
    for(let j=0;j<count;j++){
      const x=step*(j+.5),y=heightAt(...f.xy(x,0))-base;
      const facingStreet=i===8||i===3;
      const w=Math.min(step*.69,i===3?2.61:1.66);
      if(L>2.51){
        if(facingStreet){
          const width=step*(i===8?.68:.53),sill=y+.53,head=3.85;
          box(x,(head+sill)/2,.161,width+.15,head-sill+.16,.13,charcoal);
          panes(x,(head+sill)/2,.232,width,head-sill,4);
          box(x,head-.55,.245,width,.047,.038,charcoal);
          box(x,y+.026,.175,step+.025,.595,.158,0x38393c);
          if(j){
            box(x-step/2,y+2.48,.262,.267,.262,.227,0x25272b);
            for(const k of [-1,1])box(x-step/2,y+2.48+k*.132,.271,.193,.023,.14,0xfff2df);
          }
        }else panes(x,2.3+y*.48,.17,w*.76,2.02-y*.94,4);
        panes(x,8.28,.209,w,7.41,1+(j%3));
        box(x,8.22,.232,w+.04,.9,.064,0x61686a);
        box(x,11.993,.24,w+.08,.133,.11,charcoal);
      }
      if(i===3||i===6)box(x,4.48,.24,w+.09,.133,.21,charcoal);
    }
    if(i===3||i===6||i===8||i===9){
      const shift=i===3?2.3:.81;
      box(L/2,16.14,shift/2,L,.43,shift,stone);
      for(let j=0;j<count*3;j++)box((j+.5)*step/3,15.915,shift*.52,.032,.046,shift*.93,0x878481);
      for(let j=0;j<count;j++)box((j+.5)*step,15.91,shift*.71,.437,.079,.36,0xfbf0d7);
    }
  }
  // Streetside ring indices increase east to west, the small atria
  // have the opposite winding. Reverse both to expose their outer faces.
  perimeter(ring.slice().reverse(),(j,L,f)=>wall((ring.length*2-j-2)%ring.length,L,f));
  for(const hole of record.rings.slice(1))perimeter(hole.slice().reverse(),(_,L,f)=>wall(-1,L,f));
  // Lift and stair towers rising from the stone base.
  function tower(outline,h,stair=false){
    slab(outline,base+h,h-deck+.09,charcoal);
    slab(outline,base+h+.035,.061,0x818487);
    perimeter(outline,(i,L)=>{
      box(L/2,h+.174,0,L+.14,.383,.22,0xa3a4a1);
      box(L/2,h+.396,0,L+.21,.084,.302,silver);
      const n=Math.ceil(L/5.64);
      for(let r=0;r<3;r++){
        const y=deck+.36+r*9.16;
        box(L/2,y+4.296,.048,L+.022,8.59,.165,stone,mat.stone);
        for(let k=0;k<n;k++){
          const x=(k+.5)*L/n;
          panes(x,y+4.3,.149,Math.min((L/n)*.43,stair?1.02:1.93),8.59,r%3);
        }
      }
      if(stair)for(let j=0;j<11;j++)box(L/2,h-.13-.247*j,.13,L,.086,.18,0x50545a);
    });
  }
  tower(spine,49.52);
  tower([[251.7,-188.3],[266.3,-183.6],[283.51,-226.4],[271.23,-231]],47.39);
  tower([[342,-171],[354.6,-167.07],[358,-186.01],[345.45,-187.62]],47.48,true);
  tower([[190,-218.97],[203,-214.07],[209.42,-233.31],[196.1,-237.94]],48.14,true);
  for(const [k,wing] of [west,east].entries()){
    const y0=16.18,h=top-y0;
    slab(wing,base+top,h,0x6d7279);
    perimeter(wing,(i,L)=>{
      const front=i<3||i===7&&!k||i===3&&k;
      const n=Math.round(L/(front?4.17:4.92)),step=L/n;
      box(L/2,y0+.048,.29,L+.19,.192,.899,charcoal);
      for(let j=0;j<n;j++){
        const x=(j+.5)*step;
        const corner=(i===3&&k&&j<2)||(i===7&&!k&&j>n-3);
        const w=step*(corner?.94:front?.467:.412);
        for(let u=0;u<7;u++)panes(x,y0+(u+.5)*h/7,.178,step+.014,h/7+.005,corner?5:(u+j+2*k)%4);
        for(const s of [-1,1]){
          const width=(step-w)/2;
          box(x+s*(step+w)/4,y0+h/2,.308,width-.032,h,.41,j%2?silver:white);
          box(x+s*w/2,y0+h/2,.394,.063,h,.61,0x9ca6b1);
        }
        box(x,y0+h/2,.24,.06,h,.18,0x515b67);
      }
      box(L/2,top,.232,L+.24,.171,.96,silver);
      for(let j=0;j<n;j++)box((j+.5)*step,top+.419,-.04,step,.824,.13,0xacb3b8);
    });
  }
  // Walk-off terraces, screened mechanical decks, rooflights and paired fans.
  const fan=new T.CylinderGeometry(1,1,1,12);
  for(const [a,b,w,h] of [
    [[190,-205],[205,-194.2],6.6,top],[[210,-191],[236,-200.1],6.28,top],
    [[291,-158.2],[315,-168.14],6.23,top],[[321,-169],[348.1,-157.4],6.3,top],
    [[224,-235],[238,-241],5.4,49.52],[[261,-243],[280,-243],7.71,49.52]
  ]){
    const f=line(a,b);orient(f);matrix.elements[13]=base+h;
    box(f.len/2,.63,0,f.len,1.45,w,0x858f94);
    for(const s of [-1,1])for(let j=0;j<5;j++)box(f.len/2,.29+j*.24,s*w/2,f.len,.123,.2,silver);
    for(let i=1.64;i<f.len-1;i+=2.81){
      for(const s of [-1,1]){
        solid(fan,i,1.41,s*w*.238,1.031,.17,1.031,silver);
        solid(fan,i,1.51,s*w*.238,.899,.071,.899,0x373e46);
      }
    }
    matrix.identity();
  }
  const sky=line([236.8,-193.5],[257.2,-185.3]);orient(sky);matrix.elements[13]=base+deck;
  box(sky.len/2,.36,-4.58,sky.len-.7,.84,8.18,0x506169);
  for(let i=0;i<13;i++)box(1.47+i*1.588,.813,-4.58,1.51,.068,7.89,0x83a5ae);
  box(sky.len/2,6.15,.14,sky.len,12.3,.45,charcoal);
  for(let j=0;j<12;j++)panes((j+.5)*sky.len/12,6.11,.38,sky.len/12-.032,12.22,5);
  box(sky.len/2,12.38,-3.72,sky.len+.08,.39,8.34,0x859da0);
  for(const s of [0,sky.len])box(s,6.24,-3.72,.13,12.36,8.17,0x737b7e);
  box(sky.len/2,6.24,-7.78,sky.len,12.36,.11,0x82999b);
  matrix.identity();
  m.finish('Royal Liverpool University Hospital · stone base, glazed entrance and ward towers');
}

export default function royalFront(T,data,buildings,heightAt){
  const mat=royalArt(T),m=exterior(T,buildings,mat);
  hospital(T,m,mat,buildings.records.find(b=>b.id===id),heightAt);
  forecourt(T,m,mat,heightAt);
  return m.root;
}
