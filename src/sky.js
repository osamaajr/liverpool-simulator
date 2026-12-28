// sky.js: a painted gradient sky dome. Horizon -> mid -> zenith, a little deeper on the side away from the sun, a
// soft halo and a sun disc. The horizon uses the same horizonColor() as the fog (look.js), so terrain and buildings
// melt into the sky with no seam. It follows the camera, so it never gets closer.
import * as THREE from 'three';
import { U, LIGHT, FOG } from './look.js';

export function buildSky() {
  const bytes=new Uint8Array(256*256);
  let seed=1842;
  for(let i=0;i<bytes.length;i++){seed=Math.imul(seed,1664525)+1013904223|0;bytes[i]=seed>>>24}
  const noise=new THREE.DataTexture(bytes,256,256,THREE.RedFormat);
  noise.wrapS=noise.wrapT=THREE.RepeatWrapping;
  noise.minFilter=noise.magFilter=THREE.LinearFilter;noise.needsUpdate=true;
  const mesh = new THREE.Mesh(new THREE.SphereGeometry(7000, 32, 16), new THREE.ShaderMaterial({
    side: THREE.BackSide, depthWrite: false,
    uniforms: { ...U, noiseMap:{value:noise} },
    vertexShader: /* glsl */`
      varying vec3 vDir;
      void main() { vDir = position; gl_Position = projectionMatrix * viewMatrix * modelMatrix * vec4(position, 1.0); }`,
    fragmentShader: /* glsl */`${LIGHT}${FOG}
      uniform sampler2D noiseMap;
      uniform vec3 uSkyTop, uSkyMid, uSunColor;
      varying vec3 vDir;
      void main() {
        vec3 d = normalize(vDir);
        float h = clamp(d.y, -0.2, 1.0), sd = max(dot(d, uSunDir), 0.0);
        vec3 hor = horizonColor(d);
        vec3 sky = h < 0.18 ? mix(hor, uSkyMid, smoothstep(0.0, 0.18, h)) : mix(uSkyMid, uSkyTop, smoothstep(0.18, 0.85, h));
        sky *= mix(0.92, 1.0, 0.5 + 0.5 * dot(normalize(d.xz + 1e-5), normalize(uSunDir.xz + 1e-5))); // deeper away from the sun
        sky += uSunColor * (0.25 * pow(sd, 16.0) + smoothstep(0.9993, 0.9996, sd));                 // halo and disc
        vec2 p = d.xz / max(.08,d.y) * .014;
        float cloud=0.;
        for(int j=0;j<6;j++){
          cloud+=texture2D(noiseMap,p).r*exp2(-float(j)-1.);
          p=mat2(1.72,1.12,-1.12,1.72)*p;
        }
        float veil=smoothstep(.55,.84,cloud)*.78*smoothstep(.03,.29,h);
        sky=mix(sky,vec3(1.,.993,.975),veil);
        if(uNight>0.){
          // Light reflected from the city collects on the undersides of
          // broken clouds. Keep the horizon continuous with the street fog.
          vec3 dark=mix(hor,vec3(.009,.034,.139),smoothstep(.0,.17,h));
          dark=mix(dark,uHorizon,smoothstep(0.,.075,-d.y));
          dark=mix(dark,vec3(.002,.005,.026),smoothstep(.18,.91,h));
          vec3 moon=normalize(vec3(-.52,.44,-.74));
          float r=distance(d,moon);
          dark+=vec3(.09,.125,.22)*(.22*exp(-r*6.)+.56*exp(-r*43.));
          float aa=max(.0005,fwidth(r));
          float disc=1.-smoothstep(.008-aa,.008+aa,r);
          float phase=smoothstep(-.0065,.0015,d.x-moon.x+.38*(d.y-moon.y));
          dark+=disc*vec3(.85,.91,1.)*mix(.13,1.,phase);
          // A few stars survive urban skyglow. Stereographic coordinates
          // keep them fixed to the sky across the azimuth seam and zenith.
          vec2 pStar=d.xz*145./(1.+max(h,0.));
          vec2 cell=floor(pStar);
          float seed=texture2D(noiseMap,(cell+.5)/256.).r;
          vec2 offset=fract(cell.yx*vec2(.382,.718))*.66+.17;
          float star=1.-smoothstep(.0,.14,length(fract(pStar)-offset));
          dark+=smoothstep(.985,1.,seed)*star*.35*smoothstep(.18,.72,h);
          vec3 cloudLight=mix(vec3(.088,.074,.099),vec3(.038,.052,.099),smoothstep(.09,.57,h));
          dark=mix(dark,cloudLight+.04*exp(-r*6.),smoothstep(.47,.81,cloud)*smoothstep(.064,.23,h));
          sky=mix(sky,dark,uNight);
        }
        gl_FragColor = vec4(sky, 1.0);
        #include <colorspace_fragment>
      }`,
  }));
  mesh.renderOrder = -1;
  mesh.frustumCulled = false;
  return { mesh, update: cam => mesh.position.copy(cam) };
}
