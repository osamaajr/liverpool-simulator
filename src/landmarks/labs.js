import {reflectPanes} from './glazing.js';
// One shared sheet, with each elevation assembled from complete bays.
// Mullions and blinds are drawn at window scale. Deep piers and entrances
// use solids so they cast shadows and have a profile from the pavement.
import {rng} from '../geom.js';
export const ids=['w42729158','w218755380','w218755379','w42733242','w193390737','w68095305','w899514822'];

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
  const signs=['ROBERT ROBINSON AND DONNAN LABORATORIES','STEPHENSON INSTITUTE FOR RENEWABLE ENERGY','SURFACE SCIENCE','I T   S E R V I C E S','H A R T   B U I L D I N G','ELECTRICAL ENGINEERING & ELECTRONICS','VETERINARY PRACTICE','UNIVERSITY OF LIVERPOOL'].map((s,j)=>{
    const y=576+j*56;
    rect(0,y,1024,56,j>=6?'#684735':'#1a3352');
    g.fillStyle='#f9f6ef';g.textAlign='center';g.textBaseline='middle';g.font=j>=6?'bold 42px Georgia':'bold 39px Arial';g.fillText(s,512,y+29,984);
    return area(0,y,1024,56);
  });
  const map=new T.CanvasTexture(canvas);map.colorSpace=T.SRGBColorSpace;map.anisotropy=4;
  return {blank,glass,panels,signs,map};
}

