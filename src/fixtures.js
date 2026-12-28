import * as T from 'three';

// Save the optical centre before the builders merge a whole street into a
// single mesh. The same local frame positions the housing and the light.
export function fixture(group,frame,x,y,z,kind='street',aim=0){
  const p=new T.Vector3(x,y,z).applyMatrix4(frame);
  const target=new T.Vector3(x,y,z+aim).applyMatrix4(frame);
  (group.userData.fixtures??=[]).push({p,target,kind});
}

// Existing street kits use a few families of frosted glass. Only match
// untextured lenses in the paint batch, never wall cladding, glazing or
// paving. Bespoke fittings with different optics call fixture directly.
const lanterns=new Set([0xe0dfce,0xe4dfcc,0xf8f1d8,0xfff6db,0xe3e5d9,0xe0e0d4,
  0xe6e4d4,0xe4dfd1,0xffebaf,0xffefc9,0xfff6d7,0xffefd0,0xfff9d4,0xfff3d5]);
export function lens(y,w,h,d,colour){
  if(y<2.3||y>11||w>1.65||d>1.9||typeof colour!=='number')return;
  if(w<=.16&&h<=.16){
    if(colour===0xff4931)return 'stop';
    if(colour===0x46ed9d||colour===0x54efae)return 'signal';
  }
  if(lanterns.has(colour)&&h<=1)return 'lantern';
  if((colour===0xefe7d1||colour===0xf5f5ec)&&w<.14&&h>1)return 'column';
  if(h>.14||h<.012||w<.07||d<.045)return;
  const warm=(colour>>16)>=246&&(colour>>8&255)>=225&&(colour&255)>=174&&(colour&255)<236;
  if(warm)return y>4.15&&Math.max(w,d)>.18?'street':'porch';
}

const optics={
  street:  {radius:13, rgb:[1,.79,.54], strength:.86, size:1.9},
  flood:   {radius:14, rgb:[1,.75,.42], strength:.59, size:2.45},
  lantern: {radius:10, rgb:[1,.57,.24], strength:.94, size:2.1},
  column:  {radius:10, rgb:[1,.87,.67], strength:1.03,size:1.2},
  porch:   {radius:5,  rgb:[1,.62,.31], strength:.55, size:1.08},
  downlight:{radius:4, rgb:[1,.78,.52], strength:.22, size:.7},
  pendant: {radius:4.4,rgb:[1,.55,.2],  strength:.24, size:1.2},
  festoon: {radius:3.6,rgb:[1,.48,.15], strength:.094,size:.75},
  pool:    {radius:6,  rgb:[1,.66,.35], strength:.67, size:0},
  court:   {radius:13, rgb:[.78,.9,1],  strength:.62, size:2.3},
  uplight: {radius:4,  rgb:[1,.62,.26], strength:.45, size:.68},
  signal:  {radius:0,  rgb:[.08,1,.49], strength:0,   size:1.05},
  stop:    {radius:0,  rgb:[1,.045,.015],strength:0,  size:1.05}
};

