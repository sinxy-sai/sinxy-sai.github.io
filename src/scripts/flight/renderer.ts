import { quadMesh, link, frameQueue } from "./gl";
import { falconFallback, type Pose } from "./falcon";
import { falconPass } from "./falcon-pass";
import { streetProgram, streets } from "./streets";
import type { StreetMesh } from "./street-mesh";
import type { Textures } from "./textures.worker";
import type { View } from "./passage";
import {
  add,
  cross,
  dot,
  makeAirship,
  offsets,
  scale,
  type Face,
  type V,
} from "./airship";

export type Shot = {
  yaw: number;
  pitch: number;
  roll: number;
  target: V;
  distance: number;
  x: number;
  y: number;
  zoom: number;
  open: number;
  scan: number;
};
export function camera(shot: Shot) {
  const { yaw, pitch, roll } = shot;
  const s = Math.sin(yaw),
    c = Math.cos(yaw),
    t = Math.sin(pitch),
    u = Math.cos(pitch);
  const eye: V = [-s * u, t, c * u],
    side: V = [c, 0, s],
    vertical = cross(eye, side);
  const right = add(
    scale(side, Math.cos(roll)),
    scale(vertical, Math.sin(roll))
  );
  return { eye, right, up: cross(eye, right) };
}

const vertex = `
attribute vec3 point,normal,albedo,offset;
attribute vec2 st;
attribute vec3 motor;
uniform vec3 target,side,up,eye;
uniform vec4 lens;
uniform mediump vec4 motion;
varying mediump vec3 pigment;
varying mediump vec2 uv;
varying mediump float glow;
void main(){
 vec3 p=point;
 vec3 n=normal;
 if(motor.x != 0.) {
   float a=motion.z;
   mat2 rot=mat2(cos(a),sin(a),-sin(a),cos(a));
   p.yz=motor.xy+rot*(p.yz-motor.xy);
   n.yz=rot*n.yz;
 }
 p+=offset*motion.y;
 vec3 q=p-target;
 float depth=motion.x-dot(q,eye);
 vec2 projected=vec2(dot(q,side),dot(q,up))*lens.xy;
 gl_Position=vec4(projected+lens.zw*depth,depth*1.002-1.5,depth);
 vec3 viewDir=normalize(eye*motion.x-q);
 vec3 sun=normalize(vec3(-.49,.86,.31));
 float key=max(0.,dot(n,sun));
 float sky=.5+.5*n.y;
 float fresnel=pow(1.-clamp(dot(n,viewDir),0.,1.),3.);
 float spec=pow(max(dot(n,normalize(viewDir+sun)),0.),17.);
 vec3 diffuse=mix(vec3(.16,.205,.24),vec3(.43,.49,.57),sky)+key*vec3(.86,.704,.49);
 float rim=max(0.,dot(n,normalize(vec3(.27,.86,-.47))));
 pigment=albedo*diffuse+vec3(1.,.57,.21)*fresnel*rim*.87+spec*vec3(.23,.19,.12);
 pigment+=max(0.,-n.y)*vec3(.114,.052,.023)*albedo;
 pigment=mix(pigment,albedo*1.65,motor.z);
 uv=st;
 glow=motor.z;
}`;
const fragment = `
precision mediump float;
varying mediump vec3 pigment;
varying mediump vec2 uv;
varying mediump float glow;
uniform mediump vec4 motion;
void main(){
 vec2 edge=min(uv,1.-uv);
 float rim=min(edge.x,edge.y);
 float line=1.-smoothstep(.006,.045,rim);
 vec3 color=pigment*(1.-.26*line);
 color+=vec3(.24,.21,.17)*smoothstep(.92,1.,uv.y);
 float bolt=length((edge-.126)*vec2(1.05,1.));
 color*=.76+.24*smoothstep(.016,.045,bolt);
 color+=vec3(.16,.13,.095)*(1.-smoothstep(.013,.032,abs(bolt-.045)));
 color*=.94+.06*smoothstep(.004,.022,abs(edge.y-.083));
 if(motion.w>0.) {
  float wire=1.-smoothstep(.015,.054,rim);
  vec3 trace=mix(vec3(.63,.9,.98),vec3(1.,.39,.09),step(.14,pigment.r-pigment.b));
  vec3 detail=vec3(.025,.056,.076)+pigment*.14+trace*(.73*wire+glow);
  color=mix(color,detail,motion.w);
 }
 gl_FragColor=vec4(color,1.);
}`;

type Draw = (
  shot: Shot | undefined,
  angle: number,
  view: View | undefined,
  day: boolean
) => void;
type Engine = {
  draw: Draw;
  restoring?: () => boolean;
  ready?: () => boolean;
  bird: (pose: Pose, lights?: HTMLCanvasElement) => void;
  dispose: () => void;
};

function programs(gl: WebGLRenderingContext) {
  const city = streetProgram(gl);
  const ship = link(gl, vertex, fragment);
  gl.flush();
  return { city, ship };
}

