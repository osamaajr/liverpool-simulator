import * as T from 'three';
import {U,palette} from './look.js';
import {DEFAULT_TIME,campusOccupancy,solarState,wrapTime} from './time-of-day.js';
import {bakeLights,lampGlows} from './fixtures.js';
import {glazingUniforms} from './landmarks/glazing.js';

// Baked ground irradiance, plus one moving pair of dipped beams. Luminance
// is applied before fog, colour conversion and the off-campus treatment.
const lighting=/* glsl */`
  uniform sampler2D streetMap;
  uniform vec4 streetRect, driving;
  uniform vec3 beamAxis;
  uniform float lampLevel;
  vec3 incidentLight(vec3 p){
    vec4 texel=texture2D(streetMap,(p.xz-streetRect.xy)/streetRect.zw);
    float h=texel.a*63.75-32.-p.y;
    vec3 energy=texel.rgb*1.68*smoothstep(-.75,.6,h)*(1.-smoothstep(10.,16.,h));
    if(driving.w>0.){
      vec3 delta=p-driving.xyz;
      float forward=dot(delta.xz,beamAxis.xz);
      if(forward>0.&&forward<32.){
        float side=abs(dot(delta.xz,vec2(-beamAxis.z,beamAxis.x)));
        float off=abs(side-driving.w);
        float height=delta.y-forward*beamAxis.y;
        float width=.41+forward*.28;
        float cone=1.-smoothstep(.18*width,width,off);
        float cutoff=1.-smoothstep(.09,.34+.028*forward,height);
        float dist=smoothstep(.0,1.,forward)*(1.-smoothstep(7.,32.,forward));
        energy+=vec3(1.9,1.82,1.61)*cone*dist*cutoff*smoothstep(-3.,-1.,height);
      }
    }
    return energy*lampLevel;
  }
`;

// Landmark materials have their own optics. The tower masks below are in
// Victoria's local elevation, including the return to the Quadrangle.
const accents={
  clock:`outgoingLight*=vec3(2.15,1.71,1.19);`,
  victoria:`
    vec2 tower=abs(localElevation.xz-vec2(41.85,-3.52));
    float h=localElevation.y;
    float shaft=1.-smoothstep(4.2,5.,max(tower.x,tower.y));
    float dial=exp(-.075*(h-33.56)*(h-33.56));
    float lantern=shaft*(.07+1.08*dial+.39*smoothstep(25.,29.,h))*(1.-smoothstep(37.,40.,h));
    float x=localElevation.x;
    float division=x<44.?mod(x-12.3+2.557,5.114)-2.557:
      (x<56.3?mod(x-46.1,1.88)-.94:mod(x-58.02,3.44)-1.72);
    float width=.32+.062*max(h-4.,0.);
    float fan=exp(-division*division/(width*width))*smoothstep(2.9,5.1,h);
    float wash=(.135+fan*1.24)*(1.-smoothstep(13.,22.,h));
    float facade=smoothstep(-3.,-.18,localElevation.z);
    float corner=1.-smoothstep(1.7,3.1,distance(localElevation.xz,vec2(67.,0.)));
    float flood=lantern+wash*mix(.25,1.,max(facade,corner))+.28*corner;
    outgoingLight+=diffuseColor.rgb*vec3(.96,.72,.265)*flood;
    outgoingLight+=vec3(.069,.037,.006)*min(1.,flood)*smoothstep(.02,.17,diffuseColor.r);
    outgoingLight+=diffuseColor.rgb*vec3(.36,.326,.284)*shaft*smoothstep(37.5,40.,h);
  `,
  lab:`
    float lightRow=fract(vNightWorld.y*6./12.94);
    vec3 blue=mix(vec3(.01,.039,.46),vec3(.056,.39,1.2),lightRow*lightRow);
    outgoingLight+=blue*(.28+diffuseColor.b*.85);
  `,
  tungPlinth:`
    // The fluted base is lit from the soffit. Its original vertical UV
    // survives the terrain fit, including on the curved Oxford Street corner.
    float height=smoothstep(1.73,5.52,vMapUv.y*2.56);
    outgoingLight+=diffuseColor.rgb*vec3(1.,.069,.018)*(.11+.63*height);
  `,
  tungLetters:`outgoingLight+=diffuseColor.rgb*vec3(.88,.78,.62);`,
  ribs:`outgoingLight+=diffuseColor.rgb*vec3(.94,.87,.69)*(.77+.23*cos(vNightWorld.y*.298));`,
  lantern:`
    if(vNightWorld.y>29.){
      // Backlight the coloured glass between the leads of the upper drum.
      float glass=smoothstep(.016,.09,diffuseColor.b)*(1.-smoothstep(.17,.24,diffuseColor.r));
      float key=sin(dot(floor(vNightWorld*vec3(.83,.37,.83)),vec3(1.6,2.23,1.57)));
      vec3 stained=mix(vec3(.02,.125,.69),vec3(.035,.67,.55),smoothstep(.08,.76,key));
      stained=mix(stained,vec3(1.,.65,.093),smoothstep(.9,1.,key));
      outgoingLight+=stained*glass;
    }`,
  saloon:`outgoingLight+=diffuseColor.rgb*vec3(.43,.39,.324);`,
  avatar:`outgoingLight+=diffuseColor.rgb*vec3(.057,.056,.067);`
};

