import {rng} from '../geom.js';
import {surface} from '../garden.js';
import {line,exterior} from './exterior.js';
import {peach,theatreBays,front,cutting,pits,kioskBed,hubVerge} from './peach-plan.js';
import {crossingArt} from './crossing-art.js';
import {gardenStreet} from './peach-garden.js';
import {northEntrance} from './chadwick-north.js';

const pi=Math.PI,black=0x292d32,steel=0x737b7e,pale=0xd4d2c9,cream=0xf2eee4,yellow=0xedc055;
const rect=(x,X,z,Z)=>[[x,z],[X,z],[X,Z],[x,Z]];

export function peachCrossing(T,buildings){
  const mat=crossingArt(T),m=exterior(T,buildings,mat);
  const {root,solid,local,obstacle,box,post,face,finish}=m;
  const {art,asphalt,flags,chip}=mat,grass=surface(true);
  grass.vertexColors=true;grass.userData.uv=true;
  const sheet=new T.PlaneGeometry().rotateX(-pi/2);
  m.orient(peach);
  // Stay behind the tree pits and leave the printed crossing flush.
  for(const [side,points] of [[1,[[-3.3,17.48],[-3.3,30.62],[-2.19,35.14],[-2.19,64],[-1.68,73]]],
    [-1,[[3.15,35.7],[3.15,63.86],[3.88,73]]]])
    m.walks.add(points.map(p=>peach.xy(...p)),side,{width:1.84,road:.028});
  // Shape UVs are local metres. Keep paving joints continuous at every turn.
  function patch(points,h,material,tint=0xffffff){
    const shape=new T.Shape(points.map(([x,z])=>new T.Vector2(x,-z)));
    solid(new T.ShapeGeometry(shape).rotateX(-pi/2),0,h,0,1,1,1,tint,material);
  }
  function print(x,z,w,d,region,y=.051){
    solid(sheet,x,y,z,w,1,d,0xffffff,mat.decals,region);
  }
  function run(a,b,draw){
    const f=line(a,b);
    local((a[0]+b[0])/2,(a[1]+b[1])/2,f.angle,()=>draw(f.len));
  }
  function border(points,h=.15,w=.14,col=pale,closed=true){
    for(let i=0;i<points.length-(closed?0:1);i++)
      run(points[i],points[(i+1)%points.length],len=>box(0,h/2,0,len+.025,h,w,col));
  }
  function rail(a,b,light=false,base=0){
    run(a,b,w=>{
      const n=Math.ceil(w/(light?.155:.126)),col=light?0x909697:black;
      for(let i=0;i<=n;i++)box(w*(i/n-.5),base+.59,0,i%12?(light?.019:.026):.057,1.06,light?.039:.05,col);
      box(0,base+1.13,0,w+.044,.047,.086,col);
      box(0,base+.105,0,w,.052,.052,col);
      obstacle(0,0,w,.095,base+1.16,Math.min(0,base));
    });
  }
  function bollard(x,z){
    post(x,.519,z,.075,1.01,steel);
    post(x,1.034,z,.076,.029,0xa4a9a8);
    obstacle(x,z,.15,.15,1.05);
  }
  function lamp(x,z,h=6.45){
    post(x,h/2,z,.074,h,0x525c60);
    post(x,.53,z,.113,1.04,0x525c60);
    solid(new T.CylinderGeometry(.32,.074,.32,12),x,h,z,1,1,1,0x596166);
    post(x,h+.16,z,.333,.061,0x363f45);
    post(x,h+.205,z,.298,.062,0xfff6d6);
    post(x,h+.265,z,.351,.059,steel);
    obstacle(x,z,.2,.2,h+.3);
  }
  function bin(x,z,col=black){
    box(x,.504,z,.59,.978,.534,col);
    box(x,1.04,z,.633,.124,.572,col);
    for(const s of [-1,1]){
      box(x,.85,z+s*.271,.421,.153,.018,0x131518);
      box(x,.747,z+s*.276,.46,.027,.034,steel);
      box(x,.572,z+s*.27,.106,.15,.018,pale);
    }
    obstacle(x,z,.59,.54,1.1);
  }
  for(const [x,z,w] of pits)post(x,.134,z,.27*w,.038,0x43454b);
  // Pick up the carriageway where it leaves the Brownlow Hill model.
  // Granite edges hold the red aggregate either side of each tactile strip.
  const start=-.14,end=3.14,half=2.69;
  patch([[-5.18,-14],[6.73,-14],[6.72,-9],[7,front],[7,35.6],[-5.42,35.6],
    [-5.42,16.26],[-5.9,11.74],[-4.59,11.61],[-5,-7.2]],.028,flags,0xbec2c6);
  patch([[-2.54,-14.16],[2.61,-14.16],[half,-11],[half,8.5],[3.45,11.4],[5.6,18.25],
    [5.6,26.4],[4.1,30.9],[3.15,34],[3.15,65],[3.88,73],[-1.68,73],[-2.19,64],
    [-2.19,35.1],[-3.34,30.7],[-3.34,17.45],[-4.31,16.35],[-4.31,11.72],
    [-half,8.5],[-half,-11]],.039,asphalt,0xd7d9dc);
  patch([[-16.4,12.22],[-5.4,11.66],[-3.25,10.04],[-2.35,12.03],[-2.5,16.66],
    [-3.48,17.4],[-5.4,16.4],[-16.27,16.31]],.044,asphalt,0xe1e0e1);
  patch([[3,34],[3.92,30.9],[4.92,27.79],[7,27.79],[7,35.77],[14.5,35.5],[14.4,56.7],[5,57.6],[3.07,61]],.041,asphalt,0xd2d2d2);
  patch([[-5.5,34],[-2.13,34],[-2.13,65],[-1.66,73],[-5.56,73]],.028,flags,0xe0dccf);
  patch([[2.9,57],[5.01,57],[5.1,73],[3.81,73]],.025,flags);
  patch([[3.18,9.1],[7.03,9.1],[7.03,27.84],[5.43,27.84],[5.48,18.56]],.034,asphalt,0xbabdc2);
  for(const s of [-1,1]){
    const x=s*3.38;
    for(const [a,b] of [[-13.88,start],[end,8.63]]){
      const pit=rect(x-.68,x+.68,a,b);
      border(pit,.173,.142);
      patch(pit,.131,chip);
      for(const z of [a+.14,b-.14])box(s*2.627,.108,z,.033,.077,.282,black);
    }
    if(s>0){
      for(const sign of [-1,1])post(x+sign*.32,.566,5.87,.04,.91,0xa47852);
      box(x,.794,5.87,.7,.073,.076,0x986646);
    }
    for(const d of [.187,.36]){
      const x=s*(half-d);
      border([[s*(2.44-d),-13.96],[x,-11.74],[x,start],[x-s*.37,start]],.054,.077,yellow,false);
      border([[x-s*.37,end],[x,end],[x,8.55]],.054,.077,yellow,false);
    }
    print(s*3.38,1.5,1.38,3.19,art.tactile);
    for(const z of [-.31,1.5,3.31])bollard(s*4.75,z);
    patch(rect(s*4.1,s*5.37,-13.86,8.72),.038,asphalt,0xc1c3c5);
  }
  print(0,1.5,5.38,end-start,art.crossing);
  for(const d of [.16,.35]){
    border([[-half+d,8.53],[-3.54+d,10.62],[-5.6,11.87+d],[-16.38,12.3+d]],.055,.084,yellow,false);
    border([[-16.35,16.27-d],[-4.4,16.31-d],[-3.3+d,17.48],[-3.3+d,30.62],
      [-2.19+d,35.14],[-2.19+d,64],[-1.68+d,73]],.055,.084,yellow,false);
    border([[half-d,8.53],[5.56-d,18.26],[5.56-d,26.47],[5.03-d,27.97+d],[7,27.97+d]],.055,.084,yellow,false);
    border([[3.15-d,35.7],[3.15-d,63.86],[3.88-d,73]],.055,.084,yellow,false);
  }
  for(const [x,z] of [[-5.46,8.49],[-6.94,9.85],[-8.72,11.06]])bollard(x,z);
  for(const [x,z] of [[-3,16.76],[-2.74,28.89],[2.18,-13.32],[4.93,24.33],[-1.66,44.05]])print(x,z,.34,.53,art.drain,.062);
  for(const [i,z] of theatreBays.entries()){
    if(i)box(11.21,.048,z-1.295,5.28,.018,.061,0xb7ae92);
  }
  // A tethered events board faces the road beside the first tree.
  local(3.28,-.79,-pi/2-.18,()=>{
    for(const s of [-1,1])box(.291*s,.454,0,.032,.82,.045,steel);
    box(0,.066,0,.735,.098,.426,steel);
    box(0,.506,0,.584,.78,.053,black);
    for(const s of [-1,1]){
      box(s*.301,.508,0,.023,.817,.061,steel);
      box(0,.508+.399*s,0,.622,.026,.061,steel);
    }
    m.rod(-.32,.603,0,-.463,.649,-.019,.013,black);
    m.rod(-.463,.649,-.019,-.585,.647,-.075,.013,black);
    face(0,.505,.032,.553,.75,art.flyer);
    obstacle(0,0,.71,.37,.9);
  });
  // Narrow red strip and a run of posts protecting the return onto
  // the service road. Keep the footway to the five risers clear.
  patch(rect(-5.36,-4.88,17.38,22.7),.067,chip);
  border([[-5.36,17.38],[-4.88,17.38],[-4.88,22.66]],.094,.086,pale,false);
  for(let j=0;j<5;j++){
    const x=-6.53-j*1.214;
    post(x,.52,16.78,.073,.992,black);
    post(x,.916,16.78,.076,.033,steel);
    obstacle(x,16.78,.15,.15,1.03);
  }
  bin(-6.98,7.81,0x213451);
  lamp(-4.4,7.78);lamp(5.39,12.03);lamp(5.34,-13.25);
  finish('Peach Street · crossing and kerbs',185);
  gates(m,mat,rail);
  finish('Peach Street · car park gates',130);
  gardens(T,m,mat,{patch,border,bollard,lamp,bin,grass,run});
  finish('Peach Street · terrace and gardens',188);
  northEntrance(T,m,mat,{rail,bollard,patch,print});
  finish('Chadwick · north entrance and parking aisle',205);
  buildings.mathsParkingFloor=gardenStreet(T,m,mat,{patch,lamp,bin,grass,run});
  return root;
}

