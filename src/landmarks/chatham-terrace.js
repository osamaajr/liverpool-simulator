import {line} from './exterior.js';
import {chatham,houses} from './myrtle-gate-plan.js';
import {reflectPanes} from './glazing.js';

const iron=0x23252a,ivory=0xf0eadd,slate=0x52535b,pi=Math.PI;

function sashSheet(T,mat){
  const g=mat.canvas(512,512),panes=[],numbers=[];
  const fill=(x,y,w,h,c)=>{g.fillStyle=c;g.fillRect(x,y,w,h)};
  const tile=(x,y,w,h)=>[(x+1)/512,1-(y+h-1)/512,(w-2)/512,(h-2)/512];
  for(let i=0;i<8;i++){
    const x=i%4*128,y=i<4?0:208;
    panes.push(tile(x,y,128,208));
    const gradient=g.createLinearGradient(x,y,x+16,y+208);
    gradient.addColorStop(0,'#323742');gradient.addColorStop(.52,'#777875');gradient.addColorStop(1,'#31343c');
    fill(x,y,128,208,gradient);
    for(let j=0;j<25;j++)if(i%4===1||Math.abs(j-12)>(i%4===2?7:10))
      fill(x+j*5,y,4,208,'#eee2d087');
    fill(x,y,128,13,'#19182265');
    const rows=i<4?4:3;
    for(let j=1;j<rows;j++)fill(x,y+j*208/rows-2.5,128,5,'#d8d5cd');
    for(let j=0;j<4;j++)fill(x+j*41, y,5,208,'#f6f3e6');
    for(let j=0;j<2;j++)fill(x,y+j*202,128,6,'#e3dfd5');
  }
  for(let i=0;i<houses.length;i++){
    const x=(i%5)*102,y=417+Math.floor(i/5)*47;
    g.font='bold 38px Georgia';g.fillStyle='#e1c47a';g.textAlign='center';g.fillText(String(142+2*i),x+51,y+37);
    numbers.push(tile(x,y,102,46));
  }
  const sheet=reflectPanes(new T.MeshLambertMaterial({map:mat.texture(g),vertexColors:true,alphaTest:.47}),
    [[0,0,512,416]],.32,1.9);
  return {sheet,numbers,panes};
}

