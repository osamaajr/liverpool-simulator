import * as T from 'three';

// Draw the student and campus together. The depth at each pixel controls
// defocus, so paving near the shoes and details on the face stay sharp.
export function portraitLens(renderer){
  const image=new T.WebGLRenderTarget(1,1,{
    samples:4,depthTexture:new T.DepthTexture(1,1),colorSpace:T.SRGBColorSpace
  });
  // A half-resolution first pass softens fine detail before the wider
  // second pass. Its alpha carries the background coverage at the outline.
  const soft=new T.WebGLRenderTarget(1,1,{depthBuffer:false,colorSpace:T.SRGBColorSpace});
  const uniforms={
    photo:{value:image.texture},depthMap:{value:image.depthTexture},
    background:{value:null},firstPass:{value:true},
    radius:{value:new T.Vector2()},range:{value:new T.Vector3()}
  };
  const material=new T.ShaderMaterial({
    uniforms,depthTest:false,depthWrite:false,
    vertexShader:`
      varying vec2 tex;
      void main(){tex=uv;gl_Position=vec4(position.xy,0.,1.);}`,
    fragmentShader:`
      uniform sampler2D photo,depthMap,background;
      uniform bool firstPass;
      uniform vec2 radius;
      uniform vec3 range;
      varying vec2 tex;
      float blur(vec2 p){
        float depth=texture2D(depthMap,p).x;
        #ifdef USE_LOGDEPTHBUF
        float z=exp2(depth*log2(range.y+1.))-1.;
        #else
        float z=range.x*range.y/mix(range.y,range.x,depth);
        #endif
        return smoothstep(.48,3.8,z-range.z);
      }
      void main(){
        float amount=blur(tex);
        if(firstPass && amount<=.01){
          gl_FragColor=vec4(0.);
          return;
        }
        vec3 colour=texture2D(photo,tex).rgb;
        if(amount>.01){
          // Rotate the second disc so that samples don't repeat. Filter
          // premultiplied colour and coverage together at the silhouette.
          vec2 axis=firstPass?vec2(1.,0.):vec2(.6,.8);
          vec4 sum=firstPass?vec4(colour,1.):texture2D(background,tex);
          for(int i=1;i<=18;i++){
            vec2 p=tex+radius*amount*sqrt(float(i)/18.)*axis;
            if(firstPass)sum+=vec4(texture2D(photo,p).rgb,1.)*smoothstep(0.,.35,blur(p));
            else sum+=texture2D(background,p);
            axis=mat2(-.73737,.67549,-.67549,-.73737)*axis;
          }
          if(sum.a>.01)colour=sum.rgb/sum.a;
          if(firstPass){
            gl_FragColor=vec4(colour,1.)*smoothstep(0.,.35,amount);
            return;
          }
          colour*=mix(1.,.87,amount);
        }
        vec2 uv=tex-.5;
        gl_FragColor=vec4(colour*(1.-.45*dot(uv,uv)),1.);
        #include <colorspace_fragment>
      }`
  });
  const plane=new T.Mesh(new T.PlaneGeometry(2,2),material);
  const camera=new T.OrthographicCamera(-1,1,1,-1,0,1);
  plane.frustumCulled=false;
  return {
    draw(view,focus,zoom,drawCampus){
      const {width,height}=renderer.domElement;
      image.setSize(width,height);
      soft.setSize(Math.ceil(width/2),Math.ceil(height/2));
      const r=height*T.MathUtils.lerp(.009,.016,zoom);
      uniforms.radius.value.set(r/width,r/height);
      uniforms.range.value.set(view.near,view.far,focus);
      const previous=renderer.getRenderTarget();
      renderer.setRenderTarget(image);
      try{
        drawCampus(view);
        uniforms.firstPass.value=true;
        uniforms.background.value=null;
        renderer.setRenderTarget(soft);
        renderer.render(plane,camera);
      }
      finally{renderer.setRenderTarget(previous)}
      uniforms.firstPass.value=false;
      uniforms.background.value=soft.texture;
      renderer.render(plane,camera);
    },
    dispose(){image.dispose();soft.dispose();plane.geometry.dispose();material.dispose()}
  };
}
