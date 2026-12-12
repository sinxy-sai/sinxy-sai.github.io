import { streetMesh, type StreetMesh } from "./street-mesh";
import { makeAtlas, material } from "./atlas";
import { surfaces, surfaceGrain } from "./surfaces";
import { foliageMap } from "./canopy";
import { water } from "./central-park";
import { riverLevel } from "./bridge";
import { ferryTrip } from "./waterfront";
import { link, quadMesh } from "./gl";
import { windows } from "./facades";
import { districtAtlas, panel } from "./district";
import { retailAtlas, sign } from "./retail";
import { farPlane, ranges, visibility, type Lens } from "./sectors";
import { waterMirror } from "./reflection";
import { sunDirection, type View } from "./passage";

const vertex = `
attribute vec3 point, normal;
varying mediump vec3 faceNormal;
attribute vec4 tex;
attribute vec4 skin;
attribute vec2 travel;
uniform vec3 camera, rightAxis, upAxis, forwardAxis;
uniform vec4 frustum;
uniform mediump float time;
varying mediump vec4 paint;
varying highp vec2 uv;
varying mediump vec2 axis;
varying highp vec3 ray;
varying highp float height;
void main() {
  vec3 v=point-camera;
  faceNormal=normal;
  v.xz+=travel*time;
  // Carry the rest position through the projection so leaves sway with
  // their branches instead of swimming through the texture.
  ray=v;
  if(skin.a==${panel.leaves}.) {
    v.x+=.087*sin(time*1.78+point.x*.39+point.z*.33)*smoothstep(20.,32.,point.y);
  }
  float z=dot(v,forwardAxis);
  vec2 xy=vec2(dot(v,rightAxis),dot(v,upAxis));
  gl_Position=vec4(xy*frustum.xy+z*frustum.zw,z*(1.+1.5/${farPlane}.)-1.5,z);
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
varying highp float height;
uniform mediump float time;
uniform sampler2D tiles, district, reflected, ground, retail;
uniform vec2 screen;
uniform vec2 visibility;
uniform float mirror, clipHeight;
uniform vec3 camera;
uniform float daylight;
${windows}
${surfaces}
void main(){
  #ifdef USE_LOG_DEPTH
    gl_FragDepthEXT=log2(1.+1./gl_FragCoord.w)/log2(1.+${farPlane}.);
  #endif
  float coverage=1.;
  float id=floor(paint.a+.5);
  if(mirror<0. && (height<=clipHeight || id==49. || id==9.)) discard;
  if(id==${panel.contact}.) {
    float alpha=.79*(1.-smoothstep(.16,.51,length(uv-.5)));
    alpha*=1.-smoothstep(visibility.x,visibility.y,length(ray));
    gl_FragColor=vec4(paint.rgb*alpha*.41,alpha);
    return;
  }
  vec3 shade=paint.rgb;
  float depth=length(ray);
  vec3 dir=ray/depth;
  vec3 world=ray+camera;
  vec3 n=normalize(faceNormal);
  vec3 normalDir=dot(n,dir)>0.?-n:n;
  bool windowed=id>.5 && id<7.5 || id==18.;
  bool water=id==9.;
  vec2 coord=uv;
  // Match the narrow sign's texel density on both axes. Sampling a full
  // tile vertically would force the inscription onto a very coarse mip.
  if(id==19.) coord.y=.43+.14*coord.y;
  if(water) coord+=vec2(time*.076,-time*.038);
  vec3 albedo=vec3(1.);
  #ifdef USE_GRAD
    vec2 delta=coord*vec2(.247,.1235);
    vec2 dx=dFdx(delta), dy=dFdy(delta);
  #endif
  if(id>.5 && id<32.5){
    vec2 page=vec2(mod(id-1.,4.),floor((id-1.)*.25));
    vec2 tileUV=(page+.006+fract(coord)*.988)*vec2(.25,.125);
    #ifdef USE_GRAD
      albedo=texture2DGradEXT(tiles,tileUV,dx,dy).rgb;
    #else
      albedo=texture2D(tiles,tileUV).rgb;
    #endif
  }
  #ifdef USE_DERIVATIVES
    vec2 pixel=fwidth(uv);
    vec3 footprint=fwidth(world)*.6;
  #else
    vec2 pixel=vec2(depth*.000048);
    vec3 footprint=vec3(depth*.00062);
  #endif
  if(windowed)albedo=facade(id,dir,albedo,pixel,axis);
  if(id==20. && length(uv-.5)>.49) discard;
  shade*=albedo;
  vec3 sun=normalize(vec3(${sunDirection.map(n => n.toFixed(4)).join(",")}));
  float towards=max(0.,dot(sun,dir));
  float glare=pow(towards,24.);
  float skyLight=smoothstep(15.,135.,height);
  float emit=shade.r*smoothstep(.11,.31,shade.r-shade.b);
  if(windowed){
    float pane=smoothstep(-.035,.035,albedo.b-albedo.r);
    float reflectedSun=exp(-abs(dir.x-sun.x)*14.)*smoothstep(-.55,.23,dir.y)*max(0.,dir.z);
    shade+=pane*(vec3(.068,.116,.157)*(skyLight+.14)+vec3(1.,.53,.18)*reflectedSun*.48);
    shade+=vec3(1.,.48,.14)*pow(emit,2.)*.95;
  }
  float day=daylight;
  vec3 fill=mix(vec3(.33,.44,.55),vec3(.7,.79,.84),day);
  vec3 key=mix(vec3(1.,.66,.38),vec3(1.25,.92,.63),day);
  float lit=.12+.62*skyLight+.26*glare;
  shade*=mix(fill,key,lit);
  if(id!=14.) shade+=vec3(1.,.6,.29)*emit*.56;
  if(id>18.5 && id<32.5)shade+=albedo*(1.-day)*.24;
  if(id==${material.theatreNames}. || id==${material.avenueNames}.)
    shade=albedo*paint.rgb*(1.14-.23*day);
  if(id==0. || id==14. || id==${panel.limestone}. || id==${panel.bronze}.) {
    float facing=max(0.,dot(normalDir,normalize(vec3(.68,.79,.43))));
    float bounce=max(0.,normalDir.y);
    float falloff=.82+.28*facing+.125*bounce;
    shade*=falloff;
    if(id==14.) {
      vec2 st=world.xy+world.z*vec2(.7,-.56);
      vec3 stone=texture2D(grainMap,st*.103).rgb-.5;
      shade*=vec3(1.05,1.07,1.13)*(1.+.17*stone.r+.16*stone.b);
    }
    if(id==${panel.limestone}. && abs(normalDir.y)<.4)
      shade=masonry(world,n,shade,vec2(max(footprint.x,footprint.z)*.51,footprint.y*1.32));
    if(id==${panel.bronze}.) {
      vec3 r=reflect(dir,normalDir);
      float spec=pow(max(0.,dot(r,sun)),18.);
      shade+=vec3(.081,.142,.163)*max(0.,r.y+.18)+vec3(.75,.44,.175)*spec;
    }
  }
  if(id==${panel.asphalt}. || id==${panel.avenue}. || id==${panel.paving}.)
    shade=pavement(world,dir,paint.rgb,id,glare,day,footprint.xz);
  if(id==${panel.transom}.) {
    vec2 st=vec2(world.x+world.z,world.y);
    float pane=noise2(floor(st*vec2(.5,.31)));
    float blind=.5+.5*cos(world.y*4.);
    float light=.55+.31*pane+.14*blind;
    vec3 sky=vec3(.19,.36,.49)*(1.-abs(dot(dir,normalDir)));
    float band=exp(-abs(dir.x-.21)*7.);
    shade=paint.rgb*light+sky+vec3(.33,.20,.095)*band;
  }
  if(height>18.98 && height<22.5 && id!=50. && id!=49. && world.z<944.)
    shade=mix(shade,streetLighting(world,shade,day),1.-smoothstep(19.7,22.5,height));
  if(water){
    float wave=albedo.r-.27;
    float glint=exp(-abs(dir.x-.06+wave*.32)*10.);
    shade=albedo*mix(vec3(.45,.52,.63),vec3(.95,1.,1.),day);
    if(mirror>0.) {
      vec3 waves=texture2D(grainMap,world.xz*vec2(.047,.13)+time*.028).rgb-.5;
      vec2 offset=vec2(waves.b*.006+wave*.07,wave*.14+waves.g*.004);
      vec4 reflectedBank=texture2D(reflected,gl_FragCoord.xy/screen+offset);
      float strength=(1.-smoothstep(5.25,6.2,time))*reflectedBank.a;
      shade=mix(shade,vec3(.023,.057,.079)+reflectedBank.rgb*.94,strength*.79);
      float stern=${ferryTrip.x}.-12.+time*${ferryTrip.speed}-world.x;
      float wake=abs(world.z-${ferryTrip.z}.)-4.25-stern*.24;
      float foam=(1.-smoothstep(.18,1.88,abs(wake+wave*6.+waves.b)));
      foam*=smoothstep(-2.,3.,stern)*(1.-smoothstep(10.,43.,stern));
      shade+=vec3(.53,.71,.72)*foam*(.7+waves.g);
    }
    shade+=vec3(1.,.57,.22)*glint*(.24+max(0.,wave)*6.);
  }
  if(id==${panel.leaves}.)shade=canopy(world,n,dir,sun,paint.rgb,day);
  if(id>32.5 && id<48.5) {
    vec2 cell=vec2(mod(id-33.,4.),floor((id-33.)*.25));
    vec2 xy=uv;
    if(id==34.)xy.x+=.123*time;
    if(id==37.||id==43.)xy.x+=.012*sin(time*3.+xy.y*5.);
    vec2 st=fract(xy);
    vec2 sheet=(cell+.006+.988*st)*.25;
    #ifdef USE_GRAD
      vec4 ink=texture2DGradEXT(district,sheet,dFdx(xy)*.247,dFdy(xy)*.247);
    #else
      vec4 ink=texture2D(district,sheet);
    #endif
    if(id<44.5) {
      float flash=1.-smoothstep(.015,.095,abs(fract(xy.x*.73+xy.y*.35-time*.31+id*.31)-.5));
      float scan=1.-.14*(1.-smoothstep(.001,.009,pixel.y))*sin(xy.y*670.);
      shade=ink.rgb*(1.19+.075*sin(time*3.2+id))*scan;
      shade+=flash*vec3(.29,.23,.16);
    }else if(id<47.5) {
      shade=ink.rgb*paint.rgb*(1.04-.12*day);
    }else{
        float grain=.8+.23*noise2(floor(world.xz*.51));
        shade=ink.rgb*paint.rgb*mix(vec3(.99,.88,.73),vec3(1.21,1.15,.92),day)*grain;
        vec3 mask=texture2D(ground,uv/vec2(13.,22.)).rgb;
        float mow=sin(dot(world.xz,vec2(.42,.19)));
        float speck=noise2(floor(world.xz*.87));
        vec3 meadow=vec3(.534,.676,.26)*(.8+.088*mow+.104*speck);
        shade=mix(shade,meadow,mask.b);
        shade=mix(shade,vec3(.677,.571,.423)*(.85+.24*day+.1*speck),mask.g);
        shade*=1.-mask.r*vec3(.8,.71,.49);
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
  if(id>=${sign.shack}. && id<=${sign.tickets}.) {
    float slot=id-${sign.shack}.;
    vec2 cell=vec2(mod(slot,4.),floor(slot*.25));
    vec2 st=(cell+.009+.982*fract(uv))*vec2(.25,.125);
    #ifdef USE_GRAD
      vec3 ink=texture2DGradEXT(retail,st,dx,dy).rgb;
    #else
      vec3 ink=texture2D(retail,st).rgb;
    #endif
    float glow=1.-smoothstep(.23,.54,max(abs(uv.x-.5),abs(uv.y-.5)));
    shade=ink*paint.rgb*vec3(1.,.97,.925)*(.9+.17*glow-.08*day);
    if(id>=${sign.trianon}. && id<=${sign.lock}.) {
      float side=abs(n.x);
      shade=ink*paint.rgb*mix(vec3(1.09,.95,.83),vec3(.74,.81,.93),side);
      vec3 r=reflect(dir,normalDir);
      float streak=pow(max(0.,1.-abs(r.x+.34)),8.);
      if(id==${sign.lock}.) shade+=vec3(.44,.34,.23)*streak;
    }
    if(id>=${sign.palace}.) {
      float sweep=fract(uv.x*.6+uv.y*.26-.22*time+id*.17);
      float leds=1.-.129*cos(uv.y*726.)*(1.-smoothstep(.001,.009,pixel.y));
      float flare=1.-smoothstep(.02,.134,abs(sweep-.55));
      shade=ink*leds*(1.16+.28*flare+.054*sin(time*2.4+id));
      if(id==${sign.palace}. || id==${sign.tickets}.) {
        float edge=smoothstep(.393,.424,abs(uv.x-.5));
        shade+=edge*vec3(.37,.26,.13)*(.5+.5*sin(time*5.-uv.y*42.));
      }
    }
  }
  if(id==${panel.whiteSteel}. || id==${panel.freestone}.) {
    // Warm direct light and cool sky fill separate the facets of the ribs
    // and the deep reveals on the museum, even on the shaded side.
    float facing=max(0.,dot(normalDir,normalize(vec3(.63,.68,-.38))));
    float light=.5+.5*normalDir.y;
    vec3 ambient=vec3(.33,.42,.55)+light*vec3(.23,.24,.23);
    shade=paint.rgb*(ambient+vec3(.61,.48,.31)*facing+.09*day);
    if(id==${panel.whiteSteel}.) {
      float rim=pow(1.-clamp(abs(dot(dir,n)),0.,1.),3.);
      float top=smoothstep(22.,39.,height);
      shade+=vec3(.16,.15,.13)*rim+vec3(.29,.216,.112)*top;
    } else if(abs(n.y)<.4)
      shade=masonry(world,n,shade,vec2(max(footprint.x,footprint.z)*.51,footprint.y*1.32));
  }
  if(id==${panel.skylight}.) {
    vec3 r=reflect(dir,normalDir);
    float glint=pow(max(0.,dot(r,sun)),16.);
    shade=paint.rgb*(.64+.42*max(0.,r.y))+.53*glint*vec3(1.,.68,.39);
    shade+=vec3(.13,.22,.3)*pow(1.-clamp(abs(dot(dir,n)),0.,1.),2.);
  }
  if(id==${panel.wheel}.){
    float r=length(uv-.5);
    if(r>.5)discard;
    float hub=1.-smoothstep(.22,.26,r);
    shade=mix(vec3(.047,.059,.071),vec3(.384,.412,.43),hub);
    shade+=vec3(.15,.17,.19)*line(r-.276,.017,min(.06,pixel.y));
    shade*=.67+.48*uv.y;
  }
  if(id==${panel.enamel}. || id==${panel.windshield}.){
    vec3 r=reflect(dir,normalDir);
    float sky=smoothstep(.14,.85,r.y);
    float spec=pow(max(0.,dot(r,sun)),28.);
    float rim=pow(1.-clamp(abs(dot(dir,n)),0.,1.),3.);
    if(id==${panel.windshield}.){
      shade=paint.rgb*(.47+.57*sky)+vec3(.158,.219,.29)*rim;
      shade+=vec3(.128,.111,.087)*smoothstep(.79,.84,uv.y);
    }else{
      shade+=paint.rgb*(.18+.14*sky);
      shade+=.104*rim;
    }
    shade+=vec3(.97,.66,.26)*spec;
  }
  if(id==55.) {
    // Glass reflects the sky and the billboard canyon. View angle changes
    // the balance of transmission and reflection on each separate pane.
    vec3 normal=paint.r<.5?vec3(0.,1.,0.):vec3(axis.y,0.,-axis.x);
    vec3 r=reflect(dir,normal);
    float fresnel=pow(1.-clamp(abs(dot(dir,normal)),0.,1.),4.);
    vec2 st=vec2(atan(r.x,-r.z)*1.27,-r.y*1.44);
    vec3 signs=texture2D(district,(vec2(2.,0.)+.01+.98*fract(st+vec2(.33,.34)))*.25).rgb;
    vec3 sky=mix(vec3(.075,.193,.291),vec3(.28,.59,.79),smoothstep(-.1,.46,r.y));
    float rim=1.-smoothstep(0.,.019,min(.5-abs(uv.x-.5),.5-abs(uv.y-.5)));
    float sunline=exp(-12.*abs(r.x+.28));
    shade=sky+vec3(.22,.245,.287)*fresnel+signs*.265+vec3(.675,.366,.159)*sunline;
    shade+=rim*vec3(.62,.94,1.);
    coverage=.24+.42*fresnel+.28*rim;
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
  float alpha=coverage*(1.-smoothstep(visibility.x,visibility.y,depth));
  gl_FragColor=vec4(shade*alpha,alpha);
}`;

