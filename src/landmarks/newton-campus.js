import {line} from './exterior.js';
import {point,flags,dover,iq} from './newton-plan.js';

const charcoal=0x2e3136,silver=0xb5b4ae;
export function residences({m,mat,record,orient,unit,windowBay,fence,hedge,p}){
  const {box,face,local,post}=m;
  const {brick,art}=mat;
  // The four stepped wings and Block A reception use doverResidence.
  const a=record(dover).rings[0],front=line(a[2],a[1]);
  m.matrix.identity();
  p.fill(flags(-200,-101,4.72,8.85),p.stone,.046);
  const railing=[point(-165.34,7.732),point(-163.96,5.96),point(-122.5,5.96),point(-101,5.96),[-197.51,-99.49],[-185.2,-100.94]];
  for(let j=1;j<railing.length;j++)fence(railing[j-1],railing[j],.39,1.286,0xb56447);
  hedge(point(-162,6.77),point(-122,6.85),1.29,1.43);
  unit(point(-164.01,5.91),front.angle);
  box(0,1.054,0,1.025,1.813,.078,charcoal);
  face(0,1.059,.053,1.01,1.797,art.directory);
  unit([-197.416,-99.24],.126);
  box(0,1.005,0,1.127,.41,.091,charcoal);
  face(0,1.005,.058,1.104,.391,art.nameplate);
  for(const s of [-1,1])post(.472*s,.48,0,.034,.96,charcoal);
  m.finish('Dover Court · garden and wayfinding',210);

  const b=record(iq),g=b.rings[0],street=line(g[0],g[5]);
  // Three ranges around the lower communal deck. The tall return is
  // stepped behind the five-storey brick shoulder on Great Newton Street.
  function wing(f,d,n,streetSide=false){
    const w=f.len,h=n*3.062+.36,y0=orient(f);
    b.top=Math.max(b.top,y0+h+.23);
    box(w/2,(h-2.33)/2,-d/2,w,h+2.33,d,0xb36a47,brick);
    box(w/2,h,-d/2,w+.139,.164,d+.14,0x4c5355);
    box(w/2,h+.084,-d/2,w-.53,.079,d-.42,0x808381);
    for(const [x,z,a,width] of [[0,0,0,w],[w,-d,Math.PI,w],[w,0,Math.PI/2,d],[0,-d,-Math.PI/2,d]]){
      local(x,z,a,()=>{
        const front=streetSide&&!a,count=front?18:Math.floor(width/3.556);
        const pitch=width/count;
        for(let j=0;j<count;j++){
          const u=(j+.5)*pitch,stair=front&&[4,5,12,13].includes(j);
          if(stair){
            box(u,h/2,.246,pitch,h,.518,0x878e96);
            if(j===4||j===12){
              for(const k of [-1,1])box(u+pitch*(k+.5),h/2,.439,.48,h+.097,1.035,0xb97550,brick);
              box(u+pitch/2,h-.412,.453,pitch*2,.969,1.022,0xb97550,brick);
            }
          }
          const small=front&&[1,2,7,8,9,10,15,16].includes(j);
          for(let k=0;k<n;k++){
            windowBay(u,1.602+k*3.047,stair?.51:0,stair?2.21:small?.836:2.042,stair?1.79:1.226,
              0xc7c4b9,stair?2:small?1:3,0x99aebb,false);
          }
          if(j%4===0)post(j*pitch+.133,h/2,.106,.065,h,0x3d3935);
        }
      });
    }
    if(streetSide){
      box(6.11,h+.472,-d/2,12.48,.905,d+.33,0xb5b8b7);
      box(6.11,h+.967,-d/2,12.88,.193,d+.98,0x383e43);
      for(let j=0;j<3;j++)box(6.11,h+1.096+j*.114,-d/2,12.66,.071,d+.7,0x40474b);
      box(12.36,9.48,.83,.062,5.178,1.476,0x292439);
      local(12.36,.83,Math.PI/2,()=>face(0,9.48,.045,1.451,5.16,art.iq));
      for(const y of [6.83,12.131])box(12.36,y,.891,.085,.081,1.86,silver);
    }
  }
  const q=street.xy;
  wing(street,11.84,5,true);
  wing(line(q(street.len,-11.83),q(street.len,-31.7)),13.75,6);
  wing(line(q(38.73,-38.46),q(0,-38.46)),11.61,5);
  wing(line(q(0,-26.91),q(0,-11.81)),8.21,3);
  orient(street);
  box(22.48,1.11,-19.336,31.19,3.915,15.62,0x827463);
  box(22.49,3.101,-19.39,17.51,.133,12.61,0x9b7154,mat.timber);
  for(const x of [16,23,29])for(const z of [-16,-22]){
    box(x,3.941,z,1.78,.08,.74,0x935936);
    for(const s of [-1,1]){
      box(x,3.59,z+s*.701,1.78,.078,.298,0x835439);
      box(x+s*.641,3.528,z,.079,.75,1.526,0x3e4141);
    }
  }
  m.finish('Great Newton House · brick ranges, silver stair bays and deck');
  const wall=[point(-212.89,-6.07),point(-186,-6.07),point(-163.21,-6.07),[-233.1,-161.25]];
  for(let i=1;i<wall.length;i++)fence(wall[i-1],wall[i],.731,1.479,0x95533a);
  for(const z of [-204.36,-191.5,-170.1]){
    unit(point(z,-5.965),street.angle);
    face(0,1.557,0,3.418,1.17,art.ad);
  }
  m.finish('Great Newton House · railings and banners',196);
}
