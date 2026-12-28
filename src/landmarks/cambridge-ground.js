import {bicycle} from './bicycle.js';
import {surface} from '../garden.js';
import {setts} from './myrtle-street.js';
import {rect} from './rendall-plan.js';
import {side} from './bedford-plan.js';
import {onMap,mulberry,bedford,hard,roads,gardens,lane,additionalRoads,squareBays,parallel,parkBays,streetParking,fromMap,cambridgeTrees} from './cambridge-plan.js';

const pi=Math.PI,iron=0x262e32,stone=0xb8afa1,white=0xf2ebd8,yellow=0xedbd4c;
export function cambridgeGround(m){
  const {T,mat,run,box,local,post,rod,solid,wall,bed,fence,obstacle,finish,sign}=m;
  const green=surface(true),grey=setts(T,mat,true),red=setts(T,mat);
  green.vertexColors=green.userData.uv=true;
  function patch(p,h,texture,col){
    const shape=new T.Shape(p.map(([x,z])=>new T.Vector2(x,-z)));
    solid(new T.ShapeGeometry(shape).rotateX(-pi/2),0,h,0,1,1,1,col,texture);
  }
  const flags=(x,z,X,Z,h=.044)=>patch(rect(x,z,X,Z),h,mat.flags,0xe3dbce);
  function stripe(a,b,w=.084,col=white,y=.067){
    run(a,b,L=>box(L/2,y,0,L+.018,.011,w,col));
  }
  function kerbs(points,offset,paint=true){
    const s=Math.sign(offset);
    m.walks.add(onMap(side(points,offset-s*.07)),s,{road:.049,width:2.18,base:.029});
    for(const [i,d] of (paint?[0,.23,.43]:[0]).entries()){
      const p=side(points,offset-Math.sign(offset)*d);
      for(let j=1;j<p.length;j++)stripe(p[j-1],p[j],i?.073:.154,i?yellow:stone,i?.068:.075);
    }
  }
  for(const [i,r] of hard.entries())patch(r,.034+i*.00047,mat.flags,0xe3ddcf);
  for(const [i,r] of gardens.entries())patch(r,.041+i*.0004,green,0xc3d7a6);
  for(const [i,r] of roads.entries()){
    const carPark=i>=6;
    patch(r,.0465+i*.001,carPark?mat.asphalt:i>=2?grey:mat.asphalt,carPark?0xf5f2ed:i===0?0xd3d3d5:i===1?0xceccca:0x858487);
  }
  for(const [i,r] of additionalRoads.entries())patch(r,.055+i*.0007,i?grey:mat.asphalt,i?0x888889:0xd3d3d5);
  patch(lane,.057,red,0xcbb2a2);
  const cycle=mulberry.slice(0,6);
  patch([...side(cycle,1.29),...side(cycle,2.98).reverse()],.058,mat.asphalt,0xc48778);
  kerbs(mulberry,2.935);
  kerbs([mulberry[0],mulberry[1],[0,-3.36]],-2.935);
  kerbs(mulberry.slice(2,6),-2.935);
  kerbs([mulberry[5],[-3.49,53.33]],-2.935);
  kerbs([[-3.49,53.33],[-3.49,91.09]],-2.935,false);
  kerbs([[-3.49,91.09],...mulberry.slice(8,-1)],-2.935);
  for(let i=1;i<mulberry.length;i++)run(mulberry[i-1],mulberry[i],L=>{
    for(let t=1.12;t<L-.5;t+=4.53)box(t,.067,1.29,Math.min(1.45,L-t),.012,.097,white);
  });
  for(const d of [-61,-31,17]){
    local(d<0?-2.08:-3.05,d,pi,()=>{
      box(0,.069,0,.105,.012,1.25,white);
      for(const s of [-1,1])stripe([0,.64],[s*.287,.15],.104);
    });
  }
  for(const [a,b] of [[3.4,25.6],[30.91,62.3]])kerbs([[a,0],[b,0]],-3.05);
  for(const [a,b] of [[3.43,21.1],[26.29,61.91]])kerbs([[a,0],[b,0]],3.05);
  for(const [x,z] of [[3.36,0],[61.76,0],[74.58,0]]){
    for(let j=-2;j<=2;j++)box(x,.068,1.41+j*.535,.148,.013,.328,white);
    box(x+(x===61.76?-.33:.33),.068,1.44,.103,.013,2.76,white);
  }
  kerbs(bedford.slice(0,3),3.13,false);kerbs([[65.68,3.43],bedford[4]],3.13,false);
  stripe([73.93,7.41],[73.93,27.58],.155,stone);
  for(let i=0;i<7;i++){
    box(63.29+i*.82,.068,5.39,.428,.014,2.16,white);
    box(60.91,.068,-2.48+i*.82,1.31,.014,.415,white);
    box(63.51+i*1.056,.068,-4.37,.368,.014,.65,white);
  }
  // West gate, centred at -47.11. The open bay carries two lines of
  // painted lettering read from the carriageway, with flags up to the rail.
  patch(rect(68.47,-49.815,73.95,-44.3975),.054,mat.asphalt,0xe3e3e0);
  // The raised flagstone strips belong between the parked cars and
  // the railings. Fall to the gate thresholds over their last metre.
  for(const [path,width,axis,gate] of [
    [[[73.95,-65.35],[73.95,-10.04]],2.26,1,-47.11],
    [[[88.49,-6.49],[167.57,-6.49]],2.35,0,128.91]
  ])m.walks.add(onMap(path),-1,{width,base:.033,road:.053,rise:.086,
    drop:(x,z)=>Math.min(1,Math.abs(fromMap([[x,z]])[0][axis]-gate)/2.52)});
  for(const s of [-1,1])stripe([68.92,-47.11+s*2.63],[73.72,-47.11+s*2.63],.084);
  const lettering=mat.canvas(384,384);
  lettering.fillStyle='#eeeae2';lettering.textAlign='center';
  lettering.font='bold 120px Arial';
  lettering.fillText('KEEP',192,133,347);lettering.fillText('CLEAR',192,309,363);
  const paint=new T.MeshLambertMaterial({map:mat.texture(lettering),alphaTest:.36});
  paint.userData.uv=true;
  local(71.34,-47.11,-pi/2,()=>solid(new T.PlaneGeometry().rotateX(-pi/2),0,.069,0,2.94,3.89,1,white,paint));
  flags(60.07,-9.94,76.45,-3.13);
  patch(rect(62.55,-10.2,68.94,-3.08),.059,grey,0x86878b);
  for(const [x,z] of squareBays)local(x,z,pi/2-.044,()=>{
    box(0,.07,-1.229,4.741,.014,.073,white);
  });
  for(const [x,z] of parallel){
    for(const s of [-1,1])box(x,.068,z+s*2.502,2.064,.015,.077,white);
    for(let j=-2;j<=2;j++)box(x+(x>10?1.086:-1.086),.067,z+j,.079,.012,.544,white);
  }
  for(const [x,X] of [[88.53,123.5],[132.39,167.54]]){
    stripe([x,-1.57],[X,-1.57],.089,white);
  }
  const badge=new T.PlaneGeometry().rotateX(-pi/2);
  for(const [x,z] of streetParking){
    const accessible=z>0&&z<17,pitch=accessible?3.57:z<0&&z>-45?2.455:2.49;
    local(x,z,z<0?0:.09,()=>{
      for(const s of [-1,1])box(0,.066,s*(accessible?1.185:pitch/2),4.94,.013,.065,white);
      if(accessible){
        solid(badge,0,.069,0,1.18,1.18,1,0xffffff,m.sheet,m.tiles.blue);
        for(let k=-2.11;k<2.2;k+=.62)stripe([k,1.21],[k+.56,2.331],.072,yellow);
      }
    });
  }
  for(const [x,z] of parkBays){
    for(const s of [-1,1])box(x,.067,z+s*1.216,4.87,.016,.077,white);
    box(x+(x<10?-2.42:2.42),.065,z,.076,.016,2.43,white);
  }
  for(const [a,b] of [[-45.4,-30.61],[-23.37,-6.43]]){
    for(const x of [21.62,24.93])stripe([x,a],[x,b],.09,yellow);
    for(let z=a;z<b-1.68;z+=1.41)stripe([21.66,z],[24.87,z+1.6],.079,yellow);
  }
  // Wheel stops and the transverse aisle continue under the projecting slab.
  for(const x of [5.03,7.61,9.38,11.91,13.87,16.2,18.76,21.22]){
    box(x,.064,-48.88,.081,.015,5.03,white);
    if(x<19)box(x+.95,.145,-51.06,1.34,.173,.171,stone);
  }
  patch(rect(9.84,18.51,21.15,29.98),.055,grey,0xb4aaa0);
  patch(rect(-26.1,43.73,-8.03,56.02),.056,mat.asphalt,0xb6b5b1);
  for(const [x,z,X,Z] of [[34.02,-76,44.42,-74.52],[34.14,-64.73,45.58,-63.38],
    [34,-53.43,46.97,-51.99],[34.09,-40.01,40.55,-38.44],[34.09,-28.97,42.5,-27.32],
    [34,-15.03,45.03,-13.43],[33.32,-77.07,34.39,-10.4],[21.62,-46.47,31.57,-45.32],
    [34.48,22.52,35.8,31.16],[53.22,36.24,60.45,37.84]])flags(x,z,X,Z,.057+Math.abs(z)*.000032);
  // Pale flags, dark triangular apron and cycle parking follow the
  // college wall as it peels away from the straight street.
  patch([[-12.09,113],[-13.64,125.71],[-17.95,152.17],[-7.96,152.17],[-5.52,144.71],[-5.59,115.37]],.059,mat.asphalt,0xbab9b5);
  patch([[-10.94,103.71],[-18.58,157.13],[-16.26,157.41],[-9.11,104.41]],.061,mat.flags,0xe1d7c9);
  patch([[-2.94,106.04],[-2.94,154.2],[-1.43,154.2],[-1.43,106.04]],.058,mat.asphalt,0xc59082);
  const cycleDraw=bicycle(T,m);
  for(let i=0;i<8;i++){
    const z=139.41+i*1.367;
    for(const s of [-1,1])post(-6.91+s*.416,.474,z,.036,.847,iron);
    box(-6.91,.892,z,.89,.071,.074,iron);
    obstacle(-6.91,z,1.514,.438,.958);
    if(i!==1&&i!==4)local(-6.91,z+.139,(i%2?pi:0)+.08,()=>cycleDraw([0x594a41,0x526580,0x9e453d][i%3]));
  }
  finish('Cambridge Street · paving, kerbs and parking',283);

  function lamp(x,z,street=false){
    const h=street?6.62:4.6;
    post(x,h*.5,z,.065,h,iron);post(x,.6,z,.105,1.2,iron);
    if(street){
      box(x+.39,h,z,.88,.088,.106,iron);box(x+.91,h-.021,z,.723,.138,.264,iron);
      box(x+.91,h-.098,z,.616,.025,.195,0xf7e9bd);
    }else{
      solid(new T.CylinderGeometry(.288,.086,.385,12),x,h,z,1,1,1,0xe4dfd1);
      post(x,h+.215,z,.323,.085,iron);
    }
    obstacle(x,z,.21,.21,h);
  }
  for(const pt of [[-3.69,-77,1],[-3.65,-52,1],[-3.38,-23,1],[-3.49,4.16,1],[-5.09,30,1],
    [-7.51,56.48,1],[-7.43,77.71,1],[-6.28,95.95,1],[-5.37,118,1],[-6.19,151.61,1],[20.32,-6.09],[31.37,-25.53],[21.33,-37.95],
    [31.39,-62.62],[32.36,4.37],[56.95,-4.31],[61.77,-25.11],[61.71,-57.9],[61.1,13],[25.79,9.18]])lamp(...pt);
  for(const [x,z] of fromMap(cambridgeTrees))obstacle(x,z,.437,.437,4.5);
  function bollard(x,z){
    post(x,.48,z,.077,.96,iron);post(x,.94,z,.081,.066,white);post(x,1,z,.085,.062,iron);
    obstacle(x,z,.166,.166,1);
  }
  for(const x of [21.63,25.54])bollard(x,5.49);
  for(const x of [63.2,64.78,66.42,68.12])bollard(x,-67.49);
  for(const s of [-1,1]){
    const x=23.63+s*2.167;
    box(x,1.19,7.15,.219,2.38,.229,iron);obstacle(x,7.15,.24,.24,2.38);
    fence([x,7.15],[x-s*.998,8.92],1.997);
    wall([x,9.37],[x,18.57],.36,0xa47861,.188);
    fence([x,9.37],[x,18.57],1.34,.356);
  }
  local(25.39,9.83,pi,()=>sign('lane',0,1.52,0,1.77,.29));
  wall([10.12,29.87],[21.14,29.87],1.88);wall([21.13,18.67],[21.13,23.55],1.85);
  fence([21.13,25.02],[21.13,29.87],1.87);
  for(const [x,z] of [[18.5,19.54],[20,19.54],[19.82,28.65],[26.87,8.96],[28.28,8.96],[29.69,8.96]]){
    box(x,.56,z,1.21,1.014,.893,0x344244);box(x,1.08,z,1.276,.124,.951,x<25?0x36624a:0x323936);
    box(x,.66,z-.451,.38,.27,.025,0xeee9d9);obstacle(x,z,1.23,.92,1.1);
    for(const s of [-1,1])box(x+s*.448,.113,z,.139,.226,.879,iron);
  }

  // Low, pierced concrete screen along Mulberry and the return by the pub.
  function screen(a,b){
    run(a,b,L=>{
      box(L/2,.231,0,L,.45,.28,0x968c81);
      for(const y of [.46,.87])box(L/2,y,0,L,.092,.314,stone);
      for(let x=.073;x<L;x+=.323)box(x,.664,0,.156,.43,.264,stone);
      box(L/2,1.18,0,L,.074,.066,iron);
      for(let x=.05;x<L;x+=2.02)box(x,1.01,0,.079,.358,.074,iron);
      obstacle(L/2,0,L,.294,1.19);
    });
  }
  screen([4.38,-46.28],[4.38,-6.07]);screen([4.38,-6.07],[24.97,-6.07]);
  wall([32.51,-80.41],[32.51,-7],1.97);
  for(const [z,x] of [[-80,42],[-66.55,45.54],[-57.32,40.89],[-49.24,44.45],[-36.19,40.45],[-30.45,39.72],[-22.66,44.88],[-15.6,44.71],[-8.54,59.02]]){
    wall([32.51,z],[x,z],z===-8.54?1.77:1.54);
    for(const u of [32.58,x-.2]){
      box(u,1,z,.435,1.99,.441,0xa66554,mat.brick);
      box(u,2.03,z,.53,.138,.531,stone);
    }
  }
  for(const [x,z,w,d] of [[38.04,-78.97,6.12,1.18],[37.89,-65.55,7.71,.88],[37.27,-56.36,6.64,.93],
    [36.31,-48.32,5.52,.92],[36.24,-37.05,5.43,.81],[41.43,-23.4,6.04,.94],[44.08,-9.51,7.66,1.26],
    [23.68,-54.09,1.06,14.34],[41.41,26.16,1.14,8.69],[30.18,30.53,7.98,1.17],
    [26.72,25.62,.76,7.84],[55.27,47.37,2.36,1.05]])bed(x,z,w,d,.68,w>3);
  for(const z of [-63.68,-58.41,-52.03])box(23.77,.137,z,1.61,.14,.117,stone);
  // Black iron leaves folded back from Cambridge Street. The vehicle arm
  // covers the drive, leaving a pedestrian entrance on the west side.
  wall([30.81,-6.13],[32.51,-6.13],.61);wall([32.52,-6.13],[32.52,-7],1.12);
  fence([25.04,-6.08],[25.04,-10.73],1.71);
  fence([30.93,-6.08],[30.93,-10.21],1.71);
  for(const x of [25.12,30.9]){
    box(x,1.41,-6.29,.153,2.82,.153,iron);obstacle(x,-6.29,.18,.18,2.82);
  }
  box(28.01,2.828,-6.29,5.98,.18,.14,iron);
  for(let j=0;j<16;j++)box(25.27+j*.359,2.83,-6.208,.195,.19,.036,yellow);
  box(30.22,.599,-11.58,.339,1.19,.412,0x39434b);
  obstacle(30.22,-11.58,.339,.412,1.21);
  local(30.2,-11.55,pi,()=>m.barrierArm(.994,3.38,0,box=>{
    box(1.69,0,0,3.38,.111,.118,white);
    for(let j=0;j<6;j++)box(3.28-j*.573,0,-.01,.283,.112,.137,0xc04637);
  }));
  box(31.39,1.22,-14.66,1.58,2.44,2.11,0x464a45);box(31.39,2.49,-14.66,1.83,.164,2.36,iron);
  local(31.39,-14.66,0,()=>m.panes(0,1.59,1.06,1.39,.91,2));
  obstacle(31.39,-14.66,1.61,2.17,2.58);
  sign('parking',23.44,1.616,-5.95,1.69,.671);
  for(const x of [22.86,24.02])post(x,.94,-6.012,.044,1.87,iron);
  // Pub benches are on the opposite pavement as well as by the doors.
  function table(x,z,w,shade){
    local(x,z,0,()=>{
      for(const s of [-1,1]){
        rod(s*w*.32,.09,-.68,s*w*.32,.793,.23,.048,0x775235);
        rod(s*w*.32,.09,.68,s*w*.32,.793,-.23,.048,0x775235);
        box(s*w*.32,.391,0,.103,.116,1.38,0x806243,mat.timber);
        box(0,.498,s*.625,w,.101,.33,0xad8457,mat.timber);
        m.sit(0,.55,s*.625,w-.12,s>0?pi:0,'bench');
      }
      for(let k=-2;k<=2;k++)box(0,.818,k*.147,w,.086,.14,0xb2875b,mat.timber);
      if(shade){
        post(0,1.23,0,.036,2.38,iron);
        solid(new T.CylinderGeometry(.092,1.23,.402,10),0,2.347,0,1,1,1,0x284775);
        post(0,2.12,0,1.23,.088,0x1f355d);
      }
      obstacle(0,0,w,1.49,.858);
    });
  }
  for(let i=0;i<6;i++)table(6.16+i*2.465,-4.85,1.87,i===1||i===3);
  for(const x of [4.94,8.92])table(x,5.74,1.53,true);
  for(const [a,b] of [[5.02,11.77],[12.94,19.79]]){
    box((a+b)/2,.523,-3.696,b-a,.833,.064,0x273739);obstacle((a+b)/2,-3.696,b-a,.086,.97);
    sign('pub',(a+b)/2,.558,-3.622,3.074,.417);
    for(let x=a;x<=b+.1;x+=1.35)post(x,.536,-3.69,.05,1.072,iron);
  }
  finish('Bedford gardens · pub seating, gates and garden walls',196);
}
