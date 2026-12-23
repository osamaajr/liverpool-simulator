import {terrace,gardenHeight} from './mount-pleasant.js';

// Set the local paving datum before batching, so the furniture, shadow
// and seat interaction points all use the same section of the walk.
export function gardenBay(m,x,draw,follow=true){
  const {merge,south,landing}=terrace;
  const dy=gardenHeight(x)-landing;
  const pitch=follow&&x>=merge&&x<south?(landing-terrace.base)/(south-merge):0;
  m.local(0,0,0,()=>{
    m.matrix.elements[1]+=pitch;
    m.matrix.elements[13]+=dy-x*pitch;
    draw();
  });
}

// The supplier's installation photos show a run of three and a run of
// five on charcoal pads. Each table has independent bent-steel frames.
// Local X is along the shop, Z increases towards the garden.
export function sphinxTerrace(m,{timber,shrub},tuft,random,shadow){
  const {box,local,piece,solid,sit}=m;
  function obstacle(x,z,w,d,h){
    const y=gardenHeight(x);
    m.obstacle(x,z,w,d,y+h-terrace.landing,y-.1);
  }
  const gold=0xffc114,stone=0xa89c8c,mid=5.755,base=.056;
  // The plates wrap under the hardwood, with a flat bottom bolted
  // into the pavers. Draw in section, then repeat across the span.
  function plate(x,z,width,height,foot,back){
    for(const side of [-1,1]){
      const offset=side*(foot-width)/2;
      piece(x+side*(width+foot)/2,base+height/2,z,.018,Math.hypot(height,2*offset),.084,
        gold,Math.atan2(2*offset,height));
    }
    for(const [y,r] of [[base+.009,foot],[base+height,width]])
      box(x,y,z,2*r+.015,.018,.084,gold);
    for(const s of [-1,1])box(x+s*foot*.62,base+.021,z,.025,.012,.025,0x806742);
    if(back)piece(x+back*.211,base+.601,z,.02,.475,.084,gold,back*-.169);
  }
  function set(x,open){
    const colours=[0xffd3a7,0xffe3bf,0xffdbb3,0xffd3a9];
    for(let j=0;j<4;j++)
      box(x+(j-1.5)*.18,base+.68,mid,.171,.051,1.92,colours[j],timber);
    for(const s of [-1,1])plate(x,mid+s*.752,.34,.648,.235,0);
    obstacle(x,mid,.727,1.92,base+.706);
    for(const side of [-1,1]){
      // One short seat on each of two accessible units leaves the
      // outer half of the long table edge free from legs and backrests.
      const short=side===open,len=short?.88:1.92,z=mid-(1.92-len)/2;
      const u=x+side*.88,back=side===1;
      for(const s of [-1,1]){
        box(u+s*.09,base+.422,z,.17,.051,len,colours[s+1],timber);
        plate(u,z+s*(len*.5-.201),.163,.39,.114,back?side:0);
      }
      if(back)box(u+.224,base+.765,z,.052,.173,len,0xffdbba,timber);
      obstacle(u+(back?.039:0),z,back?.43:.354,len,base+(back?.85:.45));
      sit(u,base+.448,z,len,side*Math.PI/2,'table');
    }
    local(x,mid,0,()=>shadow(base+.004,2.95,2.53));
  }
  function bed(x){
    box(x,.054,mid,.77,.017,2.22,0x514131);
    for(const s of [-1,1]){
      box(x+s*.39,.065,mid,.034,.051,2.279,stone);
      box(x,.065,mid+s*1.125,.812,.051,.037,stone);
    }
    for(let i=0;i<8;i++){
      const u=x+(random()-.5)*.385,z=mid-.975+i*.286;
      if(i%3){
        solid(tuft,u,.126,z,.13,.118,.13,0x96a65e,shrub);
        continue;
      }
      for(let j=0;j<25;j++){
        const angle=j*2.4,r=.05+.11*random(),h=.12+.16*random();
        const dx=r*Math.cos(angle),dz=r*Math.sin(angle);
        m.rod(u,.065,z,u+dx,.065+h,z+dz,.009,j%3?0xb4a16b:0xd5b985);
      }
    }
    obstacle(x,mid,.8,2.28,.31);
  }
  for(const [a,b,count] of [[terrace.north,50.1,3],[terrace.merge,terrace.padEnd,5]]){
    const pitch=(b-a)/count;

    // Soldier course of dark edging blocks between the concrete pads
    // and the narrower buff pavers of the public walk.
    for(let i=0;i<count;i++){
      const x=a+pitch*(i+.5);
      gardenBay(m,x,()=>{
        box(x,.046,mid,pitch,.01,2.27,0x373834);
        const blocks=Math.round(pitch/.11),w=pitch/5;
        for(let j=0;j<blocks;j++)for(const s of [-1,1])
          box(x+((j+.5)/blocks-.5)*pitch,.052,mid+s*1.09,pitch/blocks-.004,.013,.115,j%3?0x50504b:0x605d55);
        for(let j=-2;j<=2;j++)for(let k=-1;k<=1;k++)
          box(x+w*j,.053,mid+.69*k,w-.009,.006,.679,
            [0x565656,0x636360,0x585754,0x51514d][Math.floor(random()*4)]);
        set(x,count===3&&i===2?1:count===5&&i===0?-1:0);
      });
    }
    for(const x of [a-.41,b+.41])gardenBay(m,x,()=>bed(x));
  }
}
