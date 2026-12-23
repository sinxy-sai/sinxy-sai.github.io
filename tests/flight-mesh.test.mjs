import { test } from "node:test";
import assert from "node:assert/strict";
import { quadMesh } from "../src/scripts/flight/gl.ts";
import { depthPass, occluders } from "../src/scripts/flight/occlusion.ts";
import { material } from "../src/scripts/flight/atlas.ts";
import { panel } from "../src/scripts/flight/district.ts";
import { sign } from "../src/scripts/flight/retail.ts";

test("only large solid walls can hide the scenery behind them", () => {
  const a = [0, 20, 0],
    b = [10, 20, 0],
    c = [10, 0, 0],
    d = [0, 0, 0];
  const wall = { corners: [a, b, c, d], tile: material.brick, velocity: 0 };
  const cutouts = [
    material.clock,
    material.flag,
    material.river,
    material.landmarkNames,
    panel.glass,
    panel.leaves,
    panel.pond,
    panel.wheel,
    sign.dior,
  ].map(tile => ({ ...wall, tile }));
  const points = occluders([
    wall,
    ...cutouts,
    { ...wall, velocity: 3 },
    { ...wall, corners: [a, b, [10, 19, 0], [0, 19, 0]] },
  ]);
  assert.deepEqual([...points], [a, b, c, a, c, d].flat());
  assert.equal(depthPass({ getParameter: () => 16 }, points), undefined);
});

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
    getProgramParameter: () => true,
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
