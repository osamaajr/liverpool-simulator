import {line} from './exterior.js';
import {vet,vetFront,vetEntry,vetTreeSites,sideFlight,mainFlight,landing,vetRamp,rampTop} from './newton-plan.js';

const graphite=0x293239,slate=0x47545c,steel=0xbfc4c5,stone=0xd2c9b9;
const render=0xebe9e2,buff=0xba9376,red=0x9e5840;
const eaves=7.65,ridge=10.05,plant=34.3;

function frontage({m,mat}){
  const {box,glass,face}=m,w=vetFront.len;
  m.profile([[0,-.54],[w,-.54],[w,eaves],[w-.57,eaves],[w/2,ridge],[.57,eaves],[0,eaves]],-.46,.52,render);
  const x=6.18,y=5.93;
  box(x,y,.092,4.29,2.113,.078,graphite);
  for(let i=-1;i<=1;i++)for(const k of [-1,1]){
    box(x+i*1.381,y+.495*k,.14,1.319,.917,.016,k===1?0x97b3c3:0x7693a3);
    glass(x+i*1.381,y+.495*k,.157,1.319,.917,0xc7e3ee);
  }
  box(x,4.847,.158,4.396,.086,.31,steel);
  box(12.34,y,.138,5.495,2.05,.16,0xf5f5ef);
  face(12.34,y,.227,5.45,1.81,mat.art.university);
  for(const u of [1.67,9.12,14.72]){
    box(u,3.01,.122,.394,.235,.149,graphite);
    box(u,3.01,.214,.352,.165,.066,0xf6eddb);
    for(let j=-2;j<=2;j++)box(u+.067*j,3.01,.253,.016,.19,.018,graphite);
    box(u,3.01,.258,.37,.014,.021,graphite);
  }
  box(1.51,1.741,.104,.67,.457,.079,0x233451);
  for(let j=0;j<4;j++)box(1.47,1.856-j*.082,.15,.494-j*.043,.02,.015,steel);
  box(13.213,1.237,.113,1.56,2.709,.104,graphite);
  box(13.213,1.237,.171,1.343,2.562,.031,0x2b3747);
  box(13.72,1.129,.218,.046,.35,.078,steel);
  box(13.19,2.603,.214,1.747,.117,.407,slate);
}

function lobby({m,mat,solid}){
  const {box,glass,face}=m;
  // The skewed rear of the vestibule dies into the gable, with a plain
  // folded metal fascia above the automatic entrance.
  box(0,2.073,-3.48,4.154,3.258,6.965,graphite);
  solid(0,-3.48,4.154,6.965,3.735);
  box(0,3.839,-3.311,4.54,.358,7.54,slate);
  box(0,4.039,-3.311,4.585,.058,7.584,0x667174);
  box(0,3.653,.117,4.505,.04,.669,graphite);
  for(const k of [-1,1]){
    box(k*1.849,2.101,.031,.413,3.062,.102,0x374149);
    for(const [u,w] of [[.422,.787],[1.241,.705]]){
      box(k*u,1.808,.034,w,2.29,.051,0x52616a);
      box(k*u,3.339,.034,w,.525,.051,0x718289);
      glass(k*u,1.808,.074,w,2.29,0x95a8ae);
      glass(k*u,3.339,.074,w,.525,0x8da2ac);
      for(const h of [1.54,1.971])for(let i=-3;i<=3;i++)
        box(k*u+i*w/7,h,.091,.042,.042,.018,0xe0dfcb);
    }
    box(k*.843,2.097,.101,.052,3.013,.078,slate);
    box(k*.415,.699,.112,.804,.093,.075,steel);
    box(k*1.03,3.626,.213,.283,.056,.099,0xfff1d6);
  }
  box(0,3.011,.084,3.273,.094,.122,0x596166);
  box(0,3.061,.181,.251,.097,.103,graphite);
  box(0,1.789,.095,.042,2.306,.057,slate);
  box(1.819,1.729,.117,.131,.218,.083,graphite);
  box(1.819,1.797,.162,.059,.019,.016,0xa8da8b);
  face(1.81,2.25,.094,.201,.279,mat.art.vetWarning);
  box(0,landing+.021,.598,2.046,.023,.951,slate);
}

