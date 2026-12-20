// Abercromby Square garden, its ironwork and the white garden pavilion.
import {gardenDetails} from './abercromby.js';

export const ids=['w236634337'];
const gardenAngle=-.084;
const sin=Math.sin(gardenAngle),cos=Math.cos(gardenAngle);
const plant=(u,v)=>[137.75+cos*u+sin*v,404.2-sin*u+cos*v];
// Measured from the park outline and the five approach paths. The formal
// walks stop at the summerhouse. The east lawn is uninterrupted.
const centre=[1.29,-1.96],halfX=51.4,halfZ=36.3;
const loop=[[-39,-25],[-33,-29],[-18,-28],[1.29,-29.2],[21,-27.8],[34,-28],
  [38,-24.6],[37,-15],[41,-4],[39,7],[37,15],[38,21],[35,26],[22,25.4],
  [1.29,28.35],[-17,27.6],[-34,29],[-39,26],[-39,12],[-42,-1.96],[-40,-11]];
// Sample the loop once for the minimap, grass exclusion and the rendered path.
const curve=[];
for(let i=0;i<loop.length;i++){
  const at=j=>loop[(i+j+loop.length)%loop.length];
  for(let k=0;k<9;k++){
    const t=k/9;
    curve.push(at(0).map((b,j)=>{
      const a=at(-1)[j],c=at(1)[j],d=at(2)[j];
      return .5*(2*b+(c-a)*t+(2*a-5*b+4*c-d)*t*t+(3*b-a-3*c+d)*t*t*t);
    }));
  }
}
const path=(points,w)=>({k:'path',w,p:points.flatMap(v=>plant(...v))});
export const gardenPaths=[path([...curve,curve[0]],2.34),
  path([[-halfX,centre[1]],centre],3.32),path([[centre[0],-halfZ],[centre[0],halfZ]],3.24),
  path([[38,-24.6],[45,-27.3],[halfX,-27.3]],2.45),
  path([[38,21],[44,20.3],[halfX,20.3]],2.45)];
export const grove=[[-45,-24],[-47,-13],[-44,9],[-46,23],[-35,-33],[-21,-32],[-9,-33],
  [11,-32],[27,-33],[43,-31],[46,-18],[46,1],[44,14],[44,29],[32,31],[18,32],
  [7,31],[-12,32],[-23,31],[-36,33],[-33,9],[-31,-19],[13,15],[25,19]].flatMap(v=>plant(...v));

