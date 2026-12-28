import {mathsParking} from './maths-parking.js';
import {mouths} from './maths-parking-plan.js';
import {rng} from '../geom.js';
import {gardenWalk,gardenSide} from './xjtlu.js';
import {southPeach,vergeTrees,fromPeach} from './peach-plan.js';

// Station 0 is the east end of the asphalt path behind the tennis courts.
export function gardenStreet(T,m,mat,{patch,lamp,bin,grass,run}){
  const {solid,box,finish}=m;
  const {flags,asphalt,chip,shrub}=mat;
  const random=rng(1434394746);
  const rect=(l,r,a,b)=>[[l,a],[r,a],[r,b],[l,b]];
  m.orient(southPeach);

  // Keep the eastern pavement tight to the changing depth of the lab wings.
  // The narrow strip widens at each equipment yard. The final kerbs align
  // with the entrance to Car Park 13.5, on a slightly different bearing.
  patch([[3.56,-57.6],[7.6,-57.6],[7.1,-45.7],[17.8,-45.7],[17.8,-35.02],
    [7.24,-35.02],[7,-22.8],[16.45,-22.8],[16.45,-12.31],[6.75,-12.31],
    [5.8,42.75],[2.52,42.75],[2.34,26],[2.34,-49]],.038,flags,0xe9e6df);
  for(const [a,b] of [[-45.25,-35.7],[-22.53,-12.94]]){
    patch(rect(5.02,16.1,a,b),.042,asphalt,0xe8e4e2);
    for(const x of [4.89,5.09])box(x,.047,(a+b)/2,.043,.016,b-a,0x847b6e);
  }
  patch([[-2,-57.61],[3.56,-57.61],[2.34,-49],[2.34,26],[2.55,40.86],
    [-1.91,40.87],[-2.26,31.6],[-2.26,-50]],.041,asphalt,0xd0ced0);
  patch([[-5.89,-57.52],[-2,-57.52],[-2.26,-50],[-2.26,-44.15],[-5.89,-44.15]],.039,flags,0xf3eee6);
  // West driveways serve the small car park north of the padel courts.
  for(const z of mouths){
    patch([[-7.1,z-2.24],[-3.27,z-2.24],[-2.2,z-3.42],[-2.2,z+3.42],
      [-3.27,z+2.24],[-7.1,z+2.24]],.043,asphalt,0xd6d5d5);
  }
  // Grass on the west side replaces the automatic second pavement. Keep
  // the turf behind both kerbs and out of the two pedestrian connections.
  const west=[[-4.08,-38.3,-27.07],[-10.3,-22.55,-4.81],[-7.06,-4.81,-1.28],
    [-7.12,1.14,28.96]];
  for(const [x,a,b] of west)patch([[x,a],[-2.23,a],[-2.23,b],[x-(b-a)*.006,b]],.031,grass,0xf1f0dc);
  patch([[-8.28,30.94],[-2.1,30.94],[-1.86,40.72],[-2.34,64.1],[-5.02,65.47],
    [-5.07,69.42],[-18.63,68.3],[-14.62,54.81],[-17.55,45.01],[-15.34,32.41]],.029,grass,0xe8ebd6);
  // Shared paved court from the studio doors to the garden. Match the
  // taper of the north wall and continue the paving around the east corner.
  patch([[-54.2,21.64],[-9.23,22.55],[-9.28,31.1],[-7.27,30.94],[-9.06,32.36],
    [-16.07,32.36],[-53.4,32.07]],.04,flags,0xfff4de);
  patch([[-16,31.78],[-12.69,32.36],[-15.14,45.05],[-12.45,54.91],[-16.5,68.06],
    [-19.25,67.9],[-15.02,54.9],[-18.17,45.03]],.039,flags,0xe2ddd1);

  // Use the actual tangent of each garden path for the cut, then flare
  // the last 40 cm to a flush dropped kerb instead of painting into traffic.
  function join(frame,half,side=false){
    const point=(u,v)=>fromPeach(...(side?frame.xy(frame.len+v,-1-u):frame.xy(frame.len+u,v)));
    const span=-2.27-point(0,0)[0];
    const a=point(0,-half),b=point(0,half),c=point(span-.43,-half),d=point(span-.43,half);
    const l=[-2.26,c[1]-.33],r=[-2.26,d[1]+.33];
    patch([a,c,l,r,d,b],.044,asphalt);
    for(const [p,q] of [[a,c],[c,l],[r,d],[d,b]])run(p,q,w=>box(0,.033,0,w+.023,.044,.09,0xaaa69c));
    run(l,r,w=>box(0,.033,0,w,.026,.165,0xb8b6ae));
    return [l[1],r[1]];
  }
  const north=join(gardenWalk,1.205),south=join(gardenSide,1,true);
  function kerb(a,b,side){
    run(a,b,w=>{
      const n=Math.ceil(w/.915),step=w/n;
      box(0,.034,0,w,.021,.169,0x817d74);
      box(0,.044,side*.21,w,.008,.25,0x565354);
      for(let i=0;i<n;i++)box((i+.5)*step-w/2,.047,0,step-.009,.045,.155,
        [0xb7b3a8,0xada89f,0xbbb7af,0xb0aca5][i%4]);
    });
  }
  for(const [a,b] of [[-50,-43.96],[-37.17,-28.2],[-21.43,north[0]],[north[1],south[0]]])
    kerb([-2.26,a],[-2.26,b],-1);
  kerb([-2,-57.51],[-2.26,-50],-1);
  kerb([-2.26,south[1]],[-1.91,40.81],-1);
  kerb([-1.91,40.81],[-2.33,63.67],-1);
  kerb([3.56,-57.51],[2.34,-49],1);
  kerb([2.34,-49],[2.34,26],1);
  kerb([2.34,26],[2.55,40.81],1);
  finish('Peach Street · pavilion junctions and lab footway',191);

  // Recessed covers, jointed gullies and the narrow drainage slot under
  // the studio overhang are set just above their respective surfaces.
  for(const z of [-47.9,-30.63,-18.29,-1.84,16.64,34.16]){
    for(const x of [-1.86,1.95]){
      box(x,.054,z,.36,.011,.55,0x393838);
      for(let j=0;j<10;j++)box(x,.063,z+(j-4.5)*.05,.329,.012,.023,0x696763);
    }
  }
  for(const [x,z] of [[3.68,-26],[.41,-11.18],[3.5,3.23],[-.63,20.72],[3.73,29.24],[-13.5,26.18]]){
    box(x,.047,z,.648,.013,.766,0x454444);
    box(x,.055,z,.582,.011,.705,0x686664);
    for(let k=0;k<6;k++)box(x,.063,z+(k-2.5)*.105,.5,.006,.018,0x545150);
  }
  run([-53.25,24.12],[-9.39,24.87],w=>{
    box(0,.046,0,w,.017,.123,0x8e8880);
    box(0,.056,0,w,.009,.038,0x444341);
  });
  for(const z of [-36,-8.88,10.15,32.58,52.3])lamp(-2.91,z,5.82);
  for(const z of [1.77,28.31]){
    box(-6.53,.034,z,1.15,.034,.94,0xa8a398);
    m.local(-6.51,z,-Math.PI/2,()=>bin(0,0));
  }
  finish('Peach Street · lighting and drainage',107);

  const tuft=new T.IcosahedronGeometry(1,0);
  for(const [x,z,w] of vergeTrees){
    const radius=Math.max(.55,w*.74);
    solid(new T.CircleGeometry(radius,18).rotateX(-Math.PI/2),x,.039,z,1,1,1.2,0x835f4f,chip);
    for(let i=0;i<23;i++){
      const a=2.4*i,r=radius*(.66+.39*random());
      const h=.09+.26*random();
      solid(tuft,x+Math.cos(a)*r,h*.56,z+Math.sin(a)*r*1.19,.18+random()*.13,h,.22+random()*.15,
        [0x6f893b,0x92a654,0x768d4c,0x5e7738][i%4],shrub);
    }
  }
  finish('Peach Street · planted tree bases',99);
  return mathsParking(T,m,mat,{patch,run,grass});
}