function approach(ctx){
  const {m,mat,solid,heightAt}=ctx;
  const {box,post,rod,local}=m,r=vetRamp;
  const left=-mainFlight.width/2,back=r.start-sideFlight.width;
  const pad=(a,b,c,d)=>box((a+b)/2,landing-.559,(c+d)/2,b-a,1.118,d-c,stone);
  pad(left,r.left,back,mainFlight.start);
  pad(r.left,r.right,back,r.start);
  // The passage alongside the lobby links the top of the ramp with
  // both sets of steps. Only the outer rails and planter stop the player.
  function rails(x,d,D,h,H,count){
    for(const v of [.657,.948])rod(x,h+v,d,x,H+v,D,.028,steel);
    for(let i=0;i<=count;i++){
      const y=h+(H-h)*i/count,z=d+(D-d)*i/count;
      post(x,y+.435,z,.028,1.031,steel);
      post(x,y+.029,z,.065,.049,slate);
    }
    solid(x,(d+D)/2,.067,D-d,Math.max(h,H)+.938);
  }
  function flight({count,tread,rise,width},centre=false){
    for(let i=0;i<count;i++){
      const h=landing-rise*(i+1),z=(i+.5)*tread;
      box(0,h-.384,z,width,.768,tread+.002,0x9e9588);
      const n=centre?6:3;
      for(let j=0;j<n;j++)box(width*((j+.5)/n-.5),h-.027,z,width/n-.008,.066,tread+.022,stone);
      box(0,h-.018,z+tread/2,width,.045,.061,0xe6dfcd);
    }
    const length=count*tread,bottom=landing-count*rise;
    for(const k of [-1,1]){
      const x=k*width/2;
      rails(x,-.22,length,landing,bottom,2);
      if(centre)rails(k*.109,-.22,length,landing,bottom,2);
      for(let i=0;i<count;i++){
        const top=landing+.131-i*rise;
        box(x+k*.097,top-.626,(i+.5)*tread,.198,1.252,tread,red,mat.brick);
        box(x+k*.097,top,(i+.5)*tread,.22,.063,tread+.004,stone);
      }
    }
  }
  local(0,mainFlight.start,0,()=>flight(mainFlight,true));
  local(sideFlight.start,back+sideFlight.width/2,Math.PI/2,()=>flight(sideFlight));
  rails(left,.074,mainFlight.start-.22,landing,landing,1);
  local(2.101,back,Math.PI/2,()=>rails(0,0,r.right-2.101,landing,landing,4));

  // Build the ramp from the very same two endpoints as the walk surface.
  const foot=rampTop(r.end,heightAt),run=r.end-r.start,fall=landing-foot;
  const mid=(r.start+r.end)/2,y=(foot+landing)/2;
  local(0,mid,-Math.PI/2,()=>{
    const length=Math.hypot(run,fall),pitch=-Math.atan2(fall,run);
    m.piece(0,y-.118,-(r.left+r.right)/2,length,.235,r.right-r.left,0xc3baac,pitch);
    for(const x of [r.left,r.right]){
      for(let j=0;j<16;j++){
        const h=landing-fall*j/16;
        box(run*((j+.5)/16-.5),h-.522,-x,run/16,1.262,.21,red,mat.brick);
      }
      m.piece(0,y+.158,-x,length,.068,.254,stone,pitch);
    }
  });
  for(const x of [r.left,r.right])rails(x,r.start,r.end,landing,foot,6);
  planter(ctx);
}

function planter({T,m,mat,solid}){
  const {box,post,face}=m;
  box(3.683,-.06,2.013,2.774,1.091,3.81,red,mat.brick);
  box(3.683,.498,2.013,2.83,.082,3.859,0xc08e71);
  box(3.683,.544,2.013,2.489,.025,3.49,0x513e32);
  solid(3.683,2.013,2.76,3.81,.55);
  for(let i=0;i<36;i++)m.local(3.395,1.544,i*2.4,()=>{
    const r=.29+.57*(i%8)/7,h=1.98-r;
    m.profile([[0,.56],[r*.44,h-.11],[r,h],[r+.27,h+.21-r*.56],
      [r,h+.101],[r*.4,h+.009],[-.045,.56]],-.021,.047,[0x527337,0x385b30,0x85934c][i%3]);
  });
  const cluster=new T.IcosahedronGeometry(1,0);
  for(let i=0;i<32;i++){
    const x=2.61+2.14*(i%16)/15,z=3.422+.14*Math.sin(i*4)-.37*Math.floor(i/16);
    m.solid(cluster,x,.646,z,.219,.13,.232,i%2?0x4c672b:0x61843c);
    m.solid(cluster,x,.79+.058*Math.sin(i),z,.068,.059,.071,i%3?0xca6886:0xf4d6c9);
  }
  for(const x of [3.05,4.31])post(x,.913,4.014,.037,2.633,steel);
  box(3.68,1.623,4.028,1.246,1.55,.084,steel);
  face(3.68,1.623,4.086,1.241,1.545,mat.art.vetDirectory);
  solid(3.68,4.028,1.29,.128,2.408);
}

