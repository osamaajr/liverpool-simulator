import {retail,retailHeight,shopDepth} from './mount-pleasant.js';

// Mount Pleasant stationing. Depth into the Guild is negative local Z.
export function guildShop(m,{art,timber,lights}){
  const {box,local,post,piece,glass,face,obstacle,sit,finish}=m;
  const {front,back,gates,link,side}=retail;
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
  panel(18.72,side,back,22,0xc2b39f);
  panel(link,side,2,5.5,0xb4b2aa);
  panel(link,side,5.5,back,0xb4b2aa);
  wall(15.56,-4,.14,8);
  wall(36.58,-6,.16,12);
  wall(link,-7,.16,10);
  wall((link+side)/2,-2,side-link,.13);
  wall(38.95,-12,4.7,.13,green);
  wall(31.98,-22,25.06,.16,0xbca789);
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
  // Enclose the high bay above the dining area and the change in
  // ceiling height at the link. Leave the clerestory above the beams.
  box(32,4.46,-22,25.4,3.18,.19,oak,timber);
  box(side,4.44,-19,.18,3.05,6.15,ink);
  box(32,4.48,-16,25.48,2.92,.18,ink);
  box(19.38,4.55,-19,.22,2.94,6.15,oak,timber);
  for(const x of [22,26,30,34,38,42]){
    box(x,3.76,-16.11,3.8,1.22,.05,0xb7cfd4);
    box(x,2.14,-21.87,3.72,2.41,.12,green);
    face(x,2.14,-21.79,3.54,2.24,art.banners[x%4?0:1]);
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
  // Open street doors, with sidelights and overhead automatic operator.
  for(const s of [-1,1]){
    const x=front+s*.995;
    glass(x,.72,.04,.39,2.42);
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
      for(let i=0;i<3;i++){
        const u=(i-1)*.49,col=[0x1c2e5b,0x99373c,0x365744,0xe4d6b7][(j+i)%4];
        box(u,.72,.149,.38,.79,.08,col);
        box(u,1.02,.151,.476,.226,.087,col);
        box(u,.89,.198,.206,.047,.013,white);
        box(u,.073,.15,.41,.27,.24,col);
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
        const col=goods[(i+2*k+Math.floor(x))%goods.length];
        const z=-d+(i-4)*.282,h=.19+.029*((i+3*k)%5);
        box(x,y+.026+h/2,z,.76,h,.253,col);
        box(x,y+.035+h*.53,z,.766,.046,.185,white);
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
  }
  finish('Guild Shop · Mount Pleasant and Courtyard entrances');
  // Leave a continuous aisle along the windows and between the tables.
  box(32,5.88,-19,25.24,.23,6.1,ink);
  for(const x of [21.5,25.6,29.7,33.8,37.9,42]){
    const y=retailHeight(x,19);
    post(x,y+.39,-19,.082,.78,ink);
    box(x,y+.76,-19,1.93,.092,.97,oak,timber);
    obstacle(x,-19,1.93,.97,y+.81,y-.1);
    for(const s of [-1,1]){
      const z=-19+s*.99,h=retailHeight(x,-z);
      box(x,h+.245,z,1.97,.49,.49,green);
      sit(x,h+.49,z,1.97,s>0?0:Math.PI,'table');
      obstacle(x,z,1.97,.49,h+.49,h-.1);
    }
    post(x,4.7,-19,.022,2.25,ink);
    post(x,3.56,-19,.38,.19,0xffefc5,lights);
  }
  local(43,-6,Math.PI,()=>{
    box(0,2.38,0,3.34,.44,.132,green);
    face(0,2.38,.075,2.04,.259,art.text('THE SPHINX'));
    for(const t of [-1,1])piece(1.33,2.38+t*.06,.08,.17,.034,.02,white,t*.72);
    for(const t of [-1,1])post(t*1.23,2.73,0,.014,.32,ink);
  });
  finish('Guild Courtyard · shop aisle and Sphinx link');
}
