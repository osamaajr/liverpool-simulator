// Paddington Village and Crown Place. One atlas, one mesh per footprint.
import {rng,toPts} from '../geom.js';

export const ids=['w808953202','w808953198','w310720820','w310720821','w310720824','w310720829'];
function facade(T) {
  const canvas=document.createElement('canvas');canvas.width=canvas.height=2048;
  const g=canvas.getContext('2d'),r=rng(5025);
  g.fillStyle='#fff';g.fillRect(0,0,2048,2048);
  const rect=(x,y,w,h,c)=>{g.fillStyle=c;g.fillRect(x,y,w,h)};
  const gradient=(a,b,c,y,h)=>{
    const f=g.createLinearGradient(0,y,0,y+h);
    f.addColorStop(0,a);f.addColorStop(.6,b);f.addColorStop(1,c);return f;
  };
  // Clip each Voronoi cell to the perpendicular bisectors of its neighbours.
  // The glass frit has rounded corners and different opacity on the two faces.
  rect(0,0,1536,1536,gradient('#63a1b7','#397682','#172f37',0,1536));
  for(let i=0;i<65;i++){
    const h=r()*405+110;
    rect(i*24,1536-h,24,h,'#1729307a');
    for(let j=0;j<h-8;j+=23)rect(i*24+2,1539-h+j,19,12,r()>.8?'#e8d4a445':'#91b3b829');
  }
  for(let x=0;x<1536;x+=48){
    for(let y=0;y<1536;y+=128){
      rect(x,y,48,128,r()>.45?'#fff1':'#1112');
      rect(x,y,48,15,'#14344550');rect(x,y,47,2,'#203945');
      if(r()>.6)rect(x+8,y+25,26,2,'#fbedc288');
    }
    rect(x,0,2,1536,'#21373f');
  }
  const points=[];
  for(let j=-1;j<=16;j++)for(let i=-1;i<=16;i++)points.push([(i+r()*.68+.16)*96,(j+r()*.68+.16)*96]);
  for(const [x,y] of points){
    let p=[[-60,-60],[1600,-60],[1600,1600],[-60,1600]];
    for(const [a,b] of points){
      const u=a-x,v=b-y;if((!u&&!v)||u*u+v*v>320*320)continue;
      const side=([s,t])=>(s-(x+a)/2)*u+(t-(y+b)/2)*v;
      const q=[];
      for(let j=0;j<p.length;j++){
        const A=p[j],B=p[(j+1)%p.length],d=side(A),e=side(B);
        if(d<=0)q.push(A);
        if((d<0)!==(e<0))q.push([A[0]+(B[0]-A[0])*d/(d-e),A[1]+(B[1]-A[1])*d/(d-e)]);
      }
      p=q;
    }
    if(p.length<3)continue;
    g.beginPath();
    for(let j=0;j<=p.length;j++){
      const [a,b]=p[j%p.length],[c,d]=p[(j+1)%p.length];
      if(!j)g.moveTo((a+c)/2,(b+d)/2);
      else g.quadraticCurveTo(a,b,(a+c)/2,(b+d)/2);
    }
    g.closePath();g.lineJoin='round';
    for(const [w,c] of [[22,'#e3f3ec2a'],[14,'#d8efeb77'],[8,'#e7f2eabc']]){g.strokeStyle=c;g.lineWidth=w;g.stroke()}
  }
  // Room reflections, powder-coated frames and ground-floor glazing.
  for(let j=0;j<4;j++){
    const left=1536+j*128;
    rect(left,0,128,512,'#1a252e');
    rect(left+7,7,114,498,gradient('#26333c','#668497','#2c4553',0,512));
    for(let i=0;i<18;i++){
      const h=r()*100+67;
      rect(left+7+i*6,505-h,6,h,'#182c3a60');
    }
    if(j===1)rect(left+8,9,112,184,'#edd8bd94');
    if(j===2)rect(left+8,9,38,494,'#d1c7b567');
    if(j===3)rect(left+8,9,111,494,'#24283575');
    rect(left,282,128,7,'#191f27');
    rect(left+16,125,98,3,'#f7ebc272');
    rect(left+55,284,3,220,'#132430');
  }
  for(let y=512;y<1536;y+=13)for(let x=1536;x<2048;x+=26){
    rect(x,y,26,13,r()>.5?'#dbc399':'#e6d0af');
    rect(x,y,26,1.2,'#968064');
    rect(x+(y%2)*13,y,1.1,13,'#968064');
  }
  for(let i=0;i<16000;i++)rect(1536+r()*512,512+r()*1024,2,3,'#65432b20');
  ['The Spine','K A P L A N','University of Liverpool','C R O W N   P L A C E','ENTRANCE','KAPLAN  LIVING'].forEach((s,i)=>{
    const x=i%2*1024,y=1540+Math.floor(i/2)*156;
    rect(x,y,1024,156,i===1||i===5?'#dcc39f':'#172a3a');
    g.font=(i===0?'italic bold 106px Georgia':'bold 89px Arial');g.textAlign='center';g.textBaseline='middle';
    g.fillStyle=i===1||i===5?'#293951':i===4?'#f5cb65':'#fff9ed';g.fillText(s,x+512,y+80,980);
  });
  const tex=new T.CanvasTexture(canvas);tex.colorSpace=T.SRGBColorSpace;tex.anisotropy=4;
  return new T.MeshLambertMaterial({map:tex,vertexColors:true});
}
export default function east(T,data,buildings){
  const root=new T.Group(),material=facade(T),rand=rng(377);
  const ink=0x27323b,steel=0x526574,light=0xe4e2dc,bronze=0xe5a544,white=0xffffff;
  const basis=new T.Matrix4(),p=new T.Vector3(),n=new T.Vector3(),c=new T.Color();
  const block=new T.BoxGeometry(),plane=new T.PlaneGeometry();
  let pos=[],norm=[],col=[],uv=[],indices=[];
  function add(g,x,y,z,w,h,d,tile,paint){
    const a=g.attributes,idx=pos.length/3;
    const [l,t,b,k]=tile||[1940,2024,1,1];
    c.set(paint);
    for(let i=0;i<a.position.count;i++){
      p.fromBufferAttribute(a.position,i);
      p.set(x+p.x*w,y+p.y*h,z+p.z*d).applyMatrix4(basis);
      n.fromBufferAttribute(a.normal,i).transformDirection(basis);
      pos.push(p.x,p.y,p.z);norm.push(n.x,n.y,n.z);col.push(c.r,c.g,c.b);
      uv.push((l+b*a.uv.getX(i))/2048,1-(t+k*(1-a.uv.getY(i)))/2048);
    }
    for(const j of g.index.array)indices.push(idx+j);
  }
  function box(x,y,z,w,h,d,paint){add(block,x,y,z,w,h,d,null,paint)}
  function panel(x,y,z,w,h,tile,paint=white){add(plane,x,y,z,w,h,1,tile,paint)}
  function label(i,x,y,z,w,h){panel(x,y,z,w,h,[i%2*1024+3,1544+Math.floor(i/2)*156,1018,148])}
  function room(x,y,z,w,h,shade=white){panel(x,y,z,w,h,[1537+128*Math.floor(rand()*4),2,126,508],shade)}
  function entrance(x,sign,w){
    box(x,1.85,.14,w+.3,3.7,.32,ink);
    for(const s of [-1,1]){
      box(x+s*(w/2+.15),1.9,.53,.3,3.8,1.16,steel);
      box(x+s*(w/2-.13),1.7,.34,.1,3.4,.27,0x9aa9ac);
      room(x+s*1.65,1.55,.315,1.12,3);
      room(x+s*.55,1.55,.39,1.07,3);
      box(x+s*.123,1.19,.52,.053,.8,.066,light);
      for(const y of [.8,1.59])box(x+s*.123,y,.46,.044,.046,.17,steel);
      for(let i=0;i<6;i++)box(x+s*(.21+i*.33),1.42,.42,.064,.064,.028,light);
    }
    for(const u of [-1.11,0,1.11])box(x+u,1.6,.39,.086,3.2,.09,ink);
    box(x,3.68,.9,w+.96,.19,2.16,ink);
    for(let j=-1;j<=1;j++)box(x+j*1.55,3.56,1.35,.94,.04,.115,0xffefd7);
    label(sign,x,3.31,.45,w,.54);
    box(x,.055,.58,w+.52,.11,1.18,0x928984);
  }
  for(const id of ids){
    const b=data.buildings.find(b=>b.id===id),ring=toPts(b.rings[0]);
    const spine=id===ids[0],college=id===ids[1],H=spine?52:college?32:26;
    const rec=buildings.records.find(k=>k.id===id);
    rec.top=H;
    basis.identity();
    const shape=new T.Shape(ring.map(([x,z])=>new T.Vector2(x,-z)));
    const roof=new T.ShapeGeometry(shape).rotateX(-Math.PI/2);
    add(roof,0,H,0,1,1,1,null,0x515c65);
    for(let i=0;i<ring.length;i++){
      const [x,z]=ring[i],[X,Z]=ring[(i+1)%ring.length],W=Math.hypot(X-x,Z-z);
      basis.makeRotationY(Math.atan2(Z-z,x-X)).setPosition(X,0,Z);
      const band=(y,h,d,t)=>box(W/2,y,d*.23,W+.06,h,d,t);
      panel(W/2,H/2,0,W,H,null,spine?ink:college?0xcdb18c:0x898a89);
      if(spine){
        panel(W/2,29.54,.049,W,41.05,[4,4,W>32?1528:973,1528],i%2?0x9babb8:white);
        band(50.97,2.08,.22,0x152735);band(52,.17,.72,ink);band(9,.31,.68,ink);
        const bays=Math.round(W/1.56);
        for(let j=0;j<bays;j++){
          const u=(j+.5)*W/bays;
          room(u,4.47,.056,W/bays-.067,8.92,0x98d8ce);
          box(u-W/bays/2,4.5,.136,.084,9,.22,ink);
        }
        for(const y of [3.07,4.56,7.62])band(y,.148,.29,ink);
        label(0,5.3,51,.169,8,1.82);
        if(i>=2)entrance(W*.55,0,4.56);
        continue;
      }
      if(college){
        const bays=Math.max(1,Math.round(W/2.34)),d=W/bays;
        const sign=i===28||i===25||i===32;
        band(H-.31,.62,.65,ink);band(.22,.44,.42,steel);
        for(let j=0;j<bays;j++){
          const u=(j+.5)*d;
          panel(u,H*.5,.031,d,H,[1542,519,Math.min(500,d*83),1004]);
          if(W<2||sign)continue;
          for(let k=0;k<4;k++){
            const y=k?10.7+(k-1)*8:3.41,h=k?7.31:6.09;
            room(u,y,.058,d*.52,h);
            box(u,y,.093,.067,h,.091,ink);
          }
          for(const s of [-1,1])box(u+s*d*.316,15.77,.17,.118*d,31.54,.37,0xd5bc9e);
          room(u,30.88,.054,d-.32,1.14);
        }
        for(const y of [6.58,14.7,22.7])band(y,.31,.42,0xd9bf9c);
        if(sign&&W>4.3){
          label(1,W/2,8,.11,Math.min(5,W*.93),1.35);
          label(2,W/2,26.4,.117,Math.min(7,W*.94),1.13);
        }
        if(i===25||i===21||i===30)entrance(W*.5,5,4.5);
        continue;
      }
      // Halls. A folded dark panel every few bays, patterned golden courts,
      // individual bedroom windows and charcoal stair cores on the street.
      const court=(id===ids[2]&&i>=14&&i<=18)||(id===ids[3]&&i>=5&&i<9)||id===ids[5];
      const count=Math.max(1,Math.round(W/2.68)),d=W/count;
      const door=(id===ids[2]&&i===3)||(id===ids[3]&&i===1)||(id===ids[4]&&i===0);
      band(26.09,.27,.45,ink);band(.3,.6,.52,ink);
      for(let j=0;j<count;j++){
        const u=(j+.5)*d;
        const core=!court&&(j%9===0||W<6||door&&Math.abs(u-W/2)<3);
        const tone=core?0x403f42:court?[0xe3b347,0xe8a737,0xd28137][j%3]:[0xd3d5d4,0xf1ecd8,0xe1e4e0][j%3];
        const face=core?.432:.17;
        box(u,13,face/2,d-.034,26,face,tone);
        if(W<1.8)continue;
        for(let k=0;k<8;k++){
          const y=k*3.19+1.86;
          const w=d*(core?.78:.478),at=u+(core?0:.105*d);
          if(door&&!k&&Math.abs(u-W/2)<2.46)continue;
          room(at,y,face+.012,w,core?2.83:2.23);
          box(at,y-(core?1.44:1.13),face+.054,w+.123,.088,.203,core?steel:ink);
          if(!core)panel(u-.305*d,y,face+.014,d*.183,2.21,null,court?0xc6732e:(k+j)%4?0xb6b6ac:bronze);
        }
        if(core)box(u,26.32,.216,d,.65,.46,ink);
      }
      if(door)entrance(W/2,3,4.6);
    }
    const geo=new T.BufferGeometry();
    for(const [name,values]of Object.entries({position:pos,normal:norm,color:col,uv}))geo.setAttribute(name,new T.Float32BufferAttribute(values,name==='uv'?2:3));
    geo.setIndex(indices);
    const mesh=new T.Mesh(geo,material);mesh.name=b.name;root.add(mesh);
    pos=[];norm=[];uv=[];col=[];indices=[];
  }
  return root;
}
