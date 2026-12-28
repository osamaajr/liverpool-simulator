import {line,exterior} from './exterior.js';
import {campusArt} from './campus-art.js';
import {bicycle} from './bicycle.js';

export function chadwickCycleBay(T,buildings,a,b){
  const materials=campusArt(T),model=exterior(T,buildings,materials);
  const {box,face,rod,local,profile,glass,contact,obstacle}=model;
  const frame=line(a,b),w=frame.len,iron=0x233439,steel=0x839196,white=0xe1ded5;
  model.orient(frame);
  // Recessed glazed link and the bank of perforated screens above it.
  box(w/2,2,.06,w,4,.11,0x24363b);
  for(let i=0;i<14;i++){
    const x=(i+.5)*w/14;
    face(x,2,.12,w/14-.04,3.92,materials.art.glass);
    glass(x,2,.13,w/14-.04,3.92,0x8bb7ad);
    box(i*w/14,2,.19,.065,4,.13,iron);
    box(x,9.69,.15,w/14,.457,.34,0xbdbab0);
  }
  for(const y of [.21,1.18,2.73,3.65])box(w/2,y,.21,w,.068,.1,iron);
  box(5,4.18,.26,10,.51,.46,iron);
  box(5,6.98,.12,10,4.96,.21,0x37454b);
  for(let i=0;i<10;i++){
    rod(i,5,.29,i+1,8.91,.29,.048,steel);
    box(i,7,.38,.068,4.78,.19,steel);
  }
  for(let i=0;i<=100;i++)box(i/10,7,.442,.021,4.76,.032,steel);
  for(let i=0;i<=32;i++)box(5,4.62+i*.149,.465,10,.019,.029,steel);
  // The entrance is on the bridge to the west. A continuous sill
  // and spandrel run underneath the windows facing the cycle apron.
  box(5,.61,.239,10,1.17,.112,0x595758,materials.brick);
  box(5,1.203,.261,10,.108,.274,steel);
  // The concrete auditorium projects over the cycle stands.
  box(13.2,1.8,.25,6.4,3.6,.21,0x785448,materials.brick);
  local(10,0,-Math.PI/2,()=>{
    for(let i=0;i<10;i++){
      const u=i*.45,h=1.97+u*.53;
      profile([[u,h],[u+.448,h+.237],[u+.448,9.51],[u,9.51]],-6.42,6.42,i%3?white:0xdad7cf);
      box(u+.22,h+.038,-3.2,.1,.16,6.4,iron);
    }
    box(2.25,9.56,-3.21,4.56,.16,6.56,iron);
  });
  contact(13.2,.036,.28,6.4,4.42);
  const cycle=bicycle(T,model);
  // Individual Sheffield stands stay attached to the apron when a bike
  // is taken. Keep the sill and the way out around the last railing free.
  function stand(x,z,angle,occupied){
    local(x,z,angle,()=>{
      local(0,.28,0,()=>{
        for(const side of [-1,1]){
          const u=side*.405;
          box(u,.034,0,.136,.044,.129,iron);
          rod(u,.04,0,u,.746,0,.031,steel);
          rod(u,.746,0,side*.33,.824,0,.031,steel);
        }
        rod(-.33,.824,0,.33,.824,0,.032,steel);
        obstacle(0,0,.87,.077,.86);
      });
      if(occupied){cycle();obstacle(0,0,1.78,.45,1.1)}
    });
  }
  for(const x of [11.34,12.54,13.65,14.76,15.85])stand(x,1.88,1.42,x!==13.65&&x!==15.85);
  stand(7,2.58,1.48,true);
  model.finish('Chadwick · north windows and cycle shelter');
  return model.root;
}
