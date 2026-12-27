import {court,collegeEnds,gallery,link,ids} from './cambridge-plan.js';

const pi=Math.PI,silver=0xb5b8b7,iron=0x263238,slate=0x51565b,ivory=0xeee8d9,stone=0xd1c5af;
export function collegeReturn(m){
  studioBlock(m);
  pilkington(m);
  halls(m);
}

function studioBlock(m){
  const {T,mat,run,sides,solid,box,post,local,panes,sign,slab,overhang,obstacle,finish}=m;
  const [sw,nw,ne,se]=collegeEnds,light=0xb17456,red=0xa9674c;
  const joint=[nw[0]+(sw[0]-nw[0])*(95.34-nw[1])/(sw[1]-nw[1]),95.34];
  const south=[sw,joint,...link.slice(2),se];
  // Only the taller south block has an internal court. Keep the roof
  // opening and the yard walls on exactly the same set of vertices.
  const shape=p=>p.map(([x,z])=>new T.Vector2(x,-z));
  const roof=new T.Shape(shape(south));
  roof.holes.push(new T.Path(shape(court)));
  solid(new T.ExtrudeGeometry(roof,{depth:.29,bevelEnabled:false}).rotateX(-pi/2),0,15.02,0,1,1,1,slate);
  slab([joint,nw,ne,...gallery,link[1]],9.19,.237,0x727679);
  slab(court,.047,.084,0x9b968a);
  function shell(w,h,c=red){
    box(w/2,h/2-.021,-.076,w+.04,h+.09,.169,c,mat.brick);
    box(w/2,.26,.014,w,.49,.161,0x635a54);
    box(w/2,h,.028,w+.096,.183,.241,0x7b8384);
  }
  function studios(w,n){
    for(let j=0;j<n;j++){
      const x=w*(j+.5)/n;
      for(const y of [2.662,6.339]){
        panes(x,y,.091,w/n-.541,2.856,4,silver,0x93aeb9,.175);
        box(x,y-1.475,.114,w/n-.47,.106,.277,stone);
      }
      box(x+w/(2*n),4.451,.099,.384,8.815,.297,light,mat.brick);
    }
    for(const h of [4.33,8.37]){
      box(w/2,h,.159,w,.222,.436,silver);
      overhang(w/2,h-.111,.241,w,.427);
    }
  }
  run(joint,sw,w=>{shell(w,15.31);studios(w,9);
    for(let j=0;j<8;j++)panes((j+.5)*w/8,11.12,.086,w/8-1.24,2.78,4,iron);
  });
  run(nw,joint,w=>{shell(w,9.19);studios(w,7)});
  run(ne,nw,w=>{
    shell(w,9.19);studios(w,5);
    for(let i=0;i<8;i++){
      const x=(i+.5)*w/8;
      post(x,9.929,-2.064,.322,1.682,silver);post(x,10.799,-2.064,.405,.185,slate);
      post(x,10.907,-2.064,.294,.066,0x282f36);
    }
  });
  run(gallery[0],ne,w=>{
    shell(w,9.19);
    const span=w-4.64;
    local(0,0,0,()=>studios(span,3));
    box(w-2.166,5.74,-1.12,4.328,11.51,3.97,0xcc7d4e,mat.brick);
    box(w-2.166,11.514,-1.14,4.488,.19,4.131,silver);
    panes(w-2.44,5.478,.92,2.537,9.384,3,iron);
    for(const h of [2.998,5.757,8.52])box(w-2.44,h,1.043,2.61,.094,.121,silver);
    sign('college',w-2.17,3.619,1.153,3.96,.862);
    obstacle(w-2.166,.441,4.31,.881,11.4);
  });
  // A wraparound glazed corner has radial mullions and continuous silver
  // transoms. Each chord is tangent to the adjacent studio elevation.
  for(let j=1;j<gallery.length;j++)run(gallery[j],gallery[j-1],w=>{
    box(w*.5,4.57,-.088,w+.061,9.14,.172,iron);
    for(const y of [2.367,6.58])panes(w/2,y,.056,w+.053,3.941,1,0x546472,0xa7bdc6,.198);
    box(w/2,.296,.071,w+.041,.514,.196,red,mat.brick);
    for(const y of [4.492,8.794,9.171])box(w/2,y,.106,w+.134,.243,.4,silver);
    box(0,4.569,.167,.09,8.958,.183,0xe2e1d9);
    for(const y of [4.428,8.628])overhang(w/2,y,.169,w,.431);
  });
  run(link[1],link[0],w=>{
    shell(w,9.19);
    for(let j=0;j<6;j++){
      const x=(j+.5)*w/6;
      box(x,1.902,.071,w/6-.09,3.645,.108,iron);
      for(let k=0;k<10;k++)box(x,.52+.308*k,.156,w/6-.137,.07,.074,slate);
    }
    sign('no',w*.63,1.84,.223,.949,.384);
  });
  // The link projects over a walkable delivery apron, on four piers.
  const start=81.888,end=95.42,span=end-start;
  box(-13.39,6.581,(start+end)/2,7.07,4.596,span,0x75818a);
  for(const h of [4.262,8.926])box(-13.41,h,(start+end)/2,7.44,.277,span+.141,silver);
  for(let j=0;j<4;j++){
    const d=start+.38+j*(span-.76)/3;
    box(-10.34,2.123,d,.392,4.252,.482,0xb5afa1);
    box(-10.34,.462,d,.481,.921,.534,iron);obstacle(-10.34,d,.432,.505,4.25);
    for(const h of [.27,.62])box(-10.34,h,d,.508,.123,.531,0xe7bb50);
  }
  local(-9.82,end,pi/2,()=>{
    panes(span/2,6.584,.038,span,4.226,10,ivory,0x9bb4bc,.196);
    box(span/2,5.106,.186,span,.112,.097,ivory);
    overhang(span/2,8.79,.194,span,.762);
  });
  // Close the high north return across the link and the studio roofs.
  run(link[2],joint,w=>{
    box(w/2,12.193,-.083,w,6.245,.194,light,mat.brick);
    box(w/2,15.296,.049,w+.124,.205,.268,silver);
    for(let j=0;j<6;j++)panes((j+.5)*w/6,12.011,.046,w/6-1.16,2.211,4,iron);
    box(2.97,4.53,-.083,5.95,9.2,.194,red,mat.brick);
  });
  for(const [a,b,n] of [[link[3],link[2],1],[se,link[3],7]]){
    run(a,b,w=>{
      shell(w,15.31,light);
      for(let j=0;j<n;j++){
        const x=(j+.5)*w/n;
        for(const y of [2.911,6.838,10.959])panes(x,y,.078,w/n-1.84,2.671,4,iron);
        box(x-w/(2*n),7.644,.098,.459,15.12,.389,red,mat.brick);
      }
      for(const y of [4.872,8.879,13.236])box(w/2,y,.149,w,.136,.328,0x9b715c);
    });
  }
  for(let j=0;j<court.length;j++)run(court[j],court[(j+1)%court.length],w=>{
    shell(w,15.31);
    for(let k=0;k<4;k++)panes(w/2,2.05+3.659*k,.069,w-1.272,2.574,8,silver);
  });
  run(sw,se,w=>{
    // Continue the top floor behind the existing Myrtle Street arcade.
    box(27.121,16.93,-9.386,43.44,3.258,.264,0x727e7e);
    for(const x of [5.355,48.889])box(x,16.92,-4.716,.24,3.229,9.421,silver);
    for(let j=0;j<7;j++){
      box(7.39+j*5.824,18.763,-5.048,3.66,.23,2.111,slate);
      box(7.39+j*5.824,18.91,-5.048,3.439,.126,1.921,0xadbfc0);
    }
    for(let j=0;j<3;j++){
      const x=10.42+14.07*j;
      box(x,15.913,-17.86,6.177,1.24,4.061,0x7f807b);
      for(let k=0;k<3;k++)post(x-1.793+1.793*k,16.619,-17.86,.694,.239,0x363e41);
    }
  });
  // Roof lights run in the direction of the workshop bays.
  for(const [x,d,w,n] of [[-37.4,63.16,16.59,4],[-39.31,85.35,17.86,3],[-28.92,76.15,12.94,2]]){
    for(let j=0;j<n;j++){
      const z=d+2.44*j;
      box(x,9.31,z,w,.277,1.446,0x4d5557);
      for(let k=0;k<9;k++)box(x+w*((k+.5)/9-.5),9.546,z,w/9-.084,.202,1.226,0xbacac9);
    }
  }
  for(let j=0;j<6;j++){
    box(-19.34,9.698,59.97+j*2.431,4.023,.978,1.706,0xaaa9a1);
    post(-19.34,10.189,59.97+j*2.431,.661,.123,slate);
  }
  finish('Arts Centre · curved studios, roof lights, court and raised link',355);
}

