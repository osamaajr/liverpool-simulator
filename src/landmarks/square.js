// Abercromby Square garden, its ironwork and the white garden pavilion.
import {rng} from '../geom.js';
export const ids=['w236634337'];
const gardenAngle=-.084;
const sin=Math.sin(gardenAngle),cos=Math.cos(gardenAngle);
const plant=(u,v)=>[137.75+cos*u+sin*v,404.2-sin*u+cos*v];
export const grove=[];
for(const s of [-1,1]){
  for(const t of [-1,1]){
    for(const [a,b] of [[42,27],[31,30],[18,29],[44,13],[31,15]])grove.push(...plant(s*a,t*b));
  }
}

export default function square(T,data,buildings){
  const group=new T.Group(),r=rng(1816),pi=Math.PI;
  const iron=0x242e35,cream=0xedece3,slate=0x676f7d,stone=0xb9b6ac,gray=0x969695;
  const pos=[],norm=[],color=[],idx=[];
  const basis=new T.Matrix4(),local=new T.Matrix4(),mat=new T.Matrix4(),nm=new T.Matrix3();
  const pt=new T.Vector3(),n=new T.Vector3(),col=new T.Color();
  const block=new T.BoxGeometry(),leaf=new T.IcosahedronGeometry(1,0),petal=new T.OctahedronGeometry(1);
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
  disc(.022,5.63,.042,stone);disc(.055,3.38,.11,gray);
  disc(.128,3.12,.065,cream);disc(1.55,1.99,2.87,cream);
  for(const y of [.28,.61,2.77])disc(y,2.06,.09,gray);
  disc(2.98,3.05,.13,iron);disc(3.08,3.12,.093,slate);
  const crown=new T.LatheGeometry([[3.13,3.13],[2.97,3.2],[2.65,3.27],[2.38,3.38],[2.1,3.63],[1.96,3.94],[1.87,4.23],[1.75,4.45],[1.6,4.71],[1.29,4.98],[.82,5.23],[.33,5.34],[0,5.36]].map(a=>new T.Vector2(...a)),48);
  add(crown,0,0,0,1,1,1,slate);
  disc(4.06,2.09,.18,cream);disc(4.21,1.97,.12,gray);disc(5.37,.22,.18,iron);
  disc(5.66,.04,.67,iron);add(new T.SphereGeometry(.126,8,6),0,5.99,0,1,1,1,iron);
  const hoop=new T.TorusGeometry(.16,.023,4,12);
  for(let j=0;j<16;j++){
    place(139.2,402.35,gardenAngle+j*pi/8);
    box(0,1.55,1.985,.115,2.79,.086,0xd4d6d1);
    for(const a of [-.127,.127])add(rod,a,1.56,2.84,.031,2.86,.031,iron);
    for(const h of [.4,2.49,2.85])box(0,h,2.84,.39,.07,.09,iron);
    for(const y of [1.6,2.69])add(hoop,0,y,2.84,1,1,1,iron);
    box(0,.25,2.84,.4,.21,.21,iron);
    for(const s of [-1,1])box(s*.278,2.81,2.84,.048,.61,.046,iron,-s*.94);
    obstacle(0,2.84,.32,.13,3);
    if(j%2===0){
      const curve=new T.CatmullRomCurve3([[0,4.13,1.935],[0,4.66,1.65],[0,5.1,1.16],[0,5.35,.26]].map(a=>new T.Vector3(...a)));
      add(new T.TubeGeometry(curve,10,.034,5,false),0,0,0,1,1,1,cream);
    }
  }
  finish('Abercromby Square garden pavilion',238);
  // Garden fence with breaks at the four walks and the side gates.
  for(const side of [-1,1])for(const hor of [true,false]){
    const a=hor?50.8:35.8;
    place(...plant(hor?0:50.8*side,hor?35.8*side:0),gardenAngle+(hor?0:-pi/2));
    for(const sign of [-1,1]){
      const end=hor?a:a-12,start=6;
      const span=end-start,x=sign*(start+end)/2;
      for(const h of [.21,.91])box(x,h,0,span,.061,.066,iron);
      const count=Math.round(span/.23);
      for(let j=0;j<=count;j++){
        const high=j%10===0||j===count,v=high?.079:.025;
        box((start+span*j/count)*sign,.54,0,v,high?1.19:1.06,v,iron);
      }
      obstacle(x,0,span,.08,1.04);
      box(start*sign,.61,0,.27,1.22,.27,iron);
      box(start*sign,1.23,0,.39,.084,.39,slate);
      add(petal,start*sign,1.36,0,.113,.175,.113,0xb59b66);
    }
  }
  finish('Garden gates and railings',116);
  // Low planted borders leave the cross paths clear. The foliage and flowers
  // are separate solids so the beds keep their shape when seen from the side.
  for(const s of [-1,1])for(const t of [-1,1]){
    for(const [u,v,len] of [[14*s,6*t,11],[29*s,24*t,21]]){
      place(...plant(u,v),gardenAngle);
      box(0,.071,0,len,.135,1.65,0x625741);
      for(const a of [-1,1])box(0,.1,a*.85,len+.15,.19,.11,0x998876);
      for(let j=0;j<len/.32;j++){
        const x=j*.32-len*.5,y=.25+r()*.25;
        add(leaf,x,y*.53,-t*.35,.48,y,.6,r()>.5?0x567835:0x446332,r()*.34);
        add(leaf,x,.23,t*.38,.37,.22,.41,r()>.5?0x698936:0x819849);
        for(let k=0;k<3;k++){
          const h=r()*.18+.43;
          add(petal,x+r()*.38,h,t*(.14+.52*r()),.095,.106,.092,[0xe59146,0xc45979,0xffdec3,0x9f89d9][(k+Math.floor(j/6))%4]);
        }
      }
    }
    place(...plant(s*8,t*16),gardenAngle+s*pi/2);
    for(const a of [-.95,.95]){
      box(a,.24,0,.12,.48,.64,iron);box(a,.71,.3,.085,.68,.076,iron);
      box(a,.66,0,.087,.069,.62,iron);
    }
    for(let j=0;j<5;j++){
      box(0,.47,.12*j-.25,2.39,.08,.11,0x996037);
      box(0,.62+j*.103,.28,2.39,.088,.071,0x9c603d);
    }
    obstacle(0,0,2.4,.68,.86);
    const p=plant(s*4,t*5);place(...p,gardenAngle);
    add(rod,0,.44,0,.29,.88,.29,0x324244);add(rod,0,.91,0,.33,.08,.33,iron);
    add(rod,0,.75,0,.3,.045,.3,0xba9951);obstacle(0,0,.5,.5,1);
  }
  finish('Flower borders and benches',79);
  return group;
}
