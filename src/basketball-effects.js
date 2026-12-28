import * as T from 'three';

export const radius=.12;

function basketball(){
  const ball=new T.Mesh(new T.SphereGeometry(radius,32,24),
    new T.MeshStandardMaterial({color:0xf87520,roughness:.78}));
  const rubber=new T.MeshBasicMaterial({color:0x311c18});
  const ring=new T.TorusGeometry(radius,.0037,5,48);
  ball.add(new T.Mesh(ring,rubber));
  ball.add(new T.Mesh(ring,rubber).rotateY(Math.PI/2));
  // Two symmetrical curved channels on the leather panels.
  for(const side of [-1,1]){
    const path=Array.from({length:48},(_,i)=>{
      const a=i*Math.PI/24,x=side*(.37+.44*Math.sin(a)**2),r=Math.sqrt(1-x*x);
      return new T.Vector3(x,r*Math.sin(a),r*Math.cos(a)).multiplyScalar(radius);
    });
    ball.add(new T.Mesh(new T.TubeGeometry(new T.CatmullRomCurve3(path,true),48,.0036,5,true),rubber));
  }
  return ball;
}

// Soft, irregular edges shared by the billowing puffs. No image loads at kickoff.
function smokeTexture(){
  const pixels=new Uint8Array(64*64*4).fill(255);
  for(let i=0;i<4096;i++){
    const x=(i%64-31.5)/32,y=(Math.floor(i/64)-31.5)/32;
    const d=Math.hypot(x,y)*(1.1+.08*Math.sin(8*x+3*y)+.06*Math.cos(11*y-4*x));
    pixels[i*4+3]=255*(1-T.MathUtils.smoothstep(d,.24,1));
  }
  const t=new T.DataTexture(pixels,64,64);
  t.magFilter=T.LinearFilter;
  t.needsUpdate=true;
  return t;
}

// One reusable kit for both courts. Its local axes are those of the active post.
export function basketballKit(){
  const root=new T.Group(),ball=basketball(),burst=new T.Group();
  root.name='Basketball';
  root.add(ball,burst);
  const palette=[0xffce30,0xff4461,0x40eaba,0x30b3ff,0xff82e1,0xfffbdf];
  const paper=new T.InstancedMesh(new T.PlaneGeometry(.062,.13),
    new T.MeshBasicMaterial({side:T.DoubleSide}),84);
  paper.frustumCulled=false;
  paper.instanceMatrix.setUsage(T.DynamicDrawUsage);
  for(let i=0;i<paper.count;i++)paper.setColorAt(i,new T.Color(palette[i%palette.length]));
  const cloud=new T.Group(),map=smokeTexture();
  for(let i=0;i<15;i++){
    const puff=new T.Sprite(new T.SpriteMaterial({map,depthWrite:false,
      color:[0xc2c8d3,0x5d6572,0xeaeef5,0x818995][i%4]}));
    cloud.add(puff);
  }
  burst.add(paper,cloud);
  const piece=new T.Object3D();
  function pop(point,scored,t){
    burst.position.copy(point);
    burst.visible=true;
    ball.visible=false;
    paper.visible=scored;
    cloud.visible=!scored;
    if(scored){
      for(let i=0;i<paper.count;i++){
        const a=2.4*i,r=(1.6+3.6*(i%11)/11)*(1-Math.exp(-2*t))*.62;
        piece.position.set(r*Math.cos(a),(.9+4.6*(i%13)/13)*t-4.5*t*t,r*Math.sin(a));
        piece.rotation.set(a+12*t,i*.3+8*t,18*t-a);
        piece.scale.setScalar((1-T.MathUtils.smoothstep(t,.53,1.08))*(.8+(i%4)*.19));
        piece.updateMatrix();
        paper.setMatrixAt(i,piece.matrix);
      }
      paper.instanceMatrix.needsUpdate=true;
    }else{
      cloud.children.forEach((p,i)=>{
        const a=2.4*i,r=(.35+.12*(i%5))*(1-Math.exp(-5*t));
        p.position.set(r*Math.sin(a),r*Math.cos(a)+t*(.55+.12*(i%4)),.25*Math.sin(i*8));
        p.scale.setScalar(.22+(.84+.23*(i%3))*(1-Math.exp(-5*t)));
        p.material.rotation=a+t*(i%2?1:-1);
        p.material.opacity=.82*(1-T.MathUtils.smoothstep(t,.08,.94));
      });
    }
  }
  return {root,ball,burst,pop};
}
