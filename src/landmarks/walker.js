import {walkerStart} from './brownlow-plan.js';

// The centre group has three tall windows over basement grilles. On either
// side the floor splits, with two courses of much smaller lights below.
export function walker(T,m,mat){
  const {box,face,local,profile,piece,post,solid,rod,overhang}=m;
  const {art,walkerBrick:brick,glazing}=mat;
  const iron=0x27282a,brickwork=0xd4dcdf,clay=0xb65e46,edge=0xcb805d,shade=0x63352c;
  const slate=0x48474a,steelLight=0xece8d5,pi=Math.PI,w=135-walkerStart;
  const band=(x,y,b,h,d,c)=>box(x,y,d/2,b,h,d,c);
  function bay(x,y,b,h,n=1,grid=false){
    box(x,y,.093,b+.37,h+.394,.184,clay);
    box(x,y,.187,b+.071,h+.132,.039,shade);
    for(let i=0;i<n;i++){
      const dx=x+b*((i+.5)/n-.5);
      if(grid)face(dx,y,.211,b/n-.043,h,art.window);
      else{
        box(dx,y,.208,b/n-.067,h,.035,0x738689,glazing);
        for(const f of [-.064,.235]){
          box(dx,y+h*f,.245,b/n,.093,.109,clay);
          box(dx,y+h*f+.045,.294,b/n,.018,.044,edge);
        }
        // Three open casements visible below the lower transom.
        if(h>4&&((x===1.97&&i===1)||(x>7&&x<8)||(x===15.17&&i===1))){
          const width=b/n-.113,height=h*.436-.126;
          box(dx,y-.282*h,.231,width,height,.017,0x2c3132);
          local(dx+width/2,.259,.414,()=>{
            box(-width/2,y-.282*h,0,width,height,.035,0x75919d,glazing);
            for(const s of [-1,1]){
              box((s-1)*width/2,y-.282*h,0,.042,height,.049,steelLight);
              box(-width/2,y-.282*h+s*height/2,0,width,.048,.049,steelLight);
            }
          });
        }
      }
      if(i)box(dx-b/(2*n),y,.247,.154,h+.24,.157,clay);
    }
    for(const sign of [-1,1]){
      box(x+sign*(b/2+.108),y,.194,.18,h+.173,.101,clay);
      for(let j=0;j<h/.59;j++)box(x+sign*(b/2+.168),y-h*.5+j*.59+.127,.167,.226,.283,.081,
        j%2?edge:0xaa5139);
      box(x,y+sign*(h/2+.126),.224,b+.5,.131,.241,sign>0?clay:edge);
    }
    overhang(x,y+h*.5,.246,b,.25);
  }
  function gable(x,base,width,height,count,depth){
    const y=base+height;
    profile([[x-width/2,base],[x+width/2,base],[x,y]],-depth,depth+.078,0x5f473f);
    // Textured brick within the triangular outer leaf.
    const g=new T.ShapeGeometry(new T.Shape([[-width/2,0],[width/2,0],[0,height]].map(p=>new T.Vector2(...p))));
    const uv=g.attributes.uv;
    for(let i=0;i<uv.count;i++)uv.setXY(i,(x+uv.getX(i))/4.72,(base+uv.getY(i))/2.56);
    solid(g,x,base,.083,1,1,1,brickwork,brick,m.full);
    const diagonal=Math.hypot(width/2,height);
    for(const s of [-1,1]){
      const angle=-s*Math.atan2(height,width/2);
      piece(x+s*width/4,base+height/2,-depth*.5,diagonal+.19,.139,depth+.372,slate,angle);
      piece(x+s*width/4,base+height/2,.185,diagonal,.129,.138,clay,angle);
    }
    post(x,y+.257,.116,.035,.56,iron);
    box(x,y+.337,.116,.312,.052,.055,iron);
    if(count===3){
      for(const j of [-1,0,1]){
        const u=x+1.07*j,yy=base+(j?2.35:3.13);
        box(u,(yy+base+.55)/2,.131,.97,yy-base-.55,.146,clay);
        box(u,(yy+base+.55)/2,.21,.651,yy-base-.55,.054,0x67727b,glazing);
        solid(new T.CircleGeometry(.327,15,0,pi),u,yy,.239,1,1,1,0x63717a,glazing);
        solid(new T.RingGeometry(.327,.506,16,1,0,pi),u,yy,.242,1,1,1,edge);
        box(u,base+1.46,.246,.65,.061,.047,0xb5a18e);
      }
      box(x,base+.519,.187,3.29,.17,.216,edge);
      band(x,y-1.89,.61,1.04,.163,clay);band(x,y-1.91,.176,.821,.189,iron);
    }
  }
  local(walkerStart,0,0,()=>{
    box(w/2,6.489,.041,w,12.98,.073,brickwork,brick);
    // Red sandstone base and air grilles at the foot of the windows.
    for(let j=0;j<6;j++){
      for(let i=0;i<=13;i++){
        const a=Math.max(0,i-.5*(j%2)),b=Math.min(13,i+1-.5*(j%2));
        if(a===b)continue;
        const stone=[0xa28878,0xb78975,0xb18d79,0x886e68,0x5f5a59,0x645959][j];
        const tone=new T.Color(stone).multiplyScalar(.94+.23*Math.sin(i*2.6+j*11));
        box((a+b)*w/26,.188+.367*j,.105,(b-a)*w/13-.013,.351,.123,tone,mat.sandstone);
      }
    }
    for(const [h,k,d,c] of [[2.2,.129,.228,shade],[2.36,.172,.26,0x86665a],[6.71,.094,.234,edge],
      [7.43,.138,.262,clay],[12.78,.211,.286,shade],[12.99,.177,.39,edge]])band(w/2,h,w,k,d,c);
    for(const h of [.366,.733,1.1,1.467,1.834,2.193])band(w/2,h,w,.021,.168,0x4e4037);
    band(w/2,2.192,w,.14,.224,0x4e3b38);
    box(4.79,.485,.173,1.66,.491,.035,0x984c41,mat.brick);
    box(4.79,.793,.202,1.77,.154,.115,0x9a8878);
    box(16.85,2.889,.211,1.379,.058,.107,0xa99481);
    for(let j=0;j<72;j++)box(.17+j*(w-.34)/71,12.795,.283,.116,.212,.166,clay);
    band(w/2,7.058,w,.546,.165,shade);
    for(const [i,[l,r]] of [[.1,6.81],[7.04,13.12],[13.34,w-.1]].entries()){
      face((l+r)/2,7.058,.179,r-l-.112,.476,art.lettering[i]);
      for(const dy of [-.276,.276])box((l+r)/2,7.058+dy,.193,r-l,.078,.121,edge);
    }
    band(w/2,2.438,w,.084,.252,0xb39980);
    for(const x of [1.97,5.03,15.17,18.22]){
      bay(x,5.415,1.112,1.678,1,true);
      bay(x,10.007,1.816,4.193,2);
      if(x>10)for(const sign of [-1,1]){
        const u=x+sign*.453;
        box(u,10.374,.311,.91,1.035,.083,clay);
        for(const s of [-1,1]){
          box(u+s*.181,10.298,.354,.272,.856,.049,shade);
          box(u+s*.181,10.254,.384,.199,.731,.047,0xab5037);
          solid(new T.CircleGeometry(.136,9,0,pi),u+s*.181,10.726,.382,1,1,1,shade);
        }
      }
      const b=x>10?.341:1.045;
      box(x,3.406,.109,b+.35,1.424,.148,clay);
      box(x,3.406,.19,b,1.111,.036,0x343336,glazing);
      box(x,2.814,.227,b+.29,.131,.146,edge);
    }
    for(const x of [3.46,16.69])band(x,4.29,6.71,.151,.313,clay);
    for(let j=-1;j<=1;j++){
      const x=w/2+j*2.256;
      bay(x,4.576,1.033,3.421,1,true);
      bay(x,10.007,j?.763:1.69,4.193,j?1:2);
      box(x,1.16,.173,.857,1.134,.09,0x221e20);
      for(let k=-3;k<=3;k++)box(x+.119*k,1.16,.243,.029,1.132,.04,0x534a44);
      for(let k=-4;k<=4;k++)box(x,1.16+k*.119,.243,.844,.029,.05,0x534a44);
      for(const s of [-1,1])box(x,1.16+s*.617,.201,1.056,.086,.173,0x70574a);
    }
    for(const x of [6.924,13.23]){
      post(x,6.24,.278,.068,12.49,iron);
      for(let i=0;i<6;i++)post(x,.55+2.182*i,.278,.092,.092,iron);
      rod(x,12.411,.276,x-.416,12.831,.243,.056,iron);
    }
    box(w/2,13.04,-3.471,w,.237,6.943,slate);
    const roof=new T.BoxGeometry();
    // The little dormer springs from the main cornice, in front of the
    // slate slope. Fill its cheeks all the way down to the gutter.
    const pitch=.69,angle=new T.Quaternion().setFromAxisAngle(new T.Vector3(1,0,0),pitch);
    solid(roof,w/2,14.376,-1.556,7.18,.14,4.17,0x57565a,mat.paint,null,angle);
    box(w/2,14.36,-5.06,7.18,2.55,3.83,slate);
    for(let j=0;j<16;j++)box(w/2,13.19+j*.164,-.015-j*.199,7.145,.041,.075,0x3a383b);
    box(w/2,13.906,-1.668,3.14,1.689,3.47,brickwork,brick);
    gable(3.475,13.07,6.91,6.395,3,7.16);
    gable(w-3.475,13.07,6.91,6.395,3,7.16);
    gable(w/2,14.74,3.359,2.241,2,3.85);
    bay(w/2,13.905,1.509,1.349,2);
    box(w/2,15.64,.32,.427,.66,.115,clay);
    box(w/2,15.64,.39,.158,.54,.052,shade);
    // Paired round flues show above the west slope in the street elevation.
    for(const z of [-4.88,-5.59]){
      post(.794,16.235,z,.352,4.24,0x985a49);
      for(let j=0;j<11;j++)post(.794,15.07+.311*j,z,.365,.041,shade);
      post(.794,18.386,z,.388,.146,0x534240);
      post(.794,18.463,z,.273,.028,iron);
    }
    // Wall-mounted wayfinding at both ends of the road-facing recess.
    for(const [x,z] of [[w-.457,.217],[w+9.693,.489]]){
      for(const y of [1.25,1.81])box(x,y,z/2,.36,.053,z-.016,iron);
      box(x,1.533,z-.027,.671,1.042,.045,0x535355);
      face(x,1.533,z,.667,1.038,art.plaque);
    }
    rod(w-.825,5.83,.1,w-.825,5.83,.587,.032,iron);
    post(w-.825,5.755,.587,.123,.179,iron);
    post(w-.825,5.661,.587,.091,.056,steelLight);
  });
}
