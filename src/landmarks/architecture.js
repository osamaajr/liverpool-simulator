import {clearGlass} from './glazing.js';
import {exterior,line} from './exterior.js';
import {rng,toPts} from '../geom.js';

// OSM way 1491017251 follows the outside of the upper studio. Return the
// ground wall behind it, leaving the route to the recessed lobby open.
const bay=line([100.9,264.9],[96.6,277.2]);
const inset=bay.xy(bay.len,-3.48);
export function architectureGround(flat){
  const lawn=line(flat.slice(10,12),flat.slice(8,10));
  return [...flat.slice(0,4),...inset,...flat.slice(6,10),
    ...lawn.xy(15.55,.83),...lawn.xy(13.7,-2.11),...lawn.xy(7.36,.18),...flat.slice(10)];
}
export const inSchoolCourt=(x,z)=>x>86&&x<108&&z>253&&z<301;
export const schoolPaving=[85,251,101,247,107,258,111,276,105,294,95,305,84,304];

function surfaces(T){
  const random=rng(2026);
  function texture(w,h,draw,repeat){
    const canvas=document.createElement('canvas');canvas.width=w;canvas.height=h;
    const g=canvas.getContext('2d');
    draw(g,w,h);
    const map=new T.CanvasTexture(canvas);
    map.colorSpace=T.SRGBColorSpace;map.anisotropy=4;
    if(repeat)map.wrapS=map.wrapT=T.RepeatWrapping;
    return map;
  }
  function finish(map,size){
    const mat=new T.MeshLambertMaterial({map,vertexColors:true});
    mat.userData.tileSize=size;return mat;
  }
  const brick=finish(texture(768,768,g=>{
    // Long courses of brick with occasional pale salt blooms in the bed joints.
    g.fillStyle='#945339';g.fillRect(0,0,768,768);
    for(let j=0;j<96;j++)for(let i=-1;i<32;i++){
      const v=Math.floor(random()*22),k=Math.floor(random()*11);
      g.fillStyle='rgb('+(133+v+k)+','+(47+v)+','+(24+v)+')';
      g.fillRect(i*24+(j%2)*12,j*8,23.1,7.2);
    }
    for(let i=0;i<200;i++){
      const x=random()*768,y=random()*768;
      g.fillStyle=i%2?'#70241e11':'#ffdabc19';
      for(let j=0;j<58;j++)g.fillRect(x+random()*61,8*Math.floor((y+random()*32)/8),2+random()*10,1);
    }
  },true),[7.2,7.2]);
  const stone=finish(texture(512,512,g=>{
    g.fillStyle='#787778';g.fillRect(0,0,512,512);
    for(let j=0;j<4;j++)for(let i=0;i<8;i++){
      const x=i*64,y=j*128,k=Math.floor(random()*16);
      g.fillStyle='rgb('+(177+k)+','+(178+k)+','+(180+k)+')';
      g.fillRect(x,y,63.1,126.9);
      for(let s=0;s<64;s++){
        g.fillStyle=random()<.5?'#ffffff09':'#504e4a0a';g.fillRect(x+s,y,1,127);
      }
    }
    for(let i=0;i<11000;i++){
      g.fillStyle='#5249461b';g.fillRect(random()*512,random()*512,1,1+random()*4);
    }
  },true),[5.76,5.76]);
  const setts=finish(texture(512,512,g=>{
    g.fillStyle='#80715f';g.fillRect(0,0,512,512);
    for(let j=0;j<32;j++)for(let i=-1;i<16;i++){
      const x=i*32+(j%2)*16,y=j*16,v=Math.floor(random()*36);
      g.fillStyle='rgb('+(164+v)+','+(138+v)+','+(114+v)+')';
      g.fillRect(x,y,31,15);
      g.fillStyle='#ffe7cf88';g.fillRect(x+1,y,30,1.1);
    }
    for(let i=0;i<18000;i++){
      g.fillStyle=i%2?'#4c342622':'#ffeecc36';
      g.fillRect(random()*512,random()*512,2,2);
    }
  },true),[3.2,3.2]);
  const panes=clearGlass(T,.365,.25);
  const decals=new T.MeshLambertMaterial({map:texture(1024,512,g=>{
    g.fillStyle='#494848';g.font='430px Arial';g.textAlign='center';g.fillText('LSA',512,412,1000);
  }),alphaTest:.42,vertexColors:true});
  const light=new T.MeshBasicMaterial({color:0xfff9df});
  return {brick,stone,panes,decals,setts,light,paint:new T.MeshLambertMaterial({vertexColors:true})};
}

