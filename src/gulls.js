import * as T from 'three';
import {rng} from './geom.js';
import {U,LIGHT,FOG} from './look.js';

// Local +Z is the bill. A grey mantle, dark primaries and a white fan tail
// make the silhouette readable both from the ground and in flight mode.
function gull(){
  const positions=[],colours=[],colour=new T.Color();
  function triangle(a,b,c,hex){
    positions.push(...a,...b,...c);
    colour.setHex(hex);
    for(let i=0;i<3;i++)colours.push(colour.r,colour.g,colour.b);
  }
  function quad(a,b,c,d,hex){
    triangle(a,b,c,hex);triangle(a,c,d,hex);
  }
  const white=0xf8f7ef,grey=0xa5b3c0,black=0x242932;
  // Oval sections along the body, neck, head and tapered yellow bill.
  let previous;
  for(const [z,y,w,h] of [[-.27,0,.01,.01],[-.1,0,.075,.077],[.06,0,.092,.089],
    [.155,.021,.061,.066],[.203,.056,.057,.06],[.25,.057,.042,.041],
    [.262,.05,.022,.021],[.338,.041,.004,.006]]){
    const ring=Array.from({length:8},(_,i)=>[w*Math.sin(i*Math.PI/4),y+h*Math.cos(i*Math.PI/4),z]);
    for(let i=0;i<8;i++){
      const j=(i+1)%8;
      const col=z>.3?0xf6ad2e:z<.15&&(i<2||i>5)?grey:white;
      if(previous)quad(previous[i],previous[j],ring[j],ring[i],col);
      if(!previous||z>.3)triangle([0,y,z],ring[i],ring[j],col);
    }
    previous=ring;
  }
  for(const side of [-1,1]){
    const eye=.054*side;
    triangle([eye,.06,.214],[eye,.078,.214],[eye,.067,.232],black);
    quad([0,0,-.17],[.055*side,0,-.16],[.126*side,-.005,-.353],[0,0,-.38],white);
    // Span, camber, leading and trailing edges, with the wrist at 0.39 m.
    let last;
    for(const [span,h,front,back,col] of [
      [.05,0,.095,-.14],[.24,.016,.11,-.13,grey],[.39,.024,.158,-.061,grey],
      [.58,.018,.091,-.075,0x899bab],[.703,.009,.012,-.106,black],
      [.76,.004,-.04,-.114,0xdee3df],[.824,0,-.119,-.128,black]
    ]){
      const x=side*span;
      const section=[[x,h,front],[x,h+.024,front*.67+back*.33],[x,h-.014,back]];
      if(last)for(let i=0;i<2;i++)quad(last[i],section[i],section[i+1],last[i+1],col);
      last=section;
    }
  }
  const geo=new T.BufferGeometry();
  geo.setAttribute('position',new T.Float32BufferAttribute(positions,3));
  geo.setAttribute('color',new T.Float32BufferAttribute(colours,3));
  return geo;
}

// One instanced draw. The inner wing leads each stroke, with the tip
// following through at the wrist. Both segments keep their length.
function plumage(){
  return new T.ShaderMaterial({
    uniforms:{...U},side:T.DoubleSide,vertexColors:true,transparent:true,forceSinglePass:true,
    vertexShader:/* glsl */`
      #include <common>
      #include <logdepthbuf_pars_vertex>
      attribute vec3 flight;
      varying vec4 feather;
      varying vec3 world;
      void main(){
        vec3 p=position;
        if(abs(p.x)>.1 && p.z>-.15){
          vec2 lengths=vec2(min(abs(p.x),.39)-.05,max(abs(p.x)-.39,0.));
          p.x=sign(p.x)*(.05+dot(lengths,cos(flight.xy)));
          p.y+=dot(lengths,sin(flight.xy));
        }
        feather=vec4(color,flight.z);
        world=(modelMatrix*instanceMatrix*vec4(p,1.)).xyz;
        gl_Position=projectionMatrix*viewMatrix*vec4(world,1.);
        #include <logdepthbuf_vertex>
      }`,
    fragmentShader:/* glsl */`${LIGHT}${FOG}
      #include <logdepthbuf_pars_fragment>
      varying vec4 feather;
      varying vec3 world;
      void main(){
        #include <logdepthbuf_fragment>
        vec3 n=normalize(cross(dFdx(world),dFdy(world)));
        vec3 col=twoTone(feather.rgb,n,1.)*mix(.21,1.,smoothstep(-.72,.36,n.y));
        gl_FragColor=vec4(fog(col,world),feather.a);
        #include <colorspace_fragment>
      }`
  });
}

