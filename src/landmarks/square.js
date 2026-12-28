// Abercromby Square. The frame follows the garden railings, with +v south.
import {exterior,line} from './exterior.js';
import {campusArt} from './campus-art.js';
import {gardenDetails} from './abercromby.js';
import {gardenHouse} from './garden-house.js';

export const ids=['w236634337'];
const angle=-.084,sin=Math.sin(angle),cos=Math.cos(angle);
export const plant=(u,v)=>[137.75+cos*u+sin*v,404.2-sin*u+cos*v];
const centre=[1.29,-1.96],halfX=51.4,halfZ=36.3;
const pi=Math.PI;
// The imported seven-sided footprint included the veranda and a generic
// building height. Keep the core solid, leaving room for the circular seat.
export const housePlan={h:4.68,rings:[Array.from({length:32},(_,i)=>
  plant(centre[0]+1.52*Math.cos(i*pi/16),centre[1]+1.52*Math.sin(i*pi/16))).flat()]};

const loop=[[-36.7,-23.7],[-32.8,-28.5],[-18.8,-28.8],[1.29,-30.7],[12.5,-29.6],
  [24.7,-28.9],[34.9,-29.7],[39.6,-27.3],[40.2,-22.7],[39.2,-15],[43.4,-8],
  [44.7,-.5],[41.7,5.9],[38.8,12.2],[38.7,20.3],[36.7,25.3],[32,26.3],
  [22.5,25.6],[1.29,27.2],[-5.3,27.6],[-16.6,24.7],[-30.2,26],[-34.6,23],
  [-36.1,15.6],[-35.6,8.6],[-39.7,-1.96],[-38.65,-6.8],[-36,-15.2]];
// Sample the loop once for the minimap, grass exclusion and the rendered path.
const curve=[];
for(let i=0;i<loop.length;i++){
  const at=j=>loop[(i+j+loop.length)%loop.length];
  for(let k=0;k<7;k++){
    const t=k/7;
    curve.push(at(0).map((b,j)=>{
      const a=at(-1)[j],c=at(1)[j],d=at(2)[j];
      return .5*(2*b+(c-a)*t+(2*a-5*b+4*c-d)*t*t+(3*b-a-3*c+d)*t*t*t);
    }));
  }
}
const path=(points,w)=>({k:'path',w,p:points.flatMap(v=>plant(...v))});
const links=[[[39.6,-27.3],[45,-27.6],[halfX,-27.3]],[[38.7,20.3],[44,20.1],[halfX,20.3]]];
export const gardenPaths=[path([...curve,curve[0]],2.34),
  path([[-halfX,centre[1]],centre],3.32),path([[centre[0],-halfZ],[centre[0],halfZ]],3.32),
  ...links.map(points=>path(points,2.45))];
// The large crowns cluster around the edge, with a pair either side of
// the south walk. The much smaller trees face the library across the lawn.
export const grove=[[-45,-24],[-47,-13],[-44,9],[-46,23],[-35,-33],[-21,-32],[-9,-34],
  [11,-33],[27,-33],[43,-32],[46,-18],[48,1],[45,13],[44,29],[32,31],[18,32],
  [7,31],[-12,32],[-23,31],[-36,33],[-42,-30],[-31,30],[-16,-33],[36,-33]].flatMap(v=>plant(...v));
export const squareTrees=[
  [-43,-7,2.48,2.18],[-40,4.6,2.49,2.36],[-42,17,2.08,2.21],[-29,-32,2.21,2.43],
  [-5.6,20.3,2.68,2.49],[10.7,21.7,2.41,2.28],[22,31,2.23,2.05],
  [-8,-26,1.66,1.94],[48,-10,1.44,1.56],[48,7,1.16,1.49],
  ...[[43,-22],[42.2,-18],[42.6,-13],[46,-8],[47.8,-3.8],[46.4,4.3],
      [42.9,8.6],[41.6,13.2],[42.4,17]].map(([x,z],i)=>[x,z,.52+.093*(i%3),.56+.04*(i%2),0xffce68])
].map(([u,v,w,h,tint])=>[...plant(u,v),0,w,h,tint??0xd5e1cc]);

