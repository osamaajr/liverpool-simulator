import {exterior} from './exterior.js';
import {surface} from '../garden.js';
import {rng} from '../geom.js';
import {rendall,paving,rect,bedfordBays,links,lane} from './rendall-plan.js';
import {yardMaterials} from './rendall-art.js';
import {rendallBuilding} from './rendall.js';
import {garstang} from './garstang.js';
import {bicycle} from './bicycle.js';

const pi=Math.PI,iron=0x313539,steel=0x929795,kerb=0xada697;
export function rendallWalk(T,buildings){
  const mat=yardMaterials(T),m=exterior(T,buildings,mat),r=rng(14531);
  m.orient(rendall);
  const {box,local,post,rod,solid,obstacle,sit,contact,piece}=m;
  const flat=new T.PlaneGeometry(),leaf=new T.IcosahedronGeometry(1),bud=new T.OctahedronGeometry(1);
  const sign=(name,x,y,z,w,h)=>solid(flat,x,y,z,w,h,1,0xffffff,mat.signs,mat.pins[name]);
  const green=surface(true);green.vertexColors=green.userData.uv=true;
  function patch(points,y,paint,tint){
    const g=new T.ShapeGeometry(new T.Shape(points.map(([x,z])=>new T.Vector2(x,-z)))).rotateX(-pi/2);
    solid(g,0,y,0,1,1,1,tint,paint);
  }
  function grass(a,b,c,d){patch(rect(a,b,c,d),.036,green,0xc6dda9)}
  grass(-2.88,-13.07,101.45,.06);grass(40.39,.055,57.12,48.14);
  grass(57.11,.055,98.94,9.78);grass(12.57,15.81,34.29,34.08);
  grass(56.94,23.92,64.85,43.92);
  function bed(x,z,w,d,h,flowers=false){
    box(x,.047,z,w,.074,d,0x60503b);
    const nx=Math.ceil(w/.61),nz=Math.ceil(d/.62);
    for(let i=0;i<nx;i++)for(let j=0;j<nz;j++){
      const u=x+((i+.5)/nx-.5)*w,v=z+((j+.5)/nz-.5)*d;
      const a=h*(.55+r()*.25);
      solid(leaf,u,a*.773,v,w/nx*.7+.08,a,d/nz*.75+.07,
        [0x5e853f,0x456b33,0x597637,0x719144][(r()*4)|0],mat.shrub);
      if(flowers&&r()<.56){
        const colour=[0xe4e7c8,0xb392c8,0xecc268,0xb15965][(r()*4)|0];
        for(let k=0;k<5;k++)solid(bud,u+.33*(r()-.5),a*1.58+.12*r(),v+.29*(r()-.5),.073,.088,.065,colour);
      }
    }
    if(h>.49)obstacle(x,z,w,d,h+.1);
  }
  function bench(x,z,a,w,concrete=false){
    local(x,z,a,()=>{
      if(concrete){
        box(0,.229,0,w*.55,.396,.442,iron);
        box(0,.493,0,w,.197,.751,0x787870);
      }else{
        for(const s of [-1,1]){
          box(s*(w/2-.152),.264,0,.108,.482,.521,0x634738);
          box(s*(w/2-.152),.749,-.259,.082,.57,.083,0x534034);
        }
        for(let i=0;i<5;i++)box(0,.511,i*.102-.203,w,.072,.095,0x987552);
        for(let j=0;j<4;j++)box(0,.636+j*.112,-.248-j*.018,w,.101,.053,0x805f42);
      }
      contact(0,.078,-.421,w+.22,1.031);
      obstacle(0,0,w,.603,concrete?.59:1.09);sit(0,concrete?.59:.55,.03,w-.25);
    });
  }
  function lamp(x,z){
    post(x,2.41,z,.061,4.8,steel);
    solid(new T.CylinderGeometry(.335,.102,.477,12),x,4.78,z,1,1,1,0xe0e0d4);
    post(x,5.065,z,.352,.11,iron);obstacle(x,z,.14,.14,5.1);
  }
  const setts=mat.setts,flags=mat.flags;
  for(const [kind,material,tint,y] of [
    ['road',setts,0x77787a,.048],['pavement',flags,0xd1cbbd,.053],
    ['lane',setts,0xd2d6d7,.054],['paths',flags,0xe2daca,.055],
    ['honey',setts,0xf4cc93,.058],['plaza',setts,0x8a8b90,.061],
    ['court',setts,0xd8ceba,.064]
  ])for(const ring of paving[kind])patch(ring,y,material,tint);
  for(const [x,z,w,d] of [[17.91,24.54,.11,7.56],[22.17,20.94,8.51,.12],
      [23.13,30.392,21.36,.095],[15.21,28.204,5.46,.11],[30.26,24.14,7.76,.102]])
    box(x,.069,z,w,.01,d,0x655f57);
  // Give the long grey walk a dark soldier course, keeping the
  // perpendicular entrances and the turn to Roxby free of kerbs.
  for(const s of [-1,1]){
    const stops=s<0?links:[42.02];let left=-2.78;
    for(const x of [...stops,96.4]){
      const right=x-(s<0?.83:1.66);
      box((left+right)/2,.067,lane+s*1.299,right-left,.022,.089,0x797e80);
      left=x+(s<0?.83:1.66);
    }
  }
  for(const x of [26.8,52.2,79.81,93.1]){
    box(x,.073,lane+.975,.463,.018,.322,iron);
    for(let i=0;i<8;i++)box(x-.194+i*.055,.086,lane+.975,.026,.009,.302,steel);
  }
  for(const [x,z] of [[46.49,13.88],[53.14,19.18],[44.41,25.59],[60.39,36.53],[57.04,2.85]])lamp(x,z);
  for(const z of [16.9,19.85])local(50.56,z,pi/2,()=>{
    for(const s of [-1,1])bench(0,s*.586,s===1?0:pi,1.98);
  });
  bed(46.15,19.845,4.48,10.96,.52,true);bed(54.74,23.886,3.54,3.129,.47,true);
  bed(49.48,38.96,5.22,8.24,.48,true);bed(59.12,39.36,1.61,7.05,.68);
  bed(55.42,6.741,1.51,8.58,.43,true);
  for(const z of [15.13,23.17])bench(52.21,z,pi/2,1.62,true);
  // Pale faceted stone seats beside the west glazing, each with
  // three splayed arms.
  for(const [x,z] of [[54.04,36.21],[56.31,41.89]])local(x,z,.19,()=>{
    for(let i=0;i<3;i++)local(0,0,i*2*pi/3,()=>{
      piece(.521,.288,0,.68,.465,.48,0xc2ac95,.45);
      box(.61,.511,0,.91,.078,.53,0xecd4b8);sit(.61,.558,0,.81);
    });
    obstacle(0,0,1.644,1.69,.566);
  });
  // Bedford Street South. A row of angled bays ends at a dropped
  // kerb and the wider, yellow-hatched approach to the main doors.
  for(const z of bedfordBays)local(-7.78,z-1.27,.105,()=>box(0,.063,0,5.11,.016,.069,0xe2d8c3));
  box(-10.344,.062,8.74,.082,.014,40.64,0xe1d4bd);
  for(const [a,b] of [[-13,20.8],[22.85,50.11]])box(-4.99,.077,(a+b)/2,.153,.112,b-a,kerb);
  // The carriageway opens into a full-width cross-hatched head before
  // the bollards. Clip the diagonals to the outline on both sides.
  function crossHatch(x,z,X,Z,pitch){
    function mark(a,b,c,d){
      local((a+c)/2,(b+d)/2,Math.atan2(b-d,c-a),()=>box(0,.066,0,Math.hypot(c-a,d-b),.013,.082,0xe6b544));
    }
    mark(x,z,X,z);mark(X,z,X,Z);mark(X,Z,x,Z);mark(x,Z,x,z);
    for(let t=pitch;t<X-x+Z-z;t+=pitch){
      const a=Math.max(0,t-Z+z),b=Math.min(t,X-x);
      mark(x+a,z+t-a,x+b,z+t-b);mark(X-a,z+t-a,X-b,z+t-b);
    }
  }
  crossHatch(-10.59,30.47,-5.21,49.89,4.05);
  crossHatch(-16.41,42.08,-10.59,49.89,4.05);
  crossHatch(-10.59,-12.15,-5.21,-8.4,4.05);
  for(const z of [20.23,24.04]){
    box(-7.835,.071,z,5.56,.018,.09,0xe3b94b);
    for(let j=0;j<6;j++)local(-10.18+.877*j,z+.392,-pi/4,()=>box(0,.071,0,.99,.023,.086,0xe3b94b));
  }
  box(-5.15,.072,21.92,.513,.035,1.32,0xe2bd47);
  for(const z of [4.43,32.83,44.54])lamp(-3.97,z);
  local(-3.91,17.33,-pi/2,()=>{
    box(0,1.21,0,1.384,1.796,.14,iron);sign('directory',0,1.34,.078,1.302,1.282);
    obstacle(0,0,1.41,.191,2.1);
  });
  for(let j=0;j<5;j++){
    const z=37.43+j*1.819;
    box(-.979,.751,z,1.15,1.13,1.581,j%3?0x354f64:0x8b9793);
    box(-.979,1.359,z,1.212,.134,1.614,0x303a40);
    for(const s of [-1,1])post(-1.31,.15,z+s*.587,.112,.225,iron);
    obstacle(-.979,z,1.19,1.614,1.43);
  }
  m.finish('Bedford Street South · bays, walk and Law courtyard',215);
  garstang(T,m,mat,{sign,bench,bed});
  rendallBuilding(T,m,mat,{sign});
  // The courtyard walk goes straight to the glazed stair hall. Two
  // slab benches and the small stone work occupy the northern spur.
  bed(15.23,22.536,4.44,8.482,.688);bed(21.54,18.434,7.92,4.09,.51,true);
  bed(30.12,26.913,6.61,1.349,.56);bed(27.98,21.121,2.8,5.527,.542);
  bed(17.44,32.557,8.757,2.12,.541,true);
  bench(18.677,24.46,pi/2,2.348,true);bench(21.28,21.41,0,2.34,true);
  box(25.98,.72,23.1,.493,1.379,.465,0x9d927e);obstacle(25.98,23.1,.588,.631,1.96);
  box(25.98,1.431,23.1,.62,.066,.56,0x4e5147);
  const orb=new T.SphereGeometry(1,22,14);
  local(25.98,23.1,-.18,()=>{
    solid(orb,0,1.652,0,.852,.25,.366,0x9a9481);
    for(const s of [-1,1]){
      const q=new T.Quaternion().setFromAxisAngle(new T.Vector3(0,0,1),.446*s);
      solid(orb,-.117*s,1.936,s*.176,.83,.274,.214,0xb0a792,mat.paint,null,q);
    }
  });
  const cycle=bicycle(T,m);
  const arch=new T.CylinderGeometry(1.222,1.222,5.17,24,1,true,0,pi).rotateZ(pi/2);
  const plastic=new T.MeshLambertMaterial({color:0x8ca0a7,side:T.DoubleSide,transparent:true,opacity:.38,depthWrite:false});
  local(27.37,32.27,0,()=>{
    // Barrel shelter and hoops beside the south wall.
    solid(arch,0,1.165,0,1,1,1,0xffffff,plastic);
    for(const x of [-2.54,0,2.54]){
      for(const s of [-1,1])rod(x,.047,s*1.222,x,1.17,s*1.222,.033,iron);
      for(let j=0;j<14;j++){
        const a=j*pi/14,b=(j+1)*pi/14;
        rod(x,1.17+1.222*Math.sin(a),1.222*Math.cos(a),x,1.17+1.222*Math.sin(b),1.222*Math.cos(b),.032,iron);
      }
    }
    for(let i=-2;i<=2;i++){
      for(const s of [-1,1])post(i,.49,s*.381,.032,.899,iron);
      box(i,.941,0,.058,.057,.813,iron);
      if(i%2)local(i+.14,0,pi/2,()=>cycle(i>0?0x268780:0x6e4546));
    }
    obstacle(0,0,5.23,2.41,2.338);
  });
  m.finish('Rendall Courtyard · seating, sculpture and cycle shelter',149);
  return m.root;
}
