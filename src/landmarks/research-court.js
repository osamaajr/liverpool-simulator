import {plazaLevel} from './research-plan.js';
import {line} from './exterior.js';
import {rossDoor,duncanDoor} from './life-plan.js';
import {reflectPanes} from './glazing.js';

const silver=0xbfc5c9,trim=0xd8dddf,coal=0x343d47,blue=0x1f4382,pi=Math.PI;
const rossScreen=[[264.8,-101.05],[236.46,-104.36],[239.16,-132.3],[267.04,-129.1]];
const duncanScreen=[[212,-130],[224.8,-110.7],[221.53,-108.58],[213.35,-96.29],
  [166.44,-166.39],[174.15,-170.66],[207.69,-157.26]];

// Narrow vertical windows, with the shadow box behind the bottom pane.
// These use the existing environment capture, with a lighter coat than the
// tinted glazing on the older labs across the car park.
function panes(T,m){
  const {mat,solid}=m,ctx=mat.canvas(1024,1024),sheet=new T.PlaneGeometry();
  const fill=(x,y,w,h,c)=>{ctx.fillStyle=c;ctx.fillRect(x,y,w,h)};
  for(let j=0;j<8;j++){
    const x=j%4*256,y=(j>>2)*512;
    const gradient=ctx.createLinearGradient(x,y,x+45,y+512);
    gradient.addColorStop(0,'#597f9a');gradient.addColorStop(.4,'#91b1c0');
    gradient.addColorStop(.99,'#355567');
    fill(x,y,256,512,gradient);
    if(j%2)fill(x,y,256,512,'#162f4577');
    if(j===3||j===5){
      fill(x,y,256,131,'#bfc9cb55');
      for(let k=2;k<131;k+=6)fill(x,y+k,256,2,'#dae2e55f');
    }else if(j!==1)fill(x+28+j*5,y+44+(j%4)*12,101,5,'#fff5ceae');
    fill(x+16,y,8,512,'#c0e5f61a');
    if(j<6){
      fill(x,y+329,256,183,'#405a74b3');
      fill(x,y+329,256,4,'#b7c7ce');fill(x,y+333,256,3,'#172e39');
    }else fill(x,y,256,512,'#43919b24');
    fill(x,y,256,4,'#222e37');fill(x,y+508,256,4,'#293844');
    fill(x,y,6,512,'#324655');fill(x+250,y,6,512,'#c5d0d3');
  }
  const glass=new T.MeshLambertMaterial({map:mat.texture(ctx)});
  reflectPanes(glass,[[0,0,1024,1024]],.118,2.5);
  return (j,x,y,z,w,h)=>solid(sheet,x,y,z,w,h,1,0xffffff,glass,
    [(j%4*256+1)/1024,1-((j>>2)*512+511)/1024,254/1024,510/1024]);
}

