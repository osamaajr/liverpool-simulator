import {eastSpan} from './rendall-plan.js';

const pi=Math.PI,ink=0x26282c,trim=0x53575c,teal=0x689e94,precast=0xdad9d2,stone=0xbebbb0;
export function rendallBuilding(T,m,mat,{sign}){
  const {box,local,obstacle,glass,contact,overhang,post,rod,solid,piece}=m;
  const wall=(x,z,w,d)=>box(x,1.79,z,w,3.62,d,0x835349,mat.brick);
  const W=40.4,L=48.35;
  // The top storey bridges the eastern passage. Both ends climb
  // towards the high clerestories of the two long, shallow roof slopes.
  const roof=v=>8.21+.119*Math.max(0,15.85-v,v-34.05);
  function roofRun(a,b){
    const h=roof(a),H=roof(b),v=(a+b)/2;
    const slab=new T.BoxGeometry(),q=new T.Quaternion().setFromAxisAngle(new T.Vector3(1,0,0),-Math.atan2(H-h,b-a));
    solid(slab,20.2,(H+h)/2-.381,v,40.29,.18,Math.hypot(b-a,h-H),0xb2b1ac,mat.paint,null,q);
    for(let j=0;j<119;j++)solid(slab,.145+j*.34,(H+h)/2-.277,v,.038,.028,Math.hypot(b-a,h-H),0xd6d3c9,mat.paint,null,q);
  }
  roofRun(0,15.85);roofRun(34.05,L);
  box(6.31,8.026,24.95,12.63,.193,18.21,0x767574);
  box(37.29,8.026,24.95,6.21,.193,18.21,0x696e68);
  for(const x of [3.84,9.26]){
    box(x,8.327,19.53,2.21,.53,1.94,0xaaa79f);
    box(x,8.621,19.53,2.38,.11,2.05,0xd3d2cc);
  }
  for(const s of [-1,1]){
    const v=s<0?0:L;
    local(s<0?W:0,v,s<0?pi:0,()=>{
      wall(W/2,-.24,W,.48);
      box(W/2,3.49,-.011,W,.22,.22,ink);
      box(W/2,5.99,-.14,W,4.64,.27,0x686968);
      for(let j=0;j<51;j++){
        box((j+.5)*W/51,5.951,.08,W/51-.029,4.57,.36,precast);
      }
      const H=roof(v);
      box(W/2,(H+8.19)/2,-.047,W,H-8.19,.225,trim);
      for(let j=0;j<29;j++){
        const x=(j+.5)*W/29;
        glass(x,(H+8.2)/2-.02,.117,.957*W/29,H-8.67,0x99afb8);
        box(x-W/58,(H+8.19)/2,.119,.044,H-8.32,.072,ink);
      }
      box(W/2,H-.104,.076,W+.19,.26,.46,precast);
      box(W/2,8.285,.081,W,.164,.42,precast);
      for(const x of [1.42,19.51,38.23]){
        post(x,1.744,.148,.065,3.48,0x373334);
        box(x+.46,2.881,.028,.432,.192,.139,ink);
      }
      contact(W/2,.064,0,W,.58);
    });
  }
  // The irregular open lattice at either end is backed by narrow
  // panels of blue, ruby and clear glass. Solid flutes span the centre.
  function screen(east){
    const h=x=>roof(east?L-x:x);
    box(L/2,3.51,-.076,L,.26,.701,trim);
    box(L/2,3.82,-.05,L,.376,.72,precast);
    for(const [a,b,open] of [[0,6.95,false],[6.95,15.75,true],[15.75,33.52,false],[33.52,42.13,true],[42.13,L,false]]){
      const w=b-a,n=open?6:Math.round(w/.767),step=w/n;
      for(let j=0;j<n;j++){
        const x=a+(j+.5)*step,H=h(x),top=H-.788,l=top-3.96,y=(top+3.96)/2;
        box(x,(H+3.74)/2,-.228,step+.009,H-3.74,.248,open?ink:0x898b8b);
        piece(x,H-.432,.048,step+.042,.922,.59,precast,Math.atan2(h(x+step/2)-h(x-step/2),step));
        if(!open){
          box(x,y,.09,step-.037,l+.084,.399,j%3?0xd6d7d6:0xd1d2d1);
          continue;
        }
        for(const [k,r] of [[0,-.423],[1,.154]]){
          const u=x+step*r;
          box(u,y,.09,(k?.263:.187)*step,l+.11,.393,precast);
          for(let t=0;t<3;t++){
            const v=3.99+(t+.5)*l/3;
            box(u+.246*step,v,-.091,step*.26,l/3-.078,.034,
              [0x38435f,0x293760,0x66383d,0x4b5465,0x757d85,0x364f87][(j*3+t+k)%6]);
          }
        }
        for(const f of j%2?[.09,.38,.83]:[.14,.58,.94])
          box(x,3.95+l*f,.019,step,.105,.29,stone);
      }
    }
    overhang(L/2,3.435,-.009,L,1);
  }
  function doors(x,w,double,colour){
    const n=double?2:1;
    box(x,1.658,-.052,w,3.316,.243,colour);
    for(let j=0;j<n;j++){
      const u=x+(j-(n-1)/2)*w*.487;
      box(u,1.32,.089,1.901,2.64,.078,trim);
      for(const side of [-1,1]){
        glass(u+side*.468,1.826,.134,.83,1.29,0x747f82);
        glass(u+side*.468,.581,.134,.83,.825,0x96a6a6);
        box(u+side*.065,1.174,.182,.038,.393,.061,stone);
      }
    }
    for(let j=1;j<=5;j++)box(x,.466*j,.072,w,.015,.019,0x395250);
    box(x,3.008,.146,w+.09,.81,.455,0x666768);
    sign('rendall',x,3.016,.38,w-.22,.733);
    sign('blue',x+w/2-.344,1.756,.12,.489,.718);
    obstacle(x,0,w,.307,3.42);
  }
  local(0,0,-pi/2,()=>{
    screen(false);
    wall(8.002,-.146,16.01,.33);wall(41.29,-.148,14.13,.33);
    for(let i=0;i<10;i++){
      glass(16.474+1.778*i,1.729,-.137,1.761,3.388,0x8d9594);
      box(16.02+1.778*i,1.691,-.019,.088,3.364,.121,stone);
    }
    doors(22.76,6.23,true,teal);
    box(36.25,1.278,.058,1.24,2.556,.134,0x9d3930);
    for(const x of [28.42,31.42,34.19])box(x,1.7,.117,.215,3.4,.24,stone);
  });
  local(W,L,pi/2,()=>screen(true));
  const [p,q]=eastSpan;
  wall(W-.221,7.962,.442,15.926);wall(W-.22,(L+q)/2,.44,L-q);
  for(let j=0;j<4;j++){
    box(W-.144,1.773,16.956+j*1.982,.252,3.53,1.981,trim);
    local(W,17.917+j*1.982,pi/2,()=>sign('bay',.977,1.794,.011,1.91,3.16));
  }
  // Chamfered passage piers, cedar screens and strip lights below the bridge.
  box(37.38,3.48,(p+q)/2,6.59,.22,q-p,0xadaaa3);
  obstacle(37.31,(p+q)/2,6.4,q-p,8.21,3.38);
  for(const x of [34.57,39.94])for(const z of [24.15,27.72,31.32,33.91]){
    box(x,1.731,z,.306,3.462,.359,stone);obstacle(x,z,.311,.365,3.47);
    box(x,.132,z,.354,.251,.387,trim);
  }
  for(const z of [p,q])for(let j=0;j<46;j++)
    box(34.23+j*.134,1.688,z,.113,3.377,.144,j%3?0x805740:0xa67c60);
  for(const z of [25.72,29.35,32.67])box(37.26,3.341,z,2.292,.048,.116,0xffedcf);
  function courtWall(n){
    const w=21.6/n;
    box(10.8,4.09,-.19,21.6,8.18,.372,0x34363a);
    for(let i=0;i<n;i++){
      const x=(i+.5)*w;
      for(const y of [1.715,5.697]){
        const l=y<3?2.873:3.394;
        if(i%4===1&&y<3)sign('bay',x,y,.049,w-.126,l);
        else glass(x,y,.046,w-.126,l,0x859290);
        box(x,y+.934,.104,w,.087,.077,ink);
        box(x-.227,y,.102,.053,l,.085,ink);
      }
      box(i*w,4.05,.197,.223,8.1,.494,precast);
    }
    for(const y of [.143,3.526,7.865])box(10.8,y,.091,21.6,y<1?.29:.736,.231,precast);
  }
  local(12.6,15.85,0,()=>courtWall(7));local(34.2,q,pi,()=>courtWall(7));
  local(12.6,34.05,pi/2,()=>{
    box(9.1,4.067,-.123,18.2,8.134,.22,ink);
    for(let j=0;j<7;j++){
      const x=1.3+2.6*j;
      for(const [y,h] of [[.52,.896],[1.96,1.799],[3.196,.562],[4.54,1.113],[5.86,1.421],[7.026,.789]])
        glass(x,y,.017,2.539,h,0x919ea1);
      box(x,4.585,.052,2.176,.331,.051,0xd2d6d1);
    }
    box(9.1,7.844,.064,18.2,.88,.27,precast);doors(4.77,3.44,false,0x916658);
  });
  local(34.2,p,pi,()=>{box(0,1.69,.107,.3,3.41,.293,stone)});
  local(34.2,15.85,-pi/2,()=>{
    for(let j=0;j<4;j++){
      glass(1.013+2.01*j,1.71,0,1.983,3.34,0x808b86);
      glass(1.013+2.01*j,5.667,0,1.983,3.56,0x899493);
    }
    box(4.025,3.56,.08,8.1,.44,.24,ink);
  });
  box(37.26,5.809,24.95,6.06,4.58,18.2,0x777877);
  for(let j=0;j<7;j++){
    local(34.19,15.85+j*2.6,-pi/2,()=>glass(1.28,5.712,.015,2.536,3.565,0x95a9aa));
  }
  // External stair on the far corner of the inner court.
  for(const side of [-1,1]){
    const z=17.83+side*.71;
    for(let j=0;j<11;j++){
      const x=29.83+side*(1.48-j*.293),h=1.866+(side===1?j:j-10)*.174;
      box(x,h-.09,z,.322,.179,1.332,stone);
      if(j%2===0)post(x,h+.463,z+side*.626,.024,.976,ink);
    }
    rod(29.83+side*1.49,side>0?2.82:1.08,z+side*.626,29.83-side*1.51,side>0?4.56:2.82,z+side*.626,.036,ink);
  }
  box(32.13,1.765,17.83,1.318,.205,2.8,stone);
  box(32.51,.862,17.83,.31,1.73,.317,stone);
  obstacle(30.49,17.83,4.66,2.9,3.69);
  m.finish('Rendall Building · ribbed screens, clerestories and passage');
}
