import * as T from 'three';
import {U} from './look.js';
import {inside} from './geom.js';
import {edgeDistance} from './campus-edge.js';

// Some batches contain an entire street, including markings, glazing and
// trees on both sides of the limit. Sample at the fragment or tree root.
// Only materials that can appear outside need the extra texture lookup.
export function tintCity(roots,edge,field,city,buildingMaterial){
  const selected=new Set([buildingMaterial]),rings=[edge],sphere=new T.Sphere();
  for(const root of roots){
    root.updateMatrixWorld(true);
    root.traverse(mesh=>{
      if(!mesh.isMesh||selected.has(mesh.material))return;
      const bounds=mesh.isInstancedMesh?mesh:mesh.geometry;
      if(!bounds.boundingSphere)bounds.computeBoundingSphere();
      sphere.copy(bounds.boundingSphere).applyMatrix4(mesh.matrixWorld);
      const {x,z}=sphere.center;
      if(inside(rings,x,z)&&edgeDistance(edge,x,z)>sphere.radius+1)return;
      for(const mat of [mesh.material].flat())if(!mat.isShaderMaterial)selected.add(mat);
    });
  }
  const rect=new T.Vector4(field.x0,field.z0,city.image.width,city.image.height);
  for(const mat of selected){
    const compile=mat.onBeforeCompile,key=mat.customProgramCacheKey();
    mat.customProgramCacheKey=()=>key+'-campus-tint';
    mat.onBeforeCompile=function(shader,renderer){
      compile.call(this,shader,renderer);
      shader.uniforms.cityMask={value:city};
      shader.uniforms.cityNight=U.uNight;
      shader.uniforms.cityRect={value:rect};
      // The shared building shader already has the world position. For
      // ordinary meshes recover it after Three applies instance transforms.
      const building=mat===buildingMaterial;
      const varying=building?'':'varying vec2 cityXZ;\n';
      if(!building)shader.vertexShader=varying+shader.vertexShader.replace('#include <project_vertex>',`
        #include <project_vertex>
        #if defined(USE_INSTANCING) && defined(CITY_AT_INSTANCE_ORIGIN)
          cityXZ = (modelMatrix * instanceMatrix[3]).xz;
        #else
          cityXZ = (cameraPosition + mvPosition.xyz * mat3(viewMatrix)).xz;
        #endif
      `);
      shader.fragmentShader=varying+'uniform sampler2D cityMask; uniform vec4 cityRect; uniform float cityNight;\n'+
        shader.fragmentShader.replace('#include <colorspace_fragment>',`
          vec2 cityUV = (${building?'vWorld.xz':'cityXZ'} - cityRect.xy) / cityRect.zw;
          float outside = smoothstep(.32, .68, texture2D(cityMask,cityUV).r);
          float grey = dot(gl_FragColor.rgb, vec3(.2126,.7152,.0722));
          vec3 haze=mix(vec3(.145,.165,.19),vec3(.019,.024,.036),cityNight);
          gl_FragColor.rgb = mix(gl_FragColor.rgb, haze + grey*mix(.55,.21,cityNight), outside);
          ${building?'gl_FragColor.rgb += vec3(.38,.36,.34)*outside*occupied.g*(1.-smoothstep(210.,750.,distance(cameraPosition,vWorld)));':''}
          #include <colorspace_fragment>
        `);
    };
  }
}

