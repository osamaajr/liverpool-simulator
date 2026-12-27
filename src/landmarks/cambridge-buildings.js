import {house,annex,pub,press,entry,ramp,steps,gordonId} from './cambridge-plan.js';
import {rect} from './rendall-plan.js';

const pi=Math.PI,iron=0x252d31,navy=0x1c3037,cream=0xeee7d5,stone=0xc6bbab,
  metal=0x939896,slate=0x484e53,brickRed=0xad674d;

export function cambridgeBuildings(m){
  bedfordHouse(m);
  cambridgeCorner(m);
  gordon(m);
  returns(m);
}

function bedfordHouse(m){
  const {box,post,rod,mat,slab,sides,panes,sign,fence,obstacle,local,overhang,finish}=m;
  const brown=0x89604a,bronze=0x8f8674,spandrel=0x1b2930;
  // Parking runs underneath the building. Carry the outer projecting
  // curtain wall on a thinner slab than the brick service/core level.
  const core=rect(4.31,-80.03,21.8,-54.56);
  slab(core,2.54,2.67,0x493934);
  obstacle(13.055,-67.295,17.49,25.47,2.6);
  slab(house,2.83,.35,0xa09a8b);
  for(const x of [4.51,8.52,12.81,16.13,21.58])for(const z of [-53.51,-46.93]){
    box(x,1.29,z,.391,2.58,.524,0xafa797);
    box(x,.33,z,.42,.51,.551,0x5c544b);
    box(x,2.32,z,.604,.29,.707,stone);obstacle(x,z,.411,.532,2.49);
  }
  for(const z of [-46.93,-53.51])box(13.05,2.394,z,17.5,.191,.39,0x918675);
  for(const x of [5.52,10.55,15.58,20.61])box(x,2.446,-49.79,1.21,.08,.209,0xf8f2cd);
  const lower=rect(4.26,-80.16,21.84,-46.56);
  sides(lower,(i,w)=>{
    box(w/2,4.19,-.119,w+.005,2.85,.243,brown,mat.brick);
    box(w/2,2.832,.023,w,.153,.142,0x665248);
    if(i===0){
      // The doorway is at the head of the nine steps on Oxford Street.
      const x=21.84-steps[0][0];
      box(x,2.952,.089,2.8,2.68,.19,navy);panes(x,2.999,.166,2.48,2.52,3,bronze);
      panes(x,2.799,.227,.86,2.172,1,iron,0x83979a,null);
      post(x+.329,2.78,.347,.023,.667,cream);
      sign('oxford',x+2.156,3.24,.197,1.191,.479);
      box(x,4.411,.56,3.69,.18,1.79,0x5d5750);
      box(x,4.319,.817,.94,.021,.225,0xffe6b4);
      panes(11.25,4.031,.03,10.73,2.104,8,bronze);
      overhang(x,4.326,.298,3.34,1.195);
    }else{
      const n=i===2?6:11;
      for(let j=0;j<n;j++)if((i!==3||j!==3)&&j!==n-1)
        panes((j+.55)*w/n,4.391,.042,w/n-.35,1.474,2,bronze);
    }
  });
  const upper=rect(3.78,-80.64,22.36,-45.98);
  sides(upper,(i,w)=>{
    const n=i%2?24:13;
    box(w/2,8.82,-.113,w,6.779,.238,spandrel);
    for(let k=0;k<2;k++){
      const y=7.26+k*3.31;
      for(let j=0;j<n;j++){
        const x=(j+.5)*w/n;
        m.glass(x,y,.051,w/n-.083,2.177,(j+5*k+i)%7===1?0xb9b8aa:0x92aab3);
        m.glass(x,y-1.577,.034,w/n-.078,.856,0x425463);
        box(x,y+.447,.091,w/n,.053,.07,bronze);
      }
      for(const h of [y-1.091,y+1.091])box(w/2,h,.058,w,.08,.128,bronze);
    }
    for(let j=0;j<=n;j++){
      box(w*j/n,8.784,.073,.073,6.737,.16,j%3?0x666867:0xaaa99f);
      if(j%3===0)box(w*j/n,8.784,.159,.032,6.737,.036,0xc7c3b6);
    }
    for(const [y,h] of [[5.43,.199],[12.081,.319],[12.288,.111]])box(w/2,y,.028,w+.087,h,.221,y===12.081?iron:metal);
    overhang(w/2,5.339,-.43,w,.54);
  });
  slab(upper,5.59,.24,0x615a50);slab(upper,12.284,.221,0x565957);
  // Set back the pale equipment enclosure from the full black fascia.
  box(13.01,13.09,-59.22,14.72,1.694,22.29,0xbabbb6);
  box(13.01,13.97,-59.22,14.97,.174,22.51,0xcecec7);
  for(let j=0;j<11;j++)box(13.01,14.081,-69.86+j*2.135,14.9,.064,.065,0x92958e);
  for(const x of [8.32,17.97])for(let j=0;j<6;j++){
    const z=-67.94+j*3.34;
    box(x,14.19,z,1.52,.282,1.426,0x777e7e);
    box(x,14.353,z,1.32,.126,1.249,0xf1ede1);
  }
  box(13.08,14.32,-59.34,2.46,.556,15.32,0x626d6d);
  for(let j=0;j<13;j++)box(13.08,14.638,-66.3+j*1.166,2.28,.088,1.047,0x9db7bc);
  for(const x of [5.19,20.92]){
    for(const y of [12.77,13.21])box(x,y,-59.32,.041,.048,24.03,metal);
    for(let j=0;j<13;j++)post(x,12.766,-71.32+j*2,.028,.98,metal);
  }
  for(const x of [6.02,15.77]){
    box(x,12.759,-75.33,2.985,1.011,2.68,0x95988f);
    for(let j=0;j<6;j++)box(x,12.421+j*.14,-73.967,2.521,.079,.045,slate);
    post(x,14.2,-76.7,.055,4,metal);rod(x-.861,15.539,-76.7,x+.861,15.539,-76.7,.035,metal);
  }
  slab(annex,4.61,4.68,brown);slab(annex,4.73,.137,0x737576);
  obstacle(27.5,-75.35,11,9.3,4.74);
  sides(annex,(i,w)=>{
    if(i===3)return;
    box(w/2,2.32,0,w,4.58,.096,brown,mat.brick);
    panes(w/2,2.758,.093,w-.82,1.82,Math.floor(w/1.32),0xe6e0cd);
    for(const y of [1.687,3.808,4.59])box(w/2,y,.128,w+.05,.164,.159,cream);
  });
  local(32.94,-72.35,pi/2,()=>panes(0,1.224,.227,1.81,2.29,2,iron));
  fence([22.47,-70.61],[22.47,-46.19],1.131);
  finish('Bedford House · Oxford Street entry and open undercroft',350);
}

