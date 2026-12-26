import {line} from './exterior.js';
import {doverSurfaces} from './dover-surfaces.js';
import {campusArt} from './campus-art.js';
import {cornerBed,westEdge,court,link,apron,bendNorth,bendSouth,turn,rows,bay} from './boiler-plan.js';

const iron=0x22252a,stone=0xad9980,soot=0x774737,clay=0xad5336,slate=0x454953;
export function boilerYards(T,m,mat,heightAt){
  const {matrix,box,glass,post,solid,local,obstacle,finish,piece}=m;
  const {fill,strip,edge,mark,tar,pavers,flags,setts}=doverSurfaces(T,m,mat,heightAt);
  const brick=(x,y,z,w,h,d,c=soot)=>box(x,y,z,w,h,d,c,mat.brick);
  function place([x,z],angle=0){
    const y=heightAt(x,z);
    matrix.makeRotationY(angle).setPosition(x,y,z);
    return y;
  }
  const rectangle=(a,b,c,d)=>[court(a,b),court(c,b),court(c,d),court(a,d)];
  matrix.identity();
  // Merge the short spur from Ashton with the north end of the Dover lane.
  // The inside kerb sweeps clear of the glazed end of the new plant.
  fill([[6,-146.7],[29,-144.83],[40.94,-138],[41.1,-123.34],[23.26,-124.45],
    [22.68,-118.8],[17.17,-122.85],[4,-123.97]],flags,.017,0xe0ded9);
  fill([[6.52,-144.12],[13.86,-143.44],[19.19,-131.97],[16.34,-128.07],
    [11.45,-125.72],[4,-126.4]],pavers,.023,0xe0dcd2);
  fill(turn,tar,.026,0xd6d4d2);
  edge(bendNorth,.159);edge(bendSouth,.144);
  strip([23.65,-125.38],[40.71,-123.8],.52,setts,.029);
  strip([7.01,-133.14],[10.35,-130.69],.44,setts,.034);
  strip([8.37,-144.62],[27.6,-142.85],.55,setts,.028);
  // Small triangular planted return against the ward and an apron
  // for the boiler house loading doors. Keep both approaches open.
  const bed=[[8.03,-141.31],[15.35,-140.54],[14.07,-137.64],[12.71,-137.34],[8.04,-139.11]];
  for(const island of [bed,cornerBed]){
    fill(island,tar,.037,0x656843);
    edge([...island,island[0]],.146,.073);
  }
  fill([[27.56,-141.84],[40.13,-141.09],[39.81,-133.48],[27.52,-133.92]],pavers,.025,0xc9c9c5);
  strip([27.5,-134.02],[40,-133.53],.22,setts,.036);
  // Cedar House side. The change of direction is slight but visible in
  // the projections of the round ward, the angle of the kerb and the bays.
  fill([[8,-149.12],[28.5,-147.17],[30.1,-180.09],[24.7,-184.82],[11.34,-185.77]],pavers,.018,0xe5e1dd);
  fill(apron,tar,.029,0xd7d7d8);
  fill(rectangle(2.86,.2,5.02,10.18),flags,.032,0xccc7c1);
  for(const row of rows){
    const end=row.n;
    fill([bay(row,0,0),bay(row,end,0),bay(row,end,4.76),bay(row,0,4.76)],tar,.031,0xe4e2e0);
    edge([bay(row,0,0),bay(row,0,4.76),bay(row,end,4.76),bay(row,end,0)],.159,.059);
    for(let j=1;j<end;j++)mark(bay(row,j,0),bay(row,j,4.69),.079,0xd7d5c6,.044);
    for(let j=0;j<end;j++)mark(bay(row,j+.07,.01),bay(row,j+.93,.01),.065,0xc8c6bc,.044);
    strip(bay(row,0,4.98),bay(row,end,4.98),.297,setts,.032);
  }
  edge([court(westEdge,28.15),court(-1.91,30.2),court(-1.65,34.72)],.17,.059);
  edge([court(2.86,28.15),court(3.81,29.28),[25,-181.95]],.179,.059);
  edge([court(westEdge,2.63),court(westEdge,.2),court(4.71,.2)],.161,.055);
  for(const [x,z] of [court(-.65,9),court(.56,24.6),[15.6,-126.7],[24.1,-130.7],[33,-133.92]]){
    for(const [w,c,y] of [[.68,iron,.042],[.56,0x545450,.046]])
      mark([x-w/2,z],[x+w/2,z],w,c,y);
    for(let i=-3;i<=3;i++)mark([x-.22,z+i*.064],[x+.22,z+i*.064],.024,iron,.049);
  }
  finish('Ashton Street · service aprons and rear parking',174);

  const shrub=campusArt(T).shrub,leaves=new T.IcosahedronGeometry(1,1);
  function hedge(a,b){
    const e=line(a,b),n=Math.ceil(e.len/.55);
    for(let i=0;i<n;i++){
      const y=place(e.xy((i+.5)*e.len/n,0),e.angle);
      solid(leaves,0,.36,0,.57,.46+.08*Math.cos(i*3),.53,0x688340,shrub);
      obstacle(0,0,e.len/n,.79,y+.73,y-.06);
    }
  }
  hedge([8.61,-140.57],[14.67,-139.91]);
  hedge([8.51,-139.62],[13.53,-138.29]);
  hedge([10.53,-139.46],[14.12,-138.89]);
  hedge([41.11,-125.29],[43.59,-125.15]);
  // Recessed equipment cabinets near the north end of the connector.
  const y=place(court(7.04,5.46),link.angle);
  box(0,1.29,0,3.98,2.73,4.8,0x59615f);
  box(0,2.69,0,4.15,.17,5.02,0x7b8382);
  for(let j=0;j<16;j++)box(-2.011,.32+j*.136,0,.105,.05,4.77,iron);
  for(const z of [-2.39,-.794,.794,2.39])box(-2.09,1.27,z,.134,2.65,.085,0x848c88);
  obstacle(0,0,4.23,4.87,y+2.82,y-.1);

  // The lidar ridge of this single-storey passage sits about five
  // metres above the yard. The two courts end at opposite walls.
  const len=link.len,half=1.87,h=3.69,rise=1.29;
  const level=place(link.xy(0,0),link.angle);
  brick(len/2,1.24,0,len,4.91,2*half);
  obstacle(len/2,0,len,2*half,level+h+rise,level-1.1);
  box(len/2,h,.01,len,.218,4.07,iron);
  box(len/2,h+rise,0,len,.156,.208,clay);
  for(const side of [-1,1])local(side<0?len:0,0,side<0?Math.PI:0,()=>{
    local(len/2,.957,Math.PI/2,()=>piece(0,h+rise/2,0,2.492,.146,len,slate,Math.atan2(rise,half)));
    brick(len/2,.34,half,len,.369,.131,0x58443c);
    brick(len/2,h-.22,half,len,.161,.24,clay);
    for(let j=0;j<8;j++){
      const x=(j+.5)*len/8;
      brick(x-len/16,1.86,half,.31,3.42,.25);
      if(j===0||j===7)continue;
      const door=j===(side>0?2:5);
      const w=door?1.46:1.1,b=door?-.12:1.08;
      box(x,(b+2.63)/2,half+.058,w,2.63-b,.129,iron);
      if(door){
        for(const s of [-1,1]){
          box(x+s*.347,1.19,half+.132,.66,2.53,.061,0x425152);
          box(x+s*.11,1.17,half+.205,.04,.307,.077,stone);
        }
        box(x,2.43,half+.168,1.52,.284,.24,iron);
      }else{
        glass(x,1.83,half+.128,w-.1,1.46,0x829190);
        for(const k of [-1,0,1])box(x+k*.5,1.84,half+.141,.049,1.51,.074,stone);
        box(x,2.08,half+.155,w,.063,.064,stone);
        box(x,1.04,half+.137,w+.33,.137,.31,stone);
      }
      // Segmental brick arches, with the mortar joints left visible.
      for(let k=-5;k<=5;k++){
        const a=k*.145,r=w*.781;
        piece(x+Math.sin(a)*r,2.707+(Math.cos(a)-.751)*r,half+.12,r*.14,.19,.197,clay,-a);
      }
    }
    for(const x of [.75,len-.86]){
      post(x,1.64,half+.237,.063,3.988,iron);
      for(const k of [.58,2.3,3.34])post(x,k,half+.237,.089,.081,iron);
    }
    for(let k=0;k<10;k++)box(len/2,h+rise*(1-k/10)+.078,.198*k,len,.031,.057,0x626670);
  });
  finish('Royal Infirmary · covered link to the engine house',156);
}
