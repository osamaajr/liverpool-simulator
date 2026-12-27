import {line,exterior} from './exterior.js';
import {campusArt} from './campus-art.js';
import {drape,registerPaving} from './crown-road.js';
import {surface} from '../garden.js';
import {elizabethGround} from './elizabeth-street.js';
import {ids as theatreIds} from './north-theatres.js';
import {crownFork} from './crown-fork.js';
import {crossingArt} from './crossing-art.js';
import {clinicalLabs,laboratoryIds} from './clinical-labs.js';

export {stops,trees,mapAreas,cars,extent} from './clinical-plan.js';
export const ids=['w68096448',...laboratoryIds];
const pi=Math.PI,iron=0x343940,steel=0x8b9195,white=0xf5f4e9,stone=0xb8b5ac,blue=0x1f3573;
const end=(r,i)=>r[(i+1)%r.length];
function clinicalArt(T,data){
  const mat=campusArt(T),g=mat.canvas(1024,1024),labels={};
  function tile(id,x,y,w,h,fill,lines){
    g.fillStyle=fill;g.fillRect(x,y,w,h);
    g.fillStyle='#ffffff';g.textAlign='center';g.textBaseline='middle';
    for(const [i,str] of lines.entries()){
      const k=h/lines.length;
      g.font=(id.startsWith('tech')?'':'bold ')+Math.floor(k*.67)+'px '+(id.startsWith('tech')?'Georgia':'Arial');
      g.fillText(str,x+w/2,y+(i+.49)*k,w*.96);
    }
    labels[id]=[(x+1)/1024,1-(y+h-1)/1024,(w-2)/1024,(h-2)/1024];
  }
  tile('tech',0,0,1024,97,'#00000000',['RESEARCH TECHNOLOGY']);
  tile('tech2',0,98,480,105,'#00000000',['BUILDING']);
  tile('park',0,204,344,296,'#18326b',['UNIVERSITY OF','LIVERPOOL','P 20   Staff parking','Permit holders','only']);
  tile('elizabeth',347,205,676,103,'#272e37',['ELIZABETH STREET']);
  tile('tech3',346,310,675,111,'#1d3364',['Research Technology Building']);
  tile('mri',0,515,734,80,'#152d61',['Magnetic Resonance Research Centre']);
  tile('faculty',0,602,697,88,'#00000000',['Faculty of Medicine']);
  tile('sherrington',0,696,697,88,'#00000000',['The Sherrington Buildings']);
  tile('cycles',0,791,178,221,'#24477b',['P','CYCLE &','SCOOTER','PARKING']);
  tile('patients',618,804,116,127,'#193462',['P','MRI','patients','only']);
  tile('speed',190,793,204,204,'#00000000',[]);
  tile('arrow',400,793,204,204,'#00000000',[]);
  const disk=(x,y,r,col)=>{
    g.fillStyle=col;g.beginPath();g.arc(x,y,r,0,2*pi);g.fill();
  };
  disk(292,895,99,'#b52e25');disk(292,895,78,'#faf8ee');
  g.font='bold 109px Arial';g.fillStyle='#212226';g.fillText('15',292,901);
  disk(502,895,99,'white');disk(502,895,94,'#135aa6');
  g.save();g.translate(502,895);g.rotate(-pi/4);g.fillStyle='white';
  g.fillRect(-61,-13,127,26);g.beginPath();g.moveTo(-70,0);g.lineTo(-16,-51);
  g.lineTo(-16,51);g.fill();g.restore();
  // A small campus plan with the actual street diagonals and a position dot.
  tile('directory',740,516,280,503,'#132c59',[]);
  g.fillStyle='#fbf8ee';g.fillRect(751,566,258,403);
  g.font='bold 24px Arial';g.fillText('CAMPUS MAP',880,544);
  g.font='bold 14px Arial';g.fillText('PEMBROKE PLACE',880,990);
  g.save();g.beginPath();g.rect(755,570,250,395);g.clip();
  g.fillStyle='#e4e2d8';g.fillRect(755,570,250,395);
  g.translate(875,691);g.scale(.408,.408);
  const trace=r=>{
    g.moveTo(r[0],r[1]);
    for(let j=2;j<r.length;j+=2)g.lineTo(r[j],r[j+1]);
  };
  const fill=({rings},ink)=>{
    g.beginPath();rings.forEach(trace);g.fillStyle=ink;g.fill('evenodd');
  };
  for(const a of data.areas)if(['grass','park','pitch','wood'].includes(a.k))fill(a,'#87ac79');
  g.lineCap=g.lineJoin='round';
  for(const {p,k,w} of data.paths){
    g.beginPath();trace(p);g.lineWidth=w;g.strokeStyle=k==='road'?'#ffffff':'#fbf9ef';g.stroke();
  }
  for(const b of data.buildings)fill(b,ids.includes(b.id)?'#294777':'#778c99');
  disk(120.66,-190.98,17,'#de4428');disk(120.66,-190.98,7,'#fff');
  g.restore();
  const signMaterial=new T.MeshLambertMaterial({map:mat.texture(g),vertexColors:true,alphaTest:.42});
  return {...mat,signMaterial,labels};
}

