import {reflectPanes} from './glazing.js';
// 311b, Sherrington. The two theatres have separate fan-shaped roofs.
// The common foyer sits one level below the foot of the main stair tower.
import {sherringtonEntry} from './sherrington-entry.js';
import {frontage} from './sherrington-plan.js';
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
  art.flags=['#232e5a','#a13159'].map((c,i)=>tile(604+i*144,0,140,496,(w,h)=>{
    a.fillStyle=c;a.fillRect(0,0,w,h);
    if(i){
      a.drawImage(brand.canvas,9,31,122,32);
      a.strokeStyle='#f7c4d8';a.lineWidth=2.2;
      for(let j=0;j<7;j++){
        a.beginPath();a.ellipse(78,224+j*9,43+j*9,83+j*6,.51,0,Math.PI*2);a.stroke();
      }
      text('LIVERPOOL',70,417,124,19,'#ffe5d6','Georgia');
    }else{
      a.translate(w,0);a.rotate(Math.PI/2);
      a.drawImage(brand.canvas,16,10,464,122);
    }
  }));
  art.rear=tile(0,604,570,136,(w,h)=>{
    a.fillStyle='#23303a';a.fillRect(0,0,w,h);
    text('Sherrington Lecture Theatres 1 and 2',w/2,41,w-26,37);
    text('Seminar Rooms 1 – 4',w/2,99,w-26,34);
  });
  art.access=[false,true].map((left,i)=>tile(284*i,748,280,178,(w,h)=>{
    a.fillStyle='#142345';a.fillRect(0,0,w,h);
    text(left?'←':'→',left?89:191,48,85,79);
    a.save();a.translate(left?177:104,48);
    a.strokeStyle='#fafafa';a.lineWidth=6;
    a.beginPath();a.arc(-10,10,22,.18,4.34);a.stroke();
    a.beginPath();a.arc(-15,-30,7,0,2*Math.PI);a.fill();
    a.beginPath();a.moveTo(-16,-21);a.lineTo(-11,5);a.lineTo(13,5);
    a.lineTo(26,26);a.lineTo(35,22);a.moveTo(-14,-8);a.lineTo(9,-8);a.stroke();a.restore();
    text('Accessible entrance',w/2,111,w-20,23);
    text('Lecture Theatres 1 & 2',w/2,143,w-18,22);
  }));
  art.staff=tile(895,190,120,179,(w,h)=>{
    a.fillStyle='#e4e4db';a.fillRect(0,0,w,h);
    a.fillStyle='#193763';a.beginPath();a.arc(60,52,43,0,7);a.fill();
    text('!',60,56,50,67);
    text('Fire exit',60,119,114,26,'#17335a');
    text('Keep clear',60,149,116,21,'#17335a');
  });
  art.push=tile(895,378,117,112,(w,h)=>{
    a.fillStyle='#174a7c';a.fillRect(0,0,w,h);
    text('PUSH',58,35,111,35);text('TO OPEN',58,78,110,23);
  });
  art.pull=tile(0,936,106,79,(w,h)=>{
    a.fillStyle='#17335a';a.fillRect(0,0,w,h);
    text('PULL',w/2,h/2,w-14,33);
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
    a.fillStyle='#fffbdcb0';a.fillRect(39,49,122,7);a.fillRect(237,68,64,5);
  });
  const decals=reflectPanes(new T.MeshLambertMaterial({vertexColors:true,map:base.texture(a),alphaTest:.4,side:T.DoubleSide}), [[604,504,416,516]]);
  return {...base,art,decals};
}

