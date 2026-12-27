import {line} from './exterior.js';
import {kerb,northEnd} from './crown-plan.js';

// The door courts are part of Life Sciences. These are the two northern
// returns, the public pavement and the strip between the bays on Crown.
export const laboratoryIds=['w420089761','w250004872'];
export function clinicalLabs(m,mat,heightAt,patch,flags){
  const {box,matrix,orient}=m;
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
  m.finish('West Derby Street · laboratory footways',196);
}