// One continuous, double-sided strip. The bottom extends below the grade
// to seal small changes in level at kerbs. Distance along the ring keeps
// the pattern the same size on slopes and across corners.
export function campusBoundary(edge,level){
  const positions=[],uv=[],indices=[];
  let length=0;
  for(let i=0;i<edge.length;i++){
    const [a,b]=edge[i],[c,d]=edge[(i+1)%edge.length];
    const span=Math.hypot(c-a,d-b),steps=Math.ceil(span/1.25);
    for(let j=i?1:0;j<=steps;j++){
      const t=j/steps,x=a+(c-a)*t,z=b+(d-b)*t,y=level(x,z);
      const along=length+t*span,k=positions.length/3;
      positions.push(x,y-.6,z,x,y+14,z);
      uv.push(along,-.6,along,14);
      if(k)indices.push(k-2,k-1,k,k,k-1,k+1);
    }
    length+=span;
  }
  const geometry=new T.BufferGeometry();
  geometry.setAttribute('position',new T.Float32BufferAttribute(positions,3));
  geometry.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
  geometry.setIndex(indices);
  const focus=new T.Vector2();
  const uniforms={focus:{value:focus},reach:{value:0},scaleY:{value:1}};
  const material=new T.ShaderMaterial({
    transparent:true,depthWrite:false,side:T.DoubleSide,forceSinglePass:true,uniforms,
    vertexShader:`
      #include <common>
      #include <logdepthbuf_pars_vertex>
      varying vec2 point, metres;
      void main(){
        point = position.xz;
        metres = uv;
        gl_Position = projectionMatrix * viewMatrix * vec4(position,1.);
        #include <logdepthbuf_vertex>
      }`,
    fragmentShader:`
      #include <logdepthbuf_pars_fragment>
      varying vec2 point, metres;
      uniform vec2 focus;
      uniform float reach, scaleY;
      void main(){
        #include <logdepthbuf_fragment>
        float dist = distance(point,focus);
        float fade = 1. - smoothstep(reach*.38,reach,dist);
        float y = metres.y/scaleY;
        float x = metres.x/scaleY;
        // A broken bright line at waist height, with a fine diamond weave
        // that dissolves into the sky. Antialias thin lines in screen space.
        vec2 grid = vec2(x+y,x-y)*1.34;
        vec2 fw = max(fwidth(grid),vec2(.001));
        vec2 stroke = 1.-smoothstep(vec2(.0),fw+.018,abs(fract(grid+.5)-.5));
        float weave = max(stroke.x,stroke.y)*(1.-smoothstep(.07,.35,max(fw.x,fw.y)));
        float aa = min(.1,fwidth(y));
        float band = 1.-smoothstep(.04,.055+aa,abs(y-1.06));
        float stripe = band*(1.-smoothstep(.33,.35,abs(fract(x*.85)-.5)));
        float foot = 1.-smoothstep(.045,.08+aa,abs(y-.105));
        float glow = exp(-3.*abs(y-.1))+.48*exp(-6.*abs(y-1.06));
        float fill = 1.-smoothstep(.4,4.2,y);
        float shine = max(foot,stripe);
        vec3 colour = mix(vec3(.012,.18,.27),vec3(.08,.85,.91),min(1.,glow+.5*weave));
        colour = mix(colour,vec3(.57,1.,.98),shine);
        float alpha = (.27+.20*weave+.4*glow)*fill+.16*band+.58*shine;
        // The clockwise strip faces out. If the follow camera swings
        // through it, keep the character and the way back unobscured.
        float lens = smoothstep(.05,.75,distance(point,cameraPosition.xz));
        if(gl_FrontFacing && distance(focus,cameraPosition.xz)>.2) lens *= .12;
        gl_FragColor = vec4(colour,min(alpha,.96)*fade*lens);
        #include <colorspace_fragment>
      }`
  });
  const mesh=new T.Mesh(geometry,material);
  mesh.name='Campus boundary';
  mesh.visible=false;
  function update(p,altitude=0){
    const distance=edgeDistance(edge,p.x,p.z);
    const scale=1+Math.min(2.25,Math.max(0,altitude-4)/28);
    // Great Newton runs directly beside the perimeter. Warn at the
    // pavement edge without painting a wall across the street view.
    const offset=p.x+221.3-.133*(p.z+229);
    const fade=Math.max(Math.abs(offset)-12,-249-p.z,p.z-58,altitude-4,0);
    const reach=(2.7+31.3*Math.min(1,fade/22))*scale;
    mesh.visible=distance<reach;
    if(mesh.visible){
      focus.set(p.x,p.z);
      uniforms.reach.value=reach;
      uniforms.scaleY.value=scale;
    }
    return distance;
  }
  return {mesh,update};
}
