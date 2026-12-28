import {line} from './exterior.js';
import {derbyRoofs} from './derby-roofs.js';
import {herdmanAnnexe} from './dover-science.js';

const pi=Math.PI,iron=0x27282a,terra=0xad543b,umber=0x754a3a;
const chalk=0xefe9da,stone=0xb4a58e,ashlar=0xd2c5ab,silver=0xbfc3c1,navy=0x173a5e;
export function brownlowBuildings(T,m,mat,buildings,railing){
  const {heightAt}=buildings;
  const {box,piece,solid,rod,post,obstacle,matrix,glass,label,finish,profile,slab,local}=m;
  const semi=new T.CircleGeometry(1,18,0,pi);
  const arch=new T.RingGeometry(.838,1,18,1,0,pi);
  const {brick,timber}=mat;
  const record=id=>buildings.records.find(a=>a.id===id);
  const floors=[];
  function locate(f,h){m.orient(f);matrix.elements[13]=h}
  function floor(f,x,z,angle,fn){
    const [X,Z]=f.xy(x,z),c=Math.cos(f.angle+angle),s=Math.sin(f.angle+angle);
    floors.push((u,v)=>fn((u-X)*c-(v-Z)*s,(u-X)*s+(v-Z)*c));
  }
  buildings.brownlowFloor=(x,z)=>{
    if(x< -178||x> -86||z< -231||z> -19)return;
    for(const test of floors){const y=test(x,z);if(y!=null)return y}
  };
  // Use the same tread boundaries for rendering and walking. The
  // Foresight fan is cut from concentric arcs; the other runs are straight.
  function stairs(f,x,z,angle,y,count,width,landing,depth,curved=false,handrails=true){
    const [X,Z]=f.xy(x,z),facing=f.angle+angle;
    const end=landing+count*depth,base=heightAt(X+Math.sin(facing)*end,Z+Math.cos(facing)*end)+.032;
    const rise=(y-base)/count,half=width/2;
    matrix.makeRotationY(facing).setPosition(X,base,Z);
    for(let j=0;j<count;j++){
      const d=end-depth*j,h=rise*(j+1);
      if(curved){
        const plan=[[-half,0],[half,0]];
        for(let k=14;k>=0;k--){
          const u=(k-7)*half/7;
          plan.push([u,d+Math.sqrt(36-u*u)-6]);
        }
        slab(plan,h,h+.27,j%2?0xbcb09b:0xc4b8a3);
      }else{
        box(0,h/2-.18,d/2,width,h+.36,d,0xa79985);
        box(0,h-.028,d-.108,width+.018,.056,.248,0xcbbfa8);
      }
    }
    floor(f,x,z,angle,(u,v)=>{
      if(Math.abs(u)>half||v<0)return;
      const run=v+(curved?6-Math.sqrt(36-u*u):0);
      if(run<=end)return base+rise*Math.min(count,1+Math.floor((end-run)/depth));
    });
    if(!handrails)return;
    for(const s of [-1,1]){
      const u=s*(half-.084),L=end-(curved?.145:.086),H=y-base;
      const endRail=.18;
      for(const [d,h] of [[L,rise],[landing,H],[endRail,H]])post(u,h+.435,d,.033,.97,iron);
      for(const a of [.43,.918]){
        rod(u,rise+a,L,u,H+a,landing,.032,iron);
        rod(u,H+a,landing,u,H+a,endRail,.032,iron);
      }
      obstacle(u,(L+endRail)/2,.067,L-endRail,y+1,base-.24);
    }
  }
  function sash(x,y,z,w,h,cols,rows,trim=chalk){
    box(x,y,z,w+.149,h+.158,.093,0x4e4238);
    box(x,y,z+.045,w+.098,h+.111,.062,trim);
    box(x,y,z+.077,w,h,.005,0x36404a);
    glass(x,y,z+.082,w,h,0x999eaf);
    for(let i=1;i<cols;i++)box(x+w*(i/cols-.5),y,z+.099,.03,h,.037,trim);
    for(let i=1;i<rows;i++)box(x,y+h*(i/rows-.5),z+.097,w,i*2===rows?.06:.024,.035,trim);
  }
  function doors(x,y,w,h,c){
    box(x,y+h/2,.171,w+.39,h+.23,.31,0x27221f);
    for(const s of [-1,1]){
      const u=x+w*.246*s;
      box(u,y+h*.5,.341,w*.48,h-.048,.061,c,timber);
      box(u,y+h*.679,.38,w*.369,h*.481,.032,0x261e18);
      glass(u,y+h*.679,.402,w*.302,h*.436,0x859f9c);
      for(const v of [.12,.31]){
        box(u,y+h*v,.388,w*.365,h*.142,.03,0x381f17);
        box(u,y+h*v,.407,w*.326,h*.12,.017,c,timber);
      }
      rod(x+s*.118,y+.94,.441,x+s*.118,y+1.346,.441,.025,0xbf9653);
    }
    box(x,y+.041,.388,w+.226,.089,.238,stone);
  }

  // Jane Herdman. Nine sash axes, grouped in threes with a raised
  // centre, stone entablature, balustraded porch and paired columns.
  const jane=record('w393253539'),j=line(jane.rings[0][12],jane.rings[0][11]);
  const W=j.len,c=W/2;
  locate(j,jane.pad);
  box(c,6.89,-.065,W,16.08,.208,0xb56b4a,brick);
  box(c,14.18,-.69,W+.143,1.35,1.51,0xae6447,brick);
  box(c,15.64,-.63,9.63,2.34,1.47,0xb36547,brick);
  for(const [y,h,d] of [[.347,.66,.156],[4.67,.27,.24],[5,.398,.177],[5.28,.118,.231],
    [12.71,.225,.219],[13.13,.341,.236],[13.66,.169,.39],[13.91,.218,.548],[14.92,.16,.192]]){
    box(c,y,.111,W+.089,h,d+.21,ashlar);
  }
  for(let u=.26;u<W;u+=.53)box(u,13.467,.206,.234,.275,.326,stone);
  for(let i=-1;i<=1;i++){
    const x=c+2.72*i;
    sash(x,15.293,.147,1.31,1.32,4,4);
    for(const s of [-1,1]){
      piece(x,15.293,.292,1.78,.068,.06,chalk,s*pi/4);
      box(x+.788*s,15.293,.161,.166,1.68,.247,ashlar);
    }
    for(const y of [14.515,16.07])box(x,y,.177,1.71,.17,.24,ashlar);
  }
  for(const h of [16.62,16.85])box(c,h,.018,9.97,.171,.624,stone);
  for(const side of [-1,1]){
    for(const u of [6.36,8.96,11.56]){
      const x=c+u*side;
      box(x,14.434,.094,1.46,.61,.039,0x49382b);
      for(let k=-3;k<=3;k++)box(x+k*.181,14.434,.151,.073,.617,.071,ashlar);
    }
    for(let k=0;k<=5;k++)box(c+side*(4.96+k*1.79),15.258,-.16,.034,.588,.047,iron);
    box(c+side*9.46,15.53,-.16,9.12,.043,.04,iron);
  }
  for(let k=-4;k<=4;k++){
    const centre=Math.abs(k)<2,x=c+k*2.78+(centre?0:Math.sign(k)*.98);
    if(!centre){
      sash(x,2.701,.105,1.515,2.78,4,6);
      box(x,1.116,.155,1.79,.34,.29,ashlar);
      box(x,.631,.052,1.75,.668,.167,stone);
      sash(x,11.06,.094,1.5,2.72,4,5);
      box(x,9.59,.14,1.74,.15,.252,ashlar);
    }else{
      solid(arch,x,9.42,.064,1.244,1.27,1,0x743e2b);
      solid(arch,x,9.43,.09,1.119,1.16,1,0xbd7753);
      box(x,10.685,.129,.315,.318,.278,stone);
      for(const s of [-1,1])box(x+s*1.145,7.307,.058,.159,4.31,.18,0x934831,brick);
    }
    sash(x,7.68,.111,1.5,3.047,4,7);
    box(x,5.917,.102,1.769,.389,.265,ashlar);
    for(let u=-2;u<=2;u++)piece(x+u*.36,9.44,.156,.339,u?.277:.443,.22,ashlar,-u*.124);
  }
  // Raised stone central relief set over the blind arches.
  box(c,11.743,.127,2.826,.14,.208,stone);
  for(const s of [-1,1]){
    piece(c+.435*s,11.59,.204,.883,.22,.193,ashlar,.49*s);
    box(c+1.45*s,11.666,.194,.094,.88,.156,ashlar);
  }
  profile([[c-.47,11.86],[c-.37,11.32],[c,10.98],[c+.39,11.32],[c+.47,11.86]],.164,.22,stone);
  const jTop=heightAt(...j.xy(c,3.192))+.872,jStep=jTop-jane.pad;
  box(c,2.73,.104,9.512,4.285,.385,ashlar);
  box(c,2.76,.313,3.19,4,.088,0x5c5143);
  doors(c,jStep,1.62,3.15,0x552f23);
  for(const side of [-1,1]){
    const x=c+side*3.35;
    sash(x,2.78,.293,1.092,2.07,2,4);
    for(const y of [2.17,3.23])for(const s of [-1,1])piece(x,y,.41,1.366,.059,.06,chalk,s*pi/4);
    for(const offset of [1.28,1.756]){
      const u=c+side*offset;
      post(u,2.911,.921,.202,3.672,0xc9b99e);
      for(const [y,r,h] of [[1.14,.286,.277],[1.327,.249,.077],[4.45,.232,.18],[4.613,.277,.164]])post(u,y,.921,r,h,ashlar);
      obstacle(u,.921,.38,.416,jane.pad+4.6,jane.pad-.58);
    }
    for(let i=0;i<13;i++)post(c+side*(2.21+.17*i),5.28,.626,.049,.47,ashlar);
    box(c+side*3.238,5.556,.625,2.347,.126,.173,ashlar);
  }
  for(const [y,w,d] of [[4.73,9.83,1.26],[4.922,10.15,1.372],[5.084,10.44,1.498]])
    box(c,y,d/2,w,.17,d,ashlar);
  box(c,4.866,1.374,4.55,.388,.135,stone);
  label('JANE HERDMAN LABORATORIES',c,4.872,1.457,4.08,.193,0x443e34);
  box(c-5.29,2.81,.141,.683,.916,.15,navy);
  label('LIVERPOOL',c-5.29,2.967,.244,.579,.093);
  stairs(j,c,0,0,jTop,6,8.713,1.23,.327,false,false);
  for(const s of [-1,1])railing(j.xy(c+4.49*s,1.61),j.xy(c+(c-.09)*s,1.61),.32);
  locate(j,jane.pad);
  box(c,14.958,-8.72,26.24,.21,14.73,0x635f5b);
  box(c,15.281,-8.72,8.9,.73,6.91,0x999c9c);
  solid(new T.CylinderGeometry(.16,.71,1,4).rotateY(pi/4),c,16.61,-8.72,9.32,2.13,7.58,0x595c60);
  matrix.makeRotationY(.748).setPosition(-155.52,jane.pad,-165.41);
  solid(new T.CylinderGeometry(.18,.7,1,4).rotateY(pi/4),0,16.46,0,16.42,3.32,16.003,0x50545b);
  for(let i=-1;i<=1;i++)box(i*1.16,18.2,0,.914,.454,2.81,0x909da2);
  finish('Brownlow Street · Jane Herdman Building');

  herdmanAnnexe(m,mat,buildings,record('w393253540'),floor);

  // The Joseph Proudman Building has orange infill panels, a projecting
  // silver screen and a curved two-storey glazed bay at the north end.
  const noc=record('w393253538'),r=noc.rings[0],front=line(r[2],r[1]),end=line(r[3],r[2]);
  const west=line(r[0],r[3]),north=line(r[1],r[0]);
  const N=front.len,pitch=N/15;
  noc.top=noc.pad+15.18;
  matrix.identity();
  slab(r,noc.top,.17,0x8d9293);
  for(const f of [front,end,west,north]){
    locate(f,noc.pad);
    const L=f.len,n=f===front||f===west?15:5,d=L/n;
    box(L/2,7.17,-.078,L,16.03,.197,0x8c4d2a);
    for(let i=0;i<n;i++){
      const x=d*(i+.5);
      const lobby=f===front&&i>=11,service=f===west&&i===10;
      box(x,7.53,.071,d-.063,15.13,.122,[0xcf743b,0xd27836,0xcd7034][i%3]);
      box(x,.038,.143,d-.019,1.313,.105,0x524a43);
      if(i===0)box(x,1.066,.13,d,2.682,.123,0xb95f32);
      for(const level of [0,1,2]){
        const Y=3.37+level*4.31;
        if(lobby&&level<2)continue;
        if(service&&level===0){
          const base=heightAt(...f.xy(x,.26))-noc.pad+.04;
          box(x,base+1.19,.216,2.03,2.412,.143,iron);
          for(const s of [-1,1]){
            box(x+s*.468,base+1.16,.291,.909,2.266,.071,0x596368);
            for(let t=0;t<6;t++)box(x+s*.468,base+.43+t*.107,.341,.72,.043,.042,iron);
            box(x+s*.148,base+1.23,.361,.045,.395,.088,silver);
          }
          continue;
        }
        if(f===front||f===west||(i>=2&&level>0)){
          box(x,Y,.139,d,1.845,.127,0x413d39);
          for(const s of [-1,1])glass(x+s*d*.246,Y,.211,d*.464,1.667,0x93a3b2);
          for(const u of [0,-d*.493])box(x+u,Y,.237,.068,1.821,.102,silver);
          box(x,Y+.31,.235,d,.051,.052,silver);
          box(x,Y+.93,.29,d,.128,.54,silver);
          box(x,Y-.866,.245,d,.118,.215,silver);
          if(f===front){
            for(const v of [-1,1])box(x,Y+v*.871,.883,d,.098,.09,metallic(v));
            box(x,Y+1.279,.791,d-.143,.335,.112,0x9c5728);
          }
        }
      }
      for(const y of [1.53,5.91,10.29,13.86,15.17])if(!service||y>1.53)box(x,y,.155,d,.079,.127,silver);
    }
    for(let i=0;i<=n;i++){
      box(i*d,7.51,.174,.106,15.307,.118,silver);
      if(f===front&&i<=11){
        box(i*d,7.074,.612,.144,13.873,.959,0xa5aaab);
        box(i*d,7.074,1.115,.213,13.878,.113,0xd4d5d3);
        for(const v of [1.451,5.813,10.19,13.762])box(i*d,v,1.092,.251,.181,.164,0xe0dfd7);
      }
    }
  }
  function metallic(v){return v>0?0xd6d4ca:0x969c9f}
  locate(front,noc.pad);
  const x=N-2*pitch;
  box(x,4.42,.163,pitch*4,9.39,.212,0x263633);
  const glassPt=i=>[x+(i-6)*pitch/3,.377+1.39*(1-((i-6)/6)**2)];
  for(let i=0;i<12;i++){
    const f=line(glassPt(i),glassPt(i+1));
    local(...glassPt(i),f.angle,()=>{
      const w=f.len;
      box(w/2,4.58,-.037,w+.018,9.32,.061,0x172928);
      for(const [y,h] of [[1.67,3.14],[4.72,2.81],[7.654,2.86]])
        glass(w/2,y,.014,w-.043,h,0x77b6ae);
      box(0,4.61,.028,.071,9.31,.107,iron);
      for(const h of [.15,3.322,6.17,9.18])box(w/2,h,.051,w+.027,.097,.161,iron);
      box(w/2,9.329,-.698,w+.066,.173,2.052,0x5b625e);
      if(i===5||i===6){
        box(w/2,2.214,.064,w,.09,.105,silver);
        box(i===5?w-.103:.103,1.13,.123,.047,.623,.056,chalk);
      }
      obstacle(w/2,-.11,w,.37,noc.pad+9.51,noc.pad-1.25);
    });
  }
  box(x,2.89,1.963,4.66,.205,1.152,iron);
  box(x,2.621,2.49,4.55,.368,.131,navy);
  label('JOSEPH PROUDMAN BUILDING',x,2.621,2.578,4.116,.206,chalk,false);
  for(const [u,z,w,d,h] of [[N*.5,-8.38,N-.4,16.24,.218],[N*.71,-5.52,N*.43,3.24,.897],[13.48,-11.91,23.14,6.62,.491],[33.48,-10.85,16.14,4.26,1.11]]){
    obstacle(u,z,w,d,noc.pad+15.23+h,noc.top);
    box(u,15.17+h/2,z,w,h,d,0xb4b5b0);
    box(u,15.17+h,z,w+.069,.113,d+.062,0xd1d1c9);
  }
  for(let i=0;i<4;i++){
    const u=25.18+i*3.65;
    box(u,16.41,-5.52,2.716,.691,1.83,0x999d9e);
    obstacle(u,-5.52,2.716,1.83,noc.pad+16.88,noc.pad+16.02);
    for(const s of [-1,1])post(u+s*.615,16.81,-5.52,.544,.139,0x555c5e);
    for(let k=-2;k<=2;k++)box(u,16.42+k*.111,-4.59,2.535,.042,.04,0x414c54);
  }
  railing(front.xy(.08,1.68),front.xy(x-6.06,1.68),.49);
  railing(end.xy(.14,1),end.xy(end.len+1.69,1),.36);
  finish('Brownlow Street · Joseph Proudman Building');

  // The Derby elevation has a central, striped tower above a stone
  // pediment. The tall lights beside it span two storeys. The lower
  // basement rail is interrupted at the south stair and main portal.
  const derby=record('w264210370'),df=line(derby.rings[0][0],derby.rings[0][5]);
  locate(df,derby.pad);
  const width=df.len,mid=width*.5,grit=0x837a6c,grey=0x574f4a,red=0xad543b;
  box(mid,8.957,.072,width,17.863,.218,red,brick);
  for(const [y,h,d,col] of [[.57,1.19,.258,grit],[1.32,.182,.345,stone],[4.91,.22,.297,grit],
      [15.14,.182,.291,grit],[17.39,.238,.426,grey],[17.66,.126,.469,grit]])
    box(mid,y,d/2,width+.085,h,d,col);
  for(const side of [-1,1]){
    for(let i=0;i<4;i++){
      const x=mid+side*(5.252+i*3.083);
      sash(x,2.93,.25,1.373,2.33,2,2);
      sash(x,5.983,.245,1.376,1.794,2,2);
      box(x,7.313,.227,3.105,.646,.338,stone);
      solid(arch,x,6.738,.41,1.383,.536,1,grit);
      sash(x,10.604,.264,1.783,5.937,3,6);
      solid(semi,x,13.545,.357,.91,.978,1,0x35404a);
      for(let j=0;j<11;j++)solid(new T.RingGeometry(.912,1.613,2,1,j*pi/11,pi/11),x,13.544,.364,
        1,1,1,j%2?stone:terra);
      for(const u of [-.291,.291])box(x+u,13.961,.399,.045,.822,.04,chalk);
      box(x,13.524,.399,1.804,.076,.051,chalk);
      sash(x,16.195,.218,1.68,1.355,2,1);
    }
    for(let i=0;i<4;i++){
      const x=mid+side*(17.93+i*1.604);
      for(const [y,h] of [[2.933,2.416],[7.216,3.411],[11.883,3.236],[15.81,1.911]]){
        if(side<0&&i===0&&y<4)continue;
        sash(x,y,.217,1.045,h,2,3);
        box(x,y+h/2+.205,.257,1.379,.259,.177,grit);
        box(x,y+h/2+.315,.283,.218,.455,.182,grey);
        box(x,y-h/2-.117,.259,1.287,.143,.245,grey);
      }
    }
    for(let i=0;i<4;i++){
      const x=mid+side*(4.181+i*4.977);
      box(x,17.974,-.096,.746,1.177,.817,red,brick);
      box(x,18.614,-.096,.882,.099,.952,grey);
    }
    const low=side<0?mid-16.61:mid+3.25,high=side<0?mid-3.24:width-.17;
    box((low+high)/2,.274,1.466,high-low,.578,.383,red,brick);
    box((low+high)/2,.614,1.466,high-low,.106,.43,grit);
    for(const h of [.738,1.008])box((low+high)/2,h,1.473,high-low,.049,.06,silver);
    for(let x=low;x<high;x+=1.844)box(x,.804,1.47,.056,.433,.054,silver);
    obstacle((low+high)/2,.919,high-low,1.541,derby.pad+1.041,derby.pad-.15);
  }
  const small=mid-17.93;
  doors(small,1.174,1.379,2.56,0x673c2e);
  solid(semi,small,3.705,.414,.841,.843,1,iron);
  solid(arch,small,3.703,.432,1.019,1.063,1,grit);
  for(const k of [-1,1])box(small+k*.938,2.37,.347,.193,2.72,.239,grit);
  stairs(df,small,0,0,derby.pad+1.222,7,2.502,.479,.329,false,false);
  locate(df,derby.pad);
  box(mid,10.91,-2.87,7.56,22.23,6.594,0x9f4d37,brick);
  for(const h of [16.54,17.29,18.83,19.61,21.49,22.09])
    box(mid,h,-2.787,7.781,.243,6.87,h>21?grey:grit);
  for(let i=-2;i<=2;i++)sash(mid+i*1.392,20.393,.61,1.031,1.283,2,2,grit);
  box(mid,7.515,.477,6.725,15.21,1.548,0x9c4d36,brick);
  for(let j=0;j<15;j++)box(mid,.31+j*.562,1.241,6.77,.334,.266,grit);
  for(const side of [-1,1]){
    box(mid+side*2.871,7.628,1.322,.754,15.53,.351,grey);
    for(let j=0;j<19;j++)box(mid+side*2.871,.68+j*.785,1.422,.77,.687,.327,grit);
    for(const y of [6.34,9.18,15.38])box(mid,y,1.371,7.54,.272,.836,grey);
  }
  for(let i=-1;i<=1;i++){
    sash(mid+i*1.509,11.734,1.283,1.047,3.71,2,4);
    solid(arch,mid+i*1.509,13.58,1.449,.726,.779,1,stone);
  }
  for(const [w,h,z,col] of [[4,3.09,1.31,grey],[3.47,2.58,1.487,stone],[2.961,2.061,1.583,red]])
    profile([[mid-w,15.559],[mid+w,15.559],[mid,15.559+h]],z-.88,1.05,col);
  solid(arch,mid,4.411,1.563,2.16,2.198,1,grey);
  solid(semi,mid,4.413,1.54,1.834,1.833,1,iron);
  local(mid,1.167,0,()=>doors(0,.956,2.55,3.426,0x56352d));
  for(const side of [-1,1])box(mid+side*1.878,2.612,1.467,.554,3.873,.481,grey);
  box(mid,7.784,1.526,4.333,.61,.176,grey);
  label('DERBY BUILDING',mid,7.79,1.641,3.441,.316,ashlar);
  stairs(df,mid,1.28,0,derby.pad+1.004,6,5.07,.476,.321);
  finish('Brownlow Street · Derby Building');
  derbyRoofs(T,m,mat,derby,record('w264210371'));

  // West return of the Foresight Centre. The Pembroke Place corner
  // roof and turret are part of the existing veterinary school model.
  const centre=record('w42737216'),f=line(centre.rings[0][0],centre.rings[0][9]);
  const u=12.16,H=heightAt(...f.xy(u,0)),L=f.len;
  locate(f,H);
  box(L/2,5.48,-.061,L,12.31,.235,0x794d40,brick);
  for(const y of [1.37,5.47,5.82,10.03,10.54,11.43])
    box(L/2,y,.104,L+.06,.197,.298,y===5.82?umber:terra);
  for(let k=0;k<15;k++){
    const x=2.443*k+1.166;
    if(k===4||k===5)continue;
    for(const [y,h] of [[.67,.843],[3.419,3.01],[7.92,3.11]]){
      box(x,y,.123,1.736,h+.387,.196,0x994c37);
      sash(x,y,.192,1.289,h,2,y<1?1:3);
      box(x,y-h*.5-.149,.212,1.738,.146,.339,0xb87356);
    }
    if(k%4===2)rod(x-1.11,.056,.331,x-1.11,10.69,.331,.049,iron);
  }
  for(const x of [u,26.8]){
    const large=x===u,w=large?5.55:6.813;
    if(!large){
      for(const offset of [-1.666,0,1.666])sash(x+offset,7.92,.531,1.137,3.23,2,3);
    }
    box(x,5.73,.169,w,11.54,.553,0x764937,brick);
    profile([[x-w/2,11.44],[x+w/2,11.44],[x,15.71]],-6.57,7.05,0x894534);
    for(const s of [-1,1]){
      const r=Math.atan2(4.31,w/2);
      piece(x+s*w/4,13.641,-3.049,Math.hypot(4.31,w/2)+.34,.185,7.255,0x474b50,-s*r);
      piece(x+s*w/4,13.641,.594,Math.hypot(4.31,w/2)+.43,.215,.27,terra,-s*r);
      box(x+s*(w/2-.18),5.926,.479,.319,11.46,.248,0x994c33);
      if(!large)sash(x+s*1.345,3.38,.513,1.94,3.229,2,3);
    }
    if(large)for(const offset of [-1.38,0,1.38])sash(x+offset,7.92,.531,1.035,3.178,2,3);
    for(const y of [1.42,5.23,5.96,10.36,11.18])box(x,y,.479,w+.12,.216,.341,terra);
    for(let i=-1;i<=1;i++){
      const y=i?11.967:12.469;
      sash(x+i*1.058,y,.52,.715,i?1.231:2.234,2,3);
      solid(arch,x+i*1.058,y+(i?.62:1.126),.618,.538,.565,1,terra);
    }
    post(x,15.907,.522,.102,.937,terra);
  }
  const F=heightAt(...f.xy(u-4.523,1.58))+9*.16+.032-H;
  box(u,2.53,.584,2.763,3.47,.289,0x462f27);
  local(u,.51,0,()=>doors(0,F,2.08,3.833-F,0x603222));
  solid(semi,u,3.833,.848,1.128,1.128,1,0x394340);
  solid(arch,u,3.833,.869,1.382,1.382,1,terra);
  for(let k=0;k<=6;k++)rod(u,3.833,.88,u+1.14*Math.cos(k*pi/6),3.833+1.14*Math.sin(k*pi/6),.88,.019,stone);
  for(const s of [-1,1]){
    box(u+s*1.317,2.42,.684,.29,2.998,.449,terra);
    box(u+s*1.317,3.835,.738,.386,.169,.468,0xc7795a);
  }
  obstacle(u,.411,2.472,.812,H+3.96,H-.19);
  box(u,5.62,.517,5.291,.565,.19,umber);
  label('FORESIGHT CENTRE',u,5.64,.63,4.46,.305);
  // Block J. Nine 160 mm steps on the left and a 1.22 m clear
  // ramp on the right meet on the same landing, parallel to the wall.
  stairs(f,u-1.364,1.58,-pi/2,H+F,9,1.893,.306,.317,true);
  locate(f,H);
  const length=17.3,join=1.81,dx=length-join;
  const far=heightAt(...f.xy(u+length,1.42))-H+.035;
  const slope=Math.atan2(far-F,dx);
  slab([[u-1.365,.38],[u+join,.38],[u+join,2.122],[u+.97,2.55],[u,2.613],[u-1.365,2.53]],F,F+.23,stone);
  floor(f,u,0,0,(x,z)=>{
    if(x>=-1.365&&x<=join&&z>=.38&&z<=2.66)return H+F;
    if(x>=join&&x<=length&&z>.687&&z<2.133)return H+F+(far-F)*(x-join)/dx;
  });
  profile([[u+join,-.19],[u+length,-.19],[u+length,far],[u+join,F]],.697,1.436,0x948674);
  piece(u+join+dx/2,(F+far)/2-.047,1.415,Math.hypot(dx,F-far),.104,1.452,ashlar,slope);
  for(const z of [.77,2.056]){
    for(let i=0;i<=10;i++)post(u+join+i*dx/10,.459+F+(far-F)*i/10,z,.033,.926,iron);
    for(const h of [.47,.907])rod(u+join,F+h,z,u+length,far+h,z,.035,iron);
    obstacle(u+join+dx/2,z,dx,.079,H+F+1,H-.17);
  }
  const rim=[[-1.364,2.449],[-.74,2.53],[0,2.543],[.96,2.38],[join,2.056]];
  for(let i=1;i<rim.length;i++){
    const [x,d]=rim[i-1],[X,D]=rim[i];
    for(const h of [.47,.907])rod(u+x,F+h,d,u+X,F+h,D,.033,iron);
    post(u+x,F+.466,d,.032,.948,iron);
    const section=line([x,d],[X,D]);
    local(u+x,d,section.angle,()=>obstacle(section.len/2,0,section.len,.082,H+F+1,H-.14));
  }
  finish('Foresight Centre · Brownlow entrance and ramp');

  // The steps are on the approach from Brownlow. The outside door
  // serves A–F and remains reachable without steps along Block C.
  const ward=record('w264210368').rings[0],w=line(ward[8],ward[7]),a=w.len/2;
  const landing=-.861,angle=-.95;
  locate(w,landing);
  box(a,1.43,.152,2.563,3.26,.232,0x743a2c,brick);
  doors(a,0,1.639,2.31,0x442620);
  for(const side of [-1,1])box(a+side*1.061,1.157,.263,.137,2.59,.287,terra);
  box(a,2.723,.26,2.292,.661,.165,navy);
  label('WATERHOUSE BUILDING',a,2.848,.373,2.03,.214,chalk,false);
  label('BLOCKS A, B, C, D, E and F',a,2.58,.373,2.03,.151,chalk,false);
  box(a-1.258,1.32,.216,.184,.299,.143,silver);
  box(a-1.258,1.413,.302,.103,.124,.039,iron);
  for(let i=-1;i<=1;i++)box(a-1.258,1.29+.03*i,.297,.114,.013,.026,iron);
  const X=-2.94,Z=3.61,half=1.356;
  const point=(s,t)=>[X+Math.cos(angle)*s+Math.sin(angle)*t,Z-Math.sin(angle)*s+Math.cos(angle)*t];
  const apron=[[-4.17,0],[4.18,0],[4.18,5.92],[.88,5.92],point(half,0),point(-half,0)];
  const [upper,lower]=apron.slice(4);
  slab(apron.map(([x,z])=>[a+x,z]),0,1.716,0xada190);
  // Narrow joints stop at the diagonal edge of the stair, including
  // the last two angled flags by the railing.
  for(let k=1;k<10;k++){
    const z=k*.603;
    const left=z<lower[1]?-4.17+(lower[0]+4.17)*z/lower[1]:
      z<upper[1]?X+(z-Z)/(-Math.tan(angle)):
      upper[0]+(z-upper[1])*(.88-upper[0])/(5.92-upper[1]);
    box(a+(left+4.18)/2,.003,z,4.18-left,.006,.014,0x71675c);
    for(let x=3.65-(k%2)*.54;x>left+.04;x-=1.081)
      box(a+x,.003,z-.301,.014,.006,.601,0x807363);
  }
  const slopeEnd=33.16,cross=3.396,delta=heightAt(...w.xy(a+cross,slopeEnd))+.033-landing;
  const drop=delta/(slopeEnd-5.92);
  local(a+4.36,0,-pi/2,()=>{
    profile([[5.92,-1.78],[slopeEnd,-1.78],[slopeEnd,delta],[5.92,0]],0,1.93,0xb3a28e);
    for(let i=0;i<35;i++){
      const d=(slopeEnd-5.92)/35,x=5.92+(i+.5)*d;
      piece(x,(x-5.92)*drop-.036,.963,d-.011,.084,1.95,i%2?0xc4b8a5:0xc9beae,Math.atan(drop));
    }
  });
  floor(w,a,0,0,(x,z)=>{
    if(z>5.92&&z<=slopeEnd&&x>=2.43&&x<=4.36)return landing+(z-5.92)*drop;
    if(x< -4.17||x>4.18||z<0||z>5.92)return;
    // The slanted stair and landing share exactly the same edge.
    const boundary=x<lower[0]?lower[1]*(x+4.17)/(lower[0]+4.17):
      x<upper[0]?Z-Math.tan(angle)*(x-X):
      x<.88?upper[1]+(5.92-upper[1])*(x-upper[0])/(.88-upper[0]):5.92;
    if(z<=boundary)return landing;
  });
  for(const [start,stop] of [[apron[0],lower],[upper,apron[3]],[apron[3],[2.43,5.92]]]){
    const section=line(start,stop);
    local(a+start[0],start[1],section.angle,()=>{
      const L=section.len;
      for(const x of [0,L*.5,L])post(x,.46,0,.037,.989,iron);
      for(const h of [.418,.937])box(L/2,h,0,L,.056,.062,iron);
      obstacle(L/2,0,L,.1,landing+1,landing-1.89);
    });
  }
  stairs(w,a+X,Z,angle,landing,8,2*half,.416,.349);
  finish('Waterhouse · shared entrance and approach');
}
