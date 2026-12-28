import {line,exterior} from './exterior.js';
import {campusArt} from './campus-art.js';
import {surface} from '../garden.js';
import {rng} from '../geom.js';

import {plaza,libraryWalk,chathamFlags} from './library-walk.js';
import {libraryPlaza,plazaFloor,lower} from './library-plaza.js';
import {finishMaterial} from './library-steps.js';
import {planting,libraryGarden} from './library-garden.js';
import {oxfordBridge,glazedLink} from './library-bridges.js';
import {libraryFront,libraryGlass} from './library-interior.js';
export {libraryFloor} from './library-walk.js';

const {west,east,north,turn,gable,south}=chathamFlags;
export const libraryPaving=[[0,0],[24,0],[24,17],[19,17],[18,64],[-9,64],[-9,south],[gable,south],
  [gable,turn],[west,turn],[west,north],[east,north],[east,-5.15],[0,-5.15]].flatMap(p=>plaza.xy(...p));
export const libraryTrees=planting.map(([x,z,...type])=>[...plaza.xy(x,z),...type]);

export function sydneyJones(T,buildings,ring){
  const artSet=campusArt(T),{brick}=artSet,model=exterior(T,buildings,artSet);
  const {box,rod,post,slab,solid,orient,finish,obstacle,overhang}=model;
  const pi=Math.PI,r=rng(423),brown=0x716364,grey=0xaaa395,iron=0x303841,stone=0xc1b8a7,
    metal=0xaab3b6,shade=0x252d34;
  const board=artSet.canvas(1024,512);
  board.drawImage(artSet.decals.map.image,0,0,1160,303,0,0,1024,264);
  board.globalCompositeOperation='source-in';board.fillStyle='#f7f3e9';board.fillRect(0,0,1024,264);
  board.globalCompositeOperation='source-over';board.textBaseline='middle';
  board.font='bold 68px Georgia';board.fillText('S Y D N E Y   J O N E S',9,327,992);
  board.fillText('L I B R A R Y',9,418,716);
  const lettering=new T.MeshLambertMaterial({map:artSet.texture(board),alphaTest:.37,vertexColors:true});
  const plane=new T.PlaneGeometry();
  const {reflective,clear}=libraryGlass(T);
  function backedGlass(x,y,z,w,h,tint=0xbad2dc){
    box(x,y,z-.037,w+.006,h,.062,0x26373f);
    solid(plane,x,y,z,w,h,1,tint,reflective);
  }
  function lowerWindow(x,w,y0,y1){
    backedGlass(x,(y0+y1)/2,.059,w,y1-y0);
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
      const pitch=i===0?2.59:(w-1.54)/n;
      if(i===2){
        box((w-8.37)/2,2.84,-.17,w-8.37,5.69,.32,grey);
      }
      if(i===3){
        box(m,1.47,-.146,w,2.99,.29,grey);
        box(m,1.2,.02,w,2.44,.12,grey);
        obstacle(m,-.15,w,.3,5.72);
      }
      box(m,10.21,.305,w,8.44,.65,brown,brick);
      box(m,5.96,.39,w+.04,.23,.87,stone);
      if(i===0){
        // Four narrow slots in the precast coping align with the brick piers.
        const cuts=[0,8.795,11.385,13.975,16.565,w];
        for(let k=1;k<cuts.length;k++){
          const a=cuts[k-1],b=cuts[k];
          box((a+b)/2,14.65,.244,b-a-.156,.719,.598,stone);
          box((a+b)/2,15.009,.248,b-a-.156,.042,.615,grey);
        }
      }else{
        box(m,14.65,.19,w,.69,.51,stone);
        box(m,14.99,.19,w+.06,.085,.62,metal);
      }
      for(let j=0;j<n;j++){
        const x=i===0?7.5+j*pitch:.77+(j+.5)*pitch;
        if(i===2&&x>9.1&&x<16.35)continue; // Oxford Street bridge bearings
        const width=i===0?1.57:1.91;
        for(const y of [8.24,12.23]){
          pane(x,y,.696,width,3.18,j%5?0xd6dfeb:0xadc1d6);
          for(const s of [-1,1]){
            box(x,y+s*(i===0?.889:1.057),.76,width-.04,.057,.061,metal);
            box(x+s*(width/2-.002),y,.772,.066,3.22,.13,metal);
          }
          box(x,y-1.63,.744,width+.08,.095,.244,i===0?0x786f63:stone);
          if(i===0)box(x,y+1.628,.732,width+.06,.087,.203,grey);
        }
        box(x,14.23,.624,width+.055,.745,.084,grey);
        if(i!==0)box(x-pitch/2,10.21,.704,.19,8.46,.178,brown,brick);
      }
      const count=i<2?0:Math.round(w/3);
      for(let j=0;j<count;j++){
        const x=(j+.5)*w/count;
        if(i===2&&x>w-8.37)continue;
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
        // Corner lettering and two roof lights above the entrance elevation.
        for(const [x,y,width,h,uv] of [[.48,12.69,5.91,1.52,[0,.485,1,.515]],[.86,8.36,4.93,1.24,[0,.094,1,.365]]])
          for(const s of [0,1])solid(plane,x+width/2+s*.034,y-s*.043,s?.661:.688,width,h,1,s?0x433834:0xffffff,lettering,uv);
        for(const x of [8.31,16.99]){
          post(x,15.104,.159,.032,.259,iron);
          box(x,15.325,.225,.399,.321,.18,iron);
          box(x,15.325,.322,.326,.247,.031,grey);
        }
      }
    }else if(i===4||i===5||i===11||i===10){
      glazedLink(model,i,w,backedGlass);
      obstacle(m,0,w,.38,5.72);
    }else if(i===6||i===7){
      // Grove Wing, facing the Brett garden and the car park. The brick
      // boxes stand out beyond the ribbon of glass, with daylight above
      // and below each box and deep precast rails at the floor lines.
      const n=i===6?12:14,pitch=w/n;
      box(m,7,-.19,w,14,.38,0x72483b,brick);
      box(m,.348,.065,w,.763,.21,grey);
      obstacle(m,0,w,.35,4.01);
      for(let j=0;j<n;j++){
        const x=(j+.5)*pitch;
        for(const s of [-1,1])lowerWindow(x+s*pitch/4,pitch/2,.72,3.56);
        if(j%2===0)box(j*pitch+.162,1.993,.419,.34,3.994,.811,stone);
        for(const y of [6.03,9.98]){
          for(const s of [-1,1])pane(x+s*pitch/4,y,.081,pitch/2-.033,3.073,0xbecad3);
          for(const s of [-1,1]){
            box(x+s*pitch*.307,y,.631,.101,2.41,1.156,iron);
            box(x+s*pitch*.331,y,.521,.044,3.07,.88,0x9b958b);
          }
          box(x,y,1.124,pitch*.734,2.224,.448,0x866055,brick);
          box(x,y+1.122,1.136,pitch*.745,.059,.465,0xafa89f);
          box(x,y-.006,1.353,.025,2.177,.021,0x543c32);
          for(const v of [y-1.18,y+1.517])overhang(x,v,.19,pitch-.063,.334);
        }
        for(const y of [4.03,7.955,11.92]){
          box(x,y,.713,pitch-.017,.846,1.579,stone);
          box(x,y+.426,.733,pitch,.069,1.64,0xd6c8ae);
          box(x,y-.409,1.435,pitch,.046,.146,0x8e7d6a);
        }
        box(x,13.073,.817,pitch-.014,1.505,1.669,0xb9a388);
      }
      box(m,13.971,.784,w+.135,.195,1.832,grey);
      box(m,13.817,1.634,w,.055,.139,iron);
      overhang(m,3.592,.183,w,1.09);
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
  const flag=surface(false,'granite');flag.vertexColors=true;flag.userData.uv=true;
  function paving(x,z,w,d,y,u=0,v=0){
    box(x,y/2-.012,z,w,y+.02,d,stone);
    const g=new T.PlaneGeometry(w,d),uv=g.attributes.uv;
    // Continue the same granite courses around the terrace corner.
    for(let i=0;i<uv.count;i++)uv.setXY(i,u+uv.getX(i)*w,v+uv.getY(i)*d);
    solid(g.rotateX(-pi/2),x,y+.003,z,1,1,1,0xfff9ef,flag);
  }
  oxfordBridge(model,brick,pane);
  const aggregate=finishMaterial(T,artSet);
  libraryFront(T,model,backedGlass,aggregate);
  orient(plaza);
  libraryWalk(T,model,artSet,paving,aggregate);
  const turf=surface(true);
  turf.vertexColors=turf.userData.uv=true;
  libraryGarden(T,model,artSet,turf);
  libraryPlaza(T,model,artSet,clear,turf,aggregate);
  const leaf=new T.IcosahedronGeometry(.22,0);
  for(const z of [14.46,32.2,53.2]){
    const x=z===14.46?8.98:4.27,y=plazaFloor(x,z);
    post(x,y+2.75,z,.062,5.5,metal);
    post(x,y+5.56,z,.124,.38,grey);
    for(let i=0;i<3;i++){
      const a=i*2*pi/3;
      rod(x,y+5.26,z,x+.51*Math.cos(a),y+6.42,z+.51*Math.sin(a),.017,metal);
    }
    post(x,y+6.45,z,.64,.086,grey);
    post(x,y+6.38,z,.38,.06,0xfff2cd);
    obstacle(x,z,.16,.16,y+6.5);
  }
  // The islands sit beside the ramp, leaving the approach clear.
  for(const [z,depth] of [[32.3,4.24],[48.62,6.47]]){
    const x=12.42,w=3.86;
    box(x,lower+.122,z,w,.26,depth,grey);
    box(x,lower+.26,z,w-.24,.063,depth-.24,0x806d54);
    obstacle(x,z,w,depth,lower+.26);
    for(let i=0;i<depth*12;i++)solid(leaf,x+(r()-.5)*(w-.64),lower+.32,z+(r()-.5)*(depth-.64),1.4,r()*1.3,1.8,i%2?0x72834a:0xa09656,artSet.shrub);
  }
  finish('Sydney Jones · Chatham Street plaza',165);
  return model.root;
}
