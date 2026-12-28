import {engineeringRanges} from './engineering-ranges.js';
import {laboratoryRoofs} from './laboratory-roofs.js';
import {exterior,line} from './exterior.js';
import {surfaces,atlas} from './surfaces.js';
import {whelan as W,arch} from './engineering-plan.js';
import {engineeringGroundworks} from './engineering-ground.js';

export function engineeringCourt(T,buildings){
  const materials=surfaces(T),{brick}=materials;
  const m=exterior(T,buildings,{...materials,...atlas(T)});
  const {box,slab,piece,rod,solid,profile,label,glass,obstacle,orient,local}=m;
  const red=0xb65338,brown=0x805446,clay=0x994331,rust=0x783629,slate=0x54585a,
    white=0xede9dd,lead=0x75797b,ink=0x25272a,steel=0x444d51,navy=0x1e3d6a;
  const world=()=>m.matrix.identity();
  function face(a,b){
    const f=line(a,b);orient(f);return f.len;
  }
  const roof=materials.canvas(512,512);
  roof.fillStyle='#424445';roof.fillRect(0,0,512,512);
  for(let j=0;j<32;j++)for(let i=-1;i<16;i++){
    const v=179+Math.round(27*Math.sin(i*19.35+j*4.81));
    roof.fillStyle='rgb('+[v,v+2,v+5]+')';
    roof.fillRect(32*i+(j%2)*16,16*j,31.2,15.3);
  }
  const tiles=new T.MeshLambertMaterial({map:materials.texture(roof),vertexColors:true});
  tiles.userData.uv=true;
  function pitch(a,b,c,d,tint=0x787d7f){
    const g=new T.BufferGeometry();
    const tri=[a,b,c,...(d?[a,c,d]:[])];
    // Winding depends on the eaves direction. Keep the top side visible.
    if((b[2]-a[2])*(c[0]-a[0])<(b[0]-a[0])*(c[2]-a[2]))tri.reverse();
    g.setAttribute('position',new T.Float32BufferAttribute(tri.flat(),3));
    const angle=Math.atan2(b[2]-a[2],b[0]-a[0]),s=Math.sin(angle),co=Math.cos(angle);
    g.setAttribute('uv',new T.Float32BufferAttribute(tri.flatMap(([x,y,z])=>
      [(x*co+z*s)/5.12,((z*co-x*s)*.86-y*.46)/5.12]),2));
    g.computeVertexNormals();
    solid(g,0,0,0,1,1,1,tint,tiles);
  }
  function hip(x,z,w,d,y,rise,end=Math.min(d*.45,w*.47)){
    const a=[x,y,z],b=[x+w,y,z],c=[x+w,y,z-d],e=[x,y,z-d],
      u=[x+end,y+rise,z-d*.5],v=[x+w-end,y+rise,z-d*.5];
    pitch(a,b,v,u);pitch(b,c,v);pitch(c,e,u,v);pitch(e,a,u);
    for(const [p,q] of [[a,u],[b,v],[c,v],[e,u],[u,v]])rod(...p,...q,.073,lead);
    box(x+w/2,y-.064,z-d/2,w,.164,d,ink);
  }
  function beam(a,b,z,w,d,color){
    const dx=b[0]-a[0],dy=b[1]-a[1];
    piece(a[0]+dx/2,a[1]+dy/2,z,Math.hypot(dx,dy)+.032,w,d,color,Math.atan2(dy,dx));
  }
  // A window is set inside its own return. Use narrow off-white painted
  // lights behind terracotta jambs, with a darker reveal below the head.
  function sash(x,y,z,w,h,cols=1,rows=2,trim=red,frame=white){
    box(x,y,z,w+.26,h+.29,.154,trim);
    box(x,y,z+.086,w+.055,h+.062,.036,0x292627);
    box(x,y,z+.115,w,h,.038,(Math.round(x*7+y)%3)?0x39464e:0x60717a);
    glass(x,y,z+.14,w,h,0xc3cbd0);
    for(let j=0;j<=cols;j++)box(x-w/2+w*j/cols,y,z+.171,.056,h+.07,.066,frame);
    for(let j=0;j<=rows;j++)box(x,y-h/2+h*(rows===2&&j===1?.63:j/rows),z+.172,w,.054,.062,frame);
    box(x,y-h/2-.082,z+.133,w+.29,.121,.31,clay);
  }
  function bay(x,y,z,w,h,n=3){
    sash(x,y,z,w,h,n,2);
    const l=[x-w*.5-.08,y+h*.5+.022],r=[x+w*.5+.08,l[1]],u=[x,l[1]+.19];
    beam(l,u,z+.12,.18,.19,clay);beam(u,r,z+.12,.18,.19,clay);
  }
  function lancet(x,y,w,r,z){
    const points=[];
    for(let j=-12;j<=12;j++){
      const t=j/12;
      points.push([x+Math.sign(t)*w*.5*(1-(1-Math.abs(t))**1.87),y+r*(1-Math.abs(t))]);
    }
    profile(points,z,.073,0x3d4f5a);
    for(let i=1;i<points.length;i++){
      const a=points[i-1],b=points[i];
      beam(a,b,z+.143,.123,.12,white);
      beam([a[0],a[1]+.175],[b[0],b[1]+.175],z+.076,.225,.273,red);
      if(i%2===0)beam([points[i-2][0],points[i-2][1]+.43],[b[0],b[1]+.43],z+.069,.099,.156,rust);
    }
    for(const t of [-.6,-.2,.2,.6]){
      const h=r*(1-Math.abs(t))**(1/1.87);
      box(x+t*w*.5,y+h/2,z+.13,.093,h,.117,white);
    }
    for(const t of [0,.29,.59])box(x,y+r*t,z+.153,w*(1-t**1.87),.094,.114,white);
  }
  function gable(x,y,w,h,z,d){
    const a=[x-w/2,y],b=[x,y+h],c=[x+w/2,y];
    // Recess the masonry under the slates. Keep both eaves seated.
    profile([a,[x,y+h-.06],c],z-d,d,brown);
    for(const s of [-1,1]){
      const e=s===1?c:a;
      beam(e,b,z,.15,.33,clay);
      const A=[...e,z],B=[...b,z];
      pitch(A,B,[...b,z-d],[...e,z-d]);
    }
    box(x,y+h-.78,z+.025,.22,.72,.064,ink);
    for(const s of [-1,1])box(x+s*.18,y+h-.78,z+.092,.115,.89,.17,red);
  }
  function fence(a,b,height=1.48){
    const w=face(a,b),n=Math.ceil(w/.154);
    for(let i=0;i<n;i++)box(w*i/n,height/2,0,i%9?.028:.064,height,.037,ink);
    for(const y of [.22,height-.2])box(w/2,y,0,w,.055,.062,ink);
    box(w/2,.077,0,w,.15,.24,slate);
    obstacle(w/2,0,w,.125,height);
  }
  const body=[...W.slice(0,11),...W.slice(13)],wing=W.slice(10,14);
  slab(body,14.4,14.55,brown);
  slab(wing,12.6,12.7,brown);
  for(let i=0;i<W.length;i++){
    const w=face(W[(i+1)%W.length],W[i]),h=i>=10&&i<=12?12.6:14.4;
    box(w/2,h/2,-.086,w,h,.193,brown,brick);
    if(i===0||i===1||i===14)continue;
    if(i!==12)for(const y of [.52,3.72,7.37,h-.29])box(w/2,y,.068,w+.067,.216,.178,clay);
    if(i>=2&&i<=8){
      // Faceted lecture theatre with a projecting glazed drum over its piers.
      const x=w/2;
      for(const s of [-1,1]){
        sash(x+s*w*.212,1.93,.082,w*.285,2.19);
        sash(x+s*w*.212,6.99,.085,w*.285,5.49,1,3);
      }
      box(x,10.71,.29,w,.31,.85,ink);
      sash(x,12.59,.502,w-.21,3.39,2,2,steel);
      box(x,14.43,.28,w+.11,.24,.91,lead);
      box(.04,7.45,.426,.57,14.9,1.01,brown,brick);
      profile([[-.29,14.89],[.04,15.51],[.37,14.89]],-.016,.974,clay);
      for(const y of [3.7,9.69])box(.04,y,.47,.62,.21,1.07,clay);
    }else if(i===12){
      // Five pairs of windows under a narrow slated eave. The upper
      // lights are much taller, capped with a short opening fanlight.
      const pitchX=w/5;
      box(w/2,6.24,.006,w,12.48,.093,0x745047,brick);
      for(let j=0;j<5;j++){
        const x=pitchX*(j+.5);
        for(const y of [1.89,5.43,9.61]){
          const height=y>8?3.81:2.32;
          for(const s of [-1,1]){
            const u=x+s*.693;
            sash(u,y,.099,1.016,height,1,2,clay);
            if(y>8)box(u,y-.644,.277,1.03,.055,.067,white);
            box(u,y+height*.5+.131,.2,1.244,.158,.108,red);
          }
          if(y<8)box(x,y+height*.5+.4,.094,.42,.132,.091,0x413832);
        }
        const a=x-pitchX/2+.084;
        box(a,6.17,.226,.103,12.29,.141,ink);
        for(let k=1;k<=7;k++)box(a,k*1.61,.223,.166,.072,.196,steel);
      }
      for(let j=0;j<61;j++)box((j+.5)*w/61,12.099,.144,.164,.212,.269,clay);
      box(w/2,12.293,.156,w,.196,.43,clay);
      box(w/2,12.463,.254,w,.126,.252,ink);
      pitch([0,12.52,.34],[w,12.52,.34],[w,13.73,-1.21],[0,13.73,-1.21]);
      box(w*.73,13.71,-1.86,1.43,1.83,1.13,brown,brick);
      box(w*.73,14.65,-1.86,1.54,.149,1.25,clay);
    }else if(i===13){
      const x=w/2;
      for(const [y,h] of [[1.68,1.96],[4.32,1.07],[7.14,1.57],[10.41,2.45]])bay(x,y,.082,2.12,h);
      gable(x,12.3,w,2.37,.17,3.01);
      box(x,14.76,.079,.144,.54,.18,clay);
    }else if(w>3){
      const count=Math.max(1,Math.round(w/3.37)),pitch=w/count;
      for(let j=0;j<count;j++){
        const x=pitch*(j+.5);
        for(const y of [1.98,5.54,9.76])for(const s of [-1,1])sash(x+s*pitch*.192,y,.076,pitch*.283,y>8?3.58:2.39,1,y>8?3:2);
        box(j*pitch,6.19,.15,.25,12.32,.45,brown,brick);
        if(j%2===0)box(j*pitch+.178,6.17,.38,.075,12.27,.12,ink);
      }
      box(w/2,h-.09,.17,w+.18,.21,.46,ink);
      for(let j=0;j<w-.1;j+=.34)box(j,h-.39,.18,.18,.3,.22,red);
    }
  }
  function front(w,back){
    const x=back?3.9:w-3.98,side=back?w-1.21:3.97,z=.416;
    box(w/2,7.21,-.06,w,14.42,.16,brown,brick);
    for(const y of [.77,3.7,7.41,11.14,12.32])box(w/2,y,.072,w,.21,.174,clay);
    box(x,7.34,.185,7.94,14.69,.473,brown,brick);
    gable(x,14.64,8,4.26,.447,5.42);
    lancet(x,12.16,5.53,4.27,.485);
    for(const s of [-1,1]){
      box(x+s*3.82,7.25,.431,.39,14.62,.54,brown,brick);
      for(const y of [3.69,7.42,11.21,13.55])box(x+s*3.82,y,.528,.48,.267,.56,red);
    }
    for(const y of [2.14,5.68,9.52]){
      const h=y>8?2.81:2.2;
      if(back&&y<3){
        for(const dx of [-2.4,0,2.4])sash(x+dx,y,z+.076,.96,h);
      }else{
        bay(x,y,z+.076,2.37,h);
        for(const s of [-1,1])sash(x+s*2.48,y,z+.071,.91,h);
      }
      if(back)sash(side,y,.088,1.02,h);
      else for(const dx of [-2.92,-.97,.97,2.92])sash(side+dx,y,.068,1.04,h);
    }
    box(back?side-.99:side,6.5,.217,.106,12.98,.137,ink);
    box(side,12.59,.13,back?2.46:7.97,.25,.63,ink);
    for(let j=0;j<(back?5:16);j++)box(side-(back?.94:3.55)+j*.47,12.36,.243,.18,.26,.3,clay);
    if(!back){
      sash(side,13.75,.122,3.97,1.39,5,1,lead);
      box(side,14.57,.124,4.64,.148,.53,white);
      label('W H E L A N   B U I L D I N G',x,7.33,.576,4.15,.24,0xe1bc7b);
    }
    for(let j=0;j<3;j++)box(x,3.51+j*3.8,.466,7.57,.143,.14,red);
  }
  front(face(W[2],W[1]),false);
  hip(-.5,.035,16.9,15.3,14.51,2.66,2.46);
  front(face(W[0],W[14]),true);
  for(let i=0;i<6;i++){
    const w=.23+i*.097;
    box(w/2,5.3-i*.17,.484,w,.143,.648,rust);
  }
  box(1.19,5.03,.748,.268,.144,.22,ink);
  box(1.19,4.959,.854,.197,.066,.061,white);
  // Garden-facing drain, sign and the white projecting window next
  // to the north entrance, tucked back under the glazed bridge.
  box(.29,6.32,.812,.091,12.58,.106,ink);
  rod(.29,3.88,.812,2.61,3.48,.812,.051,ink);
  box(2.61,1.74,.811,.103,3.48,.108,ink);
  for(const y of [.51,1.98,3.04])box(2.61,y,.798,.187,.082,.152,steel);
  box(.637,1.76,.742,.416,.63,.068,navy);
  box(.637,1.901,.781,.416,.318,.031,white);
  for(let i=0;i<3;i++)box(.637,1.676-i*.073,.785,.327,.021,.024,white);
  local(-.47,-.76,-.09,()=>{
    box(0,1.865,-.15,1.32,1.59,.46,white);
    box(0,.531,-.15,1.28,1.082,.47,brown,brick);
    sash(0,1.865,.089,1.13,1.27,3,2,white);
    for(const y of [1.077,2.666])box(0,y,.01,1.49,.087,.699,white);
    obstacle(0,-.056,1.33,.52,2.71);
  });
  world();
  // Hipped polygon roof, lantern and the five glazed sawtooth slopes
  // on the north range. Heights are estimated between the measured eaves.
  const centre=[-62.39,-29.53];
  function drum(x,z,y,h,r,R,n,col){
    solid(new T.CylinderGeometry(R,r,h,n).rotateY(Math.PI/n),x,y+h/2,z,1,1,1,col);
  }
  const outer=W.slice(2,10).concat([[-63.7,-39.24],[-54.4,-36.8],[-53.74,-28.8]]);
  const cone=(p,k,y)=>[centre[0]+k*(p[0]-centre[0]),y,centre[1]+k*(p[1]-centre[1])];
  for(let i=0;i<outer.length;i++){
    const p=outer[i],q=outer[(i+1)%outer.length];
    pitch(cone(p,1.073,14.55),cone(q,1.073,14.55),cone(q,.36,17.74),cone(p,.36,17.74));
    rod(...cone(p,1.073,14.56),...cone(p,.36,17.76),.071,lead);
  }
  drum(...centre,17.37,.69,3.92,3.76,10,steel);
  drum(...centre,18,1.63,3.81,.84,10,slate);
  drum(...centre,19.6,.27,.87,.8,10,lead);
  const n=face(W[12],W[11]),roofPane=new T.BoxGeometry();
  for(let i=0;i<5;i++){
    const z=-3.64*i;
    pitch([0,12.66,z],[n,12.66,z],[n,14.29,z-2.73],[0,14.29,z-2.73]);
    const theta=-Math.atan2(1.65,.93);
    const tilted=(x,w,d,h,col)=>solid(roofPane,x,h,z-3.18,w,.08,d,col,materials.paint,null,
      new T.Quaternion().setFromAxisAngle(new T.Vector3(1,0,0),theta));
    tilted(n*.5,n,1.89,13.47,0x647c8a);
    box(n/2,14.31,z-2.73,n,.113,.163,lead);
    for(let j=0;j<=14;j++)tilted(n*j/14,.077,1.96,13.58,white);
    for(const x of [.32,n-.32])box(x,13.44,z-1.83,.63,1.72,3.65,slate);
  }
  world();
  drum(-67,-39,14.45,3.84,1.86,1.86,8,brown);
  drum(-67,-39,18.26,.34,2,2,8,red);
  drum(-67,-39,18.6,3.87,2.1,.12,8,slate);
  rod(-67,22.4,-39,-67,23.26,-39,.054,lead);
  const rail=[[-40.85,-21.09],[-55.56,-19.96],[-60.41,-18.24],[-66.35,-18.99],[-70.27,-21.84],[-73.13,-25.31],[-73.89,-30.37],[-72.71,-34.12],[-73.09,-38.54]];
  for(let j=1;j<rail.length;j++)fence(rail[j-1],rail[j]);
  fence([-42.04,-38.93],[-51.42,-38.28],1.15);
  // Short return enclosing the light well behind the hedge. Leave
  // the opening on the stair-turret side of the passage unobstructed.
  fence([-42.04,-38.93],[-41.79,-41.19],1.15);
  world(); // fence() leaves its own wall frame active.
  const railRun=line([-42.04,-38.93],[-51.42,-38.28]);
  local(-42.04,-38.93,railRun.angle,()=>{
    for(let j=0;j<=7;j++){
      const u=j*railRun.len/7;
      m.post(u,.64,0,.044,1.28,ink);
      m.post(u,1.26,0,.069,.076,lead);
    }
  });
  // Stone band and narrow paired lights below the north roof finial.
  for(let i=0;i<8;i++)local(-67,-39,i*Math.PI/4,()=>{
    box(0,16.86,1.685,1.413,2.84,.106,brown,brick);
    sash(0,16.96,1.751,.749,1.28,2,1,clay,lead);
    box(0,17.97,1.735,1.49,.146,.201,red);
  });
  m.finish('Whelan Building · theatre and laboratories');

  // The original brick opening and the later glazed north link straddle
  // the same route. The doors are on opposing side walls within the vault.
  const span=face(...arch),mid=span/2,depth=13.54;
  obstacle(mid,-depth/2,span,depth,14.43,5.68);
  box(mid,10.09,-depth/2,span+.51,8.54,depth,0x765048,brick);
  box(mid,5.81,-depth/2,span+.2,.21,depth,steel);
  // The garden photograph looks through two nested pointed reveals.
  // The outer Quadrangle face is rounder. The upper link projects over
  // the garden side, so its glazing starts well ahead of the brickwork.
  const spring=3.06,half=1.82,run=depth-2.66;
  function portal(z,pointed){
    const curve=[];
    for(let j=-12;j<=12;j++){
      const t=Math.abs(j)/12;
      const u=pointed?1-(1-t)**1.86:Math.sin(t*Math.PI/2);
      const rise=pointed?2.13*(1-t):1.84*Math.cos(t*Math.PI/2);
      curve.push([mid+Math.sign(j)*half*u,spring+rise]);
    }
    profile([...curve,[mid+half,5.86],[mid-half,5.86]],z-.79,.79,0x604038);
    for(const [offset,w,d,tint] of [[.02,.14,.31,rust],[.155,.128,.24,red],[.28,.104,.159,clay]]){
      const rim=curve.map(([x,y])=>[x+(x-mid)*offset/half,y+(y-spring)*offset/half]);
      for(let j=1;j<rim.length;j++)beam(rim[j-1],rim[j],z+.061,w,d,tint);
      for(const side of [-1,1])box(mid+side*(half+offset),spring/2,z+.061,w,spring,d,tint);
    }
    for(const side of [-1,1]){
      box(mid+side*2.17,2.91,z-.41,.7,5.82,.82,brown,brick);
      box(mid+side*2.05,.32,z,.56,.64,.48,0x624b43);
      box(mid+side*2.05,.69,z,.58,.102,.49,clay);
      box(mid+side*2.05,spring,z,.57,.145,.43,clay);
    }
  }
  portal(0,false);
  // Return the mouldings inside the tunnel and line the soffit in brick.
  local(span,-run+.9,Math.PI,()=>portal(0,true));
  for(let j=0;j<4;j++){
    const z=-1.28-j*2.7;
    box(mid,5.594,z,.31,.09,.91,ink);
    box(mid,5.54,z,.254,.034,.849,white);
  }
  for(const side of [-1,1]){
    for(let i=0;i<10;i++){
      const point=t=>[mid+side*2.22*(1-(1-t)**1.86),5.64-2.17*t];
      beam(point(i/10),point((i+1)/10),-run*.5,.102,run-.1,0x56372f);
    }
  }
  local(span,-depth,Math.PI,()=>{
    portal(-2.66,true);
    for(const dz of [.14,-1.53,-2.45]){
      box(mid,5.58,dz,span+.12,.28,.18,ink);
      box(mid,5.559,dz+.096,span-.16,.136,.019,lead);
    }
    for(const y of [7.54,11.98]){
      sash(mid,y,.091,span-.21,2.99,8,1,ink,steel);
      box(mid,y-1.62,.15,span+.12,.19,.44,ink);
      box(mid,y-.43,.278,span-.2,.043,.057,0x365e50);
    }
    box(mid,5.86,.11,span+.14,.25,.38,lead);
  });
  // A cream-framed shallow oriel overlooks the south arch.
  box(mid,7.78,.194,2.86,2.31,.496,brown,brick);
  sash(mid,7.85,.467,2.32,1.816,3,2,clay,white);
  box(mid,6.69,.269,3.04,.169,.766,clay);
  box(mid,9.014,.288,3.11,.179,.757,lead);
  sash(mid,12.36,.111,3.4,1.92,4,1,lead);
  for(const y of [6.17,10.18,13.69])box(mid,y,.16,span,.17,.43,clay);
  hip(-.19,.31,span+.38,depth+.62,14.43,1.72,.6);
  for(const [x,z] of [[.84,.65],[span-.84,.65],[.91,-14.42],[span-.91,-14.42]]){
    m.post(x,.51,z,.084,1.02,steel);m.post(x,.87,z,.087,.09,white);
    obstacle(x,z,.18,.18,1.03);
  }
  // Copper replacement on the octagonal belfry.
  const z=-7.72;
  drum(mid,z,15.2,1.91,1.23,1.23,8,slate);
  drum(mid,z,17.11,1.72,1.17,1.09,8,ink);
  for(let i=0;i<6;i++)drum(mid,z,17.13+.28*i,.132,1.27-i*.016,1.2-i*.016,8,white);
  drum(mid,z,18.78,.21,1.43,1.25,8,0xb27354);
  drum(mid,z,18.99,6.89,1.25,.059,8,0x78ab9f);
  for(let i=0;i<8;i++){
    const a=(i+.5)*Math.PI/4,dx=Math.cos(a),dz=Math.sin(a);
    rod(mid+dx*1.24,17.14,z+dz*1.24,mid+dx*1.15,18.82,z+dz*1.15,.081,white);
    rod(mid+dx*1.26,18.96,z+dz*1.26,mid,25.99,z,.028,0x527970);
  }
  m.post(mid,26.41,z,.039,1.48,steel);
  m.post(mid,25.91,z,.118,.18,lead);
  function sideDoor(a,b,name,w,x){
    const width=face(a,b);
    box(width/2,2.84,-.054,width,5.68,.143,0x694235,brick);
    box(x,1.53,.058,w+1.23,3.04,.19,rust);
    box(x,1.47,.165,w+.88,2.94,.099,ink);
    for(const dx of [-w*.5,w*.5,w*.5+.36])box(x+dx,1.4,.259,.083,2.75,.122,steel);
    glass(x,1.31,.259,w-.074,2.37);
    glass(x+.5*w+.18,1.3,.226,.29,2.35);
    for(const y of [.18,1.06,2.47])box(x+.17,y,.28,w+.41,.105,.12,silverGrey);
    box(x+.25,1.18,.389,.039,.68,.079,white);
    box(x,2.93,.234,2.38,.43,.152,navy);
    label(name,x,2.94,.339,2.04,.213,white,false);
    box(x-1.49,1.56,.104,.69,1.01,.11,navy);
    label('University of Liverpool',x-1.49,1.87,.187,.61,.103,white,false);
    const words=name.split(' ');
    label(words.slice(0,-1).join(' '),x-1.49,1.59,.19,.56,.124,white,false);
    label('Building',x-1.49,1.433,.19,.42,.12,white,false);
    box(x-1.49,1.282,.183,.52,.014,.016,white);
    box(x+1.81,1.48,.142,1.1,1.5,.129,steel);
    box(x+1.81,1.48,.22,.98,1.38,.089,0xd5d2c6);
    for(let i=0;i<5;i++)box(x+1.81,1.85-i*.17,.28,.74,.044,.021,lead);
  }
  const silverGrey=0xb4b6b4;
  sideDoor(W[1],W[0],'Whelan Building',.79,6.94);
  sideDoor([-36.9,-36],arch[1],'Thompson Yates Building',.82,6.37);
  const tw=face(arch[1],[-.6,-25.9]);
  // The wide first gable is distinct from the two narrower dormers.
  const x=tw/18+1.06;
  box(x,8.41,.68,6.19,7.83,.46,brown,brick);
  gable(x,12.24,6.26,3.94,.93,3.3);
  for(const dx of [-.76,0,.76])bay(x+dx,13.28,1.02,.37,dx===0?1.58:1.1,1);
  for(const dx of [-1.38,1.38]){
    sash(x+dx,3.01,.98,2.17,4.18,2,3,red,white);
    sash(x+dx,9.19,.98,2.17,3.74,2,2,red,white);
  }
  box(x,6.42,.956,4.89,1.67,.35,clay);
  for(let j=-3;j<=3;j++){
    const u=x+j*.648;
    m.ellipse(u,6.54,.1+1.05,.25,.35,0xd47b51);
    box(u,6.19,1.146,.094,.44,.109,red);
  }
  for(const y of [5.39,7.38,11.47,12.08])box(x,y,.986,5.69,.176,.367,red);
  for(const s of [-1,1])box(x+s*2.81,6.09,.64,.47,12.18,.976,brown,brick);
  box(x+2.46,1.79,1.193,.55,.89,.15,navy);
  label('School of',x+2.46,1.91,1.289,.46,.113,white,false);
  label('Health Sciences',x+2.46,1.75,1.289,.48,.104,white,false);
  fence([-35.46,-20.95],[-14.62,-22.81],1.39);
  // The round stair bay on the north side of Thompson Yates has
  // staggered single lights following the rise of the stairs.
  world();
  drum(-34.79,-38.15,0,13.42,2.46,2.46,12,brown);
  drum(-34.79,-38.15,13.42,.39,2.54,2.54,12,clay);
  // The stair turret has a rounded slate cap, unlike the tall spire
  // over the link. Stack short frustums to keep its eaves circular.
  for(let k=0;k<7;k++){
    const r=i=>2.56*Math.cos(i*Math.PI/14);
    const h=i=>1.32*Math.sin(i*Math.PI/14);
    drum(-34.79,-38.15,13.81+h(k),h(k+1)-h(k),r(k),r(k+1),20,slate);
  }
  for(let j=0;j<=3;j++){
    local(-34.79,-38.15,-Math.PI/2-j*Math.PI/6,()=>{
      box(0,6.71,2.33,1.274,13.42,.127,brown,brick);
      box(-.603,6.71,2.43,.152,13.42,.21,clay);
      for(let k=0;k<4;k++){
        const y=1.35+k*3.24+j*.313;
        sash(0,y,2.445,.633,1.534,1,1,clay,steel);
        const arc=Array.from({length:11},(_,i)=>[.369*Math.cos(i*Math.PI/10),y+.762+.405*Math.sin(i*Math.PI/10)]);
        profile(arc,2.573,.084,0x42515a);
        for(let i=1;i<arc.length;i++)beam(arc[i-1],arc[i],2.649,.127,.163,clay);
        box(0,y-.898,2.581,.948,.123,.189,red);
      }
    });
  }
  m.finish('Whelan arch · Thompson Yates and glazed link');
  world();
  engineeringRanges(m,brick,{sash,hip,pitch,gable,fence});
  engineeringGroundworks(T,buildings,m,materials);
  laboratoryRoofs(T,m,materials,{pitch});
  return m.root;
}