export function researchCourt(T,buildings,m){
  const {matrix,mat,box,slab,walls,face,local,post,finish}=m;
  const pane=panes(T,m);
  // Apex uses two directions of rainscreen. Horizontal glazed ceramic
  // courses wrap the three projecting volumes, vertical strips turn the
  // corner onto the raised terrace.
  function cladding(vertical){
    const g=mat.canvas(512,1024),cols=vertical?26:4,rows=vertical?4:42;
    const colours=vertical?['#c1b59f','#cfc5b3','#b1a38f','#ded6c5','#d8ceba','#bfb19b']:
      ['#c3bcb1','#d2cbc0','#cccac5','#b1ada7','#e2dcd0','#d1cdc7'];
    g.fillStyle='#686664';g.fillRect(0,0,512,1024);
    for(let j=0;j<cols;j++)for(let i=0;i<rows;i++){
      const v=vertical?j*5+Math.floor(j/3)+Math.floor(i/3):i*7+Math.floor(j/2)+Math.floor(i/5);
      g.fillStyle=colours[v%6];
      const w=512/cols,h=1024/rows;
      g.fillRect(j*w+.45,i*h+.74,w-.74,h-1.14);
      g.fillStyle='#ffffff44';g.fillRect(j*w+1,i*h+1,vertical?1.6:w-2,vertical?h-2:1.35);
    }
    const surface=new T.MeshLambertMaterial({map:mat.texture(g),vertexColors:true});
    surface.userData.tileSize=vertical?[7.25,14.82]:[6.12,10.37];
    return surface;
  }
  const upright=cladding(true),courses=cladding(false);
  const logo=(x,y,z,w)=>m.solid(new T.PlaneGeometry(),x,y,z,w,w*.244,1,0x39393c,mat.campus.decals,mat.campus.art.brand);
  function glazed(w,b,h){
    const nx=Math.ceil(w/1.54),ny=Math.max(1,Math.round((h-b)/3.88));
    for(let j=0;j<nx;j++){
      for(let i=0;i<ny;i++)pane(6+(i+j)%2,(j+.5)*w/nx,b+(i+.5)*(h-b)/ny,.054,w/nx-.03,(h-b)/ny-.04);
      box(j*w/nx,(b+h)/2,.106,.046,h-b,.109,trim);
    }
    for(let i=0;i<=ny;i++)box(w/2,b+i*(h-b)/ny,.092,w,.049,.124,silver);
  }
  function labs(id,ross,door,h,screen,top){
    const record=buildings.records.find(b=>b.id===id);
    const r=record.rings[0];
    // The survey follows the ground-floor plinth, omitting the dog-leg
    // and pointed upper storeys towards Pembroke Place.
    const body=ross?[r[0],r[1],r[2],...r.slice(4)]:
      [...r.slice(0,17),[157.42,-181.33],[153.72,-188.93],r[18]];
    const pad=buildings.heightAt(...door.xy(0,.6));
    matrix.makeTranslation(0,pad,0);
    // Only the striped portico reaches the outer vertex at the Ross entrance.
    // Keep the lower roof walkable separately from the plant enclosure.
    // The ground-floor line runs behind all three projections.
    const baseRing=ross?body:[...body.slice(0,18),[155.98,-184.74],[159.31,-186.51],r[18]]
      .filter((p,i)=>![5,6,9,10,13,14].includes(i));
    record.rings[0]=baseRing;
    const soffit=5.55;
    if(!ross){
      slab(baseRing,soffit,soffit+3,0xbfbfb8);
      const lip=[body[17],body[18],baseRing.at(-2),baseRing.at(-3)];
      buildings.grid.add({rings:[lip],base:pad+soffit,top:pad+h},153.7,-189,159.4,-181.3);
      // The recessed glazed lobby runs behind the silver blade.
      walls(baseRing,(w,i)=>{
        if(i<baseRing.length-5||i===baseRing.length-1)return;
        const cut=i===baseRing.length-2;
        const len=cut?6.2:w;
        local(w-len,0,0,()=>{
          box(len/2,1.94,.079,len,7.183,.167,0xdadbd9);
          const lights=Math.max(2,Math.round(len/1.33));
          for(let k=0;k<lights;k++){
            const u=(k+.5)*len/lights;
            if(i===baseRing.length-4||i===baseRing.length-5){
              pane(6+k%2,u,2.16,.178,len/lights-.05,4.112);
              box(u,2.15,.204,len/lights,.061,.064,silver);
            }
            box(k*len/lights,1.93,.186,.034,7.178,.051,0x92999c);
          }
          for(let j=0;j<5;j++)box(len/2,-.27+j*1.37,.171,len,.022,.043,0x949d9f);
        });
      });
      for(let k=0;k<3;k++)post(155.96+k*.523,soffit-.021,-185.1-k*.211,.134,.066,0xfff5d7);
      for(const i of [4,8,12]){
        const wing=r.slice(i,i+4),f=line(wing[3],wing[0]);
        buildings.grid.add({rings:[wing],base:pad+soffit,top:pad+h},
          Math.min(...wing.map(p=>p[0])),Math.min(...wing.map(p=>p[1])),
          Math.max(...wing.map(p=>p[0])),Math.max(...wing.map(p=>p[1])));
        local(...wing[3],f.angle,()=>{
          glazed(f.len,1.28,soffit);
          box(f.len/2,.558,.075,f.len,1.44,.187,0x999c9e);
          for(let j=0;j<4;j++)post(f.len*(j+.5)/4,soffit-.052,1.97,.132,.067,0xe9dfc7);
        });
      }
    }
    record.top=pad+h;
    buildings.grid.add({rings:[screen],base:pad+h-.1,top:pad+top},
      Math.min(...screen.map(p=>p[0])),Math.min(...screen.map(p=>p[1])),
      Math.max(...screen.map(p=>p[0])),Math.max(...screen.map(p=>p[1])));
    slab(body,h,ross?h+2:h-soffit,0x59616a);
    // Green roof around the Duncan plant deck and a recessed gravel
    // service margin behind the parapet at Ross.
    const terrace=ross?[[239.99,-150.49],[268.84,-139.73],[267.84,-129.9],[238.96,-133.23]]:
      [[155.21,-187.53],[215.32,-161.19],[217.05,-137.64],[206.89,-156.14],[159.84,-175.11],[155.25,-179.04],[158.33,-181.12]];
    slab(terrace,h+.042,.049,ross?0x818387:0x8a8854);
    walls(body,w=>box(w/2,h+.11,-.068,w+.04,.23,.19,0xc4c6c3));
    const metal=[0xc1c7cb,0xe2e3e2,0xd2d5d7,0xf1f0ee,0xb1b8c0,0xdadcd9];
    walls(body,(w,i)=>{
      const count=Math.max(1,Math.round(w/(ross?1.35:1.54))),pitch=w/count;
      if(!ross&&i>=4&&i<=14&&i!==7&&i!==11){
        box(w/2,(h+soffit)/2,.069,w+.066,h-soffit,.164,0xffffff,courses);
        box(w/2,soffit,.06,w+.075,.081,.225,0x545354);
        box(w/2,h,.049,w+.077,.093,.22,0x898888);
        return;
      }
      if(!ross&&(i===16||i===17||i===18)){
        const blade=i===17,returnWall=i===16,n=returnWall?3:blade?7:count;
        const pitch=w/n;
        for(let j=0;j<n;j++){
          const x=pitch*(j+.5),name=blade&&j===3;
          const glazed=returnWall||blade&&(j===1||j===2||j===5)||i===18&&(j%5===0||j%5===1);
          const low=i===18&&x<w-11?-1.47:soffit;
          const levels=low<0?5:4;
          for(let k=0;k<levels;k++){
            const dy=(h-1.49-low)/levels,y=low+(k+.5)*dy;
            if(glazed){
              pane(6+(j+k)%2,x,y,.102,pitch-.032,dy-.035);
              box(x,y+.157,.143,pitch,.041,.054,silver);
              box(x,y-dy*.5,.14,pitch,.061,.057,trim);
            }else{
              box(x,y,.063,pitch-.019,dy-.019,.159,name?0xdededa:metal[(j*3+Math.floor(j/6)+k%2)%6]);
            }
          }
          box(x,h-.739,.063,pitch-.02,1.479,.152,metal[(j+2)%6]);
          box(j*pitch,(h+low)/2,.143,.035,h-low,.065,0x9fa9ad);
          if(name){
            const c=mat.canvas(96,1536);
            c.fillStyle='#48515b';c.font='bold 41px Arial';c.textAlign='center';
            for(const [k,ch] of Array.from('WILLIAM HENRY DUNCAN BUILDING').entries())
              c.fillText(ch,48,55+k*51);
            m.solid(new T.PlaneGeometry(),x,12.66,.177,.618,12.484,1,0xffffff,
              new T.MeshLambertMaterial({map:mat.texture(c),alphaTest:.22}),m.full);
          }
        }
        box(w/2,soffit,.108,w+.028,.101,.161,0x929a9c);
        return;
      }
      box(w/2,.05,.043,w+.03,.49,.108,coal);
      box(w/2,h,.032,w+.08,.107,.284,silver);
      if(!ross&&(i===2||i===3)){
        const glassWidth=i===3?5.27:0;
        if(glassWidth)glazed(glassWidth,.23,h);
        const span=w-glassWidth;
        box(glassWidth+span/2,h/2,.066,span,h,.161,0xffffff,upright);
        box(glassWidth+span/2,.534,.1,span,1.236,.23,0x747574);
        for(const [x,y,H] of (i===2?[[2.25,6.5,3.1],[11.79,4.76,3.13],[12.09,14.32,1.41]]:
          [[6.62,4.712,3.68],[7.06,12.22,1.357],[11.72,6,3.71]])){
          box(x,y,.156,.526,H+.098,.053,coal);
          face(x,y,.186,.482,H,mat.art.grille);
        }
        if(i===2){
          logo(6.03,h-3.46,.189,6.28);
          box(8.05,2.464,.173,2.45,2.73,.116,0x605d5a);
          for(const d of [-1,1]){
            box(8.05+d*.586,2.459,.246,1.148,2.621,.079,0x888685);
            box(8.05+d*.126,2.36,.313,.04,.498,.057,silver);
            post(8.05+d*1.36,3.72,.249,.125,.217,0xfff9d9);
          }
          box(8.05,3.891,.274,2.663,.108,.326,trim);
        }
        return;
      }
      if(ross&&(i===0||i===1)){
        // Long uninterrupted silver panels with small punched lights,
        // paired grid windows above the south loading doors.
        for(let j=0;j<count;j++){
          const x=(j+.5)*pitch;
          for(let k=0;k<4;k++){
            const a=k*h/4,b=(k+1)*h/4;
            box(x,(a+b)/2,.066,pitch-.022,b-a-.024,.166,metal[(j*5+Math.floor(j/4)+k%2)%6]);
          }
          if(j%5===2||j%7===1){
            pane(3,x,10.194,.158,pitch-.201,2.073);
            box(x,9.14,.189,pitch-.123,.064,.108,trim);
          }
          if(i===1&&j%3===0)pane(7,x,5.044,.164,pitch-.12,4.476);
        }
        if(i===0){
          for(const start of [6.75,12.92])local(start,.134,0,()=>glazed(4.57,4.89,11.16));
          box(8.991,1.541,.229,4.625,3.237,.121,coal);
          face(8.99,1.383,.301,4.09,2.79,mat.art.grille);
          box(w/2,.42,.19,w,.829,.134,0xa8abad);
        }
        return;
      }
      for(let j=0;j<count;j++){
        const x=(j+.5)*pitch,key=i*7+j;
        const atrium=!ross&&i===0&&x>w-8.6;
        const corner=!ross&&i===15&&x<10.18;
        const glazed=atrium||corner&&j<5||(ross?[1,0,1,1,0,1,0,0,1][key%9]:
          [0,1,0,0,1,1,0,1,0,1,1,0,0][key%13]);
        const depth=.105+.027*((key*5)%3);
        for(let level=0;level<4;level++){
          const a=.24+(level?4.82+(level-1)*(h-6.65)/3:0);
          const b=5.06+level*(h-6.65)/3;
          const y=(a+b)/2;
          if(glazed){
            pane(atrium?6+((key+level)%2):(key*13+level*5)%6,x,y,.056,pitch-.027,b-a-.026);
            if(atrium)box(x,b,.079,pitch,.044,.107,coal);
          }else{
            box(x,y,depth*.5,pitch-.027,b-a-.021,depth,
              metal[(key*11+level*5+Math.floor(j/4))%6]);
          }
        }
        box(x,h-.804,depth*.5,pitch-.027,1.553,depth,metal[(key+3)%6]);
        if(glazed)box(j*pitch,h*.494,.076,.045,h*.966,.125,atrium?coal:silver);
        if(corner){
          // Exposed lower plinth on the descent to the Crown Street fork.
          const f=line(r[i+1],r[i]),level=buildings.heightAt(...f.xy(x,.26))-pad;
          box(x,level/2+.08,.168,pitch-.017,.32-level,.14,0x62676a);
          box(x,.229,.198,pitch,.081,.154,trim);
          if(glazed&&level<-.63){
            pane(6,x,(level+.34)/2,.247,pitch-.064,-level-.13);
            box(x-pitch/2,level/2,.258,.049,.41-level,.083,silver);
          }
        }
      }
    });
    // Approximate EA DSM plateaux. The taller flue groups anchor the
    // setback screen to the roof rather than to each individual facade.
    slab(screen,top,top-h+.04,0x868d92);
    walls(screen,w=>{
      const count=Math.ceil(w/4.8);
      for(let i=0;i<count;i++){
        const width=w/count;
        box((i+.5)*width,(top+h)/2,.031,width-.048,top-h-.15,.131,0xadb4ba);
        if(ross&&i===0)face(width*.556,(top+h)/2,.142,width*.75,top-h-1,mat.art.grille);
        box(i*width,(top+h)/2,.055,.105,top-h,.17,0x858e96);
      }
      for(let y=h+.22;y<top;y+=.156)box(w/2,y,.112,w,.059,.052,0x858d94);
      for(const y of [top,h+.13])box(w/2,y,0,w+.14,.153,.25,silver);
    });
    const stacks=ross?[[244,-129,3.2],[252,-129,2.34]]:[[198,-130,5.36],[210,-113,8.24]];
    for(const [x,z,height] of stacks)local(x,z,ross?-.113:.97,()=>{
      box(0,top+.5,0,3.27,1,2.24,silver);
      for(let j=-1;j<=1;j++){
        post(j,top+height/2,0,.338,height,0xb6b8b6);
        for(const y of [height*.47,height-.46,height-.07])post(j,top+y,0,.365,.104,coal);
        post(j,top+height+.007,0,.278,.019,0x3c4145);
      }
    });
    if(ross){
      local(250.9,-116.42,-.113,()=>{
        for(const x of [-12.4,12.4]){
          for(const z of [-7.5,-2.5,2.5,7.5])m.cooler(x,z,top,1.48,4.33,.87);
          box(x*.87,top+.41,0,1.12,.82,20,0xb4b8b8);
        }
        for(let j=-3;j<=3;j++)box(j*2.83,top+.035,0,.079,.07,23.8,0xbabfbe);
      });
      for(let i=0;i<3;i++)local(242.36+9.17*i,-136.56+i*1.056,-.114,()=>m.cooler(0,0,h+.03,2.83,3.94,1.2));
    }else local(198,-135,.59,()=>{
      for(let j=-3;j<=4;j++){
        m.cooler(8.39,j*5,top,2.73,4.15,1.01);
        box(5.24,top+.39,j*5,1.18,.78,4.96,silver);
      }
    });
    if(!ross){
      const duct=line([164.56,-176.35],[208.24,-158.68]);
      local(...duct.xy(0,0),duct.angle,()=>{
        for(let j=0;j<7;j++)m.cooler(3.65+6.25*j,-.9,h+.082,4.38,2.04,1.18);
        for(const d of [-2.34,-2.68])box(22.43,h+.46,d,43.99,.291,.248,silver);
      });
    }
    // Keep the upper floors on their surveyed roof datum. Only the
    // entrance and its collision boxes sit on the raised plaza.
    const landing=plazaLevel(buildings.heightAt,...door.xy(0,.6));
    matrix.makeTranslation(0,landing,0);
    local(...door.xy(0,0),door.angle,()=>entrance(m,pane,ross,landing));
    finish(ross?'Ronald Ross · laboratories and tiled entrance':'William Henry Duncan · curtain wall and risers');
  }
  labs('w420089761',false,duncanDoor,20.1,duncanScreen,25.64);
  labs('w250004872',true,rossDoor,21.05,rossScreen,26.59);
  matrix.identity();
}

