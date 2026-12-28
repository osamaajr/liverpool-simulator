import {rng} from '../geom.js';
import {frontage,electronicsRoofs,width} from './electronics-plan.js';
import {itFront} from './life-plan.js';
import {line} from './exterior.js';

export function labRoofs(T,m,{canvas,texture}){
  const {solid,orient,box,rod,post,finish,local}=m;
  const sheet=new T.PlaneGeometry(),flat=new T.Quaternion().setFromAxisAngle(new T.Vector3(1,0,0),-Math.PI/2);
  const metal=0x9c9fa0,light=0xbabcb6,dark=0x404244,zinc=0x878a8b;
  const rand=rng(1974),felt=canvas(512,512);
  for(let j=0;j<8;j++){
    const c=121+rand()*16;
    felt.fillStyle='rgb('+[c,c,c+1]+')';felt.fillRect(0,j*64,512,64);
    felt.fillStyle='#505256';felt.fillRect(0,j*64,512,1.96);
    felt.fillStyle='#a2a2a0';felt.fillRect(0,j*64+2,512,1);
    felt.fillStyle='#40423d5c';felt.fillRect(512*rand(),j*64,2,64);
  }
  for(let j=0;j<11000;j++){
    felt.fillStyle=rand()>.5?'#fcfff622':'#261f1d29';
    felt.fillRect(rand()*512,rand()*512,2+rand()*7,3);
  }
  const membrane=new T.MeshLambertMaterial({map:texture(felt),vertexColors:true});
  function deck(x,z,X,Z,y,tint=0xb6b3b0,rim=true){
    const w=X-x,d=Z-z;
    solid(sheet,(x+X)/2,y+.022,(z+Z)/2,w,d,1,tint,membrane,[0,0,w/7.52,d/7.52],flat);
    if(!rim)return;
    for(const v of [z+.065,Z-.065]){
      box((x+X)/2,y+.095,v,w,.232,.15,0x726e65);
      box((x+X)/2,y+.226,v,w+.066,.053,.21,metal);
    }
    for(const u of [x+.063,X-.063]){
      box(u,y+.093,(z+Z)/2,.15,.229,d,0x6d6a64);
      box(u,y+.226,(z+Z)/2,.21,.053,d-.121,metal);
    }
  }
  function duct(x,z,X,Z,y,w=.44,h=.37){
    const d=Math.hypot(X-x,Z-z);
    local((x+X)/2,(z+Z)/2,Math.atan2(z-Z,X-x),()=>{
      box(0,y+h/2+.068,0,d+w,h,w,metal);
      for(let u=-d/2;u<=d/2;u+=1.81){
        box(u,y+h/2+.072,0,.068,h+.035,w+.041,zinc);
        box(u,y+.084,0,.19,.145,w+.126,dark);
      }
    });
  }
  function fan(x,z,y,w=1.24){
    box(x,y+.31,z,w,.57,w,zinc);
    box(x,y+.61,z,w+.057,.087,w+.057,light);
    post(x,y+.67,z,w*.393,.067,dark);
    for(let i=-3;i<=3;i++)box(x,y+.713,z+i*w*.093,w*Math.sqrt(.608-i*i*.035),.023,.025,metal);
  }
  orient(frontage);
  electronicsRoofs.forEach(([x,z,X,Z,h],i)=>deck(x,z,X,Z,h,[0x858687,0xb8b7b3,0xafa999,0xaeacaa,0xa5a4a2][i]));

  // Four continuous glazed ridges. Interrupt the rear pair at the riser
  // and shorten the one above the east return to clear the vent cowls.
  const y=electronicsRoofs[0][4],axis=new T.Vector3(1,0,0),pane=new T.BoxGeometry();
  for(let j=0;j<4;j++){
    const z=-1.83-2.583*j;
    for(const [l,r] of j>1?[[.54,34.89],[38.42,width-.53]]:[[.54,width-(j===0?9.87:.52)]]){
      const n=Math.round((r-l)/1.58),step=(r-l)/n;
      box((l+r)/2,y+.197,z,r-l,.32,1.4,0x716f67);
      for(const s of [-1,1]){
        const q=new T.Quaternion().setFromAxisAngle(axis,.392*s);
        solid(pane,(l+r)/2,y+.495,z+.344*s,r-l,.075,.76,s>0?0xd3d9d9:0x9cabb0,undefined,null,q);
        for(let i=0;i<=n;i++){
          solid(pane,l+i*step,y+.543,z+.344*s,.048,.062,.799,i%5?light:0x888d90,undefined,null,q);
        }
      }
      box((l+r)/2,y+.671,z,r-l,.083,.105,0xeeeeea);
    }
  }
  for(const x of [35.43,36.55,37.74]){
    duct(x,-6.37,x,-11.46,y,.37,.71);
    box(x,y+.95,-8.22,.813,.635,1.44,0x737575);
    rod(x,y+1.08,-8.9,x+.21,y+1.48,-9.9,.129,light);
  }
  for(const x of [50.73,53.54,56.46])fan(x,-1.66,y,.98);
  duct(50.73,-2.39,56.46,-2.39,y,.28,.25);

  // Services in the narrow valley between the hall and the lower roof.
  for(const x of [17.4,20.61])duct(x,-43.72,x,-14.39,3.06,.48,.69);
  for(const z of [-39.2,-35.91,-32.62,-29.33,-20.3]){
    duct(17.45,z,21.98,z,3.17,.64,.52);
    fan(19.08,z,3.78,1.37);
  }
  for(const x of [27.37,37.31])box(x,4.48,-39.14,.97,.38,1.12,metal);
  duct(41.37,-46.13,41.37,-19.48,4.76,.23,.17);
  duct(41.37,-19.48,40.38,-18.11,4.76,.21,.19);
  box(40.38,4.694,-18.11,.235,.673,.236,metal);
  duct(40.38,-18.11,36.66,-13.12,4.27,.21,.19);
  duct(50.03,-39.32,50.03,-13,4.76,.23,.24);
  for(const z of [-39.31,-35.27,-30.86,-22.98,-17.42]){
    duct(z===-30.86?44.58:46.24,z,50.14,z,4.76,.372,.314);
    fan(46.22,z,5.16,z===-30.86?1.61:.86);
  }
  duct(49.96,-30.68,57.88,-30.68,4.76,.36,.41);
  for(const z of [-44.55,-43.48,-42.41])box(54.04,5.11,z,.684,.7,.83,light);
  for(let i=0;i<11;i++)post(50.09,5.055,-36.74+i*1.985,.198,.71,light);
  // External cable tray and the safety rail over the deliveries lane.
  for(let k=0;k<2;k++)box(width-.351,5.27+k*.482,-29.13,.047,.052,33.98,0x25487c);
  for(let i=0;i<=14;i++)box(width-.351,5.27,-46.12+i*2.424,.049,1.061,.047,0x25487c);

  orient(itFront);
  deck(.19,-38.47,24.94,-.21,8.08,0xb3b1ae,false);
  for(const [x,z] of [[9.41,-24.89],[11.3,-24.89],[14.62,-24.89],[15.83,-24.89],[9.36,-16.55],[9.36,-15.34],[14.58,-7.15]]){
    box(x,8.4,z,.82,.52,1.146,dark);
    box(x,8.703,z,.871,.096,1.19,light);
  }
  for(const x of [3.14,4.024]){
    duct(x,-36.65,x,-29.97,8.078,.452,.51);
    for(let j=0;j<4;j++)box(x,8.71,-36.16+j*1.66,.506,.19,1.231,0xd0d2cc);
  }
  duct(.51,-29.97,4.03,-29.97,8.092);
  for(const x of [8.94,14.05])duct(x,-37.12,x,-.69,8.083,.097,.056);
  for(const [x,z,w,d] of [[4.8,-20,1.17,2.44],[4.73,-8.15,2.39,4.55],[22.35,-7.58,2.11,2.24]]){
    box(x,8.235,z,w,.273,d,metal);
    box(x,8.411,z,w-.15,.147,d-.14,0x6c7880);
    for(const s of [-.37,0,.37])box(x,8.503,z+s*d,w,.062,.086,light);
  }

  // Part of Block A is visible from the new link and the roof flight.
  const west=line([83.9,33.4],[125.4,29.7]);
  orient(west);
  deck(.29,-22.82,41.22,-.3,23.876,0xa3a4a5);
  for(const [x,w,h] of [[2.01,13.9,25.18],[26.67,14.22,25.97]]){
    box(x+w/2,(23.8+h)/2,-10.92,w,h-23.8,9.27,0xa6a69e);
    deck(x,-15.555,x+w,-6.285,h,0xa9a9a8);
    duct(x+1.09,-5.49,x+w-.83,-5.49,23.936,.52,.43);
  }
  for(const x of [6.19,12.61])for(const z of [-9.15,-10.76])fan(x,z,25.2,1.53);
  for(const x of [4.36,14.11,37.77])rod(x,24.6,-9.73,x,27.5,-9.73,.044,metal);
  finish('Electrical Engineering and IT Services · rooflights and extraction',304);
}
