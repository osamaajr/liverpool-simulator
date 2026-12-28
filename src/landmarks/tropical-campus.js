import {exterior,line} from './exterior.js';
import {pembrokeWestIds,road,lobbyWidth as lobby,lobbyDepth as recess} from './pembroke-plan.js';
import {oldSchool} from './old-school.js';
import {ansonShops} from './anson-shops.js';
import {wolfson,tailors} from './wolfson.js';

const ink=0x252e35,silver=0xaeb7ba,white=0xe9e8e3,pi=Math.PI;

export function tropicalCampus(T,mat,buildings,heightAt){
  const m=exterior(T,buildings,mat);
  const [school,centre]=buildings.records.filter(b=>b.id===pembrokeWestIds[1]);
  const clinic=buildings.records.find(b=>b.id===pembrokeWestIds[2]);
  oldSchool(T,m,mat,buildings,school,heightAt);
  infectiousDiseases(m,mat,centre,heightAt);
  link(m,mat,school.rings[0],centre.rings[0],heightAt);
  wolfson(m,mat,clinic,heightAt);
  tailors(m,mat,heightAt);
  ansonShops(T,m,mat,buildings,heightAt);
  return m.root;
}

// Great Newton rises by over a metre along this return. Keep the
// structural grid level and step the sill and kick plates with the flags.
function laboratoryReturn(m,g,roof,base,heightAt){
  const {box,glass}=m,w=g.len,x=w/2,n=Math.round(w/1.49),bay=w/n;
  const sill=4.87,h=roof-sill;
  box(x,roof/2-.56,-.18,w,roof+1.1,.39,0x4b606b);
  for(let j=0;j<4;j++){
    const H=h/4,y=sill+H*j;
    box(x,y+H-.68,.045,w,1.36,.055,0xabc0c8);
    glass(x,y+(H-1.36)/2,.063,w,H-1.36,j%2?0xa5c4d4:0xacc9d4);
    box(x,y+H-1.36,.098,w,.068,.087,ink);
    box(x,y+H-.11,.094,w,.12,.103,0x647781);
  }
  for(let i=0;i<=n;i++){
    const u=i*bay;
    box(u,sill+h/2,.111,.057,h,.109,0x4e5a60);
    if(!(i%2)){
      box(u,sill+h/2,.346,.043,h,.089,silver);
      for(let j=0;j<5;j++)box(u,sill+h*j/4,.239,.067,.099,.356,ink);
    }
    if(i===n)break;
    const X=u+bay/2,foot=heightAt(...g.xy(X,.15))-base;
    const low=foot+.47,mid=(low+3.47)/2;
    box(X,foot-.22,.079,bay,1.38,.176,0x313a3f);
    box(X,low,.166,bay,.088,.17,0x869399);
    glass(X,mid,.119,bay,3.47-low,[0xa6c4c6,0xb7cdcc,0xadc1c1,0x99b6b9][Math.floor(i/3)%4]);
    glass(X,4.17,.12,bay,1.4,0x84aabd);
    box(u,(foot+sill)/2,.18,.074,sill-foot+.28,.192,0x37454d);
    if(i>=n-4){
      box(X,mid,.149,bay-.12,3.47-low,.038,0x2f3b40);
      for(let j=1;j<19;j++)box(X,low+(3.47-low)*j/19,.183,bay-.13,.033,.053,0x778487);
    }
  }
  box(x,3.47,.172,w,.092,.142,ink);
  box(x,sill-.077,.162,w,.174,.26,ink);
  // Silver leading edge and dark underside of each projecting brise soleil.
  for(let i=0;i<=14;i++){
    const y=sill+h*i/14;
    box(x,y,.31,w,.064,.405,0x394951);
    box(x,y+.033,.506,w,.092,.064,0x9dabad);
  }
}

