import {line} from './exterior.js';
import {rng} from '../geom.js';
import {groveFlats,vineBoundary,vineWood} from './myrtle-plan.js';

const iron=0x313331,cap=0xb5aa97,trim=0xe4e4df;

// The tree belt is outside the fenced lawn. Texture the shaded soil at
// ground scale so the leaf litter doesn't cost one draw call per leaf.
export function vineVerge(T,m,mat,patch){
  const g=mat.canvas(512,512),r=rng(20567);
  g.fillStyle='#70614f';g.fillRect(0,0,512,512);
  for(let i=0;i<17500;i++){
    const u=r()*512,v=r()*512,w=i<1300?14+21*r():1+r()*4;
    g.fillStyle=i<1300?'rgba(58,42,21,.083)':i%3?'#5c4d40':'#83745e';
    g.fillRect(u,v,w,w*.61);
  }
  const leaves=['#a08349','#8f633c','#a89667','#6c5534','#c5904c','#80743c'];
  for(let i=0;i<1480;i++){
    const u=r()*512,v=r()*512,a=r()*6.28,size=1.1+r()*3.75;
    g.fillStyle=leaves[i%leaves.length];g.beginPath();
    g.ellipse(u,v,size,size*.47,a,0,Math.PI*2);g.fill();
  }
  const soil=new T.MeshLambertMaterial({map:mat.texture(g),vertexColors:true});
  soil.map.repeat.setScalar(.193);soil.userData.uv=true;
  patch(vineWood,.026,soil,0xe8e2da);
  // Worn margin and a lighter diagonal across the open corner.
  patch([[253.35,640.1],[254.49,640],[254.03,643.6],[257.4,644.42],
    [265.33,647.66],[258.04,645.62],[252.49,645.38]],.028,soil,0xfff4e6);
  const leaf=new T.PlaneGeometry().rotateX(-Math.PI/2);
  for(let i=0;i<384;i++){
    const x=255.9+r()*47.5,z=639.87+.074*(x-256)+r()*1.64-.56;
    m.local(x,z,r()*Math.PI,()=>m.solid(leaf,0,.046,0,.04+r()*.063,1,.04,
      [0x836545,0xb78854,0x756235,0x524537][i%4]));
  }
  // Keep the road legible past the last junction, up to the end wall.
  patch([[239.83,677.86],[250,678.59],[248.47,696.45],[238.16,695.61]],.031,mat.asphalt,0xf9f7ee);
  patch([[241.34,678.08],[247.35,678.52],[245.83,696.4],[239.8,695.81]],.046,mat.asphalt,0xe1e0df);
  m.finish('Vine Street · open woodland verge',146);
}

export function vineEstate(T,m,mat,buildings){
  const {local,box,post,solid,obstacle,contact}=m;
  const r=rng(82513),bush=new T.IcosahedronGeometry(1,1);
  // Low plinth, square piers with projecting caps, two high rails and
  // spear uprights. The long lawn frontage has an open view in the middle.
  for(let i=1;i<vineBoundary.length;i++){
    const f=line(vineBoundary[i-1],vineBoundary[i]),count=Math.round(f.len/2.91);
    local(...f.xy(0,0),f.angle,()=>{
      const n=f.len/count;
      box(f.len/2,.096,0,f.len,.184,.308,0x924e37,mat.brick);
      box(f.len/2,.2,0,f.len,.068,.342,cap);
      for(let j=0;j<=count;j++){
        const u=j*n;
        if(i===1||j>0){
          box(u,1.152,0,.416,2.298,.428,0x9b6046,mat.brick);
          box(u,2.311,0,.538,.114,.542,cap);
          box(u,2.39,0,.425,.056,.431,0xbfb6a6);
        }
        if(j===count)continue;
        for(const y of [.32,1.64,2.045])box(u+n/2,y,0,n-.354,.038,.045,iron);
        const bars=Math.ceil((n-.42)/.132);
        for(let k=0;k<bars;k++)box(u+.21+(k+.5)*(n-.42)/bars,1.217,0,.022,1.904,.026,iron);
        if(i===2&&j>=6&&j<count-5)continue;
        for(let k=0;k<5;k++){
          const h=.69+r()*.51;
          solid(bush,u+n*(k+.5)/5,h*.88,.92+r()*.46,.81,h,.81,0x526934,mat.shrub);
        }
      }
      obstacle(f.len/2,0,f.len,.414,2.38);
    });
  }
  m.finish('Vine Street · brick piers and estate railings',172);

  function windowBay(x,y,w,h,guard){
    box(x,y,.035,w+.145,h+.16,.106,0x463832);
    box(x,y,.099,w+.05,h+.044,.051,trim);
    box(x,y,.134,w-.079,h-.096,.04,0x52616a);
    if(r()>.41)box(x+w*.24,y,.16,w*.36,h-.12,.021,0xa2998c);
    for(const s of [-1,1])box(x+w*.24*s,y,.174,.058,h,.049,trim);
    box(x,y-h*.5-.067,.103,w+.178,.073,.254,0x9d9790);
    if(guard){
      for(let j=-7;j<=7;j++)box(x+w*j/14,y,.261,.022,h+.2,.026,iron);
      for(const s of [-1,1])box(x,y+s*h*.47,.261,w+.129,.044,.045,iron);
    }
  }
  // Flat-roofed, three-storey flats as seen from Vine Street. Follow each
  // return of the actual footprint, including the short recessed links.
  for(const id of groveFlats){
    const record=buildings.records.find(b=>b.id===id),ring=record.rings[0];
    const height=9.03;
    record.top=record.h=height;
    m.slab(ring,height-.13,height+.06,0x744937);
    m.slab(ring,height,.145,0x686663);
    const reverse=ring.reduce((s,[x,z],i)=>{
      const p=ring[(i+1)%ring.length];return s+x*p[1]-z*p[0];
    },0)>0;
    for(const [i,p] of ring.entries()){
      const q=ring[(i+1)%ring.length],f=reverse?line(q,p):line(p,q),w=f.len;
      local(...f.xy(0,0),f.angle,()=>{
        box(w/2,4.441,0,w+.032,8.92,.085,0x97523d,mat.brick);
        box(w/2,8.954,0,w+.132,.176,.194,0x55595b);
        box(w/2,9.064,0,w+.09,.049,.213,0xb3b1a8);
        if(w<2.55)return;
        const end=w>7.18&&w<9.94,slots=end?1:Math.max(1,Math.floor(w/2.96));
        if(w>5.4)post(.39,4.46,.094,.053,8.92,iron);
        for(let j=0;j<slots;j++){
          const x=w*(j+.5)/slots;
          const stairs=w<5.9&&w>3.86;
          if(stairs)box(x,4.43,.073,2.46,8.85,.07,0xadaeae);
          for(let k=0;k<3;k++){
            const narrow=!end&&!stairs&&j%2===0&&i%2===1;
            const y=1.606+k*2.975;
            if(stairs&&!k){
              box(x,1.149,.14,1.61,2.303,.179,0x494544);
              box(x,1.462,.243,1.37,1.269,.062,0x627580);
              box(x,2.388,.46,2.51,.148,1.028,cap);
            }else windowBay(x,y+(narrow?.29:0),end?1.96:narrow?1.72:2.21,narrow?.58:1.28,!k&&end);
          }
        }
        contact(w/2,.027,0,w,1.18);
      });
    }
  }
  m.finish('Vine Street · stepped flats behind the lawn',224);
}
