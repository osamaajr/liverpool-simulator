import {retail,retailHeight,shopDepth} from './mount-pleasant.js';

// Mount Pleasant stationing. Depth into the Guild is negative local Z.
export function guildShop(m,{art,timber,lights}){
  const {box,local,post,piece,glass,face,obstacle,sit,finish}=m;
  const {back,gates,link,side}=retail;
  const ink=0x273336,white=0xf1eee5,oak=0xd6ad79,green=0x136453,metal=0x9ca9ad;
  const floor=-shopDepth;
  function wall(x,z,w,d,colour=white){
    box(x,1.36,z,w,3.86,d,colour);
    obstacle(x,z,w,d,3.3,floor);
  }
  // The first part of the floor is level. At the gates it meets the
  // longitudinal grade of The Street. The pub link rises the other way.
  function panel(a,b,d,D,colour){
    const x=(a+b)/2,y=retailHeight(x,d),Y=retailHeight(x,D);
    local(x,-(d+D)/2,Math.PI/2,()=>{
      piece(0,(y+Y)/2-.068,0,Math.hypot(D-d,Y-y),.15,b-a,colour,Math.atan2(Y-y,D-d));
    });
  }
  panel(15.55,36.6,0,9.5,0xb4b2aa);
  panel(15.55,36.6,9.5,back,0xb4b2aa);
  for(let i=1;i<28;i++)box(15.55+i*.75,floor+.008,-4.75,.009,.002,9.5,0x958f86);
  for(let i=1;i<13;i++)box(26.075,floor+.008,-i*.75,21.05,.002,.01,0x958f86);
  panel(18.72,side,back,22,0xc2b39f);
  panel(link,side,2,5.5,0xb4b2aa);
  panel(link,side,5.5,back,0xb4b2aa);
  wall(15.56,-4,.14,8);
  wall(36.58,-6,.16,12);
  wall(link,-7,.16,10);
  wall((link+side)/2,-2,side-link,.13);
  wall(38.95,-12,4.7,.13,green);

  wall(side,-16,.16,12,0x8a6b57);
  box(44.47,1.4,-10.03,.44,3.24,.18,0x8a6b57);
  for(const d of [7,9,11]){
    box(43,2.811,-d,1.66,.035,.21,0xfff9e8,lights);
    box(link+.096,1.25,-d,.06,1.48,1.04,ink);
    local(link+.136,-d,Math.PI/2,()=>face(0,1.25,0,.94,1.39,art.banners[d===9?1:0]));
  }
  for(const d of [15,17,19,21]){
    box(side-.1,1.13,-d,.079,2.64,1.79,oak,timber);
    box(side-.16,1.3,-d,.06,.39,1.38,green);
  }
  // Return along the diagonal side of the Guild lobby.
  local(15.55,-8,Math.atan2(3.6,3.17),()=>wall(2.4,0,4.8,.14,oak));
  wall(18.72,-11.8,.15,.49);
  box(26.02,2.92,-6,21.1,.16,12,white);
  box(42.99,2.92,-7,3.5,.16,10,white);
  for(let i=0;i<7;i++){
    const x=17.25+2.85*i;
    box(x,2.83,-6,.24,.065,11.8,metal);
    box(x,2.79,-6,.16,.028,11.6,0xfff8db,lights);
  }
  shopFront(m,{art});
  // Fixed glazing between the two 1.50 m security lanes.
  for(const [a,b] of [[18.72,gates[0]-.87],[gates[0]+.87,gates[1]-.87],[gates[1]+.87,36.6]]){
    const n=Math.ceil((b-a)/1.48),w=(b-a)/n;
    obstacle((a+b)/2,-back,b-a,.12,3,floor);
    for(let i=0;i<n;i++){
      const x=a+w*(i+.5);
      glass(x,1.21,-back,w-.04,3.08);
      box(x-w/2,1.21,-back,.065,3.24,.11,ink);
      box(x,.63,-back,w,.08,.13,green);
    }
  }
  box(27.66,2.52,-back,17.88,.61,.19,green);
  for(const x of gates){
    local(x,-back,Math.PI,()=>face(0,2.53,.108,2.18,.39,art.text('Guild Shop')));
    for(const s of [-1,1]){
      const u=x+s*.81;
      box(u,.302,-11.71,.12,1.32,.58,metal);
      box(u,.327,-11.71,.131,1.05,.43,white);
      box(u,.91,-11.71,.135,.041,.471,green);
      obstacle(u,-11.71,.12,.58,1,floor);
    }
  }
  // Wall bays leave a clear perimeter aisle beside the freestanding stock.
  for(const [x,dir] of [[15.75,1],[36.39,-1]])for(let j=0;j<(dir>0?4:6);j++){
    local(x,-1.13-j*1.69,dir*Math.PI/2,()=>{
      box(0,.702,0,1.62,2.39,.19,oak,timber);
      box(0,1.67,.115,1.57,.38,.07,green);
      box(0,1.397,.14,1.56,.055,.24,0xffefd7,lights);
      face(0,1.67,.156,1.12,.244,art.text('Guild Shop'));
      m.rod(-.766,1.32,.148,.766,1.32,.148,.014,metal);
      for(let i=0;i<3;i++){
        const u=(i-1)*.49,col=[0x1c2e5b,0x99373c,0x365744,0xe4d6b7][(j+i)%4];
        box(u,.72,.149,.38,.79,.08,col);
        box(u,1.02,.151,.476,.226,.087,col);
        m.rod(u,1.33,.144,u,1.075,.144,.011,ink);
        for(const s of [-1,1]){
          m.piece(u+s*.194,.853,.151,.097,.47,.086,col,s*.115);
          m.piece(u+s*.042,1.116,.202,.104,.017,.013,white,s*.48);
        }
        box(u,.53,.197,.246,.121,.017,col);
        face(u,.89,.204,.287,.069,art.text('Guild Shop'));
        for(let n=0;n<4;n++)box(u,.023+.07*n,.15,.41,.064,.24,n%2?col:ink);
      }
      box(0,-.086,.12,1.61,.042,.31,white);
      obstacle(0,.1,1.63,.33,1.94,floor);
    });
  }
  // Double-sided gondolas. Keep the entrance axis, perimeter and a
  // transverse aisle free so every run can be reached from either end.
  const goods=[0xa93930,0xe8b341,0xf5e7c4,0x368287,0x385083,0x739349];
  for(const x of [18,23.52,28.82,31.32,35.02])for(const d of [3.48,8.14]){
    box(x,.23,-d,.09,1.46,2.62,ink);
    obstacle(x,-d,.88,2.65,1.02,floor);
    for(let k=0;k<4;k++){
      const y=floor+.16+k*.36;
      box(x,y,-d,.87,.05,2.62,white);
      for(let i=0;i<9;i++){
        const col=goods[(Math.floor(i/3)+2*k+Math.floor(x))%goods.length];
        const z=-d+(i-4)*.282,h=.19+.029*((i+3*k)%5);
        if(x===28.82){
          for(const s of [-1,1]){
            const u=x+s*.301;
            post(u,y+.143,z,.103,.23,col);
            post(u,y+.132,z,.105,.077,white);
            post(u,y+.277,z,.054,.039,ink);
          }
        }else{
          box(x,y+.026+h/2,z,.76,h,.253,col);
          box(x,y+.035+h*.53,z,.766,.046,.185,white);
          box(x,y+.027+h*.22,z,.766,.013,.113,ink);
        }
        if(i%3===1)box(x,y,z,.885,.047,.106,0xffda71);
      }
    }
    box(x,1,-d,.91,.072,2.67,green);
    for(const s of [-1,1]){
      box(x,.24,-d+s*1.31,.87,1.51,.042,oak,timber);
      box(x,.76,-d+s*1.34,.72,.28,.038,green);
      local(x,-d+s*1.34,s===1?0:Math.PI,()=>face(0,.76,.026,.59,.126,art.text('Guild Shop')));
    }
  }
  box(25.94,floor+.45,-3.46,.9,.9,3.61,oak,timber);
  box(25.94,floor+.876,-3.46,1,.048,3.69,ink);
  obstacle(25.94,-3.46,1,3.69,.39,floor);
  for(const d of [2.46,4.46]){
    post(25.94,.53,-d,.05,.28,ink);
    box(25.94,.74,-d,.11,.33,.47,ink);
    box(25.878,.74,-d,.019,.277,.41,0x47737a);
    box(25.65,.432,-d,.172,.077,.37,metal);
    box(26.264,.502,-d,.138,.209,.18,ink);
    box(26.264,.614,-d,.094,.024,.131,0x79b099);
  }
  finish('Guild Shop · Mount Pleasant and Courtyard entrances');
  local(43,-6,Math.PI,()=>{
    box(0,2.38,0,3.34,.44,.132,green);
    face(0,2.38,.075,2.04,.259,art.text('THE SPHINX'));
    for(const t of [-1,1])piece(1.33,2.38+t*.06,.08,.17,.034,.02,white,t*.72);
    for(const t of [-1,1])post(t*1.23,2.73,0,.014,.32,ink);
  });
  finish('Guild Courtyard · shop aisle and Sphinx link');
}

// Keep the street sign, sidelights and door operator independently of the store.
export function shopFront({box,face,obstacle},{art}){
  const front=retail.front,floor=-shopDepth;
  const ink=0x273336,white=0xf1eee5,green=0x136453,metal=0x9ca9ad;
  for(const s of [-1,1]){
    const x=front+s*.995;
    face(x,.72,.04,.39,2.42,art.glass);
    box(x,.62,.09,.4,.054,.04,white);
    obstacle(x,.04,.4,.11,2.43,floor);
    for(const dx of [.8,1.2])box(front+s*dx,.97,.055,.054,2.96,.14,metal);
  }
  box(front,2.28,.04,2.44,.75,.22,metal);
  box(front,2.67,-.13,2.44,.24,.48,ink);
  box(front,1.89,.05,.48,.08,.29,ink);
  face(front,2.261,.164,2.37,.692,art.shopHeader);
  for(const s of [-1,1]){
    face(front+s*.986,.991,.126,.145,.204,art.sticker);
    box(front+s*.988,-.421,.08,.391,.135,.106,metal);
  }
  box(front,floor+.018,-.61,2.5,.023,1.26,ink);
}
