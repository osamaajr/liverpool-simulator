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
    studios(span,3);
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
  // Behind the projecting windows is a brick service room with two
  // painted doors. The last section of the link is set back over a gate.
  const start=81.89,end=92.697,span=end-start;
  box(-13.37,6.183,(start+end)/2,6.963,4.911,span,0xa6aaac);
  for(const h of [3.84,8.774])box(-13.406,h,(start+end)/2,7.169,.299,span+.148,silver);
  local(-9.86,end,pi/2,()=>{
    panes(span/2,6.927,.031,span-.378,2.089,8,slate,0x9fb2bd,.032);
    panes(span/2,4.954,.032,span-.379,1.709,4,silver,0x849da1,null);
    overhang(span/2,8.668,.161,span,.782);
  });
  box(-14.284,1.871,87.037,5.031,3.759,9.351,red,mat.brick);
  obstacle(-14.284,87.037,5.031,9.351,3.759);
  local(-11.762,91.692,pi/2,()=>{
    for(const [x,col] of [[1.49,0x865338],[7.268,0xbc5c42]]){
      box(x,1.375,.071,1.726,2.71,.135,col,mat.timber);
      for(let j=-3;j<=3;j++)box(x+j*.204,1.372,.144,.017,2.65,.014,0x6c4034);
      box(x-.17,1.215,.189,.232,.083,.112,iron);
      box(x+.344,1.984,.173,.338,.306,.05,0xd5aa5c);
    }
    for(let j=0;j<4;j++)for(const h of [.471,2.91]){
      const x=2.888+j*.922;
      box(x,h,.051,.687,.282,.098,iron);
      for(let k=-1;k<=1;k++)box(x,h+.079*k,.111,.647,.018,.044,slate);
    }
  });
  box(-10.125,4.44,82.078,.624,8.891,.435,0xc57f56);
  box(-10.124,1.92,82.078,.631,3.838,.441,0xb68d8a);
  obstacle(-10.125,82.078,.642,.453,3.87);
  post(-10.291,1.912,92.39,.123,3.829,silver);obstacle(-10.291,92.39,.269,.269,3.87);
  box(-14.461,5.803,94.024,4.676,3.938,2.864,0x647785);
  local(-12.124,95.365,pi/2,()=>panes(1.412,5.79,.069,2.829,3.461,3,iron));
  m.fence([-14.09,91.76],[-14.09,95.34],2.998);
  local(-14.088,95.312,pi/2,()=>sign('no',1.306,1.567,.073,.849,.43));
  run(link[2],joint,w=>{
    box(w/2,12.193,-.083,w,6.245,.194,light,mat.brick);
    box(w/2,15.296,.049,w+.124,.205,.268,silver);
    for(let j=0;j<6;j++)panes((j+.5)*w/6,12.011,.046,w/6-1.16,2.211,4,iron);
    box(2.97,4.53,-.083,5.95,9.2,.194,red,mat.brick);
  });
  run(link[3],link[2],w=>{
    shell(w,15.31);
    box(w*.5,2.124,.881,w,4.24,1.85,light,mat.brick);
    obstacle(w/2,.914,w,1.842,4.25);
    for(let j=0;j<4;j++)box(w*.5,4.38+j*.229,1.759,w,.042,.061,iron);
    for(let j=0;j<5;j++)post(j*w/4,4.655,1.758,.027,.866,iron);
    post(w*.39,11.231,1.109,.112,14.067,silver);
    local(w,.944,pi/2,()=>panes(0,1.436,.071,1.418,.817,3,iron));
  });
  // Mostly blank red-brick south return. A single full-height stair
  // light separates the upper teaching windows from the Myrtle end.
  run(se,link[3],w=>{
    shell(w,15.31,0xb57252);
    box(w/2,16.82,-.676,w,3.139,1.486,0x494a48);
    panes(w/2,16.739,.115,w-.39,2.684,Math.round(w/1.706),iron);
    box(w/2,18.55,-2.903,w+.246,.241,10.227,0xb0b3af);
    box(w/2,18.491,2.224,w+.229,.302,.155,0x807e76);
    const stair=w-24.71;
    panes(stair,9.274,.217,4.024,14.477,3,slate,0x879fae,null);
    for(let j=0;j<8;j++)box(stair,2.498+j*1.856,.317,4.121,.111,.144,slate);
    box(stair,1.185,.187,2.56,2.298,.191,slate);
    for(let j=0;j<4;j++)for(const h of [5.981,10.571])panes(stair+4.86+j*3.73,h,.046,2.214,2.59,2,slate,0x9caebc,-.27);
    panes(w-3.204,10.571,.048,3.229,2.642,2,slate);
    box(w-12.83,1.409,.115,18.33,2.794,.219,0xd9cfb6);
    for(const x of [w-9.131,w-16.92])panes(x,2.492,.239,6.26,.533,4,iron);
    m.bed(w-11.66,1.373,21.778,1.641,.863);
    for(const x of [stair-6.002,stair-13.108])for(const h of [7.208,12.086]){
      box(x,h,.049,2.102,1.144,.131,iron);
      for(let j=-3;j<=3;j++)box(x,h+.154*j,.132,2.116,.051,.111,silver);
    }
    box(stair-7.732,3.017,.454,5.428,.134,1.199,silver);
    box(stair-7.732,2.566,.062,1.904,.31,.18,slate);
    box(stair-7.732,1.109,1.241,.695,1.009,.645,iron);
    obstacle(stair-7.732,1.241,.695,.645,1.651);
    for(const h of [7.031,11.78])panes(7.713,h,.103,5.291,2.903,3,iron);
    panes(7.711,1.952,.073,5.231,3.643,4,iron);
    for(const x of [2.065,13.469]){
      post(x,9.171,1.716,.124,18.396,silver);obstacle(x,1.716,.251,.251,18.4);
    }
  });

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
  const redTrim=0xb36948;
  const school=ring('w214460357'),howie=ring('w214460332');
  function arch(x,y,r,t,trim){
    for(let j=0;j<18;j++){
      const a=j*pi/18,b=a+pi/18;
      const pt=(k,u)=>[x+k*Math.cos(u),y+k*Math.sin(u)];
      profile([pt(r,a),pt(r+t,a),pt(r+t,b),pt(r,b)],.134,.127,j%2?trim:redTrim);
    }
  }
  // The teaching block has a narrow ridge behind the gables. The glass
  // roof on the Back Bedford side is a separate, lower structure.
  const brown=0x986851,flush=0xc27a58;
  local(2.03,53.48,-pi/2,()=>m.pitch(0,-8.71,37.18,8.73,12.259,2.218));
  box(12.59,12.245,72.04,3.885,.132,36.97,0x777473);
  box(17.31,12.289,60.33,5.919,.199,13.658,0x70716c);
  box(17.397,12.43,75.986,5.742,.437,17.682,0x235863);
  for(let j=0;j<14;j++)for(let i=0;i<4;i++){
    const x=15.318+1.389*i,z=67.937+1.242*j;
    box(x,12.699,z,1.303,.117,1.175,j%3?0x4b8b92:0x457780);
  }
  for(const z of [57.64,64.17,76.68,84.05]){
    m.chimney(9.18,z,12.2,14.467,1.037);
    box(12.91,12.388,z,1.429,.173,2.595,0x9faeaf);
    box(12.91,12.499,z,1.182,.071,2.395,0x5c727c);
  }
  run(school[6],school[5],w=>{
    for(const y of [.54,1.024,3.072,3.369,4.008,5.907,6.793,8.97,10.024,11.926])
      box(w/2,y,.048,w+.035,y===3.369?.213:.104,.154,flush);
    const n=13,c=w/2;
    for(let i=0;i<n;i++){
      const x=(i+.5)*w/n;
      if(i!==6)for(let j=0;j<4;j++){
        const y=1.998+2.998*j;
        const pair=j<2||i===1||i===11;
        for(const s of pair?[-1,1]:[0]){
          const u=x+s*.591;
          sash(u,y,.825,j===3?1.409:1.849,(i+j)%3,.063,stone);
          if(!j)panes(u,.331,.097,.763,.416,2,iron);
        }
      }
      if(i%3===0)post(x-w/n*.451,6.058,.247,.061,12.062,iron);
    }
    for(const i of [1,4,6,8,11]){
      const x=(i+.5)*w/n,r=i===1||i===11?3.76:1.389,H=r*.608;
      profile([[x-r,11.956],[x+r,11.956],[x,12.03+H]],-.166,.385,brown);
      local(x-r,0,pi/2,()=>m.pitch(0,0,4.62,2*r,11.996,H));
      for(const s of [-1,1])rod(x,12.069+H,.242,x+s*r,12.033,.242,.11,flush);
      if(H>1.51)for(const s of [-1,1])sash(x+s*.638,12.716,.721,.974,4,.216);
    }
    box(c,6.08,.103,2.819,12.05,.212,brown,mat.brick);
    for(let j=0;j<8;j++){
      const h=.292+j*.365;
      box(c,h,.221,2.737,.359,.091,j%2?flush:stone);
    }
    for(const s of [-1,1]){
      box(c+s*1.391,6.067,.192,.192,12.068,.311,brown,mat.brick);
      box(c+s*1.106,1.05,.372,.331,1.94,.396,stone);
      for(let j=0;j<5;j++)box(c+s*1.106,.694+j*.374,.583,.329,.183,.054,flush);
      post(c+s*1.538,6.009,.321,.068,11.93,iron);
    }
    for(const y of [3.17,3.42,5.995,9.059,11.946])box(c,y,.259,2.906,.174,.21,y===3.42?0x786356:stone);
    arch(c,2.063,.856,.386,stone);
    sign('closed',c,1.634,.298,.462,.494);
    for(const [a,b] of [[.23,c-1.61],[c+1.61,w-.28]]){
      box((a+b)/2,.139,.771,b-a,.251,.276,0x918477);
      m.fence([a,.783],[b,.783],.952,.264);
    }
    sign('road',2.966,3.486,.241,2.164,.371);
  });
  // A lower, five-bay wing closes the lane on Mulberry Place. The
  // school signs here are visible from the lawn. Entry stays on the lane.
  const south=[...school.slice(0,4),school[10],school[11]];
  m.slab(south,6.817,6.886,brown);
  m.sides(south,(i,w)=>{
    box(w/2,3.42,-.071,w+.01,6.826,.168,0x94644e,mat.brick);
    for(const y of [.657,3.074,3.95,6.598])box(w/2,y,.057,w,.158,.144,flush);
    if(w<1)return;
    const n=i===0?5:Math.round(w/3.29);
    for(let j=0;j<n;j++){
      const x=(j+.5)*w/n;
      sash(x,1.955,1.303,1.984,3+j%3,.066);
      sash(x,5.173,.981,1.742,3+j%2,.065);
    }
    if(i===0){
      box(5.497,3.598,.159,4.777,.887,.167,0xebe9df);
      m.face(5.497,3.597,.246,4.568,.766,mat.art.school);
      sign('uni',12.91,3.596,.191,2.632,.633);
      post(w*.5,3.278,.183,.068,6.57,iron);
    }
    if(i===1)m.fence([.11,.858],[w-.118,.858],1.109);
  });
  m.pitch(3.239,95.221,16.687,9.397,6.837,2.314,0,brown);
  m.chimney(8.46,99.82,8.5,9.972,.769);
  box(11.349,4.024,93.058,7.47,8.051,5.26,brown,mat.brick);
  box(11.343,8.103,93.068,7.659,.192,5.26,slate);
  for(const x of [9.527,12.276])box(x,8.279,93.45,1.678,.216,2.22,0x9aa8ae);
  for(const x of [17.447,18.958]){
    box(x,.637,94.542,1.29,1.176,.93,0x395460);
    box(x,1.22,94.542,1.32,.128,.986,0x344040);
  }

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
    const p=ring(id),H=k?15.87:14.86;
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
        for(let l=0;l<(k?6:5);l++){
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