function cambridgeCorner(m){
  const {T,box,post,rod,solid,run,local,mat,sides,slab,sign,panes,sash,pitch,chimney,overhang,profile,fence,finish}=m;
  const trim=0x91aa9a,wall=0xeee7d9;
  slab(pub,6.86,6.91,wall);slab(pub,6.953,.123,slate);
  sides(pub,(i,w)=>{
    if(i===1||i===3)return;
    const front=i===0,side=i===4;
    if(front||side){
      const W=front?w:13.06;
      box(W/2,1.713,.044,W,3.37,.102,navy);
      box(W/2,3.32,.12,W+.021,.734,.206,navy);
      box(W/2,3.79,.166,W+.141,.176,.336,trim);
      sign('pub',W/2,3.361,.228,front?5.625:7.317,.615,navy);
      const n=front?3:7;
      for(let j=0;j<n;j++){
        const x=(j+.5)*W/n;
        const door=front?j===1:j===4;
        if(door){
          panes(x,1.417,.162,1.39,2.763,2,0x3c534c,0x786653,.312);
          for(const s of [-1,1]){
            box(x+s*.326,.443,.239,.577,.583,.128,navy);
            post(x+s*.139,1.153,.28,.022,.54,0xd6bc77);
          }
          box(x,.099,.246,1.694,.142,.461,stone);
        }else{
          panes(x,1.817,.112,W/n-.32,2.103,3,trim,0x997f6d);
          box(x,.74,.172,W/n-.186,.089,.263,trim);
          box(x,.389,.116,W/n-.293,.423,.088,0x354844);
        }
        box(x-W/n/2,1.541,.163,.159,3.022,.211,navy);
      }
      for(let j=0;j<(front?3:5);j++)sash((j+.5)*W/(front?3:5),5.22,1.073,1.754,j%2+3,.059,trim);
      for(const y of [6.462,6.727,6.924])box(w/2,y,.085,w+.07,.126,.268,y>6.8?navy:trim);
      for(let j=0;j<3;j++){
        const x=j*W/3,mid=x+W/6;
        for(const s of [-1,1])rod(mid,2.866,.42,mid+s*W/6,3.12,.42,.012,iron);
        for(let k=-2;k<=2;k++)post(mid+k*W/16,2.797+.096*Math.abs(k),.42,.041,.114,0xffdc8c);
      }
      if(side){
        sign('menu',10.25,1.75,.274,1.052,1.47);
        sign('road',3.15,4.048,.152,2.1,.337);
        for(const y of [4.34,5.496])box(1.33,y,.806,.085,.092,1.594,iron);
        local(1.33,.987,pi/2,()=>{
          const barrel=new T.CylinderGeometry(.568,.568,.19,24).rotateX(pi/2);
          solid(barrel,0,4.92,0,1,1,1,navy);
          for(const a of [0,pi])local(0,0,a,()=>sign('barrel',0,4.92,.108,.692,.836));
        });
        for(let j=0;j<3;j++){
          sash(14.73+j*3.3,5.002,1.05,1.657,j+1);
          panes(14.73+j*3.3,1.867,.055,1.404,1.721,3,trim);
        }
        for(const x of [13.25,w-.29])post(x,3.332,.173,.062,6.66,navy);
      }
    }else if(w>3){
      for(let j=0;j<4;j++)sash((j+.5)*w/4,5.101,1.03,1.64,1);
    }
  });
  local(3.67,7.36,-pi/2,()=>pitch(0,-6.459,15.68,6.548,6.97,1.81,3.05));
  box(6.68,7.076,26.08,5.791,.186,6.24,slate);
  chimney(8.91,16.12,6.84,9.27);chimney(5.28,22.32,6.84,8.47);
  const fan=(x,y,r)=>{
    const outline=Array.from({length:19},(_,j)=>[x+r*Math.cos(pi*j/18),y+r*Math.sin(pi*j/18)]);
    profile(outline,.164,.049,0x415256);
    for(let j=0;j<18;j++)rod(...outline[j],.237,...outline[j+1],.237,.054,cream);
    for(let j=2;j<18;j+=2)rod(x,y,.242,...outline[j],.242,.018,cream);
    box(x,y,.236,2*r,.076,.059,cream);
  };
  slab(press,10.82,10.88,brickRed);slab(press,10.89,.12,slate);
  sides(press,(i,w)=>{
    if(i===3&&w<4)return;
    const red=0xa9614b;
    box(w/2,5.455,-.084,w,10.81,.19,red,mat.brick);
    for(const [y,h] of [[.382,.704],[4.294,.133],[10.459,.27],[10.826,.192]])
      box(w/2,y,.098,w+.084,h,.247,y>4?cream:stone);
    if(i===0){
      const xs=[1.642,4.3,7.14,9.689];
      for(const [j,x] of xs.entries()){
        sash(x,8.982,1.32,1.611,j%3+3);sash(x,5.981,1.35,2.281,3+j%2);
        if(j===1||j===2){
          for(const s of [-1,1])box(x+s*.708,1.969,.147,.19,2.524,.25,cream);
          box(x,1.947,.093,1.258,2.409,.167,0x8c2723);
          for(const y of [1.226,1.933,2.691])for(const s of [-1,1])
            box(x+s*.292,y,.199,.497,.523,.048,0xab3830);
          box(x,1.672,.242,.362,.1,.051,0xd7b678);post(x+.448,1.898,.252,.039,.214,0xc7a46c);
          fan(x,3.148,.717);
        }else{
          sash(x,2.119,1.388,2.019,3,.073);fan(x,3.189,.698);
          panes(x,.405,.17,1.417,.49,3,iron);
        }
      }
      sign('press',5.686,2.533,.123,.914,.422);
      sign('cambridge',9.884,4.705,.167,2.299,.387);
      box(2.804,4.181,.634,.086,.087,1.25,iron);
      for(const a of [pi/2,-pi/2])local(2.804,.692,a,()=>sign('press',0,3.863,.021,.934,.433));
      for(const [a,b] of [[.032,3.38],[7.997,11.3]]){
        fence([a,1.214],[b,1.214],1.009);
        for(const u of [a,b])fence([u,.23],[u,1.214],1.009);
      }
    }else if(i!==3){
      for(let j=0;j<3;j++)for(let k=0;k<3;k++)
        sash((j+.5)*w/3,2.32+3.217*k,1.283,1.819,3+(j+k)%3);
      if(i===1)sign('lane',2.48,3.987,.189,2.424,.424);
    }
    post(.119,5.327,.172,.066,10.57,iron);overhang(w/2,10.489,.126,w,.519);
  });
  pitch(10.01,7.39,11.28,11.18,10.929,2.61);
  for(const x of [10.55,20.8])for(const z of [11.34,14.49])chimney(x,z,10.854,14.08,.89);
  finish('The Cambridge Hotel and Liverpool University Press',312);
}

