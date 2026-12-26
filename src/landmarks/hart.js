import {hartRoof} from './hart-roof.js';
import {cathedralHouse} from './cathedral-house.js';
import {exterior,line} from './exterior.js';
import {bicycle} from './bicycle.js';
import {hartCourt,stripe} from './hart-court.js';
export {hartTrees} from './hart-court.js';
import {hart} from './mount-pleasant.js';
import {pleasantArt} from './pleasant-art.js';

export function hartBuilding(T,buildings){
  const materials=pleasantArt(T),{mirror,ashlar,brick}=materials;
  const m=exterior(T,buildings,materials);
  const {root,orient,local,finish,solid,box,post,rod,obstacle,profile,label,overhang,contact,slab}=m;
  const sheet=new T.PlaneGeometry(),iron=0x273637,silver=0x9ca5a4,wall=0xe5ddcd,navy=0x192a5d,cream=0xe1dbc9,pi=Math.PI;
  const ink=0x20282b,w=hart.len;
  const pane=(x,y,z,w,h)=>solid(sheet,x,y,z,w,h,1,0x9abcb0,mirror);
  orient(hart);
  const A=hart.xy(0,0),B=hart.xy(w,0),C=[18,93.6],D=[-16,98];
  box(w/2,4.055,-.257,w,8.23,.497,wall,ashlar);
  box(w/2,.121,0,w,.246,.157,ink);
  function windows(x,full,lower,split){
    function bay(y,h){
      box(x,y,.058,2.27,h+.111,.174,iron);
      box(x,y,.148,2.117,h-.08,.029,0x53796e);
      if(split)for(let i=-9;i<=9;i++)box(x+i*.109,y,.174,.084,h-.089,.02,0x9caea0);
      pane(x,y,.206,2.134,h-.051);
      box(x,y,.222,.065,h,.108,silver);
      box(x,y-h/2,.189,2.284,.087,.249,silver);
      if(full&&h>2)box(x-.513,y-.302,.218,1.049,.063,.077,silver);
      overhang(x,y-h/2-.058,.105,2.29,.312);
    }
    if(lower)bay(1.952,1.779);
    bay(full?5.652:5.94,full?2.917:2.356);
    box(x,7.631,.099,2.278,.994,.188,0x535857);
    for(const s of [-1,1])box(x+s*1.12,7.62,.203,.054,.99,.074,silver);
  }
  for(let i=0;i<4;i++)windows(11.032+3.846*i,true,i!==3,i===1);

  label('HART BUILDING',30.87,4.581,.106,5.351,.718,navy);
  const disc=new T.CircleGeometry(1,44);
  solid(disc,26.487,5.019,.074,.697,.697,1,silver);
  solid(disc,26.487,5.019,.083,.596,.596,1,0x142422);
  box(30.221,6.789,.067,1.494,.766,.139,iron);
  for(let j=0;j<9;j++)box(29.61+.15*j,6.787,.158,.063,.643,.041,0x657871);
  box(32.483,6.918,.108,.336,.29,.202,0xe0b352);
  const door=22.565;
  box(door,1.492,.063,2.537,3.083,.211,iron);
  for(const t of [-1,1]){
    const x=door+t*.585;
    pane(x,1.479,.184,1.117,2.785);
    box(x,.206,.209,1.122,.276,.043,silver);
    box(x,1.641,.216,.238,.29,.043,cream);
    box(door+t*.081,1.345,.266,.056,.79,.105,silver);
    box(door+t*1.194,1.525,.185,.065,3.019,.113,silver);
  }
  box(20.764,1.641,.087,.764,1.087,.183,cream);
  box(20.764,1.454,.194,.723,.469,.077,navy);
  label('HART BUILDING',20.764,1.465,.219,.613,.116,cream);
  // The automatic opening is 1.54 m between fixed glazed sidelights.
  for(const s of [-1,1]){
    box(door+s*.798,1.504,.225,.056,2.853,.061,silver);
    box(door+s*.386,1.279,.223,.713,.046,.02,cream);
    box(door+s*.386,1.525,.223,.713,.046,.02,cream);
  }
  box(door+1.421,1.32,.132,.167,.28,.087,iron);
  box(door+1.421,1.32,.182,.113,.178,.033,silver);
  box(door,2.964,.244,.394,.109,.104,ink);
  const arch=[[door-2.267,4.321],[door-2.267,3.061]];
  for(let j=0;j<=24;j++){
    const t=j*pi/24;arch.push([door-1.544*Math.cos(t),3.061+.742*Math.sin(t)]);
  }
  arch.push([door+2.267,3.061],[door+2.267,4.321]);
  profile(arch,.006,2.093,0xdad5c6);
  box(door,4.346,1.056,4.644,.068,2.206,0x666b69);
  overhang(door,3.971,.204,4.411,1.987);
  contact(door,.034,.179,4.448,1.952);
  for(const x of [20.677,24.449]){
    post(x,.564,1.993,.083,1.115,silver);obstacle(x,1.993,.127,.127,1.121);
  }
  const cycle=bicycle(T,m);
  for(let i=0;i<7;i++){
    const x=28.273+i*.863;
    for(const s of [-1,1])post(x,.41,1.217+s*.419,.023,.783,silver);
    for(let j=0;j<8;j++){
      const t=j*pi/8,u=t+pi/8;
      rod(x,.795+.19*Math.sin(t),1.217+.419*Math.cos(t),x,.795+.19*Math.sin(u),1.217+.419*Math.cos(u),.023,silver);
    }
    for(const side of [-1,1])post(x,.062,1.217+side*.419,.077,.054,iron);
    obstacle(x,1.219,.055,.868,.99);
    if(i===1||i===5)local(x+.142,1.31,i===1?1.58:-1.49,()=>{
      cycle();
      obstacle(0,0,1.77,.38,1.09);
    });
  }
  for(const x of [9.656,18.829,31.792]){
    box(x,8.389,.021,.422,.247,.143,ink);
    box(x,8.39,.101,.349,.176,.027,cream);
  }
  function cap(len){
    box(len/2,8.143,0,len+.11,.143,.353,iron);
    rod(0,8.734,-.237,len,8.734,-.237,.025,silver);
    for(let i=0;i<=len;i+=2.927)post(i,8.453,-.237,.029,.572,silver);
  }
  cap(w);
  for(const edge of [line(B,C),line(C,D),line(D,A)]){
    orient(edge);
    box(edge.len/2,4.051,-.298,edge.len+.034,8.208,.583,wall,ashlar);
    box(edge.len/2,.127,.037,edge.len,.257,.094,ink);
    const n=Math.floor(edge.len/3.528);
    for(let i=0;i<n;i++)windows((i+.5)*edge.len/n,false,true,i%4!==0);
    cap(edge.len);
  }
  orient(line([0,0],[1,0]));
  slab([A,B,C,D],8.153,.226,0xb7b6ad);
  hartRoof(m);
  finish('Hart Building · porthole, sheltered entrance and bike racks');
  // Keep-clear box in front of the dropped kerb.
  orient(hart);
  const yellow=0xdeae43;
  for(const x of [13.081,24.181])box(x,.063,4.134,.088,.011,2.286,yellow);
  for(const z of [3.0,5.271])box(18.631,.063,z,11.19,.011,.079,yellow);
  for(let i=0;i<=10;i++){
    const x=13.168+i*1.095;
    for(const side of [-1,1]){
      const d=Math.min(2.247,side<0?x-13.118:24.175-x);
      stripe(m,x,3.018,x+side*d,3.018+d,.088,yellow);
    }
  }
  hartCourt(T,m,materials);
  // A low retaining wall, two small tree beds and pedestrian lights.
  for(const [x,z] of [[26.32,109.8],[30.84,103.41]]){
    orient(line([x,z],[x+1,z]));
    box(0,.038,0,1.91,.031,1.891,0x514931);
    for(let j=-5;j<=5;j++)box(j*.152,.059,0,.056,.017,1.78,iron);
    obstacle(0,0,.31,.31,2.19);
  }
  orient(line([21.4,116],[28.78,114.942]));
  box(3.68,.321,0,7.373,.642,.421,0x968574,brick);
  box(3.68,.653,0,7.414,.082,.521,0x928775);
  obstacle(3.68,0,7.386,.43,.704);
  for(const [x,z] of [[24.5,113.7],[32.84,101.88]]){
    orient(line([x,z],[x+1,z]));
    post(0,2.024,0,.058,4.033,silver);
    post(0,4.121,0,.297,.109,cream);
    post(0,4.206,0,.327,.098,iron);
    for(const s of [-1,1])rod(0,3.74,0,s*.21,4.107,0,.023,iron);
    obstacle(0,0,.116,.116,4.24);
  }
  finish('Hart · vehicle entrance and tree court',160);
  cathedralHouse(m,materials);
  return root;
}
