import {rng} from './geom.js';

// One metre of rubbed rubber. The thin gaps between the ribs stay aligned
// down the length of each strip, with worn shoulders and bits of bare road.
function tread(T){
  const width=48,height=128,random=rng(6211);
  const pixels=new Uint8Array(width*height*4).fill(255);
  for(let j=0;j<height;j++)for(let i=0;i<width;i++){
    const x=(i+.5)/width;
    const edge=Math.min(1,9*Math.min(x,1-x));
    const groove=Math.min(1,17*Math.abs(x*4-Math.round(x*4)));
    const grain=.54+.46*random();
    pixels[(j*width+i)*4+3]=255*edge*(.45+.55*groove)*grain;
  }
  const map=new T.DataTexture(pixels,width,height);
  map.magFilter=T.LinearFilter;
  map.minFilter=T.LinearMipmapLinearFilter;
  map.generateMipmaps=true;
  map.wrapT=T.RepeatWrapping;
  map.needsUpdate=true;
  return map;
}

// A fixed pool for both tyres, independent of the car or its parking bay.
// A drift never allocates more meshes and existing marks outlive a dismount.
const capacity=2048,life=10,fade=5;
export function skidMarks(T,scene,contact,surface){
  const geometry=new T.BufferGeometry();
  const point=new T.BufferAttribute(new Float32Array(capacity*12),3);
  const uv=new T.BufferAttribute(new Float32Array(capacity*8),2);
  const colour=new T.BufferAttribute(new Uint8Array(capacity*16).fill(255),4,true);
  const indices=new Uint16Array(capacity*6);
  for(let i=0;i<capacity;i++){
    const a=4*i;
    indices.set([a,a+1,a+2,a+2,a+1,a+3],i*6);
  }
  geometry.setIndex(new T.BufferAttribute(indices,1));
  geometry.setDrawRange(0,0);
  geometry.setAttribute('position',point.setUsage(T.DynamicDrawUsage));
  geometry.setAttribute('uv',uv.setUsage(T.DynamicDrawUsage));
  geometry.setAttribute('color',colour.setUsage(T.DynamicDrawUsage));
  const material=new T.MeshBasicMaterial({map:tread(T),color:0x151419,vertexColors:true,
    transparent:true,depthWrite:false,side:T.DoubleSide,polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-1});
  material.forceSinglePass=true;
  const marks=new T.Mesh(geometry,material);
  marks.name='Rally skid marks';
  marks.visible=marks.frustumCulled=false;
  scene.add(marks);

  const birth=new Float32Array(capacity),strength=new Float32Array(capacity);
  const wheelPair=()=>[-1,1].map(side=>({side,last:new T.Vector3(),joined:false}));
  const local=wheelPair(),tracks=new WeakMap();
  const tyre=new T.Vector3();
  let cursor=0,used=0,time=0,changed=false;
  function stamp(wheel,ride,slip){
    const {last,side}=wheel;
    // Match the tyre centres and 211 mm tread on the performance body.
    tyre.set(-ride.cabin.axle,0,.805*side).applyMatrix4(ride.frame);
    const {x,z}=tyre;
    const finish=surface(x,z);
    if(finish!=='asphalt'&&finish!=='stone'&&finish!=='step'){
      wheel.joined=false;
      return 0;
    }
    const distance=Math.hypot(x-last.x,z-last.z);
    if(wheel.joined&&distance<.22)return slip;
    tyre.y=contact(x,z,tyre.y)+.019;
    const e=ride.frame.elements,dx=e[8]*.106,dz=e[10]*.106;
    // Share the previous edge exactly on a curve. A jump or change of
    // level starts a fresh strip instead of drawing a line across campus.
    if(wheel.joined&&distance<2.5&&Math.abs(tyre.y-last.y)<.22){
      const a=cursor*4,v=wheel.v+distance;
      point.setXYZ(a,last.x-wheel.dx,last.y,last.z-wheel.dz);
      point.setXYZ(a+1,last.x+wheel.dx,last.y,last.z+wheel.dz);
      point.setXYZ(a+2,x-dx,tyre.y,z-dz);
      point.setXYZ(a+3,x+dx,tyre.y,z+dz);
      uv.setXY(a,0,wheel.v);uv.setXY(a+1,1,wheel.v);
      uv.setXY(a+2,0,v);uv.setXY(a+3,1,v);
      birth[cursor]=time;
      strength[cursor]=.78*slip;
      cursor=(cursor+1)%capacity;
      used=Math.min(capacity,used+1);
      changed=true;
      wheel.v=v%1;
    }else wheel.v=0;
    wheel.joined=true;
    last.copy(tyre);
    wheel.dx=dx;wheel.dz=dz;
    return slip;
  }
  function trace(wheels,ride,state){
    // Lateral speed and tyre angle determine both the rubber deposited and
    // the sound. Shift by itself, straight braking and reversing stay silent.
    let skid=0;
    if(ride?.shiftAction==='drift'&&state.speed>4&&!state.braking&&state.ground!==false){
      const slip=Math.abs(state.slip);
      if(slip>.08)skid=Math.min(1,(slip-.08)*state.speed/5.4);
    }
    let load=0;
    if(skid>0){
      for(const wheel of wheels)load+=.5*stamp(wheel,ride,skid);
    }else for(const wheel of wheels)wheel.joined=false;
    return load;
  }

  return function update(dt,ride,state,traffic){
    time+=dt;
    const load=trace(local,ride,state);
    // One fixed geometry and fade pass serve every car. Keep only the two
    // joining edges per active hatch so neighbouring trails never connect.
    if(traffic?.size)for(const car of traffic.values()){
      if(car.shiftAction!=='drift')continue;
      let wheels=tracks.get(car);
      if(!car.near||!car.frame){
        if(wheels)tracks.delete(car);
        car.state.skid=0;
        continue;
      }
      if(!wheels)tracks.set(car,wheels=wheelPair());
      car.state.skid=trace(wheels,car,car.state);
    }
    if(!used)return load;

    let live=false,fading=false;
    for(let i=0;i<used;i++){
      const left=life-(time-birth[i]);
      if(left>0)live=true;
      if(!changed&&(left>=fade||left<=-dt))continue;
      fading=true;
      const alpha=strength[i]*Math.max(0,Math.min(1,left/fade));
      for(let j=4*i;j<4*i+4;j++)colour.setW(j,alpha);
    }
    if(changed){
      point.needsUpdate=uv.needsUpdate=true;
      geometry.setDrawRange(0,used*6);
      changed=false;
    }
    if(fading)colour.needsUpdate=true;
    marks.visible=live;
    if(!live){
      used=cursor=0;
      geometry.setDrawRange(0,0);
    }
    return load;
  };
}
