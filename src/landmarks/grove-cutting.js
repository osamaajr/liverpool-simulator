import {line} from './exterior.js';
import {cutting} from './grove-court-plan.js';
import {practiceCourt} from './practice-court.js';

const grey=0x78797c,iron=0x393d40;

// The pavement at the bus stop continues behind the shelter and
// divides into the approach to the practice and the walk by the railway.
export function groveCutting(T,m,mat,surfaces){
  const {patch,strip,flags,turf}=surfaces;
  const {local,box,rod,obstacle,slab,finish}=m;
  patch([[364.43,107.83],[369.43,107.79],[367.38,145.08],[367.51,150.97],
    [364.08,168.99],[359.39,221],[356.19,221],[360.11,160.8]],.0354,flags,0xddd9d3);
  patch([[367.55,111.73],[396.06,121.86],[407.46,119.78],[422.3,118.17],[440.77,151.38],
    [424.62,167.36],[401.81,155.05],[366.58,144.46]],.044,turf,0xbad39a);
  patch([[402.32,152.84],[445,157],[448.9,193],[364.15,195],[364.27,166.41],
    [396.29,175.49]],.0366,turf,0xbdd197);
  strip([410.72,155.31],[407.13,201.78],2.03,.057,0xbabbb7,flags);
  practiceCourt(T,m,mat,surfaces);
  // Cut through the same terrain sheet as the Peach Street tunnel opening.
  // The track bed sits below grade, between sandstone retaining walls.
  slab(cutting,-6.11,.23,0x403c3c);
  const stone=[0x915b50,0x865544,0x965f50,0x805245,0x875a4b];
  cutting.forEach((a,i)=>{
    const f=line(a,cutting[(i+1)%4]),w=f.len;
    local(...a,f.angle,()=>{
      box(w/2,-2.93,0,w+.47,6.71,.58,0x5b4943,mat.brick);
      box(w/2,1.17,0,w+.441,2.41,.51,0x6e4f43);
      for(let j=0;j<6;j++){
        const n=Math.ceil(w/1.56)+(j%2),span=w/n;
        for(let k=0;k<n;k++)box((k+.5)*span,.224+j*.391,0,span-.016,.377,.55,stone[(j*7+k*3)%5]);
      }
      box(w/2,2.433,0,w+.63,.169,.69,0x78584a);
      box(w/2,2.539,0,w+.61,.069,.662,0x574238);
      for(let j=0;j<w;j+=4.54)box(j,-1.951,0,.463,8.74,.704,0x724b40,mat.brick);
      obstacle(w/2,0,w+.49,.618,2.581,-6.4);
    });
  });
  const tracks=line(...cutting.slice(0,2));
  local(...cutting[0],tracks.angle,()=>{
    for(const x of [2,16.62,31.78]){
      for(const z of [1.61,18.73])box(x,-2.41,z,.171,7.41,.166,grey);
      box(x,.99,10.13,.191,.207,17.32,grey);
    }
    for(const z of [4.28,8.21,12.13,16.06]){
      for(let k=0;k<50;k++)box(.64+k*.68,-6.026,z,.216,.179,2.547,0x574a44);
      for(const s of [-1,1])box(17.332,-5.891,z+s*.7175,34.52,.144,.102,0x98948b);
      rod(.15,-.38,z,34.42,-.38,z,.019,iron);
      for(const x of [2,16.62,31.78])rod(x,.981,z-.239,x,-.396,z,.042,iron);
    }
  });
  finish('Grove Street · sandstone walls and open railway cutting',255);
}
