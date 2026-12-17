import {exterior} from './exterior.js';

// The eight ribs lie on the panel seams. The shaft starts at the crown and
// the outer edge of each panel pulls in a little between its two tips.
const radius=.686,drop=t=>.064*t+.224*t*t;
const angle=i=>(i+.5)*Math.PI/4;
const iron=0x232329;

function fabric(T){
  const p=[],indices=[],shades=[];
  for(let panel=0;panel<8;panel++){
    const a=angle(panel),b=angle(panel+1);
    const start=p.length/3;
    p.push(0,0,0);shades.push(1,1,1);
    for(let row=1;row<=4;row++){
      const t=row/4;
      for(let j=0;j<=4;j++){
        const s=j/4,bow=4*s*(1-s),r=radius*t*(1-.025*bow*t*t);
        p.push(r*T.MathUtils.lerp(Math.cos(a),Math.cos(b),s),
          -drop(t)+.029*bow*t,r*T.MathUtils.lerp(Math.sin(a),Math.sin(b),s));
        const light=1.22+.16*bow+.09*t;
        shades.push(light,light,light);
        if(!j)continue;
        const k=p.length/3-1;
        if(row===1)indices.push(start,k,k-1);
        else indices.push(k-6,k-5,k,k-6,k,k-1);
      }
    }
  }
  const geo=new T.BufferGeometry();
  geo.setAttribute('position',new T.Float32BufferAttribute(p,3));
  geo.setAttribute('color',new T.Float32BufferAttribute(shades,3));
  geo.setIndex(indices);geo.computeVertexNormals();
  return geo;
}

function frame(T,buildings,materials){
  const {root,solid,rod,finish}=exterior(T,buildings,materials);
  const handle=new T.TorusGeometry(.064,.015,6,12,Math.PI).rotateZ(Math.PI);
  solid(handle,.064,-.796,0,1,1,1,iron);
  rod(.128,-.796,0,.128,-.753,0,.015,iron);
  rod(0,-.796,0,0,-.633,0,.015,iron);
  rod(0,-.644,0,0,.064,0,.009,iron);
  rod(0,.038,0,0,-.027,0,.024,iron);
  rod(0,-.177,0,0,-.217,0,.022,iron);
  for(let i=0;i<8;i++){
    const x=radius*Math.cos(angle(i)),z=radius*Math.sin(angle(i));
    const rib=new T.QuadraticBezierCurve3(new T.Vector3(0,-.005,0),
      new T.Vector3(x/2,-.037,z/2),new T.Vector3(x,-drop(1)-.005,z));
    solid(new T.TubeGeometry(rib,4,.0048,4,false),0,0,0,1,1,1,iron);
    rod(0,-.197,0,x/2,-drop(.5)-.005,z/2,.0045,iron);
  }
  finish('Umbrella frame');
  return root.children[0].geometry;
}

export function umbrellaWalk(T,buildings,materials){
  const {root,local,matrix,post,box,rod,obstacle,finish}=exterior(T,buildings,materials);
  const colors=[0xef2437,0xffd221,0x00aa6b,0x1753cf,0xff7625,0xff659f,0x66b6f9,0xa675d6];
  const rows=[[2,0,1,4,3,1,0,2,5,3],[0,3,4,2,1,0,6,1,2,4],[1,2,0,3,5,2,4,3,1,7]];
  const count=25,instances=rows.length*count;
  // Only the fabric needs to be visible from both sides. Keep the ribs and
  // fabric instanced separately so the hooks stay black under every colour.
  const cloth=new T.MeshLambertMaterial({side:T.DoubleSide,vertexColors:true});
  const caps=new T.InstancedMesh(fabric(T),cloth,instances);
  const frames=new T.InstancedMesh(frame(T,buildings,materials),materials.paint,instances);
  const transform=new T.Matrix4(),color=new T.Color();
  local(112.48,55.7,-Math.PI/2-.053,()=>{
    for(const x of [0,8,16,24,32]){
      for(const z of [-2.01,2.01]){
        post(x,2.14,z,.085,4.24,0x936c42);
        post(x,.185,z,.105,.335,0x313840);
        post(x,4.21,z,.091,.095,0x534438);
        obstacle(x,z,.18,.18,4.26);
      }
      box(x,4.16,0,.098,.131,4.32,0xa47c49,materials.timber);
    }
    // Eight-metre cable spans with a shallow sag between timber supports.
    const height=x=>4.09-.117*Math.sin(Math.PI*(x%8)/8);
    for(const [j,row] of rows.entries()){
      const z=(j-1)*1.31;
      for(let x=0;x<32;x+=.5)rod(x,height(x),z,x+.5,height(x+.5),z,.008,iron);
      for(let i=0;i<count;i++){
        const x=(i+.5)*32/count,id=j*count+i;
        transform.makeRotationY((i*3+j)*Math.PI/2).setPosition(x,height(x)-.052,z).premultiply(matrix);
        frames.setMatrixAt(id,transform);caps.setMatrixAt(id,transform);
        caps.setColorAt(id,color.set(colors[row[i%row.length]]));
      }
    }
  });
  finish('Alsop · timber supports and wires',125);
  caps.name='Alsop · umbrella fabric';frames.name='Alsop · umbrella frames';
  caps.userData.limit=125;frames.userData.limit=72;
  root.add(caps,frames);
  return root;
}