function makeDirectory(T){
  const canvas=document.createElement('canvas');canvas.width=1024;canvas.height=640;
  const g=canvas.getContext('2d');
  g.fillStyle='#14285d';g.fillRect(0,0,1024,320);
  g.fillStyle='#f6f8f5';g.font='23px Arial';
  const rows=[['Sports and Fitness Centre','502 Teaching Hub','University Square','Harold Cohen Library'],
    ['School of Architecture','Abercromby Square','Sydney Jones Library','Management School']];
  rows.forEach((labels,i)=>labels.forEach((name,j)=>{
    const x=i*512,y=55+j*77;
    g.fillText(i?'→':'←',x+23,y);
    g.fillText(name,x+76,y,409);
    g.fillRect(x+20,y+22,472,1);
  }));
  // Small wayfinding plaque on the right-hand jamb.
  g.fillStyle='#82382c';g.fillRect(0,320,200,320);
  g.fillStyle='#f6eedc';g.font='bold 31px Arial';g.fillText('LSA',15,353);
  const floors=['Studios','Studios','Gallery','Entrance'];
  floors.forEach((name,i)=>{
    const y=368+i*68;
    g.fillStyle='#eee7d7';g.fillRect(0,y,200,62);
    g.fillStyle='#453a35';g.font='bold 26px Arial';g.fillText(['2','1','G','→'][i],12,y+40);
    g.font='23px Arial';g.fillText(name,52,y+40);
  });
  const map=new T.CanvasTexture(canvas);map.colorSpace=T.SRGBColorSpace;
  return map;
}

