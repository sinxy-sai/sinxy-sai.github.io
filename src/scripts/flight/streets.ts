import { makeAtlas } from "./atlas";
import { attributes, link } from "./gl";
import { manhattan } from "./manhattan";
import type { View } from "./passage";

const vertex = `
attribute vec3 point;
attribute vec2 tex;
attribute vec4 skin;
attribute float travel;
uniform vec3 camera, rightAxis, upAxis, forwardAxis;
uniform vec4 frustum;
uniform mediump float time;
varying mediump vec4 paint;
varying highp vec2 uv;
varying highp vec3 ray;
varying mediump float height;
void main() {
  vec3 v=point-camera;
  if(travel>20.) v.x+=travel*time;
  else v.z+=travel*time;
  float z=dot(v,forwardAxis);
  vec2 xy=vec2(dot(v,rightAxis),dot(v,upAxis));
  gl_Position=vec4(xy*frustum.xy+z*frustum.zw,z*1.002-1.5,z);
  ray=v;
  uv=tex;
  height=point.y;
  paint=skin;
}`;
const fragment = `
precision highp float;
varying mediump vec4 paint;
varying highp vec2 uv;
varying highp vec3 ray;
varying mediump float height;
uniform mediump float time;
uniform sampler2D tiles;
uniform vec3 camera;
uniform float daylight;
void main(){
  float id=floor(paint.a+.5);
  vec3 shade=paint.rgb;
  float depth=length(ray);
  vec3 dir=ray/depth;
  bool windowed=id>.5 && id<7.5 || id==18.;
  bool water=id==9.;
  vec2 coord=uv;
  // Match the narrow sign's texel density on both axes. Sampling a full
  // tile vertically would force the inscription onto a very coarse mip.
  if(id==19.) coord.y=.43+.14*coord.y;
  if(water) coord+=vec2(time*.076,-time*.038);
  vec2 page=vec2(mod(id-1.,4.),floor((id-1.)*.25));
  vec3 albedo=texture2D(tiles,(page+.006+fract(coord)*.988)*vec2(.25,.125)).rgb;
  if(id==20. && length(uv-.5)>.49) discard;
  if(id>.5) shade*=albedo;
  vec3 sun=normalize(vec3(.061,.196,1.));
  float towards=max(0.,dot(sun,dir));
  float glare=pow(towards,24.);
  float skyLight=smoothstep(15.,135.,height);
  float emit=shade.r*smoothstep(.11,.31,shade.r-shade.b);
  if(windowed){
    float pane=step(albedo.r,albedo.b);
    float reflectedSun=exp(-abs(dir.x-.07)*14.)*smoothstep(-.55,.23,dir.y);
    shade+=pane*(vec3(.12,.19,.22)*(skyLight+.14)+vec3(1.,.53,.18)*reflectedSun*.68);
    shade+=vec3(1.,.48,.14)*pow(emit,2.)*.95;
  }
  float day=daylight;
  vec3 fill=mix(vec3(.33,.44,.55),vec3(.7,.79,.84),day);
  vec3 key=mix(vec3(1.,.66,.38),vec3(1.25,.92,.63),day);
  float lit=.12+.62*skyLight+.26*glare;
  shade*=mix(fill,key,lit);
  if(id!=14.) shade+=vec3(1.,.6,.29)*emit*.56;
  if(id>18.5)shade+=albedo*(1.-day)*.24;
  if(id==14.) shade*=vec3(.9,.92,1.04);
  if(id==0. && height>=19. && height<19.12){
    float rain=texture2D(tiles,vec2(.006,.253)+fract((ray.xz+camera.xz)*.064)*vec2(.238,.119)).r;
    shade+=vec3(.65,.35,.21)*glare*(.13+rain*.5);
  }
  if(water){
    float wave=albedo.r-.27;
    float glint=exp(-abs(dir.x-.06+wave*.32)*10.);
    shade=albedo*mix(vec3(.45,.52,.63),vec3(.95,1.,1.),day);
    shade+=vec3(1.,.57,.22)*glint*(.24+max(0.,wave)*6.);
  }
  vec3 fog=mix(vec3(.39,.41,.46),vec3(.68,.69,.66),day);
  fog+=glare*vec3(.32,.14,.03);
  fog+=smoothstep(270.,700.,depth)*vec3(.1,.075,.055);
  float haze=1.-exp(-max(0.,depth-18.)*(.00157+.00053*glare));
  shade=mix(shade,fog,min(.93,haze));
  shade+=glare*glare*vec3(.095,.044,.019);
  float distanceFade=mix(1.-smoothstep(565.,738.,depth),1.-smoothstep(275.,490.,depth),smoothstep(15.,17.,time));
  float alpha=distanceFade;
  gl_FragColor=vec4(shade*alpha,alpha);
}`;

// Generate the static street geometry once. Only time, daylight and the
// optical basis change per frame; traffic moves in the vertex shader.
export function streets(gl: WebGLRenderingContext) {
  const program = link(gl, vertex, fragment);
  const faces = manhattan();
  const data = new Float32Array(faces.length * 60);
  let k = 0;
  for (const f of faces) {
    const { paint, tile, width, height, velocity } = f;
    for (const i of [0, 1, 2, 0, 2, 3]) {
      const [x, y, z] = f.corners[i];
      data[k++] = x;
      data[k++] = y;
      data[k++] = z;
      data[k++] = i === 1 || i === 2 ? width : 0;
      data[k++] = i >= 2 ? height : 0;
      data[k++] = (paint >> 16) / 255;
      data[k++] = ((paint >> 8) & 255) / 255;
      data[k++] = (paint & 255) / 255;
      data[k++] = tile;
      data[k++] = velocity;
    }
  }
  const mesh = attributes(gl, program, data, {
    point: 3,
    tex: 2,
    skin: 4,
    travel: 1,
  });
  const texture = gl.createTexture();
  gl.bindTexture(gl.TEXTURE_2D, texture);
  gl.texImage2D(
    gl.TEXTURE_2D,
    0,
    gl.RGBA,
    gl.RGBA,
    gl.UNSIGNED_BYTE,
    makeAtlas()
  );
  gl.texParameteri(
    gl.TEXTURE_2D,
    gl.TEXTURE_MIN_FILTER,
    gl.LINEAR_MIPMAP_LINEAR
  );
  gl.generateMipmap(gl.TEXTURE_2D);
  const uniform = (key: string) => gl.getUniformLocation(program, key);
  const eye = uniform("camera"),
    right = uniform("rightAxis"),
    up = uniform("upAxis"),
    forward = uniform("forwardAxis"),
    frustum = uniform("frustum"),
    time = uniform("time"),
    daylight = uniform("daylight");
  return {
    draw(view: View, day: boolean) {
      mesh.bind();
      gl.disable(gl.CULL_FACE);
      gl.enable(gl.BLEND);
      gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
      gl.bindTexture(gl.TEXTURE_2D, texture);
      gl.uniform3fv(eye, view.position);
      gl.uniform3fv(right, view.right);
      gl.uniform3fv(up, view.up);
      gl.uniform3fv(forward, view.forward);
      gl.uniform4f(
        frustum,
        view.focal * 2,
        view.focal * view.aspect * 2,
        view.x * 2 - 1,
        1 - view.y * 2
      );
      gl.uniform1f(time, view.t);
      gl.uniform1f(daylight, day ? 1 : 0);
      gl.drawArrays(gl.TRIANGLES, 0, data.length / 10);
      gl.disable(gl.BLEND);
      gl.enable(gl.CULL_FACE);
    },
    dispose() {
      mesh.dispose();
      gl.deleteTexture(texture);
    },
  };
}
