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
  box(x,11.422,-4.25,tower,24.48,8.82,0xddd6cc);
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
  place(line(r[0],r[7]));
  const len=line(r[0],r[7]).len;
  screens(0,len,4.87,14);glazing(0,len,4.87);
  place(line(r[7],r[6]));
  screens(0,line(r[7],r[6]).len,4.87,14);
  place(f);
  for(const [X,Z,w,d,h] of [[9,-24,12.6,19.8,4.01],[26,-31,16,8.32,3.81],[36,-16,7.5,12.28,2.931]]){
    box(X,roof+h/2,Z,w,h,d,0xd6d5d1);
    for(let j=0;j<12;j++)box(X,roof+.383+j*.173,Z+d/2,w-.96,.104,.073,0x7b888d);
    box(X,roof+h,Z,w+.28,.17,d+.28,0x939a9c);
  }
  for(let j=0;j<4;j++)for(let i=0;i<8;i++){
    const x=2.59+i*2.09,z=-2.34-j*1.69;
    box(x,roof+.232,z,2.026,.182,1.51,0x354456);
    box(x,roof+.33,z,.042,.027,1.51,silver);
  }
  finish('Centre for Tropical and Infectious Diseases · reception and louvres');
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