export default function theatres(T,data,buildings,heightAt){
  const record=buildings.records.find(b=>b.id===ids[0]);
  const ring=record.rings[0],front=line(ring[1],ring[0]),rear=line(ring[15],ring[14]);
  const materials=theatreArt(T),{art,brick}=materials;
  const model=exterior(T,buildings,materials);
  const {root,box,post,face,slab,orient,obstacle,matrix,finish}=model;
  const clay=0x9f614c,iron=0x233449,coping=0x303d51,stone=0xd9cdb9,metal=0xb8bbc0;
  const base=heightAt(...ring[0]),bottom=Math.min(...ring.map(p=>heightAt(...p)))-base-.7;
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
  // Leave space for the vestibule and its inner doors behind the glass.
  mass([frontage.xy(0,-2.16),frontage.xy(-9,-2.16),frontage.xy(-9,0),
    ...ring.slice(1)],bottom,4.32,0x626469,5);
  // The stair tower to the south is in 311a. The roofline is low between
  // it and the two raked blocks. The curved backs step down to Pembroke Place.
  const small=[frontage.xy(-13.8,.08),...ring.slice(1,9),[65.5,-186.7]];
  const large=[[67.8,-185.9],...ring.slice(9,16),[70.2,-178.9]];
  mass(small,4.27,7.18,0x585a59,3);
  mass(large,4.26,6.52,0x5f5b56);
  const cove=[frontage.xy(-13.8,.38),frontage.xy(-31.5,.38),[55.86,-208.28],
    [60.68,-208.29],[65.93,-207.71],[71.17,-206.26],[75.79,-203.83],[64.62,-187.78]];
  const hall=[[67.53,-185.64],[83.76,-202.82],[88.89,-197.73],[92.61,-191.68],[94.54,-185.85],
    [94.95,-180.12],[71.06,-178.5]];
  mass(cove,3.45,8.74,0xddd8c8);
  mass(hall,6.40,10.43,0xe2ded1);
  orient(frontage);
  box(-4.494,3.649,-1.081,9.015,1.29,2.211,clay,brick);
  box(-4.5,4.278,-1.084,9.023,.096,2.233,0x626469);
  orient(front);
  box(front.len-6.89,4.29,0,13.78,.157,.21,coping);
  // Raised seams and the parallel strip of flashing between the two fans.
  for(const [a,b,y] of [[[64.64,-187.76],[75.79,-203.83],8.75],[[67.55,-185.63],[83.76,-202.82],10.44],
    [[69.2,-182.31],[91.32,-193.81],10.44],[[57.3,-196.52],[68,-206.77],8.75]]){
    const edge=line(a,b);orient(edge);box(edge.len/2,y,0,edge.len,.045,.14,0xc5c0b4);
  }
  finish('Sherrington · Lecture Theatres 1 and 2');
  sherringtonEntry(T,model,materials,buildings,base,heightAt);
  function rearEntrance(x,level,w,h,opening){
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
    }
    face(x,level+(h+2.2)/2,.092,opening,h-2.2,art.window,0xc7c9c9);
    for(const u of [-w/2,-half,half,w/2,0])box(x+u,level+h/2,.111,.068,h,.068,metal);
    for(const y of [.061,.975,2.2,h])box(x,level+y,.121,w,.087,.067,metal);
    box(x-w/2-.19,level+1.1,.082,.112,.197,.1,iron);
    box(x-w/2-.19,level+1.14,.139,.071,.023,.02,0x85d8a5);
    face(x,level+2.65,.164,w-.14,.69,art.rear);
  }
  // Back of the two lecture halls and seminar rooms. Blue service doors and
  // a pair of steel bollards flank the entrance off Elizabeth Street.
  for(const i of [6,7,9]){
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
  // The rake wraps over the glazed Elizabeth Street frontage. Sections
  // have a common head, with stepped sills following the sloping path.
  for(const i of [11,12,13]){
    const f=line(ring[i+1],ring[i]),w=f.len,n=Math.round(w/1.57);
    orient(f);
    const head=4.07,depth=i===12?1.13:.79;
    box(w/2,4.185,depth/2,w+.32,.195,depth,0x939ba1);
    box(w/2,4.208,depth,w+.38,.254,.104,0xd6d7d1);
    box(w/2,4.085,depth+.03,w+.389,.039,.091,0x60656b);
    box(w/2,6.537,.04,w+.22,.119,.251,coping);
    for(let j=0;j<n;j++){
      const u=(j+.5)*w/n,lo=heightAt(...f.xy(u,.25))-base+.194,h=head-lo;
      const door=i===13&&j===2;
      box(u,lo+h/2,.075,w/n,h,.101,0x1f3036);
      face(u,lo+h/2,.136,w/n-.054,h-.08,art.window,j%3===1?0x747785:0x859099);
      for(const a of [0,.29,.59,.831])box(u,lo+a*h,.166,w/n,.053,.07,metal);
      for(const s of [-1,1])box(u+s*w/n/2,lo+h/2,.17,.062,h+.18,.079,metal);
      if(door)for(const s of [-1,1]){
        box(u+s*.392,lo+1.044,.197,.767,2.39,.12,0x275578);
        face(u+s*.392,lo+1.404,.263,.603,.967,art.window);
        box(u+s*.087,lo+.95,.293,.052,.346,.067,metal);
        face(u+s*.394,lo+1.28,.275,.174,.229,art.staff);
      }
      if(i===12||i===13){
        const y=heightAt(...f.xy(u,1.24))-base;
        if(i===12){
          post(u,y+.52,1.23,.087,1.006,0x223b62);
          post(u,y+.979,1.23,.09,.056,metal);
          block(u,1.23,.174,.174,y+1.04);
        }else if(j!==2&&j!==3){
          for(const side of [-1,1])post(u+side*.48,y+.316,.647,.027,.575,metal);
          model.rod(u-.48,y+.606,.647,u+.48,y+.606,.647,.027,metal);
          block(u,.647,1.016,.066,y+.62);
        }
      }
    }
  }
  orient(rear);
  const back=rear.len*.37,level=heightAt(...rear.xy(back,.1))-base+.023;
  rearEntrance(back,level,2.88,3.28,1.36);
  for(const s of [-1,1]){
    const x=back+s*.77;
    const y=heightAt(...rear.xy(x,1.57))-base;
    post(x,y+.49,1.57,.075,.98,0x365882);
    block(x,1.57,.15,.15,y+.98);
    box(back+2.76+s*.48,level+1.13,.09,.944,2.3,.18,0x2b7ba5);
    box(back+2.76+s*.13,level+1.13,.204,.06,.24,.051,metal);
  }
  finish('Sherrington · rear entrance',136);
  return root;
}