export default function square(T,data,buildings){
  const materials=campusArt(T),m=exterior(T,buildings,materials);
  const {local,box,solid,obstacle,finish}=m;
  const iron=0x20262a,gray=0x857e70,tip=new T.OctahedronGeometry(1);
  m.orient(line(plant(0,0),plant(1,0)));
  local(...centre,0,()=>gardenHouse(T,m));
  // Curved corners and paired, folded-back leaves at all five gates.
  function fence(a,b){
    const f=line(a,b),len=f.len;
    local(...a,f.angle,()=>{
      box(len/2,.154,0,len,.31,.29,gray);
      box(len/2,.33,0,len,.076,.337,0xa19c8d);
      for(const h of [.59,1.64,1.76])box(len/2,h,0,len,.04,.055,iron);
      const count=Math.ceil(len/.167);
      for(let j=0;j<count;j++){
        const x=len*j/count,post=j%15===0,w=post?.067:.024;
        box(x,1.09,0,w,post?1.55:1.42,w,iron);
        if(post)solid(tip,x,1.925,0,.061,.118,.061,iron);
        else if(j%2)solid(tip,x,1.84,0,.032,.081,.032,iron);
      }
      // Only the low stone plinth projects into the footway. The sight
      // line back from the library steps crosses the narrow iron panel.
      obstacle(len/2,0,len,.29,.368);
      obstacle(len/2,0,len,.08,1.84,.368);
    });
  }
  const gates=[];
  for(const side of [-1,1])for(const horizontal of [true,false]){
    const end=(horizontal?halfX:halfZ)-4;
    const point=t=>horizontal?[t,side*halfZ]:[side*halfX,t];
    const gaps=horizontal?[[centre[0],1.66]]:side<0?[[centre[1],1.66]]:links.map(p=>[p.at(-1)[1],1.32]);
    let start=-end;
    for(const [c,half] of gaps){
      fence(point(start),point(c-half));start=c+half;
      const a=horizontal?(side>0?0:pi):side*pi/2;
      gates.push([...point(c),a,half]);
      local(...point(c),a,()=>{
        for(const s of [-1,1]){
          const x=half*s;
          // Fluted gate piers, cast finials and short lower dog bars.
          for(const u of [x,x+s*.45]){
            box(u,1.33,0,.164,2.66,.171,iron);
            for(const y of [.41,1.47,2.49,2.63])box(u,y,0,.218,.083,.209,iron);
            for(const t of [-1,1])box(u+.046*t,1.38,0,.024,2.25,.203,0x41454a);
            solid(tip,u,2.809,0,.102,.173,.102,iron);
          }
          for(const y of [.48,1.43,2.44,2.57])box(x+s*.23,y,0,.44,.069,.087,iron);
          for(const y of [.94,1.97])m.ellipse(x+s*.222,y,0,.143,.43,iron);
          for(const y of [.14,.43,1.99,2.09])box(x,y,-half/2,.064,.055,half,iron);
          for(let i=1;i<=10;i++){
            const z=-half*i/10;
            box(x,1.108,z,.026,2.12,.026,iron);
            box(x,.35,z+.071,.024,.51,.022,iron);
            solid(tip,x,.636,z+.071,.035,.067,.035,iron);
            solid(tip,x,2.206,z,.049,.091,.049,iron);
          }
          obstacle(x,-half/2,.18,half,2.21);
        }
      });
    }
    fence(point(start),point(end));
  }
  for(const s of [-1,1])for(const t of [-1,1]){
    const corner=a=>[s*(halfX-4+4*Math.cos(a)),t*(halfZ-4+4*Math.sin(a))];
    for(let j=0;j<7;j++)fence(corner(j*pi/14),corner((j+1)*pi/14));
  }
  finish('Abercromby Square · five garden gates and railings',207);
  gardenDetails(T,m,materials,{centre,curve,gates,links,halfX,halfZ});
  return m.root;
}