export default function labs(T,data,buildings){
  const r=rng(1962),{blank,glass,panels,signs,map}=sheet(T,r);
  const root=new T.Group(),material=reflectPanes(new T.MeshLambertMaterial({map,vertexColors:true}), [[0,0,1024,256]]);
  const chalk=0xede9db,ink=0x28333f,steel=0x919598,sand=0xc9bca7,white=0xffffff;
  const colors=new Map();
  for(const [id,key] of ids.entries()){
    if(id===1||id===2||id===4)continue; // Stephenson, the tower and Hart have separate models.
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
    const H=[19.5,19,12.2,8.06,14.1,14.61,5.4][id];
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
      function entry(x,w,d=1.74,c=chalk){
        box(x,1.74,.14,w+.55,3.48,.32,ink);
        run(x,1.63,.322,w,3.06,4,0);
        for(const side of [-1,1]){
          box(x+side*.14,1.4,.43,.06,.86,.123,chalk,true);
          box(x+side*w/4,1.51,.35,.083,2.98,.14,steel);
          const m=x+side*(w/2+.22);
          box(m,1.65,d*.32,.33,3.31,d*.71,c,true);
          const pt=point(m,0,d*.32);
          const corners=[[-1,-1],[1,-1],[1,1],[-1,1]].map(([a,b])=>{const [px,,pz]=point(m+a*.165,0,d*(.32+b*.355));return [px,pz]});
          buildings.grid.add({rings:[corners],base:0,top:3.31},pt[0]-d,pt[2]-d,pt[0]+d,pt[2]+d);
        }
        box(x,2.62,.36,w+.02,.113,.131,ink);
        box(x,3.35,d*.5,w+1.11,.31,d+.22,c,true);
        box(x,3.36,d+.15,w+.55,.52,.15,ink,true);
        panel(x,3.36,d+.23,w+.5,.46,signs[id]);
        for(const side of [-1,1])box(x+side*w*.32,3.168,d*.6,.64,.071,.16,0xfff3cf,true);
      }
      const tex=[0,null,null,2,0,2,3][id];
      const cols=tex!==null?Math.ceil(W/4.8):1,rows=tex!==null?Math.ceil(H/(id===6?2.8:3.3)):1;
      for(let j=0;j<cols;j++)for(let k=0;k<rows;k++)
        panel((j+.5)*W/cols,(k+.5)*(H+.05)/rows-.05,0,W/cols+.001,(H+.05)/rows+.001,
          tex===null?blank:panels[tex],id===1?sand:id===2?steel:white);
      band(H,.24,.41,ink);band(.26,.52,.18,steel);
      if(W<2)continue;
      if(id===0){
        // Grove Street. Aggregate panels alternating with black vent strips.
        if(W>20||e===3||e===15||e===5){
          const bays=Math.max(2,Math.round(W/2.07)),s=W/bays;
          for(let j=0;j<bays;j++){
            const x=(j+.5)*s;
            for(let k=0;k<5;k++){
              const y=2.08+3.79*k;
              run(x,y,.089,s,2.54,1,1);
              panel(x,y+1.47,.086,s,.39,blank,ink);
              panel(x,y+2.09,.097,s,.85,panels[1]);
            }
            box(s*j,H/2,.13,.115,H,.31,chalk);
          }
          for(let j=0;j<5;j++)band(3.99+j*3.79,.096,.36,chalk);
          if(W>38){
            const x=W*.69;
            box(x,H/2,.28,4.33,H,.75,ink,true);
            for(let j=0;j<10;j++)box(x-2.14+j*.474,H/2,.66,.12,H,.63,chalk,true);
            for(let j=0;j<24;j++)box(x,.7+j*.8,.824,4.4,.1,.21,chalk);
          }
        }
        if(e===11){
          // Narrow high lights on the brick gable above Oxford Street.
          for(const y of [5.56,9.34,13.12,16.9]){
            run(7.79,y,.07,2.56,1.12,2,1);
            box(7.79,y+.65,.369,3.21,.1,.83,chalk);
            box(7.79,y-.594,.106,2.73,.095,.25,sand);
          }
          box(5.35,5.34,.17,.92,.77,.39,steel);
          for(let i=0;i<8;i++)box(5.35,5.08+i*.071,.38,.735,.029,.073,ink);
        }
        if(e===2)entry(W*.5,7.55,2.22);
        if(e===8){
          const x=W*.31;entry(x,7.43,2.26);
          for(let k=0;k<9;k++){
            const a=9+k*16;
            box(a,H+.86,-4,8.6,1.75,3.48,steel,true);
            for(let j=0;j<4;j++)box(a-2+j*1.14,H+2.18,-4,.64,2.26,.64,0xd1cdc1,true);
          }
        }
      }else if(id===3){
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
          const n=Math.round(W/6.32),s=W/n;
          for(let j=0;j<n;j++){
            const x=(j+.5)*s;
            for(const top of [true,false]){
              if(!top&&e===3&&j===1){entry(x,4.68,1.43,steel);continue}
              const w=s-(e===2?1.29:.78),y=top?5.68:2.28,h=top?1.62:e===2&&j<3?1.32:.81;
              box(x,y,.029,w+.19,h+.19,.056,ink);
              run(x,y,.061,w,h,4,0);
              for(const k of [-1,1])box(x+k*(w/2+.096),y,.122,.153,h+.22,.253,0xe6e4db);
              box(x,y-h/2-.088,.172,w+.36,.163,.344,0xc6c5bf);
              box(x,y+h/2+.112,.138,w+.37,.192,.302,0xeeeae3);
            }
          }
        }
        band(H-.23,.507,.28,chalk);
        if(e===0||e===2)for(let j=0;j<6;j++){
          const x=3.36+j*5.76;
          box(x,H+.206,-3.34,1.51,.418,1.31,steel,true);
          box(x,H+.443,-3.34,1.41,.093,1.21,chalk,true);
        }
      }else if(id===5){
        // Lower EEE wing. The tall double-height lab bays at the west
        // end face the scooter parking on Brownlow Hill.
        const n=Math.round(W/7.77),s=W/n;
        for(let j=0;j<n;j++){
          const x=(j+.5)*s,span=s-.79;
          for(const y of [8.295,11.817]){
            run(x,y,.135,span,1.947,5,2);
            box(x,y-1.029,.152,span+.09,.105,.23,0x794940);
          }
          if(e===2&&j<3){
            for(let k=0;k<4;k++)run(x+span*(k-1.5)/4,3.506,.142,span/4,5.371,1,2);
            box(x,2.421,.183,span,.137,.094,0x6c3431);
          }else{
            for(const y of [1.703,5.05])run(x,y,.133,span,1.738,5,2);
          }
        }
        if(e===2){
          // The lower range continues the red mullions and deep tiled
          // reveals of the Ashton Street wing across Brownlow Hill.
          const red=0x733931;
          for(let j=0;j<n;j++){
            const x=(j+.5)*s,span=s-.79;
            const lab=j<3;
            const windows=lab?[[3.506,5.371,4]]:[[1.703,1.738,5],[5.05,1.738,5]];
            for(const [y,h,count] of [...windows,[8.295,1.947,5],[11.817,1.947,5]]){
              for(let k=0;k<=count;k++)box(x-span/2+span*k/count,y,.163,.081,h,.137,red);
              box(x,y+h*.493,.164,span+.14,.089,.167,red);
              box(x,y-h*.511,.187,span+.16,.083,.248,red);
              box(x,y+h*.227,.184,span,.06,.145,red);
              if(lab&&y<4){
                box(x,4.573,.183,span,.148,.132,red);
                for(let k=0;k<4;k++)box(x+span*(k-1.5)/4,4.073,.193,span/4-.08,.823,.055,0x913d2f);
              }
            }
            for(const side of [-1,1])box(x+side*(span+.179)/2,6.935,.05,.087,12.38,.135,chalk);
            if(j%3===1)for(let k=0;k<6;k++)box(x+span*.34,.29+k*.06,.181,.929,.033,.062,ink);
          }
          band(.7,.114,.386,0xb7afa1);
          entry(W*.5,6.34,2.31,chalk);
        }
        if(e===1)for(let j=0;j<9;j++)box(W*.21+.51*j,9.19,.46,.17,17.39,.88,0xe0e0dc,true);
      }else{
        // Veterinary Practice. Warm timber and a generous dark overhang.
        band(H+.18,.24,1.81,0x363e43,.59);
        if(e===10||e===2){
          const x=e===10?W*.75:W*.21;
          run(x,2.67,.08,4.5,5.02,6,0);
          for(const y of [1.64,3.62])box(x,y,.118,4.5,.12,.15,ink);
          const a=e===10?W*.34:W*.66;
          panel(a,3.56,.05,6.96,.72,signs[7]);
          panel(a,2.66,.05,7.81,.75,signs[6]);
          run(a,1.44,.103,4.76,.78,2,0);
        }else if(W>5)run(W/2,2.53,.13,W-.93,1.82,Math.ceil(W/1.33),0);
        if(e===8)entry(W/2,5.2,1.57,ink);
      }
    }
    const geo=new T.BufferGeometry();
    for(const [name,a,n] of [['position',pos,3],['uv',uv,2],['color',rgb,3]])geo.setAttribute(name,new T.Float32BufferAttribute(a,n));
    geo.setIndex(idx);geo.computeVertexNormals();
    const mesh=new T.Mesh(geo,material);mesh.name=rec.name;root.add(mesh);
  }
  return root;
}
