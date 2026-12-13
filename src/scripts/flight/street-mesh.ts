import { add, cross, scale, unit, type V } from "./airship";
import type { Panel } from "./blocks";
import { panel } from "./district";
import { material } from "./atlas";
import { manhattan } from "./manhattan";
import { floorDetail, parkFloor } from "./park-floor";
import { partition } from "./sectors";
import { streetLight } from "./surfaces";
import { canopyLight } from "./canopy";

// Beyond this range the vertex shader has folded every sprig into its
// parent crown. The CPU can skip the whole bin, including while seeking.
export const sprayRange = 132;

// Panels stay in sector order. The six indices of each panel are contiguous,
// including the transparent tail, so both cameras use the same draw ranges.
// All lobes sample leaves in world space and can share their ring vertices.
function vertices(faces: Panel[], elements: boolean) {
  const order = [0, 1, 2, 0, 2, 3];
  const layout = { point: 3, tex: 4, skin: 4, travel: 2, normal: 3 };
  const stride = Object.values(layout).reduce((sum, n) => sum + n, 0);
  const shared = new Map<V, number>();
  const light = canopyLight(faces);
  let count = 0;
  if (elements) {
    for (const f of faces) {
      if (!f.crown) count += 4;
      else for (const pt of f.corners) shared.set(pt, -1);
    }
    count += shared.size;
  } else count = faces.length * 6;
  const data = new Float32Array(count * stride);
  const indices = elements ? new Uint32Array(faces.length * 6) : null;
  const local = [0, 0, 0, 0];
  let k = 0,
    j = 0;
  for (const f of faces) {
    const { paint, tile, velocity, crown } = f;
    const [a, b, c, d] = f.corners;
    const normal = crown
      ? null
      : unit(cross(add(c, scale(a, -1)), add(d, scale(b, -1))));
    const dx = b[0] - a[0],
      dz = b[2] - a[2],
      run = Math.hypot(dx, dz) || 1;
    for (const i of indices ? [0, 1, 2, 3] : order) {
      const point = f.corners[i];
      if (indices) {
        if (crown) {
          const id = shared.get(point)!;
          if (id >= 0) {
            local[i] = id;
            continue;
          }
          shared.set(point, k / stride);
        }
        local[i] = k / stride;
      }
      data[k++] = point[0];
      data[k++] = point[1];
      data[k++] = point[2];
      let n: V;
      if (crown) {
        const { center, radius, height } = crown;
        const [sky, north, south] = light(point);
        const y = (point[1] - center[1]) / height;
        // The four texture attributes are free for world-mapped foliage.
        data[k++] = sky;
        data[k++] = crown.detail ? point[1] - center[1] : y;
        data[k++] = north;
        data[k++] = south;
        n = unit([
          point[0] - center[0],
          (y * radius * radius) / height,
          point[2] - center[2],
        ]);
      } else if (tile === panel.halo) {
        n = [0, 0, 0];
        data[k++] = i === 1 || i === 2 ? 1 : 0;
        data[k++] = i >= 2 ? 1 : 0;
        data[k++] = f.width;
        data[k++] = f.height;
      } else {
        n = normal!;
        data[k++] = f.start + (i === 1 || i === 2 ? f.width : 0);
        data[k++] = (f.startY ?? 0) + (i >= 2 ? f.height : 0);
        data[k++] = dx / run;
        data[k++] = dz / run;
      }
      data[k++] = (paint >> 16) / 255;
      data[k++] = ((paint >> 8) & 255) / 255;
      data[k++] = (paint & 255) / 255;
      // Leaves never travel with traffic. Reuse those attributes for
      // the horizontal offset from the centre of a retractable lobe.
      data[k++] = crown?.detail ? panel.spray : tile;
      data[k++] = crown?.detail
        ? point[0] - crown.center[0]
        : f.across
          ? velocity
          : 0;
      data[k++] = crown?.detail
        ? point[2] - crown.center[2]
        : f.across
          ? 0
          : velocity;
      data[k++] = n[0];
      data[k++] = n[1];
      data[k++] = n[2];
    }
    if (indices) for (const i of order) indices[j++] = local[i];
  }
  return { data, layout, indices };
}

function source(map: HTMLCanvasElement | OffscreenCanvas) {
  return "transferToImageBitmap" in map ? map.transferToImageBitmap() : map;
}

// Keep the emitters on the actual luminaires. A headlight travels with
// its car, and masonry can occlude the glow as well as the source.
function lanterns(city: Panel[], river: boolean) {
  const halos: Panel[] = [];
  for (const face of city) {
    const clock = face.tile === material.clock;
    if (face.tile !== panel.lamp && !clock) continue;
    const [a, , c] = face.corners;
    const dx = Math.abs(a[0] - c[0]),
      dy = a[1] - c[1];
    if (a[2] !== c[2] || dy <= 0 || river !== (a[2] <= 279 && !face.velocity))
      continue;
    if (!clock && (dx > 1.4 || dy > 1.25)) continue;
    if (
      !river &&
      !clock &&
      (dx < 0.16 || dy < 0.16 || a[1] < 19.8 || a[1] > 80)
    )
      continue;
    const direction = a[2] > 930 ? 1 : -1;
    const center: V = [
      (a[0] + c[0]) / 2,
      (a[1] + c[1]) / 2,
      a[2] + 0.04 * direction,
    ];
    halos.push({
      ...face,
      tile: panel.halo,
      width: river
        ? 5.5
        : clock
          ? 3.8 * dx
          : face.velocity
            ? 3.7
            : Math.min(6.1, 3.25 + dy * 3.1),
      height: river ? -1 : clock ? 0.36 : face.velocity ? 0.74 : 0.56,
      corners: [center, center, center, center],
    });
  }
  return halos;
}

// Only packed buffers, drawing ranges and finished texture maps cross the
// thread boundary. The large construction tree stays with the builder.
export function streetMesh(elements: boolean) {
  const city = manhattan();
  const { panels: faces, sectors } = partition(
    city.filter(
      f =>
        !f.crown &&
        !floorDetail(f) &&
        f.tile !== panel.glass &&
        f.tile !== panel.contact
    )
  );
  // Solid walls and the ground write depth before the perforated leaves.
  // Keep the underlying canopy at every distance and in both cameras.
  function foliage(detail: boolean) {
    const { panels, sectors } = partition(
      city.filter(f => f.crown && !!f.crown.detail === detail),
      faces.length
    );
    for (const f of panels) faces.push(f);
    return sectors;
  }
  const groves = foliage(false);
  const sprays = foliage(true);
  const opaque = faces.length;
  const contacts = city.filter(f => f.tile === panel.contact);
  const halos = lanterns(city, true);
  const cityHalos = lanterns(city, false);
  faces.push(...contacts, ...halos, ...cityHalos);
  const solidCount = faces.length;
  const panes = city.filter(f => f.tile === panel.glass);
  faces.push(...panes);
  const glass = panes.map(({ corners: [a, , c] }, i) => ({
    first: solidCount + i,
    x: (a[0] + c[0]) * 0.5,
    y: (a[1] + c[1]) * 0.5,
    z: (a[2] + c[2]) * 0.5,
    depth: 0,
  }));
  return {
    ...vertices(faces, elements),
    sectors,
    groves,
    sprays,
    opaque,
    contactCount: contacts.length,
    haloCount: halos.length,
    cityHaloCount: cityHalos.length,
    glass,
    floor: source(parkFloor(city)),
    lighting: source(streetLight(city)),
  };
}
export type StreetMesh = ReturnType<typeof streetMesh>;
