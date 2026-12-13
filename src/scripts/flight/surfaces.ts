import { hash } from "./airship";
import type { Panel } from "./blocks";
import { panel as p } from "./district";

// The same texture painters run in the scene worker and the local fallback.
export function textureSheet(width: number, height: number) {
  if (typeof document === "undefined")
    return new OffscreenCanvas(width, height);
  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  return canvas;
}

const bounds = { left: -96, south: -80, width: 320, depth: 1024 };

// A world-space light map at street level. Project the low storeys and
// street furniture into one silhouette before filtering it. A window with
// fifty mullions casts the same amount of shade as its surrounding wall.
export function streetLight(faces: Panel[]) {
  const map = textureSheet(2048, 4096);
  const ctx = map.getContext("2d", { alpha: false })!;
  const sx = map.width / bounds.width,
    sz = map.height / bounds.depth;
  const cast = textureSheet(map.width, map.height);
  const c = cast.getContext("2d")!;
  c.setTransform(sx, 0, 0, sz, -bounds.left * sx, -bounds.south * sz);
  ctx.setTransform(sx, 0, 0, sz, -bounds.left * sx, -bounds.south * sz);
  ctx.globalCompositeOperation = "lighter";
  c.fillStyle = "#ff0000";
  for (const f of faces) {
    if (f.velocity || f.tile === p.contact) continue;
    const [a, b, d, e] = f.corners;
    if (
      a[2] > 975 ||
      Math.min(a[1], b[1], d[1], e[1]) > 34 ||
      Math.max(a[1], b[1], d[1], e[1]) < 19.72
    )
      continue;
    if (f.tile === p.lamp) {
      // Only the upper face of a lantern illuminates the pavement.
      if (a[1] !== d[1] || a[1] < 21 || a[1] > 30) continue;
      const x = (a[0] + d[0]) / 2,
        z = (a[2] + d[2]) / 2;
      const r = 0.87 * (a[1] - 18);
      const glow = ctx.createRadialGradient(x, z, 0, x, z, r);
      glow.addColorStop(0, "#00ff00");
      glow.addColorStop(0.42, "#007500");
      glow.addColorStop(1, "#000000");
      ctx.fillStyle = glow;
      ctx.fillRect(x - r, z - r, 2 * r, 2 * r);
      continue;
    }
    c.beginPath();
    for (const [x, y, z] of f.corners) {
      const h = Math.max(0, Math.min(15, y - 19.35));
      c.lineTo(x - h * 0.45, z - h * 0.72);
    }
    c.fill();
  }
  ctx.resetTransform();
  ctx.globalAlpha = 0.56;
  ctx.filter = "blur(5px)";
  ctx.drawImage(cast, 0, 0);
  ctx.filter = "none";
  ctx.globalAlpha = 0.44;
  ctx.drawImage(cast, 0, 0);
  return map;
}

// Repeatable, mipmapped grain. The three channels hold individual flecks,
// overlapping leaflets and a low frequency field for stains and clusters.
export function surfaceGrain() {
  const sheet = document.createElement("canvas");
  const size = 512;
  sheet.width = sheet.height = size;
  const c = sheet.getContext("2d")!;
  c.fillStyle = "#808080";
  c.fillRect(0, 0, size, size);
  let seed = 399;
  const rand = () => hash(++seed);
  for (let i = 0; i < 6600; i++) {
    const x = rand() * size,
      y = rand() * size,
      r = 2 + rand() * 6;
    const value = Math.floor(255 * rand());
    c.fillStyle = "rgb(0," + value + ",0)";
    const tilt = rand() * 2.6 - 1.3;
    for (const u of [x, x + (x < size / 2 ? size : -size)])
      for (const v of [y, y + (y < size / 2 ? size : -size)]) {
        if (u < -r || u > size + r || v < -r || v > size + r) continue;
        c.beginPath();
        c.ellipse(u, v, r, r * 0.57, tilt, 0, Math.PI * 2);
        c.fill();
      }
  }
  const image = c.getImageData(0, 0, size, size);
  const cell = (x: number, y: number) => hash((x % 16) + (y % 16) * 16);
  const smooth = (t: number) => t * t * (3 - 2 * t);
  for (let i = 0; i < size * size; i++) {
    const x = (i % size) / 32,
      y = Math.floor(i / size) / 32;
    const a = Math.floor(x),
      b = Math.floor(y);
    const u = smooth(x - a),
      v = smooth(y - b);
    const row = (y: number) => cell(a, y) * (1 - u) + cell(a + 1, y) * u;
    image.data[i * 4] = rand() * 255;
    image.data[i * 4 + 2] = (row(b) * (1 - v) + row(b + 1) * v) * 255;
  }
  c.putImageData(image, 0, 0);
  return sheet;
}

