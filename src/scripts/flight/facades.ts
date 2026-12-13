import { material as m } from "./atlas";
import { type Blocks, tint } from "./blocks";

// A complete window bay in facade coordinates. Filter the edges of each
// element independently instead of reducing a whole block to one mip level.
// As bays become subpixel they dissolve into the baked atlas.
export const windows = `
float noise2(vec2 p) {
  vec3 a=fract(vec3(p.xyx)*vec3(.1031,.1030,.0973));
  a+=dot(a,a.yzx+33.33);
  return fract((a.x+a.y)*a.z);
}
float line(float x,float radius,float aa) {
  return 1.-smoothstep(max(0.,radius-aa),radius+aa,abs(x));
}
vec3 facade(float id,vec3 dir,vec3 coarse,vec2 pixel,vec2 tangent) {
  bool office=id==3.||id==6.||id==7.;
  bool brick=id==1.||id==5.;
  bool ribbed=id==2.;
  vec2 grid=id==18.?vec2(6.,5.):vec2(office?16.:ribbed?15.:9.,8.);
  vec2 aa=clamp(grid*pixel*.56,.0015,.42);
  float detail=1.-smoothstep(.09,.33,max(aa.x,aa.y));
  if(detail<.002)return coarse;
  vec2 st=uv*grid, q=fract(st);
  vec2 plane=vec2(tangent.y,-tangent.x);
  float seed=floor(dot((ray+camera).xz,plane)*.334+.038);
  vec2 cell=floor(st)+seed;
  float rand=noise2(cell),band=noise2(vec2(5.1,cell.y));
  vec2 edge=.5-abs(q-.5);
  vec2 pad=office?vec2(.024,.066):ribbed?vec2(.163,.086):vec2(.191,.158);
  vec2 border=edge-pad;
  vec2 frame=smoothstep(-aa,aa,border);
  float pane=frame.x*frame.y;
  vec3 wall=office?vec3(.24,.29,.32):brick?vec3(.6,.31,.215):vec3(.805,.704,.557);
  if(id==4.||id==18.)wall=vec3(.934,.838,.695);
  if(id==6.)wall=vec3(.135,.178,.2);
  if(brick){
    vec2 bricks=st*vec2(11.,27.);
    bricks.x+=mod(floor(bricks.y),2.)*.5;
    vec2 grout=.5-abs(fract(bricks)-.5);
    float mortar=max(line(grout.x,.03,aa.x*10.),line(grout.y,.044,aa.y*24.));
    wall*=.77+.35*noise2(floor(bricks));
    wall+=mortar*vec3(.21,.22,.21)*(1.-smoothstep(.01,.035,aa.y));
  }else{
    wall*=.93+.1*rand;
    wall-=.13*line(edge.y,.007,aa.y);
    if(ribbed||office)wall+=.28*line(edge.x,.02,aa.x);
  }
  // Window reveals, projecting sill, stone lintel and metal caps.
  float reveal=min(border.x,border.y);
  wall*=1.-.49*line(reveal+.014,.022,max(aa.x,aa.y));
  float sill=line(q.y-(1.-pad.y+.037),.022,aa.y);
  wall+=vec3(.28,.235,.185)*sill;
  wall*=1.-.39*line(q.y-(1.-pad.y+.074),.014,aa.y);

  // Fresnel reflection of the opposite street, lit interiors recessed
  // behind the glass, and roller blinds with independent drop heights.
  float facing=abs(dot(dir.xz,plane));
  float side=dot(dir.xz,tangent);
  float fresnel=pow(max(0.,1.-facing),3.);
  vec2 room=q+vec2(side,-dir.y)*.18/max(.34,facing);
  float skyline=noise2(vec2(floor(side*11.+seed),seed))*.52-.16;
  float sky=smoothstep(skyline-.016,skyline+.016,dir.y+(height-65.)*.0044);
  float strip=line(fract(side*2.25+.1*band)-.43,.016,.026);
  vec3 glass=mix(vec3(.055,.113,.16),vec3(.32,.495,.598),sky);
  glass+=vec3(.61,.32,.17)*strip*sky;
  glass*=(.68+.35*rand+.17*band)*(id==7.?1.28:1.);
  glass+=vec3(.115,.166,.235)*fresnel;
  if(city>0.) {
    // One mirrored skyline per wall. Adjacent floors catch slightly
    // different slivers of sky as the camera rolls through the avenue.
    vec3 r=reflect(dir,vec3(plane.x,0.,plane.y));
    float horizon=smoothstep(skyline-.075,skyline+.055,
      r.y+(height-59.)*.0052+.032*(band-.5));
    float gold=exp(-abs(r.x-.073+.057*(band-.5))*10.)*max(0.,r.z);
    float dusk=1.-smoothstep(.08,.46,abs(r.y-.105));
    vec3 tint=mix(vec3(.032,.104,.174),vec3(.25,.523,.758),horizon);
    tint+=vec3(.31,.155,.065)*dusk*horizon;
    tint+=vec3(1.,.52,.17)*gold*(.19+.59*dusk);
    float gleam=line(side+fract(seed*.23)-.57,.024,.046);
    tint+=vec3(.41,.28,.141)*gleam;
    glass=mix(glass,tint*(.65+.19*band+.27*rand),city*(office?.69:.48));
    glass+=city*vec3(.045,.082,.117)*fresnel;
  }
  float lit=step(.812,rand*.8+band*.2+.056);
  vec3 roomLight=mix(vec3(1.,.48,.166),vec3(1.,.847,.498),fract(rand*24.));
  float blind=step(room.y,.14+.57*fract(rand*13.));
  vec3 interior=roomLight*(.68+.45*line(room.y-.265,.039,.018)+city*.185);
  interior*=1.-.57*blind;
  interior*=1.-.55*line(room.x-.34,.031,aa.x);
  interior*=1.-city*.41*smoothstep(.23,.54,abs(room.x-.5));
  glass=mix(glass,interior,lit*(1.-fresnel*.52));
  glass+=.088*blind*(1.-lit);
  float bar=max(line(q.x-.5,office?.012:.021,aa.x),line(q.y-(office?.28:.46),.015,aa.y));
  float inset=1.-smoothstep(.0,.029,min(q.x-pad.x,q.y-pad.y));
  glass=mix(glass,vec3(.054,.079,.096),max(bar*.97,inset*.72));
  glass+=.17*line(q.y-pad.y-.021,.007,aa.y);
  return mix(coarse,mix(wall,glass,pane),detail);
}
`;

