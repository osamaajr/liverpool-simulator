// South campus. The OSM outline supplies each edge in clockwise order (east, south).
// Facade distances run along the edge with positive depth projecting into the street.
export const ids=['w917391339','w44724259','w47122778','w442504077','w44724315','w193370513','w193370512'];

function atlas(T,rand){
  const sheet=document.createElement('canvas');sheet.width=sheet.height=2048;
  const c=sheet.getContext('2d');
  const rect=(x,y,w,h,color)=>{c.fillStyle=color;c.fillRect(x,y,w,h)};
  function label(text,y,size,width=466,ink='white',font='Arial'){
    c.fillStyle=ink;c.font='bold '+size+'px '+font;c.textAlign='center';c.textBaseline='middle';
    c.fillText(text,256,y,width);
  }
  for(let id=0;id<16;id++){
    c.save();c.translate(id%4*512,Math.floor(id/4)*512);c.beginPath();c.rect(0,0,512,512);c.clip();
    if(id<=1){
      rect(0,0,512,512,'#b9b6b3');
      for(let i=0;i<48;i++)for(let j=-1;j<16;j++){
        const k=187+rand()*68,x=(j+i%2*.5)*32,y=i*512/48;
        rect(x,y,31,10,'rgb('+[k,k-3,k-5]+')');
        rect(x,y+9,31,1,'#23181550');
        if(id===1&&(i+j*2)%4===0){rect(x,y,29,8,'#423639');rect(x,y+7,31,3,'#fff9')}
      }
      for(let i=0;i<14000;i++)rect(512*rand(),512*rand(),2,2,rand()>.5?'#502f1d18':'#ffffff1a');
    }else if(id===2){
      rect(0,0,512,512,'#625851');
      for(let i=0;i<6;i++){
        const k=207+rand()*47;
        rect(256*(i%2),Math.floor(i/2)*512/3,254,168,'rgb('+[k,k-1,k-3]+')');
      }
      for(let i=0;i<512;i++)rect(i,rand()*300,1,300,rand()>.5?'#ffffff14':'#1515150f');
    }else if(id<=7){
      const gradient=c.createLinearGradient(0,0,64,512);
      gradient.addColorStop(0,id===6?'#30414e':'#9fc2d5');gradient.addColorStop(.56,id===7?'#5b726e':'#5a748a');gradient.addColorStop(1,'#33485c');
      rect(0,0,512,512,gradient);
      for(let j=0;j<3;j++)rect(27+j*163,77,112,4,'#fff3bf9c');
      for(let j=0;j<14;j++){
        let y=230+rand()*120;
        rect(j*38,y,38,300,'#14152740');rect(j*38+5,y+24,13,24,'#d5b89928');
      }
      if(id===4)for(let i=0;i<24;i++)rect(0,i*12,512,11,'#d2d5cd8c');
      if(id===5){
        rect(0,0,512,512,'#21374b');
        for(let i=0;i<4;i++){
          rect(i*133,0,119,512,i===1?'#9e8179':'#caba90');
          rect(i*133,291,119,219,'#4b5363');
          for(let j=0;j<4;j++)rect(i*133+6,297+j*46,96,37,'#292e42');
          rect(i*133+5,62,100,7,'#fff6cd');
        }
        rect(0,0,512,512,'#5d93bf69');
      }
      c.fillStyle='#e5e8e519';c.beginPath();c.moveTo(18,512);c.lineTo(453,0);
      c.lineTo(317,0);c.lineTo(0,389);c.closePath();c.fill();
      if(id===6){
        rect(0,2,512,15,'#131d26');rect(0,87,512,9,'#151d26');
        rect(250,87,12,425,'#141a25');rect(0,263,512,10,'#f3e2c099');
        for(const x of [221,280])rect(x,239,10,97,'#d0c9b3');
        label('ENTRANCE',52,26);
      }
      if(id===7){label('Library',213,77,410,'#f6b448');label('CAFÉ',308,83,393,'#f7b046')}
      const shadow=c.createLinearGradient(0,0,0,60);
      shadow.addColorStop(0,'#10132095');shadow.addColorStop(1,'#10132000');
      rect(0,0,512,60,shadow);rect(0,0,17,512,'#0e11212d');
    }else{
      c.shadowColor='#151319';c.shadowOffsetY=5;c.shadowBlur=3;
      if(id===8){label('U N I V E R S I T Y   O F',121,49);label('LIVERPOOL',309,160,486,'white','Georgia')}
      if(id===9){label('S Y D N E Y   J O N E S',150,76,458,'white','Georgia');label('L I B R A R Y',364,76,309,'white','Georgia')}
      if(id===10){label('Y O K O   O N O   L E N N O N   C E N T R E',147,125);label('HOME  OF  THE  TUNG  AUDITORIUM',365,118)}
      if(id===11){
        c.shadowColor='transparent';
        rect(0,0,512,512,'#c9bbbc');
        label('School of Law and Social Justice',77,51,494,'#331f25','Georgia');
        for(let i=0;i<38;i++)rect(i*14,312+rand()*140,18,203,'#554356');
        for(const x of [28,294,415]){rect(x,266,39,160,'#433745');rect(x+16,202,7,120,'#433745')}
        for(let i=0;i<5;i++)rect(i*110,0,3,512,'#51495633');
      }
      if(id===12)label('V I N E   C O U R T',269,267,459,'#e9e8d8','Georgia');
      if(id===13){rect(0,0,512,512,'#144933');label('SUBWAY',258,312,452,'#ffce37')}
      if(id===14){rect(0,0,512,512,'#202f41');label('MANAGEMENT SCHOOL',254,284)}
      if(id===15){rect(0,0,512,512,'#17443f');label('PHARMACY',254,284)}
    }
    c.restore();
  }
  rect(0,0,12,12,'#fff');
  const map=new T.CanvasTexture(sheet);map.colorSpace=T.SRGBColorSpace;map.anisotropy=4;
  return map;
}

