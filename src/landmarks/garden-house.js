// The Garden House, in metres about the centre of the round paved apron.
// Adjacent panels share a support. The door occupies the north bay.
export function gardenHouse(T,m){
  const {solid,local,box,rod,piece,sit,obstacle,finish}=m;
  const pi=Math.PI,step=pi/5,iron=0x20242a,lead=0x757d86,white=0xf4f3e9;
  const profile=(pts,n=60,from=0,arc=pi*2)=>
    new T.LatheGeometry(pts.map(p=>new T.Vector2(...p)),n,from,arc);
  function turn(pts,col){solid(profile(pts),0,0,0,1,1,1,col)}
  function disc(y,r,h,col){solid(new T.CylinderGeometry(r,r,h,60),0,y,0,1,1,1,col)}
  disc(.086,2.625,.109,0xa79e8e);
  disc(.148,2.59,.055,0xd1cabc);
  disc(1.485,1.516,2.664,white);
  for(const [y,r,d,c] of [[.212,1.55,.077,0xaaa498],[.278,1.536,.05,0xe3ded0],
    [2.62,1.533,.056,0xd7d4ca],[2.697,1.57,.104,white],[2.758,2.551,.078,0xbabcb7],
    [2.801,2.62,.061,0x41474d],[2.843,2.598,.046,0x93989a]])disc(y,r,d,c);
  const bell=[[2.604,2.858],[2.32,2.88],[2.11,2.92],[1.87,3],[1.676,3.12],[1.527,3.286],[1.47,3.51]];
  const dome=Array.from({length:13},(_,i)=>[1.483*Math.cos(i*pi/24),3.81+.826*Math.sin(i*pi/24)]);
  turn(bell,lead);
  turn([[1.43,3.418],[1.556,3.418],[1.585,3.485],[1.57,3.527],[1.518,3.536],
    [1.518,3.706],[1.567,3.721],[1.616,3.8],[1.616,3.848],[1.43,3.848]],white);
  turn(dome,0x9298a0);
  disc(3.815,1.61,.023,0xc6c8c6);
  disc(4.641,.124,.053,0x555b61);
  const rib=pts=>new T.TubeGeometry(new T.CatmullRomCurve3(pts.map(([r,y])=>new T.Vector3(0,y,r))),14,.025,6,false);
  const ribs=[rib(bell),rib(dome)];
  const slats=Array.from({length:5},(_,i)=>{
    const r=1.527+i*.09;
    return profile([[r,.594],[r+.076,.594],[r+.076,.65],[r,.65],[r,.594]],6,-step*.495,step*.99);
  });
  const support=rib([[1.53,.24],[1.66,.239],[1.777,.407],[1.85,.566]]);
  const scroll=new T.TorusGeometry(.083,.013,5,16);
  for(let i=0;i<10;i++){
    local(0,0,(i+.5)*step,()=>{
      for(const g of ribs)solid(g,0,0,0,1,1,1,0x525963);
      // Four slender uprights with two square cast X panels.
      for(const x of [-.169,-.058,.058,.169]){
        for(const [a,b] of [[.17,.23],[.556,1.36],[1.69,2.493]])
          box(x,(a+b)/2,2.414,.022,b-a,.033,iron);
      }
      for(const y of [.393,1.524]){
        for(const s of [-1,1]){
          box(.166*s,y,2.414,.033,.339,.045,iron);
          box(0,y+.165*s,2.414,.372,.035,.046,iron);
          piece(0,y,2.414,.024,.44,.026,iron,s*pi/4);
        }
      }
      for(const s of [-1,1])solid(scroll,.091*s,2.575,2.415,1,1,1,iron);
      for(const y of [.204,2.464,2.683])box(0,y,2.414,.394,.048,.092,iron);
      obstacle(0,2.414,.356,.079,2.79);
      solid(support,0,0,0,1,1,1,iron);
    });
    local(0,0,i*step,()=>{
      // A continuous fret below the eaves, following the ten chords.
      for(const y of [2.459,2.722])box(0,y,2.299,1.535,.036,.052,iron);
      for(let k=-1;k<=1;k++)for(const s of [-1,1])
        piece(k*.476,2.59,2.299,.027,.537,.029,iron,s*1.066);
      if(i===5){
        box(0,1.341,1.473,1.065,2.334,.135,0xd8d3c8);
        box(0,1.294,1.549,.88,2.221,.032,0x191f23);
        for(let j=-4;j<=4;j++)box(j*.094,1.302,1.572,.088,2.183,.031,0x323638);
        for(const s of [-1,1])box(s*.47,1.322,1.571,.068,2.305,.076,white);
        box(0,2.465,1.572,1.029,.079,.078,white);
        box(.323,1.236,1.609,.046,.165,.041,0xa58a51);
        box(.278,1.282,1.649,.142,.026,.053,0xc6aa6a);
        box(0,.19,1.645,.964,.055,.252,0xb8b09d);
        obstacle(0,1.5,.94,.21,2.53);
      }else{
        slats.forEach((g,k)=>solid(g,0,0,0,1,1,1,[0x594039,0x725042,0x624538][k%3]));
        box(0,.564,1.727,1.08,.059,.351,iron);
        obstacle(0,1.731,1.08,.47,.65);
        sit(0,.65,1.799,.94);
      }
    });
  }
  finish('Abercromby Square · Garden House',256);
}
