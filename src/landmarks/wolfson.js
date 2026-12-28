import {line} from './exterior.js';
import {road,carPark} from './pembroke-plan.js';

const pi=Math.PI,black=0x1b2024,metal=0x7b8789,light=0xc4c8c6,white=0xecebe5;
const tones=[0xbfc1bf,0xa2a4a4,0xc6c8c5,0xa9abaa,0xbbbdbf,0xaaaeb1];
export function wolfson(m,{art},record,heightAt){
  const {matrix,orient,box,face,glass,rod,post,slab,obstacle,finish}=m;
  const r=record.rings[0],front=line(r[0],r[7]),h=11.53,base=heightAt(...front.xy(18.8,0));
  const place=f=>{orient(f);matrix.elements[13]=base};
  // Bring the straight cassette runs tangentially into the Anson Street
  // return. The three surveyed vertices remain on the curve.
  const corner=[];
  for(let i=0;i<2;i++){
    const p=r[i],q=r[i+1],len=line(p,q).len;
    const a=line(i?r[0]:r[7],q),b=line(p,r[i+2]);
    for(let j=0;j<5;j++){
      const t=j/5,s=1-t;
      corner.push(p.map((v,k)=>v*s*s*(1+2*t)+q[k]*t*t*(3-2*t)
        +len*s*t*(s*(q[k]-(i?r[0]:r[7])[k])/a.len-t*(r[i+2][k]-v)/b.len)));
    }
  }
  const outline=[...corner,...r.slice(2)];
  record.rings=[outline];record.top=base+h;
  matrix.identity().setPosition(0,base,0);
  slab(outline,h-.15,h+1.1,0x3c4145);
  slab(outline,h,.17,0xb7bab7);
  // Seams on the long roof stop at the glazed run above reception.
  place(front);
  for(let i=1;i<41;i++){
    const x=i*1.213;
    if(x<17.23||x>20.3)box(x,h+.021,-7.04,.042,.054,13.95,0x939b9c);
  }
  box(front.len/2,h+.026,-.086,front.len,.113,.214,light);
  const wing=line(r[4],r[5]);
  place(wing);
  box(wing.len/2,h+.103,2.167,wing.len-2,.242,2.41,metal);
  for(let j=0;j<13;j++){
    const step=(wing.len-2.14)/13;
    box(1.07+(j+.5)*step,h+.234,2.167,step-.079,.066,2.184,0x66828b);
  }
  box(wing.len/2,h+.272,2.167,wing.len-2,.068,.086,light);
  function panel(a,b,low,high,c,z=.213){
    const w=b-a;
    box((a+b)/2,(low+high)/2,z-.122,w-.012,high-low,.244,c);
    for(let i=1;i<21;i++){
      const y=h*i/21;
      if(y>low&&y<high)box((a+b)/2,y,z+.003,w,.013,.013,z>.4?0x101317:0x8c8c8b);
    }
  }
  function window(x,w,low,high,waist=true){
    const y=(low+high)/2;
    box(x,y,.026,w,high-low,.128,black);
    if(waist)box(x,y-.937,.101,w-.101,1.128,.027,0x91b8ae);
    if(waist){
      box(x,y+1.28,.106,w-.125,1.664,.021,0x445460);
      for(let j=0;j<4;j++)box(x,y-2.134+j*.126,.114,w-.141,.055,.036,0x51595b);
    }else box(x,y+.56,.104,w-.112,.995,.019,0x778384);
    glass(x,y,.122,w-.081,high-low-.109,0x8db7b8);
    if(waist)for(const v of [-1.55,-.332,.428])box(x,y+v,.154,w,.093,.043,black);
  }
  function bay(a,b,i,options={}){
    const w=b-a,x=(a+b)/2,c=options.dark?0x1f2126:tones[i%6],z=options.dark?.42:.22;
    const gap=options.blank?0:options.wide?w*.54:w*.344;
    if(!options.blank){
      window(x,gap,4.713,9.336);
      panel(x-gap/2,x+gap/2,2.518,4.713,c,z);
      panel(x-gap/2,x+gap/2,9.336,h,c,z);
    }
    for(const k of [-1,1]){
      panel(x+(k<0?-w:gap)/2,x+(k<0?-gap:w)/2,2.518,h,c,z);
    }
    window(x,w,-.154,2.517,false);
    box(x,1.202,.136,.06,2.665,.074,black);
    if(!options.open)panel(a,a+.677,-.704,2.522,c,z);
    if(options.poster)face(x,1.44,.171,w*.39,1.812,art[options.poster]);
  }
  place(front);
  const spans=[0,2.91,5.59,8.17,10.62,13.12,15.49,17.37];
  for(let i=0;i<spans.length-1;i++)bay(spans[i],spans[i+1],i,{
    blank:i<2,wide:i===4||i===5,open:i===1||i===3||i===5,poster:i===3?'clinic0':i===5?'clinic1':null
  });
  face(3.482,3.417,.289,2.236,1.115,art.well);
  box(3.858,1.045,.148,1.102,2.634,.068,0x216467);
  face(3.848,1.178,.188,.827,1.701,art.clinic2);
  // Glass spine, two-leaf lobby and raised black logo bay to its right.
  const door=18.795;
  box(door,5.373,.035,2.85,11.81,.183,0x324348);
  for(let j=0;j<4;j++){
    const y=1.357+j*2.81;
    glass(door,y,.146,2.807,2.788,0xb9d7d9);
    if(j)box(door,y-.476,.136,2.65,.698,.016,0x64888b);
    for(const k of [-1,0,1])box(door+k*1.389,y,.186,.061,2.81,.099,black);
    box(door,y+1.238,.185,2.829,.121,.136,black);
  }
  for(const k of [-1,1]){
    box(door+k*.812,1.25,.241,.107,2.54,.134,black);
    post(door+k*.134,1.132,.318,.023,.624,light);
  }
  face(door-.121,1.046,.278,1.317,1.972,art.door);
  box(door+1.111,1.189,.243,.645,2.474,.073,white);
  face(door+1.111,1.319,.285,.587,2.014,art.directory);
  m.local(16.875,.264,0,()=>{
    rod(0,2.737,-.106,0,2.737,.056,.204,metal);
    rod(0,2.737,.056,0,2.737,.092,.181,0xfff0b2);
  });
  box(door,2.637,.325,2.922,.147,.744,black);
  box(door,h+.072,-6.03,2.79,.189,12.11,0x658286);
  for(let i=0;i<12;i++)box(door,h+.193,-i-1,2.91,.077,.081,metal);
  bay(20.22,22.553,2,{dark:true,blank:true,open:true});
  bay(22.553,25.36,1,{dark:true,wide:true,open:true});
  face(21.966,3.716,.455,3.07,1.699,art.wolf);
  for(let i=0;i<10;i++){
    const step=(front.len-25.36)/10;
    bay(25.36+i*step,25.36+(i+1)*step,i+2,{wide:i%3===0,open:i%2===1});
  }
  face(front.len-4.405,1.454,.183,7.063,1.986,art.result);
  box(front.len/2,-.26,.108,front.len,.551,.182,black);
  for(let i=0;i<10;i++){
    const f=line(outline[i+1],outline[i]);place(f);
    for(const [lo,hi] of [[-.611,2.518],[2.518,4.713],[4.713,9.336],[9.336,h]]){
      if(lo===4.713&&i%4<2||lo<0&&i%5!==2)window(f.len/2,f.len,lo,hi,lo>0);
      else panel(-.021,f.len+.021,lo,hi,tones[Math.floor(i/2)]);
    }
  }
  const side=line(r[3],r[2]);place(side);
  for(let i=0;i<8;i++)bay(i*side.len/8,(i+1)*side.len/8,i,{wide:i%2===0,open:i%2===1});
  for(const [a,b] of [[6,5],[5,4],[4,3],[7,6]]){
    const f=line(r[a],r[b]);place(f);
    box(f.len/2,h/2-.39,.003,f.len,h+.77,.112,a===7?0xdddcd5:0x8b6052);
    box(f.len/2,h,.045,f.len+.2,.106,.206,metal);
    if(a===7){
      for(let j=0;j<9;j++)box(j*f.len/9,h/2,.071,.034,h,.035,0xb7b6ad);
    }else{
      const count=Math.floor(f.len/3.1);
      for(let i=0;i<count;i++)window((i+.5)*f.len/count,1.31,4.713,9.336);
    }
  }
  finish('Wolfson Building · curved Anson Street corner and clinics');
  for(let i=0;i<17;i++){
    const u=-211.23+2.526*i;
    if(Math.abs(u+200)<1.17||Math.abs(u+207)<2.49)continue;
    const [x,z]=road(u,-6.174),y=heightAt(x,z);
    matrix.identity().setPosition(x,y,z);
    post(0,.365,0,.189,.792,0x817971);post(0,.776,0,.183,.046,0xaaa39a);
    obstacle(0,0,.361,.361,y+.8,y-.1);
  }
  const f=line(road(-166,-7.53),road(-166,-6.53));orient(f);
  const y=heightAt(...f.xy(0,0));matrix.elements[13]=y;
  box(0,1.326,0,1.271,2.643,.351,black);
  for(const k of [-1,1])m.local(0,k*.182,k>0?0:pi,()=>face(0,1.434,0,1.141,2.212,k>0?art.clinic2:art.clinic1));
  obstacle(0,0,1.271,.361,y+2.672,y-.1);
  finish('Wolfson Building · granite bollards and poster case',134);
}

