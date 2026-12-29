import * as T from 'three';

// Keep a continuous neighbourhood under the aircraft. Vertical distance
// still selects the low-detail trees, but must never erase the city below.
export function flightRadius(clearance) {
  return Math.min(1500, Math.max(0, clearance - 12) * 1.65);
}

export function inRange(camera, sphere, limit, radius, margin=0) {
  const {center, radius: size} = sphere;
  if (!radius) return center.distanceToSquared(camera) < (size + limit + margin) ** 2;
  const dx = camera.x - center.x, dz = camera.z - center.z;
  // Keep close-range fittings cheap. Roofs and their plant, trees, cars
  // and the ground all need to reach the corners of an overhead frame.
  const reach = limit < 90 && size < 12 ? limit : Math.max(limit, radius);
  return dx*dx + dz*dz < (size + reach + margin) ** 2;
}

export function flightHaze(clearance) {
  return 1 / Math.hypot(1, Math.max(0, clearance - 24) / 187);
}

// At altitude the edge of the finite terrain can otherwise be seen
// against the sky. Continue just the outside of that rectangle. Keep
// this separate from the walk mesh, so its holes and grade never change.
export function horizonApron(floor,field){
  floor.geometry.computeBoundingBox();
  const {min,max}=floor.geometry.boundingBox;
  const positions=[],uv=[],indices=[];
  const extent=380;
  // Carry every perimeter sample out into the haze so the apron
  // joins the graded ground without a gap at flight altitude.
  const corners=[[min.x,min.z],[min.x,max.z],[max.x,max.z],[max.x,min.z]];
  for(let i=0;i<4;i++){
    const [x,z]=corners[i],[u,v]=corners[(i+1)%4];
    const steps=Math.ceil(Math.hypot(u-x,v-z)/5);
    for(let j=0;j<steps;j++){
      const a=x+(u-x)*j/steps,b=z+(v-z)*j/steps,h=field.heightAt?.(a,b)??0;
      for(const d of [0,extent]){
        const X=a+d*(2*(a-min.x)/(max.x-min.x)-1),Z=b+d*(2*(b-min.z)/(max.z-min.z)-1);
        positions.push(X,h,Z);
        uv.push((X-field.x0)/field.W,1-(Z-field.z0)/field.D);
      }
    }
  }
  for(let i=0,n=positions.length/3;i<n;i+=2){
    const j=(i+2)%n;
    indices.push(i,i+1,j+1,i,j+1,j);
  }
  const geometry=new T.BufferGeometry();
  geometry.setAttribute('position',new T.Float32BufferAttribute(positions,3));
  geometry.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
  geometry.setIndex(indices);
  geometry.computeVertexNormals();
  const mat=new T.MeshLambertMaterial({map:floor.material.map,transparent:true,depthWrite:false});
  mat.onBeforeCompile=shader=>{
    shader.uniforms.bounds={value:new T.Vector4(min.x,min.z,max.x,max.z)};
    shader.vertexShader='varying vec2 apron;\n'+shader.vertexShader.replace('#include <begin_vertex>',`
      #include <begin_vertex>
      apron=position.xz;
    `);
    shader.fragmentShader='varying vec2 apron; uniform vec4 bounds;\n'+shader.fragmentShader.replace('#include <map_fragment>',`
      #include <map_fragment>
      vec2 offset=max(max(bounds.xy-apron,apron-bounds.zw),0.);
      float outside=length(offset);
      // Stop the last pixel of each road stretching off into the distance.
      diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.35,.37,.41),smoothstep(0.,6.,outside));
      diffuseColor.a=1.-smoothstep(0.,${extent}.,outside);
    `);
  };
  const rim=new T.Mesh(geometry,mat);
  rim.name='Distant city haze';
  rim.visible=false;
  rim.renderOrder=-1;
  return rim;
}