// The west side rises from railed basement areas to the continuous
// first-floor sill and the white blocking course at the eaves.
export function terrace(T,m,mat,api){
  const {local,box,solid,rod,post,obstacle,profile,face,overhang,contact}=m;
  const {sheet,numbers,panes}=sashSheet(T,mat);
  const plane=new T.PlaneGeometry(),cube=new T.BoxGeometry();
  const half=new T.CircleGeometry(.766,18,0,pi),trim=new T.RingGeometry(.665,.899,18,1,0,pi);
  const fan=new T.RingGeometry(.293,.335,18,1,0,pi);
  const L=chatham.len,w=L/houses.length;
  function sash(x,y,h,type,front=true,blind=false){
    box(x,y,.049,1.215,h+.109,.121,0x282629);
    if(!blind){
      solid(plane,x,y,.111,1.14,h,1,0xffffff,sheet,panes[type]);
      box(x,y+(type<4?0:h/6),.137,1.14,.062,.068,ivory);
    }
    box(x,y-h/2-.033,.128,1.331,.119,.244,front?ivory:0xc7bbab);
    if(front&&type<4){
      const k=y+h/2+.019;
      profile([[x-.601,k],[x+.601,k],[x+.75,k+.303],[x-.75,k+.303]],.025,.154,ivory);
    }
  }
  function portal(i){
    const dark=[0x191a20,0x202326,0x272429][i%3];
    box(0,2.11,.07,1.472,2.535,.133,iron);
    for(const s of [-1,1]){
      post(.634*s,2.112,.174,.096,2.417,ivory);
      for(const [y,h] of [[1.557,.72],[2.523,.923]]){
        box(.255*s,y,.15,.407,h,.041,0x45413d);
        box(.255*s,y,.173,.363,h-.067,.047,dark);
      }
    }
    box(0,3.264,.168,1.574,.194,.31,ivory);
    solid(half,0,3.365,.122,1,1,1,0x303138);
    solid(trim,0,3.365,.265,1,1,1,ivory);
    solid(fan,0,3.365,.217,1,1,1,ivory);
    for(let j=1;j<10;j++){
      const dx=Math.cos(j*pi/10),dy=Math.sin(j*pi/10);
      rod(dx*.126,3.365+dy*.126,.21,dx*.686,3.365+dy*.686,.21,.017,ivory);
    }
    box(0,1.934,.224,.344,.09,.088,0xc29f64);
    box(.365,2.015,.246,.058,.07,.127,0xd8bf82);
    solid(plane,0,2.724,.223,.311,.142,1,0xffffff,sheet,numbers[i]);
    // Six risers. A short level landing meets the door between the rails.
    for(let j=0;j<6;j++){
      const z=2.211-j*.303,h=.189+j*.142;
      box(0,h/2,z,1.784,h,.305,0x656365);
      box(0,h,z,1.825,.048,.338,0x948f85);
      obstacle(0,z,1.784,.304,h+.023);
    }
    box(0,.458,.258,1.78,.907,.517,0x706c68);
    obstacle(0,.258,1.78,.517,.915);
    for(const s of [-1,1]){
      const x=s*.888;
      rod(x,1.887,.241,x,1.887,.672,.031,iron);
      rod(x,1.887,.672,x,1.168,2.339,.031,iron);
      for(let j=0;j<=12;j++){
        const z=.25+.174*j,y=1.888-.431*Math.max(0,z-.672);
        box(x,y-.542,z,.029,1.101,.029,iron);
      }
    }
  }
  function lamp(x){
    const z=5.973;
    post(x,2.352,z,.061,4.563,iron);
    post(x,.591,z,.124,1.102,iron);
    for(const y of [.128,1.053,1.16,4.269,4.412])post(x,y,z,y>4?.126:.149,.062,iron);
    solid(new T.CylinderGeometry(.415,.177,.71,4,1,false,pi/4),x,4.814,z,1,1,1,0xe4dfcc);
    for(const s of [-1,1])for(const t of [-1,1])
      rod(x+s*.131,4.451,z+t*.131,x+s*.298,5.168,z+t*.298,.024,iron);
    box(x,5.168,z,.688,.078,.688,iron);
    solid(new T.ConeGeometry(.475,.285,4,1,false,pi/4),x,5.34,z,1,1,1,iron);
    post(x,5.5,z,.043,.175,iron);
    obstacle(x,z,.255,.255,4.61);
  }
  // Face east, so the numbers run from right to left in the model.
  local(...chatham.xy(L,0),chatham.angle+pi,()=>{
    for(let i=0;i<houses.length;i++){
      const x=L-(i+1)*w;
      local(x,0,0,()=>{
        box(w/2,5.609,-6,w,11.427,12,[0x8a5644,0x7a4f44,0x775148,0x885444][i%4],mat.brick);
        for(const [j,u] of [1.017,3.11,5.307].entries()){
          if(j<2){
            box(u,.472,.068,1.075,.563,.125,0x24262b);
            sash(u,2.574,2.114,(i+j)%4);
          }
          sash(u,6.452,2.651,(i+j+2)%4);
          sash(u,10.024,1.452,4+(i+2*j)%4,true,j===2&&i>=4);
        }
        local(5.307,0,0,()=>portal(i));
        // Return the railing before the next house's steps.
        box(2.234,.078,1.111,4.334,.074,2.205,0x484440);
        box(2.225,.153,2.26,4.388,.191,.213,0x534e4a);
        for(let j=0;j<=25;j++)box(.084+j*.172,.781,2.26,.032,1.131,.032,iron);
        for(const h of [.343,1.207])box(2.235,h,2.26,4.361,.048,.047,iron);
        obstacle(2.235,2.26,4.385,.174,1.353);
        post(.083,5.691,.139,.056,11.31,iron);
        local(w,-12,pi,()=>{
          for(const u of [1.214,4.355])for(const [j,y] of [2.584,6.283,9.91].entries())
            sash(u,y,j===2?1.433:1.982,(j===2?4:0)+(i+j)%4,false);
        });
        box(.296,13.363,-6,.82,2.843,1.924,0x865341,mat.brick);
        box(.296,14.795,-6,.875,.142,1.996,0x94877b);
        for(const z of [-6.674,-6.224,-5.776,-5.326]){
          post(.296,15.124,z,.147,.601,0x935442);
          post(.296,15.445,z,.167,.097,0x804236);
        }
      });
    }
    for(const [y,h,d] of [[.946,.328,.214],[5.063,.177,.327],[10.99,.255,.274],[11.211,.139,.585],[11.424,.274,.342],[11.637,.126,.505]])
      box(L/2,y,.064,L+.052,h,d,ivory);
    overhang(L/2,10.852,.182,L,.484);
    contact(L/2,.123,.064,L,1.862);
    const q=new T.Quaternion();
    for(const d of [-1,1]){
      q.setFromAxisAngle(new T.Vector3(1,0,0),d*Math.atan2(2.42,6));
      solid(cube,L/2,12.496,-6+3*d,L,.146,Math.hypot(6,2.42),slate,mat.paint,null,q);
      local(d<0?0:L,-6,d*pi/2,()=>{
        profile([[-6,11.289],[0,13.694],[6,11.289]],-.177,.185,0x795047);
      });
    }
    box(L/2,13.737,-6,L,.154,.231,0x605b57);
    for(const u of [2.61,25.89,48.84])lamp(L-u);
    local(L,-1.16,pi/2,()=>{
      box(0,3.22,.058,1.627,.337,.117,iron);
      face(0,3.22,.122,1.58,.293,api.tiles.street);
    });
  });
  m.finish('Chatham Street · 142–160',245);
  // The lower eastern row starts beside the end of the boundary wall.
  // Its south end provides depth beyond the edge of the walking area.
  const east=line([180.6,699.9],[175.2,767]),span=east.len/10;
  local(...east.xy(0,0),east.angle,()=>{
    for(let i=0;i<10;i++)local(i*span,0,0,()=>{
      const plaster=i===0||i===2||i===7;
      box(span/2,3.64,-4.54,span,7.48,9.08,plaster?0xdcd3bd:i%3?0x815044:0x6e453a,plaster?mat.paint:mat.brick);
      box(span/2,7.36,0,span,.22,.29,ivory);
      box(span/2,.68,0,span,.21,.17,ivory);
      post(.05,3.7,.144,.065,7.43,iron);
      for(const j of [-1,0,1]){
        const u=span/2+j*2.13;
        if(j!==0)sash(u,2.28,2.12,(i+j+4)%4,false);
        sash(u,5.793,2.04,(i+3+j)%4,false);
      }
      const u=span/2;
      box(u,1.81,.066,1.288,2.48,.16,iron);
      box(u,1.84,.164,1.104,2.297,.064,[0x334655,0x46292c,0x24332f][i%3]);
      box(u,1.54,.21,.286,.078,.032,0xba945d);
      solid(half,u,3.04,.091,1,1,1,iron);solid(trim,u,3.04,.201,1,1,1,ivory);
      for(let j=1;j<6;j++)rod(u,3.04,.167,u+.7*Math.cos(j*pi/6),3.04+.7*Math.sin(j*pi/6),.167,.021,ivory);
      for(let j=0;j<4;j++)box(u,.081*(j+1),1.32-j*.32,1.61,.162*(j+1),.328,0x9c9990);
      obstacle(u,.738,1.61,1.49,.65);
      for(const side of [-1,1]){
        const x=u+side*(span/4+.45),len=span/2-.92;
        for(const h of [.24,1.13])box(x,h,1.35,len,.065,.087,iron);
        for(let j=0;j<=13;j++)box(x+len*(j/13-.5),.697,1.35,.032,1.235,.039,iron);
        obstacle(x,1.35,len,.1,1.3);
      }
      box(.313,9.31,-4.57,.75,2.06,1.44,0x865443,mat.brick);
      for(const v of [-5,-4.58,-4.16])post(.312,10.61,v,.126,.565,0xa15e42);
    });
    for(const d of [-1,1]){
      const rot=new T.Quaternion().setFromAxisAngle(new T.Vector3(1,0,0),d*Math.atan2(2.02,4.54));
      solid(cube,east.len/2,8.37,-4.54+2.27*d,east.len,.14,4.996,slate,mat.paint,null,rot);
      local(d>0?east.len:0,-4.54,d*pi/2,()=>profile([[-4.54,7.31],[0,9.41],[4.54,7.31]],-.13,.136,0x87756a));
    }
  });
  m.finish('Chatham Street · east terrace',202);
}
