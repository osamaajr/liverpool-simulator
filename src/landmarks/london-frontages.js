import {line,exterior} from './exterior.js';
import {londonArt} from './london-art.js';
import {londonSkyline} from './london-skyline.js';
import {shopRoof} from './anson-shops.js';
import {monumentPlace} from './monument-place.js';

const dark=0x27292c,metal=0x555a5c,white=0xe8e4d9,stone=0xc9bca6,slate=0x555457,
  brickRed=0xac5942,glassBlue=0xa5bdcb,pi=Math.PI;

export function londonFrontages(T,surface,buildings,heightAt){
  const mat={...surface,...londonArt(T)};
  const m=exterior(T,buildings,mat);
  buildLondon(T,m,mat,buildings,heightAt);
  return m.root;
}

export function buildLondon(T,m,mat,buildings,heightAt){
  const {matrix,slab,orient,face,glass,box,overhang,post,rod,finish}=m;
  const {brick,art}=mat;
  const record=id=>buildings.records.find(b=>b.id==='w'+id);
  // Keep the sills level across a single shop. The pad steps down from
  // unit to unit and the brick foundations extend below the lowest corner.
  function block(id,h,c,roof=slate){
    const b=record(id),r=b.rings[0],front=line(r[0],r[1]),base=heightAt(...front.xy(front.len/2,0));
    b.top=base+h;
    matrix.identity().setPosition(0,base,0);
    slab(r,h-.101,h+3.3,c);slab(r,h,.156,roof);
    function place(f,y=base){orient(f);matrix.elements[13]=y;return f.len}
    return {b,r,h,base,front,place};
  }
  function pane(x,y,w,h,z=.169,c=dark,blind=false,tint=glassBlue){
    box(x,y,z,w+.123,h+.128,.115,c);
    box(x,y,z+.069,w,h,.045,0x31393f);
    if(blind)face(x,y,z+.094,w,h,art.blind);
    glass(x,y,z+.105,w,h,tint);
  }
  function wall(w,h,c,textured=false){
    box(w/2,h/2-.74,-.058,w,h+1.47,.265,c,textured?brick:undefined);
  }
  function sign(x,y,z,w,h,id,c=dark){
    box(x,y,z,w,h,.134,c);face(x,y,z+.071,w-.035,h-.024,art[id]);
  }
  function sash(x,y,w,h,c=white,z=.16){
    box(x,y,z,w+.169,h+.162,.133,c);
    face(x,y,z+.072,w,h,art.sash);
    box(x,y-h/2-.144,z+.02,w+.356,.16,.427,c);
  }
  function doorway(x,w,z=.24,h=2.69){
    box(x,h/2,z,w+.25,h+.34,.248,dark);
    for(const k of [-1,1]){
      pane(x+k*w/4,h/2,w*.5-.104,h-.109,z+.167,metal);
      rod(x+.123*k,1.03,z+.356,x+.123*k,1.59,z+.356,.023,white);
    }
    box(x,.072,z+.18,w+.21,.143,.487,metal);
    box(x,h+.091,z+.217,w-.03,.084,.094,white);
  }
  const details={record,block,pane,wall,sign,sash,doorway,heightAt};
  gillHouse(T,m,mat,buildings,details);
  // The gold screen is four floors high over shops. Both returns have
  // a shorter brick stair core, a slit of glazing and a separate entrance.
  {
    const {b,r,base,front,place}=block(596647462,17.36,0x8b493b);
    b.top=base+20.38;
    const gold=0xb79d78,aluminium=0xc3c2b9;
    place(front);
    box(13.56,18.74,-13.21,20.18,2.89,20.51,0x989b9b);
    box(13.56,20.26,-13.21,20.36,.154,20.67,0xb1a393);
    // Walk pads by the plant and the inset rail on the top storey.
    for(const z of [-7.18,-19.37])box(13.56,20.36,z,14.68,.052,1.048,0x737172);
    box(20.21,20.365,-13.181,.952,.051,11.49,0x737172);
    for(const s of [-1,1]){
      const x=13.56+s*9.092,z=-13.21+s*9.108;
      rod(x,21.34,-22.318,x,21.34,-4.102,.043,metal);
      rod(4.468,21.34,z,22.652,21.34,z,.043,metal);
      for(let i=0;i<8;i++){
        post(x,20.84,-22.318+i*2.277,.032,1.05,metal);
        post(4.468+i*2.273,20.84,z,.032,1.05,metal);
      }
    }
    for(let i=0;i<13;i++){
      box(4.11+i*1.578,18.76,-2.932,.051,2.87,.093,metal);
      if(i%3===1)pane(4.79+i*1.578,18.73,.89,1.83,-2.951);
    }
    for(const [x,z,w,d] of [[9,-12,4,5],[16,-9,2.62,2.9],[12,-17,2.7,4.1]]){
      box(x,20.99,z,w,1.56,d,0x8d9191);
      for(let j=0;j<6;j++)box(x,20.6+j*.173,z+d/2,w-.16,.082,.11,metal);
      for(const k of [-1,1])post(x+k*.53,22.09,z,.236,.72,aluminium);
    }
    for(let i=0;i<5;i++)box(22+i*.36,18.01,-2.25,.034,1.77,.046,metal);
    box(22.72,18.84,-2.23,1.56,.052,.086,metal);
    function screen(a,w,n){
      const bay=w/n;
      box(a+w/2,10.721,.086,w,13.189,.223,gold);
      for(let i=0;i<n;i++){
        const x=a+bay*(i+.5);
        for(let j=0;j<4;j++){
          const y=5.988+j*3.22;
          pane(x,y,bay*.428,2.525,.211,0x4b4940,(i*7+j*3)%5===1,0x99b6cb);
          box(x,y,.332,.055,2.61,.053,metal);
          box(x,y-1.299,.289,bay*.48,.064,.186,0x867456);
          box(x,y+1.38,.205,bay,.024,.033,0x847563);
        }
      }
      for(let j=0;j<=n*4;j++){
        const x=a+w*j/(n*4);
        box(x,10.751,.328,.065,13.268,.364,j%4===2?gold:aluminium);
        box(x-.039,10.751,.226,.043,13.268,.119,0x877764);
      }
      for(const y of [4.126,17.341])box(a+w/2,y,.28,w+.116,.136,.59,aluminium);
      overhang(a+w/2,4.065,.407,w,.786);
    }
    function shops(a,w,n,frontage){
      const bay=w/n;
      for(let i=0;i<n;i++){
        const x=a+bay*(i+.5);
        box(x-bay/2,1.67,.135,.36,4.91,.298,brickRed,brick);
        pane(x,2.404,bay-.526,2.788,.119,0x696355);
        box(x,2.931,.242,bay-.26,.084,.11,0x585340);
        box(x,1.019,.212,bay-.21,.116,.313,0x9e785f);
        if(frontage&&i>=3&&i<5)face(x,2.467,.252,bay-.477,2.684,art.food);
        else if(frontage||i===0){
          box(x,1.923,.285,.077,1.889,.096,0x706857);
          for(const side of [-1,1])box(x+side*.62,2.721,.288,.679,.051,.062,0xe4d9b8);
          if(i%3===0)face(x+.671,2.148,.273,.639,.98,art.display);
        }
      }
    }
    const w=place(front);
    for(const x of [0,w])box(x,10.752,.035,.418,13.277,.793,aluminium);
    wall(w,17.28,brickRed,true);screen(0,w,8);shops(0,w,7,true);
    for(const x of [2.01,9.33,w-5.66])doorway(x,1.57);
    // Mirror frames, striped pole and the warm light over the barber counter.
    for(const x of [4.74,6.37]){
      box(x,2.011,.259,1.16,1.227,.061,0xb9a788);
      box(x,2.017,.296,1.061,1.142,.039,0x607079);
      box(x,1.293,.29,1.428,.188,.081,0x674733);
      box(x,1.227,.352,.621,.326,.063,dark);
    }
    for(let j=0;j<9;j++)post(7.506,2.25+j*.088,.481,.093,.088,[0x2d4782,white,0xb8302c,white][j%4]);
    for(const y of [2.174,3.043])box(7.506,y,.37,.237,.088,.381,metal);
    sign(3.786,3.458,.37,7.47,.927,'barber');
    sign(w-3.84,3.443,.39,7.621,1.028,'grill');
    sign(1.47,4.79,.576,1.82,.33,'pembroke');
    for(const [f,east] of [[line(r[3],r[0]),true],[line(r[1],r[2]),false]]){
      const len=place(f),dir=east?-1:1,at=x=>east?len-x:x,depth=len-7.39;
      wall(len,17.35,0x9e513f,true);
      if(east)screen(at(depth),depth,5);
      else{
        screen(0,10.26,3);screen(11.19,depth-11.19,2);
        pane(10.72,10.59,.79,12.73,.09);
        for(let j=1;j<4;j++)box(10.72,4.21+j*3.2,.245,1.05,.121,.11,aluminium);
      }
      shops(east?len-depth:0,depth,5,false);
      sign(at(3.72),3.454,.372,7.425,.98,east?'barber':'grill');
      doorway(at(depth-.99),1.59);
      const slit=at(len-1.93);
      pane(slit,9.89,.974,12.74,.152);
      for(let j=0;j<6;j++)box(slit,4.89+j*2.112,.282,1,.083,.114,metal);
      sign(at(depth+1.92),4.09,.202,3.22,1.041,'studios');
      box(at(len-3.3),1.334,.124,1.253,2.854,.182,0x8d8780);
      for(let j=0;j<8;j++)box(at(len-3.3),1.69+j*.107,.225,1.101,.052,.044,0x595959);
      post(at(depth)+dir*.097,8.4,.178,.084,17.14,0x896950);
    }
    const back=place(line(r[2],r[3]));
    wall(back,17.34,brickRed,true);
    for(let i=0;i<9;i++)for(let j=0;j<4;j++)pane((i+.5)*back/9,6.05+j*3.16,1.42,2.22,.133,dark,(i+j)%4===0);
    finish('Pembroke Studios · Lower Gill and Moor Place',257);
  }
  londonTerrace(m,mat,details);
  monumentPlace(T,m,mat,details);
  londonSkyline(T,m,mat,details);
}

