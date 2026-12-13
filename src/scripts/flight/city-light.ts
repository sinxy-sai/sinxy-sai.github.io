import { panel } from "./district";
import { material } from "./atlas";
import { rippleLimit } from "./ponds";

// Keep light anchored to the avenue, not to the horizontal screen axis.
// The airborne view and the water camera use the same material response.
export const cityLight = `
vec3 citySurface(vec3 world,vec3 n,vec3 dir,vec3 color,vec3 base,
                 float id,vec3 sun,float day,bool windowed){
  float high=smoothstep(23.,134.,height);
  float facing=max(0.,dot(n,sun));
  float rim=1.-clamp(abs(dot(dir,n)),0.,1.);
  float skylight=.5+.5*n.y;
  vec3 warm=vec3(1.,.566,.238);
  if(windowed || id==0. || id==14. || id==${panel.limestone}. || id==${panel.bronze}.) {
    // Tops of cornices pick up the sky while the undersides stay cool.
    vec3 cool=vec3(.071,.153,.248)*(.37+.63*skylight);
    float key=(.19+.81*high)*(.26+.74*facing);
    vec3 bounce=cool*(.75-.38*day)+warm*key*.29;
    color=color*vec3(.94,.957,.98)+base*bounce*(windowed?.76:1.);
    color*=.77+.23*skylight+.14*max(0.,n.y);
    // Roll off the sunlit edges of the observation decks without
    // dimming the lit rooms behind them.
    if(!windowed && height>140.) {
      float peak=max(color.r,max(color.g,color.b));
      color/=1.+.59*max(0.,peak-.82);
    }
    if(!windowed) {
      float edge=pow(rim,4.)*(.21+.79*high);
      color+=warm*edge*.155;
      if(id==${panel.bronze}.) {
        vec3 r=reflect(dir,n);
        color+=vec3(.51,.282,.105)*exp(-abs(r.y-.16)*15.)*(.4+.6*rim);
      }
      if(paint.a==${material.stainless}.) {
        // Rolled metal breaks the reflection into vertical ribbons.
        float fold=(uv.x-.5)*.24;
        vec3 r=reflect(dir,normalize(n+vec3(axis.x*fold,uv.y*.18,axis.y*fold)));
        float stripe=exp(-abs(r.x+.061)*14.);
        float edge=1.-smoothstep(.03,.21,uv.y);
        vec3 steel=mix(vec3(.144,.281,.42),vec3(.81,.854,.88),smoothstep(-.17,.28,r.y));
        color=base*(steel+warm*(.31+stripe*.76+edge*.47));
      }
    }
  }
  if(id==${panel.transom}. || id==${panel.windshield}. || id==${panel.enamel}.){
    vec3 r=reflect(dir,n);
    float band=exp(-abs(r.y-.2)*9.);
    float glint=exp(-abs(r.x-sun.x)*15.)*max(0.,r.z);
    color+=vec3(.054,.149,.217)*(.27+.73*rim)+warm*(.21*band+.44*glint);
  }
  // Wide LED walls wash the neighbouring shopfronts and the sides of
  // vehicles. Keep the signs' own artwork and their blacks intact.
  if(world.z>678. && world.z<932. && (id<19. || id>${panel.pond}. && id<${panel.skylight}.)) {
    float fade=smoothstep(678.,736.,world.z)*(1.-smoothstep(861.,932.,world.z));
    float band=.5+.5*cos(world.z*.113+time*.72);
    float west=exp(-abs(world.x-63.)*.058),east=exp(-abs(world.x-95.)*.06);
    vec3 pink=vec3(.62,.032,.096),blue=vec3(.026,.274,.56);
    vec3 spill=mix(blue,pink,band)*west+mix(pink,blue,band)*east;
    float bounce=1.-smoothstep(23.,91.,height);
    color+=spill*fade*bounce*(.15+.48*rim+.22*abs(n.x))*(1.-.73*day);
  }
  return color;
}

vec3 pondStone(vec3 world,vec3 base,float day,bool arch) {
  vec3 grain=texture2D(grainMap,world.xy*vec2(.117,.172)).rgb;
  float rise=(world.x-28.)/32.;
  float coping=29.05-5.8*rise*rise;
  float ledge=exp(-max(0.,coping-height)*2.5);
  float wet=1.-smoothstep(19.7,21.4,height-.66*grain.b);
  vec3 reflected=vec3(.37,.463,.545)+vec3(.24,.171,.087)*day;
  vec3 light=reflected+vec3(.49,.258,.08)*smoothstep(20.,28.,height);
  light*=1.-.55*ledge;
  if(arch) light+=vec3(.56,.34,.136)*(1.-smoothstep(.07,.97,uv.y));
  vec3 moss=mix(vec3(1.),vec3(.31,.55,.36),wet*.92);
  return base*light*moss*(.81+.19*grain.r+.26*grain.b);
}

vec3 cityAir(vec3 color,float depth,float glare,float day,float north,float farRow){
  // The lower streets sit in cool shadow. Looking towards the low sun,
  // atmospheric scattering warms the roofs in successive depth planes.
  float low=1.-smoothstep(26.,156.,height);
  float d=max(0.,depth-25.);
  float fog=1.-exp(-d*(.00097+.00000065*d)*(.82+.29*low));
  vec3 sky=mix(vec3(.22,.362,.506),vec3(.56,.72,.827),day);
  vec3 air=mix(sky,vec3(.129,.218,.347)+.34*day,north);
  air+=vec3(.39,.192,.076)*farRow+vec3(.087,.044,.015)*low;
  air+=vec3(.501,.204,.059)*sqrt(glare)+vec3(.29,.171,.062)*glare*glare;
  float haze=min(.87,fog*(1.-north*(.34-.21*farRow)));
  vec3 lit=mix(color,air,haze);
  return lit+vec3(1.,.54,.218)*glare*glare*(.076+.059*smoothstep(85.,300.,depth));
}

vec3 pondSurface(vec3 world,vec3 dir,vec3 sun,float day){
  vec2 st=world.xz;
  float swell=texture2D(grainMap,st*vec2(.016,.071)+time*vec2(.009,-.031)).b-.5;
  float chop=texture2D(grainMap,st*vec2(.068,.213)+time*vec2(-.048,.069)).b-.5;
  float ripple=.62*swell+.38*chop;
  float grazing=1.-clamp(-dir.y,0.,1.);
  float catchLight=exp(-abs(dir.x-sun.x+.195*chop)*11.)*smoothstep(.24,.86,dir.z);
  vec3 deep=mix(vec3(.017,.114,.143),vec3(.058,.248,.238),day);
  vec3 lake=deep+vec3(.16,.313,.412)*(.19+grazing*grazing+.39*ripple);
  if(mirror>0. && world.z>940.){
    vec2 vertical=vec2(rightAxis.y,upAxis.y);
    vec2 scroll=vertical*ripple*.054+vec2(vertical.y,-vertical.x)*.012*chop;
    vec2 offset=clamp(scroll,-${rippleLimit},${rippleLimit});
    vec4 bank=texture2D(reflected,gl_FragCoord.xy/screen+offset);
    float weight=smoothstep(19.5,20.4,time)*(1.-smoothstep(24.2,24.85,time));
    lake=mix(lake,deep*.38+bank.rgb*vec3(.84,.94,.91),
        bank.a*weight*(.42+.49*grazing));
  }
  float crest=smoothstep(.047,.248,ripple+.31*chop);
  lake+=vec3(1.,.606,.252)*catchLight*(.13+.24*grazing+1.14*crest);
  lake+=vec3(.124,.22,.245)*crest*grazing;
  float bridge=1.-smoothstep(2.5,6.,abs(world.z-990.));
  return lake*(1.-bridge*.49);
}
`;
