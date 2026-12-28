import {line} from './exterior.js';
import {bicycle,cycleGreen} from './bicycle.js';
import {road,end} from './pembroke-plan.js';
import {gateMouth,returns,elbowStart,cyclePosts,cycleMap,planeBed,dock,dockPad,gateArms,gateNotice,rows,pitch,parking,serviceRoad,courtLawn,verge,gate,gateIsland,badge as bay,badgePitch,badgeSlots} from './clinical-plan.js';

const pi=Math.PI,navy=0x172f61,iron=0x2f353b,silver=0xa6acae,white=0xeeeae2,yellow=0xe2b653;
function court(T,m,{patch,mark,place,art,sign}){
  patch([[71,-164.12],[114.28,-167.57],[119.14,-119.24],[128.89,-117.62],
    [129.56,-97.6],[76.24,-93.86]],.029,0xfff6ea,art.flags);
  patch(parking,.038,0xeeeef0,art.asphalt);
  for(const [i,{f,sides}] of rows.entries())for(const s of sides){
    const j0=i===0&&s<0?badgeSlots:0;
    mark(f.xy(j0*pitch,s*7.48),f.xy(11*pitch,s*7.48));
    for(let j=j0;j<=11;j++)mark(f.xy(j*pitch,s*2.93),f.xy(j*pitch,s*7.48));
  }
  const wheel=new T.RingGeometry(.268,.35,18,1,1.86,4.26).rotateX(-pi/2);
  const head=new T.CircleGeometry(.103,12).rotateX(-pi/2);
  const badge=(f,x,z,yaw)=>place(...f.xy(x,z),yaw,()=>{
    m.solid(wheel,-.089,.071,.11,1,1,1,yellow);
    m.solid(head,-.134,.072,-.464,1,1,1,yellow);
    m.box(-.123,.071,-.172,.085,.009,.418,yellow);
    m.box(.013,.071,-.2,.304,.01,.072,yellow);
    m.box(.047,.071,.019,.418,.009,.079,yellow);
    m.box(.246,.071,.166,.087,.009,.369,yellow);
    m.box(.326,.071,.329,.208,.01,.083,yellow);
  });
  // AccessAble measurements for Car Park 20. Include the transfer strip
  // on both sides of each space and the full run behind all four.
  const first=rows[0].f,back=-3.02,near=back-bay.access,front=near-bay.length;
  const span=bay.count*badgePitch+bay.access;
  function hatch(x,z,w,d){
    for(let t=.15;t<w+d;t+=.618)
      mark(first.xy(x+Math.max(0,t-d),z+Math.min(d,t)),
        first.xy(x+Math.min(w,t),z+Math.max(0,t-w)),.072,yellow,.058);
  }
  for(let i=0;i<=bay.count;i++){
    const x=i*badgePitch;
    hatch(x,front,bay.access,bay.length);
    for(const u of [x,x+bay.access])mark(first.xy(u,front),first.xy(u,near),.081,yellow,.063);
    if(i===bay.count)break;
    const a=x+bay.access,b=a+bay.width;
    patch([first.xy(a,front),first.xy(b,front),first.xy(b,near),first.xy(a,near)],.047,0x546781);
    badge(first,(a+b)/2,(front+near)/2,first.angle);
  }
  hatch(0,near,span,bay.access);
  for(const d of [front,near,back])mark(first.xy(0,d),first.xy(span,d),.081,yellow,.063);

  // A separate patient lay-by at the scanner wing, outside the staff rows.
  const f=line([117.53,-144.71],[119.12,-127.02]);
  patch([f.xy(0,0),f.xy(0,5.6),f.xy(14,5.6),f.xy(14,0)],.041,0xe7e8ed,art.asphalt);
  for(let j=0;j<=5;j++)mark(f.xy(.52+j*2.6,.72),f.xy(.52+j*2.6,5.48));
  mark(f.xy(.52,.72),f.xy(13.52,.72));
  place(...f.xy(.65,.29),f.angle,y=>{
    m.post(0,1.064,0,.04,2.097,silver);
    m.box(0,1.823,0,.775,.571,.065,navy);
    sign('patients',0,1.825,.037,.757,.557);
    m.obstacle(0,0,.112,.112,y+2.16,y);
  });
}

