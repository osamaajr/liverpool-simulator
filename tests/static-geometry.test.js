import assert from 'node:assert/strict';
import test from 'node:test';
import * as T from 'three';
import {dropUnusedUVs} from '../src/static-geometry.js';

test('only unused texture coordinates disappear from static architecture', () => {
  const group = new T.Group();
  const paint = new T.MeshLambertMaterial({vertexColors:true});
  const brick = new T.MeshLambertMaterial({map:new T.Texture()});
  const wall = new T.Mesh(new T.BoxGeometry(),paint);
  const {position,normal} = wall.geometry.attributes;
  const roof = new T.Mesh(new T.BoxGeometry(),paint);
  const brickRoof = new T.Mesh(roof.geometry,brick);
  const custom = new T.Mesh(new T.BoxGeometry(),paint.clone());
  custom.material.onBeforeCompile = () => {};
  const door = new T.Mesh(new T.BoxGeometry(),paint);
  door.userData.mobile = true;
  const windows = new T.Mesh(new T.BoxGeometry(),[paint,brick]);
  const sign = new T.Mesh(new T.BoxGeometry(),new T.MeshLambertMaterial({alphaMap:new T.Texture()}));
  group.add(wall,roof,brickRoof,custom,door,windows,sign);
  dropUnusedUVs(group);
  assert.equal(wall.geometry.attributes.uv,undefined);
  assert.equal(wall.geometry.attributes.position,position);
  assert.equal(wall.geometry.attributes.normal,normal);
  for (const mesh of [roof,brickRoof,custom,door,windows,sign]) assert.ok(mesh.geometry.attributes.uv);
});
