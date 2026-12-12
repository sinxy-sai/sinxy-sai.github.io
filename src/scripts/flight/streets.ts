import { makeAtlas } from "./atlas";
import { attributes, link } from "./gl";
import { manhattan } from "./manhattan";
import { windows } from "./facades";
import { districtAtlas } from "./district";
import { farPlane, partition, ranges, visibility, type Lens } from "./sectors";
import { pondMirror } from "./reflection";
import type { View } from "./passage";

const vertex = `
attribute vec3 point;
attribute vec4 tex;
attribute vec4 skin;
attribute float travel;
uniform vec3 camera, rightAxis, upAxis, forwardAxis;
uniform vec4 frustum;
uniform mediump float time;
varying mediump vec4 paint;
varying highp vec2 uv;
varying mediump vec2 axis;
varying highp vec3 ray;
varying mediump float height;
void main() {
  vec3 v=point-camera;
  if(skin.a>=45.&&skin.a<48.)v.x+=(1.-tex.y)*sin(time*2.2+point.z*.31)*.23;
  if(travel>20.) v.x+=travel*time;
  else v.z+=travel*time;
  float z=dot(v,forwardAxis);
  vec2 xy=vec2(dot(v,rightAxis),dot(v,upAxis));
  gl_Position=vec4(xy*frustum.xy+z*frustum.zw,z*(1.+1.5/${farPlane}.)-1.5,z);
  ray=v;
  uv=tex.xy;
  axis=tex.zw;
  height=point.y;
  paint=skin;
}`;
const fragment = `
precision highp float;
varying mediump vec4 paint;
varying highp vec2 uv;
varying mediump vec2 axis;
varying highp vec3 ray;
varying mediump float height;
uniform mediump float time;
uniform sampler2D tiles, district, reflected;
uniform vec2 screen;
uniform vec2 visibility;
uniform float mirror;
uniform vec3 camera;
uniform float daylight;
${windows}
void main(){
  float id=floor(paint.a+.5);
  if(mirror<0. && (height<19.6 || id==49.)) discard;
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
  #ifdef USE_DERIVATIVES
    vec2 pixel=fwidth(uv);
  #else
    vec2 pixel=vec2(depth*.000048);
  #endif
  if(windowed)albedo=facade(id,dir,albedo,pixel,axis);
  if(id==20. && length(uv-.5)>.49) discard;
  if(id>.5) shade*=albedo;
  float azimuth=-3.14159*smoothstep(21.22,24.04,time);
  vec3 sun=normalize(vec3(.061*cos(azimuth)+sin(azimuth),.196,cos(azimuth)-.061*sin(azimuth)));
  float towards=max(0.,dot(sun,dir));
  float glare=pow(towards,24.);
  float skyLight=smoothstep(15.,135.,height);
  float emit=shade.r*smoothstep(.11,.31,shade.r-shade.b);
  if(windowed){
    float pane=step(albedo.r,albedo.b);
    float reflectedSun=exp(-abs(dir.x-sun.x)*14.)*smoothstep(-.55,.23,dir.y);
    shade+=pane*(vec3(.068,.116,.157)*(skyLight+.14)+vec3(1.,.53,.18)*reflectedSun*.48);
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
  vec3 world=ray+camera;
  if(id>32.5 && id<48.5) {
    vec2 cell=vec2(mod(id-33.,4.),floor((id-33.)*.25));
    vec2 xy=uv;
    if(id==34.)xy.x+=.123*time;
    if(id==37.||id==43.)xy.x+=.012*sin(time*3.+xy.y*5.);
    vec2 st=(id>=45. && id<=47.) ? clamp(xy,.004,.996) : fract(xy);
    vec4 ink=texture2D(district,(cell+.006+.988*st)*.25);
    if(id<44.5) {
      float flash=1.-smoothstep(.015,.095,abs(fract(xy.x*.73+xy.y*.35-time*.31+id*.31)-.5));
      float scan=1.-.14*(1.-smoothstep(.001,.009,pixel.y))*sin(xy.y*670.);
      shade=ink.rgb*(1.19+.075*sin(time*3.2+id))*scan;
      shade+=flash*vec3(.29,.23,.16);
    }else{
      if(ink.a<.38)discard;
      float grain=.8+.23*noise2(floor(world.xz*.51));
      shade=ink.rgb*paint.rgb*mix(vec3(.99,.88,.73),vec3(1.21,1.15,.92),day)*grain;
      if(id<47.5)shade*=1.42-.68*uv.y;
    }
  }
  if(id==49.) {
    vec2 waterUV=world.xz*.062;
    float ripple=texture2D(tiles,vec2(.006,.253)+fract(waterUV+vec2(time*.057,time*.052))*vec2(.238,.119)).r;
    float tower=noise2(vec2(floor((world.x+8.*ripple)*.154),88.));
    float mirrored=smoothstep(960.,1058.,world.z+14.*ripple-24.*tower);
    shade=mix(vec3(.053,.198,.202),vec3(.298,.543,.634),mirrored);
    if(mirror>0.){
      float wave=ripple-.25;
      vec2 scroll=vec2(wave*.057, wave*.104+sin(world.z*9.+time)*.002);
      vec4 reflection=texture2D(reflected,gl_FragCoord.xy/screen+scroll);
      float strength=smoothstep(19.5,20.4,time)*(1.-smoothstep(24.2,24.85,time));
      shade=mix(shade,vec3(.04,.123,.14)+reflection.rgb*vec3(.87,.94,.91),
          strength*reflection.a*(.86-.33*abs(dir.y)));
    }
    float glimmer=exp(-abs(dir.x-sun.x+.64*(ripple-.27))*8.);
    shade+=vec3(1.,.594,.238)*glimmer*(.41+max(0.,ripple-.21)*4.);
    shade+=vec3(.09,.17,.21)*(ripple-.16);
  }
  if(id==50.) shade=paint.rgb*1.6;
  if(id==51.) {
    float r=length(uv-.5);
    if(r>.49)discard;
    shade=mix(vec3(.055,.126,.076),vec3(.263,.382,.13),smoothstep(.27,.51,r));
  }
  if(id==52.){
    // Keep mullions plumb on the triangular faces of One World Trade.
    float column=dot(world.xz,axis)/1.78;
    float frame=line(fract(column)-.5,.032,min(.15,depth*.00048));
    float light=noise2(vec2(floor(column+.5),floor(height*.38)));
    float glow=exp(-abs(dir.x+.27)*18.);
    shade=paint.rgb*(.59+.39*light+.32*skyLight);
    shade+=vec3(.995,.62,.24)*glow*.44+vec3(.24,.31,.32)*frame;
    shade+=vec3(.79,.47,.19)*step(.975,light);
  }
  if(id==53.) {
    float mow=sin(dot(world.xz,vec2(.42,.19)));
    float speck=noise2(floor(world.xz*.87));
    shade=paint.rgb*vec3(.94,.99,.82)*(.8+.088*mow+.104*speck);
  }
  if(world.z>683.&&world.z<919.&&id<32.5){
    float plaza=smoothstep(683.,758.,world.z)*(1.-smoothstep(870.,919.,world.z))*(1.-smoothstep(19.,69.,height));
    float band=sin(world.z*.19+time*.85+world.x*.36);
    vec3 neon=mix(vec3(.015,.142,.209),vec3(.36,.028,.072),.5+.5*band);
    shade+=neon*plaza*exp(-abs(world.x-80.)*.037)*(.55+.4*noise2(floor(vec2(world.x*6.,world.z*2.))));
  }
  vec3 fog=mix(vec3(.39,.41,.46),vec3(.68,.69,.66),day);
  fog+=glare*vec3(.32,.14,.03);
  fog+=smoothstep(270.,700.,depth)*vec3(.1,.075,.055);
  float haze=1.-exp(-max(0.,depth-27.)*(.00139+.00046*glare));
  // Backlight the north frontage in successive planes. Near masonry
  // stays cool while the blocks above it recede into the sunset.
  float north=smoothstep(1110.,1670.,world.z);
  float farRow=smoothstep(1650.,2020.,world.z);
  vec3 air=mix(vec3(.122,.168,.237),vec3(.49,.542,.58),day);
  air+=vec3(.144,.048,.015)*glare + vec3(.54,.32,.203)*farRow;
  fog=mix(fog,air,north);
  haze*=1.-north*(.31-.28*farRow);
  shade=mix(shade,fog,min(.93,haze));
  shade+=glare*glare*vec3(.095,.044,.019);
  if(windowed && world.z>1500.){
    // Group adjacent windows into suites. Keeping these highlights wider
    // than a single pane avoids flickering in the long shot.
    vec2 bay=vec2(dot(world.xz,axis)*.204,world.y*.218);
    float light=noise2(floor(bay)+floor(dot(world.xz,vec2(axis.y,-axis.x))+.27));
    vec2 inset=abs(fract(bay)-.5);
    float glow=(1.-smoothstep(.14,.46,inset.x))*(1.-smoothstep(.07,.40,inset.y));
    shade+=vec3(.94,.555,.224)*glow*smoothstep(.75,.97,light)*north*(.63-.37*day-.23*farRow);
  }
  float alpha=1.-smoothstep(visibility.x,visibility.y,depth);
  gl_FragColor=vec4(shade*alpha,alpha);
}`;

