import {refuges,road,daulby} from './pembroke-plan.js';

const pi=Math.PI,black=0x1d2226,grey=0x687176,white=0xefece4,yellow=0xface30;
export function daulbyJunction(T,m,mat,{place,block,guard,heightAt}){
  const {local,solid,post,box,piece,face,rod,slab,matrix,finish}=m;
  const disk=new T.CircleGeometry(1,24),sheet=new T.PlaneGeometry();
  function round(x,y,z,r,col){solid(disk,x,y,z,r,r,1,col)}
  function crossingButton(a){
    local(0,0,a,()=>{
      box(0,1.114,.117,.228,.405,.189,yellow);
      face(0,1.114,.214,.21,.368,mat.art.signal);
    });
  }
  function signal(x,d,a,ped,filter=false){
    place(x,d,a??0);
    const h=a===null?2.16:4.14;
    post(0,h/2,0,.073,h+.085,grey);
    post(0,.351,0,.109,.71,black);
    block(0,0,.205,.205,h);
    if(a!==null){
      box(0,3.124,.143,.567,1.354,.094,white);
      box(0,3.124,.184,.504,1.29,.213,black);
      for(let i=0;i<3;i++){
        const y=3.504-i*.382;
        round(0,y,.295,.132,[0x6a2e29,0x554536,filter?0x133c35:0x60e9a0][i]);
        box(0,y+.147,.393,.324,.029,.22,black);
        for(const s of [-1,1])box(s*.146,y+.059,.385,.026,.161,.217,black);
      }
      if(filter){
        box(0,2.735,.304,.034,.184,.015,0x6afda8);
        for(const s of [-1,1])piece(.036*s,2.801,.305,.109,.036,.015,0x6afda8,-s*.787);
        box(0,2.166,.129,.515,.532,.193,black);
        round(0,2.166,.237,.231,0xd52926);round(0,2.166,.239,.181,white);
        box(.043,2.132,.246,.041,.185,.011,black);box(-.019,2.21,.247,.161,.043,.011,black);
        for(const k of [-1,1])piece(-.082,2.21+k*.037,.25,.103,.029,.01,black,k*.759);
        piece(0,2.166,.263,.416,.046,.011,0xd52926,-pi/4);
      }
    }
    if(ped!==undefined)crossingButton(ped-(a??0));
  }
  // Moor Place has an advanced stop for each carriageway. The outer
  // pair gives the drivers a second head beyond the yellow box.
  for(const u of [-330.4,-305.8])for(const k of [-1,1]){
    signal(u+2.04*k,-5.97,k===-1?-pi/2:null,pi,k===-1);
    signal(u+2.04*k,5.97,k===1?pi/2:null,0,k===1);
  }
  signal(-322.98,16.14,0);
  signal(-324.84,-15.35,pi);
  finish('Moor Place · traffic signals',177);
  // Each island is a shallow capsule, with a dark gutter, granite lip and
  // a level walking strip through both halves of the offset crossing.
  for(const {a,b,d,r,north,south} of refuges){
    const mid=(a+b)/2;
    place(mid,d);
    matrix.elements[1]=(heightAt(...road(b,d))-heightAt(...road(a,d)))/(b-a);
    for(const [inset,y,col] of [[-.058,.026,0x575550],[0,.097,0xb5ada1],[.167,.108,0x918983]]){
      const pts=[];
      for(const s of [1,-1])for(let j=0;j<=12;j++){
        const t=pi*(j/12-.5);
        pts.push([s*((b-a)/2-r+(r-inset)*Math.cos(t)),s*(r-inset)*Math.sin(t)]);
      }
      slab(pts,y,y+.047,col);
    }
    if(north){
      for(const [x,s] of [[north,-1],[south,1]]){
        solid(sheet.clone().rotateX(-pi/2),x-mid,.117,.514*s,2.53,1,.993,0xd6a996,mat.crossDecals,mat.crossArt.tactile);
        box(x-mid,.119,r*s-.11*s,2.55,.03,.17,0xc0b8a8);
      }
      guard(a+1.35,south-1.49,d+r-.18);
      guard(north+1.49,b-1.35,d-r+.18);
    }
    for(const s of [-1,1]){
      place(s===1?b-.583:a+.583,d,s*pi/2);
      if(!north){
        // Thin rebound bollards on the second, narrower refuge.
        box(0,.164,0,.431,.095,.36,black);
        box(0,.658,0,.372,.939,.103,black);
        box(0,.655,.062,.305,.865,.028,0xf1a721);
        round(0,.919,.087,.141,0x14438a);
        piece(0,.919,.1,.183,.032,.012,white,.802);
        box(-.047,.862,.103,.091,.031,.014,white);
        box(-.081,.902,.103,.028,.094,.014,white);
        block(0,0,.381,.141,1.12);
        continue;
      }
      box(0,.214,0,.444,.271,.365,black);
      box(0,.663,0,.358,.772,.288,white);
      box(0,.684,.146,.306,.701,.016,yellow);
      round(0,.867,.167,.163,white);round(0,.867,.17,.147,0x12589a);
      piece(0,.867,.18,.227,.038,.013,white,.855);
      box(-.032,.807,.18,.114,.039,.014,white);box(-.073,.839,.18,.031,.104,.014,white);
      box(0,.448,.159,.262,.058,.021,white);
      block(0,0,.396,.331,1.04);
    }
  }
  for(const s of [-1,1]){
    signal(-207+s*2.146,s*5.982,s*pi/2,s>0?pi:0);
    signal(-207-s*2.146,s*5.982,null,s>0?pi:0);
  }
  // Splitter refuge between the Anson slip and the two through lanes.
  place(-226.16,-3.25);
  matrix.elements[1]=heightAt(...road(-225.66,-3.25))-heightAt(...road(-226.66,-3.25));
  const island=[[-6.82,-.73],[-4.61,-1.44],[2.68,-1.12],[5.66,-.694],[5.99,-.387],[5.861,.39],[5.457,.663],[-6.72,.772],[-7.12,.518],[-7.12,-.218]];
  slab(island,.144,.154,0xbdb6a9);
  slab(island.map(([x,z])=>[.967*x,.833*z]),.15,.022,0x787574);
  block(-.49,0,13.84,1.32,.154);
  for(const s of [-1,1]){
    place(-226.63+s*6.08,-3.31,s*pi/2);
    box(0,.64,0,.401,1.124,.31,white);
    box(0,.449,.161,.319,.591,.016,yellow);
    box(0,.449,-.161,.319,.591,.016,yellow);
    round(0,.942,.167,.18,0x1a5499);
    piece(0,.941,.18,.247,.039,.016,white,.83);
    box(-.076,.875,.181,.107,.032,.016,white);box(-.11,.913,.181,.039,.098,.017,white);
    block(0,0,.395,.324,1.27);
  }
  signal(-231.87,-3.57,-pi/2);
  signal(-231.21,-2.94,-pi/2,undefined,true);
  signal(-233.84,-6.73,pi/2);
  signal(-228.31,6.34,-pi/2);
  signal(-66.89,-1.646,pi/2,0);
  signal(-63.53,-1.56,-pi/2,pi,true);
  signal(-67.05,5.95,pi/2,pi);
  signal(-70.99,5.95,null,pi);
  signal(-84.28,5.98,pi/2,pi);
  signal(-87.64,-.114,pi/2,0);
  signal(-90.02,-1.947,-pi/2,pi);
  signal(-93.29,-6.021,-pi/2,0);
  signal(-89.97,-6,null,0);
  signal(daulby+4.64,-12.73,pi,-pi/2);
  signal(daulby-4.31,-9.46,pi,pi/2);
  guard(-94.7,-87.8,5.93);guard(-84.16,-71.34,5.93);guard(-66.68,-62.43,5.93);
  guard(-89.64,-79.36,-5.92);
  // High curved column at the corner of the dental gallery.
  place(-64.66,-7.08);
  post(0,3.68,0,.091,7.51,black);
  for(let j=0;j<6;j++){
    const p=i=>[.7*(Math.cos(i*pi/12)-1),7.4+.7*Math.sin(i*pi/12),0];
    rod(...p(j),...p(j+1),.064,black);
  }
  box(-.81,8.098,0,.483,.095,.167,black);
  post(-.96,7.92,0,.116,.287,grey);
  block(0,0,.186,.186,7.63);
  // Narrow red postbox, the grit bin and the two signs on the drive.
  place(-40.13,-6.47);
  post(0,.249,0,.304,.532,black);
  post(0,.873,0,.281,1.017,0xc52323);
  post(0,1.339,0,.33,.102,0x9e2322);
  post(0,1.409,0,.304,.056,0xc82720);
  box(0,1.148,.282,.324,.066,.075,black);box(0,.891,.28,.198,.262,.024,white);
  for(let j=0;j<5;j++)box(0,.94-j*.026,.296,.173,.008,.009,grey);
  block(0,0,.589,.589,1.461);
  place(-13.82,-10.42);
  box(0,.319,0,1.073,.62,.561,0xd8a528);box(0,.655,0,1.141,.117,.636,0xf1bc41);
  for(const x of [-.33,.33])box(x,.294,.278,.061,.477,.054,0xe7b22b);
  block(0,0,1.1,.604,.71);
  for(const x of [-62.44,-58.49]){
    place(x,8.91,pi);
    post(0,1.373,0,.048,2.833,grey);
    round(0,2.502,.052,.318,white);round(0,2.502,.054,.301,0xd22224);
    box(0,2.502,.065,.472,.101,.026,white);
    block(0,0,.111,.111,2.81);
  }
  finish('Daulby Street · refuges, signals and ironwork',172);
}