export function teachingSuite(ctx){
  const {m,orient,record,p}=ctx,g=record(vet).rings[0];
  const east=line(g[0],g[1]),west=line(g[3],g[2]),rear=line(g[2],g[1]);
  m.matrix.identity();
  p.fill([[-187.4,-32.65],[-169.62,-34],[-171.5,-14.6],[-185.34,-18.9]],p.tar,.044,0xd9d3cc);
  const at=vetFront.xy;
  p.fill([at(0,0),at(16.65,0),at(17.3,13.1),at(16,15.5),at(2.2,15.5),at(.92,12.4)],
    p.flags,.043,0xeee6db,vetFront.angle);
  p.fill([at(11.75,4.95),at(16.81,4.95),at(17.09,13.46),at(10.88,13.46)],
    p.stone,.055,0xccae90,vetFront.angle);
  for(const [x,z] of vetTreeSites)p.strip([x-.54,z],[x+.54,z],1.08,p.paint,.065,0x594837);
  const drain=(a,b)=>p.strip(vetEntry.xy(-2.48,a),vetEntry.xy(4.96,a),b,p.paint,.06,slate);
  drain(4.06,.084);
  // Follow the surveyed sides independently. The railway end is narrower.
  m.slab(g,eaves,eaves+.67,buff);
  orient(west,0);
  streetWall(ctx,west.len);
  orient(line(g[1],g[0]),0);
  serviceLane(ctx,east.len);
  orient(rear,0);
  plantRoom(ctx,rear.len);
  orient(east,0);
  m.local(0,0,-Math.PI/2,()=>roof(ctx));
  orient(vetFront,0);
  frontage(ctx);
  orient(vetEntry,0);
  lobby(ctx);
  approach(ctx);
  m.finish('Veterinary Teaching Suite · Pembroke entrance and Great Newton service elevation');
}

function streetWall({m,mat},length){
  const {box,glass}=m;
  box(length/2,3.51,-.075,length,eaves+.63,.18,buff,mat.brick);
  box(length/2,7.63,.036,length,.115,.21,slate);
  // Dark ribbon of low level glazing below the punched teaching-room lights.
  const start=.56,end=32.34,span=end-start;
  box((start+end)/2,2.907,.03,span,.92,.061,graphite);
  for(const y of [2.403,3.409])box((start+end)/2,y,.073,span+.12,.095,.185,stone);
  for(let i=0;i<28;i++){
    const pitch=span/28,x=start+(i+.5)*pitch;
    glass(x,2.908,.069,pitch-.05,.821,i%5===0?0x807573:0x70686a);
    box(x,2.263,.029,.272,.112,.036,0x745644);
    for(let k=-2;k<=2;k++)box(x+.047*k,2.263,.05,.023,.077,.016,0x392f2a);
  }
  function light(x,w,h){
    const y=6.404-h/2;
    box(x,y,.036,w+.117,h+.12,.088,graphite);
    box(x,y,.089,w-.022,h-.024,.016,0x8299a2);
    glass(x,y,.104,w-.022,h-.024,0xb2c3ca);
    for(const k of [-1,1]){
      box(x+k*(w/2+.093),y,.058,.092,h+.09,.15,buff,mat.brick);
      box(x,y+k*(h/2+.092),.071,w+.29,.118,.236,stone);
    }
  }
  for(let i=0;i<15;i++)light(1.37+i*2.076,.982,1.19);
  for(let i=0;i<5;i++)light(31.48+i*1.205,.735,1.79);
  const door=34.72;
  box(door,1.62,.067,4.55,3.55,.123,slate);
  box(door,3.42,.135,4.76,.178,.319,stone);
  box(door,1.53,.148,1.76,3.128,.093,graphite);
  for(let i=0;i<34;i++)box(door,.09+.089*i,.217,1.69,.04,.06,0x50585c);
  for(const k of [-1,1]){
    const x=door+1.535*k;
    box(x,1.19,.15,1.16,2.41,.09,0x71777a);
    glass(x,2.874,.205,1.147,.825,0x777577);
    box(x,1.976,.21,.29,.144,.033,0x297857);
    box(x,1.976,.23,.176,.04,.017,render);
    box(x-.423*k,1.09,.227,.044,.264,.084,steel);
  }
  const tail=length-37.57;
  box(length-tail/2,6.09,.035,tail,6.5,.142,0xbcbfbe);
  for(let i=0;i<=6;i++)box(length-tail*i/6,6.09,.118,.028,6.5,.039,slate);
  for(let i=0;i<=7;i++)box(length-tail/2,2.84+i*.924,.12,tail,.029,.043,slate);
  box(length-.65,2.34,.079,.32,.223,.109,graphite);
  box(length-.65,2.321,.14,.29,.165,.021,render);
}

