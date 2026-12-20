import {passagePiers} from './victoria.js';
import {line} from './exterior.js';

// Match the axes of the existing clock tower and courtyard walls. Here u
// increases north along Ashton Street and depth projects towards EEE.
const front=line([-12.9,49],[54.1,41.3]);
export const victoriaPiers=passagePiers(front);
const wall=line(front.xy(70,0),front.xy(70,-22.52));
// The player already reserves 51 cm for Victoria's projecting stonework.
// Keep the base footprint on the masonry and use local obstacles for the tower.
export const victoriaGround=[
  ...wall.xy(22.52,0),...wall.xy(3.6,0),...wall.xy(.13,-.12),
  ...front.xy(67,0),-4.31,48.01,-6.19,31.64,34.1,26.7,33.6,20.8
];
const pi=Math.PI,clay=0xb95f44,trim=0xd17a52,shade=0x67382f,iron=0x302b2b,stone=0x99715e;

export function gallery(T,model,{brick,timber,art}){
  const {orient,local,post,box,solid,face,rod,glass,piece,contact,overhang,obstacle,profile}=model;
  orient(wall);
  const block=0x965f51,maroon=0x673725;
  function band(x,w,y,h,c,z=.48){box(x,y,z,w,h,.32,c)}
  function lancet(x,y,z,w,h,single=false){
    face(x,y,z,w,h,single?art.stem:art.lancet);
    const sill=y-h/2;
    box(x,sill,z,w+.12,.1,.24,shade);
    box(x,sill-.08,z-.05,w+.22,.068,.22,trim);
    for(const s of [-1,1]){
      box(x+s*w*.46,y-h*.13,z,.083,h*.74,.13,clay);
      if(!single){
        const arc=new T.QuadraticBezierCurve3(new T.Vector3(x+s*w*.46,y+h*.224,z),
          new T.Vector3(x+s*w*.46,y+h*.39,z),new T.Vector3(x,y+h*.485,z));
        solid(new T.TubeGeometry(arc,8,.084,6,false),0,0,0,1,1,1,clay);
      }
    }
    if(!single){
      box(x,y-.065,z,.094,h-.25,.116,maroon);
      box(x,y+h*.166,z,w-.15,.091,.143,maroon);
    }
  }
  function door(x,y,z,w,h){
    box(x,y+h/2,z,w+.23,h+.16,.16,shade);
    box(x,y+h/2,z+.093,w,h,.09,0x281c1b);
    for(const s of [-1,1]){
      const cx=x+s*w*.25;
      box(cx,y+h/2,z+.16,w*.484,h-.076,.074,0x684534,timber);
      for(let j=0;j<5;j++)box(cx+(j-2)*w*.089,y+h/2,z+.206,.01,h-.173,.025,iron);
      for(const k of [.13,.79])box(cx,y+h*k,z+.21,w*.44,.049,.033,iron);
      box(x+s*.085,y+1.021,z+.23,.048,.247,.042,0xbca377);
    }
    for(const s of [-1,1])box(x+s*(w*.5+.09),y+h/2,z+.139,.152,h+.19,.29,clay);
    band(x,w+.42,y+h+.113,.203,clay,z+.13);
  }
  function plinth(x,z,w){
    for(let k=0;k<4;k++)box(x,.141+k*.288,z,w,.273,.217,k%2?0x967061:0x9d7868);
    box(x,1.185,z,w,.068,.255,0x876251);
    box(x,.103,z+.034,w,.137,.245,0x72594e);
  }
  // The octagonal stair tower projects beyond both street elevations.
  local(1.31,-1.14,0,()=>{
    const eight=new T.CylinderGeometry(1,1,1,8).rotateY(pi/8);
    const ring=(y,r,h,c)=>solid(eight,0,y,0,r,h,r,c);
    ring(10.11,2.772,20.22,shade);
    for(const [y,r,h,c] of [[.34,2.85,.68,stone],[1.13,2.84,.21,clay],
      [13.63,2.89,.18,shade],[13.81,2.92,.16,trim],[18.21,2.94,.23,shade],
      [18.38,2.91,.111,trim],[20.05,2.92,.32,clay],[20.31,2.98,.17,shade]])ring(y,r,h,c);
    // Flecked slate courses on the conical cap.
    post(0,20.92,0,2.57,1.24,clay);
    for(let j=0;j<16;j++){
      const r=2.84-j*.17;
      solid(new T.CylinderGeometry(r-.18,r,.49,24),0,21.7+j*.45,0,1,1,1,[0x50545b,0x595b61,0x55565b][j%3]);
    }
    rod(0,28.51,0,0,30.28,0,.053,iron);post(0,29.04,0,.14,.24,0xb29962);
    for(let i=-3;i<=1;i++)local(0,0,i*pi/4,()=>{
      box(0,10.02,2.54,2.144,19.99,.117,block,brick);
      for(const s of [-1,1]){
        box(s*.985,11.9,2.608,.209,15.97,.218,clay);
        box(s*.985,3.95,2.592,.214,.213,.189,clay);
        for(let k=0;k<14;k++)box(s*.859,4.38+.661*k,2.604,.171,.296,.028,clay);
        lancet(s*.423,15.994,2.649,.846,3.793,true);
      }
      for(let j=-2;j<=2;j++){
        box(j*.347,19.18,2.61,.202,.704,.049,shade);
        piece(j*.347,19.53,2.615,.146,.146,.042,shade,pi/4);
        box(j*.347,18.01,2.668,.144,.181,.156,trim);
      }
      for(const y of [5.69,8.71,11.73])lancet(0,y,2.634,.801,1.779,true);
      if(i===-1){
        door(0,.011,2.652,1.514,2.55);
        profile([[-1,2.541],[1,2.541],[1,3.235],[.41,3.782],[-.41,3.782],[-1,3.235]],2.717,.208,clay);
        for(const s of [-1,1]){
          piece(s*.74,3.514,2.949,.921,.126,.189,trim,-s*.732);
          for(let j=0;j<4;j++){
            const dx=s*(.103+.209*j),y=3.522-.152*j;
            solid(new T.CircleGeometry(.129,12),dx,y,2.937,1,1,1,shade);
            solid(new T.TorusGeometry(.121,.036,4,12),dx,y,2.958,1,1,1,trim);
            solid(new T.CircleGeometry(.073,8),dx,y,2.96,1,1,1,clay);
          }
          piece(s*.448,2.929,2.953,1.017,.097,.148,trim,-s*.517);
        }
        band(0,.894,3.819,.127,trim,2.92);
      }else{
        for(let j=0;j<4;j++)box(0,.151+j*.292,2.647,2.171,.282,.212,stone);
        lancet(0,2.189,2.641,.538,1.452,true);
        if(i===0||i===-2)face(0,4.293,2.693,.671,.401,art.plaque);
      }
      obstacle(0,2.44,2.134,i===-1?1.062:.47,20);
    });
  });
  // Stacked recessed lights below a pierced parapet and five gallery bays.
  const start=3.65,end=17.23,width=end-start,mid=(start+end)/2;
  box(mid,12.513,.114,width,14.134,.623,block,brick);
  for(const y of [6.91,7.81,8.71,9.61,10.51,11.41,12.31,15.05,18.18])
    box(mid,y,.417,width,.206,.064,clay);
  for(const [y,h,c] of [[5.23,.076,trim],[5.76,.115,shade],[5.898,.137,clay],
    [11.68,.202,shade],[11.881,.152,trim],[14.73,.14,clay],[15.69,.156,shade],[15.821,.086,trim],
    [18.23,.171,shade],[18.41,.112,clay],[19.56,.192,shade],[19.71,.111,trim]])band(mid,width,y,h,c);
  for(let j=0;j<29;j++){
    const x=start+.24+j*.468;
    for(const y of [15.27,18.975]){
      box(x,y,.466,.218,.49,.072,shade);piece(x,y+.237,.462,.158,.158,.076,shade,pi/4);
    }
    box(x,11.506,.468,.175,.174,.16,clay);
  }
  const xs=[4.89,7.492,10.444,13.396,15.992];
  for(const [j,x] of xs.entries()){
    const w=j===0||j===4?1.29:2.049,entry=j===1||j===2;
    lancet(x,8.77,.511,j===0||j===4?1.49:2.151,5.31);
    for(const s of [-1,1]){
      box(x+s*.536,13.306,.46,.987,2.098,.114,maroon);
      glass(x+s*.536,13.31,.536,.849,1.95);
      lancet(x+s*.507,17.012,.487,.957,1.981,true);
    }
    band(x,2.34,12.17,.13,clay);
    const left=j?(x+xs[j-1])/2:start,right=j===4?end:(x+xs[j+1])/2;
    for(const s of [-1,1]){
      const edge=s<0?left:right,b=x+s*w/2,u=(b+edge)/2,l=Math.abs(edge-b);
      box(u,2.793,.202,l,5.542,.477,block,brick);
      plinth(u,.395,l);
      box(b+s*.084,2.549,.407,.175,5.107,.303,clay);
      box(b+s*.009,2.557,.336,.078,5.055,.193,shade);
    }
    box(x,5.234,.211,w,.717,.47,block,brick);
    for(let k=-1;k<=1;k++)for(let p=0;p<2;p++)box(x+k*.193,5.351+p*.147,.458,.086,.095,.066,shade);
    band(x,w+.384,5.029,.24,clay,.414);
    box(x,2.481,.149,w,4.885,.07,0x1c1c20);
    for(const s of [-1,1])box(x+s*(w*.5+.117),1.31,.469,.232,.152,.304,trim);
    const low=entry?2.693:2.817;
    face(x,(4.842+low)/2,.29,w-.145,4.842-low,art.gallery[j]);
    band(x,w,low-.018,.091,maroon,.281);
    if(entry){
      // A vestibule visible through bronze-framed glass and etched bands.
      for(const s of [-1,1]){
        box(x+s*w*.443,1.329,.247,.113,2.637,.217,shade);
        box(x+s*.44,1.27,.196,.796,2.421,.022,0x694028);
        box(x+s*.44,1.43,.228,.736,1.851,.029,0x2b2121);
        box(x+s*.438,2.236,.244,.5,.059,.01,0xffcd78);
        for(let k=0;k<5;k++){
          box(x+s*.443,1.62+k*.071,.245,.646,.053,.014,k%2?0x925435:0x653529);
        }
        box(x+s*.58,1.32,.258,.242,.316,.012,0xefa151);
        box(x+s*.299,.764,.248,.526,.52,.038,0x92572e,timber);
        for(let k=0;k<8;k++)box(x+s*(.08+k*.101),1.347,.381,.041,.041,.014,0xfaf7e5);
        rod(x+s*.096,.847,.448,x+s*.096,1.48,.448,.018,0xb99562);
      }
      glass(x,1.343,.36,w-.218,2.64,0x8ab6bd);
      for(const b of [-.84,0,.84])box(x+b,1.341,.359,.042,2.644,.057,iron);
      box(x,.059,.406,w,.068,.669,0x806f5f);
      box(x,.053,.988,w-.164,.033,.622,0x3c3938);
    }else{
      plinth(x,.395,w);
      box(x,1.59,.193,w-.083,.066,.136,0xbda38e);
      for(let i=-1;i<=1;i++){
        const u=x+i*(w-.154)/3;
        box(u,1.778,.236,.174,.324,.084,0xb47446,timber);
        post(u,1.969,.235,.055,.123,0xffc975);
        post(u,2.013,.235,.11,.144,0xc19c63);
      }
      glass(x,1.956,.334,w-.079,1.62);
      band(x,w+.236,1.148,.165,clay);
    }
    overhang(x,4.937,.359,w,.42);
  }
  for(const x of [6.02,8.968,11.919,14.86]){
    rod(x,3.599,.436,x,3.83,1.02,.031,iron);
    rod(x,3.359,.465,x,3.8,.933,.023,iron);
    post(x,3.671,1.019,.163,.283,0xffdf9d);
    solid(new T.CylinderGeometry(.03,.222,.152,8),x,3.868,1.019,1,1,1,iron);
    post(x,3.505,1.019,.189,.065,iron);
    box(x,1.908,.478,.507,.813,.128,iron);face(x,1.91,.56,.45,.75,art.totem[1]);
  }
  for(const x of [4.07,16.993]){
    rod(x,0,.678,x,18.28,.678,.069,iron);
    for(let j=0;j<8;j++)box(x,1.31+j*2.265,.621,.198,.085,.274,iron);
  }
  // The high north gable has its own stepped, three-light openings.
  box(19.84,9.4,.171,5.225,18.81,.594,block,brick);
  profile([[17.222,18.8],[19.84,22.4],[22.46,18.8]],-2.98,3.46,0x894532);
  for(const s of [-1,1])piece(19.84+s*1.31,20.577,.492,4.638,.178,.242,clay,-s*.941);
  rod(19.84,22.2,.54,19.84,23.212,.54,.048,iron);
  for(let i=-1;i<=1;i++){
    const x=19.824+1.284*i;
    for(const y of [6.27,12.68])lancet(x,y-.61*Math.abs(i),.525,1.274,5.491,true);
    lancet(x,17.828-.719*Math.abs(i),.531,1.042,3.397,true);
  }
  for(const y of [1.08,9.124,15.73])band(19.831,5.214,y,.236,clay);
  door(19.829,0,.604,1.327,2.441);
  obstacle(10.64,.148,13.68,.674,19);
  obstacle(19.039,.203,3.803,.78,20);
  contact(12,.027,.396,17.2,1.01);
  local(12.178,1.09,-.456,()=>{
    box(0,.567,0,.711,.874,.065,iron);face(0,.567,.043,.611,.755,art.menu);
    for(const s of [-1,1]){
      box(s*.352,.53,0,.046,1.067,.079,0x936842);
      rod(s*.352,0,-.455,s*.352,1,0,.026,0x775039);
    }
    obstacle(0,-.151,.729,.457,1.03);
  });
  // Banner recesses on the south face immediately west of the stair tower.
  orient(front);
  for(let j=0;j<3;j++){
    box(58.02+j*3.44,3.32,.393,1.46,3.267,.11,maroon);
    face(58.02+j*3.44,3.32,.459,1.351,3.134,art.gallery[[4,1,0][j]]);
  }
}

