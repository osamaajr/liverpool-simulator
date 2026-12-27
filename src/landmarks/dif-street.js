import {wheelchair} from './dover-surfaces.js';
import {along} from './dover-plan.js';
import {bayPoint as p,difBays,accessibleBays,verge} from './waterhouse-plan.js';

// From the western junction to the pedestrian crossing. The marked
// transfer strips face the road, the wheel stops face the building.
export function difStreet(m,paving,heightAt){
  const {fill,strip,mark,edge,flags,tar,pavers,setts}=paving;
  const {matrix,box,post,obstacle}=m;
  const ochre=0xe9bd49,iron=0x292b2e,white=0xeae8db;
  const rect=(a,b,c,d)=>[p(a,b),p(c,b),p(c,d),p(a,d)];
  const paint=(a,b,c,d,t=ochre,w=.077,y=.049)=>mark(p(a,b),p(c,d),w,t,y);
  function wheel(x,z){
    paint(x-.87,z,x+.87,z,iron,.204,.054);
    for(const t of [-.642,0,.642])paint(x+t-.123,z,x+t+.123,z,white,.152,.061);
  }
  const {start,pitch,count}=difBays,end=start+count*pitch;
  fill(rect(-105,3,-41.34,10.69),pavers,.026,0xe4e3df);
  fill(rect(start,3,end,7.56),tar,.032,0xf1eeec);
  edge([p(start,7.56),p(end,7.56),p(end,3)],.153,.057);
  for(let j=0;j<=count;j++){
    const x=start+j*pitch;
    paint(x,3.04,x,7.43,white);
    if(j<count)wheel(x+pitch/2,7.083);
  }
  const [l,t,r,d]=verge;
  edge([p(l,t),p(l,d),p(r,d),p(r,t)],.142,.054);
  strip(p(l,8.29),p(-83.13,8.29),.137,flags,.043);
  strip(p(-83.12,8.29),p(-73.61,8.29),.134,flags,.044);
  edge([along(-105,3.04),p(r,3.04)]);
  for(const z of [2.67,2.848])paint(-105,z,r,z);
  function grid(a,b,c,d,pitch=1.21){
    fill(rect(a,b,c,d),tar,.038,0xe8e5df);
    for(const x of [a,c])paint(x,b,x,d);
    for(const z of [b,d])paint(a,z,c,z);
    for(let j=b-c+a+pitch*.5;j<d;j+=pitch){
      const x=Math.max(0,b-j),X=Math.min(c-a,d-j);
      paint(a+x,j+x,a+X,j+X);paint(c-x,j+x,c-X,j+X);
    }
  }
  grid(-82.08,3.12,-78.56,7.59,1.87);
  // The central two accessible spaces share the chevrons between them.
  for(const [j,x] of accessibleBays.entries()){
    const u=x-1.225,v=x+1.225;
    fill(rect(u,4.04,v,8.04),tar,.036);
    for(const s of [u,v])paint(s,4.04,s,8.04);
    for(const z of [4.04,8.04])paint(u,z,v,z);
    grid(u,2.87,v,4.04);
    if(j!==1){
      grid(v,2.87,v+1.3,4.04);
      grid(v,4.04,v+1.3,8.04);
    }
    wheel(x,7.702);
    wheelchair(mark,(u,v)=>p(x+u,5.88+v),ochre);
  }
  for(const x of [-83.47,-77.14]){
    const [X,Z]=p(x,3.07),h=heightAt(X,Z);
    matrix.makeRotationY(-.089).setPosition(X,h,Z);
    post(0,2.77,0,.057,5.54,iron);
    post(0,.601,0,.107,1.21,iron);
    for(const y of [.11,1.21,5.42])post(0,y,0,.12,.08,iron);
    for(let j=0;j<10;j++){
      const arc=i=>[-.593*(1-Math.cos(Math.PI*i/10)),5.46+.64*Math.sin(Math.PI*i/10),0];
      m.rod(...arc(j),...arc(j+1),.034,iron);
    }
    post(-1.185,5.41,0,.145,.234,iron);post(-1.185,5.27,0,.342,.099,iron);
    post(-1.185,5.134,0,.21,.187,0xfbf5e1);
    obstacle(0,0,.212,.212,h+5.49,h-.09);
  }
  matrix.identity();
  // Inset traffic tables, one just before each end of the car row.
  for(const x of [-83.08,-54.47]){
    strip(p(x,-2.97),p(x,2.98),1.37,setts,.035,0x948f8a);
    for(const s of [-1,1])for(const v of [-1.92,-.68,.68,1.92]){
      if(s*v<0)continue;
      fill([p(x+s*.635,v-.39),p(x+s*.635,v+.39),p(x+s*.033,v)],paving.paint,.048,white);
    }
  }
  for(const [x,z] of [[-100,2.67],[-86,-2.63],[-64.14,2.67],[-51.64,-2.63],[-41.92,2.72]]){
    paint(x-.233,z,x+.233,z,iron,.392,.051);
    for(let j=-3;j<=3;j++)paint(x+.056*j,z-.173,x+.056*j,z+.173,0x645e55,.026,.06);
  }
  // Two short stainless posts protect the doors. Several shorter ones
  // mark the grass on the return towards Brownlow Street.
  for(const [x,z] of [[-81.92,7.59],[-78.69,7.59],...Array.from({length:7},(_,j)=>[-103.94+j*1.79,3.62])]){
    const [X,Z]=p(x,z),h=heightAt(X,Z);
    matrix.makeRotationY(-.089).setPosition(X,h,Z);
    const H=z>6?1.016:.738;
    post(0,H/2,0,.079,H,0xa6a4a1);post(0,H+.016,0,.082,.041,0xe2dfd9);
    box(.055,H*.51,-.053,.018,H-.04,.02,0xdee1de);
    obstacle(0,0,.161,.161,h+H,h-.1);
  }
  matrix.identity();
  m.finish('Dover Street · robotics lab, bays and lights',151);
}
