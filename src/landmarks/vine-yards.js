import {rng} from '../geom.js';
import {courtIslands,courtShelters,vineGates} from './vine-plan.js';

const iron=0x303339,steel=0x717b7c,metal=0x919799;

// The gated courts have a different section to the tree-lined public lane.
// Keep the gate swing, cycle storage and cross passages on the same plan.
export function residenceYards(T,m,art,{racks,spray}){
  const {box,solid,local,rod,obstacle,contact}=m;
  for(const {left,right,z,opening,width,reader,swing} of vineGates){
    const hinge=opening-width/2-.065,latch=opening+width/2+.065;
    for(const [a,b] of [[left,hinge],[latch,right]]){
      const w=b-a,n=Math.ceil(w/.132);
      for(let j=0;j<n;j++)box(a+(j+.5)*w/n,1.131,z,.027,2.17,.033,iron);
      for(const y of [.19,2.05])box((a+b)/2,y,z,w,.062,.058,iron);
      const sections=Math.ceil(w/2.47);
      for(let i=0;i<sections;i++)box(a+w*i/sections,1.14,z,.086,2.22,.093,iron);
      obstacle((a+b)/2,z,w,.088,2.24);
    }
    for(const u of [hinge,latch]){
      box(u,1.16,z,.13,2.28,.15,iron);
      box(u,2.31,z,.152,.036,.17,steel);
      obstacle(u,z,.13,.15,2.31);
    }
    const end=z+width*swing;
    for(const y of [.12,1.06,2.108])box(hinge,y,(z+end)/2,.076,.07,width,iron);
    const bars=Math.ceil(width/.12);
    for(let i=1;i<=bars;i++)box(hinge,1.116,z+width*swing*i/bars,.04,2.06,i===bars?.065:.026,iron);
    for(const y of [.25,1.91])box(hinge,y,z+.117*swing,.106,.144,.109,steel);
    box(hinge,2.22,z+.22*swing,.1,.11,.472,steel);
    box(latch,reader+.03,z-.114,.154,.232,.095,iron);
    box(latch,reader+.061,z-.166,.106,.124,.018,0x253d55);
    box(latch,reader+.093,z-.177,.058,.011,.008,0x95ebbc);
    if(swing>0)box(latch,.932,z+.094,.123,.157,.049,0x58a986);
    obstacle(hinge,(z+end)/2,.08,width,2.24);
  }

  const r=rng(8276),sprig=new T.IcosahedronGeometry(1,0);
  for(const {bounds:[a,b,c,d],trees} of courtIslands){
    const x=(a+c)/2,z=(b+d)/2,w=c-a,h=d-b;
    box(x,.046,z,w,.054,h,0x574437);
    for(const s of [-1,1]){
      box(x+s*w/2,.086,z,.151,.133,h+.14,0xb6aea0);
      box(x,.086,z+s*h/2,w-.15,.133,.147,0xb6aea0);
    }
    // Use the same cut-out leaves as the café beds. Grow in drifts,
    // leaving the root flares and the raised stone edge exposed.
    for(let i=0;i<w*h*2.1;i++){
      const X=a+.42+r()*(w-.84),Z=b+.42+r()*(h-.84),size=.19+r()*.32;
      if(trees.some(([u,v])=>Math.hypot(X-u,Z-v)<.51))continue;
      const drift=Math.sin(X*1.63+Z*.4)+Math.sin(Z*1.41);
      const y=.12+size*(.24+.07*drift);
      solid(sprig,X,y-.054,Z,size,y*.66,size*.89,
        drift>0?0x889c5a:0x65814a,art.shrub);
      for(let j=0;j<3;j++){
        spray(X+(r()-.5)*size,y+.053,Z+(r()-.5)*size,size*1.31,size*1.12,
          j===0?0xd0dc8b:drift>.2?0x9fc483:0x7aab79);
      }
    }
    for(const [u,v] of trees)obstacle(u,v,.36,.36,4.4);
  }
  // Light-gauge standing seam roofs with a galvanised screen and cycle
  // hoops behind it. Back-to-back roofs in West, one long pair in East.
  for(const [x,z,w,d,angle] of courtShelters)local(x,z,angle,()=>{
    const n=Math.ceil(w/2.4);
    contact(0,.04,-d/2-.25,w+.55,d+.7);
    box(0,2.38,0,w,.132,d,0x75818a);
    for(let i=.12;i<w;i+=.48)box(i-w/2,2.461,0,.033,.046,d,0x96a1a6);
    for(const s of [-1,1]){
      const v=s*(d/2-.144);
      box(0,2.318,s*d/2,w+.038,.185,.073,0x485359);
      // Keep the aisle face open so riders can walk up and wheel a bike out.
      if(s>0){
        for(let i=0;i<=n;i++)box((w-.31)*(i/n-.5),1.183,v,.083,2.322,.092,iron);
        for(const y of [.17,1.06,2.137])box(0,y,v,w-.25,.056,.052,steel);
        for(let i=.21;i<w-.2;i+=.106)box(i-w/2,1.153,v,.023,1.982,.021,steel);
        obstacle(0,v,w-.23,.088,2.32);
      }
      const u=s*(w/2-.153);
      for(let i=.22;i<d-.2;i+=.104)box(u,1.153,i-d/2,.025,2.019,.027,steel);
      for(const y of [.154,2.158])box(u,y,0,.052,.058,d-.24,steel);
      obstacle(u,0,.08,d-.24,2.32);
      const edge=s*(w/2-.08);
      rod(edge,.051,-d/2+.093,edge,2.29,-d/2+.093,.04,metal);
    }
    box(-w/2+.71,1.17,-d/2+.102,.204,.282,.094,iron);
    box(-w/2+.71,1.24,-d/2+.048,.129,.064,.02,0xb5cdd3);
    racks(0,0,0,Math.floor((w-.5)/1.04));
    obstacle(0,0,w,d,2.46,2.25);
  });
  // Short run of red containers visible beside the East storage bays.
  for(const z of [74.96,76.38,77.8])local(92.17,z,Math.PI/2,()=>{
    box(0,.648,0,1.269,.929,.918,0xa53733);
    box(0,1.15,0,1.336,.135,.982,0x7d292b);
    box(0,1.04,.52,1.04,.05,.057,iron);
    for(const s of [-1,1]){
      box(.6*s,.68,.47,.063,.839,.064,0xc5483d);
      for(const v of [-.32,.32])box(.47*s,.128,v,.103,.21,.155,iron);
    }
    obstacle(0,0,1.31,.99,1.23);
  });
  m.finish('Vine Court · gated yards and cycle shelters',146);
}
