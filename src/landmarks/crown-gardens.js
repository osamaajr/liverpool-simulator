import {approach,laneBeds} from './chatham-lane-plan.js';
import {chathamLane,entryPaving} from './chatham-lane.js';
import {rng} from '../geom.js';
import {surface} from '../garden.js';
import {line} from './exterior.js';
import {courtFurniture} from './court-furniture.js';
import {crownLawns,crownPaths} from './crown-garden-plan.js';

// Four sizes of modular stone. Use metres for the UVs, so joints stay
// aligned across the point where two path polygons meet.
function flags(T,{canvas,texture},type){
  const rand=rng(361+type),g=canvas(512,512);
  const colours=[
    ['#b5b7b5','#a6abab','#999fa3','#aeafb2','#858a90','#c5c5c1'],
    ['#bec0c0','#a3a7ac','#989da1','#989ba2','#a3a5ab','#dcddd9'],
    ['#cdb6a0','#dbcab1','#c4b398','#dac5a7','#b8b0a1','#e0cdb5'],
    ['#85868a','#82848a','#737479','#87868b','#94969b','#93969a']
  ][type];
  g.fillStyle=type===2?'#716557':'#575b60';g.fillRect(0,0,512,512);
  const d=type===0?32:64,h=type===2||type===3?32:d;
  for(let j=0;j<512/h;j++)for(let i=0;i<512/d;i++){
    const x=i*d-((j%2&&d>h)?d/2:0),y=j*h;
    const id=type===1&&((j*3+i)%4===0||rand()<.08)?5:Math.floor(rand()*(type===1?5:6));
    for(const u of x<0?[x,x+512]:[x]){
      g.fillStyle=colours[id];g.fillRect(u+1,y+1,d-1,h-1);
      g.fillStyle='#ffffff4d';g.fillRect(u+1,y+1,d-1,1);
      g.fillStyle='#29272233';g.fillRect(u+1,y+h-1,d-1,1);
    }
  }
  const map=texture(g),pixels=g.getImageData(0,0,512,512);
  for(let i=0;i<pixels.data.length;i+=4){
    const delta=(rand()-.5)*23;
    for(let j=0;j<3;j++)pixels.data[i+j]+=delta;
  }
  g.putImageData(pixels,0,0);
  map.repeat.setScalar(1/(type===0?6.4:4.8));
  const mat=new T.MeshLambertMaterial({map,vertexColors:true});
  mat.userData.uv=true;
  return mat;
}