// Curved limestone bay at the joint with the classical Ashton Building.
export function ashtonBay(T,model,{art}){
  const {orient,local,box,arc,face,obstacle,slab}=model;
  const wall=line([55.8,19.2],[52.6,-24.2]);
  orient(wall);
  const x=3.16,z=-2.983,r=4.475,angle=.754,ivory=0xe8dfcb,stone=0xd2c5ad;
  const plan=[[0,-.04],[6.35,-.04]];
  for(let i=0;i<=24;i++){
    const a=angle*(1-i/12);
    plan.push([x+r*Math.sin(a),z+r*Math.cos(a)]);
  }
  slab(plan,18.08,18.076,stone);
  for(let k=0;k<40;k++){
    const y=.45*k+.08;
    arc(x,z,r+.036,angle,y,y+.422,.094,k%4?0xdacdb7:0xd3c7b4,undefined,null,24);
  }
  for(const y of [.37,4.32,9.72,14.08,17.89]){
    arc(x,z,r+.189,angle,y,y+.219,.253,ivory);
    arc(x,z,r+.107,angle,y-.091,y,.145,0x918878);
  }
  for(const a of [-.505,0,.505])local(x,z,a,()=>{
    obstacle(0,r-.633,2.153,1.372,18.1);
    for(const [y,h] of [[2.302,2.861],[7.219,3.688],[11.873,3.118],[16.097,2.381]]){
      box(0,y,r+.023,1.499,h+.172,.112,0x998e7d);
      face(0,y,r+.094,1.362,h,art.lights[1]);
      for(let j=-2;j<=2;j++)box(j*.341,y,r+.124,j===0?.082:.043,h+.03,.059,0xfbf6ed);
      for(let j=0;j<=6;j++)box(0,y+h*(j/6-.5),r+.14,1.419,j===3?.073:.032,.056,0xfffbf4);
      box(0,y-h*.5-.092,r+.041,1.645,.173,.33,ivory);
    }
  });
}
