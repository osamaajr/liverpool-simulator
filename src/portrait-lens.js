import * as T from 'three';

// Draw the student and campus together. The depth at each pixel controls
// defocus, so paving near the shoes and details on the face stay sharp.
export function portraitLens(renderer){
  const image=new T.WebGLRenderTarget(1,1,{
    samples:4,depthTexture:new T.DepthTexture(1,1),colorSpace:T.SRGBColorSpace
  });
  const uniforms={
    photo:{value:image.texture},depthMap:{value:image.depthTexture},
    radius:{value:new T.Vector2()},range:{value:new T.Vector3()}
  };
  const material=new T.ShaderMaterial({
    uniforms,depthTest:false,depthWrite:false,
    vertexShader:`
      varying vec2 tex;
      void main(){tex=uv;gl_Position=vec4(position.xy,0.,1.);}`,
    fragmentShader:`
      uniform sampler2D photo,depthMap;
      uniform vec2 radius;
      uniform vec3 range;
      varying vec2 tex;
      float blur(vec2 p){
        float depth=texture2D(depthMap,p).x;
        float z=range.x*range.y/mix(range.y,range.x,depth);
        return smoothstep(.48,4.8,z-range.z);
      }
      void main(){
        vec3 colour=texture2D(photo,tex).rgb;
        float amount=blur(tex);
        if(amount>.01){
          // Sample a disc, rejecting nearer surfaces to protect silhouettes.
          vec2 axis=vec2(1.,0.);
          float count=1.;
          for(int i=1;i<=18;i++){
            vec2 p=tex+radius*amount*sqrt(float(i)/18.)*axis;
            float weight=smoothstep(0.,.35,blur(p));
            colour+=texture2D(photo,p).rgb*weight;
            count+=weight;
            axis=mat2(-.73737,.67549,-.67549,-.73737)*axis;
          }
          colour=colour/count*mix(1.,.87,amount);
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
      const r=height*T.MathUtils.lerp(.004,.010,zoom);
      uniforms.radius.value.set(r/width,r/height);
      uniforms.range.value.set(view.near,view.far,focus);
      const previous=renderer.getRenderTarget();
      renderer.setRenderTarget(image);
      try{drawCampus(view)}
      finally{renderer.setRenderTarget(previous)}
      renderer.render(plane,camera);
    },
    dispose(){image.dispose();plane.geometry.dispose();material.dispose()}
  };
}