export default function clinicalFront(T,data,buildings,heightAt){
  const mat=clinicalArt(T,data),m=exterior(T,buildings,mat),patches=[];
  const {box,solid,matrix,obstacle}=m;
  const flat=new T.PlaneGeometry(),grass=surface(true);
  grass.userData.uv=grass.vertexColors=true;
  const sign=(id,x,y,z,w,h,tint=white)=>solid(flat,x,y,z,w,h,1,tint,mat.signMaterial,mat.labels[id]);
  const place=(x,z,yaw,fn)=>{
    const y=heightAt(x,z);matrix.makeRotationY(yaw).setPosition(x,y,z);fn(y);matrix.identity();
  };
  const art=crossingArt(T);
  function patch(r,lift,col,surface=mat.paint){
    const material=surface===true?grass:surface;
    const a=new T.ShapeGeometry(new T.Shape(r.map(([x,z])=>new T.Vector2(x,-z)))).rotateX(-pi/2);
    const g=drape(T,a,typeof lift==='function'?lift:(x,z)=>heightAt(x,z)+lift);
    if(material===art.flags||material===art.asphalt){
      const {uv,position}=g.attributes;
      // Same UV frame as Pembroke Place, including its oblique kerbs.
      for(let j=0;j<position.count;j++){
        const x=position.getX(j),z=position.getZ(j);
        uv.setXY(j,x*.463+z*.051,z*.316-x*.035);
      }
    }
    solid(g,0,0,0,1,1,1,col,material);
    patches.push(g);
  }
  // Thin stripes are broken into short segments on the same grade as the lot.
  function mark(a,b,w=.076,col=white,h=.052,depth=.009){
    const f=line(a,b),n=Math.ceil(f.len/1.9);
    for(let j=0;j<n;j++){
      const [x,z]=f.xy(f.len*(j+.5)/n,0),y=heightAt(x,z);
      matrix.makeRotationY(f.angle).setPosition(x,y,z);
      matrix.elements[1]=(heightAt(...f.xy(f.len*(j+1)/n,0))-heightAt(...f.xy(f.len*j/n,0)))*n/f.len;
      box(0,h,0,f.len/n+.001,depth,w,col);
    }
    matrix.identity();
  }
  function curb(a,b){mark(a,b,.161,stone,.07,.082)}
  function bollard(x,z,yaw=0){
    place(x,z,yaw,y=>{
      box(0,.48,0,.11,.97,.11,iron);
      for(const h of [.816,.874])box(0,h,0,.113,.025,.113,white);
      obstacle(0,0,.15,.15,y+.99,y);
    });
  }
  const street={patch,mark,curb,place,sign,art,heightAt};
  crownFork(T,m,street);
  elizabethGround(T,m,mat,street);
  const ring=buildings.records.find(b=>b.id===theatreIds[0]).rings[0];
  const front=line(ring[13],ring[12]),base=heightAt(...ring[0]);
  m.orient(front);
  sign('faculty',front.len/2,base+5.82,.071,4.85,.521);
  sign('sherrington',front.len/2,base+5.22,.071,6.643,.562);
  matrix.identity();
  m.finish('Elizabeth Street · Sherrington bays and cycle island',203);
  researchTechnology(T,m,mat,buildings,heightAt,sign);
  clinicalLabs(m,mat,heightAt,patch,art.flags);
  registerPaving(buildings,patches);
  return m.root;
}

