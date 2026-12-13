import { material } from "./atlas";

// Shared by the main view and its reflection. Everything is anchored to
// the stone, the window plane or the sun direction, including on a bank.
export const riverLight = `
vec3 bridgeStone(vec3 world,vec3 n,vec3 base,vec3 sun,float day,bool wedge) {
  vec2 st=vec2(abs(n.x)>.6?world.z:world.x,world.y);
  vec3 fleck=texture2D(grainMap,st*.124).rgb-.5;
  float weather=texture2D(grainMap,st*vec2(.052,.011)).b-.5;
  float high=smoothstep(27.,83.,world.y);
  float facing=max(0.,dot(n,sun));
  vec3 sky=mix(vec3(.245,.318,.414),vec3(.53,.622,.73),day);
  vec3 warm=vec3(1.,.582,.254);
  vec3 light=sky*(.81+.34*high+.35*n.y)+warm*(.14*high+.64*facing);
  // The dressed faces catch the sky. The reveal falls into shade towards
  // the centre of the vault and catches sunlight again on its far lip.
  if(wedge) {
    if(abs(n.z)>.01) {
      light+=vec3(.29,.186,.104)*abs(n.z);
      light+=warm*(.086+.35*smoothstep(.64,.98,uv.y));
    } else {
      float edge=min(uv.y,7.-uv.y);
      light+=warm*(.49*exp(-edge*2.3)+1.12*smoothstep(5.6,7.,uv.y));
    }
  } else {
    float pier=abs(mod(world.x+13.5,27.)-13.5);
    float cornice=pier<4.?82.:76.;
    float under=max(0.,cornice-world.y);
    float ledge=world.y<cornice?exp(-under*.88):0.;
    float recess=(1.-smoothstep(0.,1.25,abs(pier-2.17)))*step(pier,2.17);
    light*=1.-.47*ledge-.28*recess;
    // Lantern in the cap and a grazing amber wash on the outer piers.
    vec2 lamp=vec2(pier,world.y-81.26);
    light+=warm*(.95/(1.+2.1*dot(lamp,lamp))+
      .32*exp(-abs(pier-2.37)*1.9)*high)*(1.-.72*day);
  }
  return base*light*(1.+.22*fleck.r+.23*fleck.b+.27*weather);
}

vec3 riverGlass(vec3 world,vec3 dir,vec3 n,vec3 color,vec3 sun,float day,vec2 px) {
  vec3 r=reflect(dir,n);
  float angle=1.-clamp(abs(dot(dir,n)),0.,1.);
  float seed=floor(dot(world.xz,vec2(axis.y,-axis.x))*.13+.21);
  vec2 bay=vec2(dot(world.xz,axis)*.186,world.y*.275);
  vec2 suite=floor(bay)+seed;
  float room=noise2(suite);
  float floorLight=noise2(vec2(seed,suite.y));
  // The opposite skyline breaks up the sky reflection. Group lights in
  // bays wide enough to survive minification on the far side of the river.
  float roof=noise2(vec2(floor(r.x*14.+seed),seed))*.32-.18;
  float sky=smoothstep(roof-.062,roof+.062,r.y+(height-86.)*.0031);
  float streak=exp(-abs(r.x+sun.x+.061*(floorLight-.5))*9.);
  vec3 blue=mix(vec3(.018,.058,.098),vec3(.145,.319,.447),sky);
  vec3 glass=color*vec3(.49,.613,.76)+blue*(.29+.41*angle+.16*floorLight);
  glass+=vec3(1.,.579,.251)*streak*(.08+.22*sky)*(.67+.33*room);
  vec2 edge=abs(fract(bay)-.5);
  vec2 aa=clamp(px*vec2(.19,.275),.025,.4);
  vec2 mask=1.-smoothstep(vec2(.41,.29)-aa,vec2(.47,.36)+aa,edge);
  float lit=smoothstep(.77,.96,room*.76+floorLight*.24);
  glass+=vec3(1.,.669,.311)*lit*mask.x*mask.y*(.94-.63*day);
  return glass;
}

vec3 riverAir(vec3 color,float depth,float glare,float day) {
  float low=1.-smoothstep(18.,158.,height);
  float range=max(0.,depth-58.);
  float haze=1.-exp(-range*(.00048+.00000205*range)*(.81+.48*low));
  vec3 air=mix(vec3(.18,.304,.438),vec3(.51,.671,.78),day);
  air+=vec3(.175,.122,.072)*low;
  float scatter=sqrt(glare);
  air+=vec3(.64,.231,.057)*scatter+vec3(.36,.234,.093)*glare*glare;
  // Keep the near arch in silhouette even when looking into the sun.
  color=mix(color,air,min(.87,haze));
  return color+vec3(1.,.51,.17)*glare*glare*(.046+.052*smoothstep(105.,410.,depth));
}

// At this sun elevation rays from the deck meet the piers below the arch
// spring line. Widen their penumbra with the distance to the obstruction.
float towerShade(vec3 world,vec3 sun,float z) {
  float run=z-world.z;
  float x=abs(world.x+sun.x*run/sun.z);
  float pier=min(x,abs(x-27.));
  float blur=.55+max(0.,run)*.014;
  return smoothstep(-6.,6.,run)*(1.-smoothstep(4.-blur,4.+blur,pier));
}
vec3 deckLight(vec3 world,vec3 dir,vec3 sun,vec3 color) {
  float shade=max(towerShade(world,sun,108.),towerShade(world,sun,235.));
  float streak=exp(-abs(dir.x-sun.x)*8.)*smoothstep(.45,.96,dir.z);
  vec3 amber=vec3(.253,.121,.042)*(.27+.73*streak);
  return mix(color+amber,color*vec3(.52,.61,.78),shade);
}

`;

export const flagMotion = `
  if(skin.a==${material.flag}. && point.y>90.) {
    float u=tex.x;
    float a=u*9.-time*3.9+point.z,b=u*16.-time*5.+tex.y;
    float fold=.72*sin(a)+.28*sin(b);
    v.z+=u*fold;
    v.y+=u*(.25*cos(a)-.46);
    faceNormal=vec3(fold+u*(6.48*cos(a)+4.48*cos(b)),0.,-10.5);
  }
`;
