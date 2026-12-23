type TimerQuery = {
  TIME_ELAPSED_EXT: number;
  QUERY_RESULT_AVAILABLE_EXT: number;
  createQueryEXT(): WebGLQuery | null;
  beginQueryEXT(target: number, query: WebGLQuery): void;
  endQueryEXT(target: number): void;
  deleteQueryEXT(query: WebGLQuery): void;
  getQueryObjectEXT(query: WebGLQuery, property: number): boolean;
};

// A fresh rAF does not guarantee the GPU has presented the previous frame.
// Bound outstanding work without waiting on the driver or reading pixels.
// Only poll completion, never the device's actual timer values.
export function frameQueue(gl: WebGLRenderingContext) {
  const timer = gl.getExtension(
    "EXT_disjoint_timer_query"
  ) as TimerQuery | null;
  if (!timer) return;
  // Timer results can arrive a refresh after presentation. Allow the
  // renderer to prepare one frame while two are in flight.
  const slots = Array.from({ length: 3 }, () => timer.createQueryEXT());
  let index = 0,
    pending = 0;
  return {
    ready() {
      const oldest = slots[index];
      return (
        !oldest ||
        pending < slots.length ||
        timer.getQueryObjectEXT(oldest, timer.QUERY_RESULT_AVAILABLE_EXT)
      );
    },
    begin() {
      const query = slots[index];
      if (query) timer.beginQueryEXT(timer.TIME_ELAPSED_EXT, query);
    },
    end() {
      if (slots[index]) timer.endQueryEXT(timer.TIME_ELAPSED_EXT);
      index = (index + 1) % slots.length;
      pending = Math.min(pending + 1, slots.length);
    },
    dispose() {
      for (const query of slots) if (query) timer.deleteQueryEXT(query);
    },
  };
}

// Both render passes share one context and depth buffer. Rebind the
// attributes explicitly whenever switching programs (including after loss).
export function link(
  gl: WebGLRenderingContext,
  vertex: string,
  fragment: string
) {
  const program = gl.createProgram()!;
  for (const [kind, src] of [
    [gl.VERTEX_SHADER, vertex],
    [gl.FRAGMENT_SHADER, fragment],
  ] as const) {
    const shader = gl.createShader(kind)!;
    gl.shaderSource(shader, src);
    gl.compileShader(shader);
    gl.attachShader(program, shader);
    gl.deleteShader(shader);
  }
  gl.linkProgram(program);
  return program;
}

// ELEMENT_ARRAY_BUFFER is context state, not part of the active program.
// Switching between the 16-bit hull and the city must restore both buffers.
export function quadMesh(
  gl: WebGLRenderingContext,
  program: WebGLProgram,
  data: Float32Array,
  fields: Record<string, number>,
  indices: Uint16Array | Uint32Array | null,
  dynamic = false
) {
  // Checking shader or link status at submission blocks on the driver.
  // Wait until the mesh is ready to use the linked program instead.
  if (!gl.getProgramParameter(program, gl.LINK_STATUS))
    throw Error(gl.getProgramInfoLog(program) ?? "program");
  let stride = 0;
  const layout = Object.entries(fields).map(([name, n]) => {
    const info = { i: gl.getAttribLocation(program, name), n, offset: stride };
    stride += n * 4;
    return info;
  });
  const buffer = gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
  gl.bufferData(
    gl.ARRAY_BUFFER,
    data,
    dynamic ? gl.DYNAMIC_DRAW : gl.STATIC_DRAW
  );
  const elements = indices && gl.createBuffer();
  const bytes = indices?.BYTES_PER_ELEMENT ?? 0;
  const type = bytes === 4 ? gl.UNSIGNED_INT : gl.UNSIGNED_SHORT;
  if (indices) {
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, elements);
    gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, indices, gl.STATIC_DRAW);
  }
  return {
    bind() {
      gl.useProgram(program);
      gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
      gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, elements);
      for (const { i, n, offset } of layout) {
        gl.enableVertexAttribArray(i);
        gl.vertexAttribPointer(i, n, gl.FLOAT, false, stride, offset);
      }
    },
    update(start: number, points: Float32Array) {
      gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
      gl.bufferSubData(
        gl.ARRAY_BUFFER,
        start * Float32Array.BYTES_PER_ELEMENT,
        points
      );
    },
    draw(first: number, count: number) {
      if (bytes)
        gl.drawElements(gl.TRIANGLES, count * 6, type, first * 6 * bytes);
      else gl.drawArrays(gl.TRIANGLES, first * 6, count * 6);
    },
    dispose() {
      gl.deleteBuffer(elements);
      gl.deleteBuffer(buffer);
      gl.deleteProgram(program);
    },
  };
}
