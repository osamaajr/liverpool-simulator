// The roof ridges step down towards Brownlow Street. The large, lower
// windows along the lane are below the level of the entrance to Whelan.
import {line} from './exterior.js';

export function engineeringRanges(m,brick,{sash,hip,pitch,gable,fence}){
  const {box,post,rod,slab,orient,local,label,obstacle}=m;
  const clay=0x9f513e,red=0x965344,brown=0x7f4b40,dark=0x292c30,
    sill=0xb2816b,stone=0xbdae9a,cream=0xe1dfcf,steel=0x848889,slate=0x454b50;
  const lane=[[-111.5,-2.9],[-76.65,-3.4],[-48.8,-3.8],[-33.23,-4.85],[-20.5,-5.7]];
  const south=[[-110.2,3.3],[-79.8,14.1],[-58.3,13]];
  const high=[lane[1],lane[2],lane[3],[-31.98,7.82],[-47.93,8.91],[-58.3,9],south[2],south[1]];
  slab(high,17.76,6.32,brown);
  function loading(x,w){
    box(x,1.998,.096,w+.46,3.99,.28,clay);
    box(x,1.89,.24,w,3.74,.086,dark);
    for(let i=0;i<25;i++)box(x,.128+i*.145,.286,w-.08,.126,.052,0x515c60);
    box(x,3.81,.324,w+.17,.29,.31,steel);
    box(x,4.23,.33,1.17,.18,.34,dark);
    box(x,4.174,.49,1.03,.101,.09,cream);
    for(const s of [-1,1]){
      const u=x+s*(w/2+.31);
      post(u,.528,.687,.08,1.051,dark);
      for(const y of [.52,.862])post(u,y,.687,.083,.185,0xd4ac48);
      obstacle(u,.687,.18,.18,1.05);
    }
  }
  function elevation(a,b,n,tall,door=-1,basement=false){
    const f=line(a,b),w=f.len,p=w/n,H=tall?17.73:11.49;
    orient(f);
    box(w/2,H/2,-.041,w,H,.116,brown,brick);
    box(w/2,.373,.033,w,.75,.136,0x593f38,brick);
    for(const y of [1.73,6.51,H-.32])box(w/2,y,.061,w,.137,.234,clay);
    box(w/2,H-.043,.021,w+.06,.178,.49,slate);
    for(let i=0;i<n;i++){
      const x=p*(i+.5),u=x-p/2;
      box(u,H/2,.061,.341,H,.214,red,brick);
      if(i%3===0){
        post(u,H/2,.27,.068,H,dark);
        for(let j=1;j<H;j+=3.38)post(u,j,.27,.089,.132,steel);
      }
      if(i===door)loading(x,3.23);
      else{
        const width=p*(basement?.58:.683);
        sash(x,.974,.042,width,.873,3,1,brown,cream);
        if((i+1)%3===0){
          box(x,.953,.248,width+.059,.96,.085,dark);
          for(let j=0;j<8;j++)box(x,.553+j*.115,.31,width,.041,.083,slate);
        }
        sash(x,4.08,.046,width,3.56,3,4,sill,cream);
        box(x,5.29,.254,width+.22,.141,.151,stone);
        if(basement)for(const s of [-1,1])box(x+s*width/6,4.09,.254,.13,3.63,.178,sill);
      }
      sash(x,9.012,.042,p*.684,3.47,3,4,clay,cream);
      if(tall){
        sash(x,14.48,.042,p*.7,4.47,3,5,sill,cream);
        box(x,15.59,.233,p*.706,.127,.187,stone);
        box(x,11.89,.115,p,.174,.308,clay);
      }
    }
  }
  elevation(lane[1],lane[0],8,false,1);
  elevation(lane[2],lane[1],7,true,-1,true);
  elevation(lane[3],lane[2],4,true,-1,true);
  elevation(lane[4],lane[3],3,false);
  elevation(south[0],south[1],7,false,3);
  elevation(south[1],south[2],5,true);
  elevation(lane[0],south[0],1,false);
  // Blank gable and shorter returns above the lower roofs.
  for(const i of [2,3,4,5,7]){
    const f=line(high[(i+1)%high.length],high[i]);
    orient(f);
    box(f.len/2,14.58,-.048,f.len,6.31,.142,brown,brick);
    box(f.len/2,17.72,0,f.len+.12,.205,.34,slate);
    if(i===3||i===4)for(let j=0;j<3;j++)sash((j+.5)*f.len/3,14.48,.042,2.38,3.79,3,4,sill,cream);
  }
  // Paired roofs with a central valley. The lanterns sit over level wells
  // within the slopes. Lower workshops have a broad, shallow roof.
  orient(line(lane[2],lane[1]));
  for(const x of [9.45,18.64]){
    local(x,-.04,Math.PI/2,()=>hip(0,9.22,17.32,9.22,17.84,3.09,4.37));
    for(const d of [-5.34,-11.41]){
      const u=x+4.58;
      box(u,20.57,d,3.46,1.051,3.15,0x81817c);
      box(u,21.1,d,3.54,.102,3.21,0xaeb9bc);
      for(let j=-2;j<=2;j++)box(u+j*.815,21.199,d,.08,.113,3.22,cream);
      box(u,21.22,d,3.5,.093,.074,cream);
    }
  }
  hip(.01,.084,9.45,12.45,17.816,2.98,3.48);
  orient(line(lane[3],lane[2]));
  hip(-.062,.074,15.82,12.83,17.85,3.58,3.94);
  for(let i=0;i<3;i++){
    const x=2.1+i*5.31;
    gable(x,17.77,3.42,2.48,.149,4.48);
    sash(x,18.439,.182,1.63,.89,3,1,clay,cream);
  }
  m.matrix.identity();
  slab([lane[0],lane[1],south[1],south[0]],11.64,.19,slate);
  orient(line(lane[1],lane[0]));
  for(let j=0;j<6;j++){
    const x=2.72+j*5.38,z=-4.69+j*.21;
    box(x,11.87,z,2.65,.46,3.44,steel);
    const apex=[x,12.639,z];
    for(let t=0;t<4;t++){
      const v=i=>[x+[-1.25,1.25,1.25,-1.25][i%4],12.081,z+[-1.63,-1.63,1.63,1.63][i%4]];
      pitch(v(t),v(t+1),apex,null,0xb2c4cd);
      rod(...v(t),...apex,.052,cream);
    }
  }
  for(const i of [7.7,10.2,12.7]){
    box(i,12.33,-9.43,2.18,1.43,2.07,steel);
    post(i,13.08,-9.43,.84,.127,dark);
    for(let j=-3;j<=3;j++)box(i+j*.214,13.164,-9.43,.046,.047,1.56,steel);
    rod(i,12.12,-8.42,i,12.12,-7.57,.134,stone);
  }
  // Basement guard rails and permit plates run behind the parking row.
  const e=line(lane[2],lane[1]);
  fence(e.xy(-5.71,1.015),e.xy(12.41,1.015),1.34);
  orient(e);
  for(const x of [-3.53,1.25,7.29]){
    box(x,1.19,1.081,.639,.445,.048,0x274375);
    label('Permit holders',x,1.265,1.119,.568,.107,cream,false);
    label('only',x,1.111,1.119,.159,.094,cream,false);
  }
  m.matrix.identity();
  m.finish('Engineering Lane · stepped laboratory ranges and rooflights');
}