function barrier(T,m,{patch,mark,place,curb,art,sign,way}){
  const {box,post,obstacle,solid}=m;
  patch(gateMouth,.054,0xd6d7db,art.asphalt);
  patch(serviceRoad,.044,0xd6d7db,art.asphalt);
  for(const [i,turn] of returns.entries()){
    for(let j=1;j<turn.length;j++){
      const a=turn[j-1],b=turn[j],f=line(a,b);
      curb(a,b);
      for(const d of [.247,.442]){
        const v=i?d:-d;
        mark(f.xy(-.031,v),f.xy(f.len+.031,v),.083,0xe5be52,.078);
      }
    }
  }
  // The mapped lane is narrower than the real two-lane gate. Register
  // the same pavement edges for rendering and for walking to the readers.
  for(const side of [1,-1]){
    const run=side>0?serviceRoad.slice(0,4):serviceRoad.slice(6).reverse();
    if(m.walks)m.walks.add(run.slice(0,2),side,{width:1.92,base:.036,road:.042,rise:.074,tint:0xf4eee3});
    else curb(run[0],run[1]);
    for(let j=1;j<3;j++)curb(run[j],run[j+1]);
  }
  for(const d of [-1,1]){
    for(const k of [2.398,2.593])mark(gate.xy(elbowStart,d*k),gate.xy(18.68,d*k),.078,0xe8c65c,.069);
    mark(gate.xy(8.54,d*.667),gate.xy(14.39,d*.667),.094,white,.063);
    for(const [a,b] of [[8.54,7.66],[14.39,15.47]])
      mark(gate.xy(a,d*.667),gate.xy(b,0),.085,white,.063);
  }
  patch(gateIsland,.157,0xe0daca,art.paving);
  for(const [j,a] of gateIsland.entries())mark(a,gateIsland[(j+1)%gateIsland.length],.114,0xbcb9b0,.114,.117);
  // Both motors sit on the island, with fixed catches at the opposite kerbs.
  for(const {u,side:s,reader} of gateArms){
    mark(gate.xy(u+s*1.56,s*.62),gate.xy(u+s*1.56,s*2.69),.135,white,.065);
    place(...gate.xy(u,s*.164),gate.angle,y=>{
      box(0,.713,0,.434,1.164,.364,navy);
      box(0,1.329,0,.459,.096,.391,0x476381);
      box(0,.228,0,.454,.167,.38,0x20272d);
      m.local(0,s*.13,-s*pi/2,()=>m.barrierArm(1.139,2.434,y,box=>{
        box(1.217,0,0,2.434,.111,.091,white);
        for(let j=0;j<4;j++)box(.3+j*.565,0,0,.288,.117,.101,0x9d3032);
      }));
      box(.014,.585,s*2.416,.113,1.074,.126,navy);
      box(.014,1.05,s*2.416,.123,.126,.138,iron);
      obstacle(0,0,.459,.391,y+1.396,y);
      obstacle(.014,s*2.416,.123,.138,y+1.12,y);
    });
    place(...gate.xy(reader,s*.276),gate.angle-pi/2+(s>0?0:pi),y=>{
      post(0,.679,0,.068,1.086,iron);
      box(0,1.23,0,.281,.453,.221,0x1e3449);
      box(0,1.451,.027,.309,.086,.296,0x404a53);
      box(0,1.318,.119,.21,.08,.019,0xa7bfba);
      box(0,1.151,.124,.141,.115,.024,0x203449);
      box(.066,1.249,.131,.024,.013,.019,0x3ae789);
      obstacle(0,0,.29,.253,y+1.502,y);
    });
  }
  place(...gate.xy(gateNotice,0),gate.angle-pi/2,y=>{
    for(const s of [-1,1])post(s*.232,.616,0,.028,.931,silver);
    box(0,.78,0,.61,.837,.056,0x595f61);
    way.sign('board',0,.78,.032,.598,.832);obstacle(0,0,.61,.076,y+1.23,y);
  });
  place(111.89,-177.15,pi+.05,y=>{
    post(0,1.485,0,.037,2.916,silver);
    solid(new T.CircleGeometry(.332,24).rotateY(pi),0,2.59,0,1,1,1,silver);
    sign('speed',0,2.59,.014,.65,.65);
    obstacle(0,0,.118,.118,y+2.93,y);
  });
  place(111.56,-202.27,pi+.097,y=>way.standing('park',y,1.083,1.376));
}

