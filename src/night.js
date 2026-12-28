import * as T from 'three';
import {U,palette} from './look.js';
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
export function nightCycle({scene,features,sun,hemisphere,terrain}){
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

  const colours=[
    [scene.fog.color,0xd5e6ff,0x25365c],
    [hemisphere.color,0xe4f1ff,0x52658c],
    [hemisphere.groundColor,0xffe4d0,0x554f63],
    [sun.color,0xffefd6,0x35466a],
    [U.uHorizon.value,palette.horizon,0x25365c],
    [U.uHorizonSun.value,palette.horizonSun,0x5a435b],
    [U.uSkyTop.value,palette.skyTop,0x101a32],
    [U.uSkyMid.value,palette.skyMid,0x253865],
    [U.uSunColor.value,palette.sun,0x000000]
  ].map(([target,day,dark])=>[target,new T.Color(day),new T.Color(dark)]);
  const tints=[
    [U.uSunTint.value,palette.sunTint,[.073,.102,.185]],
    [U.uShadeMul.value,palette.shadeMul,[.042,.055,.096]],
    [U.uBounce.value,palette.bounce,[.012,.009,.007]]
  ].map(([target,day,dark])=>[target,new T.Vector3(...day),new T.Vector3(...dark)]);
  let progress=0;
  function set(t){
    progress=t;
    const night=smooth(t,0,1),twilight=4*night*(1-night);
    U.uNight.value=night;
    fixtures.value=smooth(t,.42,.94);
    glazingUniforms.uRooms.value=smooth(t,.28,.88);
    glows.visible=fixtures.value>0;
    for(const [target,day,dark] of colours)target.lerpColors(day,dark,night);
    for(const [target,day,dark] of tints)target.lerpVectors(day,dark,night);
    // The sky holds colour briefly after the last direct sunlight.
    U.uHorizonSun.value.r+=.23*twilight;
    U.uHorizonSun.value.b*=1-.47*twilight;
    sun.color.b*=1-.54*twilight;
  }
  set(progress);
  function update(dt,night,player){
    const end=+night;
    if(progress!==end)set(T.MathUtils.clamp(end-progress,-dt*.55,dt*.55)+progress);
    const car=player.drivenCar;
    if(car&&progress>0){
      axis.setFromMatrixColumn(car.frame,0).normalize();
      driving.set(car.point.x+axis.x*car.length,car.point.y+.7,car.point.z+axis.z*car.length,car.width*.68);
    }else driving.w=0;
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
  return {update,lightPlayer,snap:value=>set(+value),count:baked.count};
}