function infectiousDiseases(m,{art},record,heightAt){
  const {matrix,slab,box,post,glass,face,obstacle,finish}=m;
  const r=record.rings[0],axis=line(r[1],r[0]),f=line(axis.xy(-lobby,0),r[0]);
  const base=heightAt(...f.xy(lobby/2,0)),roof=20.34,tower=4.92;
  record.top=base+roof;
  matrix.identity().setPosition(0,base,0);
  slab(r,roof-.24,roof+1.12,0x66747b);
  slab([r[0],f.xy(0,0),...r.slice(4)],roof,.28,0x75797d);
  function place(g){m.orient(g);matrix.elements[13]=base}
  // Opaque frit and clear strips behind a continuous plane of external shading.
  function screens(a,b,bottom,rows){
    const w=b-a,x=a+w/2,h=roof-bottom,n=Math.round(w/1.49);
    box(x,bottom+h/2,-.24,w,h,.52,0x8298a8);
    for(let j=0;j<rows;j++){
      const step=h/rows,y=bottom+step*(j+.5),window=j%4===0||j%4===1;
      box(x,y,.044,w,step,.063,window?0x698291:0xb3c9d1);
      glass(x,y,.085,w,step,window?0xa6cde2:0xd5e5ee);
      if(j%4===1)for(let k=1;k<n;k+=2)box(a+k*w/n,y+.382,.089,.492,.076,.012,0xeee7cb);
    }
    for(let i=0;i<=n;i++){
      const X=a+i*w/n;
      box(X,bottom+h/2,.108,.04,h,.078,0x404b52);
      if(!(i%3))box(X,bottom+h/2,.31,.034,h,.054,ink);
    }
    for(let j=0;j<=rows;j++){
      const y=bottom+j*h/rows;
      box(x,y,.156,w+.071,.077,.398,ink);
      box(x,y+.049,.346,w+.067,.032,.054,0x59636a);
    }
  }
  function glazing(a,b,top,z=0){
    const w=b-a,x=a+w/2,n=Math.round(w/1.5);
    box(x,top/2-.35,z,w,top+.67,.063,0x445960);
    for(let i=0;i<n;i++){
      const X=a+(i+.5)*w/n;
      if(top<6){
        box(X,1.9,z+.036,w/n,3.893,.013,i%6<3?0x8b9d9f:0x92acaf);
        box(X,3.97,z+.039,w/n,.065,.014,ink);
      }
      glass(X,top/2,z+.058,w/n,top+.102,0xbddcd8);
    }
    for(let j=0;j<=n;j++)box(a+w*j/n,top/2-.31,z+.132,.059,top+.681,.115,0x323d42);
    box(x,-.119,z+.051,w,.943,.154,ink);
  }
  place(f);
  screens(0,lobby,9.54,10);
  screens(lobby+tower,f.len,4.87,14);
  glazing(lobby+tower,f.len,4.87);
  glazing(0,lobby,9.52,-recess);
  box(lobby/2,9.682,-recess/2,lobby,.349,recess+.42,white);
  for(const y of [2.954,5.171,7.581])box(lobby/2,y,-recess+.15,lobby,.067,.101,0x394542);
  face(lobby/2,2.617,-recess+.087,lobby,5.071,art.lobby);
  for(const x of [1.27,9.51,17.75]){
    post(x,4.492,.039,.376,10.05,white);post(x,.014,.039,.409,.587,0x697477);
    post(x,9.4,.039,.491,.148,0xc8cbca);
    obstacle(x,.039,.712,.713,base+9.63,base-.57);
  }
  // The revolving drum stands proud of the lobby wall. The ends of the
  // covered walk and the adjacent single door remain open to pedestrians.
  const drum=3.34,z=-recess+.09;
  for(const y of [.147,2.842])post(drum,y,z,1.486,.149,silver);
  m.arc(drum,z,1.423,1.564,.192,2.786,.074,0x2a4048);
  for(let i=-4;i<=4;i++){
    const a=i*pi/9;
    m.local(drum+1.427*Math.sin(a),z+1.427*Math.cos(a),a,()=>{
      glass(0,1.446,.012,.486,2.602,0xa8c9da);
      box(-.245,1.46,.012,.036,2.657,.054,silver);
      box(0,1.115,.028,.493,.073,.018,white);
    });
  }
  obstacle(drum,z+.662,2.821,1.471,base+2.96,base-.247);
  box(5.931,1.478,z+.064,1.789,2.877,.11,0x17232c);
  glass(5.931,1.467,z+.126,1.704,2.749);
  for(const x of [5.095,5.935,6.763])box(x,1.486,z+.166,.079,2.881,.062,silver);
  box(5.93,1.109,z+.181,1.668,.082,.029,white);
  for(let j=0;j<=10;j++){
    const y=9.54+(roof-9.54)*j/10;
    box(lobby+tower/2,y,.255,tower,.077,.229,ink);
  }
  const x=lobby+tower/2;
  box(x,11.422,-1.55,tower,24.48,3.42,0xddd6cc);
  box(x,roof+3.351,-1.53,tower-.38,.172,2.996,0x888b88);
  for(let j=0;j<14;j++)box(x,1.553*j+.76,.168,tower,.016,.025,0xbfb7ab);
  for(let j=0;j<6;j++)box(lobby+.412+j*.818,4.84,.166,.016,9.47,.017,0xc0bcaf);
  face(x,7.104,.192,4.158,2.388,art.crest);
  // Wrap the louvres around the two corners. The east wall steps behind
  // the columns until it reaches the corner of the recessed glazing.
  const east=line(r[6],f.xy(0,0));
  place(east);
  const corner=east.len-lobby;
  screens(0,corner,4.87,14);screens(corner,east.len,9.54,10);
  glazing(0,corner,4.87);glazing(corner,east.len-recess,9.52);
  const west=line(r[0],r[7]),rear=line(r[7],r[6]);
  place(west);
  laboratoryReturn(m,west,roof,base,heightAt);
  place(rear);
  screens(0,rear.len,4.87,14);
  // Recessed service court on the south side of the laboratory.
  box(8.72,4.51,1.04,14.74,.206,2.13,0x788487);
  box(8.72,4.42,2.08,14.74,.217,.112,silver);
  for(const X of [1.64,6.35,11.06,15.77]){
    const ground=heightAt(...rear.xy(X,1.91));
    box(X,(ground-base+4.31)/2,1.91,.127,base+4.55-ground,.127,0x485056);
    obstacle(X,1.91,.14,.14,base+4.43,ground-.12);
    if(X>15)continue;
    box(X+2.35,2.12,.058,4.17,4.21,.147,ink);
    for(let i=0;i<22;i++)box(X+2.35,.62+.16*i,.148,3.91,.139,.043,0x7b8588);
  }
  place(f);
  laboratoryRoof(m,roof);
  finish('Centre for Tropical and Infectious Diseases · reception and louvres');
}

