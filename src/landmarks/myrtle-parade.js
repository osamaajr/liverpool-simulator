import {rng,toPts} from '../geom.js';
import {line,exterior} from './exterior.js';
import {surfaces} from './surfaces.js';
import {paradeArt} from './myrtle-parade-art.js';

export const ids=['w86314567','w86314568','w596647454','w596647448','w596647461','w596647460'];

// Walking east from Catharine Street. Retain both setbacks of the parade
// and the gap at Mulberry Street rather than stretching one retail strip.
export function myrtleParade(T,data,buildings){
  const mats=surfaces(T),art=paradeArt(T),m=exterior(T,buildings,{...mats,...art});
  const {box,face,rod,post,overhang,glass,obstacle}=m,{windows,signs,displays}=art;
  const brick=mats.brick,black=0x222328,steel=0xb9bdba,stone=0xd4cbbc,red=0xc33932;
  const rand=rng(402),pi=Math.PI;
  let width,ring,wall,top;
  function side(e){
    const frame=line(ring[(e+1)%ring.length],ring[e]);
    m.orient(frame);return width=frame.len;
  }
  function shell(i,h,c){
    wall=c;top=h;
    ring=toPts(data.buildings.find(b=>b.id===ids[i]).rings[0]);
    const low=i===5?16.55:h;
    m.matrix.identity();m.slab(ring,low,.16,0x424249);
    if(i===5){
      const w=side(6);
      // The high street wing ends short of the two rear wings.
      box(w/2,h-.09,-7.745,w,.18,15.49,0x424249);
      box(w/2,(low+h)/2,-15.35,w,h-low,.28,c,brick);
    }
    for(let e=0;e<ring.length;e++){
      const w=side(e);
      const roof=i===5&&e!==6?low:h;
      box(w/2,roof/2-.1,-.39,w,roof+.13,.24,c,brick);
      box(w/2,roof-.14,-.09,w,.19,.26,black);
      if(i===5&&(e===5||e===7)){
        const x=e===5?7.745:w-7.745;
        box(x,(h+low)/2-.08,-.39,15.49,h-low+.11,.24,c,brick);
        box(x,h-.14,-.09,15.49,.19,.26,black);
      }
      box(w/2,.13,-.12,w,.26,.28,0x574b45);
    }
  }
  function panel(x,y,w,h,c=wall){
    box(x,y,-.14,w,h,.28,c,brick);
  }
  function windowBay(x,y,w,h,sash=false,detail=true){
    const frame=sash?0xe6e2d5:black;
    // Sashes on the terrace and ground floor openings have a solid wall
    // behind them. The upper floors have actual recessed openings.
    const z=sash||y<4?.06:0;
    box(x,y,z-.13,w+.11,h+.11,.215,frame);
    face(x,y,z-.012,w,h,windows[Math.floor(rand()*windows.length)]);
    if(!detail)return;
    box(x,y,z+.016,w,.055,.05,frame);
    box(x,y-h/2-.056,z+.019,w+.16,.083,.18,sash?stone:frame);
    if(sash){
      for(const s of [-1,1]){
        box(x+s*w/6,y,z+.005,.025,h,.026,frame);
        box(x,y+s*h/4,z+.004,w,.023,.026,frame);
      }
      const cap=y+h/2+.05,u=w/2+.08;
      m.profile([[x-u,cap],[x+u,cap],[x+u+.08,cap+.28],[x-u-.08,cap+.28]],-.04,.13,0xc1b7a7);
    }else if(w>1.56)box(x-w*.18,y,z+.014,.052,h,.072,frame);
  }
  // Split brick spandrels and reveals around each window. Balcony doors
  // are full height, but the adjacent single lights have raised sills.
  function apartments(lo,hi,floors,n,balconies=false,full=true){
    const step=(top-4.35)/floors,bay=(hi-lo)/n;
    for(let j=0;j<n;j++){
      const balc=balconies&&j%4===2;
      const x=lo+(j+.5)*bay,w=balc?2.15:balconies?1.03:bay*(j%3===1?.42:.69);
      const h=balc?2.5:2.15,base=balc?.05:.49,pier=(bay-w-.1)/2;
      for(const s of [-1,1])panel(x+s*(bay-pier)/2,(top+4.35)/2,pier,top-4.35);
      for(let k=0;k<floors;k++){
        const y=4.35+k*step;
        if(base>.05)panel(x,y+base/2,w+.1,base);
        panel(x,y+(base+h+step)/2,w+.1,step-base-h);
        windowBay(x,y+base+h/2,w,h,false,full);
        if(balc){
          box(x,y,-.01,2.31,.24,.34,black);
          box(x,y,.51,2.32,.24,1.16,black);
          glass(x,y+.6,1.067,2.27,.93,0xc8d6db);
          box(x,y+1.09,1.07,2.31,.05,.06,steel);
          for(const s of [-1,0,1])box(x+s*1.12,y+.61,1.07,.045,.98,.05,steel);
          for(const s of [-1,1])box(x+s*1.12,y+1.09,.54,.045,.045,1.08,steel);
          overhang(x,y-.12,.055,2.3,1.2);
        }
      }
    }
  }
  function fascia(key,a,b,c,y=3.44,h=.98,logoWidth=b-a-.06){
    const x=(a+b)/2;
    box(x,y,.083,b-a,h,.22,c);
    if(key)face(x,y,.204,Math.min(b-a-.03,logoWidth),h-.02,signs[key]);
    box(x,y+h/2,.094,b-a+.02,.052,.26,black);
    overhang(x,y-h/2,.1,b-a,.43);
  }
  function blade(x,y,key,c){
    box(x,y,.52,.13,.69,1.03,c);
    for(const s of [-1,1])m.local(x+s*.074,.56,s*pi/2,()=>face(0,y,0,.92,.65,signs[key]));
  }
  function front(a,b,display,door=-1,h=2.96,trim=black){
    const left=a+.07,right=b-.07;
    function panes(l,r,entrance){
      const w=r-l,x=(r+l)/2,d=entrance?-.13:0;
      if(w<.08)return;
      box(x,h/2,d-.075,w,h,.12,trim);
      const background=entrance?7:display;
      face(x,h/2+.075,d,w-.074,h-.22,displays[background]);
      glass(x,h/2+.075,d+.03,w-.08,h-.24,0xc5d5d9);
      box(x,2.35,d+.037,w,.08,.07,trim);
      const n=entrance?1:Math.ceil(w/1.95);
      for(let j=0;j<=n;j++)box(l+j*w/n,h/2,-.063,.068,h,.24,trim);
      if(entrance){
        box(x,1.24,d+.04,.067,2.24,.08,trim);
        for(const s of [-1,1]){
          box(x+s*.125,1.16,d+.124,.032,.62,.038,steel);
          for(const t of [-1,1])box(x+s*.125,1.16+t*.28,d+.087,.032,.029,.084,steel);
          for(let j=0;j<6;j++)box(x+s*(.13+j*.11),1.52,d+.054,.036,.036,.009,stone);
        }
        box(x,.09,.075,w,.09,.45,0x373438);
      }
    }
    if(door<0)panes(left,right,false);
    else{
      const c=Math.max(left+.84,Math.min(door,right-.84));
      panes(left,c-.84,false);panes(c-.84,c+.84,true);panes(c+.84,right,false);
    }
  }
  function cashMachine(x,hue){
    box(x,1.3,.108,1.02,1.79,.21,steel);
    box(x,1.14,.245,.84,1.21,.12,black);
    box(x,1.34,.312,.48,.34,.027,0x6b99a8);
    box(x,.92,.331,.54,.06,.088,steel);
    face(x,1.958,.232,.88,.33,signs.cash,hue);
  }
  function bollard(x,z){
    post(x,.51,z,.065,.92,steel);post(x,.99,z,.064,.036,0xe1e0d7);
    post(x,.92,z,.066,.026,0x707177);post(x,.08,z,.089,.05,0x585b5d);
    obstacle(x,z,.155,.155,1.01);
  }

  // The former Ritz hall on the corner has a raised triple-arched parapet.
  shell(0,8.42,0x986553);
  for(const e of [0,2]){
    const w=side(e);
    panel(w/2,4.16,w,8.3);
    for(let x=2.15;x<w;x+=4.67){
      box(x,5.9,.042,1.12,2.24,.11,black);
      box(x,4.76,.093,1.27,.1,.18,0x5a5146);
      for(let j=0;j<7;j++)box(x,5.05+.17*j,.112,1.08,.052,.055,0x585454);
      rod(x+1.54,.18,.071,x+1.54,8.36,.071,.064,black);
    }
  }
  const ritz=side(1);
  panel(ritz/2,6.16,ritz,4.28);
  panel(ritz/2,8.96,7.3,1.55);
  for(const [x,y,w] of [[ritz/2,9.75,7.42],[ritz/2,5.12,ritz],[ritz/2,4.09,ritz]])box(x,y,.063,w,.124,.29,0x877561);
  for(const s of [-1,1]){
    rod(ritz/2+s*3.34,.21,.127,ritz/2+s*3.34,8.47,.127,.06,black);
    box(ritz/2+s*5.7,6.05,.015,1.41,2.04,.12,0x6d5746);
  }
  for(const dx of [-5.7,-1.76,0,1.76,5.7]){
    const x=ritz/2+dx;
    box(x,6.05,.08,1.16,1.79,.09,black);
    for(let k=0;k<14;k++)box(x,5.22+.09*k,.139,1.12,.03,.046,0x55504d);
    if(Math.abs(dx)<3){
      const arch=[[x-.58,6.91],[x+.58,6.91]];
      for(let j=0;j<=12;j++){
        const u=j*pi/12;arch.push([x+.58*Math.cos(u),6.91+.58*Math.sin(u)]);
        if(j<12) m.piece(x+.69*Math.cos(u+pi/24),6.91+.69*Math.sin(u+pi/24),.095,.21,.186,.21,0x806d56,u+pi/24);
      }
      m.profile(arch,0,.134,black);m.ellipse(x,7.15,.169,.2,.2,0x948778);
    }
  }
  front(.57,7.28,7);front(7.77,13.35,7);
  for(const x of [.28,7.53,13.64,ritz-.24])box(x,1.91,.012,.53,3.82,.24,black);
  fascia('living',0,7.53,black);fascia('mulberry',7.53,13.85,black);fascia(null,13.85,ritz,black);
  box(15.32,1.56,0,2.95,3,.1,0x999996);
  for(let j=0;j<29;j++)box(15.32,.21+.093*j,.056,2.95,.021,.03,0x666869);
  box(17.38,1.54,.02,1.12,3,.13,0xbde5cd);

  // Victorian shop row. Its upper floor has a much tighter sash rhythm
  // than the student blocks across the side street.
  shell(1,10.78,0x945a47);
  side(2);
  const terrace=width;
  panel(terrace/2,7.29,terrace,6.6);
  for(let i=0;i<14;i++){
    const x=(i+.5)*terrace/14;
    windowBay(x,5.48,1.02,1.94,true);windowBay(x,8.69,1.02,1.63,true);
  }
  for(const y of [4,4.22,10.4,10.61])box(terrace/2,y,.03,terrace,.17,.35,stone);
  for(const x of [5.4,16.2,24,31.58]){
    rod(x,.13,.152,x,10.63,.152,.057,black);
    box(x,11.03,-3.86,.94,2,.88,wall,brick);
    for(const s of [-1,1])post(x+.24*s,12.3,-3.86,.134,.63,0x9a5134);
  }
  m.local(0,0,-pi/2,()=>m.profile([[-12.2,10.7],[.04,10.7],[-6,12.55]],-terrace,terrace,0x555255));
  front(.23,5.15,1,3.85);fascia('sushi',0,5.4,black);
  front(6.61,13.98,1,12.04,2.96,0x1e3635);
  box(10.8,3.48,.05,10.77,1,.24,0xe5cb9d,mats.timber);
  fascia('zhang',8.48,13.11,0x432823);
  for(const x of [6.02,15.6]){
    box(x,1.51,.01,1.21,3,.18,0x233840);
    box(x,1.22,.12,.85,2.32,.089,0x265258);
    box(x+.22,1.15,.185,.24,.035,.061,steel);
  }
  box(14.46,1.52,-.075,1.11,3,.15,0x244046);cashMachine(14.46);
  front(16.54,23.69,2,17.58);fascia('kimos',16.2,24,black);
  box(20.1,2.83,.135,7.37,.23,.27,stone);
  for(let j=0;j<29;j++)box(16.51+j*.25,2.827,.272,.102,.23,.019,0x985c49);
  front(24.4,terrace-.29,4,25.53);fascia('sida',24,terrace,stone,3.5,.87);
  face(28.53,2.697,.077,4.78,.49,signs.market);
  for(const x of [.11,5.36,16.22,24.03,terrace-.16])box(x,1.57,.034,.32,3.13,.3,black);
  m.matrix.identity();
  post(37.4,.67,620.1,.235,1.23,red);post(37.4,.2,620.1,.25,.33,black);
  post(37.4,1.32,620.1,.284,.12,red);box(37.4,1.089,619.861,.295,.063,.024,black);
  box(37.4,.827,619.865,.178,.249,.022,stone);obstacle(37.4,620.1,.48,.48,1.4);
  m.finish('Myrtle Street · Mulberry Street');

  // Myrtle Parade. Three connected plans share the upper-storey datum.
  // Centre block projects approximately six metres at the KFC corner.
  for(const [i,e,floors,n] of [[2,2,5,13],[3,4,5,13],[4,4,4,10]]){
    shell(i,4.35+3.05*floors,i===4?0xb27659:0xc47355);
    for(let j=0;j<ring.length;j++){
      if(e===j)continue;
      const w=side(j);
      const shared=i===2&&j===3||i===3&&j===5||i===4&&j===3;
      if(shared)continue;
      const length=i===3&&j===3?6.04:w;
      if(length>4)apartments(0,length,floors,Math.max(1,Math.floor(length/2.83)),false,false);
      if(i===3&&j===3){
        front(.44,2.71,0);
        for(let k=0;k<11;k++)box(1.575,3+k*.087,.02,2.27,.074,.13,black);
        for(const x of [.27,3.34])box(x,3.56,.1,.147,.259,.18,0xf6b067);
        panel(4.38,2.145,3.35,4.29);
        // Meet the first bollard on the recessed parade diagonally.
        bollard(1.58,2.47);
      }
    }
    const w=side(e);
    apartments(0,w,floors,n);
    panel(w/2,4.13,w,.44);
    const count=Math.round(w/2.28);
    for(let j=i===2?1:0;j<count;j++)bollard((j+.5)*w/count,2.56);
    function pier(x,b=.51){panel(x,1.98,b,3.96)}
    pier(.2,.4);pier(w-.2,.4);
    m.contact(w/2,.065,0,w,.63);
    if(i===2){
      front(.4,9.74,1,4.73);fascia('noodle',.4,9.74,black,3.435,1.02,5.1);pier(10);
      front(10.24,21.76,2,15.89);
      for(const [x,key] of [[13.13,'tea'],[18.88,'sweet']]){
        fascia(key,x-2.88,x+2.88,0xf3eada,3.435,1.02,4.85);
        box(x,2.874,.365,5.75,.161,.8,0xd79c41);
        for(let j=0;j<23;j++)m.piece(x-2.755+j*.25,2.775,.756,.18,.18,.049,0xe4ae4e,pi/4);
        overhang(x,2.843,.101,5.75,.67);
      }
      pier(22);
      front(22.26,w-.4,4,28.73);fascia('misu',22.26,w-.4,0x2d4f45,3.435,1.02,5.4);
    }else if(i===3){
      front(.4,6.75,7,5.56);fascia('hair',.4,6.75,black);pier(7);
      front(7.25,9.67,7,-1,3.956);
      face(8.45,1.16,.054,2.09,.18,signs.flats);
      pier(10,.7);front(10.32,12,7,11.16,3.935);pier(12.09,.48);
      for(const y of [1.52,1.86])box(10,y,.031,.41,.256,.05,stone);
      box(10,.778,.04,.413,.555,.063,red);box(10,.775,.086,.121,.24,.041,steel);
      front(12.33,26.58,5,24.52);pier(26.86,.57);
      fascia('heron',12.33,26.58,0xffe019,3.435,1.02,5.74);
      blade(12.88,3.19,'heron',0xffdc24);
      for(const x of [13.52,16.87,20.24])face(x,1.46,.061,.85,.54,signs.offers);
      front(27.15,w-.39,0,30.72);
      const k=(27.15+w-.39)/2;
      for(let j=0;j<6;j++)box(k,3.024+j*.164,.053,w-27.54,.152,.158,0x5b5852);
      face(k+1.143,3.455,.17,4.06,1.014,signs.kfc);
      face(w-1.18,1.967,.074,.843,.663,signs.neon);
      blade(26.86,3.46,'kfc',0xc11d29);
      box(w-.18,3.51,.12,.15,.24,.198,0xffb95b);
    }else{
      front(.4,7.36,6,4.6);front(9.71,w-.4,5,17.45);
      panel(8.545,1.48,2.34,2.97);cashMachine(8.51);
      fascia('tesco',.4,w-.4,0xfbfbfa,3.435,1.02,6.63);
      box(w/2,2.889,.144,w-.8,.113,.24,0x145aa1);
      for(const x of [12.73,21.33,25.42])face(x,1.379,.06,.817,.62,signs.offers);
      blade(18.85,3.39,'tesco',0xf2f0ee);
    }
  }
  m.finish('Myrtle Parade · shops and student accommodation');

  // Glazed stair tower with a wraparound coffee shop at the western
  // corner of the Vine Street block. Step down along the side elevation.
  shell(5,25.72,0xc77a57);
  const w=side(6);
  function corner(a,b,n){
    const bay=(b-a)/n;
    box((a+b)/2,14.97,-.053,b-a,21.32,.17,black);
    for(let j=0;j<n;j++){
      const x=a+(j+.5)*bay;
      for(let k=0;k<7;k++){
        const y=4.36+k*3.04;
        face(x,y+1.52,.051,bay-.07,2.98,windows[(j+k)%4?0:6]);
        box(x,y+.95,.077,bay,.05,.057,black);
      }
    }
  }
  apartments(0,w-4.4,7,16,true);
  corner(w-4.4,w,4);
  panel((w-12)/2,2.17,w-12,4.34);
  for(let x=1.88;x<w-12.5;x+=3.23){
    windowBay(x,2.02,1.62,2.49);
  }
  front(w-11.9,w-.09,3,w-6.47,3.31);
  fascia('coffee',w-12,w,0x14151b,3.82,1.07,4.82);
  blade(w-11.6,3.48,'coffee',black);
  for(const x of [w-2.03,w-4.42,w-8.47,w-10.77]){
    const z=1.31;
    post(x,.81,z,.365,.046,steel);post(x,.44,z,.039,.74,black);post(x,.11,z,.2,.078,black);
    for(const s of [-1,1]){
      const u=x+s*.62;
      box(u,.489,z,.397,.046,.417,0x885432,mats.timber);
      box(u+s*.196,.757,z,.048,.238,.415,0x885432,mats.timber);
      for(const t of [-1,1]){
        rod(u+s*.185,.876,z+t*.185,u+s*.185,.06,z+t*.185,.022,black);
        rod(u-s*.178,.493,z+t*.185,u-s*.178,.06,z+t*.185,.022,black);
      }
      m.sit(u,.508,z,0,s*pi/2);
    }
    obstacle(x,z,1.68,.71,.845);
  }
  const d=side(5);
  corner(0,2.53,2);apartments(2.53,15.49,7,4,true);
  panel((d+15.49)/2,2.174,d-15.49,4.348);
  top=16.55;
  apartments(15.49,d,4,4);
  front(.09,9.83,3,6.02,3.31);fascia('coffee',0,9.91,0x14151b,3.82,1.07,4.83);
  panel(12.7,2.169,5.58,4.338);
  for(const x of [11.37,14.12,17.4,20.46,23.65,26.03])windowBay(x,1.967,1.4,2.49);
  for(const e of [0,2,4]){
    const length=side(e);
    apartments(0,length,4,Math.floor(length/2.85),false,false);
  }
  const end=side(7);
  apartments(0,end-15.49,4,4,false,false);
  top=25.72;
  apartments(end-15.49,end,7,5);
  m.finish('Myrtle Street · 92 Degrees and Vine Street');
  return m.root;
}
