// One set of effects serves the moving car, including the race loan.
// Local X runs from the exhausts towards the bonnet. Tyre haze, unlike
// the exhaust jets, stays where the rear wheels slipped.
const pulses=[
  {at:0,    size:.93,pitch:1,   pan:-.16},
  {at:.119, size:.69,pitch:1.17,pan:.16},
  {at:.264, size:1,  pitch:.89, pan:-.05}
];

function plume(T){
  // A narrow violet collar, hot core, and two longer tongues at the tip.
  const geometry=new T.BufferGeometry(),vertices=[],colours=[],triangles=[];
  const rings=[[0,.037,0x899aff],[.08,.068,0xfff8da],[.27,.103,0xffed84],
    [.58,.072,0xff9917],[.79,.036,0xff5311],[1,0,0xef3510]];
  const sides=12;
  rings.forEach(([x,r,hex],i)=>{
    const colour=new T.Color(hex);
    for(let j=0;j<sides;j++){
      const angle=j*Math.PI*2/sides;
      const radius=r*(1+.24*Math.sin(3*angle+i));
      const length=x+(i===4?.155*Math.cos(2*angle):0);
      vertices.push(-length,radius*Math.cos(angle)+.095*x*x,radius*Math.sin(angle));
      colours.push(colour.r,colour.g,colour.b);
      const a=i*sides+j,b=i*sides+(j+1)%sides;
      if(i)triangles.push(a-sides,b-sides,b,b,a,a-sides);
    }
  });
  geometry.setAttribute('position',new T.Float32BufferAttribute(vertices,3));
  geometry.setAttribute('color',new T.Float32BufferAttribute(colours,3));
  geometry.setIndex(triangles);
  return geometry;
}

function falloff(T){
  const pixels=new Uint8Array(32*32*4).fill(255);
  for(let i=0;i<1024;i++){
    const r=Math.hypot(i%32-15.5,Math.floor(i/32)-15.5)/16;
    pixels[i*4+3]=255*Math.max(0,1-r*r)**3;
  }
  const map=new T.DataTexture(pixels,32,32);
  map.magFilter=map.minFilter=T.LinearFilter;
  map.needsUpdate=true;
  return map;
}

function exhaustEffects(T,car,map){
  const jets=new T.Group();
  jets.name='Exhaust flames';
  car.add(jets);
  const shape=plume(T);
  const fire=new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide,toneMapped:false});
  const glow={map,depthWrite:false,transparent:true,blending:T.AdditiveBlending,toneMapped:false};
  const light=new T.MeshBasicMaterial({...glow,color:0xff6816});
  const patch=new T.PlaneGeometry(1.45,.88).rotateX(-Math.PI/2);
  const outlets=[-1,1].map(side=>{
    const tip=new T.Group(),jet=new T.Mesh(shape,fire);
    const halo=new T.Sprite(new T.SpriteMaterial({...glow,color:0xff9127}));
    const pool=new T.Mesh(patch,light);
    // Match the two chrome tips on the detailed performance body.
    tip.position.set(0,.273,side*.582);
    pool.position.set(-.37,-.22,0);
    tip.add(jet,halo,pool);
    jets.add(tip);
    return {tip,jet,halo,side};
  });
  let elapsed,next,ignited;
  function reset(){
    elapsed=Infinity;
    jets.visible=false;
  }
  reset();

  function burst(){
    // A held Shift never retriggers. Very fast taps share the first crack.
    if(elapsed<.09)return;
    elapsed=next=0;
    return true;
  }
  function update(dt,ride,state,sound){
    if(elapsed===Infinity)return;
    if(next<pulses.length&&elapsed>=pulses[next].at){
      const {size,pitch,pan}=pulses[next++];
      ignited=elapsed;
      sound?.hit('vehicles','backfire',(.32+.06*Math.abs(state.speed)/(ride.speed??15.6))*size,pitch,pan);
    }
    const age=elapsed-ignited;
    const pulse=pulses[next-1];
    const power=pulse.size*Math.max(0,1-age/.115);
    jets.visible=power>0;
    if(jets.visible){
      const flicker=Math.sin(age*103+next*4);
      jets.position.x=-ride.length-.051;
      light.opacity=.54*power;
      for(const {tip,jet,halo,side} of outlets){
        const reach=power*(.91+.12*side*flicker);
        const width=Math.sqrt(power);
        jet.scale.set(reach,width,width);
        jet.rotation.x=side*flicker*.57;
        tip.rotation.y=side*.09;
        halo.position.x=-.32*reach;
        halo.scale.setScalar(.87*width);
        halo.material.opacity=.76*power;
      }
    }else if(next===pulses.length)elapsed=Infinity;
    elapsed+=dt;
  }
  function dispose(){
    jets.removeFromParent();
    for(const {halo} of outlets)halo.material.dispose();
    shape.dispose();fire.dispose();patch.dispose();light.dispose();
  }
  return {update,burst,reset,dispose,get popping(){return elapsed!==Infinity}};
}

function tyreEffects(T,root,map){
  const haze=new T.Group();
  haze.name='Rally tyre smoke';
  root.add(haze);
  const smoke=Array.from({length:20},()=>{
    const puff=new T.Sprite(new T.SpriteMaterial({map,color:0xd7dce0,depthWrite:false}));
    haze.add(puff);
    return puff;
  });
  haze.traverse(node=>{node.userData.mobile=true});
  let index,since;
  function reset(){
    haze.visible=false;
    index=since=0;
    for(const puff of smoke)puff.visible=false;
  }
  reset();
  function update(dt,ride,state){
    const slide=Math.min(1,Math.abs(state.slip)/.55);
    if(slide>.15&&state.speed>4){
      since-=dt;
      if(since<=0){
        since=.046;
        for(const side of [-1,1]){
          const puff=smoke[index++%smoke.length];
          puff.position.set(-ride.cabin.axle,.09,.81*side).applyMatrix4(ride.frame);
          puff.scale.setScalar(.48);
          puff.material.opacity=.55*slide;
          puff.visible=haze.visible=true;
        }
      }
    }else since=0;
    if(!haze.visible)return;
    haze.visible=false;
    for(const puff of smoke)if(puff.visible){
      puff.position.y+=dt*.75;
      puff.scale.setScalar(puff.scale.x+dt*2.8);
      puff.material.opacity*=Math.exp(-4*dt);
      puff.visible=puff.material.opacity>.026;
      if(puff.visible)haze.visible=true;
    }
  }
  function dispose(){
    haze.removeFromParent();
    for(const puff of smoke)puff.material.dispose();
  }
  return {update,reset,dispose};
}

// The local fleet switches between both effects. A remote ride only loads
// its own effect, once the first visible burst or slide actually happens.
export function performanceEffects(T,car,root,mode){
  const map=falloff(T);
  const fire=mode!=='drift'?exhaustEffects(T,car,map):null;
  const smoke=mode!=='pops'?tyreEffects(T,root,map):null;
  return {
    burst:()=>fire?.burst(),
    reset(){fire?.reset();smoke?.reset()},
    get popping(){return fire?.popping??false},
    update(dt,ride,state,sound){
      if(ride.shiftAction==='drift')smoke?.update(dt,ride,state);
      else fire?.update(dt,ride,state,sound);
    },
    dispose(){fire?.dispose();smoke?.dispose();map.dispose()}
  };
}
