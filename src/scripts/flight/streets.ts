import type { StreetMesh } from "./street-mesh";
import { inscription, inscriptionRows, makeAtlas, material } from "./atlas";
import { surfaces, surfaceGrain } from "./surfaces";
import { foliageMap } from "./canopy";
import { pondCrops, riverCrops, water } from "./ponds";
import { cityLight } from "./city-light";
import { madisonLight } from "./madison-light";
import { riverLevel } from "./bridge";
import { ferryTrip } from "./waterfront";
import { link, quadMesh } from "./gl";
import { windows } from "./facades";
import { districtAtlas, finish, panel } from "./district";
import { retailAtlas, sign } from "./retail";
import {
  farPlane,
  frustum as inFrustum,
  ranges,
  visibility,
  type Lens,
} from "./sectors";
import { waterMirror } from "./reflection";
import { sunDirection, type View } from "./passage";
import { flagMotion, riverLight } from "./river-light";
import { riverEnd } from "./cuts";
import type { Textures } from "./textures.worker";
import { depthPass } from "./occlusion";

// Beyond this range the vertex shader has folded every sprig into its
// parent crown. The CPU can skip the whole bin, including while seeking.
const sprayRange = 132;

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
  paint=skin;
  uv=tex.xy;
  bool spray=skin.a==${panel.spray}.;
  if(spray) {
    vec3 offset=vec3(travel.x,tex.y,travel.y);
    float distanceToCentre=length(v-offset);
    v-=offset*smoothstep(60.,${sprayRange}.,distanceToCentre);
    paint.a=${panel.leaves}.;
    uv.y=clamp(tex.y,-1.,1.);
  } else v.xz+=travel*time;
  ${flagMotion}
  // Carry the rest position through the projection so leaves sway with
  // their branches instead of swimming through the texture.
  ray=v;
  if(skin.a==${panel.leaves}. || spray) {
    v.x+=.087*sin(time*1.78+point.x*.39+point.z*.33)*smoothstep(20.,32.,point.y);
  }
  float z=dot(v,forwardAxis);
  vec2 xy=vec2(dot(v,rightAxis),dot(v,upAxis));
  if(skin.a==${panel.halo}.) {
    // Cap the angular size on fly-by. Depth testing hides occluded bulbs.
    xy+=(tex.xy-.5)*clamp(z*(tex.z>8.?.6:.15),0.,tex.z);
  }
  gl_Position=vec4(xy*frustum.xy+z*frustum.zw,z*(1.+1.5/${farPlane}.)-1.5,z);
  axis=tex.zw;
  height=point.y;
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
uniform vec3 camera, rightAxis, upAxis;
uniform vec4 frustum;
uniform float daylight, river, city;
${windows}
${surfaces}
${riverLight}
${cityLight}
${madisonLight}
void main(){
  #ifdef USE_LOG_DEPTH
    gl_FragDepthEXT=log2(1.+1./gl_FragCoord.w)/log2(1.+${farPlane}.);
  #endif
  float coverage=1.;
  float id=floor(paint.a+.5);
  if(mirror<0. && (height<=clipHeight || id==49. || id==9.)) discard;
  if(id==${panel.halo}.) {
    vec2 p=uv-.5;
    float r2=dot(p,p);
    float glow=.48*exp(-r2*112.)+.17*exp(-r2*23.);
    vec3 tint=vec3(1.,.48,.134);
    if(axis.y<0.) glow*=river*(1.-smoothstep(225.,530.,length(ray)));
    else {
      tint=paint.rgb*paint.rgb*vec3(1.,.86,.71);
      glow*=city*axis.y*(1.-smoothstep(96.,274.,length(ray)));
    }
    gl_FragColor=vec4(tint*glow*(1.-.79*daylight),0.);
    return;
  }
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
  vec3 sun=normalize(vec3(${sunDirection.map(n => n.toFixed(4)).join(",")}));
  float towards=max(0.,dot(sun,dir));
  float glare=pow(towards,24.);
  if(id==${panel.leaves}.) {
    vec3 color=canopy(world,n,dir,sun,paint.rgb,daylight,depth,mirror<0.);
    vec3 air=mix(vec3(.156,.258,.339),vec3(.54,.651,.691),daylight);
    air+=vec3(.61,.331,.13)*glare;
    color=mix(color,air,1.-exp(-max(0.,depth-38.)*.00143));
    float opacity=1.-smoothstep(visibility.x,visibility.y,depth);
    gl_FragColor=vec4(color*opacity,opacity);
    return;
  }
  vec3 normalDir=dot(n,dir)>0.?-n:n;
  bool windowed=id>.5 && id<7.5 || id==18.;
  bool water=id==9.;
  vec2 coord=uv;
  if(id==${material.ashlar}.) {
    // A stone course continues through each change of width on a pier.
    coord=vec2(abs(n.x)>.6?world.z:world.x,-height)/vec2(16.,8.);
    if(world.z>940.) coord*=1.72;
  }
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
  // The crown returns to the original diffuse metal in the eye reflection.
  if(id==${material.stainless}.) {
    albedo=mix(vec3(1.),albedo,city);
    id=0.;
  }
  if(id==20. && length(uv-.5)>.49) discard;
  shade*=albedo;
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
  if(id==${material.landmarkNames}.)
    shade=albedo*paint.rgb*(1.14-.23*day);
  // Raised dark lettering on the shop's actual marble. The atlases
  // still contain the backing for the 2D path and filtered glyph edges.
  if(id==${material.landmarkNames}. && uv.y>${inscription.tiffany[1] / inscriptionRows}){
    coverage=clamp((.947-albedo.r)*1.24,0.,1.);
    shade=vec3(.06,.109,.118);
  }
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
  if(id>=${finish.window}.)
    shade=madisonSurface(id,world,normalDir,dir,pixel,footprint,day);
  if(height>18.98 && height<22.5 && id!=50. && id!=49. && world.z<944.)
    shade=mix(shade,streetLighting(world,shade,day),1.-smoothstep(19.7,22.5,height));
  if(river>0. && id==${panel.avenue}. && world.z<279.)
    shade=mix(shade,deckLight(world,dir,sun,shade),river);
  if(water){
    // Long swells and shorter cross-wind ripples disturb the same image
    // of the bank. Project the displacement through the banked lens.
    vec2 st=world.xz;
    float swell=texture2D(grainMap,st*vec2(.009,.042)+vec2(.008,-.039)*time).b-.5;
    float chop=texture2D(grainMap,st*vec2(.026,.117)+vec2(-.027,.061)*time).b-.5;
    float wave=.48*swell+.32*chop+.45*(albedo.r-.26);
    float grazing=1.-clamp(-dir.y,0.,1.);
    vec3 deep=mix(vec3(.018,.081,.141),vec3(.083,.235,.296),day);
    shade=deep+vec3(.128,.247,.313)*(grazing*grazing+.4*wave);
    if(mirror>0.) {
      vec2 vertical=vec2(rightAxis.y,upAxis.y);
      vec2 offset=(vertical*wave*.079+vec2(vertical.y,-vertical.x)*chop*.013)*frustum.xy;
      vec4 reflectedBank=texture2D(reflected,gl_FragCoord.xy/screen+offset);
      float strength=(1.-smoothstep(5.25,${riverEnd},time))*reflectedBank.a;
      shade=mix(shade,deep*.45+reflectedBank.rgb*vec3(.83,.94,.98),strength*(.41+.48*grazing));
      float stern=${ferryTrip.x}.-12.+time*${ferryTrip.speed}-world.x;
      float wake=abs(world.z-${ferryTrip.z}.)-4.25-stern*.24;
      float foam=1.-smoothstep(.18,1.88,abs(wake+wave*6.+chop));
      foam*=smoothstep(-2.,3.,stern)*(1.-smoothstep(10.,43.,stern));
      shade+=vec3(.53,.71,.72)*foam*(.7+chop);
    }
    float sunPath=exp(-abs(dir.x-sun.x+.18*chop)*13.)*smoothstep(.28,.89,dir.z);
    float crest=smoothstep(.065,.295,wave+.34*chop);
    float openWater=smoothstep(24.,38.,abs(world.x+1.85));
    shade+=vec3(1.,.57,.21)*sunPath*(.18+.46*grazing+1.41*crest);
    shade+=vec3(.15,.235,.28)*crest*grazing;
    shade*=.52+.48*openWater;
  }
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
        vec3 turf=texture2D(grainMap,world.xz*.013).rgb;
        float mow=sin(dot(world.xz,vec2(.42,.19))+.3*turf.b);
        float speck=texture2D(grainMap,world.xz*.064).b;
        vec3 meadow=mix(vec3(.354,.548,.225),vec3(.63,.716,.245),turf.b);
        meadow*=.77+.075*mow+.163*speck+.14*day;
        shade=mix(shade,meadow,mask.b);
        shade=mix(shade,vec3(.784,.61,.394)*(.82+.21*day+.18*speck),mask.g);
        shade*=1.-.37*mask.g*(1.-mask.g);
        shade*=1.-mask.r*vec3(.79,.67,.39);
    }
  }
  if(id==${panel.pond}.) shade=pondSurface(world,dir,sun,day);
  if(id==${panel.lamp}.) shade=paint.rgb*1.6;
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
    if(id==${sign.dior}.) {
      coverage=clamp((.99-ink.r)*1.22,0.,1.);
      shade=vec3(.088,.073,.082);
    }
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
    // Keep the video walls out of the bank windows down Fifth Avenue.
    signs*=smoothstep(650.,740.,world.z);
    vec3 sky=mix(vec3(.075,.193,.291),vec3(.28,.59,.79),smoothstep(-.1,.46,r.y));
    float rim=1.-smoothstep(0.,.019,min(.5-abs(uv.x-.5),.5-abs(uv.y-.5)));
    float sunline=exp(-12.*abs(r.x+.28));
    shade=sky+vec3(.22,.245,.287)*fresnel+signs*.265+vec3(.675,.366,.159)*sunline;
    shade+=rim*vec3(.62,.94,1.);
    coverage=.24+.42*fresnel+.28*rim;
  }
  if(id==${panel.towerGlass}.){
    // Keep mullions plumb on the triangular faces of One World Trade.
    float column=dot(world.xz,axis)/1.78;
    float frame=line(fract(column)-.5,.032,min(.15,depth*.00048));
    float light=noise2(vec2(floor(column+.5),floor(height*.38)));
    float glow=exp(-abs(dir.x+.27)*18.);
    shade=paint.rgb*(.59+.39*light+.32*skyLight);
    shade+=vec3(.995,.62,.24)*glow*.44+vec3(.24,.31,.32)*frame;
    // In the long shot grouped suites below replace single bright panes.
    shade+=vec3(.79,.47,.19)*step(.975,light)*(1.-river);
  }
  if(id==${material.ashlar}. || id==${material.arch}.) {
    bool arch=id==${material.arch}.;
    shade=world.z>940. ? pondStone(world,paint.rgb*albedo,day,arch)
      : bridgeStone(world,normalDir,paint.rgb*albedo,sun,day,arch);
  }
  if(id==${material.flag}. && height>90.) {
    float cloth=.69+.31*normalDir.x+.15*normalDir.z*normalDir.z;
    shade=paint.rgb*albedo*cloth*vec3(1.22,1.05,.89);
  }
  if(city>0.) {
    vec3 lit=citySurface(world,normalDir,dir,shade,paint.rgb*albedo,id,sun,day,windowed);
    shade=mix(shade,lit,city);
  }
  float skyline=river+city*.76;
  if(skyline>0. && (windowed || id==${panel.towerGlass}.) && depth>65.) {
    float pane=windowed ? smoothstep(-.035,.05,albedo.b-albedo.r) : 1.;
    vec2 span=vec2(max(footprint.x,footprint.z),footprint.y);
    vec3 glass=riverGlass(world,dir,n,shade,sun,day,span);
    shade=mix(shade,glass,pane*skyline*smoothstep(65.,197.,depth));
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
  vec3 surface=shade;
  shade=mix(shade,fog,min(.93,haze));
  shade+=glare*glare*vec3(.095,.044,.019);
  if(river>0.)
    shade=mix(shade,riverAir(surface,depth,glare,day),river);
  if(city>0.) {
    vec3 throughAir=cityAir(surface,depth,glare,day,north,farRow);
    shade=mix(shade,throughAir,city);
  }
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

export function streetProgram(gl: WebGLRenderingContext) {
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
  return link(gl, vertex, prefix + fragment);
}

// Generate the static street geometry once. Only time, daylight and the
// optical basis change per frame; traffic moves in the vertex shader.
export function streets(
  gl: WebGLRenderingContext,
  program: WebGLProgram,
  prepared: StreetMesh,
  maps?: Textures
) {
  const {
    data,
    layout,
    indices,
    opaque,
    walls,
    sectors,
    riverSurfaces,
    groves,
    sprays,
    contactCount,
    haloCount,
    cityHaloCount,
    glass,
    floor: ground,
    lighting: lights,
  } = prepared;
  const depth = depthPass(gl, walls);
  const anisotropy = gl.getExtension("EXT_texture_filter_anisotropic");
  const maximum = anisotropy
    ? gl.getParameter(anisotropy.MAX_TEXTURE_MAX_ANISOTROPY_EXT)
    : 1;
  const mesh = quadMesh(gl, program, data, layout, indices);
  function upload(
    source: HTMLCanvasElement | OffscreenCanvas | ImageBitmap,
    maxAnisotropy = Infinity
  ) {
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
    if (anisotropy)
      gl.texParameterf(
        gl.TEXTURE_2D,
        anisotropy.TEXTURE_MAX_ANISOTROPY_EXT,
        Math.min(maxAnisotropy, maximum)
      );

    return texture;
  }
  const mirrorPass = waterMirror(gl);
  const texture = upload(maps?.tiles ?? makeAtlas()),
    art = upload(maps?.district ?? districtAtlas()),
    shopSigns = upload(maps?.retail ?? retailAtlas()),
    floor = upload(ground),
    grain = upload(maps?.grain ?? surfaceGrain()),
    foliage = upload(maps?.foliage ?? foliageMap(), 2),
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
    riverWeight = uniform("river"),
    cityWeight = uniform("city"),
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
  function project(lens: Lens, view: View) {
    if (depth) {
      depth.draw(lens, view);
      mesh.bind();
    }
    const visible = inFrustum(lens);
    gl.uniform3fv(eye, lens.position);
    gl.uniform3fv(right, lens.right);
    gl.uniform3fv(up, lens.up);
    gl.uniform3fv(forward, lens.forward);
    for (const { first, count } of ranges(sectors, visible))
      mesh.draw(first, count);
    // Closed crowns face clockwise in this projection. The water camera
    // reverses winding. Reject the hidden side before sampling leaf maps.
    gl.enable(gl.CULL_FACE);
    gl.cullFace(lens.waterline !== undefined ? gl.BACK : gl.FRONT);
    for (const { first, count } of ranges(groves, visible))
      mesh.draw(first, count);
    for (const { first, count } of ranges(sprays, visible, sprayRange))
      mesh.draw(first, count);
    gl.cullFace(gl.BACK);
    gl.disable(gl.CULL_FACE);
    gl.depthMask(false);
    mesh.draw(opaque, contactCount + (lens.t < riverEnd ? haloCount : 0));
    if (lens.t > 3.45)
      mesh.draw(opaque + contactCount + haloCount, cityHaloCount);
    if (glass.length) {
      const [x, y, z] = lens.position,
        [u, v, w] = lens.forward;
      const panes = glass.filter(pane => visible(pane));
      for (const pane of panes) {
        const c = pane.center;
        pane.depth = u * (c[0] - x) + v * (c[1] - y) + w * (c[2] - z);
      }
      panes.sort((a, b) => b.depth - a.depth);
      for (const pane of panes) if (pane.depth > -22) mesh.draw(pane.first, 1);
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
      gl.uniform1f(riverWeight, view.river);
      gl.uniform1f(cityWeight, view.city);
      // The reflection pass must never sample its own colour attachment.
      gl.uniform1i(waterUnit, 0);
      const river = view.t < riverEnd;
      const crops = river
        ? riverCrops(view, riverSurfaces)
        : view.t > 19.5 && view.t < 24.85
          ? pondCrops(view)
          : [];
      const reflect = crops.length > 0 && mirrorPass.ready;
      if (reflect) {
        gl.uniform1f(mirror, -1);
        const level = river ? riverLevel : water;
        gl.uniform1f(clipHeight, level + 0.015);
        mirrorPass.draw(view, level, lens => project(lens, view), crops);
        gl.uniform1i(waterUnit, 2);
        gl.uniform2f(screen, gl.drawingBufferWidth, gl.drawingBufferHeight);
      }
      gl.uniform1f(mirror, reflect ? 1 : 0);
      project(view, view);
      gl.disable(gl.BLEND);
      gl.enable(gl.CULL_FACE);
    },
    dispose() {
      mirrorPass.dispose();
      depth?.dispose();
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