export function crownGardens(T,m,mats,uni,roof){
  const {local,solid,box,rod,obstacle,post,finish,contact,label}=m;
  m.orient(line([0,0],[1,0]));
  const stone=0xdad9d2,light=0xf3f1ea,iron=0x32373c,rand=rng(827);
  const turf=surface(true);
  turf.vertexColors=true;turf.userData.uv=true;
  const [court,check,sand,grey]=[0,1,2,3].map(i=>flags(T,mats,i));
  function patch(r,mat,y,c=0xffffff){
    const shape=new T.Shape(r.map(([x,z])=>new T.Vector2(x,-z)));
    const g=new T.ShapeGeometry(shape).rotateX(-Math.PI/2);
    solid(g,0,y,0,1,1,1,c,mat);
  }
  function border(r,width,y,h,col){
    r.forEach((a,i)=>{
      const f=line(a,r[(i+1)%r.length]);
      local(...a,f.angle,()=>box(f.len/2,y,0,f.len+.027,h,width,col));
    });
  }
  function island(r){
    patch(r,turf,.084,0xe4f1df);
    border(r,.139,.079,.091,stone);
  }
  // Sedum stops short of the gravel firebreak and the rooftop plant.
  function sedum(n,r){
    patch(r,turf,roof(n)+.022,0xb0c2ae);
    border(r,.166,roof(n)+.039,.076,0xb5b2a6);
  }
  sedum(6,[[172.2,84],[174.75,51.05],[199.86,49.2],[199.98,59],[185.91,59.1],[184.2,88.7]]);
  sedum(6,[[201,49.3],[235.49,45.73],[235.65,49.7],[232.74,49.6],[232.02,59.15],[221,58.12],[201,58.86]]);
  sedum(6,[[262,44.2],[285.25,46.2],[287.74,47.14],[288.96,55.06],[264.06,53.21],[262,52]]);
  sedum(7,[[251,54.6],[263.31,55.45],[260.31,98.31],[248,97.42]]);
  sedum(6,[[303,45.2],[325.8,46.6],[325,59.25],[305,57.3],[302.32,53.05]]);
  sedum(6,[[330,65.4],[340,66],[337.43,94],[344.09,111.38],[335.56,116],[327.79,91.6]]);
  // The service roof east of the diagonal building is identifiable from
  // above by its cluster of polygonal upstands and the narrow pale caps.
  const hexagon=new T.CylinderGeometry(1,1,1,6);
  for(const [x,z,d] of [[302.29,114.17,2.91],[308.92,111.87,2.625],[308.83,117.37,2.316],[302.48,120.35,2.367]]){
    const h=3.5;
    solid(hexagon,x,h+.211,z,d,.605,d,0x695f58);
    solid(hexagon,x,h+.575,z,d+.07,.137,d+.07,0xa9a9a4);
    solid(hexagon,x,h+.657,z,d-.187,.04,d-.187,0x484b4d);
    local(x,z,.283,()=>{
      box(0,h+.763,0,2.653,.183,1.286,0x676966);
      box(0,h+.886,0,2.707,.079,1.353,0xb6bab4);
      for(let j=-3;j<=3;j++)box(0,h+.937,j*.175,2.64,.039,.041,0x6d7476);
    });
  }
  finish('Crown Place · sedum and service roofs');
  const paving={court,check,sand,grey};
  for(const path of crownPaths){
    if(path===approach[1]||path===approach[2]||path===approach[3])continue;
    const [type,y,ring,tint]=path;
    patch(ring,paving[type],y,tint);
  }
  entryPaving(T,m,{patch,court,check,decals:mats.decals,art:mats.art});
  for(const ring of crownLawns)if(ring!==laneBeds[0])island(ring);
  finish('Crown Place · granite paths, sandstone and lawns');


  // The benches follow the splay of the lawn, facing the adjacent path.
  const {seat,lamp}=courtFurniture(T,m);
  const oak=0x967460;
  seat(243.77,117.22,-.79,3.93,true,oak);
  seat(252.21,123.3,.21,3.7,false);
  seat(264.85,116.92,-.335,4.14,false);
  seat(270.93,124.21,Math.PI+.24,3.63,true,oak);
  seat(287.04,134.89,1.249,2.97,false);
  seat(320.35,134.34,-.372,4.13,false);
  seat(342.46,141.12,-1.108,3.49,true,oak);
  seat(274.68,72.04,-2.44,3.728,false);
  seat(275.29,84.33,.478,4.51,false);
  seat(279.27,94.96,-.086,5.25,false);
  seat(201.61,75.93,.713,3.9,false);
  seat(310.1,76.82,-.828,3.61,false);
  for(const [x,z] of [[202.04,97.45],[231.31,106.69],[241.46,114.77],[256.78,117.98],
    [273.05,118.32],[290.18,123.11],[304.9,130.73],[327.76,134.93],[342.5,131.1],
    [188.95,77.9],[196.74,76.55],[210.16,68.12],[281.88,76.41],[271.55,74.37],
    [272.17,86.06],[280.82,83.82],[284.61,93.84],[313.88,72.38],[321.69,91.31]])lamp(x,z);
  // Freestanding dark information column and folding board in the plaza.
  local(231.18,107.77,-.28,()=>{
    box(0,.948,0,.552,1.855,.238,iron);
    for(const a of [0,Math.PI])local(0,0,a,()=>{
      label('CROWN PLACE',0,1.72,.143,.476,.075,light,false);
      box(0,1.36,.125,.383,.445,.018,0x4e575d);
      for(let j=0;j<5;j++)box(-.041,1.049-j*.064,.129,.304-j%2*.072,.017,.012,0xb1bcbe);
    });
    contact(0,.058,-.15,.872,.77);obstacle(0,0,.568,.24,1.88);
  });
  local(223.72,115.59,.653,()=>{
    const green=0x4e7b72;
    for(const s of [-1,1]){
      const x=s*.367;
      for(const t of [-1,1])rod(x,.056,.423*t,x,1.194,0,.025,green);
      rod(x,.487,-.261,x,.487,.261,.015,green);
    }
    for(const a of [0,Math.PI])local(0,0,a,()=>{
      for(let i=0;i<8;i++)box(0,.596+i*.074,.221-i*.027,.71,.078,.05,i===0||i===7?green:0xdedfd5);
      label('RECEPTION',0,.918,.17,.584,.096,green,false);
      box(0,.782,.207,.341,.039,.029,green);
      for(const s of [-1,1])rod(.15,.782,.209,.049,.782+.082*s,.203,.02,green);
    });
    obstacle(0,0,.751,.784,1.253);
  });
  for(const [x,z] of [[214.54,100.69],[247.63,116.61],[288.82,133.15],[268.86,91.39]]){
    post(x,.47,z,.305,.837,iron);post(x,.945,z,.315,.125,0x17171c);
    post(x,1.079,z,.338,.142,iron);post(x,1.174,z,.289,.071,iron);
    for(const s of [-1,1])post(x+s*.23,.93,z,.057,.24,iron);
    obstacle(x,z,.567,.562,1.207);
  }
  function gate(a,b){
    const f=line(a,b);
    local(...a,f.angle,()=>{
      for(const x of [0,f.len/2,f.len])box(x,1.228,0,.079,2.446,.112,iron);
      for(const y of [.22,1.307,2.4])box(f.len/2,y,0,f.len,.053,.069,iron);
      for(let x=.06;x<f.len;x+=.105)box(x,1.29,0,.019,2.272,.032,0x66696c);
      box(f.len/2+.172,1.145,.049,.346,.362,.049,iron);
      obstacle(f.len/2,0,f.len,.121,2.494);
    });
  }
  // The small dark figure with a golden bird in the residents' garden.
  // Model the curves as tapered sections around their own centre lines.
  local(209.91,78.07,-1.689,()=>{
    const bronze=0x262c30,gold=0xf3bc26;
    box(0,.242,0,.631,.331,.588,0x7a725f);
    box(0,.467,0,.684,.137,.639,0xb4a888);
    function cast(path,colour,squash=1){
      const shape=new T.LatheGeometry(path.map(([y,r])=>new T.Vector2(r,y)),18);
      const p=shape.attributes.position;
      for(let i=0;i<p.count;i++){
        const [,,x,z]=path[i%path.length];
        p.setXYZ(i,p.getX(i)+x,p.getY(i),p.getZ(i)*squash+z);
      }
      shape.computeVertexNormals();solid(shape,0,0,0,1,1,1,colour);
    }
    cast([[.499,.063,-.03,.007],[.764,.077,-.017,.058],[1.093,.097,.008,-.003],
      [1.338,.141,.08,-.014],[1.506,.135,.101,-.046],[1.727,.098,.128,-.003],
      [1.941,.145,.116,.022],[2.053,.187,.114,.009],[2.123,.062,.102,.016],
      [2.225,.035,.098,.005],[2.282,.061,.091,.016],[2.411,.063,.079,.017],[2.446,0,.079,.016]],bronze,.677);
    const bent=new T.CatmullRomCurve3([[.016,2.054,.019],[-.289,2.061,-.025],[-.605,2.115,-.018],
      [-.493,2.266,.035],[-.159,2.736,.043]].map(a=>new T.Vector3(...a)));
    solid(new T.TubeGeometry(bent,24,.041,9),0,0,0,1,1,1,bronze);
    cast([[.791,.008,-.065,.062],[1.38,.023,.188,.09],[1.586,.031,.25,.094],
      [1.948,.054,.268,.027],[2.059,.041,.252,.009],[2.081,0,.221,0]],bronze);
    cast([[2.415,.008,.079,0],[2.471,.111,.054,0],[2.587,.179,.049,0],
      [2.664,.156,.036,0],[2.692,.075,.18,.03],[2.746,.068,.245,.036],[2.792,0,.256,.035]],gold,.555);
    const feather=new T.ConeGeometry(1,1,8);
    solid(feather,-.143,2.647,.008,.091,.346,.061,gold,mats.paint,null,
      new T.Quaternion().setFromAxisAngle(new T.Vector3(0,0,1),.832));
    obstacle(0,0,.68,.625,2.796);
  });
  seat(211.62,76.85,1.923,2.732,false);
  gate([290.26,56.19],[290.91,59.13]);
  gate([299,97.2],[294.93,103.12]);
  gate([310.2,92.9],[299,97.2]);
  finish('Crown Place · court lighting and street furniture',172);
  const leaf=new T.IcosahedronGeometry(1),flower=new T.OctahedronGeometry(1);
  function bed(a,b,d,h,bloom=false,levelAt){
    const f=line(a,b);
    local(...a,f.angle,()=>{
      if(!levelAt)box(f.len/2,.091,0,f.len,.055,d,0x5c5246);
      for(let i=0;i<f.len*d*5;i++){
        const u=rand()*f.len,v=(rand()-.5)*d,k=(.52+rand()*.48)*h;
        const col=[0xa9bc75,0x899854,0xaabe89,0xb6c09b,0x8ca87c][i%5];
        const base=levelAt?levelAt(...f.xy(u,v)):.116;
        solid(leaf,u,base+.324*k,v,.199+rand()*.31,.648*k,.253+rand()*.149,col,uni.shrub);
        if(!bloom||rand()>.45)continue;
        const y=.207+k;
        rod(u,.184,v,u+.055,y,v,.007,0x65763a);
        for(let j=-1;j<=1;j++)solid(flower,u+.055+.034*j,y+.066*rand(),v+rand()*.074,
          .052,.062,.052,[0xdac0ec,0xf4ebc6,0x85668f,0xefd77b][i%4]);
      }
    });
  }
  bed([209.22,97.53],[213.7,98.83],.906,.542);
  bed([216.1,99.59],[224.82,102.19],1.122,.535,true);
  bed([229.61,103.64],[231.44,104.18],1.216,.527);
  bed([231.76,103.11],[231.93,100.85],.643,.484);
  bed([242,108.23],[254.16,112.42],1.16,.764,true);
  bed([242.31,114.42],[250.02,121.98],1.394,.65,true);
  bed([251.65,122.04],[258.81,120.52],.764,.534);
  bed([271.42,124.29],[282.96,128.59],1.15,.55,true);
  bed([286.71,119.61],[290.51,119.02],1.368,.681);
  bed([264.83,58.23],[265.65,83.22],1.046,.636,true);
  bed([279.65,65.16],[284.84,74.51],1.188,.528);
  bed([289.38,84.14],[294.62,92.15],1.272,.632,true);
  bed([293.7,62.54],[309.63,90.92],.821,.436);
  bed([208.25,74.87],[209.716,76.81],1.144,.823,true);
  bed([209.27,73.66],[211.45,75.39],1.14,.637,true);
  bed([200.43,84.68],[201.23,82.12],1.382,.736);
  bed([321.79,67.21],[321.9,83.48],1.302,.533,true);
  // Clipped hedge along the base of the bedroom wing and clumps of
  // ornamental grasses and purple flower heads at the ends of the beds.
  for(const [a,b] of [[[246.67,109.12],[256.78,110.27]],[[258.96,110.44],[266.68,111.27]]]){
    const f=line(a,b);
    local(...a,f.angle,()=>{
      const n=Math.round(f.len/.62),d=f.len/n;
      for(let i=0;i<n;i++){
        const h=.956+rand()*.05;
        box(d*(i+.5),.1+h/2,0,d+.017,h,.752,rand()>.5?0x748955:0x7d9657,uni.shrub);
      }
      obstacle(f.len/2,0,f.len,.758,1.071);
    });
  }
  const blade=new T.ConeGeometry(1,1,3,1,true).translate(0,.5,0);
  const up=new T.Vector3(0,1,0),tip=new T.Vector3(),tilt=new T.Quaternion();
  for(const [x,z] of [[243.5,108.45],[245.12,109.23],[247.72,110.34],[249.1,120.69],[253,121.56],
    [272.62,124.55],[274.18,125.21],[217.17,99.97],[211.28,98.05],[222.13,101.35],[265.35,80.44]]){
    for(let j=0;j<38;j++){
      const a=j*2.4,d=.11+.43*rand(),l=.57+rand()*.42;
      tip.set(Math.cos(a)*d,l-.53*d,Math.sin(a)*d);
      tilt.setFromUnitVectors(up,tip.clone().normalize());
      solid(blade,x+rand()*.311,.148,z+rand()*.31,.038,tip.length(),.029,
        [0xa98e54,0xd9ba73,0x9da050,0xc9bc70][j%4],mats.paint,null,tilt);
    }
    for(let j=0;j<6;j++){
      const u=x+rand()*.93-.36,v=z+rand()*.67-.201,h=.728+rand()*.44;
      rod(u,.162,v,u-.055,h,v+.066,.009,0x7f9239);
      solid(leaf,u-.055,h,v+.066,.069,.103,.069,j%3===1?0xb3b65a:0x955fbc);
    }
  }
  finish('Crown Place · shrubs and flowering borders',114);
  chathamLane(m,{bed,lamp,art:mats.art});
}
