import {londonBus} from './london-bus.js';
import {bicycle} from './bicycle.js';
import {line} from './exterior.js';
import {road,bearing} from './pembroke-plan.js';
import {londonStops,lawn,moor} from './london-plan.js';

const black=0x23272b,stone=0xd7c9ae,cream=0xe9e0d2,grey=0x736e68,iron=0x505359,red=0xb7624c,
  roof=0x5b5956,pi=Math.PI;

export function monumentPlace(T,m,mat,helpers){
  const {box,post,rod,face,obstacle,solid,slab,matrix,orient,finish}=m;
  const {record,wall,block,pane,sign,heightAt}=helpers;
  const {art,brick}=mat;
  function on(u,d,angle=0){
    const [x,z]=road(u,d),y=heightAt(x,z)+.035;
    matrix.makeRotationY(bearing(u)+angle).setPosition(x,y,z);
    return y;
  }
  function barrier(x,z,w,d,h){
    const y=matrix.elements[13];obstacle(x,z,w,d,y+h,y-.45);
  }
  // Continue the long hip from Prime Prams across the turn towards
  // Riding Street. The white strip follows the grade at shutter level.
  const r=record(208567245).rings[0],west=r[3],south=r[2],back=line(r[4],west);
  const row=line(south,r[1]);
  const y=heightAt(...r[1]),end=row.len*10/19;
  const outer=[r[4],west,south,row.xy(end,0)];
  const inner=[r[4],back.xy(back.len-3.6,-5.28),row.xy(2.26,-5.46),row.xy(end,-5.46)];
  matrix.identity().setPosition(0,y,0);
  slab([...outer,...inner.toReversed()],10.12,11.53,red);
  const g=new T.BufferGeometry(),points=[];
  for(let i=0;i<2;i++){
    const p=(j,k)=>[(k?inner:outer)[j][0],k?12.09:10.11,(k?inner:outer)[j][1]];
    points.push(...p(i,0),...p(i+1,0),...p(i,1),...p(i,1),...p(i+1,0),...p(i+1,1));
  }
  g.setAttribute('position',new T.Float32BufferAttribute(points,3));g.computeVertexNormals();
  solid(g,0,0,0,1,1,1,roof);
  for(const [j,n] of [9,1,7].entries()){
    const f=line(outer[j],outer[j+1]),len=f.len,bay=len/n;
    orient(f);matrix.elements[13]=y;
    wall(len,10.084,red,true);
    box(len/2,10.114,.151,len+.094,.175,.431,iron);
    box(len/2,4.18,.162,len+.212,1.265,.549,cream);
    for(let i=0;i<n;i++){
      const x=(i+.5)*bay,pad=heightAt(...f.xy(x,0))-y;
      const tower=j===0&&i>=2&&i<=5||j===2&&i>=5;
      if(tower)box(x,7.82,.129,bay+.024,6.049,.232,0xe2d5bd);
      if(j!==1){
        for(const h of [6.313,8.863]){
          const rail=tower&&(j===0?i===3||i===4:i===5);
          const count=rail?1:j===0||j===2&&i===6?1:2;
          for(let k=0;k<count;k++){
            const u=x+(k-.5*(count-1))*bay/count,ww=rail?2.548:1.128;
            const wh=rail?1.97:h>8||tower?.999:1.704;
            box(u,h,.211,ww+.276,wh+.278,.178,tower?stone:0xc59372);
            pane(u,h,ww,wh,.319,black,(k+i+j)%3===2);
            box(u,h-wh/2-.108,.352,ww+.29,.104,.347,grey);
            if(rail){
              box(u,h-1.069,.568,ww+.474,.167,1.122,stone);
              for(let a=0;a<4;a++)box(u,h-.872+a*.253,1.073,ww+.36,.038,.044,black);
              for(const s of [-1,0,1])post(u+s*1.401,h-.542,1.067,.032,1.118,black);
            }
          }
        }
        if(i%2===1)post(x-bay/2,7.419,.318,.064,5.27,iron);
      }else sign(x,7.27,.237,2.161,2.62,'vans');
      box(x,1.231+pad,.152,bay,4.376,.216,0x6b493e,brick);
      const h=2.98-pad;
      face(x,3.023-h/2,.271,bay-.692,h,art.shutter,j===0&&i<3?0x87a8c6:0xede8dd);
      box(x,3.264,.247,bay-.48,.544,.109,0x938877);
      box(x,pad+.009,.23,bay-.387,.13,.402,0xb6aba1);
      for(const k of [-1,1]){
        const xx=x+k*(bay-.362)/2;
        box(xx,1.012,.375,.399,5.031,.643,cream);
        for(let a=0;a<4;a++)box(xx,a*.851,.705,.411,.021,.029,0xbeb4a4);
      }
      if(j===2&&(i===0||i===2))sign(x,3.242,.322,bay-.704,.532,'tiles');
      if(j===0&&i===0)sign(x,3.239,.495,bay-.284,.671,'tea');
      if(j===1){
        for(let a=0;a<3;a++)box(x,4.913+.272*a,.441,bay,.026,.049,black);
        for(const a of [-1,1])post(x+a*bay*.485,5.146,.45,.034,.741,black);
      }
    }
  }
  finish('Monument Buildings · shuttered shops, rendered bays and roof return',227);

  // The far edge of the square has a turreted Victorian frontage under
  // scaffold. Leave the roof and tower readable above the green netting.
  const audley=block(444302609,15.41,0xa18966),ar=audley.r;
  const cone=new T.ConeGeometry(1,1,8);
  for(const [a,b] of [[0,1],[1,2],[4,0],[2,3]]){
    const f=line(ar[a],ar[b]),w=audley.place(f),count=Math.round(w/3.14);
    wall(w,15.32,0xb69c73);
    for(const y of [4.16,8.86,13.123,14.98])box(w/2,y,.192,w+.11,.368,.648,0x917354);
    for(let i=0;i<count;i++){
      const x=(i+.5)*w/count;
      for(const h of [6.4,10.98]){
        pane(x,h,1.385,3.078,.24,iron,true);
        box(x,h+1.719,.363,1.857,.211,.583,stone);
      }
      if(i%5===2){
        m.profile([[x-2.51,15.34],[x,18.77],[x+2.51,15.34]],-.86,1.27,0xb29978);
        for(const k of [-1,0,1])pane(x+.778*k,16.201,.523,1.521,.469);
      }
      if(a<2)sign(x,1.268,.965,w/count,3.488,'works');
    }
    if(a<2||a===4){
      face(w/2,9.62,1.05,w,13.02,art.net);
      for(let i=0;i<=count;i++)post(i*w/count,8.64,1.076,.044,18.13,grey);
      for(let i=0;i<7;i++)box(w/2,3.05+i*2.095,1.103,w,.065,.069,0xb0b7b1);
    }
  }
  audley.place(line(ar[0],ar[1]));
  for(const [x,h,w] of [[1.6,19.2,2.06],[27,22.38,2.64]]){
    post(x,(h+13.74)/2,-1.91,w,h-13.74,0xbba27f);
    for(let j=0;j<8;j++)m.local(x,-1.91,j*pi/4,()=>{
      box(0,h-1.867,w-.076,.947,2.82,.16,0x54483c);
      face(0,h-1.867,w+.012,.793,2.718,art.sash);
    });
    post(x,h,-1.91,w+.157,.424,stone);
    solid(cone,x,h+2.67,-1.91,w+.262,5.22,w+.262,0x6a756c);
    post(x,h+5.52,-1.91,.081,.721,iron);
  }
  // Apartments opposite, the market pavilion and the next two corner
  // buildings frame the view past the end of the playable pavement.
  for(const [id,h,c] of [[1040780161,30.3,0xb9684e],[444302633,3.71,0xae9276],[270881035,13.14,0x95523c],[270881017,10.1,0xad654d]]){
    const {r,place}=block(id,h,c),pavilion=id===444302633,tall=id===1040780161;
    const sides=tall?[0,1,r.length-1]:pavilion?[0,1,2,3,4,5]:[0,1,r.length-1];
    for(const idx of sides){
      const f=line(r[idx],r[(idx+1)%r.length]),len=place(f),n=Math.max(1,Math.round(len/3.49));
      wall(len,h-.097,c,true);
      box(len/2,h-.09,.16,len+.17,.22,.568,stone);
      for(let i=0;i<n;i++){
        const x=(i+.5)*len/n;
        if(len<1.5)continue;
        pane(x,1.675,len/n-.44,2.986,.13,black,true);
        for(let j=0;j<(tall?9:pavilion?0:id===270881035?3:2);j++){
          const y=4.887+j*(tall?2.96:3.111);
          pane(x,y,1.527,2.144,.111,iron,(i+j)%3===0);
          box(x,y-1.175,.211,1.853,.146,.306,stone);
        }
      }
    }
    if(pavilion){
      place(line(r[0],r[1]));solid(cone,4.18,4.47,-5.06,9.014,2.12,6.877,0x83948f);
    }
  }
  finish('London Road · market skyline and pavilion',263);

  // Planting beds sit in the broad side of the square. The mast lights
  // stand behind the stops, leaving the walking line past the trees clear.
  for(const [u,d] of [[-340.48,-27.83],[-371.8,-20.71]]){
    on(u,d);
    post(0,7.12,0,.113,14.32,iron);post(0,1.013,0,.194,2.14,black);
    post(0,14.194,0,.501,.158,black);
    for(let i=0;i<4;i++)m.local(0,0,i*pi/2,()=>{
      box(0,14.154,.534,.487,.182,.531,iron);
      box(0,14.056,.544,.404,.046,.471,cream);
    });
    barrier(0,0,.392,.393,14.31);
  }
  // The stops share the campus shelter construction but have individual
  // London Road flags, a litter bin and illuminated timetable cases.
  function bin(){
    box(0,.562,0,.703,1.151,.65,black);
    box(0,1.149,0,.72,.102,.711,iron);
    for(const k of [-1,1]){
      box(0,.865,.33*k,.502,.17,.052,0x101418);
      box(0,.707,.33*k,.669,.035,.042,0xb6a353);
    }
    barrier(0,0,.704,.657,1.26);
  }
  for(const {u,side:s,width,back,stand} of londonStops){
    on(u+(s>0?1:-1)*(width/2-.495),s*back,s>0?pi:0);
    face(0,2.745,1.019,.524,.675,art[stand]);
    on(u+3.33*s,s*6.49);bin();
  }
  const disk=new T.CircleGeometry(1,24);
  on(-286.74,6.218,pi);
  post(0,1.47,0,.041,3.083,iron);
  box(0,2.779,0,.669,.672,.076,cream);
  box(0,2.779,.041,.607,.61,.039,0x204e98);
  box(0,2.747,.069,.096,.436,.03,cream);
  box(0,2.961,.072,.432,.117,.037,0xce3835);
  barrier(0,0,.101,.107,3.12);
  for(const [x,d] of [[-4.141,10.88],[4.13,11.21]]){
    const [X,Z]=moor(x,d);
    const base=heightAt(X,Z);matrix.makeRotationY(bearing(-319.4)+pi).setPosition(X,base,Z);
    post(0,1.569,0,.047,3.208,grey);
    solid(disk,0,2.871,.087,.38,.38,1,0xcf2d24);
    box(0,2.87,.096,.568,.144,.017,cream);barrier(0,0,.115,.115,3.22);
  }
  // Narrow separators protect the contraflow cycle lane.
  for(let j=0;j<8;j++){
    const [x,z]=moor(1.633,10.59+j*3.51);
    matrix.makeRotationY(bearing(-319.4)+.055).setPosition(x,heightAt(x,z),z);
    box(0,.113,0,.321,.151,1.336,grey);
    if(j<2){
      box(0,.526,0,.348,.792,.231,0xe3ab2d);
      solid(disk,0,.707,-.127,.148,.148,1,0x1866a0);
      m.piece(.013,.691,-.144,.169,.035,.024,cream,-.746);
    }else post(0,.539,0,.048,.94,black);
    barrier(0,0,.293,1.292,.951);
  }
  for(const [u,d] of [[-255.4,6.19],[-272.4,-6.26],[-290.32,5.933],[-297.1,-6.16],
      [-310.22,6.07],[-332.14,-7.25],[-352.9,6.17],[-357.48,-6.04],[-380.2,6.21],[-395.53,-6.33],[-402.3,6.72]]){
    const k=Math.sign(d);on(u,d);
    post(0,4.907,0,.081,9.887,iron);post(0,.581,0,.132,1.21,black);
    rod(0,9.74,0,0,9.95,-k*1.295,.067,iron);
    box(0,9.99,-k*1.41,.369,.126,1.067,black);
    box(0,9.922,-k*1.46,.277,.023,.838,cream);barrier(0,0,.243,.251,9.93);
  }
  for(const [u,d] of [[-310.3,-6.22],[-333.34,-7.31],[-371.29,-6.63]]){
    on(u,d);bin();
  }
  for(const [u,d] of [[-334.2,6.17],[-326.92,6.16],[-323.2,-8.91],[-321.76,-8.91],[-319.04,-8.91],
    [-317.63,-8.91],[-301.32,5.991],[-308.86,5.92],[-312.27,6.191],[-315.53,-6.171]]){
    on(u,d);post(0,.469,0,.083,.959,black);post(0,.933,0,.129,.115,black);
    post(0,.82,0,.093,.054,stone);barrier(0,0,.203,.194,.976);
  }
  on(-313.43,-6.765);
  for(const k of [-1,1])post(k*.846,.493,0,.038,1.06,iron);
  sign(0,.694,0,1.77,.427,'market');barrier(0,0,1.78,.16,1.021);
  const cycle=bicycle(T,m);
  for(const [u,d] of [[-355.36,6.204],[-353.83,6.206]]){
    on(u,d);
    for(const k of [-1,1])post(.434*k,.414,0,.031,.817,black);
    box(0,.811,0,.918,.063,.062,black);
    barrier(0,0,1.012,.152,.865);
  }
  on(-355.61,6.376,.083);
  cycle(0x496377);barrier(0,0,1.567,.269,1.072);
  on(-357.17,6.167);
  box(0,.638,0,.818,1.319,.449,0x315544);
  box(0,1.346,0,.875,.069,.492,0x244331);
  barrier(0,0,.853,.481,1.351);
  // Timber tubs define the edge of the open market, away from the
  // footway between the crossing and the bus shelters.
  const shrub=new T.IcosahedronGeometry(1,1);
  for(const [u,d] of [[-328,-24],[-329.61,-34],[-332,-43],[-346,-44],[-358,-40],[-369,-37],[-381,-33]]){
    on(u,d);
    box(0,.36,0,2.31,.722,1.058,0xbb8e63,mat.timber);
    for(const k of [-1,1])box(k*1.01,.363,0,.081,.743,1.081,iron);
    box(0,.728,0,2.211,.061,.901,0x574434);
    for(let k=-2;k<=2;k++)solid(shrub,.426*k,.899,.134*Math.sin(k),.339,.272+.124*Math.cos(k),.38,0x697640);
    barrier(0,0,2.29,1.047,1.138);
  }
  finish('Monument Place · planters, lighting and bus stands',189);
  on(-377.92,-4.008);
  matrix.elements[1]=(heightAt(...road(-372.32,-4))-heightAt(...road(-383.52,-4)))/11.2;
  londonBus(T,m,art,barrier);
  monument(T,m,on,heightAt,barrier,shrub);
}

