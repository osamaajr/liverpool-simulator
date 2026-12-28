import {rng,toPts} from '../geom.js';
import {line,exterior} from './exterior.js';
import {surfaces} from './surfaces.js';
import {paradeArt} from './myrtle-parade-art.js';
import {paradeCafes} from './myrtle-cafes.js';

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
  // The two rear walks are open to the sky above the shops. Their back
  // wings drop two storeys and the access decks face into the wells.
  function courtRoof(i,h){
    const w=side(i===2?2:4);
    const [a,b,near,far,rear]=i===2?[14.8,27.85,7.15,21.1,28.7]:[19.55,32.2,10.3,27.15,34.8];
    const outline=i===2?[[0,0],[w,0],[w,far],[0,far]]:[[0,0],[w,0],[w,far],[11.75,far],[11.75,10.42],[0,10.42]];
    const shape=new T.Shape(outline.map(([x,y])=>new T.Vector2(x,y)));
    shape.holes.push(new T.Path([[a,near],[b,near],[b,far-.02],[a,far-.02]].map(p=>new T.Vector2(...p))));
    const deck=new T.ExtrudeGeometry(shape,{depth:.15,bevelEnabled:false}).rotateX(-pi/2);
    m.solid(deck,0,h-.15,0,1,1,1,0x747476);
    box((a+b)/2,4.26,-(near+far)/2,b-a,.17,far-near,0x675343);
    const left=i===2?0:11.75;
    box((left+w)/2,13.43,-(far+rear)/2,w-left,.14,rear-far,0x77787a);
    for(const [lo,hi] of [[left,a],[b,w]]){
      box((lo+hi)/2,16.5,-far,hi-lo,6.12,.19,0xffeecc,mats.timber);
      box((lo+hi)/2,h,-far,hi-lo,.11,.23,black);
    }
    function gallery(span,levels){
      const cap=4.35+3.05*levels;
      box(span/2,(cap+4.35)/2,-.09,span,cap-4.35,.18,0xf0d5ae,mats.timber);
      box(span/2,cap,.02,span,.1,.24,black);
      for(let k=0;k<levels;k++){
        const y=4.35+3.05*k;
        for(let j=0;j<4;j++){
          const x=span*(j+.5)/4;
          box(x,y+1.28,.04,1.38,2.31,.09,black);
          face(x,y+1.28,.1,1.25,2.21,windows[(j+k)%5]);
        }
        if(!k)continue;
        box(span/2,y,.57,span,.16,1.22,0x554637);
        box(span/2,y+1.07,1.17,span,.084,.1,0xc09460);
        for(let x=1.2;x<span-1.22;x+=.175)box(x,y+.48,1.17,.083,1.16,.064,0xbd864d);
      }
    }
    m.local(a,-far,0,()=>gallery(b-a,3));
    m.local(b,-near,pi,()=>gallery(b-a,5));
    m.local(a,-near,pi/2,()=>gallery(far-near,5));
    m.local(b,-far,-pi/2,()=>gallery(far-near,5));
    // Guard rails, vents and access hatches on the lower roof.
    for(const y of [14,14.47])box((w+left)/2,y,-rear+1,w-left-1,.045,.046,steel);
    for(let x=left+1;x<w;x+=2.6){
      box(x,13.99,-rear+1,.045,1,.045,steel);
      box(x,13.57,-rear+1,.26,.14,.34,black);
      box(x,13.68,-rear+3.52,.32,.4,.34,steel);
      box(x,13.89,-rear+3.52,.41,.053,.43,black);
    }
  }
  function shell(i,h,c){
    wall=c;top=h;
    ring=toPts(data.buildings.find(b=>b.id===ids[i]).rings[0]);
    const court=i===2||i===3;
    const low=i===5?16.55:court?13.5:h;
    m.matrix.identity();
    if(court)courtRoof(i,h);
    else m.slab(ring,low,.16,0x656568);
    if(i===5){
      const w=side(6);
      // The high street wing ends short of the two rear wings.
      box(w/2,h-.09,-7.745,w,.18,15.49,0x424249);
      box(w/2,(low+h-.04)/2,-15.35,w,h-low-.04,.28,c,brick);
      m.local(w,-15.52,pi,()=>{
        for(let j=0;j<18;j++)for(let k=0;k<3;k++){
          const u=(j+.5)*w/18,y=18.06+k*3.045;
          box(u,y,.032,1.34,2.33,.084,black);
          face(u,y,.081,1.22,2.19,windows[(j+k)%7]);
          box(u,y-.34,.091,1.31,.05,.08,black);
        }
      });
      for(let j=0;j<6;j++){
        const u=22+2.5*j;
        box(u,h+.12,-10,1.81,.23,2.56,0x414449);
        box(u,h+.39,-10,1.49,.39,2.3,steel);
        for(const z of [-9.46,-10.54])post(u,h+.61,z,.43,.06,black);
      }
    }
    for(let e=0;e<ring.length;e++){
      const w=side(e);
      const roof=(i===5&&e!==6)||(court&&e===(i===2?0:2))?low:h;
      const split=court&&(e===1||e===3);
      const cut=split?7.6:0,lowEnd=i===2?e===1:e===3,u=lowEnd?(w-cut)/2:(w+cut)/2;
      // Keep the ground floor backing behind the deep entrance returns.
      const base=4.35;
      box(w/2,base/2-.06,i<2?-.39:-1.43,w,base+.12,.24,c,brick);
      // Stop the brick backing inside the deck so the top of the
      // wall stays hidden under the roof felt.
      box(u,(roof+base-.04)/2,-.39,w-cut,roof-base-.04,.24,c,brick);
      if(split)box(lowEnd?w-cut/2:cut/2,(low+base-.04)/2,-.39,cut,low-base-.04,.24,c,brick);
      if(i===5&&(e===5||e===7)){
        const span=w-15.49;
        box(e===5?w-span/2:span/2,roof-.06,-.09,span,.14,.26,black);
      }else box(u,roof-.06,-.09,w-cut,.14,.26,black);
      if(i===5&&(e===5||e===7)){
        const x=e===5?7.745:w-7.745;
        box(x,(h+low)/2-.08,-.39,15.49,h-low+.11,.24,c,brick);
        box(x,h-.14,-.09,15.49,.19,.26,black);
      }
      if(i<2)box(w/2,.13,-.12,w,.26,.28,0x574b45);
      if(i>=2)for(const p of [0,w])box(p,2.11,-.12,.19,4.5,.28,c,brick);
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
    // The wide upper lights have a smaller opening casement at one side.
    const casement=!sash&&w>1.56&&y>4;
    box(x-(casement?.34*w:0),y-(sash?0:.145*h),z+.016,casement?.32*w:w,.055,.05,frame);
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
  function apartments(lo,hi,floors,n,balconies=false,full=true,cedar=false){
    const step=(top-4.35)/floors,bay=(hi-lo)/n;
    for(let j=0;j<n;j++){
      const balc=balconies&&j%4===2;
      const x=lo+(j+.5)*bay,w=balc?2.15:balconies?1.03:bay*(j%5===0||j%5===4?.69:.42);
      const h=balc?2.5:2.15,base=balc?.05:.49,pier=(bay-w-.1)/2;
      for(let k=0;k<floors;k++){
        const y=4.35+k*step;
        const trim=cedar&&k===floors-1;
        const fill=(x,v,b,t)=>box(x,v,-.14,b,t,.28,trim?0xffedcc:wall,trim?mats.timber:brick);
        if(trim||!k){
          const t=trim?step:step*(floors-Number(cedar));
          for(const s of [-1,1])fill(x+s*(bay-pier)/2,y+t/2,pier,t);
        }
        if(base>.05)fill(x,y+base/2,w+.1,base);
        fill(x,y+(base+h+step)/2,w+.1,step-base-h);
        windowBay(x,y+base+h/2,w,h,false,full);
        if(balc){
          box(x,y,-.01,2.31,.24,.34,black);
          box(x,y,.51,2.32,.24,1.16,black);
          glass(x,y+.6,1.067,2.27,.93,0xc8d6db);
          box(x,y+1.09,1.07,2.31,.05,.06,steel);
          for(const s of [-1,0,1])box(x+s*1.12,y+.61,1.07,.045,.98,.05,steel);
          for(const s of [-1,1]){
            box(x+s*1.12,y+1.09,.54,.045,.045,1.08,steel);
            m.local(x+s*1.12,.54,s*pi/2,()=>glass(0,y+.6,0,1.02,.93,0xc8d6db));
          }
          box(x-1.06,y+step/2,.98,.17,step,.17,black);
          overhang(x,y-.12,.055,2.3,1.2);
        }
      }
    }
  }
  function service(a,b,shutters=true){
    const w=b-a;
    panel((a+b)/2,2.11,w,4.48);
    if(w<3.5)return;
    const n=Math.max(1,Math.floor(w/5.5));
    for(let j=0;j<n;j++){
      const x=a+(j+.5)*w/n;
      if(j%3===2)continue;
      const grille=j%3===0&&shutters,span=grille?2.44:1.15;
      box(x,1.39,.012,span+.16,2.84,.11,0x212024);
      box(x,1.38,.078,span,2.64,.035,0x383839);
      box(x,2.9,.013,span+.32,.14,.2,0xbd997b);
      if(grille)for(let l=0;l<21;l++)box(x,.22+l*.118,.107,span,.031,.039,black);
      else{
        box(x-.34,1.1,.137,.05,.38,.094,steel);
        box(x,1.54,.104,.27,.28,.018,0x2369a0);
        for(let l=0;l<3;l++)box(x,1.61-.06*l,.115,.21,.015,.01,stone);
      }
      box(x,3.35,.14,.3,.12,.24,0x333335);
      box(x,3.28,.17,.27,.038,.18,0xfdf4c5);
    }
    rod(a+.36,.14,.11,a+.36,4.37,.11,.066,black);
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
  function portal(a,b,display,depth,h){
    const x=(a+b)/2,w=b-a;
    for(const u of [a,b])box(u,h/2,-depth/2,.2,h,depth,wall,brick);
    box(x,.065,-depth/2,w,.08,depth,0x928e88);
    box(x,h-.09,-depth/2,w,.18,depth,black);
    box(x,h-.19,-depth*.5,.52,.04,.19,0xf6eacf);
    m.local(0,-depth,0,()=>front(a+.04,b-.04,display,x+.31,h-.12));
    overhang(x,h-.18,-depth+.09,w-.21,1.45);
    box(b-.134,1.25,-depth*.48,.115,.3,.187,0x505358);
    for(const s of [-1,0,1])for(let k=0;k<4;k++)box(b-.196,1.28-k*.039,s*.038-depth*.48,.016,.022,.025,steel);
  }
  function cashMachine(x,hue){
    box(x,1.3,.108,1.02,1.79,.21,steel);
    box(x,1.14,.245,.84,1.21,.12,black);
    box(x,1.34,.312,.48,.34,.027,0x6b99a8);
    box(x,.92,.331,.54,.06,.088,steel);
    face(x,1.958,.232,.88,.33,signs.cash,hue);
  }
  const cap=new T.CylinderGeometry(.065,.065,.121,16);
  const capPoints=cap.attributes.position;
  for(let i=0;i<capPoints.count;i++)if(capPoints.getY(i)>0)capPoints.setY(i,capPoints.getY(i)+capPoints.getX(i)*.72);
  cap.computeVertexNormals();
  function bollard(x,z){
    post(x,.507,z,.065,.91,steel);
    m.solid(cap,x,1.021,z,1,1,1,0xe5e7ea);
    post(x,.08,z,.089,.05,0x585b5d);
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

  // The sash groups line up over the individual shop lots. The shorter
  // top lights meet the eaves. Returns and stonework live in myrtle-mulberry.
  shell(1,10.78,0x945a47);
  side(2);
  const terrace=width;
  for(const [lo,hi,n,col] of [[0,5.4,2,0x7e5046],[5.4,16.2,6,0xb37865],[16.2,24,2,0x7f5146],[24,terrace,2,0x89554a]]){
    panel((lo+hi)/2,7.29,hi-lo,6.6,col);
    for(let i=0;i<n;i++){
      const x=lo+(i+.5)*(hi-lo)/n;
      windowBay(x,5.48,1.08,2.16,true);windowBay(x,9.23,1.08,1.27,true);
    }
  }
  for(const y of [4,4.22,10.61])box(terrace/2,y,.03,terrace,.17,.35,stone);
  box(terrace/2,10.34,.024,terrace,.38,.208,0xe7ddc9);
  for(const x of [12.65,24])rod(x,3.88,.18,x,10.22,.18,.057,black);
  for(const x of [5.4,16.2,24,31.06]){
    box(x,11.81,-3.86,.94,3.06,1.02,wall,brick);
    box(x,13.32,-3.86,1.07,.17,1.13,0x76625a);
    for(const s of [-1,1])post(x+.24*s,13.65,-3.86,.134,.63,0x9a5134);
  }
  m.local(0,0,-pi/2,()=>m.profile([[-12.2,10.7],[.04,10.7],[-6,12.55]],-terrace,terrace,0x555255));
  front(.58,2.33,7,1.45,2.46);front(3.03,4.83,1,-1,2.46);
  fascia('sushi',.18,5.22,black,3.67,.5);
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
  front(24.28,28.36,4,25.3);front(28.6,terrace-.19,7,30.39);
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
      const back=i===2&&j===0||i===3&&j===2,split=i!==4&&j===1;
      if(back||split){
        const start=back||i===3?0:length-7.6,end=back||i===2?length:7.6;
        top=13.5;
        apartments(start,end,3,Math.round((end-start)/2.72),false,true,back);
        top=19.6;
        if(split)apartments(i===2?0:end,i===2?start:length,5,Math.round((length-7.6)/2.82));
      }else if(i===3&&j===3){
        apartments(0,2.19,floors,1);
        panel((length+2.19)/2,(top+4.35)/2,length-2.19,top-4.35);
      }else if(length>4)apartments(0,length,floors,Math.max(1,Math.floor(length/2.83)));
      if(i===4&&j===5){
        panel(1.36,2.13,2.72,4.46);
        front(2.72,7.93,5);
        for(let k=0;k<11;k++)box(5.32,3.01+k*.087,.041,5.21,.074,.145,black);
        panel(5.32,4.15,5.21,.4);
        service(7.93,w);
      }else if(!(i===3&&j===3))service(0,length);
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
    if(i===2){
      // The projecting corner has a double light beside a narrow one,
      // followed by a noticeably wider brick pier above the café doorway.
      const spans=[[.54,2.64],[3.17,4.26],[6.85,7.96],[9.07,10.21]];
      let x=0;
      for(const [a,b] of spans){
        panel((x+a)/2,(4.35+top)/2,a-x,top-4.35);
        for(let j=0;j<floors;j++){
          const y=4.35+j*3.05,u=(a+b)/2;
          panel(u,y+.138,b-a,.276);
          windowBay(u,y+1.38,b-a-.08,2.12);
          panel(u,y+2.77,b-a,.56);
        }
        x=b;
      }
      apartments(x,w,floors,n-spans.length);
      box(w/2,4.356,.017,w,.082,.071,0x824335);
    }else apartments(0,w,floors,n);
    panel(w/2,4.13,w,.44);
    const count=Math.round(w/2.28);
    for(let j=i===2?1:0;j<count;j++)bollard((j+.5)*w/count,2.56);
    function pier(x,b=.51){panel(x,1.98,b,3.96)}
    pier(.2,.4);pier(w-.2,.4);
    m.contact(w/2,.065,0,w,.63);
    if(i===2){
      pier(10);pier(20);
      paradeCafes(T,m,art,wall,brick);
      front(20.26,w-.4,4,28.73);fascia('misu',20.26,w-.4,0x2d4f45,3.435,1.02,5.4);
    }else if(i===3){
      front(.4,6.75,7,5.56);fascia('hair',.4,6.75,black);pier(7);
      front(7.25,9.67,7,-1,3.956);
      face(8.45,1.16,.054,2.09,.18,signs.flats);
      pier(10,.7);portal(10.33,12.07,7,.89,3.95);pier(12.16,.38);
      for(const y of [1.52,1.86]){
        box(10,y,.031,.41,.256,.05,stone);
        face(10,y,.062,.39,.23,y>1.8?signs.address:signs.reception);
      }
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
      for(const [x,y] of [[w-.22,3.54],[w-.22,3.222]]){
        post(x,y,.116,.093,.221,black);
        post(x,y,.116,.098,.132,0xffb95b);
        rod(x,y+.122,.116,x,y+.122,.012,.023,black);
      }
    }else{
      front(.4,18.34,5,13.51);front(20.68,w-.4,6,23.96);
      panel(19.51,1.48,2.34,2.97);cashMachine(19.51);
      fascia('tesco',.4,w-.4,0xfbfbfa,3.435,1.02,6.63);
      box(w/2,2.889,.144,w-.8,.113,.24,0x145aa1);
      for(const x of [3.05,8.61,16.59,21.74,26.38])face(x,1.379,.06,.817,.62,signs.offers);
      blade(14.84,3.39,'tesco',0xf2f0ee);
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
  // The café doorway is under the last stack of balconies. A full-height
  // brick pier separates it from the much wider corner display.
  const threshold=w-4.4-1.5*(w-4.4)/16;
  // The apartment entrance breaks the run of low plant grilles and
  // paired ground-floor windows behind the angled resident parking.
  for(const [a,b] of [[0,21.54],[24.65,threshold-1.6]]){
    panel((a+b)/2,2.17,b-a,4.34);
    const count=a?5:6,bay=(b-a)/count;
    for(let j=0;j<count;j++){
      const x=a+(j+.5)*bay,wide=j%3===1;
      windowBay(x,2.35,wide?2.08:1.08,2.29);
      box(x,.619,.025,wide?2.15:1.11,.561,.065,0x25292f);
      for(let k=0;k<6;k++)box(x,.392+k*.09,.073,wide?2.17:1.13,.033,.074,0x404148);
    }
  }
  front(21.54,24.65,7,23.05,3.84);
  panel(23.095,4.097,3.11,.489);
  for(const x of [21.32,24.86]){
    box(x,1.37,.071,.224,.392,.151,black);
    box(x,2.72,.104,.31,.23,.197,steel);
  }
  portal(threshold-1.6,threshold+1.6,3,.72,3.04);
  box(threshold,3.66,-.635,3.24,1.32,.2,black);
  face(threshold,3.66,-.524,3.15,1.28,signs.coffee);
  for(const s of [-1,1])box(threshold+s*1.58,3.66,-.3,.16,1.32,.69,wall,brick);
  box(threshold-1.06,2.15,.98,.21,4.3,.21,black);
  panel((threshold+1.6+w-4.4)/2,2.17,w-4.4-threshold-1.6,4.34);
  front(w-4.4,w-.09,3,-1,3.02);
  fascia('coffee',w-4.4,w,0x14151b,3.68,1.32,3.46);
  for(const x of [w-1.12,w-3.27,w-12.13,w-14.34]){
    const z=1.22;
    post(x,.81,z,.365,.046,steel);post(x,.44,z,.039,.74,steel);post(x,.11,z,.2,.078,black);
    for(const s of [-1,1]){
      const u=x+s*.62;
      box(u,.489,z,.397,.046,.417,0x885432,mats.timber);
      for(const y of [.738,.829])box(u+s*.196,y,z,.048,.071,.415,0xca9160,mats.timber);
      for(const t of [-1,1]){
        rod(u+s*.185,.876,z+t*.185,u+s*.185,.06,z+t*.185,.022,steel);
        rod(u-s*.178,.493,z+t*.185,u-s*.178,.06,z+t*.185,.022,steel);
        rod(u+s*.185,.706,z+t*.185,u-s*.178,.683,z+t*.185,.019,steel);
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
  front(.09,9.83,3,6.02,3.02);fascia('coffee',0,9.91,0x14151b,3.68,1.32,3.46);
  panel(12.7,2.169,5.58,4.338);
  for(const x of [11.37,14.12,17.4,20.46,23.65,26.03])windowBay(x,1.967,1.4,2.49);
  for(const e of [0,1,2,3,4]){
    const length=side(e);
    apartments(0,length,4,Math.floor(length/2.85),false,false);
    service(0,length,e===2);
  }
  const end=side(7);
  service(0,end,false);
  apartments(0,end-15.49,4,4,false,false);
  top=25.72;
  apartments(end-15.49,end,7,5);
  m.finish('Myrtle Street · 92 Degrees and Vine Street');
  return m.root;
}
