import {U} from '../look.js';
import {fillReflection,probeSizes} from '../reflections.js';

// Only a subset of bays can be lit, even at peak occupancy.
export const roomThreshold=.48;

// The player moves, the scenery doesn't. Share these startup captures between
// the detailed landmark materials and the procedural windows on ordinary blocks.
export const glazingUniforms={
  quadView:{value:null}, doverView:{value:null}, streetView:{value:null}, courtView:{value:null}, libraryView:{value:null},
  glazingReady:{value:false},uRooms:{value:0},uOccupancy:{value:1},
  glassTwilight:U.uTwilight,glassSun:U.uSunDir,glassHorizon:U.uHorizonSun
};

export function captureGlazing(T,renderer,scene,sky,street,library,pack){
  function capture(name,x,y,z){
    const target=new T.WebGLCubeRenderTarget(probeSizes[name],{generateMipmaps:true,minFilter:T.LinearMipmapLinearFilter});
    if(fillReflection(T,target,pack?.[name]))return target.texture;
    const camera=new T.CubeCamera(.25,9000,target);
    camera.position.set(x,y+(scene?.userData?.shift?.(x,z)??0),z);
    sky.update(camera.position);
    camera.update(renderer,scene);
    return target.texture;
  }
  // No glass samples a target while it's being written.
  glazingUniforms.glazingReady.value=false;
  glazingUniforms.quadView.value=capture('quad',4.5,4.2,0);
  // Street-level glazing here faces the former infirmary and its arcades.
  glazingUniforms.doverView.value=capture('dover',-80.23,4.25,-88.83);
  glazingUniforms.courtView.value=capture('court',96,4.2,242);
  glazingUniforms.streetView.value=street;
  glazingUniforms.libraryView.value=library;
  glazingUniforms.glazingReady.value=true;
}

// Cross-fade only at district boundaries. Use the pane position rather than
// the player's position, so the image stays continuous along a curtain wall.
export const glazingShader=/* glsl */`
  uniform samplerCube quadView, doverView, streetView, courtView, libraryView;
  uniform bool glazingReady;
  uniform float uRooms, uOccupancy, glassTwilight;
  const float roomThreshold=${roomThreshold};
  uniform vec3 glassSun, glassHorizon;
  // Keep neighbouring panes on the same timetable. Desk lamps switch on
  // at different light levels, then rooms empty gradually after teaching.
  // Leave a few circulation lights on even at the quietest hour.
  vec3 roomLight(float seed,float occupancy){
    float start=.36*fract(seed*19.73);
    float closing=fract(seed*37.17+.25);
    float on=smoothstep(start,start+.45,uRooms)
      *smoothstep(closing-.065,closing+.065,.09+.98*occupancy);
    vec3 warm=mix(vec3(.43,.19,.054),vec3(.95,.67,.35),fract(seed*15.1));
    return on*(seed>.91 ? vec3(.47,.58,.64) : warm);
  }
  vec3 roomLight(float seed){return roomLight(seed,uOccupancy);}
  vec3 campusView(vec3 p, vec3 ray, float blur){
    // Lift the view on upper floors. A soft focus keeps remote landmarks
    // indistinct, while the school's sharp garden glass keeps its own view.
    float soft = smoothstep(0.3, 1.8, blur);
    ray.y += soft * clamp((p.y - 4.2) / 36.0, -0.1, 0.38);
    float lod = blur + soft * 0.65 * smoothstep(115.0, 295.0, abs(p.x - 72.0));
    vec3 image;
    if(p.z < 44.0){
      image = textureLod(quadView, ray, lod).rgb;
      if(p.z < 0.0 && p.z > -125.0 && p.x < -31.0 && p.x > -128.0){
        float west = smoothstep(-128.0,-105.0,p.x)*(1.0-smoothstep(-55.0,-31.0,p.x));
        float north = smoothstep(-125.0,-94.0,p.z)*(1.0-smoothstep(-60.0,0.0,p.z));
        image = mix(image,textureLod(doverView,ray,lod).rgb,west*north);
      }
      if(p.z > 12.0) image = mix(image, textureLod(streetView, ray, lod + 0.58).rgb, smoothstep(12.0,44.0,p.z));
    }else if(p.z < 177.0){
      image = textureLod(streetView, ray, lod + 0.58).rgb;
      if(p.z > 126.0) image = mix(image, textureLod(courtView, ray, lod).rgb, smoothstep(126.0,177.0,p.z));
    }else if(p.z < 369.0){
      image = textureLod(courtView, ray, lod).rgb;
      if(p.z > 311.0) image = mix(image, textureLod(libraryView, ray, lod).rgb, smoothstep(311.0,369.0,p.z));
    }else{
      image = textureLod(libraryView, ray, lod).rgb;
    }
    // Recolour the daylight probes without rebuilding cubemaps each frame.
    // Only panes reflecting the low sun catch the warm band at the horizon.
    vec3 tint=mix(vec3(.79,.93,1.),vec3(.045,.085,.18),uRooms);
    if(glassTwilight>0.){
      float facing=max(dot(normalize(ray),glassSun),0.);
      float band=pow(facing,6.)*(1.-smoothstep(.08,.54,abs(ray.y)));
      tint=mix(tint,tint*vec3(.75,.72,.86)+glassHorizon*band,glassTwilight);
    }
    return image*tint;
  }
  float glassGrazing(vec3 incident, vec3 n){
    return pow(1.0 - min(1.0, abs(dot(incident,n))), 4.0);
  }
`;

