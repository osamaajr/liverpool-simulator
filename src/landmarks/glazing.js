// One static view of the court, captured before the avatar is added. The
// school can use the sharp image. Elsewhere only broad sky, ground and tree
// colours survive the mip filter, so we don't mirror a specific street.
const environment={value:null};

export function captureGlazing(T,renderer,scene,sky){
  const target=new T.WebGLCubeRenderTarget(256,{generateMipmaps:true,minFilter:T.LinearMipmapLinearFilter});
  const camera=new T.CubeCamera(.25,9000,target);
  camera.position.set(96,4.2,242);
  sky.update(camera.position);
  environment.value=null; // Never sample the target while writing to it.
  camera.update(renderer,scene);
  environment.value=target.texture;
}

// Atlas rectangles in canvas pixels, top-left origin. Test the UV in the
// vertex shader: masonry and labels share batches with the windows, but no
// triangle straddles two tiles. The reflection direction is per pixel.
export function reflectPanes(material,rects=[],strength=.32,blur=3.15){
  const regions=rects.map(([x,y,w,h])=>{
    const {width,height}=material.map.image;
    return [x/width,1-(y+h)/height,(x+w)/width,1-y/height];
  });
  const inside=regions.map((_,i)=>
    `(all(greaterThanEqual(vMapUv, paneBounds[${i}].xy)) && all(lessThanEqual(vMapUv, paneBounds[${i}].zw)))`
  ).join(' || ')||'true';
  material.customProgramCacheKey=()=>'campus-glass-'+regions.length;
  material.onBeforeCompile=shader=>{
    shader.uniforms.courtView=environment;
    shader.uniforms.paneStrength={value:strength};
    shader.uniforms.paneBlur={value:blur};
    if(regions.length)shader.uniforms.paneBounds={value:new Float32Array(regions.flat())};
    const common='varying vec3 paneRay; varying float isPane;\n';
    const bounds=regions.length?`uniform vec4 paneBounds[${regions.length}];\n`:'';
    shader.vertexShader=common+bounds+shader.vertexShader.replace('#include <project_vertex>',`
      #include <project_vertex>
      isPane = (${inside}) ? 1.0 : 0.0;
      paneRay = mvPosition.xyz;
    `);
    shader.fragmentShader=common+`
      uniform samplerCube courtView;
      uniform float paneStrength;
      uniform float paneBlur;
    `+shader.fragmentShader.replace('#include <opaque_fragment>',`
      if(isPane > 0.5){
        vec3 incident = normalize(paneRay);
        vec3 ray = inverseTransformDirection(reflect(incident, normal), viewMatrix);
        vec3 sky = textureLod(courtView, ray, paneBlur).rgb;
        float haze = smoothstep(1.0,3.0,paneBlur);
        vec3 cool = vec3(0.33,0.51,0.62) * smoothstep(-0.2,0.55,ray.y);
        sky = mix(sky,vec3(dot(sky,vec3(.22,.68,.10))) + cool,0.46*haze);
        float grazing = pow(1.0 - min(1.0, abs(dot(incident,normal))), 3.0);
        // Leave pale sash bars, blinds and bright ceiling strips legible.
        float coat = paneStrength * (1.0 - 0.75 * smoothstep(0.28,0.80,diffuseColor.g));
        outgoingLight = mix(outgoingLight,sky*vec3(0.79,0.93,1.0),mix(coat,0.82,grazing));
        diffuseColor.a += (1.0 - diffuseColor.a) * 0.55 * grazing;
      }
      #include <opaque_fragment>
    `);
  };
  return material;
}

// Transparent outer skin for entrances with a real room behind the pane.
export function clearGlass(T,opacity=.36,blur=2.8){
  const mat=new T.MeshLambertMaterial({color:0x6c91a0,vertexColors:true,transparent:true,
    depthWrite:false,side:T.DoubleSide,opacity});
  mat.forceSinglePass=true;
  return reflectPanes(mat,[],.76,blur);
}
