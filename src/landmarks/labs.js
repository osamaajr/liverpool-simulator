import {blockB,electronicsLink} from './electronics-plan.js';
import {reflectPanes} from './glazing.js';
// One shared sheet, with each elevation assembled from complete bays.
// Mullions and blinds are drawn at window scale. Deep piers and entrances
// use solids so they cast shadows and have a profile from the pavement.
import {rng} from '../geom.js';
export const ids=['w42729158','w218755380','w218755379','w42733242','w193390737',blockB,electronicsLink];

function sheet(T,r){
  const canvas=document.createElement('canvas');canvas.width=canvas.height=1024;
  const g=canvas.getContext('2d');
  function rect(x,y,w,h,t){g.fillStyle=t;g.fillRect(x,y,w,h)}
  function area(x,y,w,h){return [(x+2)/1024,1-(y+h-2)/1024,(x+w-2)/1024,1-(y+2)/1024]}
  rect(0,0,1024,1024,'#fff');
  const blank=area(12,530,32,32),glass=[],panels=[];
  for(let j=0;j<16;j++){
    const x=(j%8)*128,y=Math.floor(j/8)*128;
    const f=g.createLinearGradient(0,y,0,y+128);
    f.addColorStop(0,j%3?'#334958':'#273441');
    f.addColorStop(.53,j%3?'#93b3c4':'#71939f');f.addColorStop(1,'#283541');
    rect(x,y,128,128,f);
    if(j%4===0)for(let k=0;k<16;k++)rect(x+2+k*8,y,6,128,'#e4d7ba90');
    if(j%4===3){
      rect(x,y,128,128,'#b9d9e62b');rect(x+18,y+21,70,3,'#ffedbe');
    }
    g.fillStyle='#daf1fe30';g.beginPath();g.moveTo(x,y);g.lineTo(x+128,y);g.lineTo(x,y+85);g.fill();
    const frame=['#333d45','#e8e8dd','#693330','#babec0'][j>>2];
    for(let i=0;i<2;i++){rect(x+122*i,y,6,128,frame);rect(x,y+122*i,128,6,frame)}
    if(j>=4)rect(x+5,y+33,118,4,frame);
    if(j>11){rect(x+63,y+5,4,118,frame);rect(x+4,y+79,120,4,frame)}
    glass.push(area(x,y,128,128));
  }
  // Brick, exposed aggregate, porcelain tile and cedar siding.
  for(let j=0;j<4;j++)panels.push(area(j*256,256,256,256));
  rect(0,256,256,256,'#cfaf94');rect(256,256,256,256,'#ae8561');
  for(let j=0;j<32;j++)for(let k=-1;k<13;k++){
    const x=k*20+j%2*10;
    rect(x,256+j*8,Math.min(19.5,256-x),7.36,['#954d3a','#aa614a','#914734','#9e5437'][Math.floor(r()*4)]);
  }
  for(let k=0;k<16000;k++)rect(256+r()*254,256+r()*254,2,2,r()>.5?'#462d2677':'#f5eee596');
  for(let j=0;j<16;j++){
    rect(512+j*16,256,1,256,'#c8c7c1');rect(512,256+j*16,256,1,'#c8c7c1');
    rect(768,256+j*16,256,16,'#4e3124');
    rect(768,256+j*16,256,13,['#a36c47','#8c5e42','#704c36'][Math.floor(r()*3)]);
  }
  // Vinyl notices and small plaques on the tiled Computing Services building.
  const notice=area(51,514,58,59),badge=area(114,514,279,59),plate=area(403,514,403,59);
  rect(51,514,58,59,'#962945');rect(54,517,52,12,'#fff');
  for(let j=0;j<7;j++)rect(57,534+j*5,45-j%3*5,2,'#e1c0bb');
  rect(114,514,279,59,'#273966');rect(114,514,279,28,'#e5e4d9');
  g.font='bold 21px Arial';g.fillStyle='#222e58';g.fillText('University of Liverpool',122,536,262);
  g.fillStyle='#fff';g.fillText('Computing Services',136,565,237);
  rect(403,514,403,59,'#f2f0e3');
  g.fillStyle='#303332';g.font='bold 41px Arial';g.fillText('BROWNLOW HILL',413,559,382);
  const map=new T.CanvasTexture(canvas);map.colorSpace=T.SRGBColorSpace;map.anisotropy=4;
  return {blank,glass,panels,map,notice,badge,plate};
}