// Both triangles of a rectangular window have the same bounds, including
// on oblique façades and in the non-indexed batches. Store one room value
// per bay and a ceiling gradient. This avoids vertex-order-dependent seams.
export function markRooms(geometry){
  if(!geometry.attributes.position||geometry.attributes.paneRoom)return;
  const p=geometry.attributes.position,idx=geometry.index?.array;
  const values=new T.BufferAttribute(new Uint8Array(p.count*2),2,true);
  const centre=(a,b,c)=>(Math.min(a,b,c)+Math.max(a,b,c))*.5;
  for(let j=0;j<(idx?.length??p.count);j+=3){
    const a=idx?idx[j]:j,b=idx?idx[j+1]:j+1,c=idx?idx[j+2]:j+2;
    const x=centre(p.getX(a),p.getX(b),p.getX(c)),z=centre(p.getZ(a),p.getZ(b),p.getZ(c));
    const lo=Math.min(p.getY(a),p.getY(b),p.getY(c)),hi=Math.max(p.getY(a),p.getY(b),p.getY(c));
    const seed=Math.sin(Math.floor((x+.07)/4.6)*4.419+Math.floor((lo+hi+.78)/7.2)*8.371+
      Math.floor((z+.13)/4.6)*3.192)*3125.67;
    for(let k=j;k<j+3;k++){
      const i=idx?idx[k]:k;
      values.setXY(i,seed-Math.floor(seed),(p.getY(i)-lo)/Math.max(.001,hi-lo));
    }
  }
  geometry.setAttribute('paneRoom',values);
}

function lightMaterial(material,uniforms,kind=material.userData.night){
  if(material.isShaderMaterial||material.isLineBasicMaterial)return;
  const accent=accents[kind]??'';
  const basic=material.isMeshBasicMaterial;
  const dim=basic&&kind!=='clock'&&(material.map||material.envMap||kind==='foliage');
  if(basic&&!dim&&!accent)return;
  const compile=material.onBeforeCompile,key=material.customProgramCacheKey();
  const local=kind==='victoria';
  const varyings='varying vec3 vNightWorld;\n'+(local?'varying vec3 localElevation;\n':'');
  material.customProgramCacheKey=()=>key+'-evening-'+(kind??'');
  material.onBeforeCompile=function(shader,renderer){
    compile.call(this,shader,renderer);
    Object.assign(shader.uniforms,uniforms);
    shader.vertexShader=varyings+shader.vertexShader.replace('#include <project_vertex>',`
      #include <project_vertex>
      vNightWorld=cameraPosition + mvPosition.xyz * mat3(viewMatrix);
      ${local?'localElevation=position;':''}
    `);
    // Character portraits share the rig material but have their own studio
    // lighting. Only the outdoor scene enables fog.
    shader.fragmentShader=varyings+lighting+shader.fragmentShader.replace('#include <opaque_fragment>',`
      #ifdef USE_FOG
      if(lampLevel>0.){
        ${dim?'outgoingLight*=mix(vec3(1.),vec3(.115,.16,.235),lampLevel);':''}
        ${basic&&!dim?'':'outgoingLight+=diffuseColor.rgb*incidentLight(vNightWorld);'}
        ${accent?`vec3 beforeFlood=outgoingLight;
          ${accent}
          outgoingLight=mix(beforeFlood,outgoingLight,lampLevel);`:''}
      }
      #endif
      #include <opaque_fragment>
    `);
  };
}