function graphics(
  gl: WebGLRenderingContext,
  faces: Face[],
  shaders: ReturnType<typeof programs>,
  prepared: StreetMesh,
  textures?: Textures
): Engine {
  const program = shaders.ship;
  const stride = 17,
    data = new Float32Array(faces.length * 4 * stride);
  const indices = new Uint16Array(faces.length * 6);
  let index = 0,
    element = 0;
  for (const f of faces) {
    const start = index / stride;
    indices.set(
      [start, start + 1, start + 2, start, start + 2, start + 3],
      element
    );
    element += 6;
    for (const [x, y] of [
      [0, 0],
      [1, 0],
      [1, 1],
      [0, 1],
    ]) {
      const p = add(f.p, add(scale(f.u, x - 0.5), scale(f.v, y - 0.5)));
      data.set(
        [
          ...p,
          ...f.n,
          ...f.color,
          ...offsets[f.part],
          x,
          y,
          f.pivot?.[1] ?? 0,
          f.pivot?.[2] ?? 0,
          f.light,
        ],
        index
      );
      index += stride;
    }
  }
  const mesh = quadMesh(
    gl,
    program,
    data,
    {
      point: 3,
      normal: 3,
      albedo: 3,
      offset: 3,
      st: 2,
      motor: 3,
    },
    indices
  );
  const queue = frameQueue(gl);
  const bird = falconPass(gl, textures?.feathers);
  const uniform = (name: string) => gl.getUniformLocation(program, name);
  const side = uniform("side"),
    up = uniform("up"),
    eye = uniform("eye"),
    target = uniform("target"),
    motion = uniform("motion"),
    lens = uniform("lens");
  const city = streets(gl, shaders.city, prepared, textures);
  gl.enable(gl.DEPTH_TEST);
  gl.enable(gl.CULL_FACE);
  gl.clearColor(0, 0, 0, 0);
  return {
    ready: queue?.ready,
    draw(shot, angle, view, day) {
      const w = gl.drawingBufferWidth,
        h = gl.drawingBufferHeight;
      gl.viewport(0, 0, w, h);
      gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
      if (shot) {
        mesh.bind();
        const basis = camera(shot);
        const focal = shot.distance * shot.zoom;
        gl.uniform3fv(side, basis.right);
        gl.uniform3fv(up, basis.up);
        gl.uniform3fv(eye, basis.eye);
        gl.uniform3fv(target, shot.target);
        gl.uniform4f(
          lens,
          2 * focal,
          (2 * focal * w) / h,
          2 * shot.x - 1,
          1 - 2 * shot.y
        );
        gl.uniform4f(motion, shot.distance, shot.open, angle, shot.scan);
        mesh.draw(0, faces.length);
      }
      if (view) {
        queue?.begin();
        city.draw(view, day);
        queue?.end();
      }
    },
    bird: bird.draw,
    dispose() {
      queue?.dispose();
      bird.dispose();
      mesh.dispose();
      city.dispose();
    },
  };
}

