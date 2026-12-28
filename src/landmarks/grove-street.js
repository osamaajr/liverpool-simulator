import {surface} from '../garden.js';
import {rng} from '../geom.js';
import {line,exterior} from './exterior.js';
import {groveArt} from './grove-art.js';
import {parkOutline,pathWest,pathEast,libraryPath,lawn,delivery,footway,rows,badge,onGrove,streetBays} from './grove-plan.js';
import {brettGarden} from './grove-garden.js';
import {melvilleGate} from './melville-gate.js';

const pi=Math.PI,white=0xedeade,grey=0xa5a8a5,kerb=0xb5b0a6,dark=0x303940,iron=0x252c33,
  silver=0x939c9e,gold=0xf2c658,red=0xd64237;

export function groveStreet(T,buildings){
  const mat=groveArt(T),m=exterior(T,buildings,mat),grass=surface(true);
  const {root,solid,box,post,rod,face,finish,local,obstacle}=m;
  const {art,flags,asphalt,shrub}=mat,rand=rng(3247);
  grass.vertexColors=grass.userData.uv=true;
  grass.map.rotation=-.081;
  grass.map.repeat.set(.093,.057);
  const sheet=new T.PlaneGeometry().rotateX(-pi/2),leaf=new T.IcosahedronGeometry(1,0);
  function patch(points,y,material,tint=0xffffff){
    const g=new T.ShapeGeometry(new T.Shape(points.map(([x,z])=>new T.Vector2(x,-z))));
    solid(g.rotateX(-pi/2),0,y,0,1,1,1,tint,material);
  }
  function print(x,z,w,d,tile,y=.077,set=mat,tint=0xffffff){
    solid(sheet,x,y,z,w,1,d,tint,set.decals,tile);
  }
  function run(a,b,fn){
    const f=line(a,b);
    local(...a,f.angle,()=>fn(f.len));
  }
  function strip(points,h=.127,w=.137,c=kerb,y=h/2){
    for(let i=1;i<points.length;i++)run(points[i-1],points[i],len=>box(len/2,y,0,len+.03,h,w,c));
  }
  function double(points,s){
    strip(points);
    for(let i=1;i<points.length;i++)run(points[i-1],points[i],len=>{
      for(const d of [.21,.406])box(len/2,.071,s*d,len+.12,.012,.079,gold);
    });
  }
  function hedge(a,b,h=1.09,w=.84){
    run(a,b,len=>{
      const n=Math.ceil(len/.45);
      box(len/2,.13,0,len,.21,w,0x523d2f);
      box(len/2,h*.51,0,len,h*.87,w*.85,0x688e48,shrub);
      for(let i=0;i<n;i++){
        const x=len*(i+.5)/n,d=(rand()-.5)*.11;
        solid(leaf,x,h*.56,d,.44+rand()*.12,h*(.5+rand()*.14),w*.64,
          [0x769348,0x82a356,0x658e44,0x90aa56,0x82a34d][i%5],shrub);
        solid(leaf,x,h*.9,-d,.44,.125+rand()*.11,w*.57,0x9ab860,shrub);
      }
      obstacle(len/2,0,len,w,h);
    });
  }
  function rail(a,b,h=.52,guard=false){
    run(a,b,len=>{
      const count=Math.ceil(len/1.92);
      for(let i=0;i<=count;i++)box(i*len/count,h/2,0,.059,h+.02,.064,dark);
      box(len/2,h,0,len,.054,.061,dark);
      if(guard){
        box(len/2,.19,0,len,.044,.051,dark);
        for(let x=.1;x<len;x+=.124)box(x,(h+.19)/2,0,.024,h-.19,.024,dark);
      }
      obstacle(len/2,0,len,.078,h);
    });
  }
  function bollard(x,z){
    post(x,.546,z,.082,1,silver);post(x,1.05,z,.082,.022,grey);
    for(const y of [.92,.98])post(x,y,z,.083,.016,0x545b60);
    post(x,.115,z,.095,.112,iron);obstacle(x,z,.165,.165,1.06);
  }
  function lamp(x,z,side=0){
    const h=side?8.52:5.08,col=side?0x666d73:dark;
    post(x,h/2,z,.067,h,col);post(x,.595,z,.111,1.171,col);
    if(side){
      rod(x,h,z,x+side*1.12,h+.233,z,.052,col);
      box(x+side*1.334,h+.24,z,.9,.107,.309,dark);
      box(x+side*1.334,h+.18,z,.782,.056,.287,0xfff4cc);
    }else{
      post(x,h,z,.278,.125,iron);post(x,h+.141,z,.219,.168,0xfff3d5);
      solid(new T.CylinderGeometry(.12,.346,.174,12),x,h+.298,z,1,1,1,dark);
    }
    obstacle(x,z,.22,.22,h);
  }
  function sign(x,z,angle,index,h=2.02){
    local(x,z,angle,()=>{
      const w=h*.65;
      box(0,h/2,0,w+.044,h+.09,.133,dark);
      face(0,h/2+.055,.073,w,h,art[index]);
      box(0,.097,0,w+.08,.112,.183,iron);
      obstacle(0,0,w,.16,h+.055);
    });
  }
  function bin(x,z){
    post(x,.473,z,.324,.87,dark);
    post(x,.979,z,.274,.16,0x0e151a);
    post(x,1.093,z,.36,.091,iron);
    for(const h of [.21,.86])post(x,h,z,.327,.027,gold);
    obstacle(x,z,.65,.65,1.15);
  }
  const kit={patch,print,run,strip,hedge,rail,bollard,lamp,sign,bin,grass};

  // Finish the west walk at the existing Chatham Street promenade. Only
  // the two stretches adjacent to car bays have an upstand.
  patch(footway,.034,flags,0xfdf9ee);
  patch([[278.11,449.19],[286.6,450.02],[285.89,455.87],[275.86,454.91]],.048,asphalt);
  patch([[271.1,465.26],[271.33,462.68],[277.04,463.96],[288.92,468.44],
    [300.66,470.29],[300.61,472.8],[288.83,471.99]],.037,grass,0xd3e7c4);
  // Follow the actual kerb rather than layering a second full sheet
  // under the asphalt. Overlapping sheets flicker at flight altitude.
  patch([...pathEast.slice(1),...parkOutline.slice(1,5)],.036,flags,0xded7c6);
  patch([parkOutline[5],[322.36,473.18],[318.06,523.54],parkOutline[0]],.035,flags,0xded7c6);
  patch(lawn,.039,grass,0xd3e7c4);
  patch(libraryPath,.052,flags,0xfffbf0);
  strip(pathWest,.08,.171,0xdcd4c3);strip(pathEast,.106,.193);
  patch([[281,521.35],[316.52,523.12],[321.05,523.49],[320.73,529.12],
    [309.23,528.12],[309.23,526.7],[281.25,524.46]],.048,flags,0xf5e5c8);
  patch(parkOutline,.042,asphalt,0xf9f8f5);
  patch(delivery,.056,asphalt);
  const west=delivery.slice(0,9),south=delivery.slice(19);
  double(west.slice(1,9),1);double(south,-1);
  strip(west.slice(0,2));double(delivery.slice(9,17),1);double(delivery.slice(17,20),1);
  // Kerb drains and maintenance covers break up the long asphalt runs.
  for(const [x,z,a] of [[319.39,462.16,-.059],[297.11,466.12,-.15],[310.65,461.29,-.165],
    [291.81,458.19,-.164],[314.57,472.16,-1.49],[304.12,492.01,-1.55],[288.14,506.79,-1.46]])
    local(x,z,a,()=>print(0,0,.354,.516,mat.shared.art.drain,.08,mat.shared));
  for(const [x,z] of [[312.8,477.18],[294.36,510.68],[312.43,464.76],[282.38,457.58],[308,515.3]]){
    post(x,.068,z,.326,.012,dark);post(x,.076,z,.291,.009,0x616163);
    for(let i=-2;i<=2;i++)box(x,.082,z+i*.097,.374,.005,.025,0x49494c);
  }
  for(const p of [[299.05,468.37],[297.72,485.34],[282.28,506.54],[286,519.94],
    [267.21,460.55],[321.76,461.03]])lamp(...p);
  // The hedge follows the diagonal, leaving a continuous path up to the zebra.
  hedge([300.01,470.8],[298.26,492.31],.94,1.07);
  hedge([298.26,492.31],[282.82,504.16],.88,.92);
  hedge([282.82,504.16],[281.64,517.7],.81,.88);
  hedge([287.78,469.09],[300.13,470.97],1.04,1.1);
  hedge([289.08,520.54],[315.76,522.82],.94,.84);
  hedge([319.08,473.16],[321.59,473.43]);
  hedge([321.59,473.43],[317.25,523.19],1.23,1.38);
  hedge([317.25,523.19],[315.76,522.82]);
  rail([322.36,473.18],[318.06,523.54]);
  rail([303.48,493.03],[288,505.06],.59);
  for(const [x,z] of [[317.25,525.32],[317.05,527.24]])bollard(x,z);
  bin(287.08,521.49);sign(299.5,522.67,-.082,2,2.32);
  // Flush grille for the single tree set into the pavement at the fork.
  local(305.47,471.19,-.122,()=>{
    box(0,.065,0,1.387,.022,1.377,dark);
    for(let j=-8;j<=8;j++)box(j*.079,.081,0,.041,.012,1.321,0x535d60);
    post(0,.089,0,.334,.011,0x51392a);
  });
  for(const x of [301.73,302.97,304.21,305.45,306.69,307.93])bollard(x,468.31+(x-302)*.161);
  // Tactile ends are perpendicular to the lane on the approach, before the first island.
  local(308.33,464.58,-.159,()=>{
    for(let i=-3;i<=3;i++)box(0,.074,i*1.071,2.23,.014,.549,white);
    for(const s of [-1,1]){
      local(0,s*4.43,pi/2,()=>print(0,0,.91,2.34,mat.shared.art.tactile,.084,mat.shared,0xf4bca2));
      box(s*1.78,.071,s*2.04,.2,.012,3.42,white);
    }
  });
  carPark(m,mat,kit);
  roadway(m,mat,kit);
  finish('Grove Street · library walk, two barriers and parking');
  melvilleGate(T,m,mat,kit);
  finish('Melville Grove · entrance and railings',205);
  brettGarden(T,m,mat,kit);
  finish('Brett Building · garden and service court',190);
  return root;
}