function gillHouse(T,m,{brick},buildings,{block,wall,sash,sign}){
  const {post,box,rod,profile,obstacle,finish,solid}=m;
  // This house has a raised central door and two flights parallel to
  // the facade. Leave both ends of the landing open for the player.
  const {r,place,base,front,b}=block(1178122531,10.15,0x874536);
  b.top=base+11.9;
  const w=place(line(r[1],r[0])),mid=w/2;
  shopRoof(T,m,w,10.15,7.23,0x5b5451,[2.41,mid,w-2.41]);
  wall(w,10.08,0x904d3c,true);
  for(const [y,h,d] of [[.52,.15,.25],[5.633,.151,.32],[9.84,.17,.314],[10.068,.27,.48]])
    box(mid,y,.136,w+.104,h,d,stone);
  for(const off of [-3.22,0,3.22])for(const y of [3.48,7.67]){
    if(!off&&y<5)continue;
    const x=mid+off;sash(x,y,1.168,2.728);
    profile([[x-.66,y+1.43],[x+.66,y+1.43],[x+.837,y+1.75],[x-.837,y+1.75]],.072,.177,0xe1d3b9);
    if(y<5)for(let k=-2;k<=2;k++)box(x+.216*k,y,.299,.021,2.713,.021,dark);
  }
  sign(w-1.26,5.317,.166,1.67,.264,'pembroke',stone);
  box(mid,2.921,.161,1.798,2.982,.177,white);
  box(mid,2.856,.27,1.491,2.727,.129,0x14181b);
  for(const i of [-1,1])for(const y of [2.184,3.565]){
    box(mid+i*.36,y,.345,.552,1.114,.041,0x343333);
    box(mid+i*.36,y,.371,.49,1.059,.037,dark);
  }
  box(mid,4.251,.218,2.02,.188,.447,white);
  const fan=new T.CircleGeometry(1,32,0,pi);
  solid(fan,mid,4.334,.212,.98,.99,1,0xb56952);
  solid(fan,mid,4.334,.231,.806,.838,1,0x263238);
  box(mid-.53,2.77,.411,.092,.14,.113,0xb89953);
  for(const x of [.84,w-.84]){
    box(x,10.705,-3.06,.637,1.676,1.28,brickRed,brick);
    box(x,11.54,-3.06,.748,.178,1.38,stone);
    for(const z of [-3.35,-2.791])post(x,11.804,z,.14,.434,0x884436);
  }
  const run=2.28,landing=1.36,depth=1.94,count=9,rise=.164;
  box(mid,.52,1.14,landing*2,1.794,1.965,0x854230,brick);
  box(mid,1.404,1.155,landing*2,.144,1.971,stone);
  for(const k of [-1,1]){
    for(let j=0;j<count;j++){
      const x=mid+k*(landing+(j+.5)*run/count),y=(count-j)*rise;
      box(x,y/2-.232,1.16,run/count+.008,y+.464,depth,0x8e4938,brick);
      box(x,y-.068,1.168,run/count+.018,.136,depth+.044,stone);
    }
    const end=mid+k*(landing+run);
    for(const z of [.323,2.067]){
      rod(mid+k*landing,2.46,z,end,.995,z,.035,dark);
      for(let i=0;i<=17;i++)post(mid+k*(landing+run*i/17),1.956-i*1.452/17,z,.023,1.051,dark);
    }
    const w2=mid-run-landing;
    box(mid+k*(mid-w2/2),.051,2.035,w2,.891,.345,brickRed,brick);
    box(mid+k*(mid-w2/2),.505,2.035,w2,.109,.435,stone);
    for(let i=0;i<14;i++)post(end+k*i*w2/14,1.079,2.03,.024,1.137,dark);
    for(const y of [.785,1.522])box(mid+k*(mid-w2/2),y,2.034,w2,.053,.057,dark);
    obstacle(mid+k*(mid-w2/2),2.026,w2,.371,base+1.63,base-.3);
  }
  for(const y of [1.72,2.456])box(mid,y,2.066,2*landing,.062,.067,dark);
  for(let i=-10;i<=10;i++)post(mid+i*.131,2.028,2.066,.023,1.229,dark);
  obstacle(mid,2.043,(landing+run)*2,.126,base+2.51,base-.35);
  const [ox,oz]=front.xy(mid,0),c=Math.cos(front.angle),s=Math.sin(front.angle);
  buildings.gillFloor=(x,z)=>{
    const dx=x-ox,dz=z-oz,v=-dx*s-dz*c;
    if(v<0||v>2.135)return;
    const t=Math.abs(dx*c-dz*s)-landing;
    if(t>=run)return;
    const i=Math.max(0,Math.floor(t*count/run));
    return base+(count-i)*rise;
  };
  const wing=place(line(r[0],r[5]));
  wall(wing,10.042,0x8e4938,true);
  sign(2.49,4.96,.209,2.16,.373,'gill',stone);
  for(const x of [5.91,10.84])for(const y of [3.62,7.66])sash(x,y,1.041,2.35);
  finish('Lower Gill Street · double staircase and Georgian house',191);
}

