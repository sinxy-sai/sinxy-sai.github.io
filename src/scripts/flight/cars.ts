import type { Blocks } from "./blocks";
import { material as m } from "./atlas";
import { panel } from "./district";

// Build in the vehicle's local frame. The short trip across the park's
// south frontage uses the same sedan rotated through a quarter turn.
export function sedan(
  b: Blocks,
  x: number,
  z: number,
  velocity: number,
  index: number,
  across = false
) {
  const first = b.faces.length;
  const sign = velocity < 0 ? -1 : 1;
  const color = [0xffba02, 0xffac00, 0x778994, 0xf6f0e0, 0x1d2832, 0x9c3226][
    index % 6
  ];
  const taxi = index % 6 < 2;
  const glass = 0x294450,
    trim = 0x131e2a;
  b.velocity = velocity;
  b.plane(0.32, 19.19, -0.4, 2.53, 5.41, 0x111d26);
  b.box(0, 19.21, 0, 1.85, 0.46, 3.9, trim);
  b.box(0, 19.38, 0, 2.04, 0.86, 4.66, color);
  b.plane(0, 20.94, 0, 1.79, 1.96, color);
  for (const s of [-1, 1]) {
    b.quad(
      [-0.89, 20.93, s * 0.98],
      [0.89, 20.93, s * 0.98],
      [0.959, 20.24, s * 1.77],
      [-0.959, 20.24, s * 1.77],
      s < 0 ? 0x344754 : glass
    );
    b.quad(
      [s * 0.89, 20.93, -0.98],
      [s * 0.89, 20.93, 0.98],
      [s * 0.96, 20.24, 1.78],
      [s * 0.96, 20.24, -1.78],
      glass
    );
    b.bar([s * 0.895, 20.94, 0], [s * 0.975, 20.24, 0], 0.12, trim);
    for (const d of [-1, 1]) {
      b.bar(
        [s * 0.89, 20.94, d * 0.98],
        [s * 0.965, 20.24, d * 1.77],
        0.1,
        color
      );
      b.wall(s * 1.04, 19.17, 1.47 * d - 0.42, 0, 0.84, 0.74, trim);
      b.wall(s * 1.052, 19.25, 1.47 * d - 0.23, 0, 0.46, 0.47, 0x636974);
      b.wall(
        s * 0.69 - 0.23,
        19.83,
        d * 2.35,
        0.46,
        0,
        0.26,
        d === sign ? 0xfff8cd : 0xff2d09,
        panel.lamp
      );
    }
    b.wall(-0.74, 19.46, 2.36 * s, 1.48, 0, 0.14, trim);
    b.wall(-0.32, 19.55, 2.37 * s, 0.64, 0, 0.25, 0xf7c344);
    if (taxi)
      b.wall(s * 1.04, 19.54, s * 0.62, 0, -1.24 * s, 0.64, 0xffffff, m.taxi);
  }
  if (taxi) b.box(0, 20.94, 0, 1.02, 0.42, 0.5, 0xffb020, panel.lamp);
  for (let i = first; i < b.faces.length; i++)
    for (const v of b.faces[i].corners) {
      const dx = v[0],
        dz = v[2];
      v[0] = x + (across ? dz : dx);
      v[2] = z + (across ? -dx : dz);
    }
  b.velocity = 0;
}
