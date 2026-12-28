// A camera-centred sky dome. The clock drives every layer, including the
// drift of clouds, so pausing and scrubbing time also work in flight.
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
      void main() {
        vDir = position;
        gl_Position = projectionMatrix * viewMatrix * modelMatrix * vec4(position, 1.0);
        gl_Position.z = gl_Position.w;
      }`,
    fragmentShader: /* glsl */`${LIGHT}${FOG}
      uniform sampler2D noiseMap;
      uniform vec3 uSkyTop, uSkyMid, uSunColor;
      varying vec3 vDir;

      float disc(float r, float radius) {
        float aa = max(.0003, .6 * fwidth(r));
        return 1. - smoothstep(radius - aa, radius + aa, r);
      }

      // Rotate the star field about the north celestial pole at Liverpool's
      // latitude. Stereographic projection avoids seams across the zenith.
      float stars(vec3 d, vec2 turn) {
        vec2 p = vec2(d.x, .596 * d.y + .803 * d.z) * 112. / max(.35, 1. + .803 * d.y - .596 * d.z);
        p = mat2(turn.x, -turn.y, turn.y, turn.x) * p;
        vec2 cell = floor(p);
        float seed = texture2D(noiseMap, (cell + .5) / 256.).r;
        vec2 offset = fract(cell.yx * vec2(.382, .718)) * .66 + .17;
        float width = clamp(length(fwidth(p)) * .68, .115, .22);
        float star = 1. - smoothstep(0., width, length(fract(p) - offset));
        return smoothstep(.984, 1., seed) * star * (.036 / width) * smoothstep(.14, .64, d.y);
      }

      void main() {
        vec3 d = normalize(vDir);
        float h = d.y, sd = max(dot(d, uSunDir), 0.);
        float above = smoothstep(-.001, .001, h);
        vec2 turn = vec2(cos(uSkyRotation), sin(uSkyRotation));

        // Match the street fog right at the horizon. First and last light
        // extend a narrow rose / apricot band above the eastern / western skyline.
        vec3 sky = mix(horizonColor(d), uSkyMid, smoothstep(0., .23, h));
        sky = mix(sky, uSkyTop, smoothstep(.12, .91, h));
        sky *= 1. - .065 * (1. - sd) * smoothstep(0., .26, h);
        sky = mix(sky, uHorizon, smoothstep(0., .075, -h));
        vec3 peach = mix(vec3(1., .43, .38), vec3(1., .26, .085), uDusk);
        float band = smoothstep(.0, .08, h) * (1. - smoothstep(.11, .48, h));
        sky += peach * uTwilight * band * (.036 + .29 * pow(sd, 4.));

        float sunR = distance(d, uSunDir);
        float halo = (.21 * pow(sd, 16.) + .37 * exp(-sunR * 15.)) * smoothstep(-.105, .09, uSunDir.y);
        sky += uSunColor * (halo * smoothstep(0., .065, h) + above * disc(sunR, .009));

        float moonHalo = 0.;
        if (uNight > 0.) {
          sky += stars(d, turn) * smoothstep(.48, 1., uNight);
          float r = distance(d, uMoonDir);
          moonHalo = exp(-r * 6.) * uNight * smoothstep(.0, .08, h);
          sky += vec3(.09, .125, .22) * (.22 * moonHalo + .56 * exp(-r * 43.) * uNight * above);
          // The illuminated limb faces the sun, even after the sun has set.
          vec3 offset = (d - uMoonDir) / .008;
          vec3 normal = offset - uMoonDir * sqrt(max(0., 1. - dot(offset, offset)));
          float phase = smoothstep(-.12, .12, dot(normal, uSunDir));
          vec3 moon = mix(vec3(.065, .085, .15), vec3(.84, .91, 1.), phase);
          sky = mix(sky, moon, disc(r, .008) * above * uNight);
        }

        // Broken clouds sit in front of both discs. Thin edges catch the
        // low sun while thicker cloud stays mauve, then picks up urban light.
        if (h > .025) {
          vec2 p = d.xz * .014 / (h + .045) + turn * .014;
          float cloud = 0.;
          for (int j = 0; j < 6; j++) {
            cloud += texture2D(noiseMap, p).r * exp2(-float(j) - 1.);
            p = mat2(1.72, 1.12, -1.12, 1.72) * p;
          }
          float thickness = smoothstep(.56, .82, cloud);
          vec3 day = mix(vec3(1., .993, .975), vec3(.65, .74, .83), thickness);
          vec3 night = mix(vec3(.079, .063, .09), vec3(.026, .038, .079), smoothstep(.07, .57, h));
          vec3 light = mix(night + .055 * moonHalo, day, smoothstep(-.10, .24, uSunDir.y));
          vec3 rim = mix(vec3(.22, .17, .26), vec3(.064, .061, .124), thickness);
          rim += peach * (.16 + .85 * sd * sd) * (1. - .84 * thickness);
          light = mix(light, rim, uTwilight);
          float veil = smoothstep(.53 - .046 * uNight, .81, cloud) * smoothstep(.025, .2, h);
          sky = mix(sky, light, veil * .91);
        }
        gl_FragColor = vec4(sky, 1.0);
        #include <colorspace_fragment>
      }`,
  }));
  // Draw after opaque buildings and terrain so depth testing can skip
  // covered pixels before evaluating the cloud and star layers.
  mesh.renderOrder = 1;
  mesh.frustumCulled = false;
  return { mesh, update: cam => mesh.position.copy(cam) };
}
