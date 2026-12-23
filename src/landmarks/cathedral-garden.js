import {inside,walkableSurface} from '../geom.js';
import {surface} from '../garden.js';
import {line} from './exterior.js';

const steel=0xa6abad,cap=0x8f9188,deck=3;

// OSM w15435548 combines the lower terrace with the approach ramp.
// Follow the inset edge of the garden behind the temporary site fence.
export function terraceGarden(T,m,mat,buildings,ring,corner,podium){
  const {orient,box,slab,solid,post,rod,obstacle}=m;
  const stone=mat.aggregate??mat.granite;
  const wing=[ring[23],[-68.84,254.49],[-73.81,264.7],[-82.3,274.2],[-91.45,280.78],
    [-105.72,287.84],[-119.96,290.38],[-128.65,289.74],ring[30],corner];
  m.matrix.identity();
  slab(wing,deck,deck+.18,0x898d88);
  buildings.grid.add({rings:[wing],base:0,top:deck},-130,239,-68,291);
  const grass=surface(true);
  grass.vertexColors=grass.userData.uv=true;
  const shape=new T.Shape(wing.map(([x,z])=>new T.Vector2(x,-z)));
  solid(new T.ShapeGeometry(shape).rotateX(-Math.PI/2),0,deck+.012,0,1,1,1,0xc6cdb4,grass);
  // Still Point has an 18 m diameter granite border and a dolerite ring.
  // Centre from the aerial image, just east of the main staircase.
  const disc=new T.CylinderGeometry(1,1,1,72);
  for(const [i,r,c] of [[0,9,0xc9c9be],[1,6.83,0x474c50],[2,3.38,0xb6b6aa]])
    solid(disc,-95.14,deck+.04+.017*i,264.46,r,.065,r,c);
  // Keep the cladding module shared with the car park return.
  for(let i=0;i<wing.length;i++){
    const f=line(wing[(i+1)%wing.length],wing[i]),w=f.len;
    const base=i>=8?deck:0,top=i>=8?podium:deck;
    orient(i>=8?line(wing[i],wing[(i+1)%wing.length]):f);
    const n=Math.round(w/2.04);
    for(let j=0;j<n;j++){
      const x=(j+.5)*w/n;
      box(x,(base+top)/2,.046,w/n-.023,top-base,.131,0xbdbdb6,stone);
    }
    box(w/2,top-.072,.071,w+.093,.151,.251,cap);
    if(i<2){
      // Mesh guard above the lower retaining wall.
      for(let j=0;j<=n;j++)post(j*w/n,deck+.486,0,.029,1.008,steel);
      for(let j=1;j<9;j++)rod(0,deck+j*.12,0,w,deck+j*.12,0,.01,steel);
      rod(0,deck+1,0,w,deck+1,0,.025,steel);
      obstacle(w/2,0,w,.12,deck+1,deck-.1);
    }
  }
  // Low former café at the piazza end. The closed frontage sits
  // behind the site fence rather than continuing to the podium roof.
  const cafe=[[-127.55,289.86],[-118.76,293.71],[-117.64,292.67],[-108.41,295.84],
    [-109.15,298.64],ring[28],[-133.76,308.52]];
  m.matrix.identity();
  slab(cafe,deck,deck+.15,0x989890);
  slab(cafe,deck+.072,.083,0xb8b7ac);
  buildings.grid.add({rings:[cafe],base:0,top:deck+.072},-136,289,-108,310);
  for(let i=0;i<cafe.length;i++){
    const f=line(cafe[(i+1)%cafe.length],cafe[i]),w=f.len;
    orient(f);
    box(w/2,deck+.097,0,w+.09,.187,.192,cap);
    if(i<4)continue;
    const n=Math.ceil(w/1.36);
    for(let j=0;j<n;j++)box((j+.5)*w/n,1.5,.059,w/n-.027,2.94,.101,0xb4b6b6);
  }
  m.finish('Metropolitan Cathedral · terrace and Still Point',176);
  // The garden is enclosed for works. Preserve the old path behind the
  // hoarding, using identical triangles for the gravel and walking surface.
  m.matrix.identity();
  const route=[[-65.1,254.76],[-65.6,258.38],[-71.54,267.65],[-80.98,278.69],
    [-94.63,287.89],[-105.69,292.57],[-114.39,292.13],[-118.66,288.34],
    [-120.08,282.25],[-119.06,274.49],[-115.48,263.18],[-110.98,250.26],[-107.96,240.76]];
  const steps=[0];
  for(let i=1;i<route.length;i++)steps.push(steps[i-1]+line(route[i-1],route[i]).len);
  const points=route.map((p,i)=>{
    const f=line(route[Math.max(i-1,0)],route[Math.min(i+1,route.length-1)]);
    const y=.043+(podium-.043)*steps[i]/steps.at(-1);
    const edge=s=>[p[0]+Math.sin(f.angle)*s*1.146,y,p[1]+Math.cos(f.angle)*s*1.146];
    return [edge(-1),edge(1)];
  });
  const {band,heightAt}=walkableSurface(),path=[];
  for(let i=1;i<points.length;i++){
    const [a,b]=points[i-1],[c,d]=points[i];
    band(path,a,b,d,c);
    for(const [u,v] of [[a,c],[b,d]]){
      const [x,y,z]=u,[X,Y,Z]=v;
      const f=line([x,z],[X,Z]),n=Math.ceil(f.len/1.86);
      for(let j=0;j<n;j++)post(x+(X-x)*j/n,y+(Y-y)*j/n+.49,z+(Z-z)*j/n,.028,1.04,steel);
      for(const h of [.16,.58,.99])rod(x,y+h,z,X,Y+h,Z,.028,steel);
      m.local(x,z,f.angle,()=>obstacle(f.len/2,0,f.len,.071,Y+1,y-.06));
      // Fascia and the retaining faces under the graded walkway.
      const length=Math.hypot(f.len,Y-y);
      m.local(x,z,f.angle,()=>{
        m.piece(f.len/2,(y+Y)/2-.115,0,length,.208,.142,cap,Math.atan2(Y-y,f.len));
        m.profile([[0,-.063],[f.len,-.063],[f.len,Y-.035],[0,y-.035]],-.052,.092,0x898b80);
      });
    }
  }
  const geo=new T.BufferGeometry();
  geo.setAttribute('position',new T.Float32BufferAttribute(path,3));
  geo.setAttribute('uv',new T.Float32BufferAttribute(pointsUV(path),2));
  geo.computeVertexNormals();
  const gravel=stone.clone();
  gravel.userData.uv=true;
  solid(geo,0,0,0,1,1,1,0xd6bc92,gravel);
  m.finish('Metropolitan Cathedral · garden path',162);
  return (x,z,feet)=>{
    if(x< -136||x> -62||z<239||z>310)return 0;
    if(z>289&&feet>=deck-.62&&inside([cafe],x,z))return deck+.072;
    const pathY=heightAt(x,z);
    if(pathY&&pathY<=feet+.62)return pathY;
    return feet>=deck-.62&&inside([wing],x,z)?deck:0;
  };
}

function pointsUV(path){
  const uv=[];
  for(let i=0;i<path.length;i+=3)uv.push(path[i]*.33,path[i+2]*.33);
  return uv;
}
