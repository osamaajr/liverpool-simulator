import {rng} from '../geom.js';
import {doverSurfaces,wheelchair} from './dover-surfaces.js';
import {surfaces} from './surfaces.js';
import {libraryRear,lawn,court,libraryBays,parkingRows,stallWidth,stallDepth,skew} from './cohen-plan.js';

const pi=Math.PI,iron=0x32383c,steel=0x828787,cream=0xd9d6c8,yellow=0xe5c273;

// The lawn and the rear loading court share the survey line of the library.
// Keep the service strip below the flags running through the EEE passage.
export function cohenYard(T,m,mat){
  const {box,rod,obstacle,post,finish}=m;
  m.orient(libraryRear);
  const {fill,edge,mark,tar,stone,flags,setts}=doverSurfaces(T,m,surfaces(T),()=>0);
  const rect=(a,b,c,d)=>[[a,b],[c,b],[c,d],[a,d]];
  fill(court,tar,.023,0xe4e3df,0);
  fill([[.03,-38.47],[4.26,-38.47],[4.26,-.1],[.03,-.1]],stone,.045,0xccc7bd,0);
  fill([[3.88,-.12],[5.27,-.12],[5.98,19.84],[5.54,19.84]],flags,.039,0xc3bfb6,0);
  fill(rect(-10.4,-46.95,1.82,-38.4),setts,.038,0xbab6ac,0);
  // The site grass texture and the close-up blades read the same land
  // cover. Edge the lawn without drawing another contrasting lawn on top.
  const g=mat.canvas(256,256),r=rng(612);
  g.fillStyle='#83994f';g.fillRect(0,0,256,256);
  for(let i=0;i<17000;i++){
    g.fillStyle=i%2?'#384a2066':'#c9d78353';g.fillRect(r()*256,r()*256,1.6,2.24);
  }
  const turf=new T.MeshLambertMaterial({map:mat.texture(g),vertexColors:true});
  turf.map.userData.footing='grass';
  turf.userData.uv=true;turf.userData.metres=4;
  fill(lawn,turf,.018,0xffffff,0);
  edge(lawn.slice(1,5),.147,.052);
  edge([[-45.21,18.28],[-35.35,18.28],[-35.35,20.03]],.127,.052);
  edge([[4.19,-34.1],[4.19,-11.13]],.132,.053);
  for(const [u,z] of [[2.08,-9.69],[13.31,-23.42]]){
    box(u,.051,z,1.56,.057,1.51,0x5e5145);
    edge([...rect(u-.81,z-.78,u+.81,z+.78),[u-.81,z-.78]],.112,.089);
    for(const s of [-1,1])rod(u+s*.403,.065,z,u+s*.403,1.13,z,.038,0x806148);
    box(u,.96,z,.93,.086,.083,0x453934);
  }
  // The cross-hatching flares out by the north wing. Intersect the
  // diagonals with each horizontal section, keeping the lines continuous.
  const east=10.64;
  function hatch(left,top,bottom){
    for(const side of [-1,1])for(let i=-34;i<=30;i++){
      const intercept=i*2.86;
      const a=Math.max(left,side>0?top-intercept:intercept-bottom);
      const b=Math.min(east,side>0?bottom-intercept:intercept-top);
      if(b>a+.065)mark([a,side*a+intercept],[b,side*b+intercept],.086,yellow,.057);
    }
  }
  hatch(.65,-46.47,-33.83);hatch(4.28,-33.83,-8.41);
  const outline=[[4.28,-8.41],[4.28,-33.83],[.65,-33.83],[.65,-46.47],[east,-46.47],[east,-8.41],[4.28,-8.41]];
  for(let j=1;j<outline.length;j++)mark(outline[j-1],outline[j],.104,yellow,.06);
  for(const [x,z] of [[3.03,-28.84],[3.18,-22.39],[3.16,-18.64],[10.69,-4.77],[10.57,-2.05]]){
    post(x,.505,z,.077,.955,iron);
    post(x,.826,z,.079,.112,cream);
    obstacle(x,z,.16,.16,.98);
  }
  for(const [x,z] of [[6.62,-13.1],[8.88,-29.61],[2.89,-12.56],[9.53,-44.47],[25.57,-27.33],[31.19,-28.7]]){
    box(x,.061,z,.568,.014,.497,iron);
    for(let i=-3;i<=3;i++)box(x+.07*i,.074,z,.036,.022,.45,steel);
  }
  for(const {x,z,accessible} of libraryBays){
    const w=stallWidth/2,d=stallDepth/2;
    const paint=accessible?yellow:0xd3d0bb;
    const pitch=(u,v)=>[x+u,z+v-skew*u];
    for(const side of [-1,1])mark(pitch(side*w,-d),pitch(side*w,d),.062,paint,.047);
    mark(pitch(-w,d),pitch(w,d),.057,paint,.047);
    // Place the symbol in the transfer strip, visible beside parked cars.
    if(accessible)wheelchair(mark,(u,v)=>pitch(-w-(x-w-east)/2+.56*u,.56*v),yellow);
  }
  // Set each lamp base at a junction of four bays, clear of bumpers.
  for(const [row,i] of [[2,1.5],[2,7.5],[0,4.5],[0,11.5]]){
    const x=parkingRows[row].x+i*stallWidth;
    const z=parkingRows[row].z-stallDepth/2-skew*i*stallWidth;
    box(x,.153,z,.314,.281,.34,0x88837a);
    post(x,3.435,z,.068,6.72,0x484e4e);
    box(x,6.819,z,.295,.115,1.02,iron);
    box(x,6.758,z,.247,.037,.925,0xf5f1d7);
    obstacle(x,z,.22,.24,6.88);
  }
  finish('Harold Cohen Library · service lane and accessible bays',194);
  receivingArea(m,mat);
}