function pilkington(m){
  const {mat,box,profile,local,run,post,rod,ring,sign,sash,panes,finish}=m;
  const red=0xae644d,redTrim=0x914b39;
  const school=ring('w214460357'),howie=ring('w214460332');
  function arch(x,y,r,t,trim){
    for(let j=0;j<18;j++){
      const a=j*pi/18,b=a+pi/18;
      const pt=(k,u)=>[x+k*Math.cos(u),y+k*Math.sin(u)];
      profile([pt(r,a),pt(r+t,a),pt(r+t,b),pt(r,b)],.134,.127,j%2?trim:redTrim);
    }
  }
  run(school[6],school[5],w=>{
    for(const [y,h] of [[.52,.211],[3.16,.182],[6.145,.135],[9.141,.137],[11.942,.212]])
      box(w/2,y,.103,w+.073,h,.192,y===3.16||y>11?stone:redTrim);
    const n=13;
    for(let i=0;i<n;i++){
      const x=(i+.5)*w/n;
      for(let j=0;j<4;j++){
        if(i===6&&!j)continue;
        const y=1.798+3.016*j;
        for(const s of [-1,1])sash(x+s*.524,y,.833,j===3?1.351:1.745,(i+j)%3+3,.065,stone);
        box(x,y,.159,.13,1.907,.188,red,mat.brick);
      }
      if(i%3===0)post(x-w/n*.449,6.067,.212,.063,12.048,iron);
    }
    for(const i of [1,6,11]){
      const x=(i+.5)*w/n,r=i===6?2.627:2.188;
      profile([[x-r,11.994],[x+r,11.994],[x,14.277]],-.21,.466,red);
      for(const s of [-1,1])rod(x,14.301,.242,x+s*r,12.059,.242,.118,stone);
      sash(x,12.798,.823,.883,4,.24);
      for(const s of [-1,1])box(x+s*1.28,6.017,.221,.271,12.018,.42,red,mat.brick);
    }
    const c=w/2;
    box(c,1.021,.167,1.992,2.031,.176,0x833e30,mat.brick);
    const fill=Array.from({length:17},(_,i)=>[c+.995*Math.cos(i*pi/16),1.995+.995*Math.sin(i*pi/16)]);
    profile(fill,.162,.086,0x7b4132);
    arch(c,1.992,1.019,.241,stone);
    for(const s of [-1,1])for(let j=0;j<6;j++)box(c+s*1.134,.177+j*.334,.22,.218,.321,.192,j%2?redTrim:stone);
    sign('closed',c,1.583,.292,1.386,.738);
    sign('road',2.997,3.533,.188,2.179,.381);
    for(const x of [7.12,w-7.12]){
      box(x,12.651,-3.006,3.661,1.309,3.986,red,mat.brick);
      box(x,13.327,-3.006,3.881,.174,4.188,slate);
      panes(x,12.648,-.944,2.756,.84,3,ivory);
    }
  });
  run(howie[1],howie[0],w=>{
    for(const y of [3.465,6.617,9.467,9.811])box(w*.5,y,.126,w+.113,.162,.337,ivory);
    for(let j=0;j<8;j++){
      const u=(j+.5)*w/8;
      for(let i=0;i<3;i++)sash(u,1.948+3.012*i,1.21,1.748,(i+j)%3+3,.077);
      arch(u,2.819,.642,.166,stone);
      if(j%2===0)post(u+1.26,4.801,.153,.06,9.548,iron);
    }
    box(w/2,10.59,-6.07,12.176,1.64,5.094,0x726962);
    box(w/2,11.462,-6.07,12.497,.148,5.33,0xa8a7a0);
    for(let j=0;j<4;j++)panes(w/2-4.394+j*2.938,10.721,-3.473,2.698,1.109,2,iron);
    for(let i=0;i<2;i++)for(let j=0;j<9;j++)box(2.4+j*2.246,9.959,-1.486-i*8.51,2.183,.223,1.382,0x374856);
  });
  finish('Sir Alastair Pilkington · Mulberry Street and the old arch',298);
}

