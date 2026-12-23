import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';
import {line} from './exterior.js';
import {hart} from './mount-pleasant.js';
import {vehicle} from '../parking.js';
import {streetPoint as roadPoint} from './pleasant-road.js';
import {surface} from '../garden.js';

// Front row stations face the building across the service lane. The
// accessible bays are 2.50 × 4.50 m, with the transfer strips shared.
const bays=[5.08,7.62,10.16,14.11,17.71,21.31];
const gate=[13.62,126.05];
export const hartTrees=[-18,135.2,-24.2,132.1,-28.8,127.7,-19.8,148.7,
  -13.5,153.3,-10.2,158.9,-6.4,154.23,-3.1,156.11,-32.2,167.4,-52.4,181.8,-57.3,194.2];

export function hartCourt(T,m,materials){
  const {orient,local,box,post,rod,obstacle,finish,solid,slab}=m;
  const {paint,brick}=materials;
  const ivory=0xe7e4ce,gold=0xe9bf44,charcoal=0x323639,steel=0xadb5b5,pi=Math.PI;
  orient(hart);
  slab([[3.26,5.44],[25.85,5.44],[27.6,10],[24.12,16.72],[3.26,16.72]],.043,.07,0x676862);
  const cars=[];
  for(const [i,x] of bays.entries()){
    const disabled=i>=3,w=disabled?2.5:2.54,colour=disabled?gold:ivory;
    for(const s of [-1,1]){
      if(i>0&&!disabled&&s<0)continue;
      box(x+s*w/2,.05,14.01,.068,.009,4.5,colour);
    }
    box(x,.05,16.26,w,.009,.068,colour);
    if(disabled)local(x,13.14,0,()=>{
      // Painted wheelchair stencil on the lane side.
      for(let k=0;k<12;k++){
        const a=k*.39,b=a+.39;
        rod(.19+.41*Math.cos(a),.062,.17+.41*Math.sin(a),
          .19+.41*Math.cos(b),.062,.17+.41*Math.sin(b),.032,gold);
      }
      post(.01,.056,-.49,.112,.009,gold);
      for(const [a,b,c,d] of [[.01,-.34,.12,.1],[.12,.1,-.3,.1],[-.3,.1,-.51,.53],[-.51,.53,-.63,.48],[.05,-.1,-.21,-.1]])
        rod(a,.062,b,c,.062,d,.034,gold);
    });
    if(i===0||i===2||i===3)local(x,14.01,i===2?-pi/2:pi/2,()=>{
      const car=vehicle(T,paint,[0x455465,0xe5e6dd,0x9b9ca3][cars.length],i%3);
      cars.push(car.translate(0,.044,0).applyMatrix4(m.matrix));
      obstacle(0,0,i===2?4.47:3.95,1.84,1.68);
    });
  }
  const parked=new T.Mesh(mergeGeometries(cars),paint);
  parked.name='Hart · staff parking';
  parked.userData.limit=140;
  m.root.add(parked);
  for(const x of [12.31,15.91,19.51,23.11]){
    for(let j=0;j<7;j++)rod(x-.5,.058,11.81+j*.58,x+.5,.058,12.56+j*.58,.031,gold);
    for(const s of [-1,1])box(x+s*.55,.05,14.01,.068,.009,4.5,gold);
  }
  // The mapped gate spans the 6.10 m driveway in streets.js. Align
  // its arm with the street and continue the two kerbs up to the pivot.
  orient(line(gate,roadPoint(45.45,0)));
  for(const side of [-1,1]){
    box(.485,.096,side*3.052,1.01,.152,.158,0xbab4a7);
    for(const d of [2.63,2.84])box(.265,.059,d*side,.52,.01,.073,gold);
  }
  box(0,.68,2.82,.49,1.29,.438,charcoal);
  box(0,1.358,2.82,.504,.16,.469,0x55575a);
  box(.231,1.048,2.82,.08,.258,.27,0x1d2427);
  box(.28,1.09,2.82,.029,.066,.161,0x92cf98);
  box(0,1.187,-.05,.11,.13,5.86,ivory);
  for(let i=0;i<10;i++)box(0,1.187,2.37-i*.535,.116,.122,.275,0xd83e31);
  post(0,.55,-2.824,.068,1.074,steel);
  obstacle(0,-.05,.22,5.86,1.27);
  obstacle(0,2.82,.5,.46,1.46);
  for(const s of [-1,1])for(const x of [1.13,2.82,4.51]){
    const z=s*3.69;
    post(x,.562,z,.068,1.083,steel);
    post(x,.934,z,.072,.072,ivory);
    obstacle(x,z,.14,.14,1.1);
  }
  finish('Hart · permit bays, lift gate and return lane',165);

  // Lawn and walk share their edges with the mapped drive and the
  // diagonal route between the cathedral precinct and the bus stop.
  const lawn=surface(true);
  lawn.userData.uv=true;lawn.vertexColors=true;
  function grass(points){
    const shape=new T.Shape(points.map(([x,z])=>new T.Vector2(x,-z)));
    solid(new T.ShapeGeometry(shape).rotateX(-pi/2),0,.036,0,1,1,1,0xcad7ab,lawn);
  }
  m.matrix.identity();
  grass([hart.xy(3.26,16.72),hart.xy(24.12,16.72),roadPoint(51.1,7.2),
    roadPoint(72,7.2),[-12.42,142.54],[-10.59,136.25]]);
  grass([[-36,111],[-31.3,104.6],[-12.43,134.22],[-15.51,144.3],
    roadPoint(75.2,7.2),roadPoint(110,7.2),[-18.56,186.9],[-12.95,164.26],
    [-23.78,160.23],[-28.31,173.46],[-40.35,169.72],[-52,165.4]]);
  const walks=[roadPoint(72.65,7.8),[-13.9,143.4],[-11.1,133.6],[-30.2,103.2],[-39,100]];
  for(let i=1;i<walks.length;i++){
    const way=line(walks[i-1],walks[i]);
    orient(way);
    box(way.len/2,.016,0,way.len+1.7,.05+i*.001,2.56,0xb9ab93);
    for(const s of [-1,1])box(way.len/2,.04,s*1.24,way.len,.038,.083,0xb8b1a1);
  }
  orient(hart);
  box(13.69,.092,16.79,20.85,.122,.157,0xb1aba0);
  for(let i=0;i<17;i++)box(3.65+i*1.22,.155,16.79,.016,.007,.159,0x736d66);
  // Low capped boundary of the cathedral gardens, with a break for
  // the path. The first bay folds back along the footpath.
  for(const [a,b] of [[[-14.77,145.26],[-2.4,149.69]],[[-2.4,149.69],roadPoint(76.1,7.62)],
      [roadPoint(76.1,7.62),roadPoint(108,7.62)],[[-14.77,145.26],[-32.6,139.32]]]){
    const f=line(a,b);
    orient(f);
    box(f.len/2,.253,0,f.len+.08,.5,.326,0x966f59,brick);
    box(f.len/2,.552,0,f.len+.11,.097,.401,0xc5baa7);
    obstacle(f.len/2,0,f.len,.39,1.36);
    const n=Math.ceil(f.len/2.4);
    for(let i=0;i<n;i++)post(f.len*i/n,.96,0,.038,.82,charcoal);
    for(const h of [.759,1.33])box(f.len/2,h,0,f.len,.041,.039,charcoal);
    const pickets=Math.round(f.len/.154);
    for(let i=0;i<pickets;i++)box((i+.5)*f.len/pickets,1.04,0,.018,.64,.018,charcoal);
  }
  finish('Hart · cathedral verge and precinct walk',173);
}
