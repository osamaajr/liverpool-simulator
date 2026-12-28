import {line} from './exterior.js';
import {kerb,stops,walkLift,gates,island} from './crown-plan.js';
import {returns,wellTrees} from './life-plan.js';
import {rng} from '../geom.js';

const pi=Math.PI,iron=0x303639,grey=0x616971,steel=0xb5bab8,chalk=0xe1e0d8,
  gold=0xffd32d,navy=0x203a76,white=0xf0f0ea;
const rect=(x,X,z,Z)=>[[x,z],[X,z],[X,Z],[x,Z]];

// One small sheet for the two Merseytravel shelters, road paint,
// wayfinding, service signs and the lettering on the lecture theatre.
export function crownGraphics(T,m){
  const {mat,solid}=m,g=mat.canvas(1024,1024),page=new T.PlaneGeometry();
  const ink='#132449',blue='#163477',paper='#f1f1e9',lemon='#ffda3d';
  const fill=(x,y,w,h,c)=>{g.fillStyle=c;g.fillRect(x,y,w,h)};
  const type=(s,x,y,w,h,c,font='bold @px Arial')=>{
    g.fillStyle=c;g.font=font.replace('@',h);g.textAlign='center';g.fillText(s,x,y,w);
  };
  const tiles={};
  function draw(key,x,y,w,h,fn){
    g.save();g.translate(x,y);fn(w,h);g.restore();
    tiles[key]=[(x+.5)/1024,1-(y+h-.5)/1024,(w-1)/1024,(h-1)/1024];
  }
  draw('duncan',0,0,352,736,w=>{
    fill(0,0,w,736,blue);fill(0,0,w,329,paper);
    type('UNIVERSITY OF',193,52,185,17,blue,'@px Georgia');
    type('LIVERPOOL',196,91,241,46,blue,'@px Georgia');
    fill(25,31,42,49,blue);type('L',46,70,30,38,paper,'@px Georgia');
    type('William Henry',176,204,304,39,blue);type('Duncan Building',176,254,314,40,blue);
    for(const [i,s] of ['Institute of Life Course and','Medical Sciences','','Institute of Systems, Molecular','and Integrative Biology','','Liverpool Shared Research','Facilities','','→  Biosciences Building','→  Life Sciences Building','→  Ronald Ross Building'].entries())
      type(s,176,369+i*27,315,21,paper);
    type('Priority  ♿',176,706,200,19,paper);
  });
  for(const [i,{name}] of stops.entries()){
    draw(name,360+i*202,0,198,272,w=>{
      fill(0,0,w,272,ink);fill(5,5,188,51,lemon);fill(5,61,188,206,paper);
      type('BUS STOP',99,43,169,33,ink);type('Merseytravel',99,94,179,22,ink);
      fill(58,108,82,68,ink);fill(64,114,70,32,lemon);
      for(const x of [65,115])fill(x,157,18,11,paper);
      type('Crown Street',99,211,171,23,ink);type(name,99,245,175,20,ink);
    });
  }
  draw('times',770,0,246,344,w=>{
    fill(0,0,w,344,lemon);fill(10,10,w-20,324,paper);
    type('Bus times',123,44,200,28,ink);
    for(let j=0;j<3;j++){
      fill(18,60+j*90,210,13,blue);
      for(let k=0;k<5;k++)for(let i=0;i<9;i++)fill(20+i*23,81+j*90+k*12,16,4,'#686b70');
    }
  });
  draw('bus',360,286,399,300,()=>{
    g.scale(1,1.32);
    type('BUS',200,102,362,133,'#e5bb64');
    type('STOP',200,223,393,133,'#e5bb64');
  });
  for(const [i,s] of ['Drop-off point','Life Sciences  →','←  West Derby Street','Car Park 18','School of Biosciences  →'].entries()){
    draw(s,362,605+i*54,420,50,w=>{
      fill(0,0,w,50,i?blue:'#305438');type(s,w/2,37,w-22,32,paper);
    });
  }
  draw('cycles',791,357,222,294,w=>{
    fill(0,0,w,294,'#387a70');fill(14,18,192,69,lemon);type('Cycle parking',111,64,180,26,ink);
    for(const x of [54,162]){
      g.beginPath();g.arc(x,183,38,0,2*pi);g.lineWidth=6;g.strokeStyle=paper;g.stroke();
      g.beginPath();g.moveTo(x,183);g.lineTo(109,126);g.lineTo(111,180);g.lineTo(x,183);g.stroke();
    }
    type('University of Liverpool',111,268,198,19,paper);
  });
  draw('notice',798,661,210,166,w=>{
    fill(0,0,w,166,paper);fill(8,9,w-16,49,'#aa3535');
    type('WARNING',w/2,46,w-23,34,paper);type('No unauthorised',w/2,95,w-15,23,ink);type('access',w/2,134,w-20,25,ink);
  });
  draw('life',0,867,1018,147,w=>type('LIFE SCIENCES BUILDING',w/2,115,w-20,101,paper,'@px Georgia'));
  const sheet=new T.MeshLambertMaterial({map:mat.texture(g),alphaTest:.38,vertexColors:true,side:T.DoubleSide});
  return (name,x,y,z,w,h,c=0xffffff)=>solid(page,x,y,z,w,h,1,c,sheet,tiles[name]);
}