// Keep both plant courts open. Local x increases towards Anson Street
// and the south-west corner of the building tapers behind the stacks.
function laboratoryRoof({box,post,rod,slab,local},roof){
  const top=roof+3.04,steel=0x838e91;
  function deck(a,b,c,d){
    const x=(a+b)/2,z=(c+d)/2;
    box(x,roof+1.49,z,b-a,3,d-c,0xbac1c3);
    box(x,top-.04,z,b-a+.09,.08,d-c+.09,0xdadbd7);
    for(const end of [a,b])box(end,top+.072,z,.114,.16,d-c,steel);
  }
  deck(6.46,40.94,-27.63,-17.36);
  deck(17.59,40.94,-17.36,-8.65);
  deck(6.46,9.92,-39.72,-27.63);
  const wedge=[[40.94,-27.63],[41.58,-27.63],[44.49,-16.24],[40.94,-16.24]];
  slab(wedge,top-.07,3,0xbac1c3);
  slab(wedge,top,.08,0xdadbd7);
  deck(1.06,6.46,-27.63,-18.02);
  // Copings run round the stepped roof, including the three sides
  // of the well at the back. Follow the splay along Great Newton St.
  for(const [x,z,X,Z] of [[1.06,-27.63,1.06,-40.91],[1.06,-40.91,37.16,-42.31],
    [37.16,-42.31,40.94,-27.63],[1.06,-18.02,6.46,-18.02],
    [6.46,-8.65,40.94,-8.65],[40.94,-16.24,44.49,-16.24],[44.49,-16.24,41.58,-27.63]]){
    rod(x,top+.084,z,X,top+.084,Z,.169,white);
    if(z<=-27.63){
      const f=line([x,z],[X,Z]);
      local(x,z,f.angle,()=>box(f.len/2,roof+1.52,0,f.len,3.04,.286,0xa9afb1));
    }
  }
  for(const z of [-8.65,-17.36,-27.63]){
    const a=z===-8.65?17.59:6.46;
    box((a+40.94)/2,top+.072,z,40.94-a,.16,.114,steel);
  }
  for(let i=0;i<11;i++)for(let j=0;j<4;j++){
    const x=18.96+i*1.61,z=-10.06-j*1.814;
    box(x,top+.134,z,1.6,.176,1.76,silver);
    for(const k of [-1,1])box(x+k*.391,top+.232,z,.748,.034,1.7,0x2c4056);
  }
  // Recess beside the PV array with twin rows of top-discharge fans.
  for(const x of [6.54,17.48]){
    box(x,roof+1.39,-13,.16,2.91,8.64,steel);
    for(let j=0;j<9;j++)box(x,roof+1.48,-9-j,.29,2.95,.081,silver);
  }
  for(let i=0;i<15;i++)box(12,roof+.188+i*.19,-8.68,11.11,.117,.16,steel);
  for(const x of [10.71,13.23])for(const z of [-10.62,-14.99]){
    box(x,roof+1.27,z,2.46,2.54,3.19,0xc3c9c8);
    for(const dx of [-.52,.52])for(const dz of [-.58,.58]){
      post(x+dx,roof+2.58,z+dz,.498,.135,steel);
      post(x+dx,roof+2.658,z+dz,.397,.056,ink);
    }
  }
  for(const z of [-12.16,-12.51,-12.86])
    rod(11.48,roof+2.73,z,17.6,roof+2.73,z,.092,silver);
  for(let i=0;i<4;i++)post(16.23,top+.406,-19-i*2.21,.229,.875,steel);
  // Service lines behind the four exhaust modules.
  for(const z of [-38.46,-39.08])rod(9.9,roof+.59,z,36.66,roof+.59,z,.22,silver);
  box(21.66,roof+1.41,-39.36,18.54,2.82,1.93,0xb9baba);
  for(let i=0;i<12;i++)box(12.88+i*1.584,roof+2.831,-39.36,.054,.063,1.94,silver);
  for(const x of [14,20.5,27,33.5]){
    box(x,roof+1.32,-34.91,4.63,2.64,5.62,0xc8cace);
    box(x,roof+2.68,-34.91,4.88,.128,5.82,white);
    for(const s of [-1,1]){
      for(let i=0;i<9;i++)box(x+s*2.33,roof+.41+i*.229,-34.91,.091,.118,4.76,steel);
      box(x+s*1.143,roof+2.77,-34.92,.062,.088,5.73,silver);
    }
    box(x,roof+.54,-29.84,2.27,1.08,2.17,steel);
    box(x,roof+1.48,-38.22,2.43,2.062,2.04,silver);
    box(x,roof+2.984,-34.68,2.84,.495,3.71,0xbfc3c1);
    rod(x,roof+1.79,-32.12,x,roof+1.79,-29.84,.683,silver);
    post(x,roof+3.51,-29.84,.79,5.11,0xe0e2e0);
    for(const y of [1.12,2.57,4.17,6.04])post(x,roof+y,-29.84,.851,.127,steel);
    post(x,roof+6.112,-29.84,.704,.032,ink);
  }
}

