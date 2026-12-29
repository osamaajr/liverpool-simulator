import {Material} from 'three';

// Box and cylinder builders add UVs even to untextured, vertex-painted
// architecture. Remove them before relief fitting interpolates new vertices
// and before the first upload. Preserve any geometry with another consumer.
export function dropUnusedUVs(features) {
  const candidates = new Set(), keep = new Set();
  features.traverse(object => {
    const {geometry, material} = object;
    if (!geometry?.attributes.uv) return;
    if (!object.isMesh || object.userData.mobile || object.isInstancedMesh ||
        !material?.isMeshLambertMaterial || object.customDepthMaterial ||
        object.customDistanceMaterial || material.onBeforeCompile !== Material.prototype.onBeforeCompile ||
        material.defines || Object.values(material).some(value => value?.isTexture)) {
      keep.add(geometry);
    } else {
      candidates.add(geometry);
    }
  });
  for (const geometry of candidates) {
    if (!keep.has(geometry)) geometry.deleteAttribute('uv');
  }
}