export function tailors(m,{brick,art},heightAt){
  const {box,post,glass,face,local,matrix,obstacle,orient,profile,finish,rod}=m;
  const green=0x21503b,cream=0xe6d9b8,rust=0xb26e64;
  function place(u,d){
    const f=line(road(u,d),road(u+1,d)),y=heightAt(...f.xy(0,0));
    orient(f);matrix.elements[13]=y;return y;
  }
  function block(x,z,w,d,h){
    const y=matrix.elements[13];
    obstacle(x,z,w,d,y+h,y-.4);
  }
  // The former shop and the tailor flank a narrow gated alley.
  for(const [u,d,w,depth,eave,tailor] of [[-145.46,-9.68,4.37,10.47,10.38,false],[-139.31,-9.77,9.97,10.04,9.933,true]]){
    place(u,d);
    const x=w/2;
    box(x,eave/2-.187,-depth/2,w,eave+.374,depth,tailor?cream:0xd4cbb9);
    block(x,-depth/2,w,depth,eave+1.11);
    for(const y of [3.91,eave-.11,eave])box(x,y,.06,w+.13,.142,.257,y===3.91?white:0x968c7c);
    for(const k of [0,w])post(k,4.955,.19,.054,eave,black);
    // Slate roof slopes run across the ten-metre depth.
    local(0,0,-pi/2,()=>{
      profile([[-depth-.15,eave],[.067,eave],[-depth/2,eave+(tailor?1.42:.76)]],-w,w,0x555c61);
      for(let i=0;i<13;i++)box(-i*.383,eave+.036+i*(tailor?.107:.057),-w/2,.044,.038,w+.02,0x696c70);
    });
    for(const X of tailor?[1.971,7.981]:[x]){
      for(const y of [5.427,8.231]){
        const width=tailor?1.339:1.544;
        box(X,y,.041,width+.172,1.971,.114,tailor?green:0xb0a38e);
        box(X,y,.112,width,1.849,.058,tailor?0x272e2a:0xddd1b8);
        for(const v of [-1,1])box(X,y+v*1.01,.121,width+.437,v>0?.22:.129,.221,tailor?green:0xb9ae98);
        if(tailor){
          glass(X,y,.152,width,1.841);
          face(X,y,.167,1.033,1.811,art.suit);
          box(X,y+.5,.185,width,.047,.078,green);
        }else for(const k of [-1,0,1])box(X+k*.364,y,.148,.015,1.813,.03,0xcbbda5);
      }
    }
    box(x,1.76,.1,w,3.711,.231,tailor?green:rust);
    if(tailor){
      for(const X of [2.543,w-2.543]){
        face(X,1.282,.226,4.566,2.75,art.blind);
        for(const k of [-1,1])box(X+k*2.267,1.299,.239,.168,2.848,.151,green);
      }
      box(x,3.303,.177,w-.142,1.137,.323,white);
      face(x,3.303,.344,w-.163,1.132,art.monk);
      box(x,2.581,.244,w-.346,.276,.177,green);
      m.label('SATURDAY   10AM – 4PM',x,2.568,.36,3.448,.162,white,false);
      box(x,6.762,.084,1.482,4.529,.101,0xeee9d9);
      face(x,6.762,.139,1.481,4.518,art.vertical);
      // This advertisement is visible from the Daulby approach.
      local(w,-depth/2,pi/2,()=>{
        box(0,7.16,.167,8.727,4.271,.362,black);
        face(0,7.16,.37,8.517,4.083,art.shopSide);
        for(const k of [-1,1]){
          box(k*2.84,9.51,.221,.049,.59,.67,metal);
          box(k*2.84,9.767,.597,.648,.115,.235,black);
        }
        face(-2.42,3.441,.043,4.297,2.531,art.hire);
        box(1.94,2.46,.029,4.032,1.323,.058,white);
        m.label('CAR PARK',1.94,2.708,.079,3.55,.496,0xb95142,false);
        m.label('AVAILABLE',1.94,2.11,.079,3.394,.437,0xb95142,false);
        post(4.126,4.97,.088,.063,10,black);
      });
      box(3.97,2.631,-11.876,7.94,5.712,3.741,0x905949,brick);
      block(3.97,-11.876,7.94,3.741,5.58);
      box(3.97,5.52,-11.876,8.084,.21,3.886,0x6b6661);
      box(1.04,10.782,-7.28,.689,2.502,.877,0x9c634a,brick);
      box(1.04,12.013,-7.28,.826,.179,.986,0xa38d78);
    }else{
      box(x,3.336,.212,w-.214,1.015,.138,0xd4c9ad);
      box(x,1.301,.223,w-.446,2.878,.127,0x848480);
      for(let j=0;j<33;j++)box(x,.022+j*.081,.297,w-.483,.018,.029,0x615f58);
      for(let j=0;j<12;j++){
        const z=t=>3.926-.313*Math.sin(pi*t/12);
        rod(j*w/12,z(j),.363,(j+1)*w/12,z(j+1),.363,.025,black);
      }
      local(0,0,-pi/2,()=>{
        box(-depth/2,4.972,.068,depth,10.508,.169,0x905645,brick);
        for(let i=0;i<5;i++){
          box(-i*2.219-.87,2.071,.171,.536,4.376,.37,0x854732,brick);
          box(-i*2.219-.87,4.292,.182,.613,.132,.496,0x766459);
        }
        for(let j=0;j<23;j++)box(-.67-(j*3.369)%9.21,5.09+(j*5.45)%4.627,.162,.63+j%4*.19,.297,.04,0x754438,brick);
      });
    }
  }
  place(-140.2,-10.16);
  box(0,1.085,0,1.842,2.39,.14,0x215556);block(0,0,1.84,.14,2.31);
  for(let i=0;i<12;i++)box(i*.147-.846,1.094,.086,.025,2.224,.032,0x326965);
  finish('Pembroke Place · John E. Monk and neighbouring shop');

  // Step the coping with the fall towards Anson Street. Leave the service
  // aisle and the opening beside the fenced yard clear.
  for(const [a,b,d] of [[-210.94,-159.31,-41.37],[-159.31,-89.46,-26.99]]){
    const n=Math.ceil((b-a)/2.45),step=(b-a)/n;
    for(let i=0;i<n;i++){
      place(a+(i+.5)*step,d);
      box(0,.377,0,step+.012,1.039,.234,0x894c3e,brick);
      box(0,.927,0,step+.014,.099,.289,0x989087);
      if(!(i%2))box(-step/2,.467,0,.376,1.132,.374,0x824733,brick);
      block(0,0,step,.305,.984);
    }
  }
  for(const [u,d] of [[-209.74,-27.02],[-209.74,-28.56],[-143.58,-21.12],[-142.09,-21.12]]){
    place(u,d);
    box(0,.646,0,1.244,1.02,.987,0x364749);
    box(0,1.178,0,1.34,.126,1.064,green);
    for(const x of [-.456,.456])for(const z of [-.363,.363])post(x,.123,z,.082,.18,black);
    block(0,0,1.31,1.04,1.247);
  }
  finish('Pembroke Place · Wolfson yard and rear service wall',153);

  for(let j=0;j<8;j++){
    const step=16.53/8;
    place(-162.05+j*step,-9.716);
    face(step/2,1.047,0,step,2.142,art.mesh);
    post(0,1.063,0,.054,2.263,green);
    for(const y of [.067,1.063,2.132])box(step/2,y,0,step,.052,.065,green);
    block(step/2,0,step,.093,2.23);
  }
  for(const d of [-20.72,-21.99]){
    place(-146.35,d);
    box(0,.564,0,.919,1.063,1.126,0x4a5456);box(0,1.138,0,.983,.141,1.184,black);
    block(0,0,1,1.169,1.26);
  }
  for(let u=-119.76;u< -91.62;u+=2.262){
    place(u,-9.647);
    post(0,.476,0,.081,.986,black);post(0,.869,0,.082,.062,light);
    block(0,0,.164,.164,1);
  }
  place(carPark,-17.87);
  box(0,.103,0,.786,.236,7.881,0xb1aca3);
  block(0,0,.786,7.898,.23);
  for(const k of [-1,1]){
    const z=k*1.341;
    box(k*.172,.782,z,.373,1.259,.508,0xece4d6);
    box(k*.172,1.302,z,.381,.262,.518,0xca3732);
    block(k*.172,z,.381,.518,1.433);
    local(k*.243,z,k>0?0:pi,()=>m.barrierArm(1.063,2.759,matrix.elements[13]-.4,box=>{
      box(1.379,0,0,2.759,.112,.089,white);
      for(let i=0;i<6;i++)box(i*.45+.209,0,0,.188,.116,.098,0xd73935);
    }));
    const Z=z-k*1.944;
    box(k*.261,1.091,Z,.335,1.965,.584,0x2b4561);
    box(k*.434,1.438,Z,.038,.554,.383,0x151a1c);
    block(k*.21,Z,.419,.598,2.119);
  }
  place(carPark+3.706,-11.596);
  for(const k of [-1,1])post(k*.659,1.35,0,.045,2.775,metal);
  box(0,2.58,0,2.028,1.421,.095,white);face(0,2.58,.054,1.961,1.363,art.carPark);
  block(0,0,1.411,.122,3.34);
  finish('Pembroke Place · forecourt barriers, ticket readers and mesh fence',137);
}