function carPark(m,mat,{print,sign,rail}){
  const {box,post,rod,face,local,obstacle}=m,{art}=mat;
  const paint=(x,z,w,d,c=white)=>box(x,.066,z,w,.012,d,c);
  for(const {frame,cars,span} of rows)local(...frame.xy(0,0),frame.angle,()=>{
    for(let j=0;j<=cars.length;j++)paint(j*span,2.41,.086,4.82);
    paint(frame.len/2,0,frame.len,.075);
  });
  // AccessAble gives 2.4 x 4.3 m plus a shared 1.3 m zone on either
  // side and behind. Measure along the west kerb, facing the aisle.
  local(...badge.xy(0,0),badge.angle,()=>{
    for(let j=0;j<4;j++){
      const x=.65+j*3.7;
      local(x,2.15,pi/2,()=>print(0,0,4.3,1.3,art.hatch));
      print(x+.06,4.95,1.44,1.3,art.hatch);
      if(j===3)continue;
      const u=x+1.85;
      paint(u,0,2.4,.098,gold);print(u,2.34,1.53,1.53,art.wheel);
      print(u,4.95,2.4,1.3,art.hatch);
      post(u,1.02,-.27,.036,2.04,silver);
      box(u,1.91,-.27,.37,.48,.045,0x235e99);
      face(u,1.915,-.242,.324,.337,art.wheel);
    }
  });
  function island(x,z,angle,cam){
    local(x,z,angle,()=>{
      // Local X follows the lane. Stagger the booms across the island
      // so the near-side reader in each direction precedes its barrier.
      box(0,.11,0,6.06,.19,1.05,kerb);
      box(0,.208,0,6.04,.017,.845,0x77777b);
      for(const s of [-1,1]){
        post(s*3.03,.11,0,.525,.19,kerb);
        post(s*3.03,.208,0,.421,.02,0x77777b);
        local(0,0,s>0?0:pi,()=>{
          box(1.73,.746,.182,.376,1.06,.396,dark);
          box(1.73,1.286,.182,.382,.103,.409,0x9399a2);
          local(1.73,.392,-pi/2,()=>m.barrierArm(1.046,3.213,.971,box=>{
            box(1.606,0,0,3.213,.113,.084,white);
            box(1.606,-.058,0,3.213,.023,.09,red);
            for(let i=0;i<5;i++)box(.328+i*.639,0,0,.31,.115,.088,red);
          }));
          box(-1.51,.768,.334,.408,1.119,.284,0x565f66);
          box(-1.51,1.235,.364,.431,.535,.35,iron);
          face(-1.51,1.247,.545,.324,.434,art.monitor);
          box(-1.51,1.535,.395,.448,.05,.446,silver);
          box(-1.51,.369,.483,.382,.081,.022,white);
          for(const x of [-2.36,2.31]){
            post(x,.581,.284,.064,.74,iron);post(x,.826,.284,.066,.099,white);
          }
        });
      }
      obstacle(0,0,6.18,1.03,.208);obstacle(0,0,4.69,.922,1.55);
      if(cam){
        post(0,2.72,0,.081,5.12,0xe4e0ce);post(0,.807,0,.154,1.3,kerb);
        rod(0,5.25,0,.244,5.51,0,.071,white);rod(.244,5.51,0,.868,5.51,0,.069,white);
        box(.88,5.38,0,.36,.2,.21,white);
        post(.88,5.24,0,.089,.149,iron);
      }else{
        post(0,1.26,0,.047,2.28,grey);
        for(const s of [-1,1])local(0,0,s*pi/2,()=>{
          box(0,2.08,0,.412,.487,.049,0x245a9b);
          m.label('P',0,2.076,.051,.241,.301,white,false);
        });
      }
    });
  }
  island(302.52,463.64,-.161,true);
  island(312.01,471.36,-1.65,false);
  sign(307.42,471.18,1.41,1,1.74);
  rail([304.45,479.13],[305,474.77],.65);
  // Wheeled commercial bins against the short return north of the hatching.
  local(306.14,475.72,-.085,()=>{
    for(let j=-1;j<=1;j++){
      const z=j*1.47,col=j===1?0x45484a:0x2e6499;
      box(0,.754,z,1.034,1.072,1.352,col);
      box(0,1.243,z,1.131,.121,1.401,dark);
      box(0,1.337,z,1.14,.111,1.41,j===1?iron:0xdba92d);
      box(0,1.413,z,.93,.062,1.243,j===1?dark:gold);
      for(const k of [-1,1]){
        box(.532,.764,z+k*.491,.042,.884,.056,col);
        for(const u of [-.39,.39])post(u,.156,z+k*.53,.088,.198,iron);
      }
      box(.524,.898,z,.024,.257,.339,white);
    }
    obstacle(0,0,1.11,4.36,1.43);
  });
}