export function crownVerges(T,m,{obstacle,patch,segment,mark,height}){
  const {local,rod,post,box,mat,glass,sit,graphic}=m,r=rng(2851);
  // Street frames face the traffic. The west side has its own reversed
  // frame, keeping the stop flag at the leading end in both directions.
  function street(s,side,d,fn){
    const axis=line(kerb(s-side,side,d),kerb(s+side,side,d));
    local(...kerb(s,side,d),axis.angle,fn);
  }
  const leaf=mat.campus.shrub;
  const bush=new T.IcosahedronGeometry(1,0);
  function hedge(a,b,side,d,h,w,colour){
    for(let t=a;t<b;t+=2.7)segment(kerb(t,side,d),kerb(Math.min(t+2.7,b),side,d),len=>{
      box(0,.094,0,len+.014,.154,w+.11,0x514834);
      box(0,.12+h*.48,0,len+.035,h*.91,w,colour,leaf);
      for(let i=0;i<5;i++){
        const x=(i-2)*len/5;
        box(x,h+.038+r()*.065,0,len/5+.077,.146,w+.03+r()*.06,colour,leaf);
      }
      for(let j=0;j<10;j++){
        const x=len*(r()-.5),z=(r()-.5)*w;
        m.solid(bush,x,h+.09+r()*.06,z,.236+r()*.156,.136,.194+r()*.088,
          side<0?(j%2?0x526c3d:0x465c31):(j%2?0x91a54f:0x828d45));
      }
      obstacle(0,0,len,w,h+.1);
    });
  }
  for(const [a,b] of [[-97,-16],[-8.67,14.55],[19.28,30.8],[43.74,73.8]])
    hedge(a,b,-1,3.22,.897,1.08,0xb8c99e);
  for(const [a,b] of [[-84,-76],[-72,-56],[-53,-43.12],[-35.9,-28.63],[-26.61,-16],[-14.51,1.62]])
    hedge(a,b,1,2.96,.59,.84,0xf3e395);
  // Low planting behind the trunks separates the lot from the footpath.
  for(const s of [3,12,21,29,47,54,63]){
    // Ivy climbs the lower trunks on the edge of the west car park.
    const i=[-93,-81,-71,-57,-46,-33,-23,-5,3,12,21,29,47,54,63].indexOf(s);
    street(s,-1,3.81+.54*Math.cos(i*3.71),()=>{
      for(let j=0;j<14;j++){
        const a=2.4*j+s;
        m.solid(bush,1.33*Math.sin(a),.39+.16*Math.cos(4*a),-.44+.755*Math.cos(a),
          .715,.42+.055*Math.sin(a),.655,j%2?0xa1b98c:0x92ad84,leaf);
      }
      for(let k=0;k<12;k++){
        const a=k*.68+s;
        m.solid(bush,Math.sin(a)*.259,.34+k*.361,.255*Math.cos(a),.345,.46,.343,0x849d69,leaf);
      }
    });
  }
  for(const stop of stops){
    const {s,side,name}=stop;
    street(s,side,2.81,()=>{
      const y=walkLift(s,side);
      // The waiting pad is set into the hedge. Keep the forward half
      // of the footway unobstructed, including the two open ends.
      patch(rect(-3.39,3.39,-1.24,1.59),y+.005,0xc6abaa,.313);
      for(const x of [-2.46,-.84,.84,2.46]){
        box(x,y+1.19,-.61,.072,2.38,.081,iron);
        box(x,y+2.328,.035,.064,.069,1.37,iron);
        box(x,y+.115,-.61,.107,.23,.111,grey);
        obstacle(x,-.61,.091,.09,y+2.4);
      }
      for(const x of [-2.46,2.46]){
        box(x,y+1.19,.594,.071,2.373,.073,iron);
        local(x,0,x>0?pi/2:-pi/2,()=>glass(0,y+1.27,0,1.19,2.14,0xa2bbbf));
        obstacle(x,0,.09,1.22,y+2.4);
      }
      box(0,y+2.392,0,5.27,.093,1.52,0x899398);
      for(const z of [-.763,.763]){
        box(0,y+2.38,z,5.35,.144,.085,gold);
        rod(-2.676,y+2.38,z,2.676,y+2.38,z,.077,gold);
      }
      for(const x of [-2.644,2.644])box(x,y+2.386,0,.103,.143,1.55,gold);
      for(const x of [-1.65,0,1.65])glass(x,y+1.243,-.619,1.62,2.16,0xb5c9ce);
      for(const h of [.165,1.043,2.244])box(0,y+h,-.588,4.96,.067,.053,h===1.043?gold:iron);
      box(0,y+.475,-.215,2.83,.102,.443,gold);
      for(const x of [-1.32,0,1.32])box(x,y+.248,-.208,.111,.469,.322,iron);
      sit(0,height(0,-.21)+y+.526,-.21,2.8);
      obstacle(0,-.297,4.97,.76,y+1.16);
      box(-2.38,y+2.68,.49,.058,.68,.061,iron);
      graphic(name,-2.378,y+2.881,.558,.581,.791);
      graphic('times',-1.66,y+1.589,-.521,.72,1.009);
      box(-2.68,y+.351,-.526,.187,.7,.15,grey);
    });
    street(s+side*2.45,side,-1.35,()=>{
      // The words read in the direction of travel.
      m.matrix.multiply(new T.Matrix4().makeRotationY(-pi/2).multiply(new T.Matrix4().makeRotationX(-pi/2)));
      graphic('bus',0,0,.056,1.83,4.13);
    });
  }
  street(8.94,-1,2.89,()=>{
    post(0,1.488,0,.063,2.944,steel);
    for(const [i,text] of ['Drop-off point','Life Sciences  →','←  West Derby Street'].entries()){
      const x=i===1?.72:i===2?-.71:0,y=2.99-i*.267;
      box(x,y,0,1.59,.25,.083,navy);
      graphic(text,x,y,.048,1.58,.246);
    }
    obstacle(0,0,.14,.14,3.11);
  });
  for(const s of [31,44,71.6])street(s,-1,3.59,()=>{
    for(const x of [-.5,.5])post(x,.842,0,.036,1.676,steel);
    box(0,1.386,0,1.21,.84,.114,navy);
    graphic('Car Park 18',0,1.469,.066,1.15,.18);
  });
  for(const [s,d] of wellTrees){
    street(s,1,d,()=>{
      patch(rect(-.676,.676,-.676,.676),.062,0x63523d,.33);
      for(const k of [-1,1]){
        box(.671*k,.072,0,.067,.065,1.42,steel);box(0,.072,.671*k,1.347,.065,.067,steel);
      }
    });
  }
  for(const [s,side] of [[-70,-1],[-36,-1],[-5,1],[15.35,1],[26,-1],[52,-1],[78,1],[106,-1]]){
    street(s,side,s===15.35?-1.81:-1.22,()=>{
      box(0,.047,0,.713,.012,.66,0x414346);
      box(0,.055,0,.659,.008,.607,0x575459);
      for(let j=-3;j<=3;j++)box(j*.086,.061,0,.018,.005,.56,grey);
    });
  }
  // Guard rail along the white tiled IT Services return.
  for(let j=0;j<5;j++)segment(kerb(81+j*2.91,-1,2.95),kerb(83.91+j*2.91,-1,2.95),w=>{
    for(const x of [-w/2,w/2])post(x,.56,0,.033,1.067,iron);
    for(const y of [.46,1.03])box(0,y,0,w,.047,.048,iron);
    obstacle(0,0,w,.071,1.065);
  });
  entrance(m,{street,patch,obstacle,segment,mark,height});
}

