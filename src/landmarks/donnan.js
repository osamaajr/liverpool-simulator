import {line} from './exterior.js';
import {labs,front} from './donnan-plan.js';

const iron=0x262b2b,cream=0xe1ded0,zinc=0xa6acac,steel=0x808689,black=0x1b2126,
  brick=0xb4573d,blue=0x153361,reveal=0x5b4b43,concrete=0xbab5a5;
const glass=[0x637278,0x394952,0x566469,0x848a88,0x525f63,0x7e8882,0x394446];

// The public entrance is around the other side. On Grove Street the
// pavement follows the rails, then passes the blind end of the tower.
export function donnan(T,m,mat){
  const {box,local,glass:light,rod,slab,solid,overhang,obstacle,finish}=m;
  const {brick:masonry}=mat;
  const circle=new T.CylinderGeometry(1,1,1,10);
  const along=(a,b,fn)=>{const f=line(a,b);local(...a,f.angle,()=>fn(f.len))};
  const tube=(x,y,z,r,h,c)=>solid(circle,x,y,z,r,h,r,c);
  function vent(x,y,z,w,h){
    box(x,y,z,w,h,.13,black);
    const n=Math.ceil(h/.137);
    for(let i=0;i<n;i++)box(x,y+h*((i+.5)/n-.5),z+.088,w,.041,.088,0x44494a);
    for(const s of [-1,1])box(x+s*w*.488,y,z+.092,.052,h,.071,iron);
  }
  function drain(x,z,h,col=iron,r=.064){
    tube(x,h*.495,z,r,h*.99,col);
    for(let y=.73;y<h;y+=3.85)box(x,y,z-.036,r*2.6,.081,r*3.5,steel);
    rod(x,.17,z,x,.081,z+.146,r,col);
  }
  function windowBay(x,y,z,w,h,n,i,modern=false){
    const frame=modern?0xeae8df:0xb9bdb9;
    box(x,y,z+.014,w+.17,h+.135,.075,reveal);
    const dx=w/n;
    for(let k=0;k<n;k++){
      const a=x-w/2+dx*(k+.5),j=(i+k*3)%glass.length;
      box(a,y,z+.061,dx,h,.032,glass[j]);
      light(a,y,z+.088,dx-.035,h,0xb9cdd1);
      if((i+2*k)%6===1){
        const drop=h*(.28+.109*(i%5));
        box(a,y+(h-drop)/2,z+.097,dx-.044,drop,.009,0xb2b2a5);
        for(let l=1;l<7;l++)box(a,y+h/2-drop*l/7,z+.105,dx-.054,.015,.009,0x949585);
      }
    }
    for(let k=0;k<=n;k++)box(x-w/2+dx*k,y,z+.128,.066,h+.054,.097,frame);
    for(const a of [-.5,.034,.5])box(x,y+h*a,z+.129,w+.082,.064,.102,frame);
    if(w>1.9)box(x-w*.341,y-h*.23,z+.127,.046,.51*h,.095,frame);
    box(x,y-h*.5-.084,z+.117,w+.25,.112,.382,concrete);
    box(x,y+h*.5+.068,z+.094,w+.229,.119,.281,concrete);
    for(const s of [-1,1])box(x+s*(w*.5+.095),y,z+.094,.107,h+.023,.287,modern?cream:concrete);
    overhang(x,y+h*.5,z+.177,w,.38);
  }
  function wall(ring,h,colour){
    slab(ring,h-.249,.31,0x686969);
    ring.forEach((b,i)=>along(ring[(i+1)%ring.length],b,w=>{
      box(w*.5,h/2-.12,-.162,w+.01,h,.316,colour,masonry);
      box(w*.5,.24,.017,w,.48,.055,0x69463c,masonry);
      box(w*.5,h-.121,-.111,w+.085,.146,.475,concrete);
      box(w*.5,h-.027,-.104,w+.089,.058,.496,steel);
    }));
  }
  for(const [i,{ring,h}] of labs.entries())wall(ring,h,i===1?0xb45540:brick);
  const [wing,tower,west]=labs;
  // A pair of sunken strips enclosed by capped walls with a thin upper rail.
  function well(a,b,n){
    const w=b-a,x=a+w/2;
    box(x,.051,-1.36,w,.076,2.73,0x484237);
    box(x,.349,-.159,w,.762,.334,0x774739,masonry);
    box(x,.764,-.132,w+.055,.126,.42,concrete);
    for(const y of [.95,1.939,2.048])box(x,y,-.084,w,.041,.047,iron);
    for(let i=0;i<=Math.ceil(w/.14);i++){
      const t=a+w*i/Math.ceil(w/.14),s=i%13===0;
      box(t,1.419,-.085,s?.06:.021,s?1.256:1.065,s?.068:.026,iron);
    }
    obstacle(x,-.14,w,.39,2.09);
    const left=a+(a<20?2.4:.336),pitch=(b-.39-left)/n;
    for(let j=0;j<n;j++){
      const c=left+(j+.5)*pitch;
      for(let k=0;k<3;k++){
        const y=2.285+k*4.155,seed=j+4*k;
        if(k===0&&j===0&&a<20)vent(c,y,-2.71,pitch-.61,2.51);
        else windowBay(c,y,-2.77,pitch-.636,2.563,2,seed,k===2||j>=n-3);
        if(k===0&&j%4===2)vent(c+.47,y+.71,-2.527,.912,.78);
      }
    }
    if(a<20){
      for(const h of [6.44,10.6])windowBay(a+1.25,h,-2.77,.742,2.41,1,3);
      const t=b-4.96;
      rod(t,2.4,-2.61,t,2.4,-1.97,.231,zinc);
      rod(t,2.4,-1.97,t,2.74,-1.64,.233,zinc);
      tube(t,3.33,-1.64,.234,1.23,zinc);
      tube(t,3.94,-1.64,.268,.131,steel);
    }
    for(const u of [a+.32,b-.27])drain(u,-2.556,13.5);
  }
  local(...front.xy(0,0),front.angle,()=>{
    well(15.72,50.3,10);well(65.6,94,9);
    for(let j=0;j<4;j++){
      const x=92.87+j*.258;
      drain(x,-2.06,14.9,j===0?iron:zinc,.102);
      rod(x,14.76,-2.06,x,14.76,-3.57,.106,zinc);
    }
    // Open slots on the upper landing. Build deep projecting piers and
    // a recessed inner wall instead of painting rectangles over the brick.
    const x=57.95,w=15.3;
    box(x,8.22,.029,w,.194,.291,concrete);
    for(let j=0;j<5;j++){
      const c=x+(j-2)*2.924;
      box(c,10.76,.021,2.53,4.69,.082,0x443b34);
      box(c,10.15,.079,1.79,3.33,.064,0xa8a9a0);
      windowBay(c,10.42,.094,1.597,2.269,2,6,true);
      for(const a of [-1,1])box(c+a*1.277,10.717,.206,.273,4.684,.5,brick,masonry);
      box(c,12.927,.177,2.8,.346,.545,0x9b9e93);
      for(const y of [8.71,9.07,9.439])box(c,y,.42,2.64,.043,.058,iron);
      for(const s of [-1,1])box(c+s*.934,8.92,.42,.043,1.13,.06,iron);
      box(c,2.24,.034,2.343,2.648,.079,0x744738,masonry);
      for(let k=0;k<18;k++)box(c+(k-8.5)*.126,2.23,.094,.071,2.65,.109,brick,masonry);
    }
    for(const [u,s] of [[50.3,-1],[65.6,1]])local(u,-1.42,-s*Math.PI/2,()=>{
      for(const y of [2.03,6.63,10.69])vent(0,y,.07,1.486,1.325);
    });
    // Tower oriel and the canopy that turns the corner into the yard.
    box(12.62,6.487,.481,4.55,3.668,1.034,zinc);
    box(12.62,5.17,1.009,4.434,.933,.138,black);
    windowBay(12.62,6.882,1.008,4.207,2.399,3,3);
    windowBay(12.62,2.186,0,4.04,2.614,3,4);
    windowBay(9.418,2.24,0,.79,2.52,1,1);
    box(3.93,1.966,.19,7.87,3.93,.397,brick,masonry);
    vent(3.601,2.96,.43,5.65,1.185);
    for(let i=0;i<5;i++)for(let j=0;j<16;j++)
      box(.81+j*.343+i%2*.167,4.444+i*.166,.007,.196,.083,.021,0x542f24);
    box(3.99,4.02,.533,8.129,.24,1.29,concrete);
    box(3.99,4.16,1.135,8.16,.061,.121,cream);
    overhang(3.95,3.9,.407,7.89,2.121);
    obstacle(3.93,.194,7.87,.407,4);
    for(const u of [1.13,2.01,7.341]){
      box(u,1.779,.422,.618,.695,.049,cream);
      box(u,1.879,.45,.537,.347,.022,blue);
      for(let j=0;j<3;j++)box(u,1.578+j*.058,.452,.392,.02,.019,black);
    }
  });
  // The four upper floors retain the older curtain wall above the loading
  // area. Aggregate aprons and dark spandrels stop at each brick riser.
  function stack(a,b,n,levels,seed=0){
    const w=b-a,p=w/n;
    for(let k=0;k<levels;k++){
      const y=4.05+k*4.193;
      box((a+b)/2,y+.448,.031,w,.884,.108,0x966d51,masonry);
      box((a+b)/2,y+1.15,.061,w,.514,.105,black);
      box((a+b)/2,y+4.128,.087,w,.125,.237,cream);
      for(let j=0;j<n;j++){
        const x=a+(j+.5)*p,q=(j+seed+3*k)%7;
        box(x,y+2.739,.061,p,2.645,.104,glass[q]);
        light(x,y+2.739,.126,p,2.645,0xc4d4d9);
        if(q===2||q===6)box(x,y+3.544,.146,p,1.023,.032,0xb9b8ad);
        box(x,y+3.359,.161,p,.049,.082,zinc);
        box(x-.221*p,y+2.733,.169,.042,2.629,.063,zinc);
      }
    }
    for(let j=0;j<=n;j++)box(a+j*p,4.05+levels*2.097,.19,.119,levels*4.212,.407,cream);
  }
  function shutter(x,w){
    box(x,1.855,.08,w+.27,3.756,.19,iron);
    box(x,1.791,.189,w,3.48,.082,steel);
    for(let j=0;j<29;j++)box(x,.245+j*.115,.232,w,.017,.027,zinc);
    for(const s of [-1,1])box(x+s*(w/2+.069),1.739,.267,.105,3.47,.147,iron);
  }
  along(tower.ring[3],tower.ring[1],w=>{
    stack(.46,13.72,6,4);stack(14.67,28.64,7,4,1);stack(w-12.71,w-.29,6,4,3);
    box(31.49,10.837,.488,5.183,21.747,1.367,0xa44532,masonry);
    box(31.49,21.742,.526,5.46,.219,1.58,cream);
    for(let k=0;k<5;k++)windowBay(32.38,2.01+k*4.15,1.182,1.294,1.916,2,k);
    obstacle(31.49,.549,5.24,1.26,21.74);
    drain(28.31,.529,21,0x763729);drain(34.41,.521,21,0x763729);
    box(w/2,21.361,.437,w+.24,.234,1.122,cream);
    for(const x of [19.42,24.91])shutter(x,4.275);
    vent(36.02,2.48,.06,2.374,2.37);
    box(w-4.544,4.017,.697,11.421,.243,1.83,concrete);
    box(w-4.54,4.163,1.555,11.46,.062,.124,cream);
    for(const u of [38.174,41.08,44.26]){
      box(u,1.765,.078,2.75,3.56,.176,iron);
      windowBay(u,2.117,.167,2.395,2.327,2,3);
      box(u,3.797,.688,.942,.094,.169,cream);
    }
  });
  along(west.ring[1],west.ring[0],w=>{
    stack(.3,11.89,6,3);stack(16.55,26.81,5,3);stack(27.77,w-.46,4,3);
    box(14.197,8.18,.275,4.13,16.341,.682,cream);
    for(let j=0;j<10;j++)box(12.36+j*.408,8.24,.641,.048,16.22,.054,zinc);
    for(const u of [2.69,7.75,19.07,24.13,30.51])vent(u,2.13,.135,4.4,2.7);
    drain(27.36,.217,16.37);
  });
  along(west.ring[2],west.ring[1],()=>{
    for(const y of [5.21,9.35,13.49]){
      windowBay(7.79,y,.026,2.56,1.12,2,1);
      box(7.79,y+.71,.33,3.219,.118,.819,cream);
    }
    vent(5.251,5.37,.11,1,.86);
  });
  // Inward-facing elevations and the return facing the sports pitches.
  along(wing.ring[9],wing.ring[8],w=>{
    for(let j=0;j<20;j++)for(let k=0;k<3;k++)
      windowBay((j+.5)*w/20,2.332+k*4.134,0,2.949,2.57,2,j+k);
  });
  along(tower.ring[5],tower.ring[4],w=>stack(.4,w-.4,13,4));
  along(west.ring[3],west.ring[2],w=>stack(.53,w-.57,17,3));
  finish('Donnan · laboratories and loading elevations');

  function plant(x,z,h,w,d,height){
    box(x,h+height/2-.21,z,w,height,d,steel);
    box(x,h+height-.205,z,w+.132,.102,d+.137,zinc);
    for(const s of [-1,1])vent(x+s*w*.242,h+height*.5-.197,z+d*.5,w*.425,height*.689);
    for(let j=0;j<Math.floor(w/1.7);j++){
      const u=x-w/2+(j+.5)*1.7;
      tube(u,h+height-.121,z,.626,.14,black);
      for(let k=-3;k<=3;k++)box(u,h+height-.049,z+k*.144,1.21-.034*k*k,.021,.032,steel);
    }
  }
  local(...front.xy(0,0),front.angle,()=>{
    for(const [a,b] of [[17.1,40.8],[42.6,76.23],[78.25,94.8]]){
      const w=b-a,h=wing.h;
      box(a+w*.5,h+.116,-10.233,w,.62,1.363,zinc);
      for(const d of [-15.78,-15.19])rod(a,h+.433,d,b,h+.433,d,.214,steel);
      for(let j=a+1.2;j<b-2.3;j+=5.23){
        box(j,h+.153,-10.235,.074,.667,1.409,steel);
        box(j,h+.047,-12.59,.662,.512,5.034,zinc);
        box(j+1,h+.231,-16.72,1.54,.487,1.968,concrete);
      }
    }
    for(const [x,w,h] of [[21,4.9,1.62],[32,9.6,2.73],[39,3.58,1.24],[50,3.82,1.17],
      [57.1,3.48,1.05],[70.77,5.506,1.17],[82,5.26,2.32],[90.64,6.11,2.69]]){
      plant(x,-6.846,wing.h,w,3.647,h);
      for(const s of [-1,1])tube(x+s*w*.349,wing.h+.79,-9.213,.164,2.04,zinc);
    }
    box(6.17,21.959,-24.088,5.078,1.886,40.16,0x989996);
    box(6.17,22.925,-24.088,5.217,.155,40.29,concrete);
    for(let k=0;k<17;k++){
      const d=-4.89-2.38*k;
      box(6.1,23.23,d,3.04,.582,1.741,zinc);
      tube(5.05,24.027,d,.259,1.479,steel);
      tube(5.05,24.767,d,.305,.122,iron);
      box(10.073,21.609,d,3.089,.538,.713,zinc);
    }
    for(const x of [-7.15,-17.33,-26.43])plant(x,-41.263,west.h,6.706,4.33,2.083);
    box(-17.42,16.712,-37.947,32.46,.798,1.44,zinc);
  });
  finish('Donnan · air handling plant and extract flues',295);
}