// Staggered arms across both lanes. Walkers can use the paths beyond the fences.
function gates({box,local,obstacle,post,slab,face,rod,barrierArm},mat,rail){
  const island=[[-.63,-3.21],[-.41,-3.43],[.41,-3.43],[.63,-3.21],
    [.63,3.21],[.41,3.43],[-.41,3.43],[-.63,3.21]];
  const centre=1.19,along=19.08;
  local(centre,along,0,()=>{
    slab(island,.158,.16,0xb9b8b2);
    obstacle(0,0,1.26,6.86,.16);
  });
  for(const s of [-1,1])local(centre,along,s>0?0:pi,()=>{
    const length=s===1?3.84:3.83,z=.91;
    box(0,.755,z,.64,1.235,.71,black);
    box(0,.77,z,.674,1.133,.51,0x555c61);
    box(0,1.398,z,.715,.102,.802,0xb8bdbe);
    box(0,1.321,z,.695,.046,.764,s===1?0x609ade:0x91d26c);
    box(.34,.986,z,.115,.16,.25,0xe9a64b);
    local(.34,z,0,()=>barrierArm(.99,length,0,box=>{
      box(length/2,0,0,length,.104,.083,cream);
      for(let i=0;i<8;i++)box(.22+i*(length-.33)/8,0,0,.24,.076,.085,0xdb4846);
    }));
    box(length+.34,.523,z,.108,1.02,.119,black);
    obstacle(length+.34,z,.108,.119,1.04);
    obstacle(0,z,.71,.76,1.44);
    for(const x of [-.14,.14]){
      rod(x,.213,2.36,x,.915,2.36,.061,0x525a60);
      box(x,.426,2.36,.132,.145,.135,yellow);
    }
    box(0,.714,1.71,.45,1.19,.498,0x494e51);
    box(0,1.332,1.71,.49,.065,.546,pale);
    box(.237,1.081,1.71,.042,.293,.309,black);
    box(.268,1.135,1.71,.023,.071,.214,0xa6c8d4);
    box(.264,.991,1.71,.024,.032,.174,yellow);
    obstacle(0,1.71,.5,.55,1.35);
    // Blue and green strips distinguish the two card readers.
    const col=s>0?0x74ba78:0x5797d9;
    box(0,1.278,1.965,.455,.026,.021,col);
    box(0,1.047,1.963,.22,.249,.025,black);
    box(0,1.053,1.982,.153,.071,.022,0xa2c2c6);
    post(.307,.492,1.956,.069,.769,black);
    box(.303,.873,1.956,.147,.074,.151,0xe9a653);
  });
  const rails=[[[-3.37,17.57],[-3.37,30.76]],[[3.05,9.29],[5.69,18.16]],[[5.69,18.16],[5.69,19.08]],
    [[5.69,20.74],[5.69,25.85]],[[5.69,25.85],[5.07,27.73]]];
  for(const [a,b] of rails)rail(a,b);
  for(const [a,b] of rails.slice(1))local(...a,line(a,b).angle,()=>{
    const len=line(a,b).len;
    box(len/2,.072,0,len,.144,.226,pale);
  });
  local(-4.56,22.64,pi*.6,()=>{
    post(0,1.85,0,.045,3.7,steel);
    box(0,3.36,.09,1.05,1.72,.09,0x707676);
    face(0,3.36,.14,1.02,1.69,mat.art.warning);
    obstacle(0,0,.14,.14,4);
  });
}