export default function labs(T,data,buildings){
  const r=rng(1962),{blank,glass,panels,map,notice,badge,plate}=sheet(T,r);
  const root=new T.Group(),material=reflectPanes(new T.MeshLambertMaterial({map,vertexColors:true}), [[0,0,1024,256]]);
  const ink=0x28333f,steel=0x919598,white=0xffffff;
  const colors=new Map();
  for(const [id,key] of ids.entries()){
    if(id!==3)continue; // Other buildings have dedicated models.
    const rec=buildings.records.find(b=>b.id===key),ring=rec.rings[0];
    const pos=[],rgb=[],uv=[],idx=[];
    function face(vertices,col,region=blank){
      const a=pos.length/3;
      if(!colors.has(col))colors.set(col,new T.Color(col).toArray());
      for(let i=0;i<vertices.length;i++){
        pos.push(...vertices[i]);rgb.push(...colors.get(col));
        uv.push(region[i===1||i===2?2:0],region[i>=2?3:1]);
      }
      idx.push(a,a+1,a+2);if(vertices.length===4)idx.push(a,a+2,a+3);
    }
    const H=8.06;
    for(const [a,b,c] of T.ShapeUtils.triangulateShape(ring.map(([x,z])=>new T.Vector2(x,z)),[]))
      face([a,c,b].map(i=>[ring[i][0],H,ring[i][1]]),0x62666a);
    for(let e=0;e<ring.length;e++){
      const [X,Z]=ring[(e+1)%ring.length],[u,v]=ring[e],W=Math.hypot(u-X,v-Z),dx=(u-X)/W,dz=(v-Z)/W;
      const point=(x,y,z)=>[X+x*dx-z*dz,y,Z+x*dz+z*dx];
      function panel(x,y,z,w,h,tile,c=white){
        const a=x-w/2,b=x+w/2,l=y-h/2,t=y+h/2;
        face([point(a,l,z),point(b,l,z),point(b,t,z),point(a,t,z)],c,tile);
      }
      function box(x,y,z,w,h,d,c,closed=false){
        const a=x-w/2,b=x+w/2,l=y-h/2,t=y+h/2,f=z+d/2,k=z-d/2;
        const A=point(a,l,f),B=point(b,l,f),C=point(b,t,f),D=point(a,t,f);
        const E=point(a,l,k),F=point(b,l,k),G=point(b,t,k),J=point(a,t,k);
        face([A,B,C,D],c);face([E,A,D,J],c);face([B,F,G,C],c);
        face([D,C,G,J],c);face([E,F,B,A],c);if(closed)face([F,E,J,G],c);
      }
      const band=(y,h,d,c,z=.06)=>box(W/2,y,z,W+.04,h,d,c);
      function run(x,y,z,w,h,n,style){
        for(let j=0;j<n;j++)panel(x+((j+.5)/n-.5)*w,y,z,w/n+.001,h,glass[4*style+Math.floor(r()*4)]);
      }
      const tex=2;
      const cols=Math.ceil(W/4.8),rows=Math.ceil(H/3.3);
      for(let j=0;j<cols;j++)for(let k=0;k<rows;k++)
        panel((j+.5)*W/cols,(k+.5)*(H+.05)/rows-.05,0,W/cols+.001,(H+.05)/rows+.001,
          panels[tex],white);
      band(H,.24,.41,ink);
      if(W<2)continue;
      // IT Services. The porcelain grid continues round the windowless
      // car park gable. Slim pipes and shoes stand proud of the tiles.
      if(e===1){
        for(const x of [.74,W*.39,W*.77,W-.61]){
          box(x,4,.137,.099,7.91,.127,0x3c4246);
          for(const y of [.54,2.57,4.55,6.6])box(x,y,.152,.18,.056,.154,steel);
          box(x,.218,.195,.15,.21,.281,ink);
        }
        box(W-1.47,2.21,.046,.441,.54,.08,ink);
        panel(W-1.47,2.21,.091,.39,.48,blank,0xf0ca51);
        box(W-1.47,2.23,.101,.058,.20,.012,ink);
        box(W-1.47,2.07,.101,.062,.051,.012,ink);
      }else{
        // Three glazed bays between solid returns, with a pair of
        // doors on the centreline. Eight bays face Crown Street.
        const front=e===3,n=front?3:8,s=front?W/5:W/n;
        for(let j=0;j<n;j++){
          const x=(j+(front?1.5:.5))*s;
          for(const top of [true,false]){
            if(!top&&front&&j===1){
              box(x,1.55,.04,4.51,3.11,.094,0x302c2a);
              run(x,1.53,.093,4.38,2.91,5,1);
              for(const dir of [-1,1]){
                for(const u of [.014,.89,2.21])box(x+dir*u,1.5,.153,.06,3,.093,0x4b3933);
                panel(x+dir*.445,1.57,.217,.667,.926,notice);
                box(x+dir*.135,1.077,.246,.031,.467,.064,steel);
                box(x+dir*2.443,1.625,.339,.29,3.25,.701,0xcac5b9,true);
              }
              box(x,2.54,.155,4.52,.11,.088,ink);
              box(x,3.23,.521,5.59,.185,1.384,0xaaa99b,true);
              for(let i=-2;i<=2;i++)box(x+i*.957,3.124,.812,.34,.052,.23,0xffedc4,true);
              continue;
            }
            const slim=!top&&e===2&&(j===0||j===4);
            const w=s-(front?.565:.647),h=top?(front?2.59:1.65):slim?.586:front?2.67:1.66;
            const y=top?5.547:slim?2.75:front?1.624:2.177;
            box(x,y,.024,w+.144,h+.14,.074,0x352d2a);
            run(x,y,.068,w,h,2,1);
            box(x,y,.096,.093,h,.056,0x413937);
            box(x,y-h/2-.075,.078,w+.2,.081,.154,0x7d7872);
            if(!top&&e===2&&j===3)panel(x,1.15,.157,1.97,2.27,glass[6],0x827f7a);
          }
        }
        if(front){
          panel(4.132,1.913,.042,.611,.63,badge);
          panel(W-.78,3.571,.045,1.31,.288,plate);
          for(const x of [2.33,W-2.33]){
            for(const y of [3.09,6.88])box(x,y,.087,4.45,.071,.102,0x665e57);
            box(x,3.287,.172,.332,.231,.268,ink,true);
          }
        }
        if(e===2){
          for(const x of [3.08,15.02,17.85,25.75,31.25])box(x,3.331,.14,.326,.21,.247,ink,true);
          panel(2.51,3.443,.057,3.34,.833,badge);
        }
      }
      // The continuous roof guard encloses the plant in electronics-roofs.js.
      for(let j=0;j<Math.ceil(W/3.41);j++)box(.46+j*3.41,H+.421,-.443,.045,.877,.056,ink,true);
      for(const h of [.407,.858])box(W/2,H+h,-.443,W-.84,.042,.055,ink,true);
    }
    const geo=new T.BufferGeometry();
    for(const [name,a,n] of [['position',pos,3],['uv',uv,2],['color',rgb,3]])geo.setAttribute(name,new T.Float32BufferAttribute(a,n));
    geo.setIndex(idx);geo.computeVertexNormals();
    const mesh=new T.Mesh(geo,material);mesh.name=rec.name;root.add(mesh);
  }
  return root;
}