function halls(m){
  const {mat,ring,sides,slab,panes,box,post,local,sign,wall,fence,obstacle,pitch,finish}=m;
  for(const [k,id] of ids.slice(2).entries()){
    const p=ring(id),H=k?10.65:14.86;
    slab(p,H,.181,slate);
    sides(p,(i,w)=>{
      const front=i===0;
      box(w/2,H/2,-.089,w+.027,H,.195,k?0xb46448:0xb37759,mat.brick);
      box(w/2,.362,.052,w,.646,.126,stone);
      box(w/2,H,.03,w+.067,.174,.247,slate);
      if(w<3.39)return;
      const n=front?(k?8:11):Math.floor(w/3);
      for(let j=0;j<n;j++){
        const x=(j+.5)*w/n,stair=front&&(k?j===4:j===2||j===8);
        if(stair){
          box(x,H*.49,.114,2.51,H*.99,.467,k?0x275f82:0xb6a794);
          panes(x,H*.51,.37,1.82,H-.866,2,iron,0x8aa7ba,null);
          for(let h=2.92;h<H;h+=1.473)box(x,h,.481,2.021,.137,.132,silver);
          if(!k&&j===8){
            panes(x,1.344,.566,1.93,2.579,2,iron);
            box(x,2.816,.784,3.016,.166,1.634,slate);
            sign('cedar',x,3.156,.69,1.815,.584);
          }
          continue;
        }
        if(k&&front)box(x,H/2,.077,2.18,H-.316,.147,j%2?0x396b94:0xc8c8bb);
        for(let l=0;l<(k?4:5);l++){
          const h=1.754+l*(k?2.588:2.887);
          panes(x,h,k&&front?.178:.057,Math.min(1.886,w/n-.48),k?1.542:1.656,2,ivory);
          box(x,h-.896,.153,1.985,.129,.308,stone);
        }
      }
      post(.169,H*.495,.167,.059,H*.99,iron);
    });
    if(k){
      local(-22.45,-29.51,-pi/2,()=>pitch(0,-8.493,25.415,8.52,H+.035,2.096,4.08));
      pitch(-30.46,-19.59,8.24,7.819,H+.033,1.838,2.69);
    }else{
      for(let j=0;j<5;j++)for(let i=0;i<13;i++){
        const x=-24.35+j*2.821,z=10.419+i*2.528;
        box(x,15.019,z,2.609,.167,2.179,0x9da1a1);
        for(const u of [-.61,.61])for(const v of [-.504,.504])
          box(x+u,15.122,z+v,1.16,.112,.954,0x273f59);
      }
    }
  }
  wall([-26.09,43.69],[-13.14,43.69],.579);
  fence([-26.09,43.69],[-13.14,43.69],1.381,.649);
  for(const z of [44.33,50.971]){
    box(-9.76,1.185,z,.507,2.36,.521,0xa46450,mat.brick);
    box(-9.76,2.427,z,.585,.143,.612,ivory);
    obstacle(-9.76,z,.514,.561,2.46);
    fence([-9.76,z],[-12.85,z+(z<48?.409:-.409)],2.046);
  }
  local(-9.47,50.938,pi/2,()=>sign('college',0,1.635,.073,2.696,.612));
  for(const [a,b] of [[10.86,14.61],[19.1,40.8],[-28.72,-8.75]]){
    const x=a<0?-5.891:-6.225;
    m.run([x,a],[x-(a<0?0:(b-a)*.074),b],w=>{
      for(let d=0;d<=w;d+=1.625)box(d,.323,0,.107,.682,.107,0x725437,mat.timber);
      box(w/2,.575,0,w,.093,.109,0x907456,mat.timber);obstacle(w/2,0,w,.127,.636);
    });
  }
  finish('Mulberry Street · student halls and the college service gate',314);
}