// Atlas rectangles in canvas pixels, top-left origin. The optional fifth
// number attenuates the coat over blinds, backed displays or secondary doors.
// No triangle straddles two tiles. On opaque Gothic windows the texture's
// alpha channel can mask out the arch and bars within a single tile.
export function reflectPanes(material,rects=[],strength=.34,blur=2.05,alphaMask=false){
  const regions=rects.map(([x,y,w,h])=>{
    const {width,height}=material.map.image;
    return [x/width,1-(y+h)/height,(x+w)/width,1-y/height];
  });
  const coverage=regions.map((_,i)=>
    `if(all(greaterThanEqual(vMapUv, paneBounds[${i}].xy)) && all(lessThanEqual(vMapUv, paneBounds[${i}].zw))) paneWeight = paneWeights[${i}];`
  ).join('\n');
  material.userData.rooms=blur<=4;
  material.customProgramCacheKey=()=>'campus-glass-'+regions.length+'-'+alphaMask+'-'+material.userData.rooms;
  material.onBeforeCompile=shader=>{
    Object.assign(shader.uniforms,glazingUniforms);
    shader.uniforms.paneStrength={value:strength};
    shader.uniforms.paneBlur={value:blur};
    shader.uniforms.overnight={value:material.userData.overnight??0};
    if(regions.length){
      shader.uniforms.paneBounds={value:new Float32Array(regions.flat())};
      shader.uniforms.paneWeights={value:new Float32Array(rects.map(r=>r[4]??1))};
    }
    const common='varying vec3 paneRay; varying float paneWeight; varying vec2 room;\n';
    const bounds=regions.length?`uniform vec4 paneBounds[${regions.length}]; uniform float paneWeights[${regions.length}];\n`:'';
    shader.vertexShader='attribute vec2 paneRoom;\n'+common+bounds+shader.vertexShader.replace('#include <project_vertex>',`
      #include <project_vertex>
      paneWeight = ${regions.length?'0.0':'1.0'};
      ${coverage}
      paneRay = mvPosition.xyz * mat3(viewMatrix);
      room=paneRoom;
    `);
    shader.fragmentShader=common+glazingShader+`
      uniform float paneStrength, paneBlur, overnight;
    `+shader.fragmentShader.replace('#include <opaque_fragment>',`
      if(glazingReady && paneWeight > 0.0){
        vec3 incident = normalize(paneRay);
        vec3 n = normal * mat3(viewMatrix);
        vec3 sky = campusView(cameraPosition + paneRay, reflect(incident,n), paneBlur);
        float grazing = glassGrazing(incident,n);
        float mask = paneWeight${alphaMask?' * clamp(2.0 * (1.0 - diffuseColor.a), 0.0, 1.0)':''};
        // Keep pale blinds, light fittings and painted sashes visible.
        float coat = paneStrength * (1.0 - 0.75 * smoothstep(0.28,0.80,diffuseColor.g));
        outgoingLight = mix(outgoingLight,sky,mask * mix(coat,0.82,grazing));
        diffuseColor.a += (1.0 - diffuseColor.a) * mask * 0.55 * grazing;
        ${material.userData.night==='lab'||blur>4?'':`
        if(uRooms>0. && room.x>roomThreshold){
          // Preserve mullions, blinds and dark window frames in the atlas.
          float light=smoothstep(.023,.22,diffuseColor.g)*(1.-smoothstep(.48,.9,diffuseColor.r));
          #ifdef FRITTED_GLASS
            // Full-strength panes are offices. The pale ceramic dots on
            // their glass soften the glow rather than punching holes in it.
            if(paneWeight>.99){
              float opening=smoothstep(.05,.12,room.y)*(1.-smoothstep(.80,.86,room.y));
              float interior=smoothstep(.012,.09,diffuseColor.g);
              float fixture=smoothstep(.08,.28,diffuseColor.r-diffuseColor.b);
              light=opening*(interior*(.77-.44*diffuseColor.r)+.65*fixture);
            }
          #endif
          light*=1.-smoothstep(.32,.78,abs(n.y));
          light*=mix(.54,1.14,smoothstep(.04,.94,room.y));
          outgoingLight+=roomLight(room.x,max(overnight,uOccupancy))*mask*light*uRooms*(.98-.53*grazing);
        }`}
      }
      #include <opaque_fragment>
    `);
  };
  return material;
}

// Transparent outer skin for entrances with a real room behind the pane.
export function clearGlass(T,opacity=.36,blur=1.65){
  const mat=new T.MeshLambertMaterial({color:0x6c91a0,vertexColors:true,transparent:true,
    depthWrite:false,side:T.DoubleSide,opacity});
  mat.forceSinglePass=true;
  return reflectPanes(mat,[],.76,blur);
}
