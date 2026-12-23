// University Square, looking into the service yard. The posters changed
// between the 2024 and 2025 views. These are original campus graphics
// following the colours and layout of the later ones.
function posters(T,{canvas,texture,decals}){
  const g=canvas(1536,384),navy='#152958',green='#087764',paper='#faf9ed';
  const paint=(x,y,w,h,c)=>{g.fillStyle=c;g.fillRect(x,y,w,h)};
  const circle=(x,y,r,c)=>{
    g.fillStyle=c;g.beginPath();g.arc(x,y,r,0,Math.PI*2);g.fill();
  };
  function word(s,y,size,c=navy){
    g.fillStyle=c;g.textAlign='center';g.textBaseline='middle';
    g.font='bold '+size+'px Arial';g.fillText(s,128,y,219);
  }
  function symbol(y,scale){
    g.save();g.translate(128,y);g.scale(scale,scale);
    for(const [i,c] of [green,'#ecaa39','#d0436c','#43bcac',navy,'#84b295'].entries()){
      g.rotate(Math.PI/3);
      g.fillStyle=c;g.beginPath();g.ellipse(0,-50,19,43,(i%2)*.12,0,Math.PI*2);g.fill();
    }
    g.restore();
  }
  for(let i=0;i<6;i++){
    g.save();g.translate(i*256,0);
    g.beginPath();g.rect(0,0,256,384);g.clip();
    paint(0,0,256,384,paper);
    if(i===0){
      word('Student',68,43);word('Services',111,43);
      symbol(232,1.07);paint(0,341,256,43,green);word('ALSOP BUILDING',363,18,paper);
    }else if(i===1){
      paint(0,0,256,384,'#c95239');circle(27,349,145,'#e27642');circle(207,408,130,'#dc3f60');
      word('Need a',76,40,paper);word('little help?',122,41,paper);
      word('Talk to us about',195,24,paper);word('life at Liverpool',226,24,paper);
      word('Student Services',349,20,paper);
    }else if(i===2){
      paint(0,0,256,384,'#244347');
      circle(12,208,154,'#126f71');circle(221,369,180,'#d23c6a');
      word('Explore your',62,30,paper);word('FUTURE',113,49,'#ffcb68');
      for(const [x,y,shirt,hair,skin] of [[36,211,'#ecb44c','#402630','#bc7858'],
        [204,220,'#4c9e98','#352d27','#e6ac90'],[123,245,navy,'#372a28','#9a533d']]){
        circle(x,y,40,hair);circle(x,y+4,29,skin);circle(x-7,y-22,24,hair);
        circle(x,y+115,79,shirt);
      }
      word('CAREERS & EMPLOYABILITY',350,16,paper);
    }else if(i===3){
      circle(210,65,141,'#a8ddcf');circle(42,360,142,'#b73370');
      circle(196,302,73,green);circle(203,305,44,paper);
      word('Your time',136,38);word('at Liverpool',179,35);
      word('Student Life',218,23,navy);
    }else if(i===4){
      paint(0,0,256,132,green);
      word('Student',46,38,paper);word('Wellbeing',89,38,paper);
      word('Advice and support',169,22,green);
      for(const [j,s] of ['Mental health','Counselling','Disability support'].entries()){
        paint(21,198+j*49,214,2,'#97b9ad');word(s,223+j*49,20);
      }
      paint(0,359,256,25,green);
    }else{
      symbol(107,.83);word('Get involved',221,32);word('on campus',259,34);
      paint(0,332,256,52,navy);word('LIVERPOOL',358,23,paper);
    }
    if(i===0||i===3||i===5)g.drawImage(decals.map.image,0,0,1160,303,14,10,96,25);
    g.restore();
  }
  return new T.MeshLambertMaterial({map:texture(g),vertexColors:true});
}

const iron=0x262b30,trim=0x41454b,steel=0x9b9c9b;
// Dimensions run south along the Alsop frontage. The Maths return starts
// slightly ahead of Alsop, with its reveal on the far side of the lane.
export function yardGate({local,box,rod,obstacle},start,print){
  const end=53.34,w=end-start,mid=(start+end)/2,z=-.48;
  // The narrow pedestrian leaf has one poster. Keep the latch accessible
  // in the gap before the two posters on the wider vehicle leaf.
  const latch=mid-.99;
  for(const x of [start,end]){
    box(x,1.34,z,.166,2.68,.188,iron);
    box(x,2.699,z,.19,.048,.212,trim);
    box(x,.065,z,.264,.091,.291,trim);
  }
  for(const side of [-1,1]){
    const x=((side<0?start:end)+latch)/2,span=2*Math.abs(x-latch)-.161;
    const bars=Math.round(span/.133);
    local(x,z,0,()=>{
      for(const t of [-1,1])box(t*span/2,1.329,0,.075,2.49,.093,iron);
      for(const y of [.131,1.303,2.53])box(0,y,0,span,.081,.079,iron);
      rod(side*span/2,.17,-.046,-side*span/2,2.49,-.046,.025,trim);
      for(let i=1;i<bars;i++)box(span*(i/bars-.5),1.33,0,.034,2.326,.037,iron);
      for(const y of [.345,2.245]){
        box(side*(span/2+.048),y,.059,.238,.123,.047,trim);
        rod(side*(span/2+.063),y-.105,.088,side*(span/2+.063),y+.105,.088,.038,steel);
      }
    });
  }
  box(latch,1.29,z+.061,.333,.098,.054,steel);
  box(latch,1.22,z+.1,.081,.121,.062,0xbc8c42);
  for(const i of [-1,0,1])print(mid+i*1.987,1.4,z+.127,1.444,2.01,i+4);
  obstacle(mid,z,w+.166,.231,2.72);
}

export function serviceFront(T,model,materials,left,right){
  const {box,solid,overhang,contact}=model;
  const paper=posters(T,materials),sheet=new T.PlaneGeometry();
  function print(x,y,z,w,h,i){
    box(x,y,z-.029,w+.05,h+.05,.052,trim);
    solid(sheet,x,y,z,w,h,1,0xffffff,paper,[(i*256+2)/1536,2/384,252/1536,380/384]);
    for(const s of [-1,1])for(const t of [-1,1])
      box(x+s*(w/2-.046),y+t*(h/2-.046),z+.006,.024,.024,.013,steel);
  }
  const centre=(left+right)/2,w=right-left;
  box(centre,1.664,.012,w,3.337,.154,0x714b3e,materials.brick);
  box(centre,.142,.083,w,.254,.079,0x533e36,materials.brick);
  box(centre,3.247,.081,w,.114,.13,trim);
  overhang(centre,3.303,.158,w,.71);
  contact(centre,.033,.08,w,.58);
  // Framed noticeboard on the brick pier. The glazed public entrance
  // faces across the passage, on the other side of the bridge.
  box(centre,1.614,.135,4.87,2.154,.119,iron);
  for(let i=0;i<3;i++)print(centre+(i-1)*1.58,1.614,.247,1.487,2.014,i);
  box(centre,2.719,.19,4.944,.058,.31,trim);
  box(centre,2.998,.171,.51,.162,.224,iron);
  box(centre,2.962,.288,.45,.074,.017,0xf9f1c9);
  yardGate(model,right+.059,print);
}
