import {flights,tread,ground,deck,apron,turn,upper,forecourt,grade1,grade2,rect,parkAxis} from './lennon-plan.js';
import {groveArt} from './grove-art.js';

const pi=Math.PI,iron=0x2c3238,steel=0xc5cac8,stone=0xbbb9b0,cream=0xd4c9b7;
export function terraces(T,m,mat,kit){
  const {local,box,solid,post,rod,profile,obstacle,face,slab}=m;
  const {run,edge,patch,lantern,bed,bin}=kit;
  const {pavers,flags,art}=mat;
  function guard(a,b,y=deck,h=1.09){
    run(a,b,len=>{
      const n=Math.ceil(len/1.53),p=Math.ceil(len/.127);
      box(len/2,y+.076,0,len,.061,.066,iron);
      box(len/2,y+h-.067,0,len,.067,.059,iron);
      rod(0,y+h,0,len,y+h,0,.034,steel);
      for(let i=0;i<=p;i++)box(len*i/p,y+h*.5,0,.022,h-.096,.033,iron);
      for(let i=0;i<=n;i++)box(len*i/n,y+h*.5,0,.054,h,.066,iron);
      obstacle(len/2,0,len,.072,y+h);
    });
  }
  function flight({x,z,yaw,w,n,low,high}){
    local(x,z,yaw,()=>{
      const rise=(high-low)/n,d=n*tread;
      for(let i=0;i<n;i++){
        const v=tread*i,y=low+rise*(i+1);
        box(0,y*.5,v+tread*.5,w,y,tread,i%2?0xbcbab3:0xc2beb5);
        box(0,y-.018,v-.004,w,.031,.012,0x484946);
        box(0,y+.003,v+.027,w,.01,.047,0x5d5c59);
        box(0,y+.007,v+.061,w,.009,.014,0xf0ecda);
        for(let j=1;j<Math.ceil(w/1.47);j++)
          box(w*(j/Math.ceil(w/1.47)-.5),y+.003,v+.214,.015,.007,.319,0x777572);
      }
      // Corduroy hazard paving has ribs transverse to the direction of travel.
      for(const [v,y] of [[-.62,yaw?.075:low],[d+.62,high]]){
        box(0,y+.008,v,w,.016,.8,0xaaa9a5);
        for(let j=-8;j<=8;j++)box(0,y+.019,v+j*.047,w,.012,.024,0xc3c1bb);
        for(let j=1;j<w/.4;j++)box(-w/2+j*.4,y+.019,v,.012,.023,.79,0x93938e);
      }
      const side=w*.5-.084;
      for(const u of w<3?[-side,side]:[-side,0,side]){
        if(u){
          local(u,0,-pi/2,()=>profile([[0,0],[d,0],[d,high+.126],[0,low+.126]],-.08,.16,stone));
        }
        const count=Math.ceil(d/1.31);
        for(let j=0;j<=count;j++){
          const v=d*j/count,y=low+(high-low)*j/count;
          box(u,y+.498,v,.059,1.019,.073,iron);
        }
        for(const h of [.671,.964]){
          rod(u,low+h,0,u,high+h,d,.034,steel);
          for(const [v,y,s] of [[0,low,-1],[d,high,1]])rod(u,y+h,v,u,y+h,v+s*.39,.034,steel);
        }
        for(const [v,y] of [[-.39,low],[d+.39,high]])rod(u,y+.671,v,u,y+.964,v,.031,steel);
        obstacle(u,d*.5,.093,d+.672,high+.972);
      }
    });
  }
  // Upper brick walk wraps both faces, ending over the lower court.
  slab(upper,deck-.021,deck-.021,cream);
  patch(upper,deck,pavers,0xfff1df);
  patch(rect(-10.65,1.96,.57,26.17),deck+.012,flags,0xfaf0e2);
  patch(rect(.56,18.76,1.53,25.31),deck+.012,flags);
  for(const [a,b] of [[[31,2.7],[31,16.3]],[[31,16.3],[28.73,16.3]],[[28.73,16.3],[28.73,19.33]],
    [[-10.65,26.17],[.54,26.17]]]){
    guard(a,b);run(a,b,w=>box(w/2,deck*.5-.011,0,w,deck+.016,.14,cream));
  }
  // Two inclined arms. A five-step cut-through from the public footway
  // enters the common level landing at the western end.
  function ramp(z0,z1,heights){
    for(let i=1;i<heights.length;i++){
      const [x,y]=heights[i-1],[X,Y]=heights[i];
      patch(rect(x,z0,X,z1),u=>y+(Y-y)*(u-x)/(X-x),pavers);
      for(const z of [z0,z1])profile([[x,0],[X,0],[X,Y-.006],[x,y-.006]],z-.028,.056,cream);
    }
  }
  ramp(-10.55,-7.42,[[2.04,turn],[5,turn],[26,apron]]);
  ramp(-4.96,-2.5,[[2.04,turn],[5,turn],[24.6,deck],[26,deck]]);
  patch(rect(2.04,-7.42,5,-4.96),turn,pavers);
  profile([[5,0],[24.6,0],[24.6,deck+.084],[5,turn+.084]],-4.99,.119,cream);
  guard([2,-2.5],[24.6,-2.5]);
  for(const [a,b] of [[[2,-10.55],[2,-2.5]],[[5,-7.42],[26,-7.42]],[[5,-7.42],[5,-4.96]],
    [[5,-4.96],[26,-4.96]],[[5,-10.55],[26,-10.55]],[[26,-7.42],[26,-2.54]]])
    run(a,b,w=>obstacle(w/2,0,w,.094,1.94));
  bed(rect(5,-7.42,26,-4.96),(x,z)=>grade1(x)+.076,.73,2.9);
  bed(rect(5,-12.45,26,-10.55),(x,z)=>ground+.081+(grade1(x)-ground)*(z+12.45)/1.9,1.13,4.27);
  obstacle(15.49,-11.48,20.86,1.68,.76);
  edge([[5,-10.55],[5,-12.45],[25.51,-12.45],[26,-11.93],[26,-10.55]]);
  // The street falls gently toward Grove. Fan triangles keep the corner
  // apron level with the bottom of the Oxford Street flight.
  patch([[26,-12.45],[38,-12.45],[31,-10.55],[26,-10.55]],forecourt,pavers);
  patch(rect(26,-10.55,31,-6.68),apron,pavers);
  patch([[31,-10.55],[38,-12.45],[38,-6.68],[31,-6.68]],forecourt,pavers);
  patch([[38,-12.45],[46,-12.45],[46,-5.12],[40.82,-5.12],[40.82,-6.68],[38,-6.68]],.075,pavers);
  patch([[35.94,-2.5],[parkAxis(-2.5)-1.49,-2.5],[parkAxis(2.7)-1.49,2.7],[35.94,2.7]],.075,pavers);
  // Rounded planting island. Its peak touches both sets of handrails.
  const arc=Array.from({length:10},(_,i)=>{
    const t=pi*i/18;return [31+4.94*Math.sin(t),-2.5-4.18*Math.cos(t)];
  });
  const peak=[31,-2.5];
  for(let i=1;i<arc.length;i++){
    const a=arc[i-1],b=arc[i];
    const plane=(x,z)=>deck-.042-(deck-.238)*((x-31)*Math.sin((i-.5)*pi/18)/4.94-(z+2.5)*Math.cos((i-.5)*pi/18)/4.18);
    bed([peak,a,b],plane,1.018,6.08);
  }
  edge(arc,.254,.157);
  for(let i=1;i<arc.length;i++)
    run(arc[i-1],arc[i],w=>obstacle(w/2,0,w,.134,.57));
  patch([[31,-6.68],[parkAxis(-6.68)-1.49,-6.68],[parkAxis(-2.5)-1.49,-2.5],...arc.slice(1).reverse()],.074,pavers);
  const bank=[[31,2.7],[35.94,2.7],[35.94,16.3],[31,16.3]];
  bed(bank,(x,z)=>.54+(35.94-x)*.142,1.03,4.7);
  for(const [a,b] of [[bank[1],bank[2]],[bank[2],bank[3]]]){
    run(a,b,len=>{
      box(len/2,.297,0,len+.14,.614,.151,cream);
      obstacle(len/2,0,len+.14,.151,.604);
    });
  }
  bed([[36,2.7],[37.69,2.7],[37.46,16.3],[36,16.3]],.094,.53,4.38);
  for(const p of [[25.68,-7.56],[31.29,-6.63],[36.18,3.32],[34.94,15.2]])lantern(...p);
  bin(24.84,-12.94,pi);
  for(const f of flights)flight(f);

  // Concrete poster wall and glass-topped planting deck between the two
  // entrances from Oxford Street.
  const glass=new T.MeshLambertMaterial({color:0xd0e4e5,transparent:true,opacity:.18,depthWrite:false});
  box(-.62,1.139,-6.75,5.27,2.278,8.52,0xb5aea0);
  obstacle(-.62,-6.75,5.27,8.52,3.24);
  box(-.62,2.281,-6.75,5.31,.129,8.56,iron);
  bed(rect(-3.14,-10.89,1.9,-2.58),2.351,.784,3.1);
  for(const [a,b] of [[[2,-11],[-3.25,-11]],[[-3.25,-11],[-3.25,-2.5]],[[2,-2.5],[2,-11]]]){
    run(a,b,len=>{
      const n=Math.ceil(len/1.2);
      box(len/2,2.133,0,len,.047,.125,stone);
      for(let j=0;j<n;j++){
        box(len*(j+.5)/n,2.821,0,len/n-.016,.939,.02,0xffffff,glass);
        box(len*j/n,2.824,0,.02,.94,.023,steel);
        box(len*j/n,1.1,0,.013,2.11,.049,0x908d82);
      }
      box(len/2,3.304,0,len,.021,.03,steel);
      for(let j=0;j<2;j++){
        const x=len*(.31+.38*j);
        box(x,1.052,.048,.96,1.484,.056,iron);
        face(x,1.052,.081,.914,1.429,art[(j+(len>6?1:0))%3]);
      }
    });
  }
  for(const x of [-9.8,-7.75,-5.65]){post(x,.498,-10.77,.114,.896,stone);obstacle(x,-10.77,.211,.211,.947)}
  // Colonnade along Brett's raised east frontage, with the campus map
  // facing the street. Leave the full width of the through-walk open.
  box(-10.225,5.971,9.4,2.17,.366,33.53,stone);
  for(let z=-7.08;z<26;z+=3.99){
    box(-9.395,2.938,z,.353,5.876,.351,0xd7cfc0);obstacle(-9.395,z,.353,.351,5.93);
  }
  for(let i=0;i<12;i++){
    const z=-3.9+i*2.47;
    box(-10.424,3.744,z,.135,3.986,2.47,0x263034);
    local(-10.34,z,pi/2,()=>m.glass(0,3.744,0,2.412,3.91));
  }
  // The front of Brett returns towards its recessed Oxford Street lobby.
  // The concrete sill sits over the vertical ventilation grilles.
  box(-13.31,5.971,-6.72,8.02,.366,3.68,stone);
  for(const x of [-16.98,-13.19,-9.4]){
    box(x,2.98,-8.36,.375,5.96,.378,0xd4cfc1);
    obstacle(x,-8.36,.375,.378,5.96);
  }
  box(-13.83,2.91,-6.57,6.68,5.79,2.69,0xbdb6a5);
  obstacle(-13.83,-6.57,6.68,2.69,5.79);
  local(-13.83,-7.93,pi,()=>{
    box(0,4.066,0,6.66,3.426,.147,iron);
    for(let j=-3;j<=3;j++){
      m.glass(j*.94,4.08,.083,.882,3.327,0xb4cee1);
      for(let k=-3;k<=3;k++)box(j*.94+k*.116,1.169,.031,.071,1.72,.109,0x555248);
    }
    box(0,2.19,.097,6.717,.161,.292,cream);
    box(0,4.935,.104,6.66,.071,.082,iron);
  });
  local(-13.61,-10.74,pi,()=>{
    const g=groveArt(T);
    box(0,1.21,0,1.71,2.36,.168,iron);
    solid(new T.PlaneGeometry(),0,1.21,.091,1.687,2.326,1,0xffffff,g.decals,g.art[2]);
    box(0,1.792,.101,1.66,.365,.015,0xefeee9);
    m.label('Campus map',.131,1.803,.134,1.023,.208,0x203361,false);
    obstacle(0,0,1.71,.178,2.4);
  });
  kit.lawn([[-17.32,-11.72],[-13.83,-11.72],[-12.88,-11.03],[-12.48,-8.09],[-17.32,-8.09]],.07);
  // The landing beyond the flight opens onto the plaza at the west doors.
  for(const [a,b] of [[3.91,9.64],[13.33,17.25]]){
    box(-4.3,deck+.194,(a+b)/2,2.89,.386,b-a,cream);
    bed(rect(-5.58,a+.12,-3.02,b-.12),deck+.389,.645,3.15);
    obstacle(-4.3,(a+b)/2,2.89,b-a,deck+.6);
  }
  for(const z of [5.26,14.62,23.81])lantern(-8.818,z,deck);
}