export default function south(T,data,buildings){
  const root=new T.Group(),shades=new Map();
  let seed=237;
  const rand=()=> (seed=seed*16807%2147483647)/2147483647;
  const material=new T.MeshLambertMaterial({map:atlas(T,rand),vertexColors:true,alphaTest:.35});
  const white=0xffffff,ivory=0xe0d9c6,dark=0x24303b,iron=0x35424b,aluminium=0xa8b1b4,
    terra=0xc16e4e,brick=0xa05b46,chocolate=0x704f41,bronze=0xaa8165,stone=0xb2a99b;
  const color=k=>{if(!shades.has(k))shades.set(k,new T.Color(k));return shades.get(k)};
  for(const [index,id] of ids.entries()){
    const record=data.buildings.find(b=>b.id===id);
    if(!record)continue;
    const pos=[],uv=[],rgb=[],tri=[];
    const ring=record.rings[0],points=[];
    for(let i=0;i<ring.length;i+=2)points.push([ring[i],ring[i+1]]);
    // Round the corner pavilions of Vine Court. The cadastral outlines are square.
    if(index>=5){
      const [a,b,c]=points.slice(1,4),R=4.4;
      const unit=(v,w)=>v.map((n,i)=>(n-w[i])/Math.hypot(v[0]-w[0],v[1]-w[1]));
      const u=unit(a,b),v=unit(c,b);
      const arc=Array.from({length:8},(_,j)=>b.map((n,i)=>{
        const t=j*Math.PI/14;
        return n+R*(u[i]*(1-Math.sin(t))+v[i]*(1-Math.cos(t)));
      }));
      points.splice(2,1,...arc);
    }
    if(index===0){
      // Preserve the two tangencies of the rounded north-east auditorium wall.
      const [x,z]=points[1],[u,v]=points[3],cx=x-.36,cz=v-.37;
      points.splice(1,3,...Array.from({length:9},(_,j)=>{
        const a=j*Math.PI/16;
        return [cx+(x-cx)*Math.cos(a)+(u-cx)*Math.sin(a),cz+(z-cz)*Math.cos(a)+(v-cz)*Math.sin(a)];
      }));
    }
    const H=[18.7,14.9,21.4,18.9,13.5,22.2,22.2][index];
    const roof=T.ShapeUtils.triangulateShape(points.map(([x,z])=>new T.Vector2(x,z)),[]);
    // The same buffer holds the roof, cladding, framing, and recessed lites.
    const blank=[.002,.997];
    for(const [x,z] of points){pos.push(x,H,z);rgb.push(.12,.14,.16);uv.push(...blank)}
    for(const [a,b,c] of roof)tri.push(a,c,b);
    let ax,az,dx,dz,W;
    function face(a,b){
      [ax,az]=a;W=Math.hypot(b[0]-ax,b[1]-az);dx=(b[0]-ax)/W;dz=(b[1]-az)/W;
    }
    const world=(x,d)=>[ax+dx*x+dz*d,az+dz*x-dx*d];
    function quad(a,b,c,d,tint,tex=-1,k=1){
      const start=pos.length/3,col=color(tint);
      for(const q of [a,b,c,d]){
        pos.push(ax+dx*q[0]+dz*q[2],q[1],az+dz*q[0]-dx*q[2]);rgb.push(col.r*k,col.g*k,col.b*k);
      }
      if(tex===-1)uv.push(...blank,...blank,...blank,...blank);
      else{
        const s=(tex%4)/4+.0009,t=1-Math.floor(tex/4)/4-.0009,L=.2482;
        uv.push(s,t-L,s+L,t-L,s+L,t,s,t);
      }
      tri.push(start,start+1,start+2,start,start+2,start+3);
    }
    function front(x,y,w,h,d,tint,tex=-1,k=1){
      quad([x+w/2,y-h/2,d],[x-w/2,y-h/2,d],[x-w/2,y+h/2,d],[x+w/2,y+h/2,d],tint,tex,k);
    }
    function block(x,y,w,h,d,tint,back=0,tex=-1){
      const a=x-w/2,b=x+w/2,l=y-h/2,r=y+h/2;
      front(x,y,w,h,d,tint,tex);
      quad([a,l,d],[a,l,back],[a,r,back],[a,r,d],tint,-1,.64);
      quad([b,l,back],[b,l,d],[b,r,d],[b,r,back],tint,-1,.59);
      quad([b,r,d],[a,r,d],[a,r,back],[b,r,back],tint);
      quad([a,l,d],[b,l,d],[b,l,back],[a,l,back],tint,-1,.42);
    }
    function cladding(x,y,w,h,d,tint,tex=0,unit=5.3){
      const nx=Math.ceil(w/unit),ny=Math.ceil(h/unit);
      for(let i=0;i<nx;i++)for(let j=0;j<ny;j++)front(x-w/2+(i+.5)*w/nx,y-h/2+(j+.5)*h/ny,w/nx,h/ny,d,tint,tex);
    }
    function glass(x,y,w,h,d=.04,tex=3,frame=dark){
      block(x,y,w,h,d,frame,d-.09);
      const tint=[0xf4fafe,0xe5eef0,0xfffaf4,0xc3d5e3][Math.floor(rand()*4)];
      front(x,y,w-.14,h-.16,d+.018,tint,tex);
    }
    function ribbon(a,b,y,h,d=.1,door=-1,bay=1.95,frame=dark){
      const n=Math.max(1,Math.round((b-a)/bay)),w=(b-a)/n;
      for(let j=0;j<n;j++){
        const x=a+w*(j+.5);
        glass(x,y,w,h,d,Math.abs(door-x)<w*.51?6:rand()<.19?4:rand()<.21?5:3,frame);
      }
    }
    function barrier(x,d,w,l,h){
      if(!buildings)return;
      const r=[world(x-w/2,d-l/2),world(x+w/2,d-l/2),world(x+w/2,d+l/2),world(x-w/2,d+l/2)];
      const X=r.map(p=>p[0]),Z=r.map(p=>p[1]);
      buildings.grid.add({base:0,top:h,rings:[r]},Math.min(...X),Math.min(...Z),Math.max(...X),Math.max(...Z));
    }
    function entrance(x,w,steps=5){
      for(let j=0;j<steps;j++){
        const d=1.3+j*.34,h=(steps-j)*.138;
        block(x,h/2,w,h,d,stone,j===0?0:d-.34);
        block(x,h-.032,w+.04,.046,d+.04,ivory,d-.08);
        barrier(x,j===0?d/2:d-.17,w,j===0?d:.34,h);
      }
      for(const s of [-1,1]){
        const u=x+s*(w/2-.17);
        for(let j=0;j<steps;j++){
          const v=1.25+j*.34,y=(steps-j)*.138;
          if(j===0||j===steps-1)block(u,y+.43,.052,.92,v,iron,v-.052);
          block(u,y+.9,.067,.072,v+.21,iron,v-.16);
        }
      }
    }
    function raisedBed(x,w,d,h,tint=stone){
      block(x,h/2,w,h,d,tint,d-.79);
      block(x,h,w+.03,.09,d+.035,ivory,d-.82);
      block(x,h+.06,w-.1,.042,d-.08,0x433125,d-.7);
      barrier(x,d-.4,w,.8,h+.3);
      for(let j=0;j<Math.round(10*w);j++){
        const u=x-w/2+.11+rand()*(w-.22),v=d-.15-rand()*.45,y=h+.04+rand()*.21;
        const foliage=[0x53692b,0x547730,0x687e3d,0x788c3f][j%4];
        quad([u+.14,h+.08,v-.03],[u-.07,h+.08,v-.08],[u-.1,y+.16,v],[u+.08,y+.28,v],foliage);
        quad([u+.16,h+.08,v+.09],[u-.09,h+.08,v+.09],[u-.14,y+.21,v-.12],[u+.06,y+.19,v-.12],foliage);
        if(j%2===0)front(u,y+.17,.089,.081,v+.04,j%6?0xd1685b:0xffeac2);
      }
    }
    function sill(x,y,w,d=.25,tint=stone){block(x,y,w,.115,d,tint)}
    for(let edge=0;edge<points.length;edge++){
      const curve=index>=5&&edge>=2&&edge<9;
      const e=index===0?(edge>8?edge-6:edge>0?1:0):index>=5&&edge>=9?edge-7:edge;
      face(points[edge],points[(edge+1)%points.length]);
      const m=W/2;
      if(index===0){
        // Concert hall: patterned header brick, raised curved drum and deep glazed foyer.
        cladding(m,H/2,W,H,0,terra);
        cladding(m,H-3.43,W,6.86,.012,terra,1,4.3);
        sill(m,H,W,.12,0xb78c76);
        const drum=e<=3,foyer=e===4;
        if(drum||e===7||e===9){
          block(m,2.2,W,4.4,.042,0xb8b4b1);
          for(let j=.13;j<W;j+=.25)front(j,2.2,.042,4.39,.056,0x898789);
          block(m,4.47,W,.16,.37,0xa77865);
          if(e===3){
            front(m,6.23,12.95,1.61,.08,white,10);
            entrance(2.4,4.1,7);
            // Low continuous landing around the corner to the side doors.
            block(9.47,.481,10.38,.962,1.45,0xceccbd);
            barrier(9.47,.73,10.38,1.45,.962);
            raisedBed(9.61,9.21,2.39,.58,ivory);
            for(let i=0;i<24;i++)block(4.87+.386*i,1.49,.044,1.05,1.37,dark,1.32);
            block(9.31,2.02,9.02,.073,1.39,dark,1.31);
          }else if(e===0){
            raisedBed(7.38,11.23,1.1,.49,ivory);
            for(let i=0;i<5;i++)block(14.9+1.5*i,2.31,.072,3.8,.23,iron,.09);
            sill(17.89,3.84,7.45,.22,dark);
            ribbon(14.85,20.91,2.06,3.32,.12,17.58);
            entrance(17.87,5.49,3);
          }
        }
        if(foyer){
          for(let f=0;f<5;f++)ribbon(0,W,(f+.5)*3.7,3.7,.091,f===0?m:-1,1.47);
          block(.73,.486,1.5,.972,1.58,stone);
        }
        if(e===5||e===11){
          const u=e===5?5.86:W-13;
          block(u,9.53,11.2,19.06,.47,terra,0,0);
          cladding(u,9.53,11.2,19.06,.479,terra);
          for(let j=0;j<5;j++)ribbon(u+5.61,u+7.2,1.9+j*3.8,3.8,.1);
          front(u,16.76,6.51,1.6,.51,white,8);
          if(e===5)block((W+13.2)/2,1.67,W-13.2,3.34,.05,ivory);
          else{
            for(let j=0;j<5;j++)ribbon(u-11.52,u-5.61,1.85+j*3.7,3.7,.1,j? -1:W-22);
            entrance(W-22,4,5);
            raisedBed(11.88,16.82,1.52,.42,ivory);
            front(W-31,5.93,12.5,1.49,.083,white,10);
          }
        }
      }else if(index===1){
        // Sydney Jones Library, two separated wings and glazed link.
        const south=e===0,original=e<=3,link=e===4||e>=10;
        cladding(m,H/2,W,H,0,original?chocolate:0xc7bea9,original?0:2);
        if(link){
          for(let f=0;f<4;f++)ribbon(0,W,1.85+f*3.7,3.7);
        }else if(original){
          block(m,1.27,W,2.54,.06,stone);
          if(e===1){
            for(let j=1.5;j<W;j+=3.21){
              block(j,1.24,.33,2.48,.31,stone);
              glass(j+1.4,1.37,1.81,.82,.12);
            }
            for(let j=0;j<4;j++)raisedBed(7+j*15.5,10.67,1.46,.37);
          }
          ribbon(0,W,4.12,3.4,.155,south?12.5:-1,2.6,aluminium);
          sill(m,5.93,W,.5);
          block(m,14.5,W,.86,.079,0xaca798);
          const count=south?5:Math.round(W/3);
          for(let j=0;j<count;j++){
            const x=south?5.97+j*2.86:W*(j+.5)/count;
            for(const y of [8.2,12.25]){
              glass(x,y,1.97,3.3,.12,rand()<.7?3:4,aluminium);
              for(const k of [-1.1,1.08])block(x,y+k,1.92,.063,.171,aluminium);
              sill(x,y-1.68,2.14,.27);
            }
            block(x-1.25,10.1,.51,8.25,.225,chocolate,0,0);
            if(e===1&&j<5)front(x,4.13,1.32,2.38,.21,white,7);
          }
          if(south){
            front(W-3.54,12.58,6.23,1.68,.196,white,8);
            front(W-3.41,8.1,5.5,1.44,.196,white,9);
            for(const sign of [-1,1]){
              block(2.55+sign*2.04,10.02,.086,7.18,.14,ivory);
              block(2.55,10.02+3.54*sign,4.13,.091,.14,ivory);
            }
            // The glazing at the entry extends down to the raised forecourt.
            glass(12.43,3.27,4.25,4.7,.25,6,aluminium);
            entrance(12.43,6.35,7);
            for(const xx of [5,20.52]){
              block(xx,.72,8.12,1.44,1.8,iron);
              barrier(xx,.9,8.12,1.8,1.44);
              for(let i=0;i<6;i++)block(xx-3.9+i*1.55,1.91,.05,.93,1.77,aluminium,1.71);
              block(xx,2.35,8.12,.073,1.81,aluminium,1.7);
              raisedBed(xx,7.72,2.72,.39);
            }
          }
        }else{
          for(let j=0;j<3;j++)ribbon(.65,W-.65,2.4+j*4.52,j?1.2:2.8,.08,-1,2.6);
          for(let i=0;i<W;i+=8.15)block(i,7.4,.51,14.8,.28,ivory);
        }
      }
      else if(index===2){
        // Law School. A dark brick plinth supports a bronze rainscreen with a
        // two-storey oriel facing the pedestrian route down Chatham Street.
        cladding(m,2.47,W,4.94,0,chocolate);
        cladding(m,13.17,W,H-4.94,0,bronze,2,4.9);
        block(m,4.98,W,.22,.25,0x715747);
        const principal=e===7,rear=e===3||e===4;
        if(principal){
          ribbon(.46,W-13,2.41,4.76,.12,W-18,2.06);
          block(W-8.38,2.29,7.12,4.4,.123,iron);
          front(W-8.38,2.33,7.05,4.35,.15,white,11);
          for(const x of [7,14.5,26.96])block(x,2.45,.54,4.9,.34,chocolate,0,0);
          // Strip of inset bronze panels along the southern return
          block(W-2,13.17,4,H-4.94,.58,bronze,0,2);
          cladding(W-2,13.17,4,H-4.94,.59,bronze,2);
          entrance(W-18,3.5,2);
        }else if(rear){
          const offset=e===3?0:W*.73;
          ribbon(.3,W-.3,2.45,4.76,.16,offset,1.74);
          for(let j=0;j<4;j++)ribbon(.2,W-.2,7.08+j*4.05,4.04,.061);
          for(let u=.3;u<W;u+=.88)block(u,13.22,.235,16.26,.55,0x82654b,.02);
        }else if(e===8||e===6){
          ribbon(.33,W-.33,2.45,4.69,.08);
        }
        if(!rear){
          const bays=Math.round((W-(principal?4:0))/3.05);
          for(let j=0;j<bays;j++){
            const x=(j+.5)*(W-(principal?4:0))/bays;
            for(let k=0;k<4;k++){
              const y=7.45+k*3.72;
              glass(x,y,1.89,2.08,.056,rand()<.75?3:5,0x332c29);
              block(x-1,y,.18,2.24,.26,0x8d6747);
              block(x+1,y,.18,2.24,.26,0x91745a);
              block(x,y+1.14,2.17,.2,.26,0xa07e61);
              sill(x,y-1.08,2.16,.26,0x776450);
            }
          }
        }
        if(principal){
          const x=W*.49,y=13.19,w=5.4;
          block(x,y,w,6.55,2.04,0x81654e);
          block(x,y,w-.29,6.2,2.1,0x33434f,2.04);
          for(let j=0;j<3;j++)for(let k=0;k<3;k++){
            front(x+(j-1)*1.68,y+(k-1)*2.02,1.59,1.97,2.11,0xbde4ff,4,1.86);
          }
          block(x,y-3.35,w+.04,.17,2.18,dark);
        }
      }else if(index===3){
        // Grove wing. Bronze panel joints, ribbon windows on Grove Street,
        // punched openings to the west and the large glazed recess to the south.
        cladding(m,H/2,W,H,0,0x8f6955,2,4.93);
        for(let j=1;j<5;j++)block(m,3.78*j,W,.091,.059,0x684f42);
        if(e===5){
          for(const [a,b,y] of [[.07,22,1.64],[21.6,28.63,6.33],[4.96,26.92,10.6],[5.3,11.78,15.01]]){
            ribbon(a,b,y,y<2?3.13:2.72,.132,-1,1.29);
            block((a+b)/2,y+1.49,b-a,.17,.285,0x644834);
            sill((a+b)/2,y-1.39,b-a,.27,0x85644f);
          }
          block(2,5.38,3.93,10.76,.52,0xa47758,0,2);
        }else if(e===0){
          // The entrance bay is deeply shadowed by the projecting upper volume.
          ribbon(13.6,21.11,1.72,3.44,.06,17,1.58);
          for(const y of [5.71,9.8])ribbon(13.6,21.11,y,4.06,.069,-1,1.47);
          for(const u of [13.6,21.11])block(u,6.07,.25,12.14,.93,0x8f6d51);
          block(17.35,12,7.77,.32,.93,0x806042);
          block(7.39,13.54,14.78,10.56,.66,0x8b6553,0,2);
          cladding(7.39,13.54,14.78,10.56,.67,0x946f56,2);
          glass(3.8,10.43,2.21,2.93,.75);
          glass(12.68,15.18,1.88,2.98,.75);
          block(22.29,1.71,2.32,3.41,.14,0xe0ded8);
          front(22.27,1.72,2.16,.64,.17,white,8);
          ribbon(.1,3.32,1.64,3.15,.06);
        }else if(W>9){
          ribbon(.6,W-.8,1.77,3.44,.106);
          for(let j=1;j<4;j++){
            const l=j%2?.74:W*.35,r=j%2?W*.76:W-1;
            ribbon(l,r,1.76+j*4.37,2.31,.18);
          }
        }
      }else if(index===4){
        cladding(m,H/2,W,H,0,0xb48161);
        block(m,13.41,W+.25,.36,1.02,0x665e54);
        const n=Math.max(1,Math.round(W/5.96)),s=W/n;
        for(let i=0;i<n;i++){
          const x=(i+.5)*s;
          const portal=(e===2&&i===n-1)||(e===4&&i===0);
          for(let j=0;j<3;j++){
            const y=2.29+4.19*j;
            ribbon(x-s*.353,x+s*.353,y,j?2.05:3.45,.135,portal&&!j?x:-1,1.41);
            sill(x,y-(j?1.08:1.78),s*.72,.24,ivory);
          }
          if(i===0||i===n-1)block(x+s*.39,6.55,.36,13.1,.72,0xab785e,0,0);
          if(portal){
            block(x,4.64,s,.83,.82,dark);
            front(x,4.64,s-.13,.8,.84,white,14);
            block(x,4.12,s+.22,.19,1.8,iron);
          }
        }
      }else {
        // Vine Court. A concave courtyard for each block and a curved brick
        // corner turning from Myrtle Street onto Chatham Street or Grove Street.
        const east=index===6,frontage=e===(east?2:1),flank=e===(east?1:2);
        cladding(m,H/2,W,H,0,terra);
        if(curve){
          front(m,2.12,W,4.24,.01,0x899eaa,3);
          for(let j=0;j<4;j++){
            const y=6.5+j*3.34;
            front(m,y,W+.01,j?1.81:2.75,.02,white,3);
            sill(m,y-(j?.952:1.45),W+.04,.09,iron);
          }
          front(m,20,W,4.4,.014,0x89827a,2);
          continue;
        }
        const street=frontage||flank||e===0;
        const n=Math.round(W/3.22),s=W/n;
        block(m,H-.04,W+.12,.145,.19,0x685b4e);
        if(street){
          ribbon(.05,W-.05,2.01,3.94,.052,W*.53,2.47);
          for(let j=0;j<n;j+=2)block(s*(j+.42),2.04,.49,4.08,.39,brick,0,0);
          if(frontage){
            const x=east?7.4:W-4.6;
            block(x,3.53,6.91,.92,.44,dark);
            front(x,3.55,6.75,.81,.486,white,east?15:13);
            front(east?3.12:W-3.12,4.79,5.79,.79,.06,white,12);
          }
        }
        for(let j=0;j<n;j++){
          const x=s*(j+.5),nearTurn=(e===1&&j===n-1)||(e===2&&j===0);
          const fin=frontage&&(east?j<5:j>=n-5);
          for(let k=0;k<5;k++){
            const y=6.5+k*3.34,w=s*(fin?.57:nearTurn?.98:.51),h=fin?2.91:nearTurn&&k===0?2.71:1.7;
            glass(x,y,w,h,.089,rand()<.18?4:rand()<.18?5:3);
            if(w>1.5)block(x-w*.209,y,.058,h,.16,dark,.08);
            if(!nearTurn&&!fin)sill(x,y-h*.5,w,.173,0xa77865);
          }
          if(fin){
            block(x-s*.39,13.1,.29,20.1,.59,brick,0,0);
            cladding(x-s*.39,13.1,.29,20.1,.6,brick);
          }else if(j%4===1||j===n-1){
            block(x-s*.43,10.8,.24,21.6,.32,brick,0,0);
          }
          if(flank&&(j%4===0||nearTurn)){
            block(x,20.46,3.65,4.18,.58,0x8e8982,0,2);
            glass(x,20.76,2.87,3.38,.64);
            block(x,20.76,.09,3.35,.69,dark,.63);
          }
          if(!street)glass(x,2.34,2.36,2.86,.09);
        }
      }
    }
    const geo=new T.BufferGeometry();
    geo.setAttribute('position',new T.Float32BufferAttribute(pos,3));
    geo.setAttribute('color',new T.Float32BufferAttribute(rgb,3));
    geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
    geo.setIndex(tri);geo.computeVertexNormals();
    const mesh=new T.Mesh(geo,material);mesh.name=record.name;root.add(mesh);
  }
  return root;
}
