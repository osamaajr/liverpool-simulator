// Gibberd's sixteen structural bays, seen over the roof of the crypt.
export function upperChurch(T,m,mat,y){
  const {box,solid,local,obstacle,post,glass,profile}=m;
  const pi=Math.PI,step=pi/8,half=step/2;
  const stone=0xe6e5df,metal=0xb9c0c1,dark=0x30383d;
  function drum(r,R,b,t,c,material=mat.paint,n=16){
    const g=new T.CylinderGeometry(r,R,t-b,n,1,false,half);
    if(material===mat.roof){
      const uv=g.attributes.uv;
      for(let j=0;j<uv.count;j++)uv.setXY(j,uv.getX(j)*31,uv.getY(j)*8);
      material.userData.uv=true;
    }
    solid(g,0,(t+b)/2,0,1,1,1,c,material);
  }
  const beam=new T.BoxGeometry();
  const ribs=mat.paint.clone();
  ribs.userData.night='ribs';
  mat.decals.userData.night='lantern';
  function rib(x,z,b,Z,t,w,d,c){
    // Rotate after scaling so the section remains constant on the slope.
    const len=Math.hypot(t-b,Z-z);
    const q=new T.Quaternion().setFromAxisAngle(new T.Vector3(1,0,0),Math.atan2(Z-z,t-b));
    solid(beam,x,(b+t)/2,(z+Z)/2,w,len,d,c,t>y+15?ribs:mat.paint,null,q);
  }
  function ring(h,r,width,c){
    const g=new T.TorusGeometry(r,width,6,64).rotateX(pi/2);
    solid(g,0,h,0,1,1,1,c);
  }
  local(-1.15,-103.16,0,()=>{
    const shoulder=y+14.78,neck=y+36.41,top=neck+21.94;
    drum(30.87,30.87,y,shoulder,0x747877);
    drum(31.21,31.21,shoulder-.98,shoulder+.144,metal);
    drum(10.82,31.01,shoulder,neck,0xf9fbfa,mat.roof);
    drum(11.17,11.17,neck-.62,neck+1.076,dark);
    drum(9.33,10.686,neck+.85,top,0x1e2935);
    drum(9.76,9.76,top-.641,top+.475,stone);
    for(const h of [top+.5,top+2.22,top+4.14])ring(h,9.664,.105,metal);
    for(let i=0;i<16;i++){
      local(0,0,i*step,()=>{
        // Dark, slightly tapered stained glass, with fine horizontal leads.
        const H=top-neck-1.612;
        const pane=new T.PlaneGeometry(1,1);
        const p=pane.attributes.position;
        for(let j=0;j<p.count;j++){
          const u=p.getY(j)+.5,r=10.795-u*1.289;
          p.setXYZ(j,p.getX(j)*2*r*Math.sin(half),u*H,r*Math.cos(half));
        }
        pane.computeVertexNormals();
        solid(pane,0,neck+.988,0,1,1,1,0xffffff,mat.decals,mat.art.lantern);
        box(0,y+6.99,30.49,11.821,13.98,.473,0x334254);
        obstacle(0,29.06,12.25,3.64,shoulder,y-.05);
        for(let j=-5;j<=5;j++){
          box(j*1.04,y+6.93,30.78,.076,13.98,.14,0x969899);
          glass(j*1.04,y+7.04,30.782,.936,13.47,0x8c989e);
        }
        if(i===0){
          box(0,y+7.9,35.39,13.751,15.8,13.22,0xb8b9b3);
          obstacle(0,35.39,13.751,13.22,y+15.8,y);
        }else if(i===8){
          local(0,0,-pi/2,()=>{
            profile([[28,y],[28,shoulder],[38,y+33.36],[42,y+33.36],[49,y]],-6.85,13.7,0xb8b7af);
          });
          obstacle(0,39.35,13.7,19.72,y+32,y);
          // The tapered belfry faces the broad staircase on Mount Pleasant.
          const front=h=>49-h*7/33.36;
          for(const x of [-3.81,-1.27,1.27,3.81]){
            box(x,y+30.42,42.64,1.66,2.09,.556,dark);
            solid(new T.CylinderGeometry(.27,.61,1.12,10),x,y+30.48,42.93,1,1,1,0x57554e);
            post(x,y+29.96,42.93,.649,.097,0x423d35);
          }
          for(const s of [-1,1]){
            box(s*3.24,y+1.89,48.86,6.46,3.78,.4,dark);
            box(s*2.02,y+1.71,49.082,3.88,3.42,.12,0x4a7476);
            for(let j=0;j<7;j++){
              const angle=(j-3)*.22;
              m.rod(6.22*s,y+.13,49.11,s*(6.22-3.15*Math.cos(angle)),y+1.81+2.51*Math.sin(angle),49.11,.042,metal);
            }
          }
          box(0,y+2.61,49.16,7.81,.47,.15,0xb59048);
          box(0,y+3.92,48.72,13.74,.23,1.41,metal);
          for(let j=-5;j<=5;j++){
            const u=j*.306,foot=6.15+Math.abs(j)*.53,head=22.7-Math.abs(j)*.94;
            rib(u,front(foot)+.1,y+foot,front(head)+.1,y+head,.152,.31,stone);
            for(const [a,h] of [[2.78,19.54],[4.66,15.39],[6.3,11.42]]){
              if(Math.abs(j)>2)continue;
              const height=h+j*.29;
              box(0,y+height,front(height)+.177,a-Math.abs(j)*.311,.142,.317,stone);
            }
          }
        }else{
          const h=[12.11,11.54,10.22,13.75][i%4],w=i%3?9.45:10.55;
          const round=i===1||i===15||i===6||i===10;
          if(round){
            box(0,y+h/2,32.54,w,h,5.51,0xdbdad3);
            post(0,y+h/2,35.092,w/2,h,0xd9d8d3);
            post(0,y+h,35.092,w/2+.085,.154,0x929691);
            for(let j=-5;j<=5;j++){
              const a=j*.24;
              local(w/2*Math.sin(a),35.092+w/2*Math.cos(a),a,()=>{
                for(const b of [1.85,3.66])box(0,y+b,.014,.258,1.374,.05,0x34363a);
                obstacle(0,-.565,1.16,1.151,y+h,y);
              });
            }
            obstacle(0,33.586,w,7.13,y+h,y);
          }else{
            box(0,y+h/2,34.48,w,h,8.96,0xf8f6f2,mat.granite);
            obstacle(0,34.48,w,8.96,y+h,y);
            box(0,y+h+.054,34.49,w+.2,.182,9.2,metal);
            for(let j=-2;j<=2;j++)box(j*1.616,y+h*.52,39.036,.263,h*.83,.091,dark);
            if(i===4||i===12){
              box(0,y+1.86,39.12,6.68,3.72,.155,0x574032);
              for(let j=-2;j<=2;j++)box(j*1.336,y+1.75,39.219,.062,3.5,.055,0x876246);
              box(0,y+3.89,39.672,7.62,.32,1.712,stone);
            }
          }
        }
      });
      local(0,0,i*step+half,()=>{
        // Three portions of a truss meet at the circular eaves beam.
        box(0,(y+shoulder)/2,31.21,1.04,shoulder-y,1.54,stone);
        rib(0,45.368,y,30.918,shoulder,.93,1.03,stone);
        rib(0,31.154,shoulder,10.976,neck,.763,.945,stone);
        rib(0,10.965,neck+.49,9.699,top,.556,.71,0xe2e5e0);
        for(let j=0;j<5;j++)obstacle(0,43.964-j*2.863,1.02,2.88,y+(j+1)*2.96,y+Math.max(0,j*2.94-1.27));
        // Spirelets narrow above the lantern. The braces form open arcs.
        solid(new T.CylinderGeometry(.091,.281,9.92,8),0,top+4.81,9.704,1,1,1,stone,ribs);
        post(0,top+9.94,9.704,.051,2.04,metal);
        for(const t of [1.66,4.32,8.78])post(0,top+t,9.704,.233,.189,metal);
        for(const s of [-1,1]){
          let x=0,h=5.98;
          for(let j=1;j<=6;j++){
            const X=s*j*.314,H=5.98-1.84*Math.sqrt(1-(j/6-1)**2);
            m.rod(x,top+h,9.68,X,top+H,9.68,.036,metal);
            x=X;h=H;
          }
        }
      });
    }
  });
}
