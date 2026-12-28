import {seats,pathX} from './chemistry-walk-plan.js';

// Slats follow the section of the two different chairs. All sitting
// surfaces use the same local axes as their frames and collisions.
export function gardenSeats(T,m,wood){
  const {box,local,solid,rod,post,obstacle,sit,contact}=m;
  const pi=Math.PI,red=0xce3526,ivory=0xe6e3d6,oak=0xc2885b;
  const slat=new T.BoxGeometry(),axis=new T.Vector3(1,0,0),q=new T.Quaternion();
  function beam(x,z,y,Z,Y,w,h,colour,timber){
    const len=Math.hypot(Z-z,Y-y);
    solid(slat,x,(y+Y)/2,(z+Z)/2,w,h,len,colour,timber,null,
      q.setFromAxisAngle(axis,-Math.atan2(Y-y,Z-z)));
  }
  function chair(lounger){
    const width=lounger?.792:.635,col=lounger?red:ivory;
    const profile=lounger?
      [[-1,1.169],[-.859,.887],[-.48,.462],[-.256,.343],[.238,.426],[.392,.419],[1.106,.168]]:
      [[-.651,1.29],[-.556,1.024],[-.292,.561],[-.198,.477],[.245,.532]];
    for(let i=1;i<profile.length;i++){
      const [z,y]=profile[i-1],[Z,Y]=profile[i],n=Math.ceil(Math.hypot(Z-z,Y-y)/.091);
      for(const s of [-1,1])beam(s*(width/2-.032),z,y-.044,Z,Y-.044,.059,.068,col);
      for(let j=0;j<n;j++){
        const u=(j+.035)/n,v=(j+.965)/n;
        beam(0,z+(Z-z)*u,y+(Y-y)*u,z+(Z-z)*v,y+(Y-y)*v,width,.036,j%3?oak:0xb07449,wood);
      }
    }
    for(const s of [-1,1]){
      const x=s*(width/2-.031);
      if(lounger)beam(x,-.92,.16,.19,.374,.062,.075,col);
      else{
        beam(x,-.51,.15,.09,.493,.046,.05,col);
        box(x,.412,.204,.042,.56,.045,col);
        box(x,.729,-.102,.075,.029,.627,col);
        rod(x,.724,-.396,x,.545,-.262,.017,col);
      }
    }
    if(lounger){
      post(.491,.438,-.216,.027,.593,col);post(.491,.74,-.216,.163,.026,col);
    }
    obstacle(0,lounger?-.284:-.32,width,lounger?1.365:.54,lounger?1.183:1.28);
    obstacle(0,lounger?.739:.133,width,lounger?.735:.36,.541);
    sit(0,lounger?.397:.512,lounger?-.074:.025,width);
    contact(0,.137,lounger?-1:-.648,width+.153,lounger?2.3:1.1);
  }
  function curve(){
    // Three individually angled backs and a continuous fan of oak slats.
    const radius=3.13;
    for(let j=-17;j<=17;j++)local(0,radius,-j*.024,()=>{
      box(0,.535,-radius,.069,.048,.51,oak,wood);
      for(const s of [-1,1])box(0,.488,-radius+s*.202,.086,.052,.045,ivory);
    });
    for(const a of [-.275,0,.275])local(0,radius,a,()=>{
      const z=-radius;
      box(0,.323,z,.055,.389,.074,ivory);
      box(0,.146,z,.194,.029,.139,ivory);
      box(0,.484,z,.042,.051,.557,ivory);
      for(const s of [-1,1])beam(s*.296,z-.226,.516,z-.35,.953,.031,.031,ivory);
      for(let k=-5;k<=5;k++)beam(k*.052,z-.232,.57,z-.346,.941,.042,.035,oak,wood);
      box(0,.944,z-.344,.618,.026,.043,ivory);
      sit(0,.558,z+.034,.737);obstacle(0,z-.034,.823,.584,.944);
      contact(0,.136,z-.387,.864,.864);
    });
  }
  for(const [x,z,type] of seats)local(x,z,0,()=>{
    if(type==='lounger')local(0,0,pi*.5,()=>chair(true));
    if(type==='chairs')for(const k of [-1,0,1])
      local(.746-.365*k*k,k*.975,-pi/2+k*.616,()=>chair(false));
    if(type==='benches')for(const s of [-1,1])
      local(.046,s*1.12,s===1?pi:0,curve);
  });
  for(const [v,side] of [[22.81,-1],[39.65,1],[52.18,-1],[57.91,1]]){
    local(pathX(v)+side*1.331,v,side*pi/2,()=>{
      post(0,.326,0,.049,.466,red);
      rod(0,.548,0,0,.83,-.098,.05,red);
      post(0,.84,-.124,.214,.029,red);
      box(0,.759,-.234,.318,.149,.024,red);
      rod(0,.481,0,0,.481,.302,.037,red);
      post(0,.534,.261,.221,.051,oak);
      sit(0,.561,.26,.402);obstacle(0,.14,.395,.573,.841);
    });
  }
  m.finish('CTL East Garden · oak loungers, study seats and curved benches',128);
}
