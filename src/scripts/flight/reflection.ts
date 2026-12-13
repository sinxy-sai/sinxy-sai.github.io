import type { V } from "./airship";
import type { Lens } from "./sectors";
import type { Crop } from "./ponds";

const flip = ([x, y, z]: V): V => [x, -y, z];

// Keep the same off-axis projection, even during a bank. Reflect the
// camera and all three axes in the water, then clip in world space.
function mirrored(lens: Lens, level: number): Lens {
  const position = flip(lens.position);
  position[1] += level * 2;
  return {
    ...lens,
    position,
    waterline: level,
    right: flip(lens.right),
    up: flip(lens.up),
    forward: flip(lens.forward),
  };
}

export function waterMirror(gl: WebGLRenderingContext) {
  const target = gl.createFramebuffer(),
    depth = gl.createRenderbuffer(),
    color = gl.createTexture();
  let w = 0,
    h = 0,
    ready = false;
  function resize() {
    if (w === gl.drawingBufferWidth && h === gl.drawingBufferHeight) return;
    w = gl.drawingBufferWidth;
    h = gl.drawingBufferHeight;
    gl.activeTexture(gl.TEXTURE2);
    gl.bindTexture(gl.TEXTURE_2D, color);
    gl.texImage2D(
      gl.TEXTURE_2D,
      0,
      gl.RGBA,
      w,
      h,
      0,
      gl.RGBA,
      gl.UNSIGNED_BYTE,
      null
    );
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    gl.activeTexture(gl.TEXTURE0);
    gl.bindRenderbuffer(gl.RENDERBUFFER, depth);
    gl.renderbufferStorage(gl.RENDERBUFFER, gl.DEPTH_STENCIL, w, h);
    gl.bindFramebuffer(gl.FRAMEBUFFER, target);
    gl.framebufferTexture2D(
      gl.FRAMEBUFFER,
      gl.COLOR_ATTACHMENT0,
      gl.TEXTURE_2D,
      color,
      0
    );
    gl.framebufferRenderbuffer(
      gl.FRAMEBUFFER,
      gl.DEPTH_STENCIL_ATTACHMENT,
      gl.RENDERBUFFER,
      depth
    );
    ready =
      gl.checkFramebufferStatus(gl.FRAMEBUFFER) === gl.FRAMEBUFFER_COMPLETE;
    gl.bindFramebuffer(gl.FRAMEBUFFER, null);
    gl.bindRenderbuffer(gl.RENDERBUFFER, null);
  }
  return {
    get ready() {
      resize();
      return ready;
    },
    draw(
      lens: Lens,
      level: number,
      render: (camera: Lens) => void,
      crops?: Crop[]
    ) {
      gl.bindFramebuffer(gl.FRAMEBUFFER, target);
      gl.viewport(0, 0, w, h);
      gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
      const reflected = mirrored(lens, level);
      if (crops) {
        // Keep the actual projection and sample density identical. Only the
        // CPU frustum and the rasterizer's scissor narrow to the water.
        gl.enable(gl.SCISSOR_TEST);
        for (const { left, top, right, bottom } of crops) {
          const x = Math.floor(left * w),
            y = Math.floor((1 - bottom) * h);
          gl.scissor(
            x,
            y,
            Math.ceil(right * w) - x,
            Math.ceil((1 - top) * h) - y
          );
          const width = right - left,
            height = bottom - top;
          render({
            ...reflected,
            x: (lens.x - left) / width,
            y: (lens.y - top) / height,
            focal: lens.focal / width,
            aspect: (lens.aspect * width) / height,
          });
        }
        gl.disable(gl.SCISSOR_TEST);
      } else render(reflected);
      gl.bindFramebuffer(gl.FRAMEBUFFER, null);
      gl.viewport(0, 0, gl.drawingBufferWidth, gl.drawingBufferHeight);
      gl.activeTexture(gl.TEXTURE2);
      gl.bindTexture(gl.TEXTURE_2D, color);
      gl.activeTexture(gl.TEXTURE0);
    },
    dispose() {
      gl.deleteFramebuffer(target);
      gl.deleteRenderbuffer(depth);
      gl.deleteTexture(color);
    },
  };
}
