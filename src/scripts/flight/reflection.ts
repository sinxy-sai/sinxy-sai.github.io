import type { V } from "./airship";
import type { Lens } from "./sectors";

const flip = ([x, y, z]: V): V => [x, -y, z];

// Keep the same off-axis projection, even during a bank. Reflect the
// camera and all three axes in the water, then clip in world space.
function mirrored(lens: Lens, level: number): Lens {
  const position = flip(lens.position);
  position[1] += level * 2;
  return {
    ...lens,
    position,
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
    draw(lens: Lens, level: number, render: (camera: Lens) => void) {
      gl.bindFramebuffer(gl.FRAMEBUFFER, target);
      gl.viewport(0, 0, w, h);
      gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
      render(mirrored(lens, level));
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