// Actual relief is reserved for the elevations along the flight corridor.
// A narrow strip has a sunlit top and a dark underside even at a grazing angle.
export function dressFront(
  b: Blocks,
  x: number,
  z: number,
  w: number,
  d: number,
  top: number,
  style: number
) {
  const glass = [m.curtain, m.steel, m.mirror].includes(style);
  const brick = style === m.brownstone || style === m.brick;
  const stone = brick ? 0xceae8a : glass ? 0x89969d : 0xf2debc;
  const u = glass ? 16 : style === m.deco ? 15 : 9;
  const bays = (v: number) => Math.max(1, Math.round(v / 29)) * u;
  const floors = Math.max(1, Math.round(top / 29)) * 8;
  const y = 19.2 + top;
  const floorsPerBand = glass ? 4 : brick ? 3 : 5;
  const side = (
    origin: number,
    front: number,
    width: number,
    dx: number,
    dz: number
  ) => {
    const nx = dz,
      nz = -dx;
    const n = bays(width);
    function strip(
      start: number,
      height: number,
      run: number,
      h: number,
      out: number,
      depth: number,
      tone: number
    ) {
      const t = start + run / 2;
      // Embed the contact face in the wall, leaving the front exactly
      // where it was. Back faces must not share the facade's depth.
      const inset = out === 0 ? 0.06 + depth * 0.12 : 0;
      depth += inset;
      out -= inset;
      b.box(
        origin + t * dx + (out + depth * 0.5) * nx,
        height,
        front + t * dz + (out + depth * 0.5) * nz,
        dx ? run : depth,
        h,
        dz ? run : depth,
        tone,
        0,
        0,
        true
      );
    }
    for (let i = 1; i < n; i += glass ? 2 : 1) {
      const off = (i * width) / n;
      strip(
        off - (glass ? 0.066 : 0.15),
        26.18,
        glass ? 0.132 : 0.3,
        y - 26.18,
        0,
        glass ? 0.175 : 0.27,
        stone
      );
      if (!glass && i % 3 === 0)
        strip(off - 0.34, 26.18, 0.68, y - 26.18, 0, 0.48, stone);
    }
    for (let i = 1; i < floors; i++) {
      const fy = y - (i * top) / floors;
      if (fy < 26.4) continue;
      if (i % floorsPerBand === 0) {
        strip(-0.53, fy - 0.28, width + 1.06, 0.43, 0, 0.62, stone);
        strip(-0.37, fy - 0.54, width + 0.74, 0.24, 0, 0.41, tint(stone, 0.46));
      } else if (!glass) {
        strip(-0.08, fy + 0.31, width + 0.16, 0.17, 0, 0.26, stone);
      }
      if (brick || style === m.limestone) {
        for (let j = (i * 7) % 5; j < n; j += 7) {
          const off = (width * (j + 0.5)) / n;
          strip(off - 0.61, fy + 0.46, 1.22, 0.64, 0, 0.61, 0x97948c);
          b.wall(
            origin + dx * (off - 0.5) + nx * 0.63,
            fy + 0.56,
            front + dz * (off - 0.5) + nz * 0.63,
            dx,
            dz,
            0.41,
            0xbeb7a8,
            m.vents,
            1,
            0.58
          );
        }
      }
    }
    strip(-0.84, y - 0.57, width + 1.68, 0.38, 0, 0.96, stone);
    strip(-0.6, y + 0.6, width + 1.2, 0.64, 0, 0.54, tint(stone, 0.71));
  };
  side(x - w * 0.5, z - d * 0.5, w, 1, 0);
  side(x + w * 0.5, z - d * 0.5, d, 0, 1);
  side(x - w * 0.5, z + d * 0.5, d, 0, -1);
}
