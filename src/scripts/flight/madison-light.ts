import { finish } from "./district";

// The folds, frames and stone returns have their own mesh normals. Keep
// high-frequency details on the surface so they filter out on the approach.
export const madisonLight = `
vec3 madisonGlass(float id,vec3 p,vec3 n,vec3 dir,vec2 pixel,vec2 span,float day) {
  bool fold=id==${finish.foldedGlass}.;
  bool flute=id==${finish.flutedGlass}.;
  vec3 r=reflect(dir,n);
  float side=dot(dir.xz,axis);
  float grazing=1.-clamp(abs(dot(dir,n)),0.,1.);
  // Floor lines run through all the mitres. UVs on the recessed windows
  // count actual lights and floors, independent of the width of the bay.
  vec2 grid=uv;
  vec2 aa=pixel;
  if(fold) {
    vec2 pitch=vec2(1.89,3.3875);
    grid=vec2(dot(p.xz,axis),59.-height)/pitch;
    aa=span/pitch;
  }
  aa=clamp(aa*(fold?1.47:.72),.005,.37);
  vec2 q=fract(grid);
  vec2 cell=floor(grid);
  float seed=floor(dot(p.xz,vec2(axis.y,-axis.x))*.25+.07);
  float suite=noise2(vec2(floor(cell.x*.5)+seed,cell.y));
  float room=noise2(cell+seed);
  float floorTint=noise2(vec2(seed,cell.y));

  // Intersect the reflected ray with a row of parapets across the street.
  // Small differences in the glazing split the reflection between panes.
  float reach=(fold?81.:54.)/max(.49,length(r.xz));
  vec3 hit=p+r*reach;
  vec2 view=vec2(dot(hit.xz,axis),hit.y)+vec2(room-.5,floorTint-.5)*1.6;
  float block=floor(view.x*.061);
  float roof=53.+noise2(vec2(block,seed))*(fold?89.:62.);
  float sky=smoothstep(roof-1.8,roof+1.8,view.y);
  float band=exp(-abs(r.y-.146)*4.6);
  float sunward=exp(-abs(r.x-.073)*5.6)*max(0.,r.z);
  float glint=exp(-abs(r.y-.143)*12.);
  vec3 gold=vec3(1.,.576,.235);
  vec3 skyBlue=mix(vec3(.106,.27,.421),vec3(.35,.613,.79),band+.23*day);
  skyBlue+=gold*(sunward*(.35+.96*glint)+.23*glint);
  vec2 other=fract(view/vec2(3.3,4.4));
  float mullion=1.-smoothstep(.03,.17,other.x);
  float spandrel=1.-smoothstep(.02,.29,other.y);
  vec3 skyline=vec3(.052,.101,.164)+vec3(.09,.106,.109)*(1.-mullion)*(1.-spandrel);
  skyline+=gold*sunward*(.11+.49*mullion+.13*spandrel);
  vec3 glass=mix(skyline,skyBlue,sky)*(.57+.25*room+.28*floorTint);
  if(flute) {
    // Curved clear glass backed by sea-green drapery and warm ceilings.
    float shine=exp(-abs(r.z+.18)*6.);
    glass=glass*vec3(.49,.79,.87)+vec3(.043,.276,.287);
    glass+=vec3(.49,.47,.34)*(shine+.34*glint)+vec3(.06,.15,.16)*q.y;
  } else if(fold) {
    float sunset=exp(-abs(r.x+.58+.038*(room-.5))*9.);
    float cloud=texture2D(grainMap,view*vec2(.0028,.016)).b;
    glass*=vec3(.864,1.025,1.067)*(.84+.36*cloud);
    glass+=vec3(.046,.118,.159)*grazing+gold*sunset*(.22+.41*band);
    glass+=vec3(.32,.199,.094)*sky*band*cloud;
  } else {
    glass*=paint.rgb;
    glass+=vec3(.024,.056,.082)*grazing;
  }
  // Project clerestories, blinds and the light at the back of each room
  // behind the mullions. The reveal keeps a cool shadow under the lintel.
  vec2 back=q+vec2(side,-dir.y)*.24/max(.42,1.-grazing);
  float blind=1.-smoothstep(.0,.061,back.y-.54*fract(room*9.));
  float ceiling=line(back.y-.19,.036,aa.y+.024);
  float light=smoothstep(.576,.767,.32*suite+.57*room+.11*floorTint);
  vec3 lamp=mix(vec3(1.,.49,.169),vec3(1.,.863,.59),fract(suite*7.1));
  float reveal=smoothstep(.01,.22,back.x)*(1.-smoothstep(.78,.99,back.x));
  vec3 interior=lamp*(.75+.68*ceiling-.29*blind-.18*q.y+.24*reveal);
  float transmission=(fold?.76:flute?.53:1.)*(1.-.58*grazing)*(1.-.5*day);
  glass=mix(glass,interior,light*transmission);
  glass+=vec3(.086,.098,.096)*blind*(1.-light);
  float sill=flute?.027:fold?.049:.089;
  vec2 edge=.5-abs(q-.5);
  float upright=flute?0.:line(edge.x,fold?.021:.036,aa.x);
  float rail=line(edge.y,sill,aa.y);
  float crossbar=line(q.y-.31,.013,aa.y)*(flute?.22:.85);
  float recess=smoothstep(.0,.24,q.y)*(1.-.28*smoothstep(.76,1.,q.x));
  glass*=.56+.44*recess;
  vec3 metal=mix(vec3(.021,.047,.077),vec3(.128,.173,.215),sky);
  glass=mix(glass,metal,max(crossbar,max(rail,upright)));
  glass+=vec3(.26,.227,.196)*line(q.y-(1.-sill),.016,aa.y)*(.017/max(.017,aa.y));
  if(fold) {
    glass+=vec3(.22,.305,.38)*line(q.x-.046,.017,aa.x)*(.022/max(.022,aa.x));
    float horizon=exp(-abs(r.y-.29+.061*(room-.5))*10.);
    glass+=vec3(.52,.351,.173)*horizon*(.24+.76*sky)*(.33+.67*abs(n.x));
  }
  return glass;
}

vec3 madisonSurface(float id,vec3 p,vec3 n,vec3 dir,vec2 pixel,vec3 footprint,float day){
  vec2 span=vec2(max(footprint.x,footprint.z),footprint.y);
  if(id<=${finish.flutedGlass}.)
    return madisonGlass(id,p,n,dir,pixel,span,day);

  vec3 warm=vec3(1.,.583,.261);
  vec3 base=paint.rgb;
  float high=smoothstep(25.,95.,height);
  float up=.5+.5*n.y;
  // The long pier faces pick up a low, warm return from across the square.
  // Light breaks over a setback first, then rakes down the west elevation.
  float reach=height+(p.z-490.)*.41-(p.x-121.)*.19;
  float sunlit=smoothstep(42.,55.,reach);
  float key=max(0.,dot(n,vec3(-.908,.374,.185)));
  vec2 wall=vec2(abs(n.x)>.5?p.z:p.x,height);
  vec3 grain=texture2D(grainMap,wall*vec2(.161,.064)).rgb-.5;
  if(id==${finish.gilding}. || id==${finish.nickel}.) {
    vec3 r=reflect(dir,n);
    float shine=exp(-abs(r.y-.163+.042*grain.b)*9.);
    float streak=exp(-abs(r.x+.13)*6.);
    float bevel=1.-smoothstep(.013,.106,min(uv.y,1.-uv.y));
    float rim=pow(1.-clamp(abs(dot(n,dir)),0.,1.),3.);
    vec3 metal;
    if(id==${finish.nickel}.) {
      metal=mix(vec3(.108,.183,.255),vec3(.705,.804,.892),smoothstep(-.44,.61,r.y));
      metal+=warm*(.74*shine+.26*key+.23*streak)+.18*rim+.22*bevel;
    } else {
      float flash=exp(-abs(r.x+.73)*8.)+exp(-abs(r.z+.25)*11.);
      metal=vec3(.36,.247,.178)+vec3(1.,.844,.53)*(.16*up+.28*key+.23*high+.37*shine);
      metal+=vec3(.85,.802,.66)*(.19*bevel+.36*rim+streak*.61+flash*.51);
      metal+=vec3(.43,.317,.134)*smoothstep(84.,110.,height)*max(0.,n.y);
      return metal*(.39+.61*base)*(.98+.12*grain.r+.17*grain.b)+.061*day;
    }
    return metal*(.27+.73*base)*(.98+.13*grain.r+.15*grain.b)+.055*day;
  }
  if(id==${finish.gallery}.) {
    vec2 q=uv-.5;
    float pool=exp(-q.x*q.x*14.-uv.y*1.74);
    float silk=.09*cos(uv.x*65.)+.054*cos(uv.x*126.);
    float edge=smoothstep(.31,.52,abs(q.x));
    return base*(.59+.48*pool+silk-.32*edge)+warm*(.41*pool+.28*exp(-uv.y*11.));
  }
  float cap=exp(-uv.y*12.);
  vec3 fill=vec3(.327,.416,.532)+vec3(.19,.157,.126)*high+.16*day;
  vec3 light=fill*(.43+.84*up)+warm*key*(.16+.74*sunlit);
  if(id==${finish.glazedBrick}.) {
    vec3 r=reflect(dir,n);
    float luster=.09+.07*key+.21*max(0.,r.y);
    vec3 brick=base*light+vec3(.116,.234,.35)*luster;
    brick+=warm*exp(-uv.y*10.)*(.17+.14*key);
    return brick*(1.+.23*grain.b+.16*grain.r-.55*cap);
  }
  if(id==${finish.marble}.) {
    float veining=sin(wall.x*1.6+height*1.85+grain.b*2.);
    vec2 slab=fract(wall/vec2(3.7,1.96));
    vec2 seam=.5-abs(slab-.5);
    float joint=max(line(seam.x,.004,span.x*.27),line(seam.y,.007,span.y*.51));
    light=vec3(.607,.693,.77)+warm*(.18+.18*key+.31*exp(-uv.y*3.));
    return base*light*(1.+.021*veining+.046*grain.b-.21*cap-.092*joint);
  }
  vec3 stone=base*light*(1.+.095*grain.b-.38*cap);
  if(abs(n.y)<.4) stone=masonry(p,n,stone,span*vec2(.51,1.32));
  return stone;
}
`;