export function architecture(T,data,buildings){
  const mats=surfaces(T),{brick,stone}=mats;
  const {root,orient,local,box,piece,glass,face,full,post,rod,solid,slab,profile,obstacle,finish,matrix}=exterior(T,buildings,mats);
  const directory=new T.MeshLambertMaterial({map:makeDirectory(T),vertexColors:true});
  const board=new T.PlaneGeometry();
  const plan=toPts(data.buildings.find(b=>b.id==='w1491017251').rings[0]);
  plan[2]=bay.xy(bay.len,0);
  const [A,B,C,D,E,r,q,p,F,G,H,I,J,K]=plan;
  const white=0xffffff,metal=0x504d49,ash=0xc3b4a4,oak=0xb19070,shadow=0x343638;
  const random=rng(1919);
  function wall(a,b,y,h,mat,tint=white,d=.31){
    const f=line(a,b);orient(f);
    box(f.len/2,y+h/2,-d/2,f.len+.024,h,d,tint,mat);
    return f.len;
  }
  function coping(w,y){
    box(w/2,y,.004,w+.09,.112,.35,metal);
  }
  // Timber window walls. The slatted ventilation panels run right up
  // through the spandrel, in line with the studio mullions.
  function screen(x,w,y,h,n){
    box(x+w/2,y+h/2,-.075,w,h,.21,0x776155);
    for(let i=0;i<n;i++)box(x+(i+.5)*w/n,y+h/2,.1,w/n*.46,h,.18,i%3?ash:0xbca899);
  }
  function lights(x,w,y,h,n,group=0,open=false){
    const step=w/n;
    // Keep the backing in front of the masonry on the service elevations.
    if(!open)box(x+w/2,y+h/2,-.035,w,h,.094,0x233342);
    for(let j=0;j<n;j++){
      const p=x+j*step;
      if(group&&j%group===0)screen(p,step,y,h,5);
      else glass(p+step/2,y+h/2,.027,step-.035,h-.02,j%3?0xdee6e7:0xcbd8e0);
      box(p,y+h/2,.057,.073,h,.17,ash);
      box(p,y+h/2,-.099,.093,h,.15,oak);
    }
    box(x+w,y+h/2,.06,.078,h,.18,ash);
    for(const level of [y,y+h])box(x+w/2,level,.061,w,.071,.18,ash);
  }
  const lamp=new T.CylinderGeometry(1,1,1,8);
  function downlights(x,y,z,n,m,spacing){
    for(let i=0;i<n;i++)for(let j=0;j<m;j++){
      const u=x+i*spacing,v=z-j*spacing;
      box(u,y+.058,v,.205,.1,.205,metal);
      solid(lamp,u,y,v,.085,.027,.085,white,mats.light);
    }
  }
  const high=16.48,base=7.12;
  // The precast plinth continues around the angled returns. Stop the
  // joints at each reveal and leave a recessed line below the brickwork.
  function plinth(from,to){
    const span=to-from,x=(from+to)/2;
    box(x,.145,.014,span,.29,.056,0x85817b);
    const bays=Math.max(1,Math.round(span/1.44));
    for(let i=1;i<bays;i++)box(from+i*span/bays,3.61,.005,.019,6.64,.014,0x797572);
    box(x,base-.132,.019,span,.136,.082,0xbab4ad);
    box(x,base-.046,.017,span,.041,.049,0x57534f);
    box(x,base-.005,.046,span,.042,.126,0x96938e);
  }
  for(const [a,b] of [[E,D],[C,B],[G,F],[I,H],[J,I],[K,J]]){
    const w=wall(a,b,base,high-base,brick);
    coping(w,high);
  }
  // Return the north glazing around the corner towards the courtyard.
  const west=line(E,D),corner=west.xy(3.84,0);
  wall(E,corner,5.28,base-5.28,stone);
  lights(.06,3.73,.1,5.18,3,0,true);
  wall(corner,D,0,base,stone);
  const recess=wall(D,inset,0,5.58,stone,0xafb2b9);
  face(recess*.516,2.75,.023,11.36,5.35,full);
  wall(C,B,5.38,base-5.38,stone,0xe7e5dd);
  const flank=line(inset,B);
  wall(inset,B,0,.46,stone);
  wall(flank.xy(4.58,0),B,.46,4.92,stone);
  orient(flank);
  lights(.03,3.61,.46,1.83,3,0,true);
  lights(.03,3.61,2.29,3.09,3,0,true);
  screen(3.68,.9,.46,4.92,5);
  box(2.29,.52,.01,4.57,.112,.19,oak);
  box(2.87,2.61,-5.1,5.86,5.28,.2,0x594435);
  for(let i=0;i<6;i++)box(.4+i*.94,1.87,-4.93,.86,3.48,.1,i%3?0x2d3d40:0x825337);
  downlights(.85,5.14,-.86,2,3,1.58);
  matrix.identity();
  slab([D,C,B,inset],5.56,.18,0x766a5d);
  slab([D,inset,B,A,[111,290.8],[125,284],[128,265],[120,254],[99.23,252.48]],5.56,.2,0xb09a80);
  // A double-height workspace behind the cantilever, with suspended
  // lights, rows of drafting tables and the exposed glulam frame.
  orient(bay);
  const w=bay.len;
  lights(0,w,5.56,3.96,13,4,true);
  lights(0,w,9.52,4.32,13,4,true);
  box(w/2,15.14,-.055,w,2.62,.19,0xb09b8b);
  for(let j=0;j<13;j++){
    if(j%4===0)screen(j*w/13,w/13,13.84,2.6,5);
    else for(let k=0;k<6;k++)box((j+k/6)*w/13,15.14,.062,.031,2.6,.046,k?ash:metal);
  }
  coping(w,high);
  box(w/2-.24,9.79,-10.42,w-.53,8.55,.2,0x827669);
  box(w/2-.24,13.94,-5.26,w-.53,.21,10.42,0xb2987e);
  box(.06,9.64,-5.24,.16,8.36,10.32,0x94897e);
  box(w-.47,9.64,-5.24,.19,8.36,10.32,0x91755d);
  for(const x of [1.22,5.5,9.63]){
    box(x,9.63,-5.9,.18,8.27,.18,0x81402e);
    box(x,13.35,-5.14,.2,.39,10.15,oak);
    rod(x,11.18,-5.87,x,13.3,-3.4,.132,oak);
    for(let j=0;j<3;j++){
      const u=x+1.13,v=-1.69-j*2.52;
      box(u,6.32,v,2.1,.065,1.1,0xf0e9dd);
      for(const s of [-1,1]){
        box(u+s*.93,5.94,v,.088,.76,.91,0x393635);
        box(u+s*.47,6.08,v-.86,.51,.08,.5,shadow);
        box(u+s*.47,6.32,v-1.05,.49,.49,.07,shadow);
      }
      box(u+.54,6.62,v,.63,.45,.066,0x222326);
      box(u+.54,6.49,v,.051,.31,.19,metal);
    }
  }
  for(let i=0;i<12;i++)box(.57+i*1.04,12.36,-10.22,.945,1.53,.18,0x99a6a6);
  downlights(.86,13.72,-1.05,7,5,1.81);

  // Plywood-lined entrance link. A second glazed screen and red bridge
  // are visible through the two rows of safety dots on the sliding doors.
  const lobby=wall(B,A,8.74,3.33,brick);
  coping(lobby,12.07);
  const door=lobby*.495;
  for(const x of [.1,lobby-.1])box(x,2.71,-3.25,.2,5.41,6.47,0x805f45);
  box(lobby/2,2.73,-6.4,lobby,5.46,.16,0x4f4136);
  box(lobby/2,.04,-3.15,lobby,.07,6.26,0x837e73);
  box(lobby/2,4.41,-4.93,lobby,1.08,1.13,0x742b22);
  box(lobby/2,4.96,-4.39,lobby,.044,.095,oak);
  box(lobby/2,3.89,-4.81,lobby,.15,1.08,0x552d23);
  for(let j=0;j<4;j++){
    const x=door+(j-1.5)*.95;
    box(x,1.23,-3.72,.932,2.32,.093,0x273642);
    box(x-.467,1.23,-3.61,.073,2.32,.178,oak);
    box(x,1.51,-3.66,.92,.043,.05,ash);
    box(x,1.83,-3.66,.87,.5,.042,0x516365);
  }
  box(door,2.4,-3.58,3.92,.12,.22,oak);
  box(door,2.57,-3.66,3.91,.192,.077,0x732f23);
  box(door,.08,-1.56,3.69,.042,2.76,0x43413e);
  for(let i=0;i<9;i++){
    const x=(i+.5)*lobby/9;
    box(x,2.08,-6.28,lobby/9-.09,3.99,.05,i<2?0x8b5b38:0x2d3b41);
    box(x,2.76,-6.23,lobby/9-.04,.059,.04,oak);
  }
  downlights(.89,5.21,-1.1,6,3,1.78);
  lights(0,lobby,7.04,1.7,13,4);
  screen(0,lobby,5.4,1.64,64);
  box(lobby/2,7.05,.083,lobby,.091,.25,metal);
  for(const [x,len] of [[0,door-2.05],[door+2.05,lobby-door-2.05]]){
    box(x+len/2,.21,0,len,.42,.26,white,stone);
    lights(x,len,.42,1.91,3,0,true);
    lights(x,len,2.33,3.07,3,0,true);
  }
  for(const s of [-1,1]){
    screen(door+(s===1?1.16:-2.05),.89,.08,5.32,5);
    box(door+s*1.15,1.21,.087,.12,2.34,.19,oak);
    const x=door+s*.577;
    glass(x,1.2,.081,1.141,2.23,0xc1d4d9);
    box(x,.151,.113,1.14,.14,.095,ash);
    box(x,2.334,.125,1.16,.108,.13,oak);
    box(door+s*.036,1.26,.13,.06,2.18,.084,ash);
    for(let j=0;j<10;j++)for(const y of [1.12,1.54])
      box(door+s*(.12+j*.101),y,.104,.032,.04,.008,0xe4e2dc);
    box(door+s*.124,1.38,.122,.132,.124,.009,0xedeee4);
  }
  lights(door-1.16,2.32,2.39,3.01,3,0,true);
  box(door,2.39,.128,2.44,.073,.202,0x76382c);
  box(door+1.49,.58,.88,.183,1.16,.176,0x632f23);
  obstacle(door+1.49,.88,.18,.18,1.16);
  box(lobby-.5,1.46,.19,.79,1.51,.12,0x5e4a3e);
  solid(board,lobby-.5,1.46,.259,.71,1.41,1,white,directory,[.001,.002,.193,.496]);

  // Close the high studio behind the lower glazed link. The brick cheek
  // and the dark clerestory continue above the lobby roof.
  const returnWall=wall(B,[124,286],12,high-12,brick);
  lights(.42,returnWall-.84,12.36,3.87,14);
  wall([124,286],K,12,high-12,brick);
  wall(A,K,base,12.08-base,brick);
  // North exhibition wall and double-height terrace looking over the lawn.
  for(const [a,b] of [[F,p],[p,q],[q,r]]){
    const span=wall(a,b,0,base,stone);
    plinth(0,span);
    wall(a,b,base,high-base,brick);
    coping(span,high);
  }
  const north=wall(r,E,10.38,high-10.38,brick);
  coping(north,high);
  // Paired panes and groups of fins visible above the garden terrace.
  box(north/2,6.18,-.11,north,1.46,.25,white,stone);
  lights(.24,north-.48,6.89,1.59,20,4);
  lights(.24,north-.48,8.48,1.9,20,4);
  // The north elevation steps out past both corners. Its concrete band
  // rises towards the east over the folds of the service wall.
  const gallery=line(r,E),wing=18.56,tip=gallery.xy(-wing,3.46);
  box((north+1.18)/2,5.58,1.61,north+1.18,.42,3.71,white,stone);
  box((north+1.18)/2,6.52,3.26,north+1.18,1.47,.41,white,stone);
  box(north+1.03,6.52,1.64,.3,1.47,3.38,white,stone);
  box((north+1.18)/2,7.26,3.26,north+1.18,.06,.46,0x99928a);
  for(let i=0;i<=16;i++)box((north+1.18)*i/16,6.33,3.464,.018,1.84,.012,0x7a756e);
  function band(length,sections,start,end){
    profile([[0,5.38],[length,5.38],[length,end],[0,start]],-.41,.41,0xb9b7b2);
    piece(length/2,(start+end)/2,-.205,Math.hypot(length,end-start),.06,.46,0x99928a,Math.atan2(end-start,length));
    for(let i=1;i<sections;i++){
      const h=start+(end-start)*i/sections-5.37;
      box(length*i/sections,5.37+h/2,.002,.018,h,.012,0x797572);
    }
  }
  local(-wing,3.46,0,()=>band(wing,14,10.24,7.26));
  matrix.identity();
  slab([gallery.xy(0,3.45),gallery.xy(-wing+.01,3.45),F,p,q,r],5.79,.42,0xafa99e);
  // Close the return from the free corner back into the brickwork.
  const cheek=line(F,tip);
  orient(cheek);
  band(cheek.len,4,7.26,10.24);
  orient(gallery);
  // Keep the exhibition floor open behind the north wall. The ribbed slab
  // bears on flared capitals set back from the timber-framed glazing.
  lights(.04,north-.08,.09,2.9,16,0,true);
  lights(.04,north-.08,2.99,2.38,16,0,true);
  // Glazed doors at the east end of the screen, set in the same module
  // as the panes on either side.
  const leaf=(north-.08)/16;
  for(const sign of [-1,1]){
    const x=.04+(2+sign*.5)*leaf;
    for(const y of [.17,2.51])box(x,y,.117,leaf,.14,.13,ash);
    box(x-sign*(leaf/2-.067),1.32,.107,.106,2.36,.135,ash);
    for(const y of [1.12,1.48])for(let j=-5;j<=5;j++)
      box(x+j*.102,y,.057,.038,.04,.009,0xe7e8dd);
    const pull=x-sign*(leaf/2-.21);
    post(pull,1.22,.213,.023,.78,metal);
    for(const y of [.91,1.53])box(pull,y,.131,.04,.048,.17,metal);
  }
  // The west return is oblique. Trim the gallery at that line.
  matrix.identity();
  slab([E,r,gallery.xy(0,-8.1),west.xy(8.1,0)],.076,.081,0x77716b);
  orient(gallery);
  box(10.27,2.66,-8.02,19.47,5.4,.32,0x948777);
  box(.21,2.69,-4.05,.42,5.39,8.1,0x897868);
  for(let j=0;j<23;j++)box(.52+j*.875,5.22,-4,.137,.29,7.98,0xab9e8c);
  downlights(.96,5.26,-1.64,11,4,1.754);
  const capital=new T.CylinderGeometry(1,.25,1,4).rotateY(Math.PI/4);
  for(let i=0;i<4;i++){
    const x=2.14+i*5.72;
    box(x,2.08,-1.27,.405,4.15,.405,0xb3aba0);
    solid(capital,x,4.66,-1.27,1.14,1.22,1.14,0xc7bdb0);
  }
  // Plywood exhibition frames, pin-up sheets and stepped study models.
  function exhibit(){
    for(const z of [-.59,.59]){
      for(const u of [-1,0,1])box(u,1.325,z,.074,2.5,.082,0xdfba86);
      for(const y of [.19,1.42,2.54])box(0,y,z,2.07,.069,.082,0xe4c697);
    }
    for(const u of [-1,1])for(const y of [.19,2.54])
      box(u,y,0,.072,.076,1.19,oak);
    box(0,.85,0,2.04,.085,1.26,0xbf955f);
    box(-.5,1.37,.507,.97,2.22,.04,0xe9e7dc);
    for(let j=0;j<6;j++)for(let k=0;k<3;k++){
      box(-.8+k*.299,2.29-j*.314,.54,.254,.18,.017,(j+k)%3?0x535454:0xa19783);
      box(-.84+k*.299,2.16-j*.314,.54,.175,.017,.017,metal);
    }
    for(let k=0;k<4;k++){
      box(.48,1+k*.207,.05,.82-k*.105,.046,.63,0xe3dacc);
      for(const d of [-1,1])box(.48+d*(.32-.056*k),.92+k*.207,0,.041,.2,.49,0xe3dcc9);
    }
  }
  for(const [x,z,a] of [[4.6,-3.3,.2],[9.5,-5.7,-.52],[12.1,-3.1,-.18],[17.13,-4.1,.4]])local(x,z,a,exhibit);
  box(6.35,3.81,-6.32,12.38,1.04,1.12,0x803126);
  for(let i=0;i<13;i++)box(12.4+i*.31,3.29-i*.236,-6.2,.33,.25,1.15,0xc5a57a);
  piece(14.25,2.38,-5.575,5.14,.81,.097,0x833529,-.653);

  matrix.identity();
  slab([r,q,p,F,[134,259],[114,260]],high-.04,.28,0x5a5a59);
  slab([r,q,p,F,[134,259],[114,260]],base,.23,0x888481);
  // East service side, with a tall studio bay in the fold.
  plinth(0,wall(G,F,0,base,stone));
  const east=wall(H,G,0,base,stone);
  plinth(0,east);
  // A second studio faces the labs. Recess the glazing between the
  // brick cheeks so the framing and upper timber screen cast shadows.
  local(0,-.17,0,()=>{
    lights(0,east,base,3.26,9,3,true);
    lights(0,east,10.38,3.46,9,3,true);
    screen(0,east,13.84,high-13.84,54);
    for(const level of [7.12,10.08,13.85])box(east/2,level,-4.04,east,.21,8.08,oak);
    box(east/2,10.54,-8.04,east,7.06,.19,0x73655a);
    for(const x of [.08,east-.08])box(x,10.52,-4.03,.16,6.86,8.1,0x938370);
    for(const [y,ceiling] of [[7.23,9.97],[10.19,13.74]]){
      for(const x of [1.81,5.16,8.55]){
        box(x,y+.76,-1.86,2.24,.08,1.24,0xe2d9c7);
        for(const d of [-1,1])box(x+d*.91,y+.38,-1.86,.08,.76,1.05,metal);
        box(x,y+1.02,-1.62,.58,.48,.068,shadow);
        box(x,y+1.36,-4.8,2.14,2.72,.14,0xc0ab8e);
      }
      downlights(1.15,ceiling-.103,-1.12,4,2,2.53);
    }
  });
  coping(east,high);
  const rear=wall(I,H,0,base,stone);
  plinth(0,1.35);plinth(9.39,rear);
  lights(1.35,8.04,.26,4.69,7,4);
  wall(J,I,0,base,stone);wall(K,J,0,base,stone);wall(A,K,0,base,stone);
  // Three bow-tie trusses converge at the ridge. The outer roof sheets
  // fold back into a triangular valley on either side of the middle one.
  matrix.identity();
  slab([B,C,D,E,r,q,p,F,G,H,I,J,K,[124,286]],high-.075,.27,0x65635e);
  slab([B,A,K,[124,286]],12.12,.2,0x686560);
  const roofMat=new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide});
  function triangle(a,b,c,col,mat=roofMat){
    const g=new T.BufferGeometry();
    const points=[a,b,c];
    if((b[2]-a[2])*(c[0]-a[0])<(b[0]-a[0])*(c[2]-a[2]))points.reverse();
    g.setAttribute('position',new T.Float32BufferAttribute(points.flat(),3));
    g.setAttribute('uv',new T.Float32BufferAttribute([0,0,1,0,0,1],2));
    g.computeVertexNormals();
    solid(g,0,0,0,1,1,1,col,mat);
  }
  const lerp=(a,b,t)=>a.map((v,i)=>v+(b[i]-v)*t);
  const foot=([x,,z])=>[x,high-.042,z];
  const peaks=[[118.2,19.96,260.6],[116.34,19.96,271.78],[113.92,19.96,282.61]];
  function rooflight(a,peak){
    const low=foot(peak);
    triangle(a,low,peak,0x344553);
    for(let j=0;j<19;j++){
      const t=(j+1)/19,top=lerp(a,peak,t);
      rod(...foot(top),...top,.052,0x272726);
    }
    rod(...a,...peak,.12,metal);
    rod(...a,...low,.078,0x262b2d);
  }
  for(const [a,b,col] of [[[101.3,16.5,265],[97.02,16.5,277.12],0x94989a],
                           [[133.13,16.5,268],[135.22,16.5,277.7],0xced0cc]]){
    triangle(a,b,foot(peaks[1]),0x686c6b);
    for(const [tip,peak] of [[a,peaks[0]],[b,peaks[2]]]){
      triangle(tip,peak,peaks[1],col);
      rooflight(tip,peak);
      rooflight(tip,peaks[1]);
      for(let k=1;k<23;k++){
        const t=k/23;
        rod(...lerp(tip,peak,t),...lerp(tip,peaks[1],t),.023,0x777b7b);
      }
    }
  }
  for(const i of [0,1])rod(...peaks[i],...peaks[i+1],.117,metal);
  // Flashing and roof plant on the flat aprons clear of the rooflights.
  for(const [x,z] of [[127.4,259.38],[124.5,283.56],[109.51,256.1]]){
    box(x,16.7,z,2.14,.58,1.37,0x92928a);
    for(let j=0;j<7;j++)box(x+j*.27-.81,17.01,z,.17,.044,1.1,0x525457);
  }

  // Leverhulme roof with paired green beds and the glazed ridge over
  // the Stirling Gallery. Leave the parapet clear around the outside.
  const existing=line([96.7,290.2],[94.4,320.3]);
  orient(existing);
  for(const z of [-8.55,-25.52]){
    box(14.8,13.904,z,27.5,.115,12.26,0x666b49);
    for(let j=0;j<400;j++){
      const x=1.7+random()*26,v=z+(random()-.5)*11.54;
      box(x,13.97+random()*.026,v,.57+random()*.8,.048,.55+random()*.64,j%3?0x737847:0x796b48);
    }
  }
  local(14.76,-17.03,Math.PI/2,()=>{
    for(const d of [-1,1]){
      for(let j=0;j<18;j++){
        const z=-13.61+j*1.6;
        rod(0,15.45,z,d*1.92,13.95,z,.061,ash);
      }
      for(let j=0;j<15;j++){
        const t=(j+.5)/15;
        box(d*1.91*t,15.41-1.48*t,0,.149,.135,27.1,0x72848a);
      }
    }
    box(0,15.49,0,.149,.155,27.43,metal);
  });
  for(const d of [-1,1])for(let j=0;j<8;j++){
    const x=3.18+j*3.28,z=-17+d*13.88;
    box(x,14.11,z,3.09,.14,2.04,0x373c40);
    for(let i=-2;i<=2;i++)box(x+i*.59,14.201,z,.557,.042,1.91,0x303e50);
  }
  // Low hedge and railings underneath the long white-framed studio windows.
  for(const x of [6.15,17.15]){
    box(x,.14,2.16,9.92,.29,1.86,0x644839);
    obstacle(x,2.16,9.91,1.83,.86);
    for(let j=0;j<32;j++)box(x+(j-15.5)*.302,.53,2.06,.37,.51+random()*.18,.85,j%3?0x53632d:0x6c7136);
    for(let j=0;j<36;j++)post(x+(j-17.5)*.27,.47,3.04,.018,.94,metal);
    box(x,.91,3.04,9.65,.057,.07,metal);
  }
  matrix.identity();
  // Small sandstone setts on the entrance apron with flush drainage
  // channels along the edge of the brick walk.
  const court=[[85.67,260.18],[100.45,260.81],D,inset,B,A,[95.98,290.21],[84.84,289.55]];
  const paving=new T.ShapeGeometry(new T.Shape(court.map(([x,z])=>new T.Vector2(x,-z)))).rotateX(-Math.PI/2);
  const {position:pos,uv}=paving.attributes;
  for(let i=0;i<pos.count;i++)uv.setXY(i,pos.getX(i)/3.2,pos.getZ(i)/3.2);
  solid(paving,0,.038,0,1,1,1,0xfff6ec,mats.setts,full);
  orient(line(court[7],court[0]));
  box(14.71,.04,0,29.44,.028,.28,0xaa9481);
  for(const x of [3.25,11.51,22.31]){
    box(x,.06,0,.64,.026,.39,0x473e37);
    for(let i=0;i<11;i++)box(x-.274+i*.055,.076,0,.021,.016,.37,0x807563);
  }
  matrix.identity();

  slab([[99,252.3],[99.17,248.28],[121.05,249.31],[120.83,254.2]],.028,.046,0xcabdac);
  // Two blue fingerboards beside the Leverhulme planting bed.
  local(89.7,289.1,-1.45,()=>{
    post(0,1.62,0,.059,3.24,0xb7bab9);
    obstacle(0,0,.16,.16,3.23);
    for(const s of [-1,1]){
      box(s*.877,2.58,0,1.62,1.027,.078,0x1a305d);
      solid(board,s*.877,2.58,.046,1.608,1.01,1,white,directory,
        [s<0?0:.5,.501,.5,.499]);
    }
  });
  const bed=[91.9,269.7];
  const island=Array.from({length:28},(_,i)=>[bed[0]+2.52*Math.cos(i*Math.PI/14),bed[1]+4.3*Math.sin(i*Math.PI/14)]);
  slab(island,.068,.08,0x74513a);
  const crown=new T.IcosahedronGeometry(1);
  for(let j=0;j<100;j++){
    const t=random()*Math.PI*2,r=Math.sqrt(random());
    solid(crown,bed[0]+2.28*r*Math.cos(t),.16,bed[1]+4.09*r*Math.sin(t),.34,.1+random()*.19,.32,j%3?0x516230:0x705831);
  }
  for(const [x,z,h] of [[92.42,266.9,4.31],[91.1,269.3,3.18],[92.4,272,3.61]]){
    post(x,h/2,z,.07,h,0x665035);obstacle(x,z,.61,.61,h);
    for(const d of [-1,1])post(x+d*.36,.65,z,.046,1.3,oak);
    box(x,1.14,z,.88,.091,.08,oak);
    for(let j=0;j<17;j++){
      const a=j*2.4,r=(.69+.51*random())*(1-j/20),y=h*(.36+j*.036);
      rod(x,y,z,x+r*Math.cos(a),y+.22,z+r*Math.sin(a),.026,0x513f30);
      for(let k=0;k<3;k++){
        const X=x+r*Math.cos(a)+(random()-.5)*.56,Z=z+r*Math.sin(a)+(random()-.5)*.56;
        solid(crown,X,y+.29+random()*.23,Z,.16+random()*.19,.18,.27,k%2?0x324a32:0x526534);
        solid(crown,X+.083,y+.53,Z+.06,.127,.23,.123,0x425b37);
      }
    }
  }
  finish('Liverpool School of Architecture · extension and entrance court');
  return root;
}
