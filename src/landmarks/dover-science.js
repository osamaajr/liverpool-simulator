import {line} from './exterior.js';

// The Annexe is one mapped building. The Environment Agency DSM resolves
// two roofs here, with a much lower link projecting east into the yard.
export function herdmanAnnexe(m,mat,buildings,lab,floor){
  const {box,glass,label,local,matrix,obstacle,piece,post,profile,rod,slab}=m;
  const {heightAt}=buildings,{pad,base}=lab;
  const [a,b,c,d,e,f,g,h]=lab.rings[0],tower=[a,b,c,d,g,h],link=[d,e,f,g];
  const roof=18.27,low=8.92,sill=0x56626a,frame=0x343d43,trim=0xa4a7a3;
  const bottom=base-pad-.28;
  lab.top=pad+low;
  buildings.grid.add({rings:[tower],base:lab.top,top:pad+roof},...lab.box);
  matrix.identity();
  slab(tower,pad+roof,.24,0x747574);
  slab(link,pad+low,.24,0x868683);

  // Rear card-controlled exit. The small ramp and the walking surface
  // meet the pavement at the same point, even on Dover Street's crossfall.
  function rearDoor(f,x){
    const run=1.38,far=heightAt(...f.xy(x,run))+.052,near=heightAt(...f.xy(x,.15))+.148;
    const y=near-pad;
    local(x,0,-Math.PI/2,()=>profile([[0,y-.36],[run,y-.36],[run,far-pad],[0,y]],-1,2,0xb3b1a8));
    floor(f,x,0,0,(u,v)=>{
      if(Math.abs(u)<=1&&v>=0&&v<=run)return near+(far-near)*v/run;
    });
    box(x,y+1.23,.048,1.83,2.54,.164,frame);
    glass(x,y+2.314,.139,1.63,.217,0x94a4a3);
    for(const s of [-1,1]){
      const u=x+s*.397;
      box(u,y+1.072,.138,.77,2.105,.056,0x475960);
      glass(u,y+1.33,.175,.597,1.344,0x939fa3);
      box(u,y+.172,.17,.721,.223,.019,trim);
      rod(x+s*.113,y+.886,.226,x+s*.113,y+1.321,.226,.023,trim);
      for(const t of [.886,1.321])rod(x+s*.113,y+t,.162,x+s*.113,y+t,.226,.018,trim);
    }
    box(x,y+2.318,.16,.637,.19,.047,0x087248);
    label('Fire exit',x,y+2.32,.209,.49,.123,0xffffff,false);
    box(x+1.11,y+1.2,.062,.113,.204,.089,0x1b2227);
    box(x+1.11,y+1.23,.109,.074,.023,.006,0x91d376);
  }

  // Window modules follow the brick piers, with smaller high lights
  // and ventilation grilles in the service bays. Counts are estimates.
  function wall(p,q,H,levels,count,exit=false){
    const face=line(q,p),L=face.len,w=L/count;
    m.orient(face);matrix.elements[13]=pad;
    box(L/2,(bottom+H)/2,-.141,L+.014,H-bottom,.28,0xae6c50,mat.brick);
    box(L/2,bottom/2+.19,.014,L+.04,.38-bottom,.048,0x674a40);
    box(L/2,H-.177,-.073,L+.096,.37,.287,0x514f4c);
    box(L/2,H+.056,-.082,L+.168,.113,.383,trim);
    for(let j=0;j<count;j++){
      const x=(j+.5)*w,W=w-.53;
      for(let k=0;k<levels;k++){
        if(exit&&k===0&&j===Math.floor(count/2)){
          rearDoor(face,x);continue;
        }
        const y=2.03+k*(H-.58)/levels;
        box(x,y,.028,W+.13,1.978,.122,frame);
        if(k===0&&j===count-1){
          for(let u=-5;u<=5;u++)box(x,y+u*.157,.109,W,.067,.084,sill);
        }else{
          for(const s of [-1,1]){
            const blind=(j*13+k*7+s+2)%9===0;
            if(blind)box(x+s*W/4,y,.094,W/2-.039,1.83,.022,0xafa998);
            else glass(x+s*W/4,y,.101,W/2-.039,1.83,0xa3bac1);
          }
          box(x,y+.413,.12,W+.025,.059,.074,frame);
        }
        box(x,y,.115,.061,1.93,.076,frame);
        box(x,y-.995,.086,W+.22,.094,.277,sill);
      }
    }
    for(const x of [w,L-w]){
      post(x,(H+bottom)/2,.096,.061,H-bottom,frame);
      for(let k=0;k<levels;k++)box(x,.81+k*3.51,.088,.181,.065,.181,sill);
    }
  }
  wall(a,b,roof,5,13);
  wall(b,c,roof,5,4);
  wall(c,d,roof,5,2);
  wall(g,h,roof,5,7);
  wall(h,a,roof,5,5,true);
  wall(d,e,low,2,6);
  wall(e,f,low,2,3);
  wall(f,g,low,2,6);
  const inner=line(g,d);
  m.orient(inner);matrix.elements[13]=pad;
  box(inner.len/2,(roof+low)/2,-.134,inner.len+.055,roof-low,.264,0xa56547,mat.brick);
  box(inner.len/2,roof+.056,-.082,inner.len+.114,.113,.383,trim);

  // Long plant housings and grouped extract fans on the main roof.
  // In this frame x runs north and z east from the southwest corner.
  m.orient(line(a,b));matrix.elements[13]=pad;
  // Ribbed, shallow twin-pitch roof at the southern end. The haze and
  // colour are matched to the overhead view, not a see-through interior.
  local(12.3,7.56,-Math.PI/2,()=>{
    const half=4.42,length=18.5,eave=roof+1.53,rise=1.06;
    profile([[-half,roof],[half,roof],[half,eave],[0,eave+rise],[-half,eave]],-length/2,length,0x747b75);
    obstacle(0,0,half*2,length,pad+eave+rise,pad+roof);
    for(const s of [-1,1]){
      const angle=-s*Math.atan2(rise,half),w=Math.hypot(half,rise);
      piece(s*half/2,eave+rise/2,0,w,.092,length,0x8c9e98,angle);
      for(let j=-9;j<=9;j++)piece(s*half/2,eave+rise/2+.064,j*length/18,w,.061,.052,0xbabdb4,angle);
      box(s*half,eave,0,.121,.168,length,frame);
    }
    box(0,eave+rise+.092,0,.182,.102,length+.08,trim);
  });
  for(const [x,z,w,d,H,h] of [[26.39,8.33,7.27,6.15,roof,2.65],
    [33.45,12.33,5.31,4.25,roof,2.89],[41.52,7.19,6.25,10.62,roof,.75],[31.23,25.22,7.83,13.11,low,.49]]){
    obstacle(x,z,w,d,pad+H+h+.09,pad+H);
    box(x,H+h/2,z,w,h,d,0x909392);
    box(x,H+h,z,w+.154,.13,d+.105,0xbabcba);
    for(let j=-2;j<=2;j++)box(x+w*j/5,H+h+.101,z,.063,.095,d,0x81898a);
  }
  for(let i=0;i<3;i++){
    const x=22.21+2.73*i;
    box(x,roof+.64,3.13,2.18,1.28,1.59,trim);
    box(x,roof+.73,4.65,.93,.68,1.7,0x929797);
    for(const u of [-.54,.54])post(x+u,roof+1.32,3.13,.43,.114,sill);
  }
  m.finish('Dover Street · Jane Herdman Annexe');
}