function serviceLane({m,mat},length){
  const {box,rod,post}=m;
  box(length/2,3.51,-.075,length,eaves+.63,.18,buff,mat.brick);
  box(length/2,7.63,.04,length,.13,.213,slate);
  for(const x of [6.2,17.87,31.76,42.39]){
    post(x,3.84,.129,.07,7.69,slate);
    rod(x,7.52,.129,x,7.79,-.06,.067,slate);
    box(x-.86,3.69,.127,.41,.142,.27,graphite);
    box(x-.86,3.624,.153,.351,.052,.206,render);
    for(let i=0;i<4;i++)box(x,1+i*1.9,.13,.175,.051,.185,steel);
  }
  for(const x of [7.87,21.81,29.66]){
    box(x,1.369,.04,2.19,2.843,.091,graphite);
    for(const k of [-1,1]){
      box(x+k*.513,1.377,.093,.998,2.693,.054,slate);
      box(x+k*.139,1.212,.156,.047,.485,.075,steel);
    }
    box(x,2.9,.154,2.34,.134,.436,steel);
  }
}

function plantRoom({m,mat,solid},w){
  const {box,post}=m;
  box(w/2,1.24,-.052,w,3.38,.16,buff,mat.brick);
  box(w/2,6.091,-2.63,w,6.48,5.39,0xb6bcbd);
  for(let i=0;i<=13;i++)box(w*i/13,6.087,.077,.036,6.46,.041,0x8c9496);
  for(let i=0;i<3;i++){
    const x=w*(i+.5)/3;
    box(x,6.16,.117,3.285,5.614,.141,graphite);
    for(let j=0;j<38;j++)box(x,3.456+.145*j,.214,3.188,.059,.129,0x849195);
    for(const u of [-1.59,0,1.59])box(x+u,6.16,.259,.046,5.653,.136,steel);
  }
  box(w/2,9.365,-2.66,w+.241,.127,5.68,slate);
  for(let j=0;j<8;j++)box(w/2,9.452,-.285-j*.696,w,.053,.071,steel);
  // Both guards sit within the plant room frontage, behind the clear
  // walking line along the Great Newton Street side of the corner.
  for(const x of [.47,2.34]){
    post(x,.495,.567,.084,1.115,graphite);
    post(x,.842,.567,.09,.136,0xe5bd43);
    solid(x,.567,.17,.17,1.055);
  }
}

function roof({m}){
  const {box,piece,post}=m;
  const middle=7.97,slope=.317,angle=Math.atan(slope),scale=Math.hypot(1,slope);
  m.profile([[.398,eaves-.015],[middle,ridge],[15.542,eaves-.015]],-plant,plant-.391,stone);
  for(const k of [-1,1]){
    const panel=(u,d,w,h,l,y,col)=>piece(middle+k*u,ridge-slope*u+y,d,w*scale,h,l,col,-k*angle);
    panel(3.805,-plant/2,7.61,.112,plant,.036,0xe5e1d5);
    for(let i=1;i<17;i++)panel(i*.45,-plant/2,.028,.045,plant,.109,0xbbbdbb);
    // Two strips of patent glazing are flush with the pitched roof.
    panel(3.87,-17.3,1.961,.087,32.82,.152,slate);
    for(let i=0;i<28;i++){
      const d=-1.5-1.17*i;
      panel(3.87,d,1.812,.059,1.11,.223,i<8?0x9bbabc:0x50777a);
      panel(3.87,d-.585,1.925,.078,.051,.251,steel);
    }
    for(const u of [2.926,3.87,4.814])panel(u,-17.3,.056,.054,32.853,.271,steel);
    box(middle+k*7.757,7.659,-17.16,.527,.137,34.31,0xadb2b0);
  }
  box(middle,ridge+.124,-17.16,.24,.127,34.46,steel);
  for(const d of [-8.4,-25.1]){
    box(1.51,8.26,d,.95,.664,1.232,0x969da0);
    box(1.51,8.624,d,1.09,.112,1.375,steel);
  }
  box(7.98,7.741,-36.08,15.81,.199,3.71,slate);
  for(const u of [2.48,7.27,12.28]){
    box(u,8.49,-36.07,3.91,1.369,2.185,0xb2b8b9);
    for(const k of [-1,1]){
      post(u+.936*k,9.217,-36.07,.797,.111,graphite);
      for(let j=-3;j<=3;j++)box(u+.936*k,9.282,-36.07+.17*j,1.507,.037,.046,steel);
    }
  }
  for(const u of [5.287,10.01]){
    post(u,9.648,-35.92,.274,3.68,steel);
    for(const y of [8.741,10.07,11.42])post(u,y,-35.92,.323,.095,slate);
    post(u,11.516,-35.92,.249,.061,graphite);
  }
}