// George III, facing down London Road. Model the fixed bronze as one
// group with its granite plinth, retaining wall and raised planting.
function monument(T,m,on,heightAt,barrier,shrub){
  const {matrix,box,solid,rod,slab,obstacle,orient,finish}=m;
  const points=lawn.map(p=>road(...p));
  on(-397.8,-16.6);
  const bronze=0x497569,light=0x739681,granite=0xa99783;
  // Tilt only the turf and the bushes with the street.
  matrix.elements[1]=.035;
  slab(lawn.map(([u,d])=>[u+397.8,(d+16.6)*1.003]),.566,1.295,0x748642);
  for(let j=0;j<36;j++){
    const x=-10.86+j*.613,z=-5.762+x*.131;
    solid(shrub,x,.993,z,.761,.497+.26*Math.cos(j*5),.924,j%2?0x496033:0x536538);
  }
  for(let i=0;i<points.length;i++){
    const p=points[i],q=points[(i+1)%points.length],f=line(p,q);
    orient(f);const a=heightAt(...p),b=heightAt(...q);
    matrix.elements[13]=a;matrix.elements[1]=(b-a)/f.len;
    box(f.len/2,.184,0,f.len+.164,.738,.369,granite);
    box(f.len/2,.574,0,f.len+.167,.142,.449,stone);
    obstacle(f.len/2,0,f.len,.39,Math.max(a,b)+.637,Math.min(a,b)-.32);
  }
  on(-397.8,-16.6);
  for(const [w,d,y,h] of [[4.68,3.12,.173,.52],[4.392,2.967,.614,.375],[4.264,2.836,1.125,.627],
    [3.994,2.624,1.529,.191],[3.76,2.418,1.724,.216],[3.48,2.19,3.228,2.843],
    [3.74,2.45,4.742,.201],[3.984,2.605,4.914,.158],[4.289,2.936,5.119,.251],[3.529,2.158,5.364,.239]]){
    box(0,y,0,w,h,d,granite);
  }
  for(let i=0;i<5;i++)box(0,2.124+i*.53,0,3.49,.027,2.202,grey);
  box(0,3.221,1.11,2.807,2.146,.049,0xb09e89);
  m.label('GEORGE  III',0,3.264,1.159,1.738,.268,grey);
  box(0,5.586,0,2.917,.223,1.323,0x37483f);
  barrier(0,0,4.64,3.11,5.61);
  const oval=new T.SphereGeometry(1,12,9);
  function cast(x,y,z,w,h,d,c=bronze){solid(oval,x,y,z,w,h,d,c)}
  function joint(a,b,r,c=bronze){rod(...a,...b,r,c);cast(...b,r*1.016,r*1.09,r*1.031,c)}
  cast(.012,7.089,0,1.079,.54,.431);cast(.763,7.02,0,.514,.543,.459);
  cast(-.669,7.226,0,.453,.602,.41);
  joint([-.604,7.36,0],[-1.045,8.046,0],.325);
  joint([-1.084,8.145,0],[-1.613,7.773,0],.193);
  cast(-1.091,8.168,0,.348,.274,.216);
  for(const s of [-1,1]){
    joint([-1.16,8.282,s*.112],[-1.204,8.541,s*.128],.049);
    cast(-1.339,8.065,.183*s,.039,.041,.034,black);
    const t=s*.289;
    const leg=(p,q,r,width)=>{
      joint(p,q,width);joint(q,r,width*.712);
      cast(r[0]-.036,r[1]-.067,r[2],.126,.096,.102,0x385147);
    };
    leg([.764,6.972,t],[.904+s*.221,6.294,t],[.66+s*.45,5.792,t],.133);
    leg([-.724,7.09,t],[-1.023-s*.309,6.54+s*.239,t],[-.873-s*.589,6.086+s*.291,t],.109);
    joint([.037,7.644,.188*s],[-.32,7.239,s*.459],.132,light);
    joint([-.32,7.239,s*.459],[-.186,6.711,.512*s],.092,bronze);
    cast(-.271,6.681,.515*s,.164,.081,.084,bronze);
    joint([.061,8.284,.21*s],[-.092,7.986,.334*s],.103,light);
    joint([-.092,7.986,.334*s],[-.524,7.999,.205*s],.074);
    rod(-.524,8,.205*s,-1.502,7.778,.194*s,.017,light);
  }
  joint([1.117,7.171,0],[1.481,6.794,.054],.121);
  joint([1.481,6.794,.054],[1.583,6.088,.196],.093);
  cast(.042,7.97,0,.279,.516,.323,light);cast(.067,8.438,0,.105,.181,.123);
  cast(.013,8.681,0,.171,.225,.169,light);cast(.076,8.77,0,.182,.181,.183);
  cast(.291,7.929,0,.197,.544,.336);
  finish('Monument Place · George III monument and garden',232);
}
