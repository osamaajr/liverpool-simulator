// 311b, Sherrington. The two theatres have separate fan-shaped roofs.
// The common foyer sits one level below the foot of the main stair tower.
import {line,exterior} from './exterior.js';
import {surfaces} from './surfaces.js';
import {campusArt} from './campus-art.js';

export const ids=['w264339738'];

// The carved shield is the older University coat of arms. The Liver birds
// and the vertical banner lettering reuse the campus masthead outlines.
function theatreArt(T){
  const base=surfaces(T),a=base.canvas(1024,1024),art={};
  function tile(x,y,w,h,draw){
    a.save();a.translate(x,y);a.beginPath();a.rect(0,0,w,h);a.clip();
    draw(w,h);a.restore();
    return [(x+1)/1024,1-(y+h-1)/1024,(w-2)/1024,(h-2)/1024];
  }
  function text(s,x,y,w,size,c='#fff',font='Arial'){
    a.fillStyle=c;a.font='bold '+size+'px '+font;
    a.textAlign='center';a.textBaseline='middle';a.fillText(s,x,y,w);
  }
  function paint(path,c){a.fillStyle=c;a.fill(path)}
  function carve(path,depth){
    const d=typeof path==='string'?new Path2D(path):path;
    for(const [x,y,c] of [[2,depth+3,'#564a3a'],[0,depth,'#8c7d6b'],[0,-2,'#f7f2dd'],[0,1,'#c9bda7']]){
      a.save();a.translate(x,y);paint(d,c);a.restore();
    }
  }
  art.arms=tile(0,0,600,600,()=>{
    a.translate(300,300);
    for(const sign of [1,-1]){
      a.save();a.scale(sign,1);
      carve('M-4 -138 Q-40 -185 -22 -230 Q24 -286 87 -237 Q44 -237 48 -209 Q57 -182 115 -184 Q73 -263 146 -259 C241 -253 287 -150 260 -104 Q216 -58 140 -116 C137 -58 247 -73 264 -31 Q295 51 209 39 Q154 23 142 11 Q127 55 215 76 Q282 95 261 166 L230 144 Q226 119 142 113 C32 98 104 -94 70 -117 Z',14);
      carve('M42 227 Q139 51 218 149 Q284 224 232 247 Q190 263 183 220 Q177 189 141 226 Q84 284 42 227 Z',12);
      carve('M126 -214 C212 -199 251 -141 229 -123 Q186 -84 107 -162 Z',7);
      a.restore();
    }
    carve('M-149 -161 Q-10 -175 149 -161 L137 56 Q120 168 0 241 Q-120 168 -137 56 Z',14);
    const outline=new Path2D('M-133 -146 Q0 -154 133 -146 L121 56 Q104 150 0 219 Q-104 150 -121 56 Z');
    a.lineWidth=6;a.strokeStyle='#817664';a.stroke(outline);
    const bird=new Path2D(document.querySelector('#rb-b').getAttribute('d'));
    for(const [x,y,r] of [[-117,-154,1.65],[29,-154,1.65],[-52,48,1.97]]){
      a.save();a.translate(x,y);a.scale(r,r);carve(bird,3);a.restore();
    }
    carve('M-108 -28 Q-51 -44 0 -23 Q51 -44 108 -28 V57 Q52 45 0 61 Q-52 45 -108 57 Z',6);
    a.fillStyle='#776d5a';a.fillRect(-2,-24,4,82);
    text('FIAT',-53,13,84,35,'#736954','Georgia');
    text('LUX',54,13,77,35,'#736954','Georgia');
    for(const [s,x,y,r] of [['HAEC',-183,-217,-.56],['OTIA',-203,-15,-.14],['STUDIA',185,-210,.54],['FOVENT',203,-10,.19]]){
      a.save();a.translate(x,y);a.rotate(r);
      text(s,0,0,90,19,'#756a59','Georgia');a.restore();
    }
  });
  const brand=base.canvas(464,122);
  brand.drawImage(campusArt(T).decals.map.image,0,0,1160,303,0,0,464,122);
  brand.globalCompositeOperation='source-in';brand.fillStyle='#fff';brand.fillRect(0,0,464,122);
  art.flags=['#242854','#b32a57'].map((c,i)=>tile(604+i*144,0,140,496,(w,h)=>{
    a.fillStyle=c;a.fillRect(0,0,w,h);
    a.translate(w,0);a.rotate(Math.PI/2);
    if(i){
      a.drawImage(brand.canvas,24,13,182,48);
      text('LIVERPOOL',252,92,449,48,'#f9dabf','Georgia');
    }else a.drawImage(brand.canvas,16,10,464,122);
  }));
  art.rear=tile(0,604,570,136,(w,h)=>{
    a.fillStyle='#23303a';a.fillRect(0,0,w,h);
    text('Sherrington Lecture Theatres 1 and 2',w/2,41,w-26,37);
    text('Seminar Rooms 1 – 4',w/2,99,w-26,34);
  });
  art.sign=tile(0,744,570,184,(w,h)=>{
    a.fillStyle='#172a4e';a.fillRect(0,0,w,h);
    text('Sherrington',w/2,53,w-34,55);
    text('Lecture Theatres 1 & 2',w/2,129,w-34,52);
  });
  art.notice=tile(900,0,120,174,(w,h)=>{
    a.fillStyle='#ecece5';a.fillRect(0,0,w,h);
    a.fillStyle='#0e5490';a.fillRect(0,0,w,79);
    text('Automatic',60,23,109,22);text('door',60,53,96,21);
    a.fillStyle='#cc312e';a.beginPath();a.arc(60,125,36,0,7);a.fill();
    a.fillStyle='#fff';a.fillRect(34,119,52,12);
  });
  art.window=tile(604,504,416,516,(w,h)=>{
    const g=a.createLinearGradient(0,0,0,h);
    g.addColorStop(0,'#465b62');g.addColorStop(.37,'#7d9399');
    g.addColorStop(.55,'#434c54');g.addColorStop(1,'#1e2c39');
    a.fillStyle=g;a.fillRect(0,0,w,h);
    for(let j=0;j<6;j++){
      const y=105+Math.cos(j)*54;
      a.fillStyle='#151b268a';a.fillRect(j*70,y,70,300);
      for(let k=0;k<3;k++){
        a.fillStyle='#e5dfca48';a.fillRect(j*70+19,y+20+80*k,31,50);
      }
    }
    a.fillStyle='#d6e9f328';a.fill(new Path2D('M32 0 H160 L38 516 H-90 Z M185 0 H210 L88 516 H63 Z'));
    a.fillStyle='#fffbdcb0';a.fillRect(39,49,122,7);a.fillRect(237,68,64,5);
  });
  const decals=new T.MeshLambertMaterial({vertexColors:true,map:base.texture(a),alphaTest:.4,side:T.DoubleSide});
  return {...base,art,decals};
}