function gordon(m){
  const {mat,box,slab,post,profile,local,ring,sides,run,panes,sign,overhang,finish,obstacle}=m;
  const masonry=0xa46852,frame=0xcdc8b9;
  const outline=ring(gordonId);
  const high=[[58.54,34.12],[53.31,34.16],[53.49,41.64],[25.2,41.64],
    ...outline.slice(4,11),[42.58,10.04],[58.58,10.076]];
  const low=[[25.217,41.59],[53.49,41.59],outline[2],outline[3]];
  const studio=[outline[10],outline[11],outline[12],[42.61,10.038]];
  // Split the north studios from the main teaching block. The ground
  // storey returns into the doorway, the upper ribbons continue above it.
  slab(high,10.82,.231,0x829198);slab(low,5.171,.174,0x84999e);
  sides(high,(i,w,a,b)=>{
    const east=i===high.length-1;
    box(w/2,7.09,-.115,w+.046,7.44,.253,masonry,mat.brick);
    box(w/2,10.882,0,w+.15,.196,.31,metal);
    const n=Math.round(w/1.641);
    if(w>3.24)for(const y of [5.302,8.716]){
      panes(w/2,y,.071,w-.591,1.964,n,frame,0x96b1be);
      box(w/2,y-1.031,.101,w-.474,.121,.279,stone);
      overhang(w/2,y+.977,.154,w-.549,.293);
    }
    if(east)return;
    box(w/2,1.747,-.105,w+.016,3.555,.224,masonry,mat.brick);
    if(w>3.05&&i!==2&&i!==3)panes(w/2,1.907,.054,w-.69,2.038,n,frame);
    if(w>3.4)post(.184,5.287,.144,.055,10.56,iron);
  });
  // Outer wall is slightly skewed relative to the road.
  for(const [a,b] of [[outline[13],outline[14]],[outline[16],outline[17]],[outline[17],outline[0]],[outline[14],outline[15]]]){
    run(b,a,w=>{
      box(w/2,1.716,-.093,w+.035,3.492,.206,masonry,mat.brick);
      if(w>3.09)panes(w/2,1.921,.054,w-.641,2.157,Math.round(w/1.599),frame);
      box(w/2,.296,.036,w,.513,.134,0x726458);
    });
  }
  local(57.4,entry,pi/2,()=>{
    box(0,1.737,-.106,4.71,3.516,.237,iron);
    panes(0,1.598,.04,4.45,2.903,6,metal);
    panes(0,1.324,.122,1.36,2.274,2,iron,0xa7bec0,null);
    for(const s of [-1,1]){
      post(s*.172,1.297,.241,.025,.72,cream);
      box(s*2.191,1.644,1.457,.196,3.29,.214,0xd9d1bf);
      obstacle(s*2.191,1.457,.23,.24,3.326);
    }
    box(0,3.381,1.02,5.288,.253,2.617,0x565f60);
    box(0,3.529,1.02,5.407,.084,2.704,metal);
    sign('gordon',0,3.354,2.362,4.933,.557);sign('studio',1.59,1.792,.226,.89,.542);
    box(0,.115,.969,3.673,.134,1.98,0xaca89c);
    local(0,1.95,-pi/2,()=>profile([[0,.039],[ramp,.045],[0,.182]],-1.296,2.592,stone));
    box(0,.188,.932,1.763,.019,1.34,slate);
  });
  sides(low,(i,w)=>{
    box(w/2,2.624,-.137,w,5.254,.29,0x98624d,mat.brick);
    if(i!==0&&w>4){
      panes(w/2,3.69,.082,w-.882,1.141,Math.round(w/1.529),metal);
      if(i===3)panes(w*.43,1.26,.064,1.969,2.426,2,iron);
    }
    box(w/2,5.229,.021,w+.12,.16,.245,metal);
  });
  sides(studio,(i,w)=>{
    box(w/2,2.02,-.101,w,4.047,.22,masonry,mat.brick);
    if(i===0||i===1)panes(w/2,2.42,.084,w-.785,1.776,Math.floor(w/1.67),metal);
    if(i===2){
      box(w*.227,1.361,.053,2.08,2.679,.116,0x444e50);
      for(const x of [2.46,11.25])box(x,3.34,.166,.364,.226,.341,cream);
      sign('no',w*.227,1.786,.137,.791,.347);
    }
    box(w/2,4.015,.061,w+.077,.167,.23,metal);
  });
  slab(studio,4.02,.21,slate);
  for(const [z,Z,y,Y] of [[9.98,14.66,4.16,5.86],[14.66,20.59,4.83,4.14]]){
    local(25.87,z,-pi/2,()=>{
      profile([[0,3.97],[Z-z,3.97],[Z-z,Y],[0,y]],-16.78,16.775,0x6f8384);
      for(let j=0;j<=28;j++)m.rod(0,y+.026,-.596*j,Z-z,Y+.026,-.596*j,.034,0xa6b0ab);
    });
  }
  local(25.95,14.669,0,()=>panes(8.21,5.337,.023,16.49,.944,14,metal));
  for(let j=0;j<12;j++)box(43.04+1.348*j,10.835,22.08,.024,.028,23.96,0x66737b);
  for(let j=0;j<5;j++)box(38.46,10.842,33.93+j*1.737,26.13,.042,.033,0x63777c);
  for(const [x,z] of [[48.4,17.03],[48.48,26.89],[32.56,36.89]]){
    box(x,11.25,z,1.804,.91,1.708,0x898d89);
    for(const u of [-.421,.421]){
      post(x+u,11.952,z,.297,.74,metal);post(x+u,12.312,z,.357,.099,slate);
    }
  }
  finish('Gordon Stephenson · studios, clerestory and recessed doors',320);
}