function entrance(m,{street,patch,obstacle,segment,mark,height}){
  const {local,post,rod,box,graphic}=m;
  const facet=(a,b,w,h,c)=>segment(a,b,l=>box(0,h/2,0,l+.017,h,w,c));
  for(const [j,run] of returns.entries()){
    const side=j?-1:1;
    for(let i=1;i<run.length;i++){
      const a=run[i-1],b=run[i],f=line(a,b);
      facet(a,b,.205,[0,.109,.062,.058,.058,.089,.132,.082][i],0xb4b1ac);
      for(const d of [.205,.392])mark(f.xy(-.02,side*d),f.xy(f.len+.02,side*d),.082,0xe6ba61,.061);
    }
    const s=j?27.5:5.9;
    // The curved side returns dip across the walking line and ramp
    // back to the court at the ends of the barrier arms.
    street(s,1,0,()=>{
      const profile=[[0,0,.047],[.26,1.01,.047],[.60,1.92,.047],[1.26,2.61,.048],
        [2.18,3.08,.048],[3.45,3.32,.108],[6.65,3.4,.126],[9.8,3.46,.041]];
      for(let i=1;i<profile.length;i++){
        const [d,u,h]=profile[i-1],[D,U,H]=profile[i];
        const outer=-side*2.45;
        patch([[outer,-d],[u*side,-d],[U*side,-D],[outer,-D]],
          (z,x)=>{
            const t=(-z-d)/(D-d),v=h+t*(H-h);
            const away=Math.max(0,-side*x);
            const outerHeight=.036+.124*Math.min(1,away/1.54)*Math.min(1,Math.max(0,(3.84+z)/1.52));
            return v+(outerHeight-v)*Math.min(1,away/2.45);
          },0xdcdad4,.196);
      }
      // Flush tactile blister paving at the crossing, clear of the drain.
      const x=side*1.178;
      box(x,.065,-1.56,1.31,.023,1.07,0xc6a575);
      for(let a=-5;a<=5;a++)for(let b=-4;b<=4;b++)box(x+a*.109,.082,-1.56+b*.111,.038,.012,.038,0xe2c698);
    });
    const start=j?18.52:5.9,end=j?27.5:15.12;
    segment(kerb(start),kerb(end),l=>{
      box(0,.054,0,l,.025,.204,iron);
      for(let i=.046;i<l;i+=.083)box(i-l/2,.071,0,.022,.016,.187,grey);
    });
  }
  const {a,b,end}=island;
  street((a+b)/2,1,0,()=>{
    const w=(b-a)/2;
    // Full-height nose, dished sides at the pedestrian crossing and a
    // shallow ramp back down to the court at the rear of the refuge.
    const rows=[[0,w-.28,.163],[.136,w-.058,.163],[.337,w,.153],[1.12,w,.053],
      [1.62,w,.053],[2.533,w,.163],[end-1.47,w,.163],[end,w,.049]];
    facet([-w+.28,0],[w-.28,0],.149,.167,0xc1c1b9);
    for(let i=1;i<rows.length;i++){
      const [d,u,h]=rows[i-1],[D,U,H]=rows[i];
      patch([[-u,-d],[u,-d],[U,-D],[-U,-D]],z=>h+(H-h)*(-z-d)/(D-d),0xd2d0c7,.34);
      // Continue the stone edging through the sloping kerb returns.
      const parts=Math.ceil(Math.abs(H-h)/.018)||1;
      for(const k of [-1,1])for(let j=0;j<parts;j++){
        const pt=t=>[k*(u+t*(U-u)),-d-t*(D-d)];
        facet(pt(j/parts),pt((j+1)/parts),.146,h+.005+(H-h)*(j+.5)/parts,0xbabbb5);
      }
    }
    for(const x of [-.069,.069])box(x,.169,-4.946,.135,.013,4.707,0xaaa9a3);
    rod(-1.15,.129,-.43,-1.274,1.069,-.43,.043,iron);
    for(const x of [.61,1.312])post(x,.647,-2.71,.034,.98,steel);
    rod(.61,1.129,-2.71,1.312,1.129,-2.71,.034,steel);
    obstacle(.956,-2.71,.77,.077,1.15);
    obstacle(-1.2,-.43,.127,.092,1.1);
    for(const [j,{s,d,tip}] of gates.entries()){
      const side=j?1:-1,x=s-(a+b)/2,len=Math.abs(s-tip);
      box(x,.731,-d,.478,1.147,.522,0x4e5660);
      box(x,1.34,-d,.498,.08,.547,0x8c9093);
      box(x,1.068,-d+.273,.329,.18,.044,iron);
      box(x,1.086,-d+.301,.112,.034,.013,0xace495);
      obstacle(x,-d,.49,.53,1.38);
      const base=height(x,-d);
      local(x,-d,side===1?0:pi,()=>m.barrierArm(base+1.125,len,base,box=>{
        box(len/2,0,0,len,.105,.09,white);
        for(let k=.42;k<len-.19;k+=.68)box(k,.001,0,.366,.054,.099,0xc3493c);
      }));
      const u=x-side*.306,z=-d+(j?1.68:-1.68);
      box(u,.719,z,.156,1.159,.145,0x787768);
      box(u,1.31,z,.239,.319,.239,iron);
      box(u,1.333,z+side*.125,.169,.206,.017,steel);
      box(u,1.336,z+side*.139,.136,.07,.014,0x162e36);
      obstacle(u,z,.22,.23,1.47);
    }
  });
  street(8.49,1,5.61,()=>local(0,0,-.276,()=>{
    box(0,1.446,0,1.224,2.744,.151,navy);
    graphic('duncan',0,1.477,.083,1.225,2.682);
    box(0,.104,0,1.246,.154,.181,iron);
    obstacle(0,0,1.23,.16,2.84);
  }));
  for(const s of [-.52,.84,1.89,5.11,7.96,25.66,29.5,32,34.26,37.45]){
    street(s,1,s<6?4.75:3.08,()=>{
      post(0,.46,0,.063,.817,s<6?0x766252:grey);
      post(0,.827,0,.064,.057,s<6?0xdbbf80:steel);
      obstacle(0,0,.13,.13,.86);
    });
  }
  street(32,1,8.48,()=>{
    box(0,.429,0,6.43,.739,.934,0x829446,m.mat.campus.shrub);
    obstacle(0,0,6.43,.934,.81);
  });
}