export default function square(T,data,buildings){
  const group=new T.Group(),pi=Math.PI;
  const iron=0x242e35,cream=0xedece3,slate=0x676f7d,stone=0xb9b6ac,gray=0x969695;
  const pos=[],norm=[],color=[],idx=[];
  const basis=new T.Matrix4(),local=new T.Matrix4(),mat=new T.Matrix4(),nm=new T.Matrix3();
  const pt=new T.Vector3(),n=new T.Vector3(),col=new T.Color();
  const block=new T.BoxGeometry(),petal=new T.OctahedronGeometry(1);
  const pillar=new T.CylinderGeometry(1,1,1,32),rod=new T.CylinderGeometry(1,1,1,6);
  function add(g,x,y,z,w,h,d,c,rz=0,ry=0){
    local.makeRotationY(ry);local.multiply(new T.Matrix4().makeRotationZ(rz));
    local.scale(pt.set(w,h,d)).setPosition(x,y,z);
    mat.multiplyMatrices(basis,local);nm.getNormalMatrix(mat);col.set(c);
    const start=pos.length/3;
    for(let i=0;i<g.attributes.position.count;i++){
      pt.fromBufferAttribute(g.attributes.position,i).applyMatrix4(mat);
      n.fromBufferAttribute(g.attributes.normal,i).applyNormalMatrix(nm);
      pos.push(pt.x,pt.y,pt.z);norm.push(n.x,n.y,n.z);color.push(col.r,col.g,col.b);
      if(!g.index)idx.push(start+i);
    }
    if(g.index)for(const j of g.index.array)idx.push(start+j);
  }
  function box(...v){add(block,...v)}
  function place(x,z,a){basis.makeRotationY(a).setPosition(x,0,z)}
  function obstacle(x,z,w,d,top){
    const ring=[[-1,-1],[1,-1],[1,1],[-1,1]].map(([i,j])=>{
      pt.set(x+i*w/2,0,z+j*d/2).applyMatrix4(basis);return [pt.x,pt.z];
    });
    const u=ring.map(p=>p[0]),v=ring.map(p=>p[1]);
    buildings.grid.add({rings:[ring],base:0,top},Math.min(...u),Math.min(...v),Math.max(...u),Math.max(...v));
  }
  function finish(name,limit){
    const geo=new T.BufferGeometry();
    geo.setAttribute('position',new T.Float32BufferAttribute(pos,3));
    geo.setAttribute('normal',new T.Float32BufferAttribute(norm,3));
    geo.setAttribute('color',new T.Float32BufferAttribute(color,3));geo.setIndex(idx.splice(0));
    const mesh=new T.Mesh(geo,new T.MeshLambertMaterial({vertexColors:true}));
    mesh.name=name;mesh.userData.limit=limit;group.add(mesh);
    pos.length=norm.length=color.length=0;
  }
  place(139.2,402.35,gardenAngle);
  const disc=(y,rad,h,c)=>add(pillar,0,y,0,rad,h,rad,c);
  disc(.029,6.76,.056,stone);disc(.055,3.38,.11,gray);
  disc(.128,3.12,.065,cream);disc(.384,2.33,.45,gray);disc(.631,2.49,.086,cream);disc(1.55,1.99,2.87,cream);
  for(const y of [.28,.61,2.77])disc(y,2.06,.09,gray);
  disc(2.98,3.05,.13,iron);disc(3.08,3.12,.093,slate);
  const crown=new T.LatheGeometry([[3.13,3.13],[2.97,3.2],[2.65,3.27],[2.38,3.38],[2.1,3.63],[1.96,3.94],[1.87,4.23],[1.75,4.45],[1.6,4.71],[1.29,4.98],[.82,5.23],[.33,5.34],[0,5.36]].map(a=>new T.Vector2(...a)),48);
  add(crown,0,0,0,1,1,1,slate);
  disc(4.06,2.09,.18,cream);disc(4.21,1.97,.12,gray);disc(5.37,.22,.18,iron);
  disc(5.66,.04,.67,iron);add(new T.SphereGeometry(.126,8,6),0,5.99,0,1,1,1,iron);
  const hoop=new T.TorusGeometry(.16,.023,4,12);
  for(let j=0;j<16;j++){
    place(139.2,402.35,gardenAngle+j*pi/8);
    box(0,1.66,1.985,.066,2.42,.086,0xd4d6d1);
    box(0,.52,2.23,.92,.15,.47,0xd0c9b6);
    obstacle(0,2.23,.95,.52,.68);
    for(const side of [-1,1])box(side*.29,2.69,2.84,.036,.68,.052,iron,side*1.04);
    box(0,2.88,2.84,1.16,.046,.067,iron);
    if(j===4||j===12){
      box(0,1.67,2.02,.79,2.01,.072,0xc4bfaf);
      for(let k=-3;k<=3;k++)box(k*.099,1.67,2.07,.092,1.92,.05,cream);
      box(.27,1.48,2.11,.049,.12,.047,iron);
    }
    for(const a of [-.127,.127])add(rod,a,1.56,2.84,.031,2.86,.031,iron);
    for(const h of [.4,2.49,2.85])box(0,h,2.84,.39,.07,.09,iron);
    for(const y of [1.6,2.69])add(hoop,0,y,2.84,1,1,1,iron);
    box(0,.25,2.84,.4,.21,.21,iron);
    for(const s of [-1,1])box(s*.278,2.81,2.84,.048,.61,.046,iron,-s*.94);
    obstacle(0,2.84,.32,.13,3);
    if(j%2===0){
      const curve=new T.CatmullRomCurve3([[0,4.13,1.935],[0,4.66,1.65],[0,5.1,1.16],[0,5.35,.26]].map(a=>new T.Vector3(...a)));
      add(new T.TubeGeometry(curve,10,.034,5,false),0,0,0,1,1,1,iron);
    }
  }
  finish('Abercromby Square garden pavilion',238);
  // Curved corners and paired leaves at the three axial and two east gates.
  function fence(a,b){
    const len=Math.hypot(b[0]-a[0],b[1]-a[1]);
    place(...plant(...a),gardenAngle-Math.atan2(b[1]-a[1],b[0]-a[0]));
    box(len/2,.081,0,len,.16,.254,gray);
    for(const h of [.26,1.13,1.27])box(len/2,h,0,len,.045,.055,iron);
    const count=Math.ceil(len/.181);
    for(let j=0;j<count;j++){
      const x=len*j/count,post=j%13===0,w=post?.074:.029;
      box(x,.751,0,w,post?1.45:1.25,w,iron);
      if(post)add(petal,x,1.52,0,.074,.11,.074,iron);
    }
    obstacle(len/2,0,len,.116,1.4);
  }
  const gates=[];
  for(const side of [-1,1])for(const horizontal of [true,false]){
    const end=(horizontal?halfX:halfZ)-4;
    const point=t=>horizontal?[t,side*halfZ]:[side*halfX,t];
    const gaps=horizontal?[[centre[0],1.86]]:side<0?[[centre[1],1.92]]:[[-27.3,1.48],[20.3,1.48]];
    let start=-end;
    for(const [c,half] of gaps){
      fence(point(start),point(c-half));start=c+half;
      const a=horizontal?(side>0?0:pi):side*pi/2;
      gates.push([...plant(...point(c)),gardenAngle+a,half]);
      place(...plant(...point(c)),gardenAngle+a);
      for(const s of [-1,1]){
        const x=half*s;
        box(x,.84,0,.17,1.68,.17,iron);box(x,1.65,0,.224,.119,.224,iron);
        add(petal,x,1.817,0,.102,.148,.102,iron);
        for(const y of [.21,1.19,1.39])box(x,y,-half/2,.061,.058,half,iron);
        for(let i=1;i<=10;i++)box(x,.788,-half*i/10,.036,1.32,.036,iron);
        obstacle(x,-half/2,.17,half,1.65);
      }
    }
    fence(point(start),point(end));
  }
  for(const s of [-1,1])for(const t of [-1,1]){
    const corner=a=>[s*(halfX-4+4*Math.cos(a)),t*(halfZ-4+4*Math.sin(a))];
    for(let j=0;j<7;j++)fence(corner(j*pi/14),corner((j+1)*pi/14));
  }
  finish('Abercromby Square · five garden gates and railings',156);
  group.add(gardenDetails(T,buildings,plant,gardenAngle,curve,gates));
  return group;
}
