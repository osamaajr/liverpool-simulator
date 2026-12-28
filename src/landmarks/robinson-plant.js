import {line} from './exterior.js';
import {labFrame,labSection} from './grove-court-plan.js';

const lead=0x687276,alloy=0xb2b8b7,galv=0x979f9f,black=0x2c3236,rail=0x606769,ochre=0xbf9751;

// The roof plan follows the aerial image. The two long parallel housings
// sit on the street block. The dense bank of flues is on the south return.
export function robinsonPlant(T,m,cabinet){
  const {box,solid,rod,local}=m;
  const {wing,centre,pavilion,start,well,endWell,end,back,west}=labSection;
  const cap=new T.CylinderGeometry(1,1,1,12);
  const drum=(x,y,z,r,h,c)=>solid(cap,x,y,z,r,h,r,c);
  const upper=centre-.24,lower=wing-.24,ends=pavilion-.24;
  function span(a,b,fn){
    const f=line(a,b);
    local(...a,f.angle,()=>fn(f.len));
  }
  function duct(points,y,w=.83,h=.67){
    for(let j=1;j<points.length;j++)span(points[j-1],points[j],l=>{
      const n=Math.ceil(l/2.01);
      box(l/2,y,0,l+w*.953,h,w,alloy);
      for(let k=0;k<n;k++){
        const x=(k+.5)*l/n;
        box(x,y,0,.04,h+.068,w+.073,galv);
        if(k%2===0){
          const [u,d]=points[j],floor=d>back?lower:u>well&&u<endWell?upper:ends;
          const height=y-h/2-floor;
          box(x,floor+height/2,0,.122,height+.016,w*.72,lead);
        }
      }
    });
  }
  function housing(x,z,w,d,base,h,colour=galv){
    box(x,base+.102,z,w+.097,.237,d+.082,black);
    box(x,base+h/2+.084,z,w,h-.162,d,colour);
    box(x,base+h,z,w+.094,.089,d+.081,alloy);
    const n=Math.ceil(w/1.56);
    for(let j=0;j<=n;j++){
      const u=x+w*(j/n-.5);
      box(u,base+h*.525,z,.04,h*.99,d+.058,lead);
      if(j<n)for(const s of [-1,1])box(u+.139,base+h*.519,z+s*d*.508,.065,.197,.058,black);
    }
    for(const s of [-1,1]){
      const a=x+s*(w/2+.031);
      box(a,base+h*.566,z,.058,h*.673,d*.874,black);
      for(let j=0;j<9;j++)box(a+.032*s,base+h*(.278+j*.073),z,.06,.041,d*.86,lead);
    }
  }
  function flue(x,z,base,h,r){
    box(x,base+.141,z,r*2.84,.328,r*2.84,lead);
    drum(x,base+h/2,z,r,h,galv);
    for(let j=.36;j<h-.136;j+=1.31)drum(x,base+j,z,r+.031,.065,alloy);
    drum(x,base+h,z,r+.029,.071,lead);
    drum(x,base+h+.039,z,r*.838,.013,black);
  }
  function walk(x,z,w,d,y){
    box(x,y+.031,z,w,.052,d,ochre);
    const n=Math.max(w,d);
    for(let i=1.46;i<n;i+=1.46)
      box(x+(w>d?i-w/2:0),y+.059,z+(w>d?0:i-d/2),w>d?.019:w,.009,d>w?.019:d,0x967d56);
  }
  function guard(a,b,y){
    span(a,b,l=>{
      const n=Math.ceil(l/2.77);
      for(let i=0;i<=n;i++){
        box(l*i/n,y+.547,0,.041,1.092,.044,rail);
        box(l*i/n,y+.078,0,.307,.152,.518,lead);
      }
      for(const h of [.574,1.077])box(l/2,y+h,0,l,.038,.042,rail);
    });
  }
  function deck(a,b,c,d,y){
    // The structural slab ends at y. Lay the sheet above it, below the
    // maintenance walks, with the seams on top.
    box((a+b)/2,y+.008,(c+d)/2,b-a-.59,.016,d-c-.59,0x898f8e);
    for(let i=a+1.33;i<b-.36;i+=1.38)box(i,y+.022,(c+d)/2,.021,.012,d-c-.68,lead);
  }
  local(...labFrame.xy(0,0),labFrame.angle,()=>{
    deck(start,well,0,back,ends);deck(well,endWell,2.62,back,upper);
    deck(endWell,end,0,back,ends);
    // North end, with a dog-leg above the corner and two paired risers
    // facing the loading apron. Keep the outer edge clear of tall units.
    walk(5,8.92,1.11,12.94,ends);
    walk(9.11,1.91,9.29,1.12,ends);
    walk(10.48,14.98,10.85,1.13,ends);
    housing(9.349,9,4.276,4.73,ends,1.32);
    housing(14.22,10.09,3.61,7.64,ends,1.91,lead);
    for(const d of [7.56,9.1,10.64]){
      duct([[10.27,d],[6.65,d],[6.65,d+1.06]],ends+1.696,.569,.53);
      flue(6.65,d+1.06,ends,2.46,.188);
    }
    duct([[16.67,4.65],[13.66,4.65],[13.66,2.33],[8.36,2.33]],ends+1.12,1.16,.81);
    duct([[11.67,4.15],[14.66,4.15],[14.66,6.73]],ends+.728,.623,.641);
    cabinet(6.63,ends,5.12,2.047,1.44,1.31);
    for(const x of [3.29,4.29])flue(x,16.79,ends,3.51,.298);
    // Long paired air handling units and the Y junction between them.
    walk(31.02,4.17,26.41,.99,upper);
    walk(29.69,16.07,22.47,1.032,upper);
    walk(19.36,10.1,1.055,10.97,upper);
    for(const s of [-1,1]){
      const z=10.09+s*2.56;
      housing(27.9,z,11.207,2.357,upper,1.823);
      duct([[22.54,z],[17.53,10.09],[15.47,10.09]],upper+1.147,1.123,.907);
      duct([[25.12,z],[25.12,z+s*1.73],[29.43,z+s*1.73]],upper+.647,.694,.692);
      for(const x of [35.99,41.994])cabinet(x,upper,z+s*1.68,2.414,1.58,1.029);
    }
    housing(40.42,10.034,7.54,4.366,upper,.873,lead);
    for(let j=-2;j<=2;j++){
      const z=10.037+j*.265;
      rod(18.74,upper+1.102,z,42.76,upper+1.102,z,.084,alloy);
      rod(42.76,upper+1.102,z,44.86,upper+1.712,z,.084,alloy);
    }
    for(let x=20.71;x<43.51;x+=2.482)box(x,upper+.537,10.037,.077,1.071,1.521,rail);
    guard([17.62,3.27],[44.73,3.27],upper);
    guard([18.54,17.27],[43.61,17.27],upper);
    // Low blue-grey plant room and its gridded rooflight at the Donnan seam.
    housing(52.427,10.526,12.847,8.104,ends,2.361,0x747e83);
    box(52.27,ends+2.43,10.53,12.987,.109,8.199,0x8799a4);
    box(52.713,ends+2.524,10.17,5.25,.126,4.476,0x475967);
    for(let j=-3;j<=3;j++)box(52.713+j*.844,ends+2.6,10.17,.047,.077,4.493,alloy);
    for(const d of [7.93,10.17,12.41])box(52.713,ends+2.6,d,5.29,.082,.061,alloy);
    for(const x of [49.33,51.32,53.31,55.3])box(x,ends+2.736,7.19,.708,.49,.536,lead);
    duct([[44,3.73],[48.46,2.26],[56.13,2.26],[56.13,5.96]],ends+.827,.948,.728);
    for(let j=0;j<3;j++)duct([[54.33+j,6.29],[54.33+j,4.177-j*.62],[59.129,4.177-j*.62]],ends+.939,.508,.539);

    // The garden returns have different service routes. North has a row
    // of bent branches, south a long plenum with extraction along both sides.
    for(const [a,b] of [[start,17.47],[44.8,end]]){
      deck(a,b,back,west,lower);
      for(const s of [a+1.57,b-1.57])walk(s,(west+back)/2,.989,west-back-2.29,lower);
      walk((a+b)/2,west-1.28,b-a-3.11,.99,lower);
    }
    duct([[8.41,20.37],[12.36,20.37],[12.36,50.94]],lower+.82,1.61,1.086);
    duct([[7.86,23.05],[7.86,50.91]],lower+.566,.698,.628);
    for(let i=0;i<8;i++){
      const d=22.877+3.565*i,x=8.071+(i%3)*.346;
      duct([[12.39,d],[x+1.26,d],[x+1.26,d+1.26],[x,d+1.26]],lower+1.338,.607,.539);
      flue(x,d+1.26,lower,i===0?4.33:2.32+.221*(i%4),.218);
    }
    housing(6.397,25.66,2.12,6.08,lower,1.281);
    guard([16.72,20.22],[16.72,53.69],lower);
    duct([[48.91,21.76],[48.91,47.12],[51.17,49.42]],lower+.94,1.25,1.011);
    duct([[52.249,19.22],[52.249,52.59]],lower+1.03,1.917,1.057);
    duct([[47.06,36.99],[51.87,35.41],[51.87,31.83],[54.26,29.44]],lower+1.89,1.556,.833);
    for(const s of [-1,1]){
      for(let i=0;i<9;i++){
        const d=21.16+i*3.365,x=51.84+s*3.636;
        duct([[52.19,d],[x,d],[x,d+.977]],lower+1.197,.504,.5);
        flue(x,d+.977,lower,2.11+(i%3)*.502,.243);
      }
    }
    for(const d of [20.81,23.11,25.41,27.71])flue(46.494,d,lower,4.69,.279);
    for(const d of [32.04,39.079,47.189])cabinet(55.436,lower,d,2.334,2.218,1.348);
    guard([45.68,29.76],[45.68,53.65],lower);
    guard([58.041,20.18],[58.041,53.65],lower);
  });
}
