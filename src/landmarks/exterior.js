import {seating} from '../interactions.js';
import {fixture,lens} from '../fixtures.js';
import {liftingArm} from '../parking-arm.js';

// Street-facing model coordinates in metres. +x points to the viewer's
// right and +z out into the street. All like materials share a draw call.
export function line(a,b) {
  const len=Math.hypot(b[0]-a[0],b[1]-a[1]);
  const dx=(b[0]-a[0])/len,dz=(b[1]-a[1])/len;
  return {len,angle:Math.atan2(-dz,dx),xy:(x,z)=>[a[0]+x*dx-z*dz,a[1]+x*dz+z*dx]};
}

export function exterior(T,buildings,materials,ground){
  const {paint,panes,brick,timber,art,decals,soft}=materials;
  const root=new T.Group(),pi=Math.PI;
  const matrix=new T.Matrix4(),m=new T.Matrix4(),normal=new T.Matrix3(),v=new T.Vector3(),n=new T.Vector3(),c=new T.Color();
  const cube=new T.BoxGeometry(),sheet=new T.PlaneGeometry(),pole=new T.CylinderGeometry(1,1,1,8);
  const round=new T.CylinderGeometry(1,1,1,24),ring=new T.TorusGeometry(1,.053,5,20);
  const up=new T.Vector3(0,1,0),dir=new T.Vector3(),rot=new T.Quaternion(),sca=new T.Vector3(),ctr=new T.Vector3();
  const batches=new Map();
  function orient(frame){
    const [x,z]=frame.xy(0,0);
    matrix.makeRotationY(frame.angle).setPosition(x,0,z);
  }
  function local(x,z,a,draw){
    const save=matrix.clone();
    matrix.multiply(new T.Matrix4().makeRotationY(a).setPosition(x,0,z));
    draw();matrix.copy(save);
  }
  function batch(material){
    if(!batches.has(material))batches.set(material,{p:[],n:[],c:[],u:[],i:[]});
    return batches.get(material);
  }
  function finish(name,limit){
    for(const [mat,b] of batches){
      const geo=new T.BufferGeometry();
      for(const [k,val,size] of [['position',b.p,3],['normal',b.n,3],['color',b.c,3],['uv',b.u,2]])
        geo.setAttribute(k,new T.Float32BufferAttribute(val,size));
      geo.setIndex(b.i);
      const mesh=new T.Mesh(geo,mat);mesh.name=name;if(limit)mesh.userData.limit=limit;root.add(mesh);
    }
    batches.clear();
  }
  function solid(g,x,y,z,w,h,d,color,mat=paint,rect=null,q=null){
    if(w<=0||d<=0||h<=0)return;
    if(mat===paint&&!q&&y>2){
      const kind=lens(y,w,h,d,color);
      if(kind)fixture(root,matrix,x,y,z,kind);
    }
    if(q)m.compose(ctr.set(x,y,z),q,sca.set(w,h,d));
    else m.makeScale(w,h,d).setPosition(x,y,z);
    m.premultiply(matrix);normal.getNormalMatrix(m);c.set(color);
    const b=batch(mat),offset=b.p.length/3,a=g.attributes;
    for(let j=0;j<a.position.count;j++){
      v.fromBufferAttribute(a.position,j).applyMatrix4(m);
      n.fromBufferAttribute(a.normal,j).applyNormalMatrix(normal);
      const gain=n.y<-.7 ? .54 : 1;
      b.p.push(v.x,v.y,v.z);b.n.push(n.x,n.y,n.z);b.c.push(c.r*gain,c.g*gain,c.b*gain);
      // Plain coloured geometry may have no texture coordinates.
      const u=a.uv?.getX(j)??0,t=a.uv?.getY(j)??0;
      if(rect)b.u.push(rect[0]+u*rect[2],rect[1]+t*rect[3]);
      else if(mat===panes||mat.userData.uv)b.u.push(u,t);
      else if(mat===brick||mat===timber||mat.userData.tileSize){
        const side=Math.abs(a.normal.getX(j))>.5;
        const [sx,sy]=mat.userData.tileSize??(mat===brick?[4.72,2.56]:[5.12,2.42]);
        b.u.push((u*(side?d:w)+x)/sx,(y+(t-.5)*h)/sy);
      }else b.u.push(0,0);
      if(!g.index)b.i.push(offset+j);
    }
    if(g.index)for(const id of g.index.array)b.i.push(offset+id);
  }
  function box(x,y,z,w,h,d,col,mat){solid(cube,x,y,z,w,h,d,col,mat)}
  function piece(x,y,z,w,h,d,col,angle){solid(cube,x,y,z,w,h,d,col,paint,null,rot.setFromAxisAngle(dir.set(0,0,1),angle))}
  function face(x,y,z,w,h,tile,col=0xffffff){solid(sheet,x,y,z,w,h,1,col,decals,tile)}
  const full=[0,0,1,1];
  function overhang(x,y,z,w,h){
    solid(sheet,x,y-h/2,z,w,h,1,0xffffff,soft,full);
  }
  function contact(x,y,z,w,d){
    solid(sheet,x,y,z+d/2,w,d,1,0xffffff,soft,full,rot.setFromAxisAngle(dir.set(1,0,0),-pi/2));
  }
  function glass(x,y,z,w,h,tint=0xa5c0c7){solid(sheet,x,y,z,w,h,1,tint,panes)}
  function label(str,x,y,z,w,h,colour=0xf5f2e8,serif=true){
    const t=art.text(str,serif);
    face(x+.016,y-.021,z-.016,w,h,t,0x40372f);face(x,y,z,w,h,t,colour);
  }
  function rod(x,y,z,X,Y,Z,r,col){
    dir.set(X-x,Y-y,Z-z);const length=dir.length();
    if(length>.0001)solid(pole,(x+X)/2,(y+Y)/2,(z+Z)/2,r,length,r,col,paint,null,rot.setFromUnitVectors(up,dir.normalize()));
  }
  function post(x,y,z,r,h,col){solid(round,x,y,z,r,h,r,col)}
  function ellipse(x,y,z,w,h,col){solid(ring,x,y,z,w,h,.65,col)}
  // The +z side of each component faces out. Curved bands are sealed at
  // both ends and the banner UV runs the entire arc without repeating.
  function arc(x,z,r,extent,y0,y1,depth,col,mat=paint,tex=null,count=32){
    const b=batch(mat),base=b.p.length/3;
    c.set(col);
    const length=r*extent*2;
    for(let i=0;i<=count;i++){
      const u=i/count,a=(2*u-1)*extent,s=Math.sin(a),t=Math.cos(a);
      for(const [k,h,nx,ny,nz] of [[r,y0,s,0,t],[r,y1,s,0,t],[r,y1,0,1,0],[r-depth,y1,0,1,0],
          [r-depth,y1,-s,0,-t],[r-depth,y0,-s,0,-t],[r-depth,y0,0,-1,0],[r,y0,0,-1,0]]){
        v.set(x+k*s,h,z+k*t).applyMatrix4(matrix);n.set(nx,ny,nz).transformDirection(matrix);
        const gain=n.y<-.7 ? .54 : 1;
        b.p.push(v.x,v.y,v.z);b.n.push(n.x,n.y,n.z);b.c.push(c.r*gain,c.g*gain,c.b*gain);
        b.u.push(tex?tex[0]+tex[2]*u:length*u/4.72,tex?tex[1]+(h===y1?tex[3]:0):h/2.56);
      }
      if(i)for(let j=0;j<(tex?2:8);j+=2){
        const a=base+(i-1)*8+j;b.i.push(a,a+8,a+9,a,a+9,a+1);
      }
    }
    if(!tex){
      const a=base+count*8;
      b.i.push(base,base+1,base+4,base,base+4,base+5,a,a+5,a+4,a,a+4,a+1);
    }
  }
  // Bikes placed by the courtyard builders become movable instances.
  // Keep the original rack and transfer any separate bike collider.
  let lastBike;
  function storeBike(colour,accessories){
    const frame=matrix.clone(),e=frame.elements;
    if(ground)e[13]+=ground(e[12],e[14]);
    lastBike={frame,accessories};
    buildings.bikes.push(lastBike);
  }
  function obstacle(x,z,w,d,h,base=0){
    const outline=[[-1,-1],[1,-1],[1,1],[-1,1]].map(([s,t])=>{
      v.set(x+w*s/2,0,z+d*t/2).applyMatrix4(matrix);return [v.x,v.z];
    });
    const X=outline.map(a=>a[0]),Z=outline.map(a=>a[1]);
    const y=ground?.((X[0]+X[2])/2,(Z[0]+Z[2])/2)??0;
    const body={base:base+y,top:h+y,rings:[outline]};
    buildings.grid.add(body,Math.min(...X),Math.min(...Z),Math.max(...X),Math.max(...Z));
    if(lastBike&&x===0&&z===0&&w>=1.56&&w<=1.89&&d<.6&&
      lastBike.frame.elements[12]===matrix.elements[12]&&lastBike.frame.elements[14]===matrix.elements[14]){
      lastBike.body=body;
      lastBike=null;
    }
    return body;
  }
  // The local origin is the hinge. Batch the stripes with the arm so
  // lifting it needs just one transform, independent of the fixed cabinet.
  function barrierArm(y,length,base,draw){
    const part=exterior(T,null,{paint});
    draw(part.box,part);
    part.finish('Car park barrier arm');
    // Keep any additional materials, such as the two-sided stop disc,
    // on this hinge. Only yaw is needed from sloped street frames.
    const [arm,...attachments]=part.root.children;
    for(const mesh of attachments)arm.add(mesh);
    arm.position.set(0,y,0).applyMatrix4(matrix);
    arm.rotation.y=Math.atan2(-matrix.elements[2],matrix.elements[0]);
    arm.traverse(o=>{o.userData.mobile=true});
    root.add(arm);
    const body=obstacle(length/2,0,length,.128,arm.position.y+.06,base);
    // Mobile meshes skip terrain fitting. The collider uses bodyLift at query time.
    arm.position.y+=ground?.(arm.position.x,arm.position.z)??0;
    arm.position.y+=buildings.shift?.(arm.position.x,arm.position.z)??0;
    (buildings.parkingArms??=[]).push(liftingArm(arm,body,length));
  }
  // Capture vehicles before the scenery is merged. Each keeps its parking
  // transform and collider, so picking it up never leaves a duplicate.
  function parkVehicle(spec,draw){
    const {length,width,height,lift=0}=spec;
    const frame=matrix.clone(),e=frame.elements;
    const base=e[13]+lift;
    e[13]=base+(ground?.(e[12],e[14])??0);
    const body=obstacle(0,0,2*length,2*width,base+height,base-.12);
    let model;
    if(draw){
      const parts=exterior(T,null,materials);
      const animate=draw(parts);
      if(typeof animate==='function')parts.root.userData.animate=animate;
      parts.finish(spec.name);
      model=parts.root;
    }
    (buildings.vehicles??=[]).push({spec,frame,body,model});
  }
  function parkCar(colour,type,lift=0){
    parkVehicle({colour,type,lift,length:type===0?1.94:2.21,width:.91,height:[1.48,1.41,1.66][type]});
  }
  // Fixed bars and hinged machines share the terrain-adjusted workout origin.
  function workoutStation(id,origin,angle=0,halfLength=0){
    const point=new T.Vector3(...origin).applyMatrix4(matrix);
    const yaw=Math.atan2(matrix.elements[8],matrix.elements[10])+angle;
    const station={kind:'workout',id,point,yaw,halfLength};
    (buildings.interactions??=[]).push(station);
    return station;
  }
  // Batch only the moving part of the station, in its hinge's frame.
  // The contact point is on the right half of the equipment at rest.
  function exercise(id,origin,pivot,contact,draw){
    const part=exterior(T,null,{paint});
    const centre=new T.Vector3(...pivot);
    part.matrix.makeTranslation(-centre.x,-centre.y,-centre.z);
    draw(part);
    part.finish('Gym · '+id);
    const equipment=part.root.children[0];
    const grip=new T.Vector3(...contact).sub(centre);
    const station=workoutStation(id,origin);
    equipment.position.copy(centre).applyMatrix4(matrix);
    equipment.rotation.set(0,station.yaw,0,'YXZ');
    equipment.userData.mobile=true;
    root.add(equipment);
    // Only the interaction point goes through the terrain pass.
    const p=equipment.position;
    p.y+=buildings.shift?.(p.x,p.z)??0;
    Object.assign(station,{equipment,grip});
  }
  // Sections in elevation (x,y) extrude towards the viewer.
  function profile(points,z,depth,col,holes=[]){
    const path=new T.Shape(points.map(p=>new T.Vector2(...p)));
    for(const [x,y,r] of holes){
      const hole=new T.Path();hole.absarc(x,y,r,0,2*pi,true);path.holes.push(hole);
    }
    const g=new T.ExtrudeGeometry(path,{depth,bevelEnabled:false,curveSegments:18});
    solid(g,0,0,z,1,1,1,col);
  }
  // Slabs and roofs in plan (x,z), with the upper face at y.
  function slab(points,y,depth,col){
    const path=new T.Shape(points.map(([x,z])=>new T.Vector2(x,-z)));
    const g=new T.ExtrudeGeometry(path,{depth,bevelEnabled:false}).rotateX(-pi/2);
    solid(g,0,y-depth,0,1,1,1,col);
  }
  function sit(...args){
    const start=buildings.interactions?.length??0;
    seating(buildings,matrix,...args);
    if(ground)for(let i=start;i<buildings.interactions.length;i++){
      const p=buildings.interactions[i].point;
      p.y+=ground(p.x,p.z);
    }
  }
  return {root,matrix,parkVehicle,parkCar,storeBike:buildings?.bikes?storeBike:null,walks:buildings?.walks,sit,orient,local,finish,solid,box,piece,face,full,overhang,contact,
    glass,label,rod,post,ellipse,arc,obstacle,barrierArm,exercise,workoutStation,profile,slab};
}
