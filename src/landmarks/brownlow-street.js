import {line,exterior} from './exterior.js';
import {surfaces,atlas} from './surfaces.js';
import {campusArt} from './campus-art.js';
import {doverSurfaces} from './dover-surfaces.js';
import {bearing,at} from './brownlow-street-plan.js';
import {doverLink} from './dover-link.js';
import {brownlowPaving} from './brownlow-paving.js';
import {brownlowBuildings} from './brownlow-buildings.js';

const iron=0x22282d,metal=0x999e9e,milk=0xf2ecda,navy=0x15365b,red=0xb62f29;
const pi=Math.PI;
export function brownlowStreet(T,buildings,heightAt){
  const mat=surfaces(T),sheet=atlas(T),m=exterior(T,buildings,{...mat,...sheet});
  const {box,rod,post,solid,matrix,obstacle,finish,face}=m;
  const {art,shrub}=campusArt(T);
  const bush=new T.IcosahedronGeometry(1,1),globe=new T.SphereGeometry(1,10,6);
  const paving=doverSurfaces(T,m,mat,heightAt,true);
  brownlowPaving(paving);
  doverLink(m,paving,{place,span,hedge,railing});
  finish('Brownlow Street · setts, courts and visitor bays');
  function place([x,z],a=0){
    const y=heightAt(x,z);
    matrix.makeRotationY(a).setPosition(x,y,z);
    return y;
  }
  function span(a,b,fn){
    const f=line(a,b),n=Math.ceil(f.len/2.25),w=f.len/n;
    for(let i=0;i<n;i++){
      const y=place(f.xy(i*w,0),f.angle);
      matrix.elements[1]=(heightAt(...f.xy((i+1)*w,0))-y)/w;
      fn(w,y,i);
    }
  }
  function railing(a,b,plinth=.14){
    span(a,b,(w,y)=>{
      box(w/2,plinth/2-.04,0,w+.017,plinth+.15,.257,0x827769);
      box(w/2,plinth,0,w+.013,.078,.31,0xc0b6a8);
      face(w/2,plinth+.54,0,w,1.08,art.fence);
      box(0,plinth+.56,0,.068,1.21,.068,iron);
      for(const v of [.13,.95])box(w/2,plinth+v,0,w,.047,.057,iron);
      obstacle(w/2,0,w,.25,y+plinth+1.21,y-.34);
    });
  }
  function hedge(a,b,h=1,w=.89){
    span(a,b,(len,y,i)=>{
      const n=Math.ceil(len/.46);
      box(len/2,.12,0,len,.31,w*.87,0x514534);
      for(let k=0;k<n;k++){
        const t=.05*Math.sin(i*7+k*19);
        solid(bush,(k+.5)*len/n,h*.5+t,0,.475,h*.59+t,w*.59,0x91ac73,shrub,[.29*i,.17*k,.93,.76]);
      }
      obstacle(len/2,0,len,w*.79,y+h,y-.31);
    });
  }
  // The two barriers point opposite ways off a single refuge. Leave the
  // footways on both sides open all the way through to the crossing.
  const base=place(at(-225.11,-.37),bearing);
  box(0,.105,0,.913,.201,5.62,0xbfb8ab);
  for(const s of [-1,1])post(0,.105,s*2.81,.457,.201,0xbfb8ab);
  obstacle(0,0,.92,6.15,base+1.39,base-.13);
  for(const s of [-1,1]){
    const z=s*1.13,end=s>0?3.01:-2.65,x=.29*s;
    box(x,.696,z,.342,1.06,.404,navy);
    box(x,1.219,z,.377,.076,.436,0x1a2431);
    const length=Math.abs(end-x);
    m.local(x,z,s>0?0:pi,()=>m.barrierArm(1.038,length,base-.1,box=>{
      box(length/2,0,0,length,.096,.083,milk);
      for(let i=0;i<4;i++)box(length*(.14+i*.23),.002,0,.273,.065,.088,red);
    }));
    post(end,.562,z,.064,1.135,navy);
    for(const h of [.5,.61,.82])post(end,h,z,.066,.06,0xf3be44);
    obstacle(end,z,.132,.132,base+1.13,base-.1);
  }
  for(const [z,s] of [[-2.61,1],[-1.64,-1],[2.41,-1]])m.local(0,z,s*pi/2,()=>{
    box(0,.75,0,.382,1.11,.311,0x172332);
    box(0,1.236,.059,.464,.39,.388,navy);
    box(0,1.245,.264,.366,.253,.035,iron);
    box(0,1.277,.286,.207,.067,.023,0x8aada4);
    box(0,1.189,.285,.143,.032,.022,0xf9cb53);
    box(0,.846,.174,.25,.173,.044,0x435670);
    for(let i=0;i<3;i++)box(0,.808+i*.043,.199,.182,.017,.012,milk);
  });
  m.local(0,-2.61,pi,()=>{
    box(0,1.261,.244,.349,.206,.018,0x111a24);
    box(0,1.301,.263,.215,.051,.024,0x7dada9);
    box(0,1.211,.263,.179,.021,.021,metal);
    box(0,.885,.202,.311,.193,.017,0x101c27);
    m.label('Take ticket',0,.91,.218,.254,.048,milk,false);
    m.label('on entry',0,.838,.218,.218,.047,milk,false);
  });
  const {a:g,tile,rect}=sheet;
  const word=(s,x,y,h,w,c)=>sheet.word(s,x,y,h,w,c,'bold @px Arial','center');
  const sign=tile(0,0,740,600,()=>{
    rect(0,0,740,600,'#132e50');rect(12,13,716,574,'#f7f5e9');rect(19,20,702,560,'#15345c');
    word('UNIVERSITY OF LIVERPOOL',370,76,41,647);
    rect(60,127,621,5,'#ffffff');
    word('P',138,254,163,135);word('Brownlow Street',447,219,56,466);
    word('Car Park',447,293,71,466);rect(42,370,656,186,'#ffffff');
    word('Visitor parking',370,424,59,592,'#182e4c');word('Please take a ticket',370,502,45,555,'#182e4c');
  });
  const speed=tile(750,0,300,300,()=>{
    for(const [r,c] of [[149,'#bb251b'],[119,'#ffffff']]){
      g.fillStyle=c;g.beginPath();g.arc(150,150,r,0,2*pi);g.fill();
    }
    word('15',150,159,163,196,'#171719');
  });
  const warning=tile(1060,0,320,300,()=>{
    for(const [d,c] of [[0,'#bb241e'],[36,'#ffffff']]){
      g.fillStyle=c;g.beginPath();g.moveTo(160,3+d);g.lineTo(317-d,289-d*.53);g.lineTo(3+d,289-d*.53);g.fill();
    }
    g.fillStyle=g.strokeStyle='#151513';g.lineWidth=13;g.lineCap='round';
    g.beginPath();g.arc(168,115,15,0,2*pi);g.fill();
    for(const pts of [[[132,234],[158,176],[163,143],[188,172]],[[125,171],[162,141]],[[157,181],[196,234]]]){
      g.beginPath();for(const p of pts)g.lineTo(...p);g.stroke();
    }
  });
  const panelY=place(at(-231.15,4.27),bearing+pi+.27);
  for(const x of [-.48,.48]){
    post(x,1.37,0,.033,2.74,metal);obstacle(x,0,.078,.078,panelY+2.88,panelY-.17);
  }
  box(0,2.412,0,1.49,1.21,.075,metal);face(0,2.412,.041,1.48,1.2,sign);
  function bollard(point){
    const y=place(point,bearing);
    post(0,.474,0,.079,.916,iron);
    for(const v of [.13,.783,.87])post(0,v,0,.089,.045,v===.783?milk:iron);
    solid(globe,0,.923,0,.084,.066,.084,iron);
    obstacle(0,0,.164,.164,y+1,y-.18);
  }
  for(let i=0;i<9;i++)if(i!==4)bollard(at(-236.3+3.07*i,-3.22));
  for(let i=0;i<6;i++)bollard(at(-138.94,4.05+i*1.63));
  for(const z of [-27.7,-20.84])for(const d of [-1.82,1.83])bollard(at(z,d));
  for(const point of [[-104.7,-96.67],[-121.39,-90.3],[-138.4,-93.6],[-122.62,-86.24]])bollard(point);

  // Black swan-neck posts with a suspended diffuser.
  const cap=new T.CylinderGeometry(.074,.35,.212,12),arm=[[0,5.39],[.052,5.68],[.17,5.84],[.383,5.958],[.641,5.97],[.84,5.9],[.984,5.73],[1.03,5.44]];
  for(const [z,d] of [[-219.41,4.11],[-202.31,3.51],[-182.07,-8.31],[-155.91,-8.21],
    [-144.59,3.52],[-128.64,3.52],[-102.2,3.57],[-81.92,3.62],[-58.36,3.49],[-33.09,3.4]]){
    const y=place(at(z,d),bearing+(d>0?pi:0));
    post(0,2.72,0,.061,5.48,iron);post(0,.65,0,.099,1.31,iron);
    for(const h of [.11,1.27,4.82,5.37])post(0,h,0,.118,.086,iron);
    for(let i=1;i<arm.length;i++){
      const [x,h]=arm[i-1],[X,H]=arm[i];rod(x,h,0,X,H,0,.042,iron);
    }
    rod(0,4.94,0,.174,5.84,0,.019,iron);
    solid(cap,1.03,5.359,0,1,1,1,iron);
    post(1.03,5.249,0,.376,.047,iron);
    solid(globe,1.03,5.205,0,.224,.213,.224,0xece9d8);
    obstacle(0,0,.172,.172,y+5.49,y-.18);
    if(z===-219.41){
      face(0,2.34,.094,.7,.7,speed);
      face(0,3.078,.095,.756,.711,warning);
      box(-.39,4.304,0,.678,1.48,.025,navy);
      for(const h of [3.57,5.05])rod(0,h,0,-.77,h,0,.027,iron);
      m.label('LIVERPOOL',-.39,4.74,.034,.572,.107);
      for(let i=0;i<6;i++)box(-.39,3.75+i*.058,.019,.61,.026,.015,0x48949d);
    }
  }
  finish('Brownlow Street · visitor barriers, lamps and crossing',160);

  // Trees are separate instanced meshes. Set the beds around their actual
  // trunk positions and leave the southern mouth of the court unobstructed.
  railing(at(-136.57,6.48),at(-100.96,6.48),.24);
  hedge(at(-136.49,5.47),at(-100.98,5.47),1.12,1.59);
  hedge(at(-152.57,4),at(-146.07,4),.72,1.48);
  hedge(at(-152.58,4),[-96.24,-151.84],.73,1.39);
  hedge([-88.04,-137.07],[-86.27,-137.03],.68,.72);
  hedge([-90.33,-143.86],[-90.92,-136.67],.824,.71);
  hedge([-95.73,-167.98],[-96.76,-154.64],.72,1.33);
  railing([-97.42,-201.3],[-87.42,-200.31],.35);
  for(let j=0;j<3;j++){
    const y=place([-91.22-j*.91,-103.61],-.1);
    box(0,.57,0,.83,1.07,.804,0x34423e);box(0,1.14,0,.873,.112,.83,j===2?navy:iron);
    obstacle(0,0,.84,.85,y+1.18,y-.23);
  }
  railing([-94.9,-188.93],[-95.29,-182.1],.34);
  railing([-95.29,-182.1],[-95.8,-173.86],.34);
  hedge([-94.76,-174.83],[-91.23,-170.63],.83,1.12);
  hedge([-94.08,-184.84],[-90.3,-188.81],.83,.88);
  hedge([-170.03,-172.41],[-172.47,-161.61],1.49,2.19);
  hedge([-154.33,-126.62],[-149.87,-126.19],1.08,1.61);
  for(const [x,z] of [[-156.1,-125.28],[-156.24,-124.23],[-156.39,-123.21],[-156.42,-122.13]]){
    const y=place([x,z],1.49);
    box(0,.66,0,.958,1.14,.833,0x3a4e43);
    box(0,1.22,0,1.001,.169,.918,0x263637);
    obstacle(0,0,1,.91,y+1.28,y-.17);
  }
  // Red and white rails close the Brownlow end of the former parking row.
  for(const z of [-80.4,-62.69,-44.98]){
    span(at(z,-2.56),at(z+14.81,-2.56),(w,y)=>{
      box(0,.492,0,.082,.964,.082,iron);
      box(w/2,.915,0,w,.096,.102,milk);box(w/4,.915,0,w/2,.098,.104,red);
      obstacle(w/2,0,w,.1,y+1,y-.12);
    });
  }
  for(const side of [-1,1])for(const end of [-1,1]){
    const point=u=>[-66.66+side*5.87*Math.cos(u),-174.08+end*5.87*Math.sin(u)];
    for(let i=1;i<=4;i++)hedge(point(.26+(i-1)*.26),point(.26+i*.26),.85,.92);
    const x=-66.66+side*2.75,z=-174.08+end*2.47,y=place([x,z],-side*pi/2);
    for(const u of [-.57,.57]){
      box(u,.25,0,.083,.471,.48,iron);box(u,.681,-.243,.073,.57,.067,iron);
    }
    for(let i=-2;i<=2;i++)box(0,.48,i*.1,1.72,.06,.085,0xae7949,mat.timber);
    for(let i=0;i<3;i++)box(0,.69+i*.106,-.208,1.72,.087,.055,0xaa7144,mat.timber);
    obstacle(0,0,1.68,.55,y+.978,y-.35);m.sit(0,.512,.02,1.55);
  }
  finish('Brownlow Street · railings, planting and ward garden',154);
  matrix.identity();
  brownlowBuildings(T,m,mat,buildings,railing);
  return m.root;
}