// Sheltered plant and bins in the notch between the turning area and
// the garden. Keep the route to Block B open to the east of the frame.
function receivingArea(m,mat){
  const {box,post,rod,obstacle,local,contact,finish}=m;
  const blue=0x315a75,zinc=0x9da3a0;
  for(const x of [3.29,7.12]){
    for(const z of [-7.02,-.85]){
      box(x,1.764,z,.164,3.48,.167,blue);
      box(x,.119,z,.376,.185,.36,steel);
      rod(x,2.67,z,x+(x<5?.711:-.711),3.41,z,.049,blue);
    }
    box(x,3.49,-3.93,.183,.183,6.36,blue);
  }
  for(const z of [-7.02,-.85])box(5.2,3.481,z,3.98,.213,.172,blue);
  for(const [x,z,w,d,h,tint] of [[4.27,-3.82,1.64,5.39,2.16,0xb7b29e],[6.08,-4.2,1.55,4.51,1.8,0x426689]]){
    box(x,.157,z,w,.206,d,iron);
    box(x,h/2+.096,z,w-.073,h-.16,d-.073,tint);
    box(x,h+.081,z,w+.09,.138,d+.113,zinc);
    for(const sign of [-1,1]){
      for(let j=0;j<9;j++)box(x+sign*w/2,h/2+.135,z+(j-4)*d/8,.066,h-.115,.107,tint);
      box(x,h/2+.132,z+sign*d/2,w-.13,h-.12,.092,tint);
      box(x,h*.6,z+sign*(d/2+.056),.494,.289,.035,cream);
    }
    for(let j=0;j<13;j++)box(x,h+.17,z+(j-6)*d/13,w-.023,.057,.071,tint);
  }
  obstacle(5.2,-3.93,4.05,6.44,3.6);
  // Long low lightwell and the short service landing against the east elevation.
  for(const [z,len] of [[-31.3,6.92],[-18.56,8.96],[-8.12,3.44]]){
    box(.87,.171,z,1.34,.288,len,0x434646);
    box(1.54,.315,z,.213,.596,len+.18,0x8c7563,mat.brick);
    box(1.54,.65,z,.29,.112,len+.22,0xaaa395);
    for(const s of [-1,1])box(.886,.314,z+s*len/2,1.412,.56,.19,0x8d7b6e);
    for(let j=0;j<=Math.ceil(len/1.42);j++)
      post(1.556,.954,z-len/2+j*len/Math.ceil(len/1.42),.036,.626,iron);
    for(const y of [.89,1.26])box(1.556,y,z,.061,.051,len+.179,iron);
    obstacle(.882,z,1.517,len+.236,1.27);
  }
  for(let i=0;i<4;i++){
    const x=.94,z=-38.95-i*1.36;
    box(x,.663,z,1.102,1.082,1.181,i===3?0x965b39:0x323f47);
    box(x,1.27,z,1.164,.157,1.232,i===3?0xda813a:0x222d34);
    box(x+.568,.83,z,.034,.201,.371,cream);
    for(const s of [-1,1])post(x+.392,.126,z+s*.427,.071,.19,iron);
    obstacle(x,z,1.159,1.212,1.39);
  }
  // The landing fits between the two long sections of railing.
  local(.275,-25.456,pi/2,()=>{
    for(let j=0;j<3;j++)box(0,.115+.091*j,.671-.152*j,2.29,.144,1.25-.31*j,0x968c80);
    contact(0,.059,1.3,2.6,.32);
    obstacle(0,.69,2.25,1.27,.38);
  });
  finish('Harold Cohen Library · loading bay and lightwells',144);
}