// Generate the static street geometry once. Only time, daylight and the
// optical basis change per frame; traffic moves in the vertex shader.
export function streets(gl: WebGLRenderingContext) {
  const prefix = gl.getExtension("OES_standard_derivatives")
    ? "#extension GL_OES_standard_derivatives : enable\n#define USE_DERIVATIVES\n"
    : "";
  const program = link(gl, vertex, prefix + fragment);
  const { panels: faces, sectors } = partition(manhattan());
  const data = new Float32Array(faces.length * 72);
  let k = 0;
  for (const f of faces) {
    const { paint, tile, width, height, velocity } = f;
    const [a, b] = f.corners;
    const dx = b[0] - a[0],
      dz = b[2] - a[2],
      run = Math.hypot(dx, dz) || 1;
    for (const i of [0, 1, 2, 0, 2, 3]) {
      const [x, y, z] = f.corners[i];
      data[k++] = x;
      data[k++] = y;
      data[k++] = z;
      data[k++] = f.start + (i === 1 || i === 2 ? width : 0);
      data[k++] = i >= 2 ? height : 0;
      data[k++] = dx / run;
      data[k++] = dz / run;
      data[k++] = (paint >> 16) / 255;
      data[k++] = ((paint >> 8) & 255) / 255;
      data[k++] = (paint & 255) / 255;
      data[k++] = tile;
      data[k++] = velocity;
    }
  }
  const mesh = attributes(gl, program, data, {
    point: 3,
    tex: 4,
    skin: 4,
    travel: 1,
  });
  function upload(source: HTMLCanvasElement) {
    const texture = gl.createTexture();
    gl.bindTexture(gl.TEXTURE_2D, texture);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, source);
    gl.texParameteri(
      gl.TEXTURE_2D,
      gl.TEXTURE_MIN_FILTER,
      gl.LINEAR_MIPMAP_LINEAR
    );
    gl.generateMipmap(gl.TEXTURE_2D);
    const anisotropy = gl.getExtension("EXT_texture_filter_anisotropic");
    if (anisotropy)
      gl.texParameterf(
        gl.TEXTURE_2D,
        anisotropy.TEXTURE_MAX_ANISOTROPY_EXT,
        Math.min(4, gl.getParameter(anisotropy.MAX_TEXTURE_MAX_ANISOTROPY_EXT))
      );

    return texture;
  }
  const pond = pondMirror(gl);
  const texture = upload(makeAtlas()),
    art = upload(districtAtlas());
  const uniform = (key: string) => gl.getUniformLocation(program, key);
  const eye = uniform("camera"),
    right = uniform("rightAxis"),
    up = uniform("upAxis"),
    forward = uniform("forwardAxis"),
    frustum = uniform("frustum"),
    time = uniform("time"),
    distance = uniform("visibility"),
    daylight = uniform("daylight"),
    mirror = uniform("mirror"),
    screen = uniform("screen"),
    waterUnit = uniform("reflected"),
    artUnit = uniform("district");
  function project(lens: Lens) {
    gl.uniform3fv(eye, lens.position);
    gl.uniform3fv(right, lens.right);
    gl.uniform3fv(up, lens.up);
    gl.uniform3fv(forward, lens.forward);
    for (const { first, count } of ranges(sectors, lens))
      gl.drawArrays(gl.TRIANGLES, first * 6, count * 6);
  }
  return {
    draw(view: View, day: boolean) {
      mesh.bind();
      gl.disable(gl.CULL_FACE);
      gl.enable(gl.BLEND);
      gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
      gl.activeTexture(gl.TEXTURE1);
      gl.bindTexture(gl.TEXTURE_2D, art);
      gl.uniform1i(artUnit, 1);
      gl.activeTexture(gl.TEXTURE0);
      gl.bindTexture(gl.TEXTURE_2D, texture);
      gl.uniform4f(
        frustum,
        view.focal * 2,
        view.focal * view.aspect * 2,
        view.x * 2 - 1,
        1 - view.y * 2
      );
      gl.uniform1f(time, view.t);
      const { start, end } = visibility(view.t);
      gl.uniform2f(distance, start, end);
      gl.uniform1f(daylight, day ? 1 : 0);
      // The reflection pass must never sample its own colour attachment.
      gl.uniform1i(waterUnit, 0);
      const reflect = pond.ready && view.t > 19.5 && view.t < 24.85;
      if (reflect) {
        gl.uniform1f(mirror, -1);
        pond.draw(view, project);
        gl.uniform1i(waterUnit, 2);
        gl.uniform2f(screen, gl.drawingBufferWidth, gl.drawingBufferHeight);
      }
      gl.uniform1f(mirror, reflect ? 1 : 0);
      project(view);
      gl.disable(gl.BLEND);
      gl.enable(gl.CULL_FACE);
    },
    dispose() {
      pond.dispose();
      mesh.dispose();
      gl.deleteTexture(texture);
      gl.deleteTexture(art);
    },
  };
}
