// The front edges of the two returns meet OUTSIDE the surveyed brick
// corner. Offset by the angle bisector rather than assuming a right angle.
function cornerExtension(brownlow,grove,projection){
  const [x,z]=brownlow.xy(0,0),[a,b]=brownlow.xy(1,0),[c,d]=grove.xy(grove.len-1,0);
  const cos=(a-x)*(c-x)+(b-z)*(d-z);
  return projection*Math.sqrt((1+cos)/(1-cos));
}

const steel=0x212530,iron=0x151b22,stone=0xf0efeb,blue=0x93acbb;
const enamel=[0xd63f1d,0xe95a23,0xf38c27,0xf8b334,0xf2ce82,0xe6e4db];
// Each run of enamel has its own set of colour changes. The narrow red
// strip carries several floors higher than the glass either side of it.
const runs=['001123345','000001345','001233345','000123345','001112345'];
const widths=[0,.13,.253,.319,.444,.577,.717,.87,1];

export function groveFacade(T,m,art,uni,sheet,{plinth,pitch,roof,windowBay,plane}){
  const {box,face,solid,overhang,glass,orient}=m;
  function stair(a,b,n){
    const w=b-a,h=n*pitch,x=(a+b)/2;
    box(x,plinth+h/2,.095,w,h,.19,iron);
    let run=0;
    for(let j=0;j<widths.length-1;j++){
      const start=a+w*widths[j],d=w*(widths[j+1]-widths[j]),u=start+d/2;
      const vent=j===0||j===4||j===7;
      box(start,plinth+h/2,.247,.049,h,.122,steel);
      for(let k=0;k<n;k++){
        const y=plinth+(k+.5)*pitch;
        if(vent){
          plane(u,y,.208,d-.052,pitch-.047,blue);
          windowBay(u,y+.162,d-.067,1.125,.233,(j+2*k)%7,(k+3*j)%11===2);
        }else{
          const row=Math.round(k*8/(n-1));
          plane(u,y,.208,d-.052,pitch-.047,enamel[runs[run][row]]);
        }
      }
      if(!vent)run++;
    }
    box(b,plinth+h/2,.247,.049,h,.122,steel);
    for(let k=0;k<=n;k++)box(x,plinth+k*pitch,.235,w,.045,.079,iron);
    glass(x,plinth+h/2,.257,w,h,0x9db7c6);
    overhang(x,plinth+h,.27,w,.51);
  }

  function corner(brownlow,grove,n){
    // The university decal has transparent birds and book. Back only
    // the shield with silver so the symbols show against the blue glass.
    const shield=new T.Shape();
    shield.moveTo(-.5,.5);
    shield.quadraticCurveTo(0,.55,.5,.5);
    shield.quadraticCurveTo(.56,-.26,0,-.51);
    shield.quadraticCurveTo(-.56,-.26,-.5,.5);
    const foil=new T.ShapeGeometry(shield,8);
    const top=roof(n),height=top-plinth,depth=.62,extension=cornerExtension(brownlow,grove,depth);
    for(const f of [brownlow,grove]){
      orient(f);
      // Stations run from the common tip outwards on both faces.
      const road=f===brownlow,sign=road?1:-1,u=d=>road?d:f.len-d;
      const outline=road?10.29:9.68,margin=1.78,from=f.len-outline,mid=u(from+outline/2);
      const jamb=2.46,width=jamb+extension,centre=u((jamb-extension)/2);

      // The painted concrete sits proud of both the glazing and the
      // recessed stack of slit windows in the charcoal brickwork.
      stair(mid-outline/2+margin,mid+outline/2-margin,n);
      for(const side of [-1,1]){
        const x=mid+side*(outline-margin)/2;
        box(x,plinth+height/2,.183,margin-.036,height,.41,0x7f8287);
        for(let k=0;k<n;k++)
          box(x,plinth+(k+.5)*pitch,.248,margin,pitch-.029,.526,stone);
      }
      const head=height-n*pitch;
      box(mid,top-head/2,.245,outline,head-.026,.531,stone);
      box(mid,top,.211,outline+.047,.073,.671,steel);
      box(mid,plinth-.128,.24,outline,.253,.535,stone);
      const brand=mid-sign*(outline/2-3.045);
      solid(sheet,brand,top-head/2,.523,5.04,1.076,1,stone,uni.decals,uni.art.alsopBrand);
      overhang(mid,plinth-.255,.05,outline,.67);
      for(let k=0;k<n;k++){
        const y=plinth+(k+.72)*pitch;
        if(road){
          const span=from-jamb-1.06,x=u((from+jamb)/2);
          box(x,y,.025,span,.394,.058,iron);
          plane(x,y-.039,.059,span-.105,.221,0x677684);
          box(x,y+.17,.099,span,.064,.207,steel);
          box(x,y-.182,.081,span,.04,.171,steel);
          box(x-.193*span,y,.081,.067,.321,.06,iron);
        }else for(const d of [.55,1.72]){
          box(u(from-d),y,.027,.503,.174,.077,iron);
          box(u(from-d),y-.097,.062,.513,.029,.119,0x585859);
        }
      }

      // Clear the corner of heavy posts. Each face has three vertical
      // lights, a blue-grey floor band and a slim common corner seam.
      // Stop the square backs short of the mitre. Running them to
      // the tip would push them through the glass of the other face.
      box(centre+sign*.065,plinth+height/2,.257,width-.13,height,.531,iron);
      const third=width/3;
      for(let k=0;k<n;k++){
        const base=plinth+k*pitch;
        plane(centre,base+.387,depth,width,.655,blue);
        for(let j=0;j<3;j++){
          const x=centre+sign*(j-1)*third;
          face(x,base+1.864,depth,third-.035,2.254,art.windows[(k+j*2+(road?2:0))%8],0xced8ec);
        }
        for(const y of [.038,.722,2.981])box(centre,base+y,depth,width,.068,.084,steel);
        overhang(centre,base+2.946,depth+.02,width,k%2===1?.875:.257);
      }
      for(let j=0;j<3;j++)box(u(j*third-extension),plinth+height/2,depth,.063,height,.074,iron);
      box(centre,top-.65,depth,width,1.29,.082,0x243f82);
      const [s,t,w,h]=uni.art.brand;
      solid(foil,centre-.016,top-.65,depth+.05,.838,1.085,1,0xdfedf3);
      solid(sheet,centre,top-.65,depth+.063,.882,1.076,1,stone,uni.decals,[s,t,w*.191,h]);

      // Double-storey steel hoods turn the corner in overlapping pairs.
      // The two blades sit at different heights so both edges show from below.
      box(u(jamb+.097),plinth+height/2,.723,.292,height,1.497,steel);
      for(let k=0;k<=n;k+=2){
        const y=plinth+k*pitch+(road?.178:-.15);
        const lip=road?1.53:1.394;
        box(centre,y,lip/2,width+.412,.267,lip,steel);
      }
      box(centre,top+.035,.75,width+.407,.207,1.525,steel);
      overhang(u(jamb/2),plinth-.254,.043,jamb+.24,.975);

      // The plinth is mostly solid at the junction, with a few small
      // windows below each stair rather than a continuation of the tower.
      for(let j=0;j<4;j++)windowBay(mid-3.409+j*2.234,2.079,1.082,2.51,.046,j);
    }
  }
  return {stair,corner};
}
