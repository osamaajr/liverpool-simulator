import {cedarBoundary} from './ashton-plan.js';
import {line} from './exterior.js';

const iron=0x212930,pewter=0x41464b,ivory=0xf4eadc,silver=0xdadbd7,blue=0x132e77;

export function cedarEntrance(T,district,signs,{west,east,doors,base,r}){
  const {m,mat,at,ground,apron,patch}=district;
  const {matrix,solid,slab,box,post,rod,face,glass,obstacle,overhang}=m;
  const sheet=new T.PlaneGeometry(),horizontal=new T.PlaneGeometry().rotateX(-Math.PI/2);
  const {art,print,pavers}=signs;
  const graphic=(x,y,z,w,h,style,tint=0xffffff,material=print)=>
    solid(sheet,x,y,z,w,h,1,tint,material,style);
  const lamp=new T.MeshBasicMaterial({vertexColors:true});
  const warm=new T.Color(0xffedc0).multiplyScalar(1.6);
  const lens=new T.SphereGeometry(1,12,6);
  function light(x,y,z,r){
    post(x,y-.035,z,r+.014,.075,ivory);
    post(x,y-.073,z,r+.005,.014,0x868276);
    solid(lens,x,y-.083,z,r,.032,r,warm,lamp);
  }
  const level=(x,z)=>ground(doors,x,z)-base;
  const location=(x,z)=>doors.xy(x,z);
  const edge=(a,b,c,d)=>line(location(a,b),location(c,d));

  // The glazed return meets a narrow strip of salmon render beside the
  // older stair. Each floor has a heavy transom and three lighter rails.
  const lantern=[west,east,[34.87,-186.21],[25.04,-189.12]];
  matrix.identity();
  slab(lantern,base+20.763,16.393,0x284356);
  for(let i=1;i<4;i++){
    const side=line(lantern[(i+1)%4],lantern[i]);
    at(side,base);
    const w=i===1?side.len-2.266:side.len,n=Math.round(w/1.88);
    if(i===1){
      box(w+1.12,12.576,.103,2.274,16.49,.278,0xf0997f);
      for(const x of [w+.13,w+1.95])box(x,12.54,.246,.026,16.45,.018,0xb46e5a);
    }
    for(let j=0;j<5;j++){
      const y=4.31+3.292*j;
      const uv=art.tower.slice();
      if((i+j)%2){uv[0]+=uv[2];uv[2]*=-1}
      graphic(w/2,y+1.64,.08,w+.01,3.295,uv,[0xadc6c9,0xbad4d5,0xc2d3da,0xd4e6e9,0xe0eef3][j]);
      for(let k=0;k<n;k++){
        const x=(k+.5)*w/n;
        if((k+j+i)%3!==1)solid(lens,x,y+2.69,.101,.138,.045,.017,0xffe6a2,lamp);
        if(k===n-1||k===0){
          box(x-.15,y+1.62,.101,.14,3.29,.028,0x83acaa);
          box(x-.22,y+1.62,.121,.028,3.29,.023,0xc4dcd4);
        }
      }
      box(w/2,y+.094,.201,w+.26,.185,.272,iron);
      box(w/2,y+.16,.345,w+.26,.022,.019,0x657680);
      for(let t=1;t<4;t++)box(w/2,y+.823*t,.159,w+.19,.045,.076,0x243038);
      overhang(w/2,y+3.28,.145,w,.53);
    }
    box(w/2,20.74,.208,w+.388,.195,.371,iron);
    for(let k=0;k<=n;k++)box(k*w/n,12.53,.134,.033,16.41,.079,0x273a43);
  }
  // Recess the lobby into the existing footprint. The outside door line
  // stays on the collision boundary. Its inner doors are visible in depth.
  matrix.identity();
  slab([west,east,location(8.87,0),location(8.87,-4.87),location(1.11,-4.87),
    location(1.11,0),r[7],r[8]],base+4.375,7.2,0x684d43);
  const south=line(r[8],r[7]);
  at(south,base);
  for(let j=0;j<7;j++){
    const x=(j+.5)*south.len/7;
    face(x,2.02,.071,south.len/7+.01,4.25,mat.art.pane[j%4],0xc2d8d5);
    box(x-south.len/14,2.02,.105,.065,4.25,.076,iron);
    box(x,2.72,.106,south.len/7+.025,.063,.078,iron);
  }
  box(south.len/2,4.345,.43,south.len+.42,.224,2.64,iron);
  box(south.len/2,4.169,.442,south.len+.35,.152,2.577,ivory);

  at(doors,base);
  box(4.97,1.93,-4.8,7.74,4.11,.105,0xaea798);
  box(4.97,-.038,-2.39,7.79,.117,4.96,0xaba69b);
  box(4.97,4.114,-2.39,7.79,.18,5,0xd7ceb9);
  for(const s of [-1,1]){
    box(4.99+s*3.83,2.013,-2.36,.078,4.11,4.97,0xa49379);
    for(const z of [-.76,-2.37,-4.05])light(4.44+s*1.75,4.017,z,.16);
  }
  for(let j=0;j<9;j++)box(4.99,.024,-.58*j,7.75,.006,.014,pewter);
  for(let j=0;j<13;j++)box(1.32+j*.6,.024,-2.43,.014,.006,4.92,pewter);
  // A glimpse of the blue lift surround and reception behind the inner screen.
  box(7.11,1.77,-4.57,3.32,3.55,.19,blue);
  graphic(7.58,1.97,-4.46,2.32,1.12,art.floor);
  for(const x of [5.95,6.524])box(x,1.214,-4.37,.565,2.41,.095,0x99a5a9);
  box(3.69,.521,-4.01,3.42,1.02,.725,0xc9a273);
  box(3.69,1.054,-4,3.57,.075,.86,ivory);
  box(3.76,1.346,-3.95,.63,.35,.081,iron);
  box(3.76,1.155,-3.95,.068,.17,.095,pewter);
  box(3.75,2.352,-4.669,2.31,.661,.063,blue);
  m.label('Reception',3.75,2.36,-4.611,1.43,.36,0xf1f0e8,false);
  for(const x of [1.2,2.34,3.665,4.44,5.215,6.54,7.68,8.81])box(x,1.99,-2.46,.061,4,.088,iron);
  for(const y of [.092,2.25,3.17])box(4.98,y,-2.46,7.64,.082,.088,iron);
  for(const x of [4.35,4.53])post(x,1.12,-2.361,.019,.911,silver);
  glass(4.98,2.025,-2.413,7.54,3.92,0xa0b5bc);

  // Front glass, narrow automatic leaf on the left, 1.8 m double doors,
  // Medical Pioneers lettering and the printed head on the right.
  face(.55,2.002,.019,1.27,4.072,mat.art.pane[1]);
  box(10.41,1.87,.016,3.186,4.56,.057,iron);
  face(10.38,1.89,.074,3.15,4.54,mat.art.pane[2]);
  for(const x of [1.19,2.12,3.54,5.34,6.84,8.8,10.45,11.94])
    box(x,1.999,.146,.069,4.075,.131,iron);
  for(const y of [.083,2.24,2.996,3.655,4.022])
    box(6.573,y,.143,10.804,.072,.143,iron);
  glass(4.985,2.041,.101,7.592,4.017,0xc9e2da);
  graphic(6.34,2.039,.118,4.86,4.014,art.section,0xb1aaa2);
  graphic(2.83,1.473,.136,1.11,.45,art.pioneers,0xf9f9f0);
  graphic(1.655,1.357,.138,.194,.194,art.automatic);
  graphic(3.869,1.599,.143,.228,.323,art.notice,0xe2d9dc);
  for(const x of [3.791,3.947])box(x,1.759,.15,.046,.017,.006,0xd6d7cb);
  box(3.241,1.847,.13,.094,.105,.011,0xe1e6e3);
  box(3.241,1.857,.149,.064,.014,.011,0x567574);
  for(const x of [1.289,2.016,3.612,4.397,4.483,5.268])
    box(x,1.154,.183,.064,2.17,.086,iron);
  for(const y of [.136,2.161])for(const [x,w] of [[1.655,.851],[4.44,1.774]])
    box(x,y,.191,w,.104,.099,iron);
  box(4.44,2.35,.209,1.89,.133,.157,pewter);
  box(4.44,2.291,.298,.227,.09,.091,iron);
  for(const s of [-1,1]){
    const x=4.44+s*.111;
    post(x,1.128,.323,.021,1.043,silver);
    for(const y of [.631,1.624])rod(x,y,.195,x,y,.324,.021,silver);
    post(x-.01,1.128,.339,.006,1.026,0xffffff);
  }
  for(const x of [1.258,2.034,3.623,5.257])for(const y of [.239,1.981])
    post(x,y,.237,.019,.124,pewter);

  // The blue return angles out from the door, with the sign mounted on
  // the approach side of the wall and a clear strip at the access pad.
  const wing=edge(-2.18,3.916,1.192,.092);
  at(wing,base);
  const mid=wing.len/2;
  box(mid,1.676,-.119,wing.len,3.415,.278,blue);
  box(mid,3.389,-.11,wing.len+.064,.054,.339,pewter);
  box(mid,.067,-.115,wing.len+.022,.132,.296,iron);
  box(2.016,1.739,.052,4.045,3.262,.069,0x49559b);
  graphic(2.016,1.74,.095,4.033,3.252,art.welcome);
  box(2.016,.126,.095,4.062,.044,.029,0xf4bd54);
  for(const x of [.012,4.038])box(x,1.743,.067,.018,3.263,.061,0x3b4992);
  box(4.296,1.18,.043,.198,.169,.043,iron);
  box(4.296,1.18,.069,.15,.137,.024,0x959795);
  box(4.296,1.18,.089,.097,.106,.023,pewter);
  box(4.48,1.204,.043,.071,.146,.054,iron);
  box(4.48,1.237,.074,.044,.012,.012,0x8ace9d);
  obstacle(mid,-.088,wing.len,.351,base+3.42,base-.51);
  // A short iron screen behind the wing separates the service access.
  const fence=edge(-2.22,3.756,-.074,-.07);
  at(fence,base);
  for(let i=0;i<=28;i++)box(i*fence.len/28,1.3,0,.038,2.61,.04,iron);
  for(const y of [.22,2.409])box(fence.len/2,y,0,fence.len,.06,.067,iron);
  obstacle(fence.len/2,0,fence.len,.072,base+2.61,base-.3);

  const pier=edge(8.84,.021,9.62,2.604);
  at(pier,base);
  box(pier.len/2,1.791,-.214,pier.len,4.612,.446,ivory);
  box(pier.len/2,1.651,.038,.577,.956,.058,iron);
  face(pier.len/2,1.651,.076,.568,.937,mat.art.plaque);
  obstacle(pier.len/2,-.214,pier.len,.45,base+4.25,base-.55);
  at(doors,base);
  // Projecting fascia and round soffit lights. Raised letters sit on
  // individual brackets just above the lip, clear against the glass tower.
  box(4.76,4.28,1.27,14.758,.252,5.646,iron);
  box(4.76,4.104,1.26,14.637,.114,5.578,ivory);
  // Soft bounce light below the white soffit, with joints in the panels.
  solid(horizontal.clone().rotateX(Math.PI),4.76,4.035,1.26,14.62,1,5.552,new T.Color(0xffe6ce).multiplyScalar(1.32),lamp);
  for(let i=1;i<9;i++)box(i*1.622-2.56,4.029,2.019,.009,.009,4.02,0xc7b4a1);
  box(4.76,4.383,4.09,14.79,.061,.128,pewter);
  box(4.76,4.178,4.086,14.73,.041,.066,0x465256);
  for(const x of [-.82,1.86,4.459,7.06,10.84])light(x,4.049,3.189,.154);
  for(const [x,z] of [[-1.337,2.701],[11.815,2.824]]){
    post(x,1.763,z,.142,4.6,ivory);
    post(x,4.008,z,.196,.068,ivory);
    post(x,3.43,z,.167,.061,silver);
    obstacle(x,z,.281,.281,base+4.18,base-.61);
  }
  for(let k=0;k<=17;k++)box(1.54+k*.342,4.268,4.139,.019,.17,.107,0x8e949b);
  graphic(4.45,4.381,4.157,5.86,.496,art.letters,0x35353d);
  graphic(4.45,4.392,4.184,5.86,.496,art.letters,0x8c9398);
  graphic(4.45,4.398,4.211,5.86,.496,art.letters,0xf8f7f3);

  // Preserve the original ramp, including its diagonal, and bring the
  // surrounding herringbone paving down to the existing crossing.
  const low=x=>level(x,3.348)+.034;
  apron(doors,base,.08,9.29,.042,3.348,.019,.019,low(.08),low(9.29),0xeed4c5,pavers);
  const border=(x,z)=>level(x,z)+.034;
  const pave=(points,tint)=>patch(doors,base,points.map(([x,z,y=border(x,z)])=>[x,z,y]),tint,pavers);
  // Keep the existing ramp level at the doors. Extend the brickwork to
  // the service lane on the left and right up to the octagonal stair.
  pave([[-.09,.042],[-2.73,3.348],[.08,3.348],[.08,.042,.019]],0xeed4c5);
  pave([[9.29,.042,.019],[9.29,3.348],[17.02,3.348],[17.02,.042]],0xeed4c5);
  const boundary=cedarBoundary(doors);
  const leftEdge=-3.52,rightEdge=17.74;
  pave([[-2.73,3.348],[leftEdge,4.66],[.08,4.66],[.08,3.348]],0xffecda);
  pave([[.08,3.348],[.08,4.66],[9.29,4.66],[9.29,3.348]],0xffecda);
  pave([[9.29,3.348],[9.29,4.66],[rightEdge,4.66],[17.02,3.348]],0xffecda);
  // The last row terminates exactly on the back of the kerb. Interpolate
  // the inner row to keep each quad convex through both tapered ends.
  const first=boundary[0][0],span=boundary.at(-1)[0]-first;
  const inner=x=>[leftEdge+(rightEdge-leftEdge)*(x-first)/span,4.66];
  for(let i=1;i<boundary.length;i++){
    const a=boundary[i-1],b=boundary[i];
    pave([inner(a[0]),a,b,inner(b[0])],0xfff0e2);
  }
  // Place the mat on the same sloping triangle as the tactile threshold.
  const slope=(low(9.29)-.019)/(3.348-.042);
  const matZ=.678;
  // Charcoal paving in front of the automatic leaves and side door.
  const strip=horizontal.clone().rotateX(-Math.atan(slope));
  // The left edge meets the diagonal of the ramp at the outside corner.
  const near=.172,far=1.184,trimX=.08+(far-.042)*9.21/3.306;
  const yAt=z=>.028+slope*(z-.042);
  const left=1.193;
  apron(doors,base,left,trimX,near,far,yAt(near),yAt(near),
    .028+(low(.08)-.019)*(far-.042)/3.306+(low(9.29)-low(.08))*(left-.08)/9.21,
    yAt(far),0x566871,pavers);
  apron(doors,base,trimX,8.794,near,far,yAt(near),yAt(near),yAt(far),yAt(far),0x566871,pavers);
  solid(strip,4.44,.037+slope*(matZ-.042),matZ,
     4.045,1,1.011,0xede6dc,signs.decals,art.mat);
  box(4.44,.043,.222,1.932,.022,.105,silver);
  // Raked heads on the short black bollards.
  const cap=new T.CylinderGeometry(.095,.095,.113,12);
  const points=cap.attributes.position;
  for(let i=0;i<points.count;i++)if(points.getY(i)>0)
    points.setY(i,points.getY(i)-points.getZ(i)*.578);
  cap.computeVertexNormals();
  const top=new T.CircleGeometry(.094,12).rotateX(-Math.PI/2);
  const v=top.attributes.position;
  for(let j=0;j<v.count;j++)v.setY(j,-v.getZ(j)*.578);
  top.computeVertexNormals();
  // Three posts follow the side lane, then the row turns across the plaza.
  for(const [x,z] of [[-1.96,4.97],[-1.94,6.13],[-1.84,7.29],[-.09,6.58],[2.26,5.42],
    [6.77,5.1],[8.74,4.85],[10.71,4.59],[12.68,4.34],[14.65,4.09]]){
    const y=border(x,z);
    post(x,y+.418,z,.093,.846,iron);
    post(x,y+.026,z,.115,.044,pewter);
    m.contact(x,y+.019,z,.156,.38);
    solid(cap,x,y+.89,z,1,1,1,0x303842);
    solid(top,x,y+.95,z,1,1,1,0xabadab);
    obstacle(x,z,.19,.19,base+y+.97,base+y-.22);
  }

  // Weighted signboard stands off the route to the door.
  const boardX=-2.46,boardZ=4.539,by=border(boardX,boardZ);
  m.local(boardX,boardZ,.76,()=>{
    box(0,by+.063,0,.797,.109,.487,pewter);
    box(0,by+.113,0,.69,.063,.354,0x636668);
    box(0,by+.723,0,.647,1.115,.063,silver);
    for(const x of [-.298,.298])post(x,by+.214,0,.021,.227,iron);
    graphic(0,by+.724,.036,.622,1.069,art.board,0xecdfe0);
    obstacle(0,0,.793,.455,base+by+1.31,base+by-.17);
  });

  // Small silver litter bin to the right of the entrance.
  const binY=yAt(.86);
  box(8.381,binY+.495,.86,.487,1.048,.472,0xa4a5a1);
  box(8.381,binY+1.062,.86,.503,.129,.492,iron);
  box(8.381,binY+1.074,.86,.446,.133,.427,0x545b60);
  box(8.381,binY+1.143,.86,.312,.012,.245,iron);
  obstacle(8.381,.86,.485,.482,base+binY+1.155,base-.41);

  // Tucked behind the right pier in the older oblique entrance view.
  for(const [x,z,c] of [[10.06,.977,0x1b4984],[11.43,1.02,0x214b84],[12.902,1.198,0xa12b29]]){
    const y=border(x,z);
    for(const u of [-.447,.447]){
      for(const v of [-.311,.311]){
        box(x+u,y+.142,z+v,.053,.165,.079,pewter);
        rod(x+u-.038,y+.081,z+v,x+u+.038,y+.081,z+v,.082,iron);
      }
      box(x+u,y+.657,z+.445,.035,.81,.052,c);
      box(x+u,y+1.195,z-.398,.111,.134,.098,iron);
    }
    box(x,y+.73,z,1.208,1.013,.883,c);
    box(x,y+1.113,z,1.312,.108,.99,c);
    box(x,y+1.211,z,1.287,.099,.951,iron);
    for(const u of [-.416,-.145,.145,.416])box(x+u,y+1.273,z,.058,.042,.788,iron);
    box(x,y+.997,z+.474,.786,.043,.048,iron);
    for(const u of [-.24,.24])box(x+u,y+1.011,z+.481,.03,.073,.025,c);
    if(x<12)graphic(x,y+.761,z+.451,.697,.376,art.recycle,0xd4dbe3);
    obstacle(x,z,1.301,.962,base+y+1.28,base+y-.4);
  }
}
