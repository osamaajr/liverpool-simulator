import {shelter} from './rathbone-plan.js';

// A paired translucent cover beside Roxby. Keep the centre aisle open
// all the way from the walk to the lawn behind.
export function roxbyShelter(T,m,racks){
  const [x,z,X,Z]=shelter,w=X-x,d=Z-z;
  const {box,obstacle,local,solid,rod}=m,steel=0x414a4b;
  const panel=new T.BoxGeometry();
  const polycarbonate=new T.MeshLambertMaterial({vertexColors:true,transparent:true,opacity:.72,depthWrite:false});
  local((x+X)/2,(z+Z)/2,0,()=>{
    for(const side of [-1,1]){
      racks(side*2.45,0,8,Math.PI/2);
      for(const u of [1.1,3.66])for(const v of [-4.2,0,4.2]){
        const h=2.78-u*.127;
        box(side*u,h/2,v,.092,h,.092,steel);
        obstacle(side*u,v,.093,.093,h);
        rod(side*u,h-.58,v,side*(u>2?u-.47:u+.47),h-.06,v,.032,steel);
      }
      for(const u of [.036,1.1,2.43,3.82])box(side*u,2.81-u*.127,0,.085,.126,d,steel);
      const slope=new T.Quaternion().setFromAxisAngle(new T.Vector3(0,0,1),-side*.126);
      for(let j=0;j<=8;j++){
        const v=d*(j/8-.5);
        solid(panel,side*w/4,2.591,v,w*.504,.098,.076,steel,undefined,null,slope);
        if(j<8)solid(panel,side*w/4,2.612,v+d/16,w*.501,.047,d/8-.029,0x627d85,polycarbonate,null,slope);
      }
    }
    obstacle(0,0,w,d,2.59,2.24);
  });
  racks(29.36,67.69,4,Math.PI/2);
}

// A handful of crossed blades per tuft, batched into a single surface.
// The broad clumps continue behind both sets of orange loungers.
export function grasses(T,m,r){
  const positions=[],colours=[],c=new T.Color();
  for(const [a,b,z,d] of [[1.28,27.3,59.42,1.92],[2.96,5.45,61.52,1.79],
      [11.39,16.62,61.5,1.91],[22.53,23.64,61.54,1.71],[25.42,27.52,61.43,1.96]]){
    m.box((a+b)/2,.06,z,b-a,.058,d,0x594733);
    for(let i=0;i<Math.ceil((b-a)*d*5.6);i++){
      const x=a+.1+(b-a-.2)*r(),v=z+d*(r()-.5),h=.27+r()*.37;
      c.set([0x889548,0xacb850,0x617830,0xb69e64,0x94a951][Math.floor(r()*5)]);
      for(let j=0;j<12;j++){
        const angle=r()*Math.PI*2,s=Math.sin(angle),t=Math.cos(angle);
        const reach=.14+.26*r(),u=x+s*reach*.38,v0=v+t*reach*.38;
        positions.push(u-.067*t,.076,v0+.067*s,u+.067*t,.076,v0-.067*s,x+s*reach,h*(.67+.5*r()),v+t*reach);
        for(const brightness of [.36,.52,1.39])colours.push(c.r*brightness,c.g*brightness,c.b*brightness);
      }
    }
  }
  const blades=new T.BufferGeometry();
  blades.setAttribute('position',new T.Float32BufferAttribute(positions,3));
  blades.setAttribute('color',new T.Float32BufferAttribute(colours,3));
  blades.computeVertexNormals();
  const mat=new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide});
  const mesh=new T.Mesh(blades,mat);
  mesh.applyMatrix4(m.matrix);mesh.name='Eleanor Rathbone · border grasses';mesh.userData.limit=105;
  m.root.add(mesh);
}