function cycleStand(T,m,mat,{place,sign,patch,art,way}){
  const {box,solid,rod,local,post,obstacle}=m,bike=bicycle(T,m);
  const green=0x205340;
  patch(dockPad,.05,0xbcbdb8,art.paving);
  // The continuous docking beam runs along the Elizabeth Street axis.
  // Hired cycles project across that axis. Stainless stands are separate.
  const spacing=dock.len/12;
  for(let j=0;j<=12;j++){
    const u=j*spacing;
    place(...dock.xy(u,0),dock.angle,y=>{
      if(j<12)box(spacing/2,.798,0,spacing+.013,.083,.108,silver);
      if(j%4===0){
        box(0,.443,0,.224,.801,.218,green);
        box(0,.85,0,.246,.059,.227,0xa0a9a0);
        box(0,.59,.115,.113,.17,.025,0xc6dfbe);
      }
      box(0,.787,-.133,.13,.125,.321,0x77887e);
      box(0,.799,-.275,.145,.088,.093,green);
      if(j>0&&j<12)obstacle(0,0,spacing+.018,.257,y+.89,y);
      else obstacle(0,0,.548,.249,y+.872,y);
      if([1,4,6,8,10,11].includes(j)){
        local(0,1.014,pi/2,()=>{
          bike(cycleGreen,({box})=>{
            box(.419,.849,0,.363,.215,.363,green);
            box(.427,.968,0,.382,.025,.398,0x89ab80);
            box(.43,.986,0,.309,.021,.334,0x354e45);
            box(-.528,.671,0,.364,.106,.087,0x38aa7b);
          });
          obstacle(0,0,1.884,.354,y+1.14,y);
        });
      }
    });
  }
  for(const u of [.27,3.21,6.154,9.094])place(...dock.xy(u,-.981),dock.angle-pi/2,y=>{
    for(const s of [-1,1]){
      post(s*.481,.441,0,.028,.77,silver);
      rod(s*.481,.812,0,s*.397,.906,0,.029,silver);
      post(s*.481,.086,0,.073,.028,0x676f71);
    }
    rod(-.405,.906,0,.405,.906,0,.029,silver);
    obstacle(0,0,1.071,.078,y+.926,y);
  });
  place(...dock.xy(-.312,-.67),pi+.306,y=>{
    post(0,1.434,0,.047,2.886,0x555f58);
    box(0,1.889,0,.452,.615,.058,green);
    sign('cycles',0,1.889,.034,.446,.603);
    const rot=new T.Quaternion().setFromAxisAngle(new T.Vector3(1,0,0),-.762),geo=new T.BoxGeometry();
    solid(geo,0,2.891,0,.873,.648,.072,silver,undefined,null,rot);
    solid(geo,0,2.929,.039,.817,.59,.017,0x202f49,undefined,null,rot);
    for(let i=-2;i<3;i++)solid(geo,i*.138,2.938,.052,.011,.591,.015,silver,undefined,null,rot);
    obstacle(0,0,.14,.13,y+3.15,y);
  });
  place(...cycleMap,pi+.077,y=>{
    box(0,1.146,0,1.52,2.235,.218,navy);
    box(0,1.165,.122,1.443,1.693,.041,silver);
    sign('directory',0,1.158,.149,1.399,1.62);
    way.sign('mapHead',0,2.157,.116,1.513,.346);
    box(0,.188,0,1.556,.285,.267,0x172b4d);
    obstacle(0,0,1.529,.241,y+2.36,y);
  });
  place(114.17,-189.13,pi+.418,y=>way.standing('research',y));
  place(117.38,-189.56,pi+.068,y=>way.standing('direction',y,1.01,1.279));
  place(114.37,-181.43,pi+.47,y=>way.standing('direction',y));
}

