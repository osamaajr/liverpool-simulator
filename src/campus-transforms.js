// The scene is our fixed coordinate system. Rebuilding its local matrix
// would force every child to multiply its world matrix on every frame,
// including the landmarks that already have matrixAutoUpdate disabled.
export function prepareCampusTransforms(scene,...fixedRoots){
  scene.updateMatrixWorld(true);
  scene.matrixAutoUpdate=false;

  // Freeze only explicitly static subtrees. Three still visits their
  // children, including animated joints and manually dirtied vehicles.
  function fix(node){
    if(node.userData.mobile||node.animations.length)return;
    node.matrixAutoUpdate=false;
    for(const child of node.children)fix(child);
  }
  for(const root of fixedRoots)fix(root);
}
