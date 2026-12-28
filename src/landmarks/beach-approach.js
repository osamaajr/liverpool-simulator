import {bays,drive,gate,pathZ,cornerPost,rail} from './beach-plan.js';
import {rect} from './lennon-plan.js';

const pi=Math.PI,iron=0x222627,steel=0x969a9d,stone=0xada7a0,cream=0xe1ded4;

export function worksEntrance(T,m,mat,{ground,along,kerb}){
  const {box,local,rod,post,obstacle,face,solid}=m;
  const {asphalt,flags,art,brick}=mat;
  const boulder=new T.SphereGeometry(1,14,9),spear=new T.OctahedronGeometry(1);
  // The two surfaces meet at the swept entrance. Its kerbs continue
  // the ones at the east end of Oxford Street, without a step across it.
  ground(rect(19.94,.39,44.03,4.12),.061,flags,0xf5eddf);
  ground(rect(-.47,.39,19.95,4.12),.064,asphalt,0xe0dedb);
  // Slabs patched into the tarmac around the sign, with a thin worn
  // border between the iron railings and the net footings.
  ground([[14.59,4.1],[14.59,3.47],[15.41,3.47],[15.41,2.05],[16.21,2.05],
    [16.21,.39],[19.945,.39],[19.945,4.1]],.072,flags,0xc5c0b7);
  ground(rect(.075,.062,19.8,.37),.067,mat.chip,0x968f7f);
  ground([[1.46,-.94],[19.56,-.91],[19.74,-1.34],[6.1,-1.187],[1.41,-1.36]],.052,mat.chip,0x968c6c);
  ground(rect(20.06,-.29,43.96,1.3),.063,flags,0xece7e1);
  ground(rect(28.91,-47.79,34.39,1.37),.057,asphalt,0xfffdfc);
  ground(rect(36.41,-45.44,44,.98),.061,asphalt,0xedebeb);
  ground(rect(16.02,-66.02,43.6,-47.79),.056,asphalt,0xe1dfdf);
  ground(rect(-1.7,-69.69,43.6,-65.59),.063,flags,0xffecd8);
  ground([[-1.11,-66.14],[6.19,-66.14],[6.19,-58.31],[-.63,-58.31]],.061,flags,0xffebd1);
  ground(rect(33.36,-48.74,43.92,-45.44),.066,flags,0xe4dbd6);
  ground(rect(19.14,pathZ-1.36,29.12,pathZ+1.36),.069,flags,0xf7dad0);
  for(const s of [-1,1]){
    const u=drive+s*2.74;
    const points=[[u,-47.82],[u,pathZ-1.34],[u,pathZ+1.34],[u,1.38]];
    kerb(points.slice(0,2));kerb(points.slice(2));
    const arc=Array.from({length:12},(_,j)=>{
      const a=pi/2*j/11;
      return [u+s*2.72*(1-Math.cos(a)),1.38+2.72*Math.sin(a)];
    });
    kerb(arc);
    for(const d of [.213,.393]){
      for(let i=0;i<11;i++){
        const pt=j=>[arc[j][0]-s*d*Math.cos(pi*j/22),arc[j][1]+d*Math.sin(pi*j/22)];
        along(pt(i),pt(i+1),w=>box(w/2,.093,0,w+.014,.007,.075,0xcfb376));
      }
      box(u-s*d,.102,-.31,.075,.007,3.34,0xcfb376);
    }
    ground([[u,4.14],...arc],.086,asphalt,0xd6d5d7);
    // Two clipped planting strips split the road, gate and footway.
    const a=s<0?23.43:u,b=s<0?u:36.42;
    ground(rect(a,-.37,b,1.29),.077,mat.chip,0x9d8f72);
    kerb([[a,-.32],[a,1.25],[b,1.25],[b,-.32]]);
  }
  ground(rect(28.86,1.36,34.44,3.19),.087,flags,0xada7a1);
  ground(rect(28.86,3.19,34.44,4.12),.087,asphalt,0xd6d5d7);
  for(const z of [1.42,3.15])box(drive,.092,z,5.5,.006,.092,0x676162);
  for(const x of [29.32,33.97]){
    box(x,.093,2.19,.404,.01,.51,0x434343);
    for(let j=0;j<8;j++)box(x,.102,1.988+j*.058,.352,.011,.028,0x89857c);
  }
  for(const z of [-6.86,-39.75]){
    box(drive,.058,z,5.41,.009,.203,0x414042);
    for(let i=0;i<72;i++)box(28.99+i*.075,.065,z,.022,.012,.194,steel);
  }
  // Five spaces on the west side of the loading court, beside a hedge.
  kerb([[15.86,-65.63],[15.86,-47.78],[28.91,-47.78]]);
  kerb([[34.39,-47.78],[43.38,-47.78]]);
  for(const z of [-63.24,-60.44,-57.62,-54.81,-52.03,-48.13])
    box(19.21,.061,z,5.49,.006,.076,0xc6c1ac);
  for(const z of bays)box(16.92,.126,z,.18,.139,1.47,0x87837c);
  for(let i=0;i<11;i++){
    const x=17.68+i*1.828;
    solid(boulder,x,.068,-66.49,.309,.437,.31,0xdad6cb);
    obstacle(x,-66.49,.558,.56,.501);
  }
  // The automatic arm is beyond the path junction. Keep the parallel
  // pavement and the entrance into the garden outside its sweep.
  const bar=-32.86;
  box(34.36,.158,bar,1.08,.24,2.61,0x958f82);
  box(34.32,.782,bar,.442,1.22,.449,0x22262c);
  box(34.32,1.329,bar,.458,.066,.464,0xc73132);
  box(34.32,1.432,bar,.446,.122,.449,0x626364);
  local(34.26,bar,pi,()=>m.barrierArm(1.079,5.14,0,box=>{
    box(2.57,0,0,5.14,.092,.084,0xac2621);
    for(let j=0;j<16;j++)box(4.97-j*.313,.005,0,.143,.051,.089,0xffe8d8);
  }));
  obstacle(34.36,bar,1.08,2.61,1.47);
  for(const x of [27.22,28.22]){
    post(x,.379,-32.23,.108,.641,cream);obstacle(x,-32.23,.223,.224,.7);
  }
  const lights=[[26.74,-58.83],[3.25,-35.95]];
  for(const [x,z] of lights){
    post(x,2.785,z,.061,5.48,iron);
    rod(x,5.44,z,x+.693,5.69,z,.044,iron);
    box(x+.82,5.63,z,.534,.097,.247,iron);
    box(x+.82,5.571,z,.498,.032,.23,cream);
    obstacle(x,z,.147,.147,5.47);
  }
  function railing(a,b,h,spacing,ornate=false){
    along(a,b,len=>{
      const n=Math.round(len/spacing);
      for(const y of [.174,h-.18])box(len/2,y,0,len,ornate?.035:.022,ornate?.033:.023,iron);
      for(let j=0;j<n;j++){
        const x=(j+.5)*len/n;
        box(x,h/2+.056,0,ornate?.019:.014,h-.067,ornate?.019:.014,iron);
        if(ornate){
          solid(spear,x,h+.049,0,.044,.145,.044,iron);
          box(x,h-.073,0,.038,.035,.038,iron);
        }else box(x,h-.188,0,.037,.046,.038,iron);
      }
      obstacle(len/2,0,len,.071,h+.05);
    });
  }

  // Low iron boundary and diagonal stays are separate from the high
  // green ball net. There is no entrance straight through this fence.
  railing([-.02,rail.front],[rail.east,rail.front],1.073,.133);
  box(rail.east*.5,.065,rail.front,rail.east,.078,.131,0x847b68);
  for(let j=0;j<=8;j++){
    const x=.025+j*(rail.east-.05)/8;
    box(x,.586,rail.front,.036,1.089,.041,iron);
    if(j%2===1)rod(x,1.021,.385,x,.062,-.24,.018,iron);
  }
  const lamp=cornerPost;
  post(lamp,4.78,.585,.087,9.46,steel);post(lamp,.966,.585,.125,1.84,steel);
  post(lamp,1.782,.585,.128,.225,cream);
  for(const [y,w,h,col] of [[.47,.097,.096,0xaaadb2],[.589,.073,.037,iron],
    [1.348,.062,.143,0x736d64],[1.651,.11,.05,0x293239],[2.2,.08,.143,cream],[2.489,.04,.08,iron]])
    box(lamp,y,.585+(y<1.9?.124:.086),w,h,.014,col);
  rod(lamp,9.46,.585,lamp,9.76,2.94,.057,steel);
  box(lamp,9.737,3.15,.301,.138,.861,iron);
  box(lamp,9.665,3.18,.269,.033,.725,cream);
  obstacle(lamp,.585,.25,.25,9.47);
  local(18.197,-.53,0,()=>{
    for(const x of [-.984,.984]){
      box(x,1.071,-.061,.071,2.109,.066,steel);
      obstacle(x,0,.08,.08,2.16);
    }
    box(0,1.744,0,2.483,1.233,.059,0xd6d6cf);
    face(0,1.744,.032,2.48,1.23,art.board);
    obstacle(0,0,2.48,.077,2.36);
  });

  // The gates stand open along the inside faces of the piers. The
  // black leaves have pointed finials and a row of diagonal crosses.
  function gatePanel(w,sign=false){
    railing([0,0],[w,0],2.15,.127,true);
    for(const y of [.218,1.689,1.938])box(w/2,y,0,w,.061,.063,iron);
    const n=Math.round(w/.244);
    for(let i=0;i<n;i++)for(const k of [0,1])
      rod((i+k)*w/n,1.71,0,(i+1-k)*w/n,1.923,0,.016,iron);
    if(sign){
      box(w/2,.766,.051,.53,.651,.055,cream);
      for(const y of [.539,.791])box(w/2,y,.082,.506,.102,.01,0x1f324d);
      box(w/2,1.315,.048,1.339,.339,.056,iron);
      face(w/2,1.315,.079,1.31,.308,art.gate);
    }
    for(const x of [0,w])box(x,1.13,0,.065,2.113,.079,iron);
  }
  for(const s of [-1,1]){
    const x=drive+s*2.566;
    for(const u of [x,x+s*1.751]){
      box(u,1.191,gate,.169,2.36,.179,iron);
      box(u,2.391,gate,.191,.052,.203,iron);
      obstacle(u,gate,.175,.184,2.4);
    }
    local(x-(s<0?1.751:0),gate,0,()=>gatePanel(1.751,true));
    local(x,gate-.079,pi/2,()=>gatePanel(2.41));
  }
  railing([20.08,gate],[27.33,gate],1.74,.136,true);
  railing([35.967,gate],[36.46,gate],1.99,.129,true);
  local(36.51,.311,0,()=>{
    post(0,1.738,0,.053,3.424,0xcad0d1);obstacle(0,0,.139,.139,3.46);
    for(const [a,side] of [[.08,art.west],[pi/2+.14,art.east]])local(0,0,a,()=>{
      box(-.711,2.916,0,1.404,.717,.049,0x143880);
      face(-.711,2.916,.026,1.402,.713,side);
      local(-.711,0,pi,()=>face(0,2.916,.026,1.402,.713,side===art.east?art.west:art.east));
    });
  });
  // Continue the chemistry boundary from the Grove Street junction.
  const wall=(x,z,w,d)=>{
    box(x,.832,z,w,1.584,d,0x935e50,brick);box(x,1.636,z,w+.05,.078,d+.049,0x968574);
    obstacle(x,z,w,d,1.68);
  };
  wall(42.12,-.406,3.85,.326);wall(40.36,-2.93,.326,5.1);
  wall(41.9,-5.353,3.38,.32);
  ground(rect(40.46,-5.27,44,-.45),.071,mat.chip,0x8b7c5d);
  m.finish('Oxford Street gates · drive and laboratory boundary',230);
}