function roadway(m,{flags,asphalt,art,shared},{patch,print,strip,bin,lamp,grass}){
  const {box,local,face,post,obstacle,sit}=m;
  const band=(a,b,d,D)=>[onGrove(a,d),onGrove(a,D),onGrove(b,D),onGrove(b,d)];
  patch(band(398,561,-8.7,8.77),.042,flags,0xf5efe4);
  patch(band(398,561,-4.47,5.56),.061,asphalt,0xebe9e6);
  for(const [a,b] of [[398,458.76],[473.18,561]]){
    strip([onGrove(a,-4.47),onGrove(b,-4.47)]);
    for(const d of [-4.27,-4.08])strip([onGrove(a,d),onGrove(b,d)],.012,.079,gold,.077);
  }
  strip([onGrove(398,5.56),onGrove(561,5.56)]);
  for(let z=400;z<560;z+=6)local(...onGrove(z,-.392),-.087,()=>box(0,.076,0,.117,.01,2.03,white));
  for(const z of streetBays)local(...onGrove(z,4.36),-.087,()=>{
    for(const s of [-1,1]){
      box(0,.078,3*s,2.14,.012,.071,white);
      box(-1.063,.078,2.54*s,.08,.012,.92,white);
    }
    box(-1.063,.078,0,.082,.012,.975,white);
  });
  // Give way on the left at Grove Street. Two broken stop lines and an
  // unfilled inverted triangle sit between the centre dashes and the kerb.
  local(325.56,465.99,-.075,()=>{
    for(let i=0;i<5;i++)for(const x of [-.17,-.54])box(x,.079,-.53-i*.8,.157,.013,.468,white);
    for(let i=0;i<5;i++)box(-1.83-2.21*i,.079,0,1.09,.011,.107,white);
    strip([[-1.97,-3.21],[-1.97,-1.26],[-4.86,-2.23],[-1.97,-3.21]],.012,.158,white,.081);
    for(const s of [-1,1])print(-2.62,s*5.43,2.66,1.08,shared.art.tactile,.078,shared,0xf7c59f);
  });
  for(const z of [411,443,477.45,500.29,527.51,555.61])lamp(...onGrove(z,5.99),-1);
  for(const z of [426,455.89,491.29,514.51,541])lamp(...onGrove(z,-4.89),1);
  for(const [a,b] of [[398,468.07],[472.1,558.46]])patch(band(a,b,8.69,12.52),.046,grass,0xc6d8ab);
  function stop(x,z,a,shelter){
    local(x,z,a,()=>{
      post(0,1.681,0,.052,3.31,0xe7b724);
      for(const [h,w,d,t] of [[2.945,.462,.671,art.bus],[1.467,.338,.652,art.schedule]]){
        box(0,h,0,w+.026,d+.028,.128,iron);
        face(0,h,.067,w,d,t);
        local(0,0,pi,()=>face(0,h,.067,w,d,t));
      }
      obstacle(0,0,.41,.146,3.41);
      if(!shelter)return;
      local(2.62,-.37,0,()=>{
        for(const s of [-1,1])for(const d of [-.692,.692]){
          box(s*1.89,1.23,d,.078,2.46,.078,dark);
          obstacle(s*1.89,d,.079,.079,2.46);
        }
        for(let i=-1;i<=1;i++){
          box(i*1.24,1.191,-.685,1.21,2.17,.035,0x789198);
          box(i*1.24,1.218,-.652,1.21,.04,.016,gold);
        }
        box(0,2.47,0,4.03,.158,1.76,dark);
        box(0,2.47,.889,3.91,.045,.023,gold);
        box(0,.511,-.35,2.41,.09,.394,0xc05735);
        for(const s of [-1,1])box(s*.88,.26,-.35,.09,.52,.191,dark);
        obstacle(0,-.36,2.43,.42,.56);obstacle(0,-.69,3.79,.082,2.36);
        sit(0,.556,-.35,2.26);
      });
    });
  }
  stop(322.4,482.05,pi/2-.087,false);stop(340.91,434.95,-pi/2-.087,true);
  bin(341.27,433.56);bin(321.17,480.79);
}