// Bake the stationary lights only once. One texel per metre, with a
// zero-energy margin. Alpha is the local height of the brightest fitting
// so street lighting falls away above its source even on the hill.
export function bakeLights(root,shift){
  const lamps=[],bounds=new T.Box2();
  root.updateWorldMatrix(true,true);
  root.traverse(group=>{
    for(const {p,target,kind} of group.userData.fixtures??[]){
      const pos=p.clone().applyMatrix4(group.matrixWorld);
      pos.y+=shift(pos.x,pos.z);
      const {x,z}=target.clone().applyMatrix4(group.matrixWorld);
      lamps.push({pos,x,z,kind});
      bounds.expandByPoint(new T.Vector2(x,z));
    }
  });
  if(!lamps.length)bounds.expandByPoint(new T.Vector2());
  bounds.expandByScalar(16);
  const {x:x0,y:z0}=bounds.min;
  const w=Math.ceil(bounds.max.x-x0),d=Math.ceil(bounds.max.y-z0);
  const data=new Uint8Array(w*d*4),peak=new Uint8Array(w*d);
  const positions=[],colours=[],sizes=[],profiles=[];
  function glow(p,size,rgb,dy,profile=0){
    profiles.push(profile);
    positions.push(p.x,p.y+dy,p.z);
    sizes.push(size);
    colours.push(...rgb);
  }
  for(const {pos,x,z,kind} of lamps){
    const {radius:r,rgb,strength,size}=optics[kind];
    if(kind==='column'){
      // A continuous diffuser with soft edges, no point-like bulb.
      for(let y=-1;y<=1;y+=.2)glow(pos,size,rgb,y,1);
    }else if(size)glow(pos,size,rgb,kind==='street'||kind==='porch'?-.05:0);
    if(!r)continue;
    const u=x-x0-.5,v=z-z0-.5;
    for(let j=Math.ceil(v-r);j<=v+r;j++){
      for(let i=Math.ceil(u-r);i<=u+r;i++){
        const q=((i-u)**2+(j-v)**2)/(r*r);
        if(q>=1)continue;
        const power=strength*(1-q)**2/(1+3*q),k=i+j*w;
        for(let c=0;c<3;c++)data[k*4+c]=Math.min(255,data[k*4+c]+Math.round(150*power*rgb[c]));
        if(power*200>peak[k]){
          peak[k]=Math.round(power*200);
          data[k*4+3]=Math.max(0,Math.min(255,Math.round((pos.y+32)*4)));
        }
      }
    }
  }
  const map=new T.DataTexture(data,w,d);
  map.minFilter=map.magFilter=T.LinearFilter;
  map.needsUpdate=true;
  const geometry=new T.BufferGeometry();
  geometry.setAttribute('profile',new T.Uint8BufferAttribute(profiles,1));
  geometry.setAttribute('position',new T.Float32BufferAttribute(positions,3));
  geometry.setAttribute('tint',new T.Float32BufferAttribute(colours,3));
  geometry.setAttribute('diameter',new T.Float32BufferAttribute(sizes,1));
  return {map,rect:new T.Vector4(x0,z0,w,d),geometry,count:lamps.length};
}

// One depth-tested batch. Bias towards the front of each diffuser by a
// few centimetres so the housing doesn't obscure its own glow.
export function lampGlows(geometry,brightness){
  const pixelHeight={value:1};
  const mat=new T.ShaderMaterial({
    uniforms:{pixelHeight,brightness},transparent:true,depthWrite:false,blending:T.AdditiveBlending,
    vertexShader:`
      attribute vec3 tint;
      attribute float diameter,profile;
      uniform float pixelHeight,brightness;
      varying vec3 light;
      varying float style;
      void main(){
        style=profile;
        vec4 p=modelViewMatrix*vec4(position,1.);
        float depth=max(.1,-p.z);
        p.xyz-=normalize(p.xyz)*min(.28,depth*.08);
        gl_Position=projectionMatrix*p;
        float size=.5*pixelHeight*projectionMatrix[1][1]*diameter/depth;
        gl_PointSize=clamp(size,4.,190.);
        light=tint*brightness*(1.-smoothstep(110.,265.,depth))*smoothstep(.2,1.,depth);
      }`,
    fragmentShader:`
      varying vec3 light;
      varying float style;
      void main(){
        float r=length(gl_PointCoord-.5)*2.;
        float glow=1.-smoothstep(.025,.108,r)+.29*exp(-6.*r)+.034*(1.-smoothstep(.0,1.,r));
        if(style>.5)glow=.45*(1.-smoothstep(.04,.32,r))+.08*exp(-4.*r);
        gl_FragColor=vec4(light,glow);
        #include <colorspace_fragment>
      }`
  });
  const points=new T.Points(geometry,mat);
  points.name='Campus lamp glow';
  points.onBeforeRender=renderer=>{pixelHeight.value=renderer.domElement.height};
  points.renderOrder=2;
  return points;
}