// Generate the static street geometry once. Only time, daylight and the
// optical basis change per frame; traffic moves in the vertex shader.
export function streets(gl: WebGLRenderingContext, prepared?: StreetMesh) {
  const derivatives = gl.getExtension("OES_standard_derivatives");
  const prefix =
    [
      derivatives &&
        "#extension GL_OES_standard_derivatives : enable\n#define USE_DERIVATIVES",
      derivatives &&
        gl.getExtension("EXT_shader_texture_lod") &&
        "#extension GL_EXT_shader_texture_lod : enable\n#define USE_GRAD",
      // Let the GPU reject hidden fragments before shading on 24-bit
      // buffers. Lower precision devices need logarithmic depth instead.
      gl.getParameter(gl.DEPTH_BITS) < 24 &&
        gl.getExtension("EXT_frag_depth") &&
        "#extension GL_EXT_frag_depth : enable\n#define USE_LOG_DEPTH",
    ]
      .filter(Boolean)
      .join("\n") + "\n";
  const program = link(gl, vertex, prefix + fragment);
  const {
    data,
    layout,
    indices,
    opaque,
    sectors,
    contactCount,
    glass,
    floor: ground,
    lighting: lights,
  } = prepared ?? streetMesh(!!gl.getExtension("OES_element_index_uint"));
  const mesh = quadMesh(gl, program, data, layout, indices);
  function upload(source: HTMLCanvasElement | ImageBitmap) {
    const texture = gl.createTexture();
    gl.bindTexture(gl.TEXTURE_2D, texture);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, source);
    if ("close" in source) source.close();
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
        gl.getParameter(anisotropy.MAX_TEXTURE_MAX_ANISOTROPY_EXT)
      );

    return texture;
  }
  const mirrorPass = waterMirror(gl);
  const texture = upload(makeAtlas()),
    art = upload(districtAtlas()),
    shopSigns = upload(retailAtlas()),
    floor = upload(ground),
    grain = upload(surfaceGrain()),
    foliage = upload(foliageMap()),
    lighting = upload(lights);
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
    clipHeight = uniform("clipHeight"),
    grainUnit = uniform("grainMap"),
    foliageUnit = uniform("foliage"),
    retailUnit = uniform("retail"),
    lightingUnit = uniform("lightMap"),
    screen = uniform("screen"),
    waterUnit = uniform("reflected"),
    floorUnit = uniform("ground"),
    artUnit = uniform("district");
  function project(lens: Lens) {
    gl.uniform3fv(eye, lens.position);
    gl.uniform3fv(right, lens.right);
    gl.uniform3fv(up, lens.up);
    gl.uniform3fv(forward, lens.forward);
    for (const { first, count } of ranges(sectors, lens))
      mesh.draw(first, count);
    gl.depthMask(false);
    mesh.draw(opaque, contactCount);
    if (glass.length) {
      const [x, y, z] = lens.position,
        [u, v, w] = lens.forward;
      for (const pane of glass)
        pane.depth = u * (pane.x - x) + v * (pane.y - y) + w * (pane.z - z);
      glass.sort((a, b) => b.depth - a.depth);
      for (const pane of glass) if (pane.depth > -22) mesh.draw(pane.first, 1);
    }
    gl.depthMask(true);
  }
  return {
    draw(view: View, day: boolean) {
      mesh.bind();
      gl.disable(gl.CULL_FACE);
      gl.enable(gl.BLEND);
      gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
      gl.activeTexture(gl.TEXTURE7);
      gl.bindTexture(gl.TEXTURE_2D, shopSigns);
      gl.uniform1i(retailUnit, 7);
      gl.activeTexture(gl.TEXTURE6);
      gl.bindTexture(gl.TEXTURE_2D, foliage);
      gl.uniform1i(foliageUnit, 6);
      gl.activeTexture(gl.TEXTURE5);
      gl.bindTexture(gl.TEXTURE_2D, lighting);
      gl.uniform1i(lightingUnit, 5);
      gl.activeTexture(gl.TEXTURE4);
      gl.bindTexture(gl.TEXTURE_2D, grain);
      gl.uniform1i(grainUnit, 4);
      gl.activeTexture(gl.TEXTURE3);
      gl.bindTexture(gl.TEXTURE_2D, floor);
      gl.uniform1i(floorUnit, 3);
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
      const river = view.t < 6.2;
      const reflect =
        (river || (view.t > 19.5 && view.t < 24.85)) && mirrorPass.ready;
      if (reflect) {
        gl.uniform1f(mirror, -1);
        const level = river ? riverLevel : water;
        gl.uniform1f(clipHeight, level + 0.015);
        mirrorPass.draw(view, level, project);
        gl.uniform1i(waterUnit, 2);
        gl.uniform2f(screen, gl.drawingBufferWidth, gl.drawingBufferHeight);
      }
      gl.uniform1f(mirror, reflect ? 1 : 0);
      project(view);
      gl.disable(gl.BLEND);
      gl.enable(gl.CULL_FACE);
    },
    dispose() {
      mirrorPass.dispose();
      gl.deleteTexture(grain);
      gl.deleteTexture(foliage);
      gl.deleteTexture(lighting);
      mesh.dispose();
      gl.deleteTexture(texture);
      gl.deleteTexture(art);
      gl.deleteTexture(shopSigns);
      gl.deleteTexture(floor);
    },
  };
}
