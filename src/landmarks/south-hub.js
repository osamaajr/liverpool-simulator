import {exterior,line} from './exterior.js';
import {campusArt} from './campus-art.js';
import {rng} from '../geom.js';

// North entrance and the white screen facing the Justice Garden. Upper
// floors sit behind the fins, with a deeper, dark brick ground storey.
export function southHub(T,buildings,points){
  const art=campusArt(T),m=exterior(T,buildings,art),r=rng(47122781);
  const {box,face,orient,finish,solid,slab,overhang,contact,obstacle}=m;
  const light=0xe7e4d8,concrete=0xc5c1b8,rail=0x383d3e,brown=0x684b45;
  const H=10.35;
  function lite(x,y,w,h,z,tint){
    box(x,y,z,w,h,.09,rail);
    face(x,y,z+.051,w-.075,h-.075,art.art.blinds[Math.floor(r()*5)],tint);
  }
  const sign=art.canvas(1024,64);
  sign.fillStyle='#ffffff';sign.font='bold 50px Georgia';sign.textAlign='center';
  sign.fillText('SOUTH CAMPUS TEACHING HUB',512,49,1008);
  const letters=new T.MeshLambertMaterial({map:art.texture(sign),vertexColors:true,alphaTest:.4});
  const sheet=new T.PlaneGeometry();
  for(let i=0;i<4;i++){
    const frame=line(points[(i+1)%4],points[i]),w=frame.len;
    orient(frame);
    const entry=i===1,center=w/2;
    box(center,5.11,-.3,w,10.26,.6,brown,art.brick);
    box(center,.29,.07,w,.58,.14,0x655657);
    box(center,H-.12,.063,w+.4,.37,.39,concrete);
    box(center,H+.1,.07,w+.58,.1,.54,0x706960);
    box(center,3.91,.16,w+.26,.5,.58,concrete);
    if(i===3){
      // Car park elevation. Deep white fins carry round the upper floors,
      // over a recessed band of dark high-level windows and a clipped hedge.
      box(center,1.919,.01,w,3.82,.13,0xb2a58c,art.brick);
      for(let j=0;j<7;j++){
        const u=(j+.5)*w/7;
        lite(u,2.42,w/7-.39,1.49,.122,0x697274);
        for(const d of [-1,0,1])box(u+d*.896,2.42,.18,.049,1.51,.07,rail);
        box(u,1.614,.15,w/7-.34,.084,.287,light);
        box(j*w/7+.09,1.86,.181,.236,3.69,.322,concrete);
      }
      for(let j=0;j<34;j++){
        const u=center+((j+.5)/34-.5)*(w-.49);
        for(const y of [5.54,8.46])lite(u,y,(w-.49)/34,2.89,.064,0xc4d5d3);
        box(u,7.06,.333,.14,5.96,.637,light);
      }
      for(const y of [4.08,10.059])box(center,y,.295,w+.14,.39,.84,light);
      const bush=new T.IcosahedronGeometry(1,0);
      for(let j=0;j<59;j++)solid(bush,.43+j*(w-1.01)/58,.414,1.05,.484,.46+.072*Math.sin(j),.511,0x85a354,art.shrub);
      obstacle(center,1.05,w-.2,.894,.82);
    }else if(entry){
      // The paired doors line up with the transverse path to Law.
      const x=16.55;
      for(const s of [-1,1]){
        for(let k=0;k<5;k++){
          const u=x+s*(1.9+k*1.25);
          lite(u,1.87,1.253,3.59,.077,0xd5e2db);
          box(u,.91,.146,1.17,1.32,.022,0xaabcb9);
          box(u,2.51,.16,1.25,.052,.037,concrete);
        }
        box(x+s*3.96,1.85,.162,.34,3.7,.33,concrete);
        box(x+s*1.29,1.84,.144,.088,3.68,.19,light);
        lite(x+s*.518,1.24,1.034,2.44,.136,0x716f72);
        box(x+s*.494,1.014,.213,1.01,.092,.05,light);
        for(const u of [.046,1.04])box(x+s*u,1.259,.21,.084,2.5,.105,light);
        box(x+s*.242,1.253,.217,.245,.286,.035,0x333b70);
      }
      lite(x,3.07,2.54,1.14,.07,0xd1e4eb);
      box(x,2.51,.216,2.52,.17,.267,light);
      box(x,2.446,.357,.21,.074,.084,rail);
      box(x,3.948,.315,15.51,.63,.38,light);
      for(const d of [0,.027])solid(sheet,x-.29+d,3.97-d,.541-d,12.4,.62,1,d?0x948975:0x333842,letters,m.full);
      overhang(x,3.65,.242,15.54,.97);
      box(x+1.17,.572,1.26,.156,1.144,.164,rail);
      box(x+1.17,1.08,1.353,.119,.086,.031,light);
      obstacle(x+1.17,1.26,.156,.164,1.14);
      const n=34;
      for(let j=0;j<n;j++){
        const u=center+((j+.5)/n-.5)*(w-1.46);
        for(const y of [5.54,8.46])lite(u,y,(w-1.46)/n+.004,2.9,.051,0xdeedef);
        box(u,7.06,.279,.118,5.94,.528,light);
      }
      for(const y of [4.24,10.086])box(center,y,.193,w-.76,.21,.702,light);
    }else{
      const n=7;
      for(let k=0;k<n;k++){
        const u=(k+.5)*w/n;
        for(let j=0;j<3;j++){
          const y=[2.38,5.72,8.62][j];
          if(!j&&(k===0||k===n-1))continue;
          for(const s of [-1,0,1])lite(u+s*.99,y,.985,1.79,.027,j===1?0xd5d3c7:0xbcc8ca);
          box(u,y-.96,.101,3.16,.155,.251,concrete);
          box(u,y+.93,.1,3.16,.102,.255,0x847269);
        }
        if(k)box(k*w/n,5.11,.104,.23,10.22,.206,0x79534c,art.brick);
      }
    }
    contact(center,.036,.02,w,.76);
  }
  const north=line(points[1],points[2]),w=north.len;
  orient(north);
  const d=line(points[1],points[0]).len;
  slab([[0,0],[w,0],[w,d],[0,d]],H,.21,0x484644);
  // Two hipped runs with a raised central lantern over the south half.
  const tiles=art.canvas(512,512);
  tiles.fillStyle='#574e46';tiles.fillRect(0,0,512,512);
  for(let i=0;i<24;i++)for(let j=-1;j<16;j++){
    const u=(j+i%2*.5)*32,v=512*i/24;
    tiles.fillStyle='hsl(28,6%,'+(66+r()*17)+'%)';
    tiles.fillRect(u,v,31.1,19.9);tiles.fillStyle='#e4e1dc';tiles.fillRect(u,v,31,1);
  }
  const slate=new T.MeshLambertMaterial({map:art.texture(tiles),vertexColors:true});
  slate.userData.uv=true;
  const cap=[[.4,.35,H],[w-.4,.35,H],[w-.4,13.41,H],[.4,13.41,H],[5.8,6.9,13.7],[w-5.8,6.9,13.7]];
  function hip(points){
    for(const ids of [[0,4,5,1],[1,5,2],[2,5,4,3],[3,4,0]]){
      const g=new T.BufferGeometry();
      const p=ids.map(i=>{const [x,z,y]=points[i];return [x,y,z]});
      g.setAttribute('position',new T.Float32BufferAttribute(p.flat(),3));
      g.setIndex(p.length===3?[0,1,2]:[0,1,2,0,2,3]);g.computeVertexNormals();
      g.setAttribute('uv',new T.Float32BufferAttribute(p.flatMap(([x,y,z])=>[p.length===3?z/5:x/5,y/2.12]),2));
      solid(g,0,0,0,1,1,1,0x868586,slate);
      const [x,y,z]=p[0],[a,b,c]=p[1];
      m.rod(x,y,z,a,b,c,.092,0x999690);
      if(ids[0]===0)m.rod(a,b,c,...p[2],.113,0xaaa395);
    }
  }
  hip(cap);
  hip([[.4,13.41,H],[w-.4,13.41,H],[w-.4,d-.32,H],[.4,d-.32,H],
    [8.1,21.8,14.1],[w-8.1,21.8,14.1]]);
  box(w/2,13.98,21.8,7.6,.66,4.8,0x697378);
  box(w/2,14.34,21.8,7.81,.108,5,0x9eabb0);
  for(let i=-3;i<=3;i++)box(w/2+i*1.08,14.414,21.8,.065,.08,5.04,0x414846);
  finish('South Campus Teaching Hub · Justice Garden entrance');
  return m.root;
}