// Software projection is shared with the build-time poster. Cull before
// projecting vertices, then draw the remaining faces from back to front.
export function software(
  faces: Face[],
  shot: Shot,
  angle: number,
  w: number,
  h: number,
  draw: (xy: number[], color: string, hot: boolean) => void
) {
  const { right, up, eye } = camera(shot);
  const focal = w * shot.zoom * shot.distance;
  const order: { xy: number[]; color: string; z: number; hot: boolean }[] = [];
  const c = Math.cos(angle),
    s = Math.sin(angle);
  const rotate = (v: V): V => [v[0], v[1] * c - v[2] * s, v[1] * s + v[2] * c];
  const axis = offsets.map(o =>
    add(scale(o, shot.open), scale(shot.target, -1))
  );
  for (const f of faces) {
    let p = f.p,
      u = f.u,
      v = f.v,
      n = f.n;
    if (f.pivot) {
      p = add(f.pivot, rotate(add(p, scale(f.pivot, -1))));
      u = rotate(u);
      v = rotate(v);
      n = rotate(n);
    }
    p = add(p, axis[f.part]);
    if (dot(cross(u, v), add(scale(eye, shot.distance), scale(p, -1))) <= 0)
      continue;
    const z = dot(p, eye),
      xy: number[] = [];
    for (let i = 0; i < 4; i++) {
      const q = add(
        p,
        add(
          scale(u, i === 0 || i === 3 ? -0.5 : 0.5),
          scale(v, i < 2 ? -0.5 : 0.5)
        )
      );
      const size = focal / (shot.distance - dot(q, eye));
      xy.push(
        w * shot.x + dot(q, right) * size,
        h * shot.y - dot(q, up) * size
      );
    }
    const k = Math.max(0, dot(n, [-0.49, 0.86, 0.31]));
    const sky = 0.5 + n[1] * 0.5;
    const lum = [
      0.16 + sky * 0.27 + k * 0.86,
      0.205 + sky * 0.285 + k * 0.704,
      0.24 + sky * 0.33 + k * 0.49,
    ];
    const rgb = f.color.map((channel, i) =>
      Math.min(255, Math.round(channel * 255 * (lum[i] + f.light)))
    );
    const color = "rgb(" + rgb.join(",") + ")";
    order.push({ xy, color, z, hot: rgb[0] > rgb[2] + 35 });
  }
  order.sort((a, b) => a.z - b.z);
  for (const f of order) draw(f.xy, f.color, f.hot);
}
async function raster(
  canvas: HTMLCanvasElement,
  faces: Face[],
  signal: AbortSignal
): Promise<Engine | undefined> {
  const { cityFallback } = await import("./street-fallback");
  if (signal.aborted) return;
  const ctx = canvas.getContext("2d")!;
  const city = cityFallback(ctx);
  return {
    bird: falconFallback(ctx),
    draw(shot, angle, view, day) {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      if (view) city(view, day);
      if (!shot) return;
      ctx.save();
      if (view)
        ctx.globalAlpha = Math.min(1, Math.max(0, (view.t - 14.6) * 1.7));
      ctx.lineWidth = shot.scan ? 0.8 : 0.55;
      software(
        faces,
        shot,
        angle,
        canvas.width,
        canvas.height,
        (p, color, hot) => {
          ctx.beginPath();
          ctx.moveTo(p[0], p[1]);
          ctx.lineTo(p[2], p[3]);
          ctx.lineTo(p[4], p[5]);
          ctx.lineTo(p[6], p[7]);
          ctx.closePath();
          ctx.fillStyle = shot.scan ? (hot ? "#362019" : "#112027") : color;
          ctx.fill();
          ctx.strokeStyle = shot.scan
            ? hot
              ? "#ff671d"
              : "#91c2d4"
            : "#0f171d55";
          ctx.stroke();
        }
      );
      ctx.restore();
    },
    dispose() {},
  };
}
// Each worker can fail independently. Unsupported workers and context
// restores use the same builders with the original texture resolution.
function prepare<T>(
  signal: AbortSignal,
  create: () => Worker,
  input?: boolean
) {
  if (typeof Worker === "undefined" || typeof OffscreenCanvas === "undefined")
    return;
  return new Promise<T | undefined>(resolve => {
    const worker = create();
    function finish(result?: T) {
      signal.removeEventListener("abort", cancel);
      worker.terminate();
      resolve(result);
    }
    const cancel = () => finish();
    worker.onmessage = (event: MessageEvent<T>) => finish(event.data);
    worker.onerror = worker.onmessageerror = cancel;
    signal.addEventListener("abort", cancel);
    worker.postMessage(input);
  }).catch(() => undefined); // The host may disable worker scripts.
}

async function prepareCity(signal: AbortSignal, indexed: boolean) {
  const city = await prepare<StreetMesh>(
    signal,
    () =>
      new Worker(new URL("./city.worker.ts", import.meta.url), {
        type: "module",
      }),
    indexed
  );
  if (city || signal.aborted) return city;
  // Keep the city generator out of the main bundle on the worker path.
  const { streetMesh } = await import("./street-mesh");
  if (!signal.aborted) return streetMesh(indexed);
}

async function buildScene(
  gl: WebGLRenderingContext,
  faces: Face[],
  signal: AbortSignal
) {
  const city = prepareCity(signal, !!gl.getExtension("OES_element_index_uint"));
  const maps = prepare<Textures>(
    signal,
    () =>
      new Worker(new URL("./textures.worker.ts", import.meta.url), {
        type: "module",
      })
  );
  const shaders = programs(gl);
  const [prepared, textures] = await Promise.all([city, maps]);
  if (signal.aborted || !prepared) {
    gl.deleteProgram(shaders.city);
    gl.deleteProgram(shaders.ship);
    if (textures)
      for (const map of Object.values(textures))
        if ("close" in map) map.close();
    if (prepared)
      for (const map of [prepared.floor, prepared.lighting])
        if ("close" in map) map.close();
    return;
  }
  return graphics(gl, faces, shaders, prepared, textures);
}

export async function renderer(
  canvas: HTMLCanvasElement,
  signal: AbortSignal,
  request: () => void
): Promise<Engine | undefined> {
  const gl = canvas.getContext("webgl", {
    alpha: true,
    antialias: true,
    powerPreference: "high-performance",
  });
  const faces = makeAirship();
  if (!gl) return raster(canvas, faces, signal);
  let engine: Engine | undefined;
  try {
    engine = await buildScene(gl, faces, signal);
    if (!engine) return;
  } catch {
    if (signal.aborted) return;
    // A canvas bound to WebGL cannot subsequently provide a 2D context.
    const replacement = canvas.cloneNode(false) as HTMLCanvasElement;
    canvas.replaceWith(replacement);
    return raster(replacement, faces, signal);
  }
  canvas.addEventListener(
    "webglcontextlost",
    event => {
      event.preventDefault();
      engine = undefined;
    },
    { signal }
  );
  canvas.addEventListener(
    "webglcontextrestored",
    async () => {
      engine = await buildScene(gl, faces, signal);
      if (engine) request();
    },
    { signal }
  );
  return {
    restoring: () => !engine,
    ready: () => engine?.ready?.() ?? true,
    draw: (shot, angle, view, day) => engine?.draw(shot, angle, view, day),
    bird: (pose, lights) => engine?.bird(pose, lights),
    dispose: () => engine?.dispose(),
  };
}
