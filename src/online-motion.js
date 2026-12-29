// Clients send [x, y, z, yaw]. The server prefixes the guest ID for peers.
const round = n => Math.round(n * 100) / 100;

export function samplePose({pos, state}) {
  const yaw = Math.atan2(Math.sin(state.yaw), Math.cos(state.yaw));
  return [round(pos.x), round(pos.y), round(pos.z), round(yaw)];
}

export function samePose(a, b) {
  return !!a && !!b && a.length === b.length && a.every((n, i) => n === b[i]);
}

export function validPose(pose, offset = 0) {
  if (!Array.isArray(pose) || pose.length !== offset + 4) return false;
  for (let i = offset; i < pose.length; i++) {
    const n = pose[i];
    if (!Number.isFinite(n) || Math.abs(n) >= 10000 || n !== round(n)) return false;
  }
  return Math.abs(pose[offset + 3]) <= Math.PI;
}
