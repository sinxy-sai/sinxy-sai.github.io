import type { Panel } from "./blocks";
import { material } from "./atlas.ts";
import { panel } from "./district.ts";
import { link, quadMesh } from "./gl.ts";
import { sign } from "./retail.ts";
import { farPlane, visibility, type Lens } from "./sectors.ts";
import type { View } from "./passage";

// Large, stationary walls hide most of the detailed facades behind them.
// Never use a moving, transparent or cut-out surface as an occluder.
export function occluders(walls: Panel[]) {
  const panels = walls.filter(({ corners: [a, b, c, d], velocity, tile }) => {
    if (
      velocity ||
      tile === material.river ||
      tile === material.flag ||
      tile === material.clock ||
      tile === material.landmarkNames ||
      tile === sign.dior ||
      tile === panel.glass ||
      tile === panel.leaves ||
      tile === panel.wheel ||
      tile === panel.pond
    )
      return false;
    const x = c[0] - a[0],
      y = c[1] - a[1],
      z = c[2] - a[2],
      u = d[0] - b[0],
      v = d[1] - b[1],
      w = d[2] - b[2];
    // Half the length of the cross product of the diagonals is the area.
    return (
      (y * w - z * v) ** 2 + (z * u - x * w) ** 2 + (x * v - y * u) ** 2 >=
      200 ** 2
    );
  });
  const points = new Float32Array(panels.length * 18);
  let offset = 0;
  for (const face of panels) {
    for (const i of [0, 1, 2, 0, 2, 3]) {
      points.set(face.corners[i], offset);
      offset += 3;
    }
  }
  return points;
}

export function depthPass(gl: WebGLRenderingContext, points: Float32Array) {
  if (gl.getParameter(gl.DEPTH_BITS) < 24) return;
  const program = link(
    gl,
    `
    attribute vec3 point;
    uniform vec3 camera, rightAxis, upAxis, forwardAxis;
    uniform vec4 frustum;
    varying highp vec3 ray;
    void main(){
      vec3 v=point-camera;
      ray=v;
      float z=dot(v,forwardAxis);
      vec2 xy=vec2(dot(v,rightAxis),dot(v,upAxis));
      gl_Position=vec4(xy*frustum.xy+z*frustum.zw,z*(1.+1.5/${farPlane}.)-1.5,z);
    }`,
    `
    precision highp float;
    varying highp vec3 ray;
    uniform vec2 limits;
    void main(){
      if(ray.y<=limits.x || dot(ray,ray)>limits.y) discard;
      gl_FragColor=vec4(0.);
    }`
  );
  const mesh = quadMesh(gl, program, points, { point: 3 }, null);
  const count = points.length / 18;
  const uniform = (name: string) => gl.getUniformLocation(program, name);
  const camera = uniform("camera"),
    right = uniform("rightAxis"),
    up = uniform("upAxis"),
    forward = uniform("forwardAxis"),
    frustum = uniform("frustum"),
    limits = uniform("limits");
  return {
    draw(lens: Lens, view: View) {
      mesh.bind();
      gl.uniform3fv(camera, lens.position);
      gl.uniform3fv(right, lens.right);
      gl.uniform3fv(up, lens.up);
      gl.uniform3fv(forward, lens.forward);
      gl.uniform4f(
        frustum,
        view.focal * 2,
        view.focal * view.aspect * 2,
        view.x * 2 - 1,
        1 - view.y * 2
      );
      gl.uniform2f(
        limits,
        (lens.waterline ?? -10000) + 0.05 - lens.position[1],
        (visibility(lens.t).start - 1) ** 2
      );
      // Bias away from the lens. The original colour pass still resolves
      // ties, decals and every edge at the original sample positions.
      gl.colorMask(false, false, false, false);
      gl.enable(gl.POLYGON_OFFSET_FILL);
      gl.polygonOffset(1, 2);
      mesh.draw(0, count);
      gl.disable(gl.POLYGON_OFFSET_FILL);
      gl.colorMask(true, true, true, true);
    },
    dispose: mesh.dispose,
  };
}
