// The supplier's installation photos show a run of three and a run of
// five on charcoal pads. Each table has independent bent-steel frames.
// Local X is along the shop, Z increases towards the garden.
export function sphinxTerrace(m,{timber,shrub},tuft,random,shadow){
  const {box,local,piece,solid,obstacle,sit}=m;
  const gold=0xffc114,stone=0xa89c8c,mid=9.655,base=.056;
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
    const colours=[0xd5a16f,0xe0b687,0xd8ad82,0xc09060];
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
      if(back)box(u+.224,base+.765,z,.052,.173,len,0xc7986a,timber);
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
      solid(tuft,u,.132,z,.156,.142,.165,i%3?0x718548:0x9aa169,shrub);
      for(const s of [-1,1])piece(u+s*.058,.196,z,.017,.226,.025,0xb5a763,-s*.47);
    }
    obstacle(x,mid,.8,2.28,.31);
  }
  for(const [a,b,count] of [[41.7,50.1,3],[57.25,70.6,5]]){
    const pitch=(b-a)/count;
    box((a+b)/2,.046,mid,b-a,.01,2.27,0x373834);
    const n=count*5,w=(b-a-.12)/n;
    for(let j=0;j<n;j++)for(let k=-1;k<=1;k++)
      box(a+.06+w*(j+.5),.053,mid+.711*k,w-.009,.006,.702,
        [0x676868,0x737372,0x797875,0x74736e][Math.floor(random()*4)]);
    for(let i=0;i<count;i++)
      set(a+pitch*(i+.5),count===3&&i===2?1:count===5&&i===0?-1:0);
    bed(a-.41);
    bed(b+.41);
  }
}
