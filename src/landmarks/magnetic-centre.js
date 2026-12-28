import {inside} from '../geom.js';
import {line} from './exterior.js';

// The two roofs fall away from the clerestory in opposite directions.
// The ridge joins the two shoulders on the surveyed plan. Heights relative
// to the service apron are taken from the EA surface model.
export function magneticPlan(ring){
  const axis=line(ring[6],ring[0]);
  const upper=[...ring.slice(6),ring[0]],lower=ring.slice(0,7);
  const level=(x,z,high)=>{
    const d=(x-ring[6][0])*Math.sin(axis.angle)+(z-ring[6][1])*Math.cos(axis.angle);
    return high?8.04+.087*d:4.89-.128*d;
  };
  return {upper,lower,level};
}

export function magneticCentre(T,m,ring,art,buildings){
  const {box,rod,face,local,orient,solid,obstacle,finish}=m;
  const {upper,lower,level}=magneticPlan(ring);
  // Use the same falls for landings in flight mode and on foot.
  buildings.magneticFloor=(x,z,feet)=>{
    if(x<317||x>339||z< -39||z> -2||!(feet>=3.3))return;
    if(feet>=5.71&&inside([upper],x,z))return level(x,z,true);
    if(inside([lower],x,z))return level(x,z,false);
  };
  const alum=0xc5c8c4,teal=0x609e9d,shadow=0x233d43,ivory=0xd9d6c9;
  const sheet=new T.PlaneGeometry(),world=line([0,0],[1,0]);
  // Extrude first so the pitched soffit and four fascia edges meet even
  // at the splayed entrance. Standing seams run down the fall.
  function roof(points,high){
    const path=new T.Shape(points.map(([x,z])=>new T.Vector2(x,-z)));
    const g=new T.ExtrudeGeometry(path,{depth:.285,bevelEnabled:false}).rotateX(-Math.PI/2);
    const y=p=>level(...p,high),pos=g.attributes.position;
    for(let i=0;i<pos.count;i++)pos.setY(i,pos.getY(i)+level(pos.getX(i),pos.getZ(i),high)-.285);
    g.computeVertexNormals();
    orient(world);
    solid(g,0,0,0,1,1,1,high?0x9dbfc0:0xb5c5c3);
    for(let i=0;i<points.length;i++){
      const a=points[i],b=points[(i+1)%points.length];
      for(const h of [-.237,-.045])rod(a[0],y(a)+h,a[1],b[0],y(b)+h,b[1],.055,h<-.1?0x437173:teal);
    }
    const frame=line(points[0],points.at(-1));
    // Intersect parallel seams with each footprint, including the notch.
    const c=Math.cos(frame.angle),s=Math.sin(frame.angle);
    const U=([x,z])=>(x-points[0][0])*c-(z-points[0][1])*s;
    for(let u=.22;u<frame.len;u+=.535){
      const edges=[];
      points.forEach((a,i)=>{
        const b=points[(i+1)%points.length];
        if((U(a)<u)===(U(b)<u))return;
        const t=(u-U(a))/(U(b)-U(a));
        edges.push(a.map((v,k)=>v+t*(b[k]-v)));
      });
      if(edges.length!==2)continue;
      const [a,b]=edges;
      rod(a[0],y(a)+.024,a[1],b[0],y(b)+.024,b[1],.027,high?0x6ca8a9:0x7faaa8);
    }
  }
  roof([[317.15,-14.09],[319.01,-30.47],[324.11,-29.93],[325.2,-38.81],
        [339.02,-37.13],[336.27,-10.72]],true);
  roof([[317.25,-15.51],[321.22,-4.61],[325.03,-4.11],[324.86,-2.56],
        [333.99,-1.47],[335.4,-13.21]],false);
  for(const [high,p] of [[true,upper],[false,lower]]){
    p.forEach((a,i)=>{
      if(!high&&i===0)return;
      const b=p[(i+1)%p.length],f=line(b,a),w=f.len;
      const h0=level(...b,high)-.264,h1=level(...a,high)-.264;
      const entry=!high&&i===5,lintel=high?1.37:0;
      orient(f);
      // Sloping heads are cut to the actual rake of each roof.
      const panel=(x,X,bottom,top,tint,d)=>{
        const h=x=>h0+(h1-h0)*x/w;
        const g=sheet.clone(),pos=g.attributes.position;
        for(let k=0;k<4;k++){
          const u=pos.getX(k)<0?x:X;
          pos.setXYZ(k,u,pos.getY(k)>0?h(u)-top:bottom,d);
        }
        solid(g,0,0,0,1,1,1,tint);
      };
      panel(0,w,-.09,lintel,high?0x9b9b99:ivory,0);
      if(high){
        const floor=Math.min(h0,h1)-lintel;
        for(let k=0;k<Math.ceil(w/1.59);k++){
          const step=w/Math.ceil(w/1.59),u=k*step;
          panel(u,u+step-.041,h0+(h1-h0)*(k+.5)*step/w-1.45,.011,k%3===1?0x31595b:0x284e53,.016);
          rod(u,h0+(h1-h0)*u/w-1.44,.023,u,h0+(h1-h0)*u/w,.023,.029,shadow);
        }
        for(const d of [1.36,.025])rod(0,h0-d,.018,w,h1-d,.018,.039,shadow);
        for(let y=.22;y<Math.max(h0,h1)-lintel;y+=.54){
          const t=Math.abs(h1-h0)<.01?1:Math.min(1,Math.max(0,(y+lintel-h0)/(h1-h0)));
          const x=y<=floor?0:h1>h0?t*w:0,X=y<=floor?w:h1>h0?w:t*w;
          if(X-x>.03)box((x+X)/2,y,.018,X-x,.026,.021,0x696b6a);
        }
        if(i===0||i===4){
          for(const [y,length,col] of [[1.32,5.04,teal],[2.4,7.77,shadow],[3.48,3.31,0x6faeac]]){
            box(i===0?w-length/2:length/2,y,.042,length,1.049,.056,col);
          }
        }
        if(i===5){
          box(w/2,5.25,.041,w,1.36,.086,0xb9bdbd);
          for(const y of [4.92,5.56])box(w/2,y,.091,w,.027,.037,0x7c868a);
        }
      }else if(entry){
        // Single 1 m clear leaf and glazed sidelights beneath the low eave.
        const x=w*.52;
        box(x,1.32,.04,3.04,2.64,.105,shadow);
        for(const dx of [-.99,0,.99]){
          face(x+dx,1.31,.103,.947,2.43,art.window[1],0x709696);
          box(x+dx-.49,1.31,.125,.048,2.6,.058,alum);
        }
        for(const y of [.107,.86,1.56,2.18,2.59])box(x,y,.143,3.07,.058,.081,alum);
        box(x+.41,1.16,.214,.047,.62,.09,alum);
        box(x-1.71,1.13,.128,.119,.19,.064,shadow);
        box(x-2.46,1.78,.064,1.19,.389,.079,alum);
        m.label('NMR CENTRE',x-2.46,1.792,.119,1.028,.167,shadow,false);
        for(const dx of [-1.29,1.29]){
          box(x+dx,2.91,.085,.308,.171,.12,shadow);
          box(x+dx,2.91,.155,.265,.135,.026,0xf7ebca);
          for(const off of [0,.151])box(x+dx+Math.sign(dx)*off,.056,.72,.069,.009,1.43,0xe4be53);
        }
        obstacle(x,.087,3.04,.17,2.65);
      }else if(w>3){
        box(w*.5,2.08,.043,w,.861,.057,shadow);
        for(let j=0;j<3;j++)face(w*(j+.5)/3,2.081,.089,w/3-.061,.777,art.window[1],0x63878c);
        box(w/2,1.63,.067,w,.072,.128,alum);
      }
      // Lapped, silver-grey bands follow the low roof. The long upper
      // strip is broken into panes by dark gasket lines and joint caps.
      const low=Math.min(h0,h1)-(high?1.48:.15);
      if(!high&&!entry){
        for(let y=.57;y<low;y+=.522){
          if(w>3&&y>1.56&&y<2.56)continue;
          box(w/2,y,.036,w,.026,.046,0x979e9f);
        }
      }
      if(high&&w>4){
        for(let x=1.58;x<w;x+=1.58)box(x,low/2,.021,.023,low,.023,0x848d8d);
        rod(0,h0-.145,.059,w,h1-.145,.059,.034,0x79a1a2);
      }
      if(w>6&&(!high||i!==5)){
        const x=.28,top=h0+(h1-h0)*x/w-.21;
        rod(x,.23,.118,x,top,.118,.061,0x7b8b8f);
        for(let y=.49;y<top;y+=1.92)box(x,y,.108,.171,.061,.212,alum);
        rod(x,.23,.118,x,.12,.26,.068,0x626d6e);
      }
      box(w/2,.113,.022,w,.221,.075,0x646464);
    });
  }
  // Low plant recess on the north side, with a pair of grilles.
  orient(line(ring[8],ring[7]));
  for(const x of [1.45,3.59]){
    box(x,.88,1.18,1.87,1.69,1.32,0x929e9c);
    for(let j=0;j<12;j++)box(x,.21+j*.119,1.862,1.65,.069,.052,shadow);
    obstacle(x,1.18,1.87,1.32,1.73);
  }
  finish('NMR Centre · pitched roofs, clerestory and recessed entrance');
}