// Plan each circuit once. Allow for the width of the flock, the rise and
// fall of the flight path and rooftop plant, including the Victoria spire.
function routes(buildings,heightAt){
  const roofs=buildings.map(b=>({box:b.box,top:b.top+(b.roofLift??b.lift??0)}));
  roofs.push({box:[23,36,33,46],top:heightAt(28,41)+53});
  const birds=[],random=rng(7123),tau=2*Math.PI;
  function flock(x,z,radius,altitude,count,phase){
    let y=heightAt(x,z)+altitude;
    for(const {box:[l,t,r,b],top} of roofs){
      if(top+11<y)continue;
      const near=Math.hypot(Math.max(l-x,0,x-r),Math.max(t-z,0,z-b));
      const far=Math.hypot(Math.max(x-l,r-x),Math.max(z-t,b-z));
      if(near<radius+10&&far>radius-10)y=top+11;
    }
    const rate=(random()<.5?-1:1)*(8+random()*5)/radius;
    for(let i=0;i<count;i++){
      const r=radius+random()*14-7;
      birds.push({x,z,y:y+random()*6-3,r,rate,angle:phase-i*7/radius,
        bank:Math.atan(rate*Math.abs(rate)*r/9.81),scale:.94+random()*.19,
        offset:random()*tau,beat:tau*(2.5+random()*.7),cycle:.64+random()*.4});
    }
  }
  // Lower passes across the Quadrangle, University Square and Abercromby.
  flock(-49,25,46,32,4,.62);
  flock(102,173,58,36,3,3.3);
  flock(135,402,56,32,4,4.83);
  for(let z=-380;z<=660;z+=130)for(let x=-160;x<=440;x+=120){
    flock(x+random()*76-38,z+random()*76-38,48+random()*78,
      36+random()*31,1+Math.floor(random()*4),random()*tau);
  }
  flock(93,50,46,34,3,3.43);
  return birds;
}

export function buildGulls(buildings,heightAt){
  const birds=routes(buildings,heightAt),pose=new T.Object3D();
  const mesh=new T.InstancedMesh(gull(),plumage(),birds.length);
  const flight=new T.InstancedBufferAttribute(new Float32Array(birds.length*3),3);
  mesh.name='Campus gulls';
  mesh.frustumCulled=false;
  mesh.instanceMatrix.setUsage(T.DynamicDrawUsage);
  mesh.geometry.setAttribute('flight',flight.setUsage(T.DynamicDrawUsage));
  const smooth=T.MathUtils.smoothstep;
  let time=0;
  function update(dt,camera,sunHeight){
    const day=smooth(sunHeight,0,.105);
    mesh.count=0;mesh.visible=day>0;
    if(!mesh.visible)return;
    time+=dt;
    for(const b of birds){
      const angle=b.angle+time*b.rate,swell=2*angle+b.offset;
      // Let neighbours drift a little across the formation. Face along
      // the resulting curve, including its vertical and radial velocities.
      const drift=.25*time+b.offset,r=b.r+1.8*Math.sin(drift);
      pose.position.set(b.x+r*Math.cos(angle),b.y+2.4*Math.sin(swell),b.z+r*Math.sin(angle));
      const d=pose.position.distanceTo(camera);
      if(d>=275||d<.6)continue;
      const yaw=Math.atan2(.45*Math.cos(drift),b.rate*r)-angle;
      const pitch=Math.atan(4.8*Math.cos(swell)*Math.sign(b.rate)/r);
      pose.rotation.set(-pitch,yaw,b.bank+.04*Math.sin(swell),'YXZ');
      pose.scale.setScalar(b.scale);
      pose.updateMatrix();
      const i=mesh.count++;
      mesh.setMatrixAt(i,pose.matrix);
      const stroke=time*b.beat+b.offset;
      const flap=smooth(Math.sin(time*b.cycle+b.offset),-.28,.54);
      flight.setXYZ(i,.18+.61*flap*Math.sin(stroke),-.13+.86*flap*Math.sin(stroke-.78),
        day*smooth(d,.6,2)*(1-smooth(d,165,275)));
    }
    mesh.instanceMatrix.needsUpdate=flight.needsUpdate=true;
  }
  return {mesh,update};
}
