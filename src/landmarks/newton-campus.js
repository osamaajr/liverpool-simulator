import {line} from './exterior.js';
import {point,flags,dover,iq,vet,vetFront,vetTreeSites} from './newton-plan.js';

const charcoal=0x2e3136,red=0xb46545,silver=0xb5b4ae,trim=0xd8d7ce;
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

export function teachingSuite({T,m,mat,record,orient,solid,windowBay,p}){
  const {box,face,glass,rod,post}=m,r=record(vet),g=r.rings[0];
  const f=line(g[3],g[2]),w=f.len,n=vetFront;
  const clay=0xac724e,metal=0x696e75;
  m.matrix.identity();
  p.fill([[-198,-88.3],[-182.48,-90.3],[-178.31,-75.92],[-194.47,-73.44]],p.pavers,.042,0xe3c7a2,.127);
  p.fill([[-187.4,-32.65],[-169.62,-34],[-171.5,-14.6],[-185.34,-18.9]],p.tar,.044,0xd9d3cc);
  for(const [x,z] of vetTreeSites){
    p.strip([x-.74,z],[x+.74,z],1.35,p.paint,.058,0x534234);
  }
  orient(f);
  box(w/2,3.64,-7.92,w,8.177,15.84,clay,mat.brick);
  box(w/2,7.727,-7.92,w+.19,.144,16.03,metal);
  // Parallel patent-glazed lanterns stop at the southern plant enclosure.
  for(const d of [4.27,11.27]){
    box(17.87,7.951,-d,32.86,.36,1.81,0x565e62);
    for(const k of [-1,1])m.local(17.87,-d,Math.PI/2,()=>{
      m.piece(.404*k,8.221,0,.866,.083,32.68,0x94b3b5,-k*.326);
      for(let j=0;j<=28;j++)m.piece(.404*k,8.279,(j-14)*1.166,.903,.059,.057,silver,-k*.326);
    });
    box(17.87,8.422,-d,32.89,.081,.088,silver);
  }
  for(const z of [-15.82,-.09])box(w/2,7.92,z,w+.06,.283,.154,metal);
  for(const z of [-2.82,-12.48]){
    box(35.39,8.473,z,2.04,1.361,2.91,0xa7aaab);
    for(const k of [-.72,.72]){
      post(35.39,9.169,z+k,.592,.093,charcoal);
      for(let i=-2;i<=2;i++)box(35.39,9.23,z+k+i*.193,1.034,.042,.038,silver);
    }
    box(32.02,8.087,z,4.78,.642,.96,0x8d9495);
    for(let j=0;j<6;j++)box(30.17+.75*j,8.103,z,.04,.676,1.02,metal);
  }
  for(const z of [-6.19,-8.94]){
    box(35.93,8.32,z,3.08,1.037,1.127,silver);
    post(w-2.18,10.71,z,.292,3.24,silver);
    for(const y of [9.61,10.96,12.28])post(w-2.18,y,z,.346,.091,metal);
    post(w-2.18,12.337,z,.257,.054,charcoal);
  }
  box(w/2-3,2.927,.047,w-9.25,.964,.111,charcoal);
  for(let j=0;j<12;j++){
    const x=2.96+j*2.348;
    windowBay(x,5.819,0,1.083,1.273,0xc8c0b0,1,0x93a6ae,false);
    glass(x,2.953,.119,2.265,.772,0x7b7472);
    box(x+1.143,2.94,.14,.045,.844,.048,metal);
  }
  for(const y of [2.446,3.39])box(16.78,y,.096,33.46,.09,.159,silver);
  glass(31.34,2.953,.119,2.99,.772,0x666d6f);
  for(let i=0;i<5;i++){
    const x=w-10.94+i*1.182;
    windowBay(x,5.694,0,.829,1.706,0xc8c0b0,1,0x74878f,false);
    box(x,6.64,.104,1.064,.163,.265,trim);
  }
  for(let i=0;i<12;i++)box(2.96+i*2.348,6.56,.089,1.341,.138,.255,0xbfb5a1);
  box(w-7.5,1.68,.161,4.371,3.367,.123,metal);
  box(w-7.5,1.64,.237,2.112,3.318,.067,charcoal);
  for(let j=0;j<29;j++)box(w-7.5,.145+j*.106,.303,2.093,.069,.061,0x495261);
  box(w-7.5,3.421,.225,4.601,.138,.331,trim);
  for(const k of [-1,1]){
    const x=w-7.5+1.621*k;
    box(x,1.735,.261,.985,3.184,.058,0x565d64);
    box(x-.32*k,1.223,.327,.06,.396,.062,silver);
    for(let j=0;j<6;j++)box(x,2.58+j*.071,.304,.764,.033,.086,charcoal);
  }
  for(const x of [1.044,15.872,w-11.72]){
    post(x,3.81,.238,.079,7.48,metal);
    for(let i=0;i<4;i++)box(x,1.17+1.991*i,.151,.211,.092,.33,charcoal);
  }
  box(w-2.56,6.231,-7.72,5.29,6.511,16.014,0x858788);
  box(w-2.56,9.539,-7.72,5.37,.117,16.17,metal);
  box(w-2.56,9.612,-7.72,4.79,.048,15.51,0x4e5456);
  for(let i=0;i<46;i++)box(w-2.56,9.66,-.18-i*.335,4.83,.052,.038,0x8b8d8d);
  for(let i=0;i<9;i++)box(w-.16-i*.598,9.684,-7.72,.061,.074,15.38,metal);
  for(let i=0;i<6;i++)box(w-i*1.053,6.227,.303,.032,6.529,.06,metal);
  for(let i=0;i<=7;i++)box(w-2.56,2.98+i*.928,.307,5.322,.027,.061,metal);
  orient(line(g[2],g[1]));
  box(7.87,6.24,.073,15.96,6.527,.151,0x85898e);
  for(let i=0;i<3;i++){
    const x=2.3+i*4.832;
    box(x,6.154,.166,2.134,5.655,.125,charcoal);
    for(let j=0;j<35;j++)box(x,3.589+.152*j,.245,2.071,.049,.073,metal);
  }
  // Rear service elevation on the lane facing the cleared site.
  orient(line(g[1],g[0]));
  for(const x of [6.22,17.87,31.76,42.39]){
    post(x,3.83,.371,.084,7.568,metal);
    rod(x,7.52,.371,x,7.82,-.06,.078,metal);
    box(x-.86,4.04,.301,.493,.189,.495,charcoal);
    box(x-.86,3.96,.448,.432,.063,.263,trim);
  }
  for(const x of [7.87,21.81,29.66]){
    box(x,1.479,.156,2.21,2.97,.271,charcoal);
    for(const k of [-1,1]){
      box(x+k*.511,1.495,.315,.996,2.78,.056,0x525b63);
      box(x+k*.139,1.286,.396,.063,.511,.091,silver);
    }
    box(x,3.07,.244,2.46,.156,.676,metal);
  }
  orient(n);
  box(n.len/2,4.112,.042,n.len,8.926,.401,0xe8e2d9);
  face(8.3,6.807,.308,7.042,1.329,mat.art.university);
  m.label('Veterinary Teaching Suite',6.16,4.221,4.554,4.071,.278,0xf4f3e9,false);
  box(6.16,2.282,1.91,8.79,3.57,3.73,0x303941);
  for(let i=0;i<7;i++)windowBay(2.438+i*1.227,2.32,3.784,1.119,2.972,charcoal,1);
  box(6.16,4.223,2.231,9.257,.431,4.571,0x38424b);
  // Central glazed leaves between the sidelights under the deep canopy.
  const centre=5.505;
  box(centre,1.955,3.939,2.519,2.374,.096,0x222d32);
  for(const k of [-1,1]){
    const x=centre+k*.592;
    glass(x,1.962,3.996,1.109,2.129,0x819fac);
    for(const y of [1.698,2.261])box(x,y,4.021,1.104,.036,.022,0xd0d5cd);
    box(x,.94,4.026,1.117,.129,.025,metal);
    const u=centre+k*.151;
    post(u,1.85,4.085,.025,.689,silver);
    for(const y of [1.56,2.15])box(u,y,4.044,.041,.046,.113,silver);
  }
  box(centre,3.147,3.973,2.631,.16,.226,0x606366);
  box(centre,3.122,4.096,.235,.081,.062,charcoal);
  box(6.912,1.886,3.986,.109,.213,.104,charcoal);
  box(6.912,1.932,4.044,.054,.021,.018,0x94d287);
  box(5.69,.364,4.25,9.454,.86,2.113,0xb5aaa2);
  box(centre,.802,4.396,2.478,.019,.781,0x4c5154);
  solid(6.154,1.94,8.97,3.89,4.312);
  box(7.077,.379,6.3,1.77,.822,2.196,0xaba293);
  for(let i=0;i<6;i++){
    const h=.78-i*.148;
    box(4.123,h/2-.117,5.486+i*.34,4.242,h+.234,.346,0xb4a89b);
    box(4.123,h,5.613+i*.34,4.244,.047,.057,trim);
  }
  for(const x of [1.96,6.28]){
    rod(x,1.791,5.101,x,.879,7.456,.039,silver);
    for(const z of [5.15,7.15])post(x,z>6?.415:1.189,z,.036,1.05,silver);
  }
  const rampWall=new T.BoxGeometry();
  for(const z of [5.212,7.41]){
    const from=z<6?7.94:6.26,end=13.72;
    if(z>6){
      box(7.095,.36,z,1.67,.856,.213,red,mat.brick);
      rod(from,1.787,z,7.93,1.787,z,.038,silver);
      post(from,1.29,z,.041,1.005,silver);
    }
    const rake=new T.Quaternion().setFromAxisAngle(new T.Vector3(0,0,1),-.1465);
    m.solid(rampWall,10.823,.261,z,5.86,.989,.209,red,mat.brick,null,rake);
    m.piece(10.823,.778,z,5.86,.057,.254,0xada298,-.1465);
    rod(7.93,1.787,z,end,.933,z,.038,silver);
    for(let i=0;i<=4;i++)post(7.93+i*1.446,1.29-i*.2135,z,.042,1.005,silver);
    solid((from+end)/2,z,end-from,.21,1.49);
  }
  m.piece(10.823,.252,6.29,5.866,.199,2.11,0xc2b6a5,-.1465);
  m.finish('Veterinary Teaching Suite · Pembroke entrance and Great Newton service elevation');
}
