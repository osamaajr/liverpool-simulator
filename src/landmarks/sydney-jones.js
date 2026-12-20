import {line,exterior} from './exterior.js';
import {campusArt} from './campus-art.js';
import {bicycle} from './bicycle.js';
import {surface} from '../garden.js';
import {rng} from '../geom.js';

import {plaza,deck,lower,stairs,steps,head,foot,ramp,tread,libraryWalk} from './library-walk.js';
import {libraryInterior,libraryGlass} from './library-interior.js';
export {libraryFloor} from './library-walk.js';

export const libraryPaving=[[0,0],[24,0],[24,17],[19,17],[18,64],[-9,64],[-9,15],[-14.7,15],
  [-14.7,-72.2],[-9.6,-72.2],[-9.6,-52.1],[-6,-52.1],[-6,-42.3],[0,-42.3]].flatMap(p=>plaza.xy(...p));
export const libraryTrees=[-66,-58,-36,-27,-15,-3,14,21,28,35,42,49,56].flatMap(z=>plaza.xy(z<0?-6.3:-5.4,z));

export function sydneyJones(T,buildings,ring){
  const artSet=campusArt(T),{brick}=artSet,model=exterior(T,buildings,artSet);
  const {box,rod,post,slab,local,profile,solid,orient,finish,obstacle,overhang}=model;
  const pi=Math.PI,r=rng(423),brown=0x716364,grey=0xaaa395,iron=0x303841,stone=0xc1b8a7,
    chalk=0xe6e1d7,metal=0xaab3b6,shade=0x252d34;
  const board=artSet.canvas(1024,512);
  board.drawImage(artSet.decals.map.image,0,0,1160,303,0,0,1024,264);
  board.globalCompositeOperation='source-in';board.fillStyle='#f7f3e9';board.fillRect(0,0,1024,264);
  board.globalCompositeOperation='source-over';board.textBaseline='middle';
  board.font='bold 68px Georgia';board.fillText('S Y D N E Y   J O N E S',9,327,992);
  board.fillText('L I B R A R Y',9,418,716);
  const lettering=new T.MeshLambertMaterial({map:artSet.texture(board),alphaTest:.37,vertexColors:true});
  const plane=new T.PlaneGeometry();
  const {reflective,clear}=libraryGlass(T);
  function lowerWindow(x,w,y0,y1){
    solid(plane,x,(y0+y1)/2,.059,w,y1-y0,1,0xd4eaf2,clear);
    box(x-w/2,(y0+y1)/2,.061,.085,y1-y0,.14,iron);
    box(x,y1-.53,.068,w,.061,.131,metal);
  }
  function pane(x,y,z,w,h,tint=0xdbe5ec){
    const shade=r();
    box(x,y,z,w,h,.062,iron);
    box(x,y,z+.033,w-.083,h-.081,.011,shade>.5?0x435058:0x2e3c44);
    if(h>1.6&&shade<.59){
      const drop=(h-.1)*(.12+shade*1.32);
      box(x,y+h/2-.052-drop/2,z+.041,w-.1,drop,.008,shade<.29?0x939992:0xb5b8b5);
      box(x,y+h/2-.052-drop,z+.047,w-.1,.024,.012,metal);
      if(shade>.46&&h>2.6)for(let j=1;j<12;j++)
        box(x+(j/12-.5)*(w-.1),y+h/2-.052-drop/2,z+.05,.014,drop,.005,0x818c91);
    }
    solid(plane,x,y,z+.055,w-.078,h-.084,1,tint,reflective);
  }
  // Separate roof planes follow the survey ring, including the narrow link.
  const H=14.95;
  slab([ring[0],ring[1],ring[2],ring[3],ring[4]],H,.24,0x77797a);
  slab([ring[0],ring[4],ring[5],ring[6],ring[11]],13.28,.27,grey);
  slab(ring.slice(6,11),13.95,.32,0x676c72);
  for(let i=0;i<ring.length;i++){
    const f=line(ring[(i+1)%ring.length],ring[i]),w=f.len,m=w/2;
    orient(f);
    if(i<=3){
      const n=i===0?5:Math.round(w/3.08);
      const pitch=i===0?2.88:(w-1.54)/n;
      if(i>=2){
        box(m,1.47,-.146,w,2.99,.29,grey);
        box(m,1.2,.02,w,2.44,.12,grey);
        obstacle(m,-.15,w,.3,5.72);
      }
      box(m,10.21,.305,w,8.44,.65,brown,brick);
      box(m,5.96,.39,w+.04,.23,.87,stone);
      box(m,14.65,.19,w,.69,.51,stone);
      box(m,14.99,.19,w+.06,.085,.62,metal);
      for(let j=0;j<n;j++){
        const x=i===0?9.4+j*pitch:.77+(j+.5)*pitch;
        for(const y of [8.24,12.23]){
          pane(x,y,.696,1.91,3.18,j%5?0xd6dfeb:0xadc1d6);
          for(const s of [-1,1]){
            box(x,y+s*1.057,.76,1.87,.057,.061,metal);
            box(x+s*.953,y,.772,.066,3.22,.13,metal);
          }
          box(x,y-1.63,.744,1.99,.095,.244,stone);
        }
        box(x,14.23,.624,1.965,.745,.084,grey);
        box(x-pitch/2,10.21,.704,.19,8.46,.178,brown,brick);
      }
      const count=i<2?0:Math.round(w/3);
      for(let j=0;j<count;j++){
        const x=(j+.5)*w/count;
        lowerWindow(x,w/count,2.95,5.78);
        box(x,2.97,.132,w/count,.086,.242,stone);
        box(x,4.79,.096,w/count,.067,.074,metal);
        box(j*w/count,3.41,.184,.18,5.01,.28,stone);
        box(x,1.5,.118,w/count-.18,2.95,.14,grey);
        pane(x,1.58,.217,1.46,.82);
        box(j*w/count,1.36,.198,.38,2.72,.38,stone);
      }
      overhang(m,5.88,.334,w,1.39);
      if(i===0){
        // Projecting corner lettering, five upper bays and blind inset panel.
        for(const [y,width,h,uv] of [[12.56,6.42,1.65,[0,.485,1,.515]],[8.76,4.76,1.48,[0,.094,1,.365]]])
          for(const s of [0,1])solid(plane,1.01+width/2+s*.034,y-s*.043,s?.661:.688,width,h,1,s?0x433834:0xffffff,lettering,uv);
        for(const s of [-1,1]){
          box(23.17+s*1.79,10.16,.687,.076,7.2,.047,stone);
          box(23.17,10.16+s*3.6,.689,3.66,.079,.048,stone);
        }
        for(let j=0;j<5;j++)box(2.6+j*5.05,14.99,.74,.29,.19,.58,iron);
      }
    }else if(i===4||i===5||i===11||i===10){
      box(m,9,-.08,w,8.4,.16,shade);
      box(m,.235,0,w,.47,.213,grey);
      obstacle(m,0,w,.28,5.72);
      const count=Math.ceil(w/1.54);
      for(let j=0;j<count;j++){
        const x=(j+.5)*w/count;
        lowerWindow(x,w/count,.46,4.81);
        for(let k=1;k<4;k++){
          const bottom=[.045,4.83,8.74,12.74][k],top=[4.8,8.7,12.7,13.18][k];
          pane(x,(bottom+top)/2,.058,w/count-.038,top-bottom,k%2?0x829dac:0xa8bfc8);
        }
        for(const y of [4.84,8.77,12.77])box(x,y,.138,w/count,.23,.08,0x974838);
      }
      if(i===11){
        const x=w*.51;
        box(x,8.45,.54,10.12,9.53,1.06,0x685345);
        for(let k=0;k<5;k++)for(let j=0;j<5;j++)
          box(x+(k-2)*2,8.45+(j-2)*1.89,1.09,1.986,1.875,.14,chalk);
        for(const [u,y] of [[.91,10.06],[-.86,6.95]]){
          pane(x+u,y,1.22,4.8,.94);
          for(let k=-1;k<=1;k++)box(x+u+k*1.2,y,1.29,.074,.92,.067,iron);
        }
        pane(x-2.81,6.12,1.23,.92,1.74);
      }
    }else{
      // Grove Wing — recessed glazing, projecting brick spandrels and roof fascia.
      box(m,8.65,-.12,w,10.6,.24,0x784b3c,brick);
      box(m,.355,0,w,.754,.33,grey);
      obstacle(m,0,w,.346,5.72);
      for(const y of [2.04,6.17,10.33]){
        const count=Math.ceil(w/2.24);
        for(let j=0;j<count;j++){
          const x=(j+.5)*w/count;
          if(y<3)lowerWindow(x,w/count,.724,3.352);
          else pane(x,y,.076,w/count-.036,2.62,0xaab9c4);
        }
        if(y>3){
          box(m,y-1.69,.388,w,1.15,.81,0x84574a,brick);
          box(m,y-1.14,.472,w,.134,.99,stone);
        }
        overhang(m,y+1.34,.17,w,.91);
      }
      box(m,12.84,.49,w+.26,2.19,1.16,0xb69b7d);
      box(m,13.99,.51,w+.36,.14,1.25,metal);
      const count=Math.round(w/7.72);
      for(let j=0;j<=count;j++){
        const x=.25+j*(w-.5)/count;
        box(x,6,.26,.48,12,.57,0x725044,brick);
        box(x,2.12,.41,.48,4.24,.48,grey);
      }
      if(i===9){
        box(m,9.54,4.63,8.86,19.08,9.36,0x75463b,brick);
        box(m,9.39,9.342,2.53,18.73,.121,shade);
        for(const s of [-1,1])for(let j=0;j<3;j++)
          box(m+s*(1.41+j*1.38),9.61,9.47,.39,19.22,.89,0x694035,brick);
        box(m,19.12,4.63,8.98,.124,9.46,grey);
        obstacle(m,4.88,9,9.88,19.2);
        for(const x of [m-12,m+12])box(x,15.28,-4,5.14,2.86,6.7,0x785146,brick);
      }
    }
  }
  orient(plaza);
  for(const z of [-17,-51]){
    box(13,H+.48,z,14.36,.99,23.85,iron);
    for(let j=0;j<8;j++){
      const v=z-10.3+2.93*j;
      box(13,H+1.05,v,13.73,.19,1.63,metal);
      for(let k=0;k<12;k++)box(6.91+k*1.108,H+1.16,v,1.07,.065,1.5,0x456686);
    }
  }
  for(const x of [7,18])box(x,16,-34,5,2.12,6,grey);
  box(44,15,41,42.2,2.1,7.92,0x747b80);
  for(let i=0;i<6;i++)box(36+i*4,14.69,23,2.94,1.51,3.12,metal);
  finish('Sydney Jones · Abercromby, link and Grove wings');

  // The same section controls the rendered landing and the player's feet.
  const flag=surface(false);flag.vertexColors=true;flag.userData.uv=true;
  function paving(x,z,w,d,y){
    box(x,y/2-.012,z,w,y+.02,d,stone);
    const g=new T.PlaneGeometry(w,d),uv=g.attributes.uv;
    for(let i=0;i<uv.count;i++)uv.setXY(i,uv.getX(i)*w,uv.getY(i)*d);
    solid(g.rotateX(-pi/2),x,y+.003,z,1,1,1,0xfff9ef,flag);
  }
  libraryInterior(T,model,artSet);
  orient(plaza);
  libraryWalk(T,model,artSet,paving);
  paving(12.77,(head-1.55)/2,19.66,head+1.55,deck);
  paving(5.77,9.35,5.66,1.7,deck);
  paving(24.02,.325,2.84,3.75,deck);
  paving(9.525,(52+head)/2,19.05,52-head,lower);
  for(let i=0;i<steps;i++){
    const z=head+(i+.5)*tread,y=stairs(z);
    if(i<steps-1)paving(12.55,z,7.9,tread,y);
    box(12.55,y+.011,z+tread/2-.034,7.9,.015,.062,chalk);
  }
  for(let i=0;i<4;i++)paving(-.165-i*.33,30.25,.33,43.5,lower-i*.12);
  local(16.5,24.5,pi/2,()=>profile([[0,lower+.007],[16,lower+.007],[16,deck]],0,2.55,stone));
  local(0,60,pi/2,()=>profile([[0,.006],[8,.006],[8,lower]],0,19.05,stone));
  for(const x of [8.72,12.55,16.38]){
    for(const z of [head-.19,foot+.19])post(x,stairs(z)+.46,z,.031,.92,metal);
    for(const h of [.64,.93]){
      rod(x,deck+h,head-.5,x,deck+h,head,.035,iron);
      rod(x,deck+h,head,x,lower+h,foot,.035,iron);
      rod(x,lower+h,foot,x,lower+h,foot+.46,.035,iron);
    }
    obstacle(x,(head+foot)/2,.083,foot-head+.84,deck+.94);
  }
  for(const x of [16.532,19.02]){
    for(let j=0;j<=8;j++)post(x,ramp(head+j*2)+.48,head+j*2,.026,.96,metal);
    for(const h of [.15,.95])rod(x,deck+h,head,x,lower+h,24.5,.029,metal);
    obstacle(x,16.5,.061,16,deck+.96);
  }
  // Black retaining panels with a glazed balustrade and the low flower trough.
  const leaf=new T.IcosahedronGeometry(0.22,0);
  function parapet(x,z,length,angle){
    local(x,z,angle,()=>{
      box(0,.91,0,length,1.82,.27,0x505052);
      box(0,1.84,0,length,.08,.3,metal);
      const n=Math.ceil(length/1.52);
      for(let i=0;i<=n;i++){
        const u=(i/n-.5)*length;
        box(u,.98,.137,.019,1.63,.015,iron);
        post(u,2.24,0,.025,.8,metal);
        if(i<n)solid(plane,u+.5*length/n,2.24,.016,length/n-.02,.75,1,0xcce6ed,clear);
      }
      box(0,2.64,0,length,.047,.054,metal);
      obstacle(0,0,length,.27,2.65);
    });
  }
  parapet(5.77,10.2,5.66,0);parapet(2.94,5.36,9.68,pi/2);
  parapet(8.53,9.35,1.7,pi/2);
  parapet(20.84,head,3.52,0);parapet(22.57,5.35,6.3,pi/2);
  parapet(24.02,2.2,2.84,0);
  box(5.74,.713,10.78,5.35,.47,.87,stone);
  obstacle(5.74,10.78,5.35,.87,.95);
  for(let i=0;i<32;i++){
    solid(leaf,3.25+i*.16,.94,10.79,1,.9,1.4,0x547443,artSet.shrub);
    solid(leaf,3.25+i*.16,1.09+r()*.06,10.81,.39,.35,.47,i%3?0xd75a4a:0xf5d5ae);
  }
  for(let i=0;i<6;i++){
    const z=13.8+6.45*i;
    post(.66,1,z,.124,1.06,iron);post(.66,1.46,z,.132,.137,chalk);
    obstacle(.66,z,.26,.26,1.45);
  }
  for(const z of [11.9,32.2,53.2]){
    post(3.45,3.53,z,.069,6.45,metal);post(3.45,6.8,z,.64,.086,grey);
    post(3.45,6.713,z,.38,.093,0xfff2cd);obstacle(3.45,z,.16,.16,6.9);
  }
  for(const x of [19.62,20.49,21.36]){
    post(x,.46,10.09,.084,.92,metal);
    obstacle(x,10.09,.18,.18,.92);
  }
  const cycle=bicycle(T,model);
  for(let j=0;j<8;j++){
    const z=16.35+j*1.225;
    for(const x of [9.2,10.13])post(x,.91,z,.031,.87,metal);
    rod(9.2,1.338,z,10.13,1.338,z,.032,metal);
    if(j%3!==1)local(9.65,z+.18,.14,()=>{
      const save=model.matrix.clone();model.matrix.multiply(new T.Matrix4().makeTranslation(0,lower,0));cycle();model.matrix.copy(save);
    });
  }
  obstacle(9.65,20.79,1.76,9.59,1.45);
  // Outline of the planted island follows the west stair tower.
  for(const [z,depth] of [[32.3,4.24],[48.62,6.47]]){
    box(14.14,.602,z,9.15,.26,depth,grey);
    box(14.14,.74,z,8.91,.063,depth-.24,0x806d54);
    obstacle(14.14,z,9.15,depth,.65);
    for(let i=0;i<depth*15;i++)solid(leaf,10+r()*8.3,.8,z+(r()-.5)*(depth-.52),1.4,r()*1.3,1.8,i%2?0x72834a:0xa09656);
  }
  // A continuous low kerb separates the grass from the sloping access route.
  for(const x of [16.52,19.02])local(x-.055,24.5,pi/2,()=>{
    profile([[0,lower],[16,deck],[16,deck+.096],[0,lower+.096]],0,.11,grey);
  });
  finish('Sydney Jones · Chatham Street plaza',165);
  return model.root;
}
