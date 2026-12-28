import {line,exterior} from './exterior.js';
import {campusArt} from './campus-art.js';
import {vineEstate} from './vine-street.js';
import {eastIds,groveFlats} from './myrtle-plan.js';
import {toPts,rng} from '../geom.js';

const pi=Math.PI,cream=0xe1dfd4,grey=0x55545a,stone=0xc6ad90,iron=0x39383a;
export function myrtleEast(T,data,buildings){
  const mat=campusArt(T),m=exterior(T,buildings,mat),rand=rng(6176);
  const {local,box,rod,post,profile,obstacle,finish}=m;
  function between(a,b,fn){
    const f=line(a,b);
    local(...f.xy(0,0),f.angle,()=>fn(f.len));
  }
  function frame(x,y,w,h,shade){
    const glass=rand()>.33?0x4f5c66:0x71808a;
    box(x,y,.064,w+.16,h+.17,.156,shade);
    box(x,y,.146,w,h,.027,glass);
    box(x-.13*w,y,.169,.052,h,.067,shade);
    box(x,y+h*.25,.169,w,.049,.058,shade);
    if(rand()>.46)box(x+.18*w,y-h*.119,.161,w*.215,h*.665,.018,0x968f83);
    box(x,y-h*.5-.09,.117,w+.23,.088,.272,stone);
  }
  function door(x,c){
    box(x,1.159,.1,1.096,2.29,.177,cream);
    box(x,1.13,.196,.948,2.206,.061,c);
    box(x,1.568,.235,.652,.84,.036,0x434852);
    box(x,.811,.244,.307,.067,.052,0xc6b599);
    box(x+.327,1.019,.26,.104,.041,.063,cream);
    box(x,.086,.313,1.26,.152,.672,0x999087);
    box(x,2.48,.256,1.491,.126,.649,grey);
  }
  function terrace(a,b,width,h,n,c,sand=false){
    between(a,b,len=>{
      const pitch=len/n,levels=h>8?3:2;
      box(len/2,h/2,-width/2,len,h,width,c,mat.brick);
      if(sand)box(len/2,1.536,.014,len,3.072,.055,stone);
      box(len/2,h,-width/2,len+.24,.26,width+.42,iron);
      // Two roof slopes meet along the long axis. Finish the gables and
      // cap them just above the masonry at both ends of each house pair.
      const rise=width*.218;
      local(len/2,-width/2,pi/2,()=>{
        profile([[-width/2-.19,h],[0,h+rise],[width/2+.19,h]],-len/2-.128,len+.256,0x5b514f);
        for(const s of [-1,1])m.piece(width*.25*s,h+rise*.5,0,Math.hypot(width/2+.21,rise),.107,len+.33,0x544d4a,-s*Math.atan2(rise,width/2+.19));
      });
      for(let i=0;i<n;i++){
        const x=(i+.5)*pitch,style=sand?cream:rand()>.62?0x53463d:cream;
        const side=i%2?-1:1;
        door(x-side*pitch*.243,[0x503b36,0x25475c,0x593335,0x2e4943][i%4]);
        frame(x+side*pitch*.169,1.593,pitch*.355,1.285,style);
        for(let j=1;j<levels;j++){
          const y=1.57+j*(h-.55)/levels;
          for(const s of [-1,1])frame(x+pitch*.225*s,y,pitch*(s===side?.34:.18),1.219,style);
        }
        post(x-pitch*.493,h/2,.131,.054,h,iron);
        if(i%3===1){
          box(x+1,h+.77,-width*.32,.76,2.36,.71,0xb57858,mat.brick);
          box(x+1,h+2,-width*.32,.953,.168,.91,stone);
          for(const s of [-1,1])post(x+1+s*.176,h+2.26,-width*.32,.122,.44,0xa46a4b);
        }
      }
      for(let i=0;i<=n;i++)rod(i*pitch,h-.04,.204,i*pitch+.02,h+.086,.222,.055,iron);
      box(len/2,h-.118,.133,len,.141,.169,grey);
      // End returns at the perpendicular paths, visible from either approach.
      for(const side of [-1,1])local(side<0?0:len,-width*.5,side*pi/2,()=>{
        for(let j=0;j<levels;j++)frame(0,1.57+j*(h-.55)/levels,1.32,1.15,cream);
      });
    });
  }
  vineEstate(T,m,mat,buildings);
  for(const id of eastIds){
    if(groveFlats.includes(id))continue;
    const b=data.buildings.find(o=>o.id===id);
    const p=toPts(b.rings[0]);
    if(id==='w271431975'){
      terrace(p[7],p[6],9.57,8.65,7,0xab6a4e,true);
      // The rear stair return projects beyond the eaves of the main row.
      between(p[3],p[2],w=>{
        box(w/2,4.17,-2.96,w,8.34,5.92,0x945748,mat.brick);
        box(w/2,8.36,-2.96,w+.24,.21,6.17,iron);
        for(const y of [1.47,4.18,6.93])frame(w/2,y,1.2,1.46,cream);
      });
      between(p[0],p[1],len=>box(len/2,3.48,1.22,len,6.96,2.44,0x9b674f,mat.brick));
    }else if(id==='w271735828'){
      terrace(p[6],p[5],8.29,8.79,10,0xbc755a,true);
      terrace(p[7],p[6],8.27,8.79,18,0xad6a49,true);
      // Short east-west return at the north end of Brampton Drive.
      terrace(p[2],p[1],8.86,8.79,2,0xad6a49,true);
    }else{
      const south=id.startsWith('w446');
      const best=p.map((a,i)=>[a,p[(i+1)%p.length]]).filter(([a,b])=>Math.abs(b[0]-a[0])>Math.abs(b[1]-a[1]))
        .sort(([a,b],[c,d])=>(a[1]+b[1]-c[1]-d[1])*(south?1:-1))[0];
      if((best[0][0]>best[1][0])!==south)best.reverse();
      const len=line(...best).len;
      const depth=Math.max(...p.map(a=>a[1]))-Math.min(...p.map(a=>a[1]))-.064*len;
      terrace(...best,depth,south?5.49:5.83,Math.max(1,Math.round(len/6.3)),south?0x985945:0xb8795b);
    }
  }
  finish('Myrtle Street · Melville Place, Brampton Drive and eastern houses',230);
  // The north-side fronts look across the pedestrian route at fenced gardens.
  function wall(a,b,h,hedge=false){
    between(a,b,w=>{
      box(w/2,h/2,0,w,h,.341,0xa66953,mat.brick);
      box(w/2,h,0,w+.065,.133,.418,0x96786c);
      const n=Math.ceil(w/4.5);
      for(let j=0;j<=n;j++)box(j*w/n,h/2,0,.427,h+.23,.461,0xa5664d,mat.brick);
      if(hedge)for(let j=0;j<n;j++)
        box((j+.5)*w/n,h+.28,-.224,w/n,.674+rand()*.52,.85,0x678338,mat.shrub);
      obstacle(w/2,0,w,.371,h);
    });
  }
  for(const [a,b] of [[[362,649.6],[377,650.8]],[[383,650.8],[414,653.5]],[[416,654],[431,654.6]],
    [[467,653.4],[483,654.8]],[[488,656.3],[518,658.4]],[[527,657],[544,658.2]],[[553,659],[582,661.5]],
    [[465,639.1],[495,640.7]],[[499,641],[542,644.6]]])wall(a,b,1.38,true);
  for(const [a,b] of [[[330,627.4],[368,630.4]],[[386,632.4],[441,636]]])between(a,b,w=>{
    for(let j=0;j<w;j+=.17){
      if(j%5.55<1.35)continue;
      rod(j,.023,0,j,.922,0,.017,iron);
    }
    for(const y of [.21,.79])rod(0,y,0,w,y,0,.027,iron);
    obstacle(w/2,0,w,.063,.946);
  });
  // Temporary site boundary set back from the southern kerb of Grove Street.
  for(const [a,b] of [[[324,647],[352,648.3]],[[324,647],[321,679]],[[352,648.3],[350,679]]])between(a,b,w=>{
    const n=Math.ceil(w/2.46);
    for(let j=0;j<n;j++){
      const x=(j+.5)*w/n;
      box(x,1.172,0,w/n-.015,2.343,.105,j%4?0x364d57:0x2a404b);
      box(x,2.295,0,w/n,.14,.152,0x869d99);
      if(j%5===1){
        box(x,1.48,0,.81,.836,.145,cream);
        for(let k=0;k<5;k++)box(x,1.729-k*.124,0,.62,.076,.155,[0xd4332f,0x4f83bd,0x4f83bd,0x429252,0xe8b356][k]);
      }
    }
    obstacle(w/2,0,w,.174,2.4);
  });
  finish('Myrtle Street · garden walls and site hoarding',145);
  return m.root;
}
