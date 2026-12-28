// A single soft contact texture for the fleet. Coordinates are fractions
// of the half length and half width, with extra room for the falloff.
let contact;
export function vehicleShadow(T){
  if(contact)return contact;
  const w=128,h=64,pixels=new Uint8Array(w*h*4);
  for(let j=0;j<h;j++)for(let i=0;i<w;i++){
    const x=Math.abs((2*i+1)/w-1)*1.25,z=Math.abs((2*j+1)/h-1)*1.5;
    const chassis=.48*Math.exp(-((x/.89)**4+(z/.91)**4));
    const tyre=.58*Math.exp(-(((x-.7)/.115)**2+((z-.89)/.2)**2));
    // Fade to a fully transparent border, including the near mip levels.
    const fade=Math.min(1,i/6,(w-1-i)/6,j/6,(h-1-j)/6);
    pixels[4*(i+j*w)+3]=Math.round(255*fade*(chassis+tyre*(1-chassis)));
  }
  const map=new T.DataTexture(pixels,w,h);
  map.magFilter=T.LinearFilter;
  map.minFilter=T.LinearMipmapLinearFilter;
  map.generateMipmaps=true;
  map.needsUpdate=true;
  const material=new T.MeshBasicMaterial({map,transparent:true,depthWrite:false});
  material.userData.uv=true;
  const geometry=new T.PlaneGeometry(2.5,3).rotateX(-Math.PI/2);
  return contact={geometry,material};
}