function londonTerrace(m,{art,brick},{block,wall,sash,sign,doorway,pane,heightAt}){
  const {box,glass,face,post,rod,profile,finish,overhang}=m;
  const trim=0x29292e,blue=0x597ba7;
  for(const [i,[id,h,c]] of [[444302622,11.62,0xe1d1b8],[444302619,11.18,0xd3cdbf],
    [444302618,10.53,0xc9c0aa],[444302616,10.55,0xe2ddd2]].entries()){
    const {front,place,r,b}=block(id,h,c);
    b.top+=.38;
    for(const side of i?[false]:[false,true]){
      const w=place(side?line(r[3],r[0]):front),n=side?4:i===1?4:2,bay=w/n;
      wall(w,h,c);
      for(const y of [h-.06,3.963])box(w/2,y,.127,w+.09,.147,.369,trim);
      for(const x of [.07,w-.067]){
        post(x,h/2,.214,.062,h+.24,0x393939);
        if(!i)for(let j=0;j<15;j++)box(x,4.34+j*.49,.157,j%2?.216:.473,.469,.187,trim);
      }
      for(let j=0;j<n;j++){
        const x=(j+.5)*bay;
        for(const upper of [false,true]){
          const y=h-(upper?1.675:4.913),wh=upper?1.154:2.491;
          sash(x,y,1.184,wh,i?0xded9c8:trim);
          if(!i){
            box(x,y+wh/2+.164,.213,1.626,.184,.457,trim);
            if(!upper)profile([[x-.875,y+1.482],[x+.875,y+1.482],[x,y+1.78]],.127,.34,trim);
          }
        }
      }
      if(!side){
        box(.48,h+.377,-6.21,.8,1.146,1.54,0x854839,brick);
        for(let j=0;j<3;j++)post(.48,h+1.151,-6.66+j*.434,.144,.54,brickRed);
        box(w/2,h+.146,-w/2,w,.356,1.61,slate);
      }
      if(side){
        box(w/2,1.31,.12,w,4.51,.18,0x747272);
        for(let j=0;j<5;j++){
          const x=(j+.5)*w/5;
          box(x,1.892,.231,w/5-.354,3.56,.209,0x595858);
          pane(x,1.972,w/5-.667,2.343,.301,metal,j<3);
          box(x,.574,.34,w/5-.523,.143,.45,0x7d7b7a);
        }
        sign(w-1.31,4.356,.201,2.17,.344,'moor');
        continue;
      }
      for(const [a,end,key] of i===1?[[0,5.09,'news'],[5.09,w,'reeds']]:[[0,w,['cafe','','happy','sub'][i]]]){
        const x=(a+end)/2,l=end-a,shut=key==='reeds'||key==='happy';
        const frame=key==='cafe'?0xdedbd1:key==='happy'?blue:key==='news'?0x1c5184:trim;
        box(x,1.353,.129,l,4.98,.256,frame);
        if(shut){
          const p=key==='reeds'?1.95:1.57;
          face(x+p*.35,1.451,.28,l-p,3.09,art.shutter,key==='reeds'?0x88827c:0x555966);
          box(a+p/2,1.484,.281,p*.71,3.027,.094,key==='reeds'?dark:0x3e5784);
          face(a+p/2,1.119,.342,p*.69,1.784,art.shutter,0x474546);
          if(key==='reeds'){
            sign(a+.954,3.616,.522,1.829,1.121,'sale');
            for(let k=1;k<=3;k++)rod(a+k*l/4,3.99,.14,a+k*l/4,4.267,.755,.027,metal);
          }
        }else{
          const left=key!=='news';
          const cx=x+(left?.912:-.911);
          pane(cx,1.79,l-2.51,2.58,.291,trim);
          for(let j=-1;j<=1;j++)box(cx+j*(l-2.59)/3,1.82,.431,.052,2.694,.068,trim);
          box(cx,.453,.402,l-2.297,.134,.278,0x80776b);
          doorway(left?a+1.105:end-1.012,1.531,.268,2.919);
          if(key==='news')face(cx,1.53,.435,l-2.57,1.897,art.display);
          else{
            for(let j=0;j<3;j++)box(cx+(j-1)*.921,2.726,.43,.47,.036,.045,0xffdfa1);
            for(const k of [-1,1]){
              const u=cx+.796*k;
              box(u,1.013,.431,1.184,.084,.057,0xb9895a);
              box(u,.726,.422,.066,.523,.039,trim);
              for(const a of [-1,1])box(u+a*.317,.865,.438,.241,.372,.041,0x735441);
            }
            face(cx+.773,1.541,.464,.489,.663,art.display);
            if(key==='cafe')m.label('open',cx+.782,2.413,.482,.594,.234,0xffebce,false);
          }
        }
        sign(x,3.534,.371,l-.093,key==='happy'?.715:.901,key,frame);
        overhang(x,3.059,.468,l,.41);
      }
    }
  }
  finish('London Road · Bêkas, Bon Bon, Reeds, Happy Brother and Subway',216);

  // Windsor Court steps down on the west, with a glazed setback on the
  // roof. Stagger projecting panels independently of the balcony stacks.
  const {front,r,place,base,b}=block(270881018,14.226,0x635654);
  b.top=base+19.46;
  const w=place(front),red=0xb46e56;
  box(15.278,15.638,-8.171,30.57,2.862,16.422,metal);
  box(14.94,18.126,-9.36,26.486,2.451,15.1,0x727b81);
  box(14.94,19.384,-9.36,26.68,.145,15.32,0x404748);
  for(let j=0;j<15;j++)pane(2.613+j*1.765,18.15,1.62,2.183,-1.763,metal,j%4===1);
  box(15.17,17.101,-.326,30.32,.124,1.934,dark);
  box(15.16,17.685,.414,30.28,.055,.053,metal);
  for(let j=0;j<17;j++){
    post(.16+j*1.867,17.416,.414,.031,.634,metal);
    if(j<16)glass(1.094+j*1.867,17.4,.387,1.831,.51);
  }
  for(let i=0;i<19;i++){
    const x=(i+.5)*w/19,pad=heightAt(...front.xy(x,0))-base;
    box(x,1.736,.096,w/19+.014,5.093,.289,0x333338,brick);
    if(i>2)pane(x,2.129+pad/2,w/19-.146,3.647-pad,.219,dark,i%8===1);
    box(x,3.274,.379,w/19,.091,.056,trim);
    if(i>6&&i%5===0)face(x,1.743,.349,1.354,1.613,art.sale);
    if(i>2){
      for(const s of [-1,1])box(x+s*.659,1.571,.333,.041,2.93,.053,metal);
      box(x,2.961,.344,.749,.044,.033,0xb5aa84);
      if(i%3===1)face(x,1.331,.352,.674,.762,art.display);
    }
  }
  doorway(2.914,1.634,.266,2.507);sign(2.942,3.718,.254,5.798,.62,'court');
  for(let j=0;j<4;j++){
    const y=5.918+j*3.176;
    for(let i=0;i<10;i++){
      const x=i*3.033,left=(i+2*j)%5<3,balcony=(i+3*j)%7<3;
      box(x+1.52,y,.084,3.04,3.155,.143,0x30383e);
      pane(x+(left?.79:2.31),y,1.36,2.972,.483,dark,(i+j*4)%5===0);
      box(x+(left?.79:2.31),y+.729,.612,1.428,.066,.061,dark);
      const other=x+(left?2.284:.791);
      if(balcony){
        pane(other,y-.061,1.316,2.831,.152,metal,true);
        for(const k of [-1,1])box(other+k*.731,y,.524,.109,3.125,.951,red);
        box(other,y+1.453,.569,1.451,.198,.89,dark);
        glass(other,y-.901,1.01,1.411,1.07);
        box(other,y-.349,1.031,1.47,.056,.069,0x92969a);
      }else{
        box(other,y,.387,1.463,3.118,.591,red);
        for(let k=-3;k<=3;k++)box(other,y+k*.387,.691,1.469,.018,.016,0x67382c);
      }
    }
    box(15.2,y-1.586,.339,30.47,.138,1.059,dark);
  }
  box(30.419,9.12,.271,.548,10.242,.974,0xe3ded8);
  box(w-.226,9.12,.271,.443,10.243,.974,0xe3ded8);
  const width=w-30.38;
  for(let j=0;j<3;j++){
    const y=5.929+j*3.217;
    box(w-width/2,y,.163,width,3.317,.28,white);
    for(let i=0;i<5;i++)pane(31.428+i*width/5,y,1.938,3.036,.318,dark);
    box(33.736,y-1.53,.794,6.19,.216,1.816,dark);
    glass(33.736,y-.916,1.675,6.16,1.158);
    box(33.736,y-.358,1.681,6.21,.063,.064,metal);
  }
  const side=place(line(r[14],r[0]));
  wall(side,16.91,red);
  for(let j=0;j<4;j++)box(side/2,4.303+j*3.166,.233,side+.196,.163,.474,dark);
  for(let j=0;j<4;j++)for(let i=0;i<3;i++)pane((i+.5)*side/3,5.974+j*3.148,1.626,2.668,.13);
  for(const [a,b] of [[2,3],[3,4],[4,5],[7,8],[8,9]]){
    const len=place(line(r[a],r[b]));
    wall(len,14.16,0xc4bcb7);const n=Math.max(1,Math.round(len/3.14));
    for(let j=0;j<4;j++)for(let i=0;i<n;i++)pane((i+.5)*len/n,1.92+j*3.331,1.48,2.11,.121,dark,i%2===0);
  }
  finish('Windsor Court · terracotta screens and balconies',238);

  const copper=block(1013285341,24.56,0x9e6650),cr=copper.r;
  for(const [a,b] of [[8,7],[9,8]]){
    const len=copper.place(line(cr[a],cr[b])),n=Math.floor(len/3.22);
    wall(len,24.49,0xbc674a,true);
    for(let i=0;i<n;i++)for(let j=0;j<8;j++){
      const x=(i+.5)*len/n;
      pane(x,1.324+j*3.024,i%3===2?1.996:.946,2.448,.156,dark,(i*7+j)%4===1);
    }
    box(len/2,22.953,.324,len,3.011,.198,0xb19878);
    for(let j=0;j<n;j++)pane((j+.5)*len/n,22.897,1.204,2.16,.448,dark);
    if(a===8)sign(6.36,21.05,.373,10.54,.805,'copper');
  }
  finish('Marquis Street · Copperas House',198);
}