function link(m,{art,brick},school,centre,heightAt){
  const {matrix,box,orient,glass,face,obstacle,finish}=m;
  const front=line(school[0],centre[4]),rear=line(centre[5],school[7]);
  const y=heightAt(...front.xy(front.len/2,0));
  const place=f=>{orient(f);matrix.elements[13]=y};
  place(front);
  box(front.len/2,7.051,-2.107,front.len+.2,3.903,4.146,0x455462);
  box(front.len/2,5.212,-2.108,front.len+.27,.318,4.261,0xdfe0db);
  box(front.len/2,9.014,-2.108,front.len+.28,.214,4.312,silver);
  obstacle(front.len/2,-2.107,front.len+.21,4.27,y+9.158,y+5.047);
  for(let j=1;j<5;j++)box(front.len/2,5.025,-.851*j,front.len,.059,.079,silver);
  for(const f of [front,rear]){
    place(f);
    const w=f.len;
    box(w/2,7.113,.096,w+.128,3.885,.208,0x43535b);
    for(let i=0;i<6;i++){
      glass((i+.5)*w/6,7.032,.208,w/6,2.877,0xafd0da);
      if(i>0)box(i*w/6,7.039,.263,.071,3.112,.093,silver);
    }
    for(const h of [5.411,8.765])box(w/2,h,.207,w+.159,.529,.228,white);
    box(w/2,6.374,.274,w,.071,.066,silver);
    face(w/2,5.749,.335,.981,.981,art.clearance);
  }
  // West return of the teaching wing, continuing down Pembroke Street.
  const f=line(school[1],school[6]);place(f);
  box(f.len/2,6.21,-.076,f.len,15.17,.197,0xa8563c,brick);
  for(let i=0;i<13;i++){
    const x=(i+.5)*f.len/13;
    box(x,6.666,.139,.354,14.18,.336,0x9d4932,brick);
    if(i>0)for(const h of [2.71,7.69,11.42]){
      box(x-1.963,h,.045,2.188,2.364,.16,ink);
      glass(x-1.963,h,.136,2.084,2.232);
      box(x-1.963,h,.158,.063,2.31,.079,silver);
    }
  }
  for(const u of [-137.39,-139.04,-140.71,-142.38,-144.04,-145.72,-163.09]){
    const f=line(road(u,8.773),road(u-1,8.773));place(f);
    const base=heightAt(...f.xy(0,0));matrix.elements[13]=base;
    const sign=u===-163.09;
    m.post(0,sign?1.482:.478,0,sign?.054:.081,sign?3.05:.986,ink);
    if(sign)face(0,2.71,.066,.686,.686,art.limit);
    else m.post(0,.838,0,.084,.056,silver);
    obstacle(0,0,.162,.162,base+(sign?3.1:1),base-.15);
  }
  finish('Pembroke Street · glazed overhead link and bollards',204);
}