function gardens(T,m,mat,{patch,border,bollard,lamp,bin,grass,run}){
  const {box,solid,post,rod,local,obstacle,sit,slab,face}=m;
  const {flags,chip,brick}=mat,r=rng(14271121);
  const sphere=new T.IcosahedronGeometry(1,0);
  function shrubs(x,z,rx,rz,h,count){
    for(let i=0;i<count;i++){
      const a=i*2.4,s=Math.sqrt(i/count),u=x+rx*s*Math.cos(a),v=z+rz*s*Math.sin(a);
      const height=h*(.66+.37*r())*(1-.29*s);
      solid(sphere,u,height*.53+.086,v,.42+r()*.37,height*.61,.49+r()*.27,
        [0x88ac4e,0x627f32,0x57803c,0x769c49,0x9ca64f][i%5],mat.shrub);
    }
  }
  function tussock(x,z,h){
    for(let j=0;j<16;j++){
      const t=j*2.4,d=h*(.24+r()*.44);
      rod(x,.22,z,x+Math.sin(t)*d,h*(1.27+r()*.33)-d,z+Math.cos(t)*d,.021,j%3?0xaaa060:0xc3ac6a);
    }
  }
  function seat(a,b,wood=false){
    run(a,b,width=>{
      if(wood){
        for(const s of [-1,1]){
          const x=s*width*.363;
          for(let k=0;k<8;k++){
            const p=j=>[x,.079+.381*Math.sin(j*pi/8),.405*Math.cos(j*pi/8)];
            rod(...p(k),...p(k+1),.062,0x2d493e);
          }
          rod(x,.38,.229,x,.95,.367,.045,black);
        }
        for(let i=0;i<6;i++)box(0,.49,-.236+i*.092,width,.066,.084,0x896046,mat.timber);
        for(let i=0;i<4;i++)box(0,.611+i*.106,.302+.021*i,width,.09,.065,0x956748,mat.timber);
        obstacle(0,0,width,.64,.94);
      }else{
        box(0,.101,0,width-.126,.202,.481,0x98938c);
        box(0,.287,0,width,.405,.615,0xd1c9ba);
        box(0,.492,0,width-.022,.025,.589,0xe1dbd0);
        const n=Math.round(width/1.42);
        for(let j=1;j<n;j++)box((j/n-.5)*width,.301,0,.012,.411,.62,0x968d81);
        obstacle(0,0,width,.61,.505);
      }
      sit(0,wood?.523:.505,-.036,width-.05,0);
    });
  }
  // The diagonal footway to the Alsop bridge widens into a fan of grey setts.
  patch([[-4.67,11.6],[-4.82,6.48],[-5.09,-7.29],[-4.13,-7.46],[-4.09,8.48],
    [-3.54,10.6]],.036,flags,0xc7c9cf);
  patch([[-15.99,12.1],[-13,7.91],[-4.64,6.71],[-4.62,10.95],[-5.54,11.73]],.037,flags,0xe2e4eb);
  // Low planted wedge under the three arched pub windows.
  const bed=[[-12.56,-8.15],[-5.08,-7.22],[-5.46,-4.96],[-8.89,-3.52],[-11.77,-5.99]];
  slab(bed,.148,.731,0x908776);patch(bed,.156,grass);
  border(bed,.204,.124,0xb5afa0);
  for(let j=0;j<bed.length;j++)run(bed[j],bed[(j+1)%bed.length],w=>obstacle(0,0,w,.12,.4,-.56));
  shrubs(-8.06,-5.77,2.65,1.45,.69,41);
  shrubs(-10.81,-6.9,1.38,.57,.54,12);
  for(const x of [-8.61,-7.46,-5.98])tussock(x,-5.92,.86);
  bin(-15.75,8.84);
  local(-16.11,9.83,pi/2,()=>{
    box(0,1.58,.01,1.19,.844,.087,0x244d77);
    box(0,1.777,.072,1.16,.275,.053,0xaa3733);
    m.label('NO PARKING',0,1.779,.119,.986,.168,cream,false);
    m.label('Keep access clear',0,1.447,.126,.954,.148,cream,false);
  });
  patch([[5.28,-9.48],[21.36,-6.04],[22.83,-12.08],[37.83,-10.42],[36.5,-2.85],
    [68.33,3.97],[67.23,12.59],[52.18,9.66],[27,9.38],[26.82,15.86],[52.31,21.23],
    [52.6,27.72],[7,front],[7,10.65],[5.36,8.71]],.031,flags,0xe4e1dc);
  patch([[5.33,-3.18],[12.8,-2.39],[36.66,-2.82],[67.9,4.15],[67.32,10.49],
    [36.71,2.46],[20.7,2.41],[5.32,4.46]],.034,flags,0xf1f1ed);
  patch([[12.43,4.77],[18.76,2.61],[26.71,18.79],[39.58,20.93],[39.37,24.75],
    [21.62,23.49]],.037,flags,0xfde2c9);
  patch([[39.58,20.93],[57.98,24.06],[57.04,27.29],[39.37,24.75]],.038,flags,0xbabec0);
  // The raised beds run along the cutting and the gated residents' court.
  const beds=[[[14.84,-5.27],[20.29,-4.16],[20.4,-2.71],[15.13,-.81],[14.49,-3.02]],
    [[28.79,-6.9],[35.78,-5.94],[36.46,-2.94],[29.33,-2.87],[28.4,-4.41]],
    [[19.82,4],[24.62,2.83],[57.9,9.57],[56.24,21.4],[52.28,21.21],[52.17,9.64],[22.16,9.18]]];
  for(const p of beds){border(p,.136,.132,0xbcb7a9);patch(p,.107,grass,0x9ebf85)}
  for(const [x,z,rx,rz,h] of [[16.8,-3.66,2.01,1.21,1.16],[31.92,-4.61,3.15,1.06,1.32],
    [24.04,6.13,2.47,2.14,1.19],[29.44,6.45,4.93,1.78,1.48],[37.36,7.52,4.03,1.01,1.13],
    [54.19,14.43,1.61,4.69,1.21]])shrubs(x,z,rx,rz,h,32);
  for(const [x,z,w,d] of [[17,-3.51,4.33,1.99],[32.26,-4.64,6.22,1.92],[24.5,6.86,4.29,4],
    [30.8,7.09,8.6,3.58],[38.26,8.5,6.3,1.44],[53.79,14.48,2.78,9.13]])obstacle(x,z,w,d,1.3);
  for(const [x,z] of [[20.92,4.86],[21.42,5.59],[22.52,4.14],[25.41,3.63],[29.1,-3.81],[14.8,-3.11],[24.32,8.51]])tussock(x,z,.99);
  // The two offset sign frames face the crossing on Crown Place's brick return.
  local(6.582,-8.933,-.2323,()=>{
    box(10.04,2.339,.086,7.41,4.492,.166,0x253a60);
    face(10.04,2.339,.177,7.396,4.481,mat.art.crown);
    box(5.18,2.384,.043,2.206,4.634,.081,0xaca99f);
    for(const s of [-1,1]){
      box(5.18+s*.47,1.3,.103,.924,2.56,.072,0xaaa8a5);
      box(5.18+s*.068,1.199,.192,.039,.47,.089,steel);
      for(let j=0;j<18;j++)box(5.18+s*.47,.156+j*.121,.143,.827,.025,.038,0x878783);
    }
  });
  local(8.85,-6.43,0,()=>{
    box(0,.063,0,1.24,.125,1.31,0x978977);
    rod(0,.11,0,.06,2.6,0,.109,0x856649);
    for(let j=0;j<40;j++){
      const a=j*2.4,d=.56+r()*.5;
      const x=d*Math.sin(a),z=d*Math.cos(a),h=3.47-1.26*d+.52*r();
      rod(.06,2.36,0,x*.71,h+.25,z*.71,.036,0x61773b);
      rod(x*.71,h+.25,z*.71,x,h,z,.027,j%3?0x72864a:0x927c4b);
    }
    obstacle(0,0,.22,.22,2.61);
  });
  local(25.84,-8.14,-.224,()=>{
    for(let i=0;i<=5;i++)box(-4.74+1.89*i,1.13,0,.085,2.26,.105,steel);
    for(let i=0;i<=69;i++)box(-4.74+i*.137,1.13,0,.018,2.17,.024,steel);
    for(let k=0;k<=12;k++)box(0,.083+.179*k,0,9.5,k%12?.024:.085,.052,steel);
    obstacle(0,0,9.51,.13,2.26);
  });
  // Stone seats face the paths and the slatted bench faces the entrance walk.
  seat([20.05,4.21],[21.98,8.87]);seat([25.24,3.18],[29.59,4.07]);
  lamp(21.27,-5.29,4.9);lamp(24.09,-6.76);lamp(14.21,10.23);lamp(48,6.4);
  const lawn=[[7,27.74],[7.27,11.62],[10.49,10.36],[16.1,22.23],[19.78,20.64],[22.51,23.99],
    [25.41,24.26],[25.35,27.77]];
  patch(lawn,.044,grass,0xd4e5c6);
  patch([[7.27,11.62],[10.49,10.36],[15.97,22.12],[7.09,24.21]],.071,chip,0xe9dedd);
  patch([[5.79,18.1],[7.31,11.43],[7.02,27.77],[5.32,27.77],[5.77,26.18]],.048,mat.asphalt);
  // Continue the planted strip beyond the last railing, then return it
  // around the head of the parking row. Leave the cycle apron open.
  for(const island of [kioskBed,hubVerge]){
    patch(island,.073,grass,0xd9e7c6);
    border(island,.113,.124,0xbdb7a7);
  }
  lamp(65.83,27.14,5.68);
  lamp(52.81,47.97,5.34);
  for(const [x,z] of [[65.86,30.67],[66.56,30.61]]){
    box(x,.077,z,.52,.041,.56,0xa29e8e);
    box(x,.097,z,.422,.016,.471,0x706e62);
  }
  shrubs(41.59,26.61,2.95,.58,.64,24);
  shrubs(49.96,27.11,2.82,.24,.52,16);
  shrubs(54.94,28.49,1.21,.94,.82,21);
  shrubs(54.86,30.97,.95,.86,.62,17);
  for(const x of [42.35,44.16,51.27,54.72])tussock(x,27.15,.59);
  obstacle(41.59,26.64,5.9,1.13,.68);
  obstacle(50,27.15,5.56,.74,.53);
  obstacle(54.98,29.7,2.52,4.56,.82);
  seat([11.86,13.51],[15.82,22.01]);seat([16.39,22.32],[19.73,21.08],true);
  bin(11.19,11.55);bollard(23.11,25.15);bollard(23.97,25.22);
  // The verge wraps around the last parking bay, leaving the route
  // beside Stephenson open on the south side of the lecture theatres.
  const verge=[[5.18,59.5],[7.14,57.69],[15.1,57.52],[14.96,60.85],[8.03,61.12],[7.86,71.72],[5.18,71.72]];
  patch(verge,.069,grass,0xc2d496);
  border(verge,.095,.106,0xbfbba9);
  shrubs(10.88,59.15,3.93,1.25,1.14,38);
  shrubs(6.58,65.87,1.01,5.86,1.1,51);
  obstacle(10.88,59.15,7.79,2.5,1.04);
  obstacle(6.58,65.87,2.02,11.52,.96);
  // The masonry surrounds an open railway cutting with steel cross-members.
  for(let i=0;i<cutting.length;i++)run(cutting[i],cutting[(i+1)%cutting.length],w=>{
    box(0,-2.1,0,w+.25,8.16,.374,0x514342,brick);
    box(0,2.015,0,w+.31,.123,.438,0x3e3734);
    for(let j=1;j<w/4.1;j++)box(-w/2+j*4.1,-2,0,.48,7.98,.559,0x423b3c,brick);
    obstacle(0,0,w+.29,.49,2.11,-6.2);
  });
  slab(cutting,-5.97,.16,0x403833);
  for(let j=0;j<4;j++){
    const x=32.19+5.19*j,d=6.97+(x-27)*.19;
    box(x,1.61,9.1+d/2,.42,.6,d,0x8a7e6a);
    box(x,1.938,9.1+d/2,.57,.088,d,0xb5aa91);
  }
  for(const [z,slope] of [[11.2,.123],[14.03,.201]])local(27,z,-slope,()=>{
    for(let i=0;i<38;i++)box(.33+i*.68,-5.884,0,.216,.151,2.46,0x534942);
    for(const s of [-1,1])box(12.81,-5.74,s*.7175,25.62,.157,.103,steel);
  });
}
