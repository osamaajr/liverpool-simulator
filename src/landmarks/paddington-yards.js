import {line} from './exterior.js';
import {rng} from '../geom.js';
import {spineSeam,squareLevel,hotelDrive} from './paddington-plan.js';
import {works,compound} from './paddington-site.js';
export {works,compound};

const world=line([0,0],[1,0]),steel=0x555b5c,cream=0xe2e1da;

export function hotelGate(m){
  const {axis}=hotelDrive;
  m.local(...axis.xy(0,0),axis.angle,()=>{
    for(const d of [-1,1]){
      m.box(0,.64,d*3.1,.48,1.28,.43,0x41494e);
      m.box(0,1.22,d*3.1,.51,.131,.48,0xecad32);
      m.obstacle(0,d*3.1,.48,.43,1.31);
    }
    // Only the boom spans the carriageway. Its collider lifts with it.
    m.local(0,-2.88,-Math.PI/2,()=>m.barrierArm(.94,5.76,0,box=>{
      box(2.88,0,0,5.76,.134,.088,cream);
      for(let j=0;j<10;j++)box(.27+j*.58,0,0,.27,.141,.094,0xb63225);
    }));
  });
}

export function paddingtonYards(T,m,mat,s){
  const {orient,local,box,obstacle,face,finish,solid}=m;
  const {patch,flags,tar,turf,shrub,strip}=s;
  const rand=rng(35408),leaf=new T.IcosahedronGeometry(1,0);
  const path=(points,draw)=>{
    for(let i=1;i<points.length;i++){
      const f=line(points[i-1],points[i]);
      orient(f);draw(f.len,i);
    }
    orient(world);
  };
  function bushes(a,b,w){
    path([a,b],len=>{
      for(let x=.4;x<len;x+=.7){
        const h=.29+rand()*.52;
        solid(leaf,x,h*.61+.14,(rand()-.5)*w,.69,h,.52,rand()<.45?0x7f9f43:0x527237,shrub);
      }
    });
  }
  orient(world);
  hotelGate(m);
  patch([[431,-38],[440,-82],[455,-81],[445,-17],spineSeam[1],spineSeam[0]],squareLevel,flags,0xdbd9cf);
  // The strip of darker setts follows the hoarding. The central bed
  // steps in on the path side and a diagonal gap separates the last bed.
  patch([[449.54,-81.37],[453.84,-80.86],[447.41,-41.91],[445.6,-40.6],
    [444.42,-38.56],[442.36,-39.83]],.043,flags,0x8c8984);
  for(const [a,b,outline] of [
    [[443.8,-68.37],[443,-64.93],[[442.46,-69.51],[446.43,-68.85],[445.74,-65.25],[444.9,-64.02],[441.54,-64.52]]],
    [[442.25,-61.24],[440.19,-52.05],[[441.08,-62.3],[443.53,-61.85],[444.7,-60.49],[443.72,-55.12],
      [444.36,-53.44],[443.91,-50.15],[439.16,-52.2]]],
    [[440.31,-49.08],[439.17,-43.05],[[438.82,-50.87],[443.43,-48.27],[442.23,-41.7],[437.4,-42.54]]]
  ]){
    m.slab(outline,.395,.373,0x828282);
    patch(outline,.406,flags,0x594e44);
    const edge=line(a,b);
    const xs=outline.map(pt=>pt[0]),zs=outline.map(pt=>pt[1]);
    const x=Math.min(...xs),z=Math.min(...zs),w=Math.max(...xs)-x,d=Math.max(...zs)-z;
    obstacle(x+w/2,z+d/2,w,d,.52).rings=[outline];
    path([...outline,outline[0]],len=>box(len/2,.437,0,len+.08,.091,.134,0x57585b));
    local(...a,edge.angle,()=>{
      for(let u=.1;u<edge.len;u+=.64)for(let j=-1;j<=1;j++){
        const h=.27+rand()*.25;
        solid(leaf,u,.408+h*.44,j*.77+rand()*.15,.51,h,.55,
          [0x658242,0x8f9e68,0x587453][j+1],shrub);
      }
    });
  }
  // Cut and fill, concrete pads and the partially retained slab grid.
  const canvas=document.createElement('canvas');
  canvas.width=canvas.height=512;
  const g=canvas.getContext('2d');
  g.fillStyle='#b79275';g.fillRect(0,0,512,512);
  for(let i=0;i<17000;i++){
    const x=rand()*512,y=rand()*512,r=i<350?rand()*26:rand()*1.64;
    g.fillStyle=rand()<.5?'#75412321':'#f3d6ac38';
    g.beginPath();g.ellipse(x,y,r*1.6,r,rand()*3,0,Math.PI*2);g.fill();
  }
  const map=new T.CanvasTexture(canvas);
  map.colorSpace=T.SRGBColorSpace;map.wrapS=map.wrapT=T.RepeatWrapping;map.repeat.setScalar(1/27);
  const gravel=new T.MeshLambertMaterial({map,vertexColors:true});
  map.userData.footing='gravel';
  gravel.userData.uv=true;
  patch(works,.048,gravel);
  // Scrub at the margins and compacted tracks across the open plot.
  for(const [a,b] of [[[511,53],[519,19]],[[459,21],[473,29]],[[524,-1],[532,-50]],[[466,-70],[504,-58]]]){
    bushes(a,b,1.5);
  }
  for(const run of [[[466,-56],[482,-47],[514,-43],[518,-32],[514,2],[503,15],[494,33]],
    [[464,12],[478,18],[497,16],[510,11]]]){
    path(run,len=>{
      for(const side of [-1,1])box(len/2,.054,side*.93,len+.16,.006,.49,0xb38c6c);
    });
  }
  patch(compound,.048,tar,0xe2dace);
  patch([[455,-78],[467,-75],[485,-63],[480,-51],[465,-44],[450,-41]],.051,flags,0xc3bcae);
  patch([[448,-39],[511,-30],[507,-.55],[454,-8],[442,-20]],.052,tar,0xb0a296);
  local(448,-38.44,-.15,()=>{
    for(let i=0;i<4;i++)for(let j=0;j<3;j++){
      if(j===2&&i<3)continue;
      box(7.86+i*15.78,.083,4.73+j*9.7,14.72,.078,8.84,rand()<.55?0xd6c6af:0xc2b49e);
    }
    // Long low ventilation structure and the brick-faced shaft.
    box(17.6,2.49,21.55,31.4,4.96,9.35,0xaaa697);
    box(17.6,5.04,21.55,31.88,.25,9.79,0xccccbf);
    box(17.6,5.18,21.55,31.41,.055,9.37,0x979592);
    for(let i=0;i<15;i++)face(3.09+i*2.07,2.7,26.26,1.92,3.63,mat.art.fins);
    box(4,3.6,21.3,5,7.2,5.4,0xa45c42,mat.brick);
    box(4,7.22,21.3,5.2,.19,5.6,steel);
    obstacle(17.6,21.55,31.4,9.35,5.23);
  });
  finish('Paddington Central · retained slab and plant',360);

  // The gated service yards have pale inner dividing walls and printed
  // dark hoardings towards the public promenade.
  path([...works,works[0]],len=>{
    const n=Math.ceil(len/9),w=len/n;
    box(len/2,1.26,0,len+.06,2.52,.14,0x263335);
    box(len/2,2.54,0,len+.16,.07,.22,steel);
    for(let j=0;j<n;j++){
      if(w>3.5)face(w*(j+.5),1.31,.079,w-.032,2.32,mat.art.hoard);
      box(w*j,1.31,0,.094,2.61,.21,steel);
    }
    obstacle(len/2,0,len,.19,2.6);
  });
  for(const points of [[[517.5,-61.69],[537.87,-58.52],[526.9,0],[523.1,.33]],[[510,13.3],[523.4,11.9]]]){
    path(points,len=>{
      box(len/2,1.59,0,len,3.18,.54,0xe6ded0);
      box(len/2,3.19,0,len+.07,.12,.68,cream);
      for(let j=1;j<len;j+=3.5)box(j,1.6,0,.11,3.2,.72,0xb3aba2);
    });
  }
  path([...compound.slice(2),compound[0]],len=>{
    for(let i=0;i<len;i+=2.4)box(i,1.07,0,.087,2.14,.087,0x304438);
    for(const y of [.24,1.08,1.98])box(len/2,y,0,len,.061,.063,0x364737);
    for(let i=.1;i<len;i+=.29)box(i,1,0,.025,2,.027,0x3c5244);
    obstacle(len/2,0,len,.12,2.08);
  });
  // Bundled pavers, pallet rows and skips along the material banks.
  for(const [x,z,a,n,depth] of [[533.7,-54,-.178,17,2],[527.5,-14,-.178,5,2],
    [513,-29,-.148,8,1],[550,-48,.03,4,3],[554,-28,.27,2,4],[556,-6,.04,1,6],[520,20,.1,2,2]]){
    local(x,z,a,()=>{
      for(let i=0;i<n;i++)for(let j=0;j<depth;j++){
        if(rand()<.18)continue;
        const u=-j*2.15,v=i*2.16,h=.52+Math.floor(rand()*4)*.47;
        box(u,.19,v,1.95,.21,1.79,0x946e49);
        box(u,.27+h/2,v,1.86,h,1.68,[0x979798,0xc1b8a5,0xe5dfd2,0xae8057][i%4]);
        for(const side of [-.55,.55])box(u+side,.29+h/2,v,.07,h+.036,1.7,steel);
      }
    });
  }
  for(const [x,z,a,c] of [[549,-20,.16,0x934547],[555,-22,.18,cream],[571,-7,.04,0x495f73],[517,16,.11,0xb44339]]){
    local(x,z,a,()=>{
      box(0,1.37,0,5.98,2.62,2.45,c);
      for(let j=-12;j<=12;j++)box(j*.231,1.4,0,.062,2.59,2.51,c);
      box(0,2.7,0,6.08,.095,2.57,0xbcbab4);
    });
  }
  finish('Paddington Central · fenced stores and materials yard',357);
  bushes([472,41.8],[510,57.44],.9);
  bushes([539.24,-54.11],[532,-4.9],2.3);
  bushes([452,-72],[448,-43],1.16);
  patch([[532,5],[549,-2],[593,-2.5],[598,11],[575,10],[550,6]],.043,turf);
  bushes([548,2.8],[593,3.5],2.57);
  finish('Paddington Central · planted banks',222);
  // Pale arrival apron, charcoal one-way lane and the tree strip towards Elm Grove.
  patch([[514,62],[524,9],[539,5],[595,9],[597,80],[564,86],[510,72]],.038,flags,0xe3dfcd);
  // Follow the bend beyond the drop-off. The narrower footpath returns
  // to Irvine Street across the planted verge rather than ending in turf.
  patch([[593,22],[595,20],[600,18],[667,17],[676,20],[690,33],[683,36],
    [673,26],[667,24],[612,25],[604,27],[602,33],[602,161],[595,161],
    [594,89],[589,85],[537,76],[514,68],[516,63],[537,70],[590,78],[593,75]],.053,tar,0xd4d3d1);
  patch([[589,-5],[606,4],[638,8],[641,17],[594,18]],.044,turf);
  const foot=[[595,-7],[600,-2],[601,2],[601,10],[603,14],[606,16],[612,16],[612,18.2]];
  for(let i=1;i<foot.length;i++)strip(foot[i-1],foot[i],2.35,.061,0xe1dcd3,flags);
  patch([[602,29],[609,25],[669,25],[669,52],[602,54]],.041,tar,0xb2b0ae);
  for(let i=0;i<21;i++)strip([614+i*2.53,31],[614+i*2.53,36.2],.088,.059,cream);
  // Residential perimeter across the access road, outside the walkable edge.
  local(608,53,-.01,()=>{
    for(const [x,z,a,n] of [[0,0,-Math.PI/2,14],[0,0,0,13],[0,74,0,13],[56,0,-Math.PI/2,14]]){
      local(x,z,a,()=>{
        const w=n*5.3;
        box(w/2,3.99,4,w,7.98,8,0x9a6852,mat.brick);
        for(const sign of [-1,1]){
          const tilt=new T.Quaternion().setFromAxisAngle(new T.Vector3(1,0,0),sign*.48);
          solid(new T.BoxGeometry(),w/2,8.99,4+2.08*sign,w,.23,4.78,0x655f57,undefined,null,tilt);
        }
        for(let j=0;j<n;j++){
          for(const offset of [1.29,3.92])face(j*5.3+offset,4.16,8.03,1.49,6.31,mat.art.window[j%7]);
          box(j*5.3,4,8.05,.31,8,.24,0x885743);
        }
      });
    }
  });
  patch([[512,69],[552,80],[585,85],[592,88],[588,107],[558,98],[522,84]],.054,turf);
  patch([[513,73],[543,81],[577,93],[576,95],[541,83],[512,75]],.062,flags,0xd8d4c9);
  for(const [a,b] of [[[517,66],[534,72]],[[534,72],[590,81]],[[596,77],[597,15]]]){
    const f=line(a,b);
    local(...a,f.angle,()=>{
      for(let u=1;u<f.len-1;u+=4)box(u,.066,0,1.82,.012,.109,0xded9c9);
    });
  }
  local(548,64,-.166,()=>{
    for(let j=0;j<12;j++){
      box(2.91*j,.068,3.19,.091,.012,5.54,0xe0bc58);
      box(2.91*j,.125,.35,.18,.24,.57,steel);
    }
    box(16,.067,.43,32,.014,.09,0xe0bc58);
    box(16,.067,5.93,32,.014,.09,0xe0bc58);
  });
  for(const [a,b] of [[[535,78],[548,82]],[[558,84],[572,86.8]],[[530.3,55.2],[535.3,27.2]]])bushes(a,b,1.64);
  for(const [x,z] of [[527,63],[542,65.5],[540,78],[562,82.5],[585,86]]){
    box(x,2.29,z,.12,4.58,.12,steel);
    box(x,4.58,z,.82,.112,.41,steel);
    box(x,4.51,z,.71,.044,.32,cream);
  }
  for(const x of [531,541]){
    const z=64.3+(x-531)*.17;
    box(x,.39,z,1.08,.78,1.08,0x77756c);
    solid(leaf,x,1.16,z,.74,.77,.73,0x68904d,shrub);
    obstacle(x,z,1.1,1.1,1.56);
  }
  finish('Paddington · diagnostic centre arrival and Elm Grove trees',284);
}
