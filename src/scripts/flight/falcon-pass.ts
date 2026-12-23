import { falconLayout, falconMesh, flap, part } from "./falcon-mesh";
import { quadMesh, link } from "./gl";
import { plumage } from "./plumage";
import type { Pose } from "./falcon";

const vertex = `
attribute vec3 point, normal;
attribute vec4 vane;
uniform vec3 side, up, eye;
uniform vec4 lens;
varying highp vec4 pattern;
varying highp vec3 surface, position;
void main(){
  vec3 p=point-vec3(0.,0.,.185);
  float depth=5.-dot(p,eye);
  vec2 q=vec2(dot(p,side),dot(p,up))*lens.xy;
  gl_Position=vec4(q+lens.zw*depth,depth*1.7-7.,depth);
  pattern=vane;
  surface=normal;
  position=point;
}`;

const fragment = `
precision highp float;
uniform sampler2D feathers;
uniform vec3 aperture, eye;
varying highp vec4 pattern;
varying highp vec3 surface, position;
void main(){
  // While the camera is inside the eye, preserve the live city below
  // the iris on the optical layer. Only the pupil is transparent there.
  if(distance(gl_FragCoord.xy,aperture.xy)<aperture.z) discard;
  vec3 view=normalize(eye*5.-position+vec3(0.,0.,.185));
  vec3 n=normalize(surface);
  float u=pattern.x, v=pattern.y, id=floor(pattern.z+.5);
  vec3 color;
  float gloss=.05;
  float occlusion=1.;
  if(id==${part.body}.){
    color=texture2D(feathers,vec2((u+.2)/1.6,v)).rgb;
    vec2 orbit=position.xy*vec2(.92,1.1);
    color*=.54+.46*smoothstep(.064,.097,length(orbit));
    // Shadow of the hood and the wing root on the pale breast.
    vec2 under=(position.xy-vec2(.62,-.08))*vec2(2.85,8.4);
    occlusion=1.-.33*exp(-dot(under,under));
    color+=vec3(.086,.07,.041)*smoothstep(.61,.88,v);
  } else if(id<=${part.jaw}.) {
    bool top=id==${part.bill}.;
    float ridge=smoothstep(.12,.8,v);
    vec3 horn=mix(vec3(.245,.323,.38),vec3(.048,.079,.123),ridge);
    float cere=smoothstep(-.254,-.223,u+.014*cos(5.*v));
    vec3 yellow=top?vec3(1.,.66,.066):vec3(.78,.387,.047);
    color=mix(horn,yellow,cere);
    if(top) {
      float d=length(vec2((u+.183)*64.,(v-.452)*14.));
      color+=vec3(.17,.14,.085)*exp(-20.*abs(d-1.06));
      color=mix(vec3(.085,.043,.013),color,smoothstep(.52,1.,d));
      color*=.36+.64*(1.-smoothstep(.73,.86,v));
    } else color*=.4+.6*smoothstep(.08,.36,v);
    gloss=.29;
  }else{
    if(dot(n,view)<0.) n=-n;
    bool covert=id==${part.covert}.;
    bool longVane=id==${part.primary}. || id==${part.tail}.;
    float x=abs(v-.5)*2.;
    color=longVane?vec3(.128,.174,.246):vec3(.207,.294,.39);
    if(id==${part.arm}.) {
      vec3 down=texture2D(feathers,vec2(.55-.21*cos(6.283*v),.022+u*.36)).rgb;
      color=down*vec3(.78,.79,.82);
    }
    else {
      if(covert) color=mix(vec3(.149,.219,.312),vec3(.34,.449,.543),u);
      float bar=smoothstep(.48,.87,cos(32.*u+.94*x+2.7*pattern.w));
      color*=1.-bar*(longVane?.26:.115);
      float quill=1.-smoothstep(.01,.064,x);
      float barb=sin(139.*u-21.*x+3.*sin(11.*u));
      color*=.91+.14*step(.5,v)+.057*barb;
      color+=vec3(.105,.114,.129)*quill*(1.-.72*u);
      color+=vec3(.143,.14,.111)*smoothstep(.84,1.,u)*(.58+.42*x);
      color*=pattern.w;
    }
    occlusion=.67+.33*smoothstep(.13,.93,u);
    gloss=.093;
  }
  vec3 sun=normalize(vec3(-.55,.82,.28));
  float diffuse=.63+.21*n.y+.33*max(0.,dot(n,sun));
  vec3 sky=vec3(.026,.062,.097)*(.67+.58*n.y);
  vec3 back=vec3(1.,.656,.297)*pow(1.-clamp(dot(n,view),0.,1.),3.)
      *smoothstep(-.44,.9,n.y-.37*n.z);
  float glint=pow(max(0.,dot(n,normalize(view+sun))),23.);
  vec3 light=color*diffuse*vec3(1.02,.99,.966)+sky+gloss*glint;
  float rim=id==${part.arm}.?.17:.55;
  gl_FragColor=vec4(light*occlusion+rim*back+vec3(.046,.019,.005)*max(0.,-n.y),1.);
}`;