// The rear projections of the Georgian terrace are separate roof runs.
// Connect their garden doors to the cross paths between the party walls.
function returns(m){
  const {pitch,box,chimney,panes,local,finish}=m;
  for(const [x,z,X,Z] of [[40.76,-77.56,47.33,-71.84],[40.91,-63.62,47.29,-56.29],
    [40.39,-48.61,47.24,-35.41],[34.83,-35.21,47.36,-31.49],[39.43,-31.42,47.36,-27.43],
    [34.7,-21.95,47.28,-16.25],[44.57,-13.24,47.17,-9.52]]){
    pitch(x,z,X-x,Z-z,12.044,Math.min(1.89,(Z-z)*.27),Math.min(1.73,(X-x)*.37));
    if(X-x>5.9)chimney(x+.781,z+.63,12,13.846,.597);
  }
  for(const [x,z,X,Z] of [[41.78,-82.29,47.21,-77.66],[45.44,-71.69,47.21,-63.77],[44.76,-27.35,47.24,-22.07]]){
    box((x+X)/2,12.055,(z+Z)/2,X-x,.18,Z-z,0x676663);
  }
  for(let j=0;j<9;j++){
    const z=-77.21+j*7.977;
    box(49.453,12.518,z,2.721,1.806,1.67,0x74797b);
    box(49.43,13.486,z,2.961,.168,1.89,0x4a5056);
    local(48.07,z,-pi/2,()=>panes(0,12.857,.004,1.369,.936,2,cream));
  }
  for(const [x,z] of [[40.71,-75.2],[45.37,-64.28],[46.88,-52.69],[40.25,-39.26],[39.36,-29.21],[44.59,-14.25]]){
    local(x,z,-pi/2,()=>{
      box(0,1.419,.083,1.719,2.835,.238,0x55453c);
      box(0,1.373,.234,1.159,2.682,.142,0x35504d);
      panes(0,2.415,.322,.956,.364,3,cream);
      box(0,.153,.45,1.631,.211,.728,stone);
      box(0,2.908,.229,1.741,.118,.667,stone);
    });
  }
  finish('Bedford Street South · walled garden returns',244);
}
