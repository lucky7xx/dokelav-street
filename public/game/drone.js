// The opening shot: the camera hangs over the street, then flies down and lands exactly where the walking camera stands.
import * as THREE from 'three';
import { gsap } from './lib/gsap-core.js';
const curve = P => new THREE.CatmullRomCurve3(P.map(p => new THREE.Vector3(...p)), false, 'centripetal');
// Phones start lower, so that fewer houses have to go to the graphics chip.
const WAY = {
  high: [[[14, 30, 62], [6, 18, 42], [1.4, 9.5, 27], [1.5, 5.6, 15], [4, 3.9, 7]], [[0, 2, 14], [0, 2.5, 8], [-.5, 2.6, 2], [-1.5, 2.6, 2.5], [-4, 2.5, 4.2]]],
  low: [[[6, 19, 46], [2.5, 12, 33], [1.3, 7.5, 23], [1.5, 5.2, 14], [4, 3.9, 7]], [[0, 1.5, 12], [0, 2, 8], [-.5, 2.6, 2], [-1.5, 2.6, 2.5], [-4, 2.5, 4.2]]],
};
export function drone({ cam, sky, LITE, landed }) {
  const [P, A] = WAY[LITE ? 'low' : 'high'].map(curve), at = new THREE.Vector3(), aim = new THREE.Vector3(), eye = new THREE.Quaternion(), m = new THREE.Matrix4(), k = { way: 0, land: 0 };
  let flying = false, t = 0, over = false;
  const shot = gsap.timeline({ paused: true }).to(k, { way: 1, duration: 7, ease: 'sine.inOut' }, 0).to(k, { land: 1, duration: 2.6, ease: 'power2.inOut' }, 5);
  const end = () => { if (over) return; over = true; shot.kill(); landed(); };
  return {
    fly() { flying = true; }, skip: end, get over() { return over; }, get flying() { return flying; },
    // Called after the walking camera has been placed: moves the camera from there to the drone.
    step(dt) {
      if (over) return; t += dt; if (flying) shot.time(Math.min(shot.duration(), shot.time() + dt)); // the game's own clock, so it pauses with the game and never jumps
      P.getPoint(k.way, at); A.getPoint(k.way, aim); const sway = 1 - k.way; at.x += Math.sin(t * .22) * 2.2 * sway; at.y += Math.sin(t * .31) * .5 * sway;
      eye.setFromRotationMatrix(m.lookAt(at, aim, cam.up)); cam.position.lerp(at, 1 - k.land); cam.quaternion.slerp(eye, 1 - k.land);
      sky.position.copy(cam.position); sky.position.y -= Math.max(0, cam.position.y - 5) * 3.2 * (1 - k.land); // lower the sky, or the edge of the land shows from up here
      if (flying && shot.time() >= shot.duration()) end();
    },
  };
}