const smooth=T.MathUtils.smoothstep;
export function nightCycle({scene,features,sun,hemisphere,terrain,museum}){
  const baked=bakeLights(features,terrain.shift);
  const fixtures={value:0},driving=new T.Vector4(0,0,0,0),axis=new T.Vector3();
  const uniforms={streetMap:{value:baked.map},streetRect:{value:baked.rect},lampLevel:fixtures,
    driving:{value:driving},beamAxis:{value:axis}};
  const materials=new Set();
  scene.traverse(o=>{
    if(!o.isMesh)return;
    if(Array.isArray(o.material))o.material.forEach(m=>materials.add(m));
    else{
      materials.add(o.material);
      if(o.material.userData.rooms&&o.material.userData.night!=='lab')markRooms(o.geometry);
    }
  });
  for(const m of materials)lightMaterial(m,uniforms);
  const glows=lampGlows(baked.geometry,fixtures);
  scene.add(glows);

  // Interpolate linear-light colours by elevation, not by wall-clock hour.
  // Each row runs from deep night through blue hour, horizon, gold and day.
  const elevations=[-11,-6,-.8,6,18];
  const colours=[
    [scene.fog.color,          0x263656,0x58678d,0xc299a4,0xffd4b4,0xd5e6ff],
    [hemisphere.color,         0x576f9d,0x788cba,0xb8b5ce,0xd2d8f4,0xe4f1ff],
    [hemisphere.groundColor,   0x554d61,0x655870,0xa27e7a,0xe1b098,0xffe4d0],
    [sun.color,                0x455881,0x384572,0xff8967,0xffb976,0xffefd6],
    [U.uHorizon.value,         0x303c62,0x686996,0xd59da7,0xffdcb9,palette.horizon],
    [U.uHorizonSun.value,      0x493a54,0xec8167,0xffae68,0xffe0a1,palette.horizonSun],
    [U.uSkyTop.value,          0x0c1531,0x162c62,0x394586,0x4066a8,palette.skyTop],
    [U.uSkyMid.value,          0x1e3260,0x45559c,0x9974a3,0x95b0da,palette.skyMid],
    [U.uSunColor.value,        0x000000,0xff9471,0xffe099,0xffefc4,palette.sun]
  ].map(([target,...values])=>[target,values.map(v=>new T.Color(v))]);
  const tints=[
    [U.uSunTint.value,[.084,.124,.218],[.16,.2,.35],[.64,.43,.37],[1,.72,.48],palette.sunTint],
    [U.uShadeMul.value,[.045,.06,.11],[.085,.11,.2],[.28,.26,.38],[.49,.51,.68],palette.shadeMul],
    [U.uBounce.value,[.012,.009,.007],[.025,.018,.024],[.065,.036,.034],[.095,.057,.031],palette.bounce]
  ].map(([target,...values])=>[target,values.map(v=>new T.Vector3(...v))]);
  const sky={},key=U.uKeyDir.value,moon=U.uMoonDir.value,solar=U.uSunDir.value;
  const northPole=new T.Vector3(0,.803,-.596).normalize();
  const dawn=new T.Color(0xffc9aa),morning=new T.Color(0x8b9fca);
  let shown,offset=0,elapsed=0;

  function set(minutes){
    if(shown===minutes)return;
    shown=minutes;
    solarState(minutes,sky);
    const {altitude,night,twilight,dusk}=sky;
    solar.set(sky.x,sky.y,sky.z).normalize();
    // A nearly full moon on the opposite side of the sky. Keep the direct
    // light above ground and let it fade between sun and moon at twilight.
    moon.copy(solar).negate().applyAxisAngle(northPole,.22);
    key.lerpVectors(moon,solar,smooth(altitude,-5,0));
    key.y=Math.max(.08,key.y);
    key.normalize();
    sun.position.copy(sun.target.position).addScaledVector(key,124);
    sun.intensity=2.25*smooth(altitude,-2,9)+1.1*(1-smooth(altitude,-8,-2));
    U.uNight.value=night;
    U.uTwilight.value=twilight;
    U.uDusk.value=dusk;
    U.uSkyRotation.value=sky.rotation;
    fixtures.value=sky.lamps;
    glazingUniforms.uRooms.value=sky.rooms;
    glazingUniforms.uOccupancy.value=campusOccupancy(minutes);
    glows.visible=fixtures.value>0;
    let i=0;
    while(i<elevations.length-2&&altitude>elevations[i+1])i++;
    const f=smooth(altitude,elevations[i],elevations[i+1]);
    for(const [target,values] of colours)target.lerpColors(values[i],values[i+1],f);
    for(const [target,values] of tints)target.lerpVectors(values[i],values[i+1],f);
    const firstLight=twilight*(1-dusk);
    U.uHorizonSun.value.lerp(dawn,.64*firstLight);
    U.uSkyMid.value.lerp(morning,.65*firstLight);
    museum?.userData.setTime(minutes);
  }
  set(DEFAULT_TIME);

  // The N shortcut condenses a few hours into a short time lapse. Scrubbing
  // in Settings is immediate, even when pausing halfway through that fade.
  function skipTo(minutes){
    // Cross sunrise on the way to noon and sunset on the way to night.
    // During a skip, a second tap can reverse it along the shorter arc.
    const reversing=offset!==0;
    offset=-wrapTime(minutes-shown);
    if(reversing&&offset< -720)offset+=1440;
    elapsed=0;
  }
  function snap(minutes,player){
    offset=0;
    update(0,minutes,player);
  }
  function update(dt,minutes,player){
    if(offset){
      elapsed+=dt;
      if(elapsed>=1.8)offset=0;
    }
    set(offset?wrapTime(minutes+offset*(1-smooth(elapsed,0,1.8))):minutes);
    const car=player?.drivenCar;
    const dipped=fixtures.value>.05;
    car?.setLights?.(dipped,player.state);
    if(car&&dipped){
      axis.setFromMatrixColumn(car.frame,0).normalize();
      driving.set(car.point.x+axis.x*car.length,car.point.y+.7,car.point.z+axis.z*car.length,car.width*.68);
    }else driving.w=0;
  }

  // Reuse the expensive campus shadow map between small changes of angle.
  const shadowDirection=new T.Vector3();
  const shadowStep=Math.cos(.55*Math.PI/180);
  function updateShadows(shadowMap,x,z){
    if(Math.hypot(x-sun.target.position.x,z-sun.target.position.z)>56){
      sun.target.position.set(x,terrain.heightAt(x,z),z);
      sun.position.copy(sun.target.position).addScaledVector(key,124);
      shadowMap.needsUpdate=true;
    }
    if(shadowDirection.dot(key)<shadowStep)shadowMap.needsUpdate=true;
    if(shadowMap.needsUpdate)shadowDirection.copy(key);
  }
  function lightPlayer(rig){
    // All outfits share one flat-shaded material.
    rig.traverse(o=>{
      const m=o.material;
      if(!m?.isMeshLambertMaterial||materials.has(m))return;
      materials.add(m);
      lightMaterial(m,uniforms,'avatar');
      m.needsUpdate=true;
    });
  }
  return {update,lightPlayer,snap,skipTo,updateShadows,count:baked.count};
}
