import {line} from './exterior.js';
import {kerb,northEnd} from './crown-plan.js';
import {rossDoor,duncanDoor} from './life-plan.js';

// The door courts are part of Life Sciences. These are the two northern
// returns, the public pavement and the strip between the bays on Crown.
export const laboratoryIds=['w420089761','w250004872'];
const steel=0x9caaad,coal=0x393d42;
export function clinicalLabs(m,mat,buildings,heightAt,patch,bollard,sign,flags){
  const {box,rod,post,matrix,obstacle,orient}=m;
  const patchStrip=[[144.48,-190.6],[151.33,-188.41],[154.61,-187.43],[154.57,-179.43],
    [170.13,-156.5],[180.28,-138.94],[201.21,-109.21],[212.73,-94.6],
    [209.33,-91.63],...Array.from({length:104},(_,i)=>kerb(northEnd+103-i,1,2.74)),[144.81,-181.87]];
  patch(patchStrip,.022,0xfaf6ee,flags);
  patch([[153.91,-187.49],[193.77,-171.81],[204.63,-167.65],[215.44,-163.78],
    [240.18,-154.89],[264.08,-145.87],[268.85,-143.86],[268.55,-139.12],
    [240.12,-149.63],[237.77,-147.36],[218.15,-151.36],[214.73,-159.92]],.023,0xc3c1b7);
  // Planted strips on the long pavement outside the projecting labs.
  for(const d of [4,16.18]){
    const a=kerb(northEnd+d,1,2.98),b=kerb(northEnd+d+5.4,1,2.98);
    const f=line(a,b);
    patch([a,b,f.xy(f.len,-.85),f.xy(0,-.85)],.042,0x827759);
    orient(f);
    for(let j=0;j<9;j++){
      const h=heightAt(...f.xy(j*.6+.29,-.39));
      box(j*.6+.29,h+.22,-.391,.657,.34+.083*Math.cos(j*4),.71,0x758f48,mat.shrub);
    }
    matrix.identity();
  }
  // The paired numbers on the stone fins face the traffic on West Derby.
  for(const [i,id] of laboratoryIds.entries()){
    const r=buildings.records.find(b=>b.id===id).rings[0];
    // The alternate Ross footprint omits the corner inside the portico.
    // Both variants end at the same pair of West Derby Street corners.
    const f=line(r.at(-1),r.at(-2));
    const x=i?f.len-1.253:1.181;
    const y=heightAt(...f.xy(x,.361));
    orient(f);
    const roof=heightAt(...(i?rossDoor:duncanDoor).xy(0,.6))+(i?21.05:20.1);
    box(x,(y+roof)/2-.06,.209,1.926,roof-y+.12,.459,0xdedbcf);
    for(let h=1.38;h<roof-y;h+=1.38)if(h<3||h>5.49)
      box(x,y+h,.444,1.923,.017,.015,0xa5a49b);
    sign(i?'eight':'six',x,y+4.19,.466,1.682,2.547,0x273038);
    matrix.identity();
  }
  // The canopy stays at the door datum even where the pavement falls away.
  const entrance=heightAt(...rossDoor.xy(0,.6));
  orient(rossDoor);
  box(0,entrance+3.892,.192,7.13,.678,.264,0x152665);
  sign('ross',0,entrance+3.892,.339,7.12,.661);
  matrix.identity();
  // A row of bollards and the short angled handrail behind the bus bay.
  for(const p of [[222.8,-159.64],[225.24,-158.79],[231.67,-156.55],[234.2,-155.56]])bollard(...p);
  const lip=line([240.24,-152.23],[254.97,-146.69]);
  orient(lip);
  {
    const z=.04,n=8;
    let last;
    for(let k=0;k<=n;k++){
      const x=k*lip.len/n,y=heightAt(...lip.xy(x,z));
      post(x,y+.541,z,.033,1.063,steel);
      if(last){
        const [u,h]=last;
        for(const d of [.578,1.066])rod(u,h+d,z,x,y+d,z,.029,steel);
        rod(u,h+.117,z,x,y+.117,z,.089,coal);
      }
      last=[x,y];
    }
    obstacle(lip.len/2,z,lip.len,.12,last[1]+1.11,last[1]-1.02);
  }
  matrix.identity();
  m.finish('West Derby Street · street numbers and laboratory footways',196);
}
