const mean = values => values.reduce((sum, x) => sum + x, 0) / values.length;
const round = n => Number(n.toFixed(2));

export function summarize({intervals, submit, gpu, ...counters}) {
  if (!intervals.length || !intervals.every(x => Number.isFinite(x) && x > 0)) {
    throw new Error('Missing or invalid frame intervals');
  }
  const slowest = [...intervals].sort((a, b) => b - a);
  return {
    ...counters,
    fps: round(1000 / mean(intervals)),
    low1Fps: intervals.length < 100 ? null : round(1000 / mean(slowest.slice(0, Math.ceil(intervals.length / 100)))),
    meanMs: round(mean(intervals)),
    p95Ms: round(slowest[Math.floor(intervals.length * .05)]),
    worstMs: round(slowest[0]),
    over50Ms: intervals.filter(ms => ms > 50).length,
    submitMs: round(mean(submit)),
    gpuMs: gpu.length ? round(mean(gpu)) : null,
    gpuSamples: gpu.length
  };
}

// Hardware timings are noisy. Gate only reproducible resource counts and bundle size.
export function regressions(before, after) {
  const failures = [];
  const check = (metric, oldValue, value, ratio) => {
    if (!Number.isFinite(oldValue) || !Number.isFinite(value)) {
      throw new Error('Missing measurement for ' + metric);
    }
    if (value > oldValue * ratio) failures.push(metric + ' rose from ' + oldValue + ' to ' + value);
  };
  if (before.mobile !== after.mobile || before.frames !== after.frames ||
      before.pixels.join() !== after.pixels.join() || before.browser !== after.browser ||
      before.renderer !== after.renderer) {
    throw new Error('Benchmark profiles differ. Match viewport, browser, GPU and frame count.');
  }
  check('offlineBytes', before.offlineBytes, after.offlineBytes, 1.05);
  for (const [name, old] of Object.entries(before.scenes)) {
    for (const key of ['calls','triangles','geometries','textures']) {
      check(name + ' ' + key, old[key], after.scenes[name]?.[key], 1.1);
    }
  }
  return failures;
}

// Runs in the page after sampling. Count CPU backing buffers, not renderer allocations.
export function sceneStorage(scene = window.toolkit.player.rig?.parent) {
  if (!scene?.traverse) return null;
  const seen = new Set();
  let geometryBytes = 0, textureSourceBytes = 0;
  function count(source, size) {
    if (!source || seen.has(source)) return 0;
    seen.add(source);
    return size;
  }
  function attribute(attr) {
    const buffer = attr?.array?.buffer;
    geometryBytes += count(buffer,buffer?.byteLength);
  }
  function texture(value) {
    if (!value?.isTexture || value.isRenderTargetTexture) return;
    const image = value.image;
    const buffer = image?.data?.buffer;
    if (buffer) textureSourceBytes += count(buffer,buffer.byteLength);
    else if (image?.width && image.height) textureSourceBytes += count(image,image.width * image.height * 4);
  }
  scene.traverse(object => {
    const {geometry,material} = object;
    attribute(object.instanceMatrix);
    attribute(object.instanceColor);
    if (geometry && !seen.has(geometry)) {
      seen.add(geometry);
      attribute(geometry.index);
      for (const attr of Object.values(geometry.attributes)) attribute(attr);
      for (const list of Object.values(geometry.morphAttributes ?? {})) list.forEach(attribute);
    }
    for (const mat of Array.isArray(material) ? material : [material]) {
      if (!mat || seen.has(mat)) continue;
      seen.add(mat);
      Object.values(mat).forEach(texture);
      for (const uniform of Object.values(mat.uniforms ?? {})) texture(uniform.value);
    }
  });
  return {geometryBytes,textureSourceBytes};
}
