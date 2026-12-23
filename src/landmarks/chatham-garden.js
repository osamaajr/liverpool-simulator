import {line} from './exterior.js';

// The long base runs beside the diagonal route to Chemistry. The pair of
// seats is on the teaching-labs side, looking across the aluminium figures.
export const plinth=line([10.61,69.29],[17.15,70.65]);

export function threeUprights(m,mat){
  const {box,profile,local,contact,obstacle,sit}=m;
  const [u,t]=plinth.xy(plinth.len/2,0);
  local(u,t,plinth.angle,()=>{
    const cast=0xd3d3c7,lit=0xe4e5dc,side=0x999e99;
    box(0,.208,0,6.54,.39,1.58,0x696965,mat.brick);
    box(0,.413,0,6.57,.045,1.6,0x606260);
    for(let i=-4;i<=4;i++)box(.73*i,.437,0,.011,.004,1.6,0x434744);
    contact(0,.036,.77,6.71,.61);
    obstacle(0,0,6.54,1.58,.436);
    for(const x of [-2.39,0,2.39])local(x,0,0,()=>{
      profile([[-.147,.43],[.134,.43],[.091,1.35],[.128,1.79],[-.09,1.76]],-.115,.23,cast);
      profile([[-.147,.43],[-.06,.43],[-.09,1.76]],.115,.013,side);
      obstacle(0,0,.42,.38,4.08);
      if(x<0){
        profile([[-.21,1.65],[.174,1.65],[.12,3.41],[.219,3.63],[.151,3.98],
          [-.236,4.1],[-.16,3.48]],-.164,.325,cast);
        profile([[-.165,1.72],[.091,1.73],[-.115,3.4]],.161,.055,lit);
        profile([[-.19,3.36],[.068,3.78],[-.236,3.98]],.162,.08,side);
        profile([[-.25,3.92],[.199,3.79],[.19,4.02],[-.26,4.145]],-.198,.433,lit);
        box(0,1.695,0,.468,.13,.391,side);
      }else if(!x){
        profile([[-.147,1.67],[.168,1.59],[.207,2.62],[.097,3.49],[.216,3.63],
          [.198,3.96],[-.185,3.91],[-.211,3.57],[-.127,3.4],[-.22,2.58]],-.165,.33,cast,
          [[0,3.649,.104]]);
        profile([[-.21,2.88],[.191,2.79],[.126,3.09],[-.105,3.2]],.16,.121,lit);
        profile([[-.232,2.55],[.2,2.63],[.093,2.79],[-.159,2.83]],.16,.086,side);
        profile([[-.124,1.71],[.181,2.52],[.064,1.65]],.165,.034,lit);
      }else{
        profile([[-.181,1.65],[.166,1.69],[.152,2.87],[.25,3.01],[.163,3.24],
          [.246,3.41],[.153,3.69],[.2,4.09],[-.224,4.02],[-.17,3.65],[-.245,3.44],
          [-.162,3.23],[-.236,3.06],[-.148,2.89]],-.142,.29,cast,[[0,3.047,.113],[0,3.456,.116]]);
        for(const h of [3.047,3.456])for(const z of [-.148,.15])m.ellipse(0,h,z,.141,.15,lit);
        profile([[-.155,1.7],[.133,1.78],[-.067,2.88]],.148,.049,side);
        profile([[-.23,3.92],[.219,3.97],[.21,4.19],[-.22,4.11]],-.206,.417,lit);
      }
    });
    for(const x of [-1.73,1.54]){
      box(x,.228,-2.36,1.42,.388,.736,0xb4ab97);
      box(x,.445,-2.36,1.48,.068,.78,0xd6cdb8);
      obstacle(x,-2.36,1.48,.78,.479);sit(x,.479,-2.36,1.48);
      contact(x,.042,-2.05,1.58,.48);
    }
    // Recessed square light at the corner of the paved court.
    box(-4.08,.361,-1.83,.473,.693,.473,0x6e695e);
    for(const s of [-1,1]){
      box(-4.08,.5,-1.83+s*.235,.309,.197,.016,0x303c44);
      box(-4.08,.462,-1.83+s*.244,.227,.032,.012,0xa6b8bb);
    }
    obstacle(-4.08,-1.83,.48,.48,.71);
  });
}

export function gardenPaths(m,mat,art,patch,turf){
  // The northern edge splays out towards Chemistry. Neither lawn crosses
  // the straight approach between the lights and the line of stone seats.
  patch([[7.41,75.84],[34.9,81.2],[35.47,90.89],[7.56,90.89]],.034,0xe1ebd4,turf);
  patch([[6.54,97.51],[35.24,97.24],[35.37,118.91],[6.68,119.18]],.032,0xe4efd1,turf);
  const p=plinth.xy;
  patch([p(-.68,-3.26),p(7.53,-3.26),p(7.53,1.25),p(-.68,1.25)],.037,0xb8b6b2);
  for(const [a,b] of [[[7.41,75.74],[34.9,81.1]],[[8.64,70.52],[35.13,76.06]],
    [[7.54,90.99],[35.48,90.99]],[[6.54,97.41],[35.24,97.14]]]){
    const {angle,len}=line(a,b);
    m.local(...a,angle,()=>m.box(len/2,.018,0,len,.009,.114,0x8d8981));
  }
  // A post-mounted direction sign faces people arriving from the track.
  m.local(8.41,76.93,-1.76,()=>{
    m.post(0,1.63,0,.084,3.26,0x888981);
    m.box(0,2.56,.116,.872,1.362,.108,0x384153);
    m.face(0,2.56,.176,.862,1.351,art.chemistry);
    m.obstacle(0,0,.19,.19,3.26);
  });
  threeUprights(m,mat);
}
