// In each flight +x is uphill. Bake the top of each tread in the same
// world frame as its visible slab, including the turns at the T landing.
import {walkableSurface} from '../geom.js';

export function steps(T,m,mat){
  const {band,heightAt}=walkableSurface(),tops=[],v=new T.Vector3();
  const {box,rod,piece,local,obstacle,solid}=m;
  const iron=0x2a2b30,cap=0x515153,stone=0xa7a39d;
  function point(x,y,z){return v.set(x,y,z).applyMatrix4(m.matrix).toArray()}
  function surface(x,y,z,w,d){
    const l=x-w/2,r=x+w/2,b=z-d/2,f=z+d/2;
    band(tops,point(l,y,b),point(l,y,f),point(r,y,f),point(r,y,b));
  }
  function tiles(x,y,z,w,d,tint=0xffffff){
    const plane=new T.PlaneGeometry(w,d).rotateX(-Math.PI/2);
    const u=plane.attributes.uv;
    for(let j=0;j<u.count;j++)u.setXY(j,u.getX(j)*w/6,u.getY(j)*d/6);
    solid(plane,x,y,z,1,1,1,tint,mat.pavers);
  }
  mat.pavers.userData.uv=true;
  function landing(x,y,z,w,d,thickness=.51){
    box(x,y-thickness/2,z,w,thickness,d,stone,mat.granite);
    tiles(x,y+.004,z,w,d,0xc6c0ba);
    surface(x,y,z,w,d);
    obstacle(x,z,w,d,y-.32,y-thickness);
  }
  function railing(x,y,z,length,rise=0,light=false){
    const metal=light?0x97948d:iron;
    const n=Math.ceil(length/1.35);
    const h=t=>y+t*rise;
    for(const b of [.157,1.065])
      rod(x,y+b,z,x+length,y+rise+b,z,b>.5?.041:.021,metal);
    for(let i=0;i<=n;i++){
      const t=i/n;
      box(x+t*length,h(t)+.491,z,.059,1.149,.064,metal);
      if(i===n)break;
      const k=Math.ceil(length/n/.158);
      for(let j=1;j<k;j++){
        const u=(i+j/k)/n;
        box(x+u*length,h(u)+.605,z,.019,.899,.021,metal);
      }
      obstacle(x+length*(i+.5)/n,z,length/n,.076,h((i+1)/n)+1.1,h(i/n)-.23);
    }
  }
  function flight(x,z,angle,from,to,run,width,count,open=false,light=false){
    local(x,z,angle,()=>{
      const step=run/count,rise=(to-from)/count;
      for(let i=0;i<count;i++){
        const u=(i+.5)*step,h=from+rise*(i+1);
        const bottom=open?h-rise-.063:from-.018;
        box(u,(h+bottom-.076)/2,0,step,h-bottom-.076,width,light?0x897f74:0x615c59);
        box(u-.013,h-.038,0,step+.026,.076,width+.032,light?0xb8b3aa:0x9a948e);
        box(u-step/2-.019,h-.051,0,.021,.036,width+.04,cap);
        surface(u,h,0,step,width);
        if(open&&h>.53)obstacle(u,0,step,width,h-.325,h-.77);
      }
      if(open){
        const slope=Math.atan2(to-from,run);
        piece(run/2,(from+to)/2-.225,0,Math.hypot(run,to-from),.42,width-.31,stone,slope);
        for(const s of [-1,1])piece(run/2,(from+to)/2-.334,s*(width/2-.41),
          Math.hypot(run,to-from),.575,.35,0x79756e,slope);
      }
      for(const s of [-1,1])railing(0,from+.074,s*(width/2-.09),run,to-from,light);
    });
  }
  return {heightAt,landing,flight,railing,tiles};
}
