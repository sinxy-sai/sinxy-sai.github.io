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

type Draw = (shot: Shot, angle: number) => void;
type Engine = { draw: Draw; dispose: () => void };

function graphics(gl: WebGLRenderingContext, faces: Face[]): Engine {
  const program = gl.createProgram()!;
  for (const [kind, src] of [
    [gl.VERTEX_SHADER, vertex],
    [gl.FRAGMENT_SHADER, fragment],
  ] as const) {
    const shader = gl.createShader(kind)!;
    gl.shaderSource(shader, src);
    gl.compileShader(shader);
    if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS))
      throw Error(gl.getShaderInfoLog(shader) ?? "shader");
    gl.attachShader(program, shader);
    gl.deleteShader(shader);
  }
  gl.linkProgram(program);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS))
    throw Error(gl.getProgramInfoLog(program) ?? "program");
  gl.useProgram(program);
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
  const buffer = gl.createBuffer(),
    triangles = gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
  gl.bufferData(gl.ARRAY_BUFFER, data, gl.STATIC_DRAW);
  gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, triangles);
  gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, indices, gl.STATIC_DRAW);
  let offset = 0;
  for (const name of ["point", "normal", "albedo", "offset", "st", "motor"]) {
    const i = gl.getAttribLocation(program, name),
      size = name === "st" ? 2 : 3;
    gl.enableVertexAttribArray(i);
    gl.vertexAttribPointer(i, size, gl.FLOAT, false, stride * 4, offset * 4);
    offset += size;
  }
  const uniform = (name: string) => gl.getUniformLocation(program, name);
  const side = uniform("side"),
    up = uniform("up"),
    eye = uniform("eye"),
    target = uniform("target"),
    motion = uniform("motion"),
    lens = uniform("lens");
  gl.enable(gl.DEPTH_TEST);
  gl.enable(gl.CULL_FACE);
  gl.clearColor(0, 0, 0, 0);
  return {
    draw(shot, angle) {
      const basis = camera(shot);
      const w = gl.drawingBufferWidth,
        h = gl.drawingBufferHeight;
      const focal = shot.distance * shot.zoom;
      gl.viewport(0, 0, w, h);
      gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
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
      gl.drawElements(gl.TRIANGLES, indices.length, gl.UNSIGNED_SHORT, 0);
    },
    dispose() {
      gl.deleteBuffer(buffer);
      gl.deleteBuffer(triangles);
      gl.deleteProgram(program);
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
function raster(canvas: HTMLCanvasElement, faces: Face[]): Engine {
  const ctx = canvas.getContext("2d")!;
  return {
    draw(shot, angle) {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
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
    },
    dispose() {},
  };
}
export function renderer(
  canvas: HTMLCanvasElement,
  signal: AbortSignal,
  request: () => void
): Engine {
  const faces = makeAirship();
  const gl = canvas.getContext("webgl", {
    alpha: true,
    antialias: true,
    powerPreference: "low-power",
  });
  if (!gl) return raster(canvas, faces);
  let engine: Engine;
  try {
    engine = graphics(gl, faces);
  } catch {
    // A canvas bound to WebGL cannot subsequently provide a 2D context.
    const replacement = canvas.cloneNode(false) as HTMLCanvasElement;
    canvas.replaceWith(replacement);
    return raster(replacement, faces);
  }
  canvas.addEventListener("webglcontextlost", event => event.preventDefault(), {
    signal,
  });
  canvas.addEventListener(
    "webglcontextrestored",
    () => {
      engine = graphics(gl, faces);
      request();
    },
    { signal }
  );
  return {
    draw: (shot, angle) => engine.draw(shot, angle),
    dispose: () => engine.dispose(),
  };
}