// Low brick scanner wing and the ridged plant roof visible above the
// Elizabeth Street car park. This is the former MARIARC building.
function researchTechnology(T,m,mat,buildings,ground,sign){
  const {box,glass,rod,matrix,orient,post,obstacle}=m;
  const rec=buildings.records.find(b=>b.id===ids[0]);
  const r=rec.rings[0],cross=line(r[1],r[2]),length=line(r[1],r[0]).len;
  const width=cross.len,top=ground(...r[3])+6.91;
  rec.top=top+1.93;
  const red=0xab6246;
  orient(cross);
  // The pitch is slight, interrupted by the north rooflight and duct risers.
  box(width/2,top-5.5,length/2,width-.08,10.96,length-.08,red,mat.brick);
  const slope=.067;
  for(const s of [-1,1]){
    const x=width/2+s*width*.25;
    m.piece(x,top+.39,length/2,width*.51,.83,length+.47,0x9a9582,-s*slope);
    m.piece(x,top+.821,length/2,width*.512,.074,length+.46,0xbdb8a5,-s*slope);
    for(let k=-3;k<=3;k++){
      const u=x+k*width/28;
      box(u,top+.881-s*(u-x)*slope,length/2,.039,.085,length+.43,0x827f76);
    }
    box(x+s*(width*.25+.12),top+.07,length/2,.21,.283,length+.62,0x585556);
  }
  box(width/2,top+1.135,length/2,.244,.127,length+.5,0x999787);
  box(4.19,top+1.128,4.32,2.82,.406,5.95,0x454e5b);
  for(let j=0;j<7;j++)box(4.19,top+1.348,1.37+j*.979,2.93,.046,.07,0xabb2b5);
  for(const x of [8.5,10.64])for(const z of [13.8,31.6,36.83]){
    box(x,top+1.14,z,1.012,.428,.821,0x717676);box(x,top+1.387,z,1.19,.11,.99,steel);
  }
  for(let i=0;i<4;i++){
    const f=line(end(r,i),r[i]),w=f.len;
    orient(f);
    box(w/2,top-.21,.066,w,.219,.202,0xb3b2aa);
    box(w/2,top-1.42,.052,w,.231,.108,0x864932,mat.brick);
    const n=w>20?4:2;
    for(let j=0;j<=n;j++){
      const x=.342+j*(w-.684)/n,base=ground(...f.xy(x,.12));
      rod(x,base,.121,x,top-.11,.121,.071,steel);
      for(const h of [1.79,3.8])box(x+.25,base+h,.047,.205,.134,.092,0x635248);
      box(x+.063,top-.934,.074,.187,.271,.104,iron);
    }
    // The scanner is entered from the staff court. Keep the level
    // opening clear between the two round piers and the bollards.
    if(i===0){
      const x=8.15,y=ground(...f.xy(x,.41))+.034;
      box(x,y+1.56,.079,7.58,3.18,.26,0x2e3b46);
      for(let j=-3;j<=3;j++){
        const u=x+j*1.04;
        glass(u,y+1.536,.218,.998,2.949,0x829eaa);
        box(u-.506,y+1.5,.249,.044,3.041,.083,steel);
        for(const h of [.116,1.006,2.245])box(u,y+h,.247,1.045,.074,.061,steel);
      }
      // 1.68 m pair of outward-opening doors with a 1.46 m intercom.
      box(x,y+1.179,.295,1.84,2.358,.085,0x203854);
      for(const d of [-1,1]){
        glass(x+.42*d,y+1.176,.341,.775,2.183,0x93a4ae);
        box(x+.42*d,y+.925,.352,.813,.077,.029,steel);
        box(x+.42*d,y+.137,.353,.808,.165,.032,steel);
        const b=x+d*3.54;
        post(b,y+1.51,2.436,.26,3.32,0x985744);
        post(b,y+.107,2.436,.284,.338,0xafa799);
        post(b,y+3.021,2.436,.279,.149,steel);
        box(x+d*.119,y+1.117,.407,.037,.417,.067,white);
        const u=x+d*1.656,lo=ground(...f.xy(u,3.36));
        post(u,lo+.502,3.36,.078,.94,blue);
        post(u,lo+.921,3.36,.081,.064,white);
        obstacle(u,3.36,.163,.163,lo+1,lo);
        obstacle(b,2.436,.55,.55,y+3.24,y-.32);
      }
      box(x+1.176,y+1.46,.337,.181,.31,.104,steel);
      box(x+1.176,y+1.496,.396,.122,.104,.032,iron);
      box(x+1.176,y+1.396,.396,.049,.041,.034,white);
      box(x,y+3.212,1.574,8.65,.289,3.171,0xa6aaac);
      box(x,y+3.369,1.574,8.79,.075,3.259,0xdedbd1);
      box(x,y+3.02,3.158,5.319,.551,.104,blue);
      sign('mri',x,y+3.016,3.215,5.26,.536);
      obstacle(x,1.574,8.65,3.171,y+3.42,y+3.062);
      for(let j=0;j<4;j++){
        const u=5.55+j*10.827;
        box(u,top-1.14,.118,9.91,1.013,.141,0x535a60);
        for(let k=-3;k<4;k++){
          glass(u+k*1.398,top-1.134,.201,1.319,.861,0x96afb4);
          box(u+k*1.398-.689,top-1.134,.214,.05,.964,.062,steel);
        }
        box(u,top-1.648,.113,10.02,.08,.324,0xcdcbc5);
      }
    }
    if(i===2){
      // Recessed louvres and duct risers behind the Crown Street trees.
      const y=ground(...f.xy(29,.6));
      box(29,y+.174,.968,7.88,.47,1.966,0xa49e91);
      for(const u of [26.82,29,31.18]){
        box(u,y+1.64,.761,2.018,2.44,1.474,0xb3b5b0);
        box(u,y+1.71,1.513,1.839,1.878,.053,0x353c42);
        for(let j=0;j<14;j++)box(u,y+.85+j*.131,1.546,1.806,.052,.139,0x888d88);
        post(u,y+4.78,.627,.217,3.96,steel);
        post(u,y+6.7,.627,.28,.127,0xc0bfbc);
      }
      obstacle(29,.948,7.88,1.966,y+2.91,y-.19);
    }
    if(i===0||i===2){
      for(const x of (i===0?[21.4,36.8]:[6.18,20.21,38.6])){
        const y=ground(...f.xy(x,0));
        box(x,y+1.43,.022,2.337,2.879,.117,0x41474a);
        for(const s of [-1,1]){
          box(x+s*.551,y+1.383,.105,1.033,2.671,.076,0x8b9290);
          glass(x+s*.55,y+1.736,.151,.686,.69);
        }
        box(x,y+2.96,.275,2.633,.172,.79,0xabaaa3);
        box(x,y+3.307,.121,.48,.154,.144,white);
        box(x+1.39,y+1.29,.132,.134,.214,.149,iron);
      }
    }
    if(i===1||i===2){
      const x=i===1?5.47:14.49,y=ground(...f.xy(x,0));
      sign('tech',x,y+2.65,.113,6.37,.674);
      sign('tech2',x,y+1.97,.114,2.941,.656);
      box(x,y+3.421,.189,.327,.163,.332,iron);
      box(x,y+3.409,.364,.292,.122,.052,white);
    }
    if(i===2){
      const base=ground(...f.xy(6,0));
      box(6,base+3.38,.11,3.78,.554,.187,blue);
      sign('tech3',6,base+3.38,.214,3.665,.481);
    }
  }
  matrix.identity();
  m.finish('Research Technology Building · Crown Street and Elizabeth Street');
}