export function elizabethGround(T,m,mat,street){
  const {patch,place,art}=street;
  court(T,m,street);
  patch([road(98,5.52),road(111.19,5.5),road(end,5.5),[122.63,-203.41],[128.56,-190],
    [130.72,-160.1],[119.04,-124],[116.2,-122.34],[111.67,-164.1],[92,-163.8],
    [92.58,-182.94],[96,-198.99]],.037,0xf8f3e8,art.paving);
  barrier(T,m,street);
  patch(courtLawn,.044,0xbdd199,true);patch(verge,.043,0xc8d8a6,true);
  patch([[111.13,-187.64],[113.46,-188.11],[115.88,-162.31],[113.27,-162.23]],.047,0xe8e5de,art.paving);
  // Follow the narrowing drive *through* its bend. Its eastern kerb
  // supplies both corners, including the return at the covered entrance.
  const edge=line(serviceRoad[8],serviceRoad[7]),tail=line(serviceRoad[6],serviceRoad[5]);
  patch([edge.xy(edge.len-3.03,0),[112.54,-180.04],[113.73,-164.44],
    tail.xy(8.12,0),serviceRoad[6],serviceRoad[7]],.05,0xb0c585,true);
  street.curb(serviceRoad[6],tail.xy(8.12,0));
  place(111.73,-178.1,pi+.12,y=>{
    m.post(0,2.515,0,.062,4.975,0x323833);
    m.rod(0,4.92,0,.72,4.92,.016,.044,iron);
    m.box(.64,4.883,0,.59,.108,.306,iron);
    m.box(.64,4.81,0,.43,.042,.226,white);
    m.box(0,1.771,.083,.522,.487,.052,silver);
    street.way.sign('rules',0,1.771,.113,.514,.479);
    m.obstacle(0,0,.166,.166,y+5,y);
  });
  patch(planeBed,.053,0xa8b983,true);
  for(const k of [0,1,2,3]){
    const f=line(planeBed[k],planeBed[k+1]);
    place(...f.xy(f.len/2,0),f.angle,y=>{
      m.box(0,.36,0,f.len+.08,.676,.59,0x607642,mat.shrub);
      m.box(0,.672,0,f.len+.115,.142,.568,0x778c4d,mat.shrub);
      m.obstacle(0,0,f.len,.569,y+.731,y);
    });
  }
  for(const [i,a] of courtLawn.entries()){
    if(i>=3&&i<=5)continue;
    const f=line(a,courtLawn[(i+1)%courtLawn.length]),n=Math.ceil(f.len/1.27);
    for(let j=0;j<n;j++)place(...f.xy(f.len*(j+.5)/n,0),f.angle,y=>{
      const h=1.04+.036*Math.sin(j*3+i);
      m.box(0,h/2,0,f.len/n+.056,h,.83,0x536837,mat.shrub);
      m.box(0,h-.066,0,f.len/n+.102,.218,.787,0x627f43,mat.shrub);
      m.obstacle(0,0,f.len/n,.784,y+h,y-.17);
    });
  }
  // Square weathered timber posts with red reflectors follow the nose.
  for(const [x,z] of cyclePosts)place(x,z,.14,y=>{
    m.box(0,.541,0,.179,1.013,.182,0x46433a);
    m.box(0,.973,0,.185,.048,.187,0x912d29);
    m.piece(0,1.066,0,.179,.065,.182,0x565348,.088);
    m.box(0,.064,0,.29,.046,.298,0x878476);
    m.obstacle(0,0,.181,.189,y+1.119,y);
  });
  for(let j=0;j<9;j++){
    const u=5.44+j*1.66;
    place(...gate.xy(u,-3.391),gate.angle,y=>{
      m.post(0,.396,0,.154,.708,0x88857f);
      m.post(0,.748,0,.149,.037,0x9e9a91);
      m.obstacle(0,0,.289,.289,y+.78,y);
    });
  }
  cycleStand(T,m,mat,street);
}
