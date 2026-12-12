import { test } from "node:test";
import assert from "node:assert/strict";
import { quadMesh } from "../src/scripts/flight/gl.ts";

// Bindings persist across programs in WebGL. Reproduce a direct seek into
// the airship, the city reflection in the pupil, then another airship shot.
test("each pass restores its own vertex and element buffers", () => {
  const bindings = {};
  let program;
  const gl = {
    ARRAY_BUFFER: "points",
    ELEMENT_ARRAY_BUFFER: "elements",
    UNSIGNED_SHORT: 2,
    UNSIGNED_INT: 4,
    createBuffer: () => ({}),
    bindBuffer(target, buffer) {
      bindings[target] = buffer;
    },
    bufferData(target, data) {
      bindings[target].data = data;
    },
    useProgram(id) {
      program = id;
    },
    drawElements(_, count, bytes, offset) {
      assert.equal(bindings.points.data, program.vertices);
      assert.equal(bindings.elements.data, program.indices);
      assert.equal(bytes, program.indices.BYTES_PER_ELEMENT);
      assert.equal(offset, 6 * bytes);
      assert.equal(count, 6);
    },
    drawArrays(_, first, count) {
      assert.equal(bindings.points.data, program.vertices);
      assert.equal(bindings.elements, null);
      assert.equal(first, 6);
      assert.equal(count, 6);
    },
  };
  const make = indices => {
    const vertices = new Float32Array(36);
    return quadMesh(gl, { vertices, indices }, vertices, {}, indices);
  };
  const hull = make(new Uint16Array(12));
  for (const city of [make(new Uint32Array(12)), make(null)]) {
    for (const mesh of [hull, city, hull]) {
      mesh.bind();
      mesh.draw(1, 1);
    }
  }
});
