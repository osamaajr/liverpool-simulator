import {vehicleShadow} from './vehicle-shadow.js';

// Render only on selection. The title and pause menu share the campus WebGL
// context, so changing ride must leave its camera, scene and shadows alone.
export function vehiclePreview(T,renderer){
  const w=768,h=448;
  let studio;
  function createStudio(){
    const scene=new T.Scene(),subject=new T.Group(),camera=new T.OrthographicCamera(-1,1,1,-1,.1,60);
    const key=new T.DirectionalLight(0xfff1de,2.28),rim=new T.DirectionalLight(0xd8eeff,1.6);
    key.position.set(-3,5,4);
    rim.position.set(3,2,-4);
    camera.position.z=20;
    scene.add(subject,key,rim,new T.HemisphereLight(0xf3faff,0xb5c5de,1.85));
    const paint=new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide});
    const glass=new T.MeshBasicMaterial({vertexColors:true,transparent:true,depthWrite:false,side:T.DoubleSide});
    const tints=new Map();
    const target=new T.WebGLRenderTarget(w,h,{colorSpace:T.SRGBColorSpace,samples:4});
    const canvas=document.createElement('canvas');
    canvas.width=w;canvas.height=h;
    const context=canvas.getContext('2d'),image=context.createImageData(w,h);
    const pixels=new Uint8Array(image.data.buffer);
    const ground=vehicleShadow(T);
    const shadow=new T.Mesh(ground.geometry,ground.material);

    // Share the buffers, including the actual window tints and route displays.
    // Copy local joints only. A parked vehicle's root is in campus coordinates.
    function fittings(parent,source){
      for(const child of source.children){
        if(!child.visible||child.geometry===ground.geometry)continue;
        const {geometry,material}=child;
        let mat=material;
        if(geometry?.attributes.color&&!material.map){
          mat=paint;
          if(material.transparent){
            if(!tints.has(material.opacity)){
              const tint=glass.clone();
              tint.opacity=material.opacity;
              tints.set(tint.opacity,tint);
            }
            mat=tints.get(material.opacity);
          }
        }
        const copy=child.isMesh?new T.Mesh(geometry,mat):new T.Group();
        copy.position.copy(child.position);
        copy.quaternion.copy(child.quaternion);
        copy.scale.copy(child.scale);
        parent.add(copy);
        fittings(copy,child);
      }
    }
    return asset=>{
      subject.clear();
      subject.position.set(0,0,0);
      subject.rotation.set(0,0,0);
      if(asset.parked){
        subject.add(new T.Mesh(asset.parked,paint));
        if(asset.glass)subject.add(new T.Mesh(asset.glass,glass));
      }else fittings(subject,asset);
      const bounds=new T.Box3().setFromObject(subject,true);
      const size=bounds.getSize(new T.Vector3());
      subject.rotation.set(.25,Math.PI+.65,0);
      bounds.setFromObject(subject,true);
      subject.position.sub(bounds.getCenter(new T.Vector3()));
      shadow.scale.set(size.x*.51,1,size.z*.49);
      subject.add(shadow);
      const extent=bounds.getSize(new T.Vector3());
      camera.top=Math.max(extent.y,extent.x*h/w)*.54;
      camera.bottom=-camera.top;
      camera.right=camera.top*w/h;
      camera.left=-camera.right;
      camera.updateProjectionMatrix();
      const old=renderer.getRenderTarget(),colour=renderer.getClearColor(new T.Color());
      const alpha=renderer.getClearAlpha(),dirty=renderer.shadowMap.needsUpdate;
      try{
        renderer.setRenderTarget(target);
        renderer.setClearColor(0,0);
        renderer.render(scene,camera);
        renderer.readRenderTargetPixels(target,0,0,w,h,pixels);
      }finally{
        renderer.setRenderTarget(old);
        renderer.setClearColor(colour,alpha);
        renderer.shadowMap.needsUpdate=dirty;
      }
      context.putImageData(image,0,0);
      return canvas;
    };
  }
  return asset=>(studio??=createStudio())(asset);
}