export default function theatres(T,data,buildings,heightAt){
  const record=buildings.records.find(b=>b.id===ids[0]);
  const ring=record.rings[0],front=line(ring[1],ring[0]),rear=line(ring[15],ring[14]);
  const materials=theatreArt(T),{art,brick}=materials;
  const {root,box,post,rod,face,slab,profile,orient,obstacle,local,solid,matrix,finish}=exterior(T,buildings,materials);
  const clay=0x9f614c,iron=0x233449,coping=0x303d51,stone=0xd9cdb9,metal=0xb8bbc0;
  const base=heightAt(...ring[0]),floor=.065,bottom=Math.min(...ring.map(p=>heightAt(...p)))-base-.7;
  const block=(x,z,w,d,h)=>obstacle(x,z,w,d,base+h,base+bottom);
  // All vertical dimensions are measured from the joint with 311a, so the
  // canopy remains level and the paving takes up the change in street grade.
  root.position.y=base;
  record.top=base+10.43;
  function mass(points,lo,hi,roof,covered=0){
    matrix.identity();
    slab(points,hi-.09,hi-lo-.09,clay);
    slab(points,hi,.1,roof);
    for(let i=0;i<points.length;i++){
      const frame=line(points[(i+1)%points.length],points[i]),w=frame.len;
      orient(frame);
      box(w/2,(hi+lo)/2-.06,-.08,w+.02,hi-lo-.12,.20,clay,brick);
      if(i>=covered)box(w/2,hi-.033,0,w+.11,.157,.21,coping);
    }
  }
  mass(ring,bottom,4.32,0x626469,3);
  // The stair tower to the south is in 311a. The roofline is low between
  // it and the two raked blocks. The curved backs step down to Pembroke Place.
  const small=[front.xy(9.77,0),...ring.slice(1,9),[65.5,-186.7]];
  const large=[[67.8,-185.9],...ring.slice(9,16),[70.2,-178.9]];
  mass(small,4.27,7.18,0x585a59,3);
  mass(large,4.26,6.52,0x5f5b56);
  const cove=[front.xy(9.77,.04),front.xy(-.02,.04),[56.87,-194.46],[55.86,-208.28],
    [60.68,-208.29],[65.93,-207.71],[71.17,-206.26],[75.79,-203.83],[64.62,-187.78]];
  const hall=[[67.53,-185.64],[83.76,-202.82],[88.89,-197.73],[92.61,-191.68],[94.54,-185.85],
    [94.95,-180.12],[71.06,-178.5]];
  mass(cove,3.45,8.74,0xddd8c8);
  mass(hall,6.40,10.43,0xe2ded1);
  matrix.identity();
  orient(front);
  box((9.77+front.len)/2,4.29,0,front.len-9.74,.157,.21,coping);
  // Raised seams and the parallel strip of flashing between the two fans.
  for(const [a,b,y] of [[[64.64,-187.76],[75.79,-203.83],8.75],[[67.55,-185.63],[83.76,-202.82],10.44],
    [[69.2,-182.31],[91.32,-193.81],10.44],[[57.3,-196.52],[68,-206.77],8.75]]){
    const edge=line(a,b);orient(edge);box(edge.len/2,y,0,edge.len,.045,.14,0xc5c0b4);
  }
  // The relief sits on a pale, coursed panel in the red brick wall.
  orient(front);
  const shield=3.33;
  box(shield,(8.74+bottom)/2,.13,6.28,8.74-bottom,.24,0xafa591);
  for(let j=0;j<11;j++)for(let i=0;i<6;i++){
    const x=shield+(i-2.5)*1.045;
    box(x,8.19-j*.96,.24,1.036,.949,.071,[stone,0xd3c8b8,0xd8ccbb,0xddd1c1][(i+j*j)%4]);
  }
  box(shield,8.729,.155,6.42,.155,.46,coping);
  block(shield,.17,6.27,.28,8.72);
  local(shield,0,0,()=>{
    profile([[-.93,6.96],[.94,6.96],[.85,5.53],[.62,5.02],[0,4.54],[-.62,5.02],[-.85,5.53]],.277,.19,0x9b907c);
    face(.054,5.91,.29,4.02,3.99,art.arms,0x645640);
    face(0,6,.475,4.02,3.99,art.arms);
  });
  // The pressed metal canopy returns around the corner at the tower. Its
  // leading roll and both flagpoles are visible on the downhill approach.
  const end=front.len,begin=6.27,span=end-begin,centre=(begin+end)/2;
  box(centre,3.78,1.27,span,.56,2.71,0xb9b8b3);
  solid(new T.CylinderGeometry(.30,.30,span+.02,16).rotateZ(Math.PI/2),centre,3.78,2.6,1,1,1,metal);
  for(let j=0;j<17;j++)box(centre,3.49,.12+j*.145,span,.039,.053,0x94928c);
  for(const x of [6.82,10.89,14.96,18.99]){
    post(x,1.67,2.48,.075,3.68,iron);
    post(x,3.38,2.48,.121,.22,metal);
    box(x,3.463,1.15,.36,.021,.38,0xffefd6);
    block(x,2.48,.16,.16,3.48);
  }
  for(const [j,x] of [15.36,17.54].entries()){
    post(x,6.90,2.24,.054,5.74,iron);
    local(x,2.24,-.32,()=>{
      box(.647,7.757,0,1.287,3.907,.052,j===0?0x262953:0x9e2f55);
      face(.647,7.757,.04,1.284,3.904,art.flags[j]);
      for(const y of [5.8,9.71])rod(0,y,0,1.32,y,0,.033,iron);
    });
  }
  // Foyer and rear entrance have different door clearances. Keep the
  // aluminium frame, safety rails, key reader and high transom separate.
  function entrance(x,level,w,h,opening,back){
    box(x,level+h/2,.04,w,h,.08,0x202b32);
    const half=opening/2;
    for(const s of [-1,1]){
      const width=w/2-half;
      face(x+s*(half+width/2),level+h/2,.085,width,h,art.window,0xabb6ba);
      face(x+s*half/2,level+1.09,.087,half,2.18,art.window,0xc0c5c7);
      box(x+s*half/2,level+.14,.11,half,.19,.052,0x75828b);
      face(x+s*half/2,level+1.49,.119,.194,.267,art.notice);
      box(x+s*.109,level+1.12,.205,.026,.38,.037,metal);
      for(const y of [.94,1.31])box(x+s*.109,level+y,.163,.038,.041,.115,metal);
      if(!back){
        box(x+s*.935,level+.48,.587,.062,.845,.98,0x8e9092);
        rod(x+s*.935,level+.942,.095,x+s*.935,level+.942,1.05,.033,metal);
        rod(x+s*.935,level+.035,1.05,x+s*.935,level+.942,1.05,.033,metal);
        block(x+s*.935,.584,.062,.98,.94);
      }
    }
    face(x,level+(h+2.2)/2,.092,opening,h-2.2,art.window,0xc7c9c9);
    for(const u of [-w/2,-half,half,w/2,0])box(x+u,level+h/2,.111,.068,h,.068,metal);
    for(const y of [.061,.975,2.2,h])box(x,level+y,.121,w,.087,.067,metal);
    box(x-w/2-.19,level+1.1,.082,.112,.197,.1,iron);
    box(x-w/2-.19,level+1.14,.139,.071,.023,.02,0x85d8a5);
    if(back)face(x,level+2.65,.164,w-.14,.69,art.rear);
    else {
      box(x-3.57,level+1.85,.048,1.68,.588,.086,iron);
      face(x-3.57,level+1.85,.095,1.64,.538,art.sign);
    }
  }
  entrance(14.13,floor,5.26,3.39,1.57,false);
  box(8.75,1.17,.052,1.08,2.24,.106,iron);
  box(8.44,1.21,.127,.045,.29,.08,metal);
  box(8.75,2.55,.118,.37,.132,.17,0xefe0c4);
  // The path under the canopy is reached from the north end of the rail.
  // The top of the incline lines up with the first of 311a's seven risers.
  const rampEnd=10.8,foot=heightAt(...front.xy(0,1.35))-base+.082;
  const rise=x=>foot+(floor-foot)*Math.min(1,x/rampEnd);
  profile([[0,bottom],[end,bottom],[end,floor],[rampEnd,floor],[0,foot]],.01,2.66,0xb79177);
  for(let i=0;i<82;i++){
    const x=end*i/82;
    box(x,rise(x),1.31,.012,.005,2.57,0x876e61);
  }
  for(const [a,b] of [[0,rampEnd],[rampEnd,end]]){
    for(let i=1;i<12;i++){
      const z=i*.216;
      rod(a,rise(a),z,b,rise(b),z,.006,0x91766a);
    }
    profile([[a,bottom],[b,bottom],[b,rise(b)+.13],[a,rise(a)+.13]],2.54,.24,0x874436);
    for(const h of [.35,.61,.85,1.08])rod(a,rise(a)+h,2.67,b,rise(b)+h,2.67,.025,iron);
  }
  for(let i=0;i<=14;i++){
    const x=i*end/14;
    rod(x,rise(x),2.67,x,rise(x)+1.09,2.67,.034,iron);
  }
  block(end/2,2.67,end,.24,floor+1.08);
  const inv=matrix.clone().invert(),p=new T.Vector3();
  buildings.theatreFloor=(x,z)=>{
    if(x<52||x>59||z< -195||z> -174)return;
    p.set(x,0,z).applyMatrix4(inv);
    if(p.z>0&&p.z<=2.67&&p.x>=-1e-7&&p.x<=end+1e-7)return base+rise(p.x);
  };
  // Back of the two lecture halls and seminar rooms. Blue service doors and
  // a pair of steel bollards flank the entrance off Elizabeth Street.
  for(const i of [4,6,7,9,11,12,13]){
    const frame=line(ring[i+1],ring[i]),n=Math.round(frame.len/2.6);
    orient(frame);
    for(let j=0;j<n;j++){
      const x=frame.len*(j+.5)/n;
      box(x,1.85,.041,1.58,2.65,.085,metal);
      face(x,1.85,.095,1.46,2.51,art.window);
      box(x,2.37,.121,1.49,.058,.066,metal);
      box(x,1.85,.118,.065,2.56,.066,metal);
      box(x,.51,.115,1.79,.114,.238,stone);
    }
  }
  orient(rear);
  const back=rear.len*.37,level=heightAt(...rear.xy(back,.1))-base+.023;
  entrance(back,level,2.88,3.28,1.36,true);
  for(const s of [-1,1]){
    const x=back+s*.77;
    const y=heightAt(...rear.xy(x,1.57))-base;
    post(x,y+.49,1.57,.075,.98,0x365882);
    block(x,1.57,.15,.15,y+.98);
    box(back+2.76+s*.48,level+1.13,.09,.944,2.3,.18,0x2b7ba5);
    box(back+2.76+s*.13,level+1.13,.204,.06,.24,.051,metal);
  }
  finish('Sherrington · Lecture Theatres 1 and 2');
  return root;
}