// Composite the full-size beacon layer onto the hull before drawing any
// flight feathers. Its alpha is premultiplied, just like the city pass.
function shipLights(gl: WebGLRenderingContext) {
  const program = link(
    gl,
    `
    attribute vec2 corner;
    varying mediump vec2 uv;
    void main() {
      uv=vec2(.5,-.5)*corner+.5;
      gl_Position=vec4(corner,0.,1.);
    }`,
    `
    precision mediump float;
    varying mediump vec2 uv;
    uniform sampler2D lights;
    void main(){ gl_FragColor=texture2D(lights,uv); }`
  );
  const quad = quadMesh(
    gl,
    program,
    new Float32Array([-1, -1, 1, -1, 1, 1, -1, 1]),
    { corner: 2 },
    new Uint16Array([0, 1, 2, 0, 2, 3])
  );
  const sampler = gl.getUniformLocation(program, "lights");
  const lamp = gl.createTexture();
  gl.activeTexture(gl.TEXTURE0);
  gl.bindTexture(gl.TEXTURE_2D, lamp);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
  for (const axis of [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T])
    gl.texParameteri(gl.TEXTURE_2D, axis, gl.CLAMP_TO_EDGE);
  return {
    draw(canvas: HTMLCanvasElement) {
      quad.bind();
      gl.activeTexture(gl.TEXTURE0);
      gl.bindTexture(gl.TEXTURE_2D, lamp);
      gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, 1);
      gl.texImage2D(
        gl.TEXTURE_2D,
        0,
        gl.RGBA,
        gl.RGBA,
        gl.UNSIGNED_BYTE,
        canvas
      );
      gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, 0);
      gl.uniform1i(sampler, 0);
      gl.disable(gl.DEPTH_TEST);
      gl.enable(gl.BLEND);
      gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
      quad.draw(0, 1);
      gl.disable(gl.BLEND);
      gl.enable(gl.DEPTH_TEST);
    },
    dispose() {
      gl.deleteTexture(lamp);
      quad.dispose();
    },
  };
}

// The bird is much closer to the lens than either landscape. Give it its
// own depth range but retain the colour image behind the pupil and wings.
export function falconPass(
  gl: WebGLRenderingContext,
  feathers?: ImageBitmap | HTMLCanvasElement
) {
  const background = shipLights(gl);
  const program = link(gl, vertex, fragment);
  const model = falconMesh();
  const data = model.vertices.slice();
  const wings = data.subarray(model.tailStart);
  const mesh = quadMesh(gl, program, data, falconLayout, model.indices, true);
  const texture = gl.createTexture();
  gl.activeTexture(gl.TEXTURE0);
  gl.bindTexture(gl.TEXTURE_2D, texture);
  gl.texImage2D(
    gl.TEXTURE_2D,
    0,
    gl.RGBA,
    gl.RGBA,
    gl.UNSIGNED_BYTE,
    feathers ?? plumage()
  );
  if (feathers && "close" in feathers) feathers.close();
  gl.generateMipmap(gl.TEXTURE_2D);
  for (const axis of [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T])
    gl.texParameteri(gl.TEXTURE_2D, axis, gl.CLAMP_TO_EDGE);
  const uniform = (name: string) => gl.getUniformLocation(program, name);
  const side = uniform("side"),
    up = uniform("up"),
    eye = uniform("eye"),
    lens = uniform("lens"),
    aperture = uniform("aperture"),
    map = uniform("feathers");
  return {
    draw(pose: Pose, lights?: HTMLCanvasElement) {
      if (lights) background.draw(lights);
      const { x0, y0, size, axisX, axisY, eyeDir, beat, dive, hole } = pose;
      const w = gl.drawingBufferWidth,
        h = gl.drawingBufferHeight;
      flap(model, data, beat, dive);
      mesh.update(model.tailStart, wings);
      mesh.bind();
      gl.clear(gl.DEPTH_BUFFER_BIT);
      gl.disable(gl.CULL_FACE);
      gl.activeTexture(gl.TEXTURE0);
      gl.bindTexture(gl.TEXTURE_2D, texture);
      gl.uniform1i(map, 0);
      gl.uniform3fv(side, axisX);
      gl.uniform3fv(up, axisY);
      gl.uniform3fv(eye, eyeDir);
      gl.uniform4f(
        lens,
        (10 * size) / w,
        (10 * size) / h,
        (2 * x0) / w - 1,
        1 - (2 * y0) / h
      );
      gl.uniform3f(aperture, x0, h - y0, hole);
      mesh.draw(0, model.indices.length / 6);
      gl.enable(gl.CULL_FACE);
    },
    dispose() {
      background.dispose();
      mesh.dispose();
      gl.deleteTexture(texture);
    },
  };
}
