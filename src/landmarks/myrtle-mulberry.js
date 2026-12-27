import {line} from './exterior.js';
import {toPts} from '../geom.js';

// The shop shells and recesses are in myrtle-parade. The stone returns,
// cut lettering and sashes use the conservation area palette and atlas.
export function mulberryCorners(T,data,m,mat){
  const {box,post,face,glass,rod,profile,overhang}=m,{art,brick}=mat;
  const black=0x282525,stone=0xd2c5ae,pale=0xe2d9c8,dark=0x594536,pi=Math.PI;
  const block=id=>data.buildings.find(b=>b.id===id)?.rings[0];
  const terrace=block('w86314568'),hall=block('w86314567');
  if(!terrace||!hall)return;
  function wall(r,i){
    const pts=toPts(r),frame=line(pts[(i+1)%pts.length],pts[i]);
    m.orient(frame);return frame.len;
  }
  function street(x,y,z,w,key){
    box(x,y,z,w+.06,.38,.058,0x7a6959);face(x,y,z+.034,w,.341,art['road'+key]);
  }
  function sash(x,y,w,h){
    box(x,y,.02,w+.13,h+.14,.14,0xe5ded0);
    face(x,y,.096,w,h,art.sashes[8]);
    box(x,y-h/2-.073,.062,w+.28,.132,.269,stone);
    box(x,y+h/2+.155,.023,w+.24,.257,.154,pale);
  }
  function arch(x,y,r,z){
    m.solid(new T.CircleGeometry(r,24,0,pi),x,y,z,1,1,1,black);
    for(let j=0;j<13;j++){
      const a=(j+.5)*pi/13;
      m.piece(x+(r+.106)*Math.cos(a),y+(r+.106)*Math.sin(a),z+.038,
        .216,j===6?.275:.219,.191,j===6?pale:stone,a-pi/2);
    }
    box(x,y+r+.072,z+.104,.18,.32,.152,pale);
    box(x,y,z+.036,2*r,.077,.068,dark);
  }
  function pier(x,z){
    box(x,1.96,z,.62,3.85,.252,pale);
    for(const [y,w,h] of [[.25,.72,.47],[.55,.69,.09],[3.53,.72,.109],[3.86,.766,.111]])
      box(x,y,z+.094,w,h,.197,stone);
    for(const s of [-1,1])m.ellipse(x+.225*s,3.715,z+.172,.082,.082,stone);
  }
  function fascia(w){
    box(w/2,4.006,.09,w,.282,.251,pale);
    for(let x=.16;x<w;x+=.274)box(x,4.112,.213,.134,.161,.14,stone);
    box(w/2,4.21,.132,w+.047,.138,.35,pale);
  }
  function lamps(start,n,dx){
    for(let i=0;i<n;i++){
      const x=start+i*dx;
      rod(x,4.057,.172,x,4.084,.568,.022,black);
      box(x,4.025,.597,.3,.095,.139,black);
      box(x,3.976,.597,.217,.015,.089,0xffe6af);
    }
  }
  // East gable facing the service road, visible from Myrtle Parade.
  const d=wall(terrace,3);
  box(d/2,5.32,-.121,d,10.68,.244,0x804e3f,brick);
  profile([[0,10.62],[d,10.62],[d/2,12.57]],-.212,.243,0x744c41);
  for(const s of [-1,1])rod(d/2,12.59,.028,d/2+s*d/2,10.73,.028,.083,0x907b6b);
  for(const x of [2.17,6.21,9.62]){
    sash(x,5.51,1.03,2.07);sash(x,9.04,1.03,1.29);
  }
  box(d/2,2.001,.02,d,3.98,.116,pale);
  fascia(d);
  for(let j=0;j<10;j++)box(d/2,.32+j*.352,.082,d,.022,.015,0x9c8c7e);
  for(const x of [1.02,7.58]){
    box(x,1.345,.089,1.121,2.65,.071,black);
    box(x,1.291,.129,.96,2.34,.065,0x4c4844);
    for(let j=0;j<8;j++)box(x,.65+j*.15,.172,.69,.033,.043,black);
  }
  box(d-1.61,1.57,.083,1.57,2.17,.1,black);
  face(d-1.61,1.59,.151,1.42,1.91,art.shops[2]);
  arch(d-1.61,2.65,.786,.136);
  for(const x of [d-.262,d-2.963])pier(x,.116);
  for(const x of [.37,8.48]){
    rod(x,.049,.314,x,9.89,.314,.066,black);
    for(const y of [1.46,3.57,5.71,7.79,9.72])box(x,y,.272,.199,.055,.159,black);
  }
  street(d-.987,4.64,.087,1.45,1);
  // The temporary banner runs beside the Bedford Street pavement up to
  // the arched corner window. Keep the arch and the first floor visible.
  const fence=5.18;
  for(const dx of [-4,-2,0,2,4]){
    box(fence+dx,.093,.571,.29,.114,.427,0x414143);
    post(fence+dx,.775,.551,.032,1.422,0x9a9fa3);
  }
  for(const y of [.19,1.428])box(fence,y,.551,8.06,.046,.048,0xa3a6a8);
  box(fence,.82,.584,7.99,1.143,.025,0x192746);
  face(fence,.82,.606,7.983,1.142,art.district);
  m.obstacle(fence,.525,8.125,.319,1.47);
  // Narrow service lane to the west and rear of the terrace.
  for(const i of [0,1]){
    const w=wall(terrace,i);
    box(w/2,5.28,-.144,w,10.58,.27,0x824b3d,brick);
    box(w/2,10.55,.022,w,.22,.221,stone);
    if(i===1)profile([[0,10.57],[w,10.57],[w/2,12.58]],-.233,.257,0x7b4f43);
    for(let j=0,n=i===1?2:10;j<n;j++){
      const x=(j+.5)*w/n;
      sash(x,5.68,.937,1.793);sash(x,9,.937,1.27);
      if(j%2===0){
        box(x,1.24,.011,1.18,2.46,.128,black);
        box(x,1.21,.089,1.03,2.32,.069,0x585459);
        box(x,2.51,.144,1.36,.13,.281,stone);
      }
    }
    for(const x of [.44,w-.48])rod(x,.076,.128,x,10.51,.128,.06,black);
  }
  wall(terrace,2);
  // The white Ionic pilasters wrap both sides of number 12.
  box(2.7,3.204,.003,5.398,1.535,.136,pale);
  fascia(5.4);
  for(const x of [.291,2.68,5.101])pier(x,.121);
  for(const x of [1.45,3.93])arch(x,2.479,.861,.097);
  box(3.93,.461,.109,1.81,.87,.166,pale);
  box(3.93,.925,.177,1.98,.113,.278,stone);
  face(3.93,2.169,.091,.518,.236,art.open);
  face(2.68,1.37,.257,.389,.527,art.menu);
  street(.428,4.716,.098,.672,0);
  // Zhang's teal shopfront, raised brick stall risers and timber fascia.
  for(const [x,w] of [[8.917,4.573],[13.421,1.102]]){
    box(x,.351,.037,w,.633,.132,0xa97258,brick);
    box(x,.713,.098,w+.053,.103,.124,0x898583);
  }
  for(const x of [11.19,12.89])box(x,1.49,.102,.091,2.96,.099,0x176960);
  box(12.04,.082,.149,1.68,.067,.45,0x99604a);
  face(10.802,1.472,.071,.418,.548,art.menu);
  lamps(6.43,5,2.175);lamps(17.11,5,1.499);
  // Kimos' red and cream retractable canopy. Its hem clears the walking line.
  const pitch=new T.Quaternion().setFromAxisAngle(new T.Vector3(1,0,0),.191);
  const cloth=new T.BoxGeometry();
  for(let i=0;i<46;i++){
    const x=16.53+i*.159,col=i%2?0xaf6256:0xe3d6bc;
    m.solid(cloth,x,2.712,.936,.159,.034,1.398,col,mat.paint,null,pitch);
    box(x,2.517,1.617,.159,.148,.036,col);
  }
  rod(16.43,2.604,1.622,23.781,2.604,1.622,.049,pale);
  for(const x of [16.529,23.67])rod(x,2.764,.11,x,2.576,1.612,.038,black);
  overhang(20.109,2.74,.071,7.257,.987);
  box(20.74,.332,.068,4.86,.513,.151,dark);
  for(let x=18.48;x<23.18;x+=.57)box(x,.326,.147,.065,.452,.073,0x2c241e);
  // 4 Myrtle is now shared by a mini market and a barber.
  box(28.42,1.968,.093,.208,3.91,.237,black);
  for(const [x,w,t] of [[26.229,4.388,art.market],[30.021,3.145,art.barber]]){
    box(x,3.449,.065,w,1.012,.237,black);
    face(x,3.442,.196,w-.037,.936,t);
    overhang(x,2.971,.089,w,.412);
  }
  face(25.321,1.824,.044,.45,.224,art.open);
  box(28.664,2.184,.214,.15,.786,.187,black);
  face(28.664,2.188,.312,.13,.693,art.pole);
  for(const y of [1.803,2.561])post(28.664,y,.211,.118,.07,0xaaa594);
  // Back Mulberry Street. The old hall has a stepped parapet, multi-height
  // side lights, a ventilation grille and a lintel over the service gate.
  const len=wall(hall,2);
  street(len-1.26,3.68,.207,1.611,2);
  for(const x of [len-1.02,len-3.491,len-5.982])box(x,2.41,.075,.902,.878,.147,0x3e3b3a);
  for(let i=0;i<9;i++)box(len-5.982,2.031+i*.094,.157,.853,.031,.036,0x90877c);
  box(len-11.161,1.616,.063,4.135,3.212,.14,0x503b35);
  for(let i=0;i<20;i++)box(len-13.084+i*.201,1.608,.141,.03,3.108,.055,dark);
  box(len-11.161,3.383,.082,4.517,.317,.277,stone);
  for(const x of [8.27,12.94,17.61,22.28])arch(x,6.978,.58,.086);
  const hallWidth=wall(hall,1);
  street(hallWidth-.856,4.484,.121,1.048,0);
  for(const x of [2.54,5.86,8.979,12.011]){
    box(x,.321,.084,2.643,.428,.147,black);
    box(x,1.14,.085,1.599,1.22,.146,0x84634c);
    for(let j=0;j<3;j++){
      box(x,.757+j*.379,.178,1.53,.348,.059,0xe1d7be);
      box(x,.757+j*.379,.222,.277,.036,.041,black);
    }
    glass(x,1.48,.256,2.731,2.381);
  }
  m.matrix.identity();
  m.finish('Myrtle Street · Bedford and Back Mulberry returns',208);
}