function entrance(m,pane,ross,pad){
  const {box,local,post,arc,obstacle,label,glass}=m;
  const side=ross?-1:1;
  if(ross){
    box(0,2.32,-1.53,10.91,5.15,3.08,coal);
    obstacle(0,-1.535,10.91,3.07,pad+4.97,pad-.25);
    box(0,4.931,-1.5,11.03,.125,3.21,silver);
    const colours=[0x6c7175,0xbabab8,0x969697,0x767879,0xc4c5c5,0x9e9d9b,0xd0d0ce];
    function tiles(len,count,front){
      for(let i=0;i<count;i++)for(let k=0;k<10;k++){
        const w=len/count,x=(i+.5)*w-len/2;
        if(front&&Math.abs(x)<2.21&&k<7)continue;
        box(x,.244+k*.49,.063,w-.012,.481,.109,colours[(i*4+k*2+Math.floor(i/2))%7]);
      }
    }
    tiles(10.92,7,true);
    // Flush metal head, with a narrow transom between the jambs.
    box(0,3.417,.124,4.736,.084,.169,coal);
    for(const s of [-1,1]){
      box(s*2.34,1.71,.126,.071,3.42,.148,silver);
      box(s*2.63,1.511,.136,.257,.216,.03,blue);
      box(s*2.63,1.512,.153,.068,.121,.009,trim);
    }
    for(const s of [-1,1])local(5.455*s,-1.53,s*pi/2,()=>tiles(3.06,2,false));
  }else{
    box(0,3.25,1,7.54,.23,2.08,0x2b4879);
    box(0,3.37,2.05,7.76,.67,.18,blue);
    label('WILLIAM HENRY DUNCAN BUILDING',0,3.385,2.161,7.07,.407);
    for(const s of [-1,1]){
      box(3.78*s,3.37,1.08,.171,.67,2.08,blue);
      if(s<0){
        box(-3.67,1.82,1.033,.362,3.09,2.068,blue);
        for(const z of [.35,1.77])post(-3.67,.15,z,.078,.29,silver);
        obstacle(-3.67,1.033,.362,2.068,pad+3.35,pad);
      }
      for(const x of [1.42,2.74])post(s*x,3.122,1.43,.091,.048,0xfff1cc);
    }
  }
  const front=ross?.17:.25;
  box(0,1.7,front,4.69,3.42,.065,coal);
  for(let j=-2;j<=2;j++)pane(6,j*.93,1.71,front+.04,.887,3.327);
  box(0,2.58,front+.082,4.66,.078,.093,silver);
  // Curved fixed glass and three vanes under a stainless drum head.
  local(-side*.49,front+.067,0,()=>{
    post(0,.075,0,1.379,.088,coal);
    post(0,2.65,0,1.406,.385,silver);
    post(0,2.453,0,1.397,.045,coal);
    post(0,1.32,0,.073,2.62,trim);
    for(const s of [-1,1])local(0,0,s*1.105,()=>{
      arc(0,0,1.35,.51,.1,2.49,.021,0x8caeb6,m.mat.panes);
      for(const y of [.15,2.424])arc(0,0,1.38,.525,y-.066,y+.066,.055,trim);
      post(-s*.656,1.295,1.18,.034,2.37,trim);
    });
    for(let j=0;j<3;j++)local(0,0,.25+j*2*pi/3,()=>{
      glass(.665,1.28,0,1.29,2.26,0xc1dce2);
      box(1.287,1.28,0,.057,2.29,.073,silver);
      for(const y of [.17,1.06,2.38])box(.667,y,0,1.29,.067,.066,silver);
    });
    obstacle(0,.58,2.7,1.36,pad+2.89,pad);
  });
  local(side*1.506,front+.156,0,()=>{
    for(const s of [-1,1])box(s*.468,1.31,0,.077,2.49,.094,silver);
    for(const y of [.16,2.48])box(0,y,0,.89,.123,.092,silver);
    box(.303*side,1.118,.07,.043,.642,.066,trim);
    for(const y of [1.05,1.55])for(let i=-3;i<=3;i++)box(i*.105,y,0,.042,.044,.014,trim);
    box(side*.64,1.086,.053,.147,.266,.107,coal);
    for(const [y,c] of [[1.04,0x8dc28d],[1.14,silver]])box(side*.64,y,.118,.091,.052,.023,c);
    obstacle(0,0,1.43,.123,pad+2.57,pad);
  });
  // Separate intercom pedestal alongside the accessible leaf.
  post(side*2.044,.641,1.014,.096,1.28,silver);
  box(side*2.044,1.104,1.104,.128,.246,.046,coal);
  box(side*2.044,1.143,1.13,.079,.034,.011,0x8ccec0);
  obstacle(side*2.044,1.014,.196,.196,pad+1.29,pad);
  post(-side*2.91,.395,.633,.272,.724,0x1e5044);
  post(-side*2.91,.785,.633,.293,.129,0x317362);
  obstacle(-side*2.91,.633,.57,.57,pad+.85,pad);
}
