// The two lines on the brickwork are individual metal letters. Build the
// outlines once in sign coordinates, then scale all four installations
// uniformly. Coordinates are measured from the bottom left of the blue bar.
const blue=0x244092,bronze=0x885e28;

export function collegeSign(T,m,art){
  // Each segment ends in an (x,y) pair, optionally preceded by a control point.
  function outline(points){
    const path=new T.Shape();
    path.moveTo(...points[0]);
    for(const p of points.slice(1)){
      if(p.length===2)path.lineTo(...p);
      else path.quadraticCurveTo(...p);
    }
    path.closePath();
    return path;
  }
  function letter(points,hole){
    const shape=outline(points);
    if(hole)shape.holes.push(outline(hole));
    return new T.ExtrudeGeometry(shape,{depth:1,bevelEnabled:false,curveSegments:5});
  }
  const shield=letter([[0,420],[180,420],[180,223,90,145],[0,223,0,420]]);
  const bowl=[[0,100],[37,100],[70,100,70,74]];
  const stem=[[24,14],[24,5,35,4],[35,0],[0,0],[0,4],[10,5,10,14],[10,86],[10,95,0,96]];
  const counter=[[24,92],[55,96,55,73],[55,50,24,53]];
  const serif={
    L:letter([[0,100],[35,100],[35,96],[24,95,24,86],[24,14],[24,7,32,7],
      [45,7],[62,7,66,24],[70,24],[64,0],...stem.slice(3)]),
    I:letter([[0,100],[35,100],[35,96],[24,95,24,86],...stem]),
    V:letter([[0,100],[37,100],[37,96],[24,96,29,84],[53,21],[77,85],[81,96,68,96],
      [68,100],[98,100],[98,96],[90,96,86,86],[50,-1],[45,-1],[10,86],[7,95,0,96]]),
    E:letter([[0,100],[64,100],[66,79],[62,79],[60,93,48,93],[24,93],[24,56],
      [43,56],[53,56,54,67],[58,67],[58,37],[54,37],[53,49,43,49],[24,49],
      [24,13],[24,7,31,7],[47,7],[63,7,67,24],[71,24],[65,0],...stem.slice(3)]),
    R:letter([...bowl,[70,54,47,48],[66,17],[74,4,80,4],[80,0],[72,0],[63,0,56,10],
      [32,46],[24,46],...stem],counter),
    P:letter([...bowl,[70,43,24,46],...stem],counter),
    O:letter([[48,102],[69,102,82,88],[95,74,95,51],[95,27,81,12],[68,-2,47,-2],
      [26,-2,13,12],[0,26,0,50],[0,74,14,88],[27,102,48,102]],
      [[46,95],[16,95,16,53],[16,5,49,5],[79,5,79,47],[79,95,46,95]])
  };
  // Narrow, widely spaced bronze capitals above the fine rule.
  const E=[[0,0],[0,40],[26,40],[26,34],[6,34],[6,23],[24,23],[24,17],[6,17]];
  const caps={
    U:letter([[0,40],[6,40],[6,15],[6,5,15,5],[24,5,24,15],[24,40],[30,40],
      [30,14],[30,-1,15,-1],[0,-1,0,14]]),
    N:letter([[0,0],[0,40],[6,40],[25,11],[25,40],[31,40],[31,0],[25,0],[6,29],[6,0]]),
    I:letter([[0,0],[0,40],[6,40],[6,0]]),
    V:letter([[0,40],[7,40],[17,9],[27,40],[34,40],[20,0],[14,0]]),
    E:letter([...E,[6,6],[27,6],[27,0]]),
    R:letter([[0,0],[0,40],[16,40],[29,40,29,28],[29,19,20,17],[31,0],[23,0],
      [13,16],[6,16],[6,0]],[[6,34],[15,34],[23,34,23,28],[23,22,15,22],[6,22]]),
    S:letter([[1,5],[4,10],[18,0,22,9],[24,14,14,17],[-1,20,1,31],[4,46,27,38],
      [24,32],[10,39,7,31],[6,26,16,23],[31,20,28,9],[25,-8,1,5]]),
    T:letter([[0,40],[32,40],[32,34],[19,34],[19,0],[13,0],[13,34],[0,34]]),
    Y:letter([[0,40],[7,40],[17,23],[27,40],[34,40],[20,17],[20,0],[14,0],[14,17]]),
    O:letter([[18,41],[36,41,36,20],[36,-1,18,-1],[0,-1,0,20],[0,41,18,41]],
      [[18,35],[6,35,6,20],[6,5,18,5],[30,5,30,20],[30,35,18,35]]),
    F:letter([...E,[6,0]])
  };

  return function place(x,y,wall,width){
    const s=width/1000,left=x-width/2,bottom=y-210*s;
    const X=u=>left+u*s,Y=v=>bottom+v*s;
    function row(text,letters,starts,base,sx,sy,depth,color){
      for(let i=0;i<text.length;i++){
        m.solid(letters[text[i]],X(starts[i]),Y(base),wall-.002,s*sx,s*sy,depth*s+.002,color);
      }
    }
    row('UNIVERSITYOF',caps,[218,290,360,404,478,547,614,684,729,800,899,971],344,1.09,1.1,6,bronze);
    m.box(X(609),Y(325),wall+2*s,782*s,4*s,6*s,bronze);
    row('LIVERPOOL',serif,[218,299,344,453,535,626,706,813,923],191,1.04,1.12,8,blue);
    m.solid(shield,left,bottom,wall-.002,s,s,12*s+.002,blue);
    const face=wall+13*s;
    for(const [u,v] of [[49,364],[131,364],[90,223]]){
      m.face(X(u),Y(v),face,65*s,72*s,art.liverBird);
    }
    m.face(X(90),Y(296),face,101*s,50*s,art.openBook);
    m.box(x,Y(52),wall+6*s,width,104*s,14*s,0x294b9e);
    m.face(X(323),Y(52),wall+14*s,598*s,63*s,art.collegeBand[0]);
    m.face(X(815),Y(52),wall+14*s,322*s,63*s,art.collegeBand[1]);
  };
}