export const surfaces = `
uniform sampler2D grainMap, lightMap, foliage;
varying mediump vec3 faceNormal;

// Blend three orthogonal projections. Looking down on the crowns uses
// the XZ projection, and a low pass automatically picks up the sides.
vec3 leaves(vec3 p, vec3 weight) {
  return texture2D(foliage,p.zy).rgb*weight.x+
         texture2D(foliage,p.xz).rgb*weight.y+
         texture2D(foliage,p.xy).rgb*weight.z;
}
vec3 canopy(vec3 world,vec3 n,vec3 eye,vec3 sun,vec3 base,float day,float depth,bool mirror){
  // Keep the main relief triplanar even from above. A second, coarser
  // scale resolves the clusters of twigs on the approach to the Pond.
  vec3 weight=n*n;
  weight*=weight;
  weight/=dot(weight,vec3(1.));
  vec3 leaf=leaves(world*.084,weight);
  float detail=mirror ? 0. : 1.-smoothstep(72.,164.,depth);
  vec3 mass=vec3(.48);
  if(detail>0.) mass=mix(mass,leaves(world*.031+vec3(.64,.3,.58),weight),detail);
  float profile=abs(dot(n,eye));
  float fringe=.035+.34*(1.-smoothstep(.09,.55,leaf.r))+.12*(.5-mass.g);
  if(profile<fringe) discard;
  float edge=1.-smoothstep(.07,.68,profile);
  float sky=uv.x;
  float direct=mix(axis.y,axis.x,smoothstep(-.84,.84,sun.z));
  float shade=.22+.31*n.y+.078*uv.y+.26*sky+.25*dot(n,sun)*direct;
  float relief=.59*(leaf.r-.47)+.29*(leaf.g-.5)+.28*(mass.r-.46)
        +.22*(mass.g-.5)+.15*(mass.b-.5);
  float light=smoothstep(-.12,1.08,shade+relief);
  vec3 cool=base*vec3(.17,.32,.44)+vec3(.006,.043,.063);
  vec3 warm=base*vec3(1.42,1.17,.76)+vec3(.081,.046,.013);
  vec3 pigment=mix(cool,warm,light);
  pigment+=vec3(.074,.028,-.036)*(leaf.b+mass.b-1.);
  float back=pow(max(0.,dot(sun,eye)),4.);
  float tips=smoothstep(.66,1.,shade+relief+.17*edge)*(.27+.73*direct);
  vec3 glow=vec3(.32,.192,.055)*(tips+edge*back*sky*.79);
  return (pigment*(.73+.27*sky)+glow)*(.97+day*.14);
}

vec3 pavement(vec3 world,vec3 dir,vec3 base,float id,float glare,float day,vec2 px){
  vec2 st=world.xz;
  vec3 rough=texture2D(grainMap,st*.087).rgb-.5;
  vec2 coarse=mat2(.8,.6,-.6,.8)*st;
  float patches=texture2D(grainMap,coarse*.026).b-.5;
  float grain=rough.r*.43+rough.g*.123+rough.b*.085+patches*.13;
  vec3 color=base*mix(vec3(.56,.63,.74),vec3(.92,.95,.97),day)*(1.+grain);
  if(id==${p.paving}.){
    vec2 joint=abs(fract(st*vec2(.67,.91)+.5)-.5);
    float cut=max(line(joint.x,.009,px.x),line(joint.y,.011,px.y));
    float wear=noise2(floor(st*vec2(.67,.91)));
    color*=1.-.36*cut+.11*(wear-.5);
    color+=vec3(.064,.043,.019)*glare;
  }else{
    float sheen=clamp(.15+.11*abs(dir.y)+glare*.49+.24*patches+.18*rough.b,0.,1.);
    color+=vec3(.071,.136,.194)*sheen;
    color+=vec3(.34,.159,.058)*glare*sheen*(.9+grain);
    if(city>0. && st.y>278.){
      // Long grazing streaks break up across the aggregate and wheel ruts.
      float streak=texture2D(grainMap,st*vec2(.16,.013)+rough.xy*.023).b;
      float angle=1.-smoothstep(.08,.67,abs(dir.y));
      float pool=angle*(.27+.84*streak)*(.85+grain);
      color+=city*pool*(vec3(.052,.109,.158)+vec3(.45,.198,.058)*glare);
    }
    // Broken vertical streaks of the LED canyon on the rough street.
    // Anchor the pools to each side of Broadway, even as the camera rolls.
    if(st.y>692. && st.y<889. && st.x>48. && st.x<137.) {
      float fade=smoothstep(692.,723.,st.y)*(1.-smoothstep(853.,889.,st.y));
      float streak=texture2D(grainMap,st*vec2(.18,.016)+rough.xy*.028).b;
      float x=st.x+rough.x*1.9;
      float left=exp(-abs(x-63.)*.107), right=exp(-abs(x-94.)*.1);
      float band=.5+.5*cos(st.y*.113+time*.72);
      vec3 cyan=vec3(.022,.29,.46),pink=vec3(.56,.018,.061);
      vec3 spill=mix(cyan,pink,band)*left+mix(pink,cyan,band)*right;
      color+=spill*fade*(.4+.6*streak+.62*grain)*(1.-.71*day);
      color+=spill*fade*city*(.29+streak)*(.85-.65*day);
    }
    if(id==${p.avenue}.){
      float d=abs((uv.x-.5)*24.);
      float groove=abs(mod(d,4.25)-2.125);
      color*=1.-.17*line(groove-.86,.2,.29);
      float dash=line(mod(st.y,8.)-4.,2.05,px.y);
      float white=max(line(d-4.25,.095,px.x)*dash,line(d-9.22,.083,px.x));
      float yellow=line(d-.17,.073,px.x);
      float crossing=min(abs(st.y-419.),abs(st.y-451.));
      float avenue=smoothstep(9.,13.,crossing);
      float wear=clamp(.84+grain*.85,.3,1.)*avenue;
      color=mix(color,vec3(.80,.81,.749),white*wear);
      color=mix(color,vec3(.99,.602,.154),yellow*wear);
    }
  }
  return color;
}

vec3 streetLighting(vec3 world, vec3 shade, float day) {
  vec2 mapUV=(world.xz-vec2(${bounds.left}.,${bounds.south}.))/vec2(${bounds.width}.,${bounds.depth}.);
  vec2 edge=min(mapUV,1.-mapUV);
  float fade=smoothstep(0.,.025,min(edge.x,edge.y));
  vec2 light=texture2D(lightMap,mapUV).rg*fade;
  shade*=1.-vec3(.57,.49,.39)*light.r;
  shade+=vec3(.64,.355,.119)*light.g*(1.-day*.73)*(.21+shade.r*1.1);
  return shade;
}

vec3 masonry(vec3 world,vec3 n,vec3 shade,vec2 px){
  vec2 st=vec2(abs(n.x)>.5?world.z:world.x,world.y);
  st*=vec2(.51,1.32);
  st.x+=.5*mod(floor(st.y),2.);
  vec2 gap=.5-abs(fract(st)-.5);
  float joint=max(line(gap.x,.009,px.x),line(gap.y,.016,px.y));
  float rough=texture2D(grainMap,vec2(st.x*.28,st.y*.12)).r;
  return shade*(.889+.114*noise2(floor(st))+.123*rough-.247*joint);
}
`;
