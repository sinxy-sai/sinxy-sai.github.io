import { test } from "node:test";
import assert from "node:assert/strict";
import { passage, sunDirection, sunPosition } from "../src/scripts/flight/passage.ts";
import { streetRate } from "../src/scripts/flight/cuts.ts";
import { dot, unit } from "../src/scripts/flight/airship.ts";

test("river lighting fades before Fifth Avenue and survives a direct seek", () => {
  const weight = (seconds, aspect = 1) =>
    passage(seconds * streetRate, aspect, false, false, 0, 0).river;
  assert.equal(weight(0), 1);
  assert.equal(weight(4), 1);
  const mid = weight(6);
  assert.ok(mid > 0 && mid < 1);
  let previous = 1;
  for (let i = 40; i <= 80; i++) {
    const current = weight(i / 10);
    assert.ok(current >= 0 && current <= previous);
    assert.ok(previous - current < 0.05);
    previous = current;
  }
  for (const seconds of [7.9, 8.5, 18.1, 24.2, 32.4]) {
    assert.equal(weight(seconds), 0);
  }
  assert.equal(weight(6, 16 / 9), mid);
  assert.equal(weight(0, 390 / 844), 1);
});

test("the park turn keeps the sun on a single world bearing",()=>{
  const reference=unit(sunDirection);
  for(const aspect of [.7,1,1280/1007,16/9]){
    for(const drift of [-6,0,6]){
      for(let frame=240;frame<=322;frame++){
        const view=passage(frame/10*streetRate,aspect,true,false,drift,0);
        const uv=sunPosition(view);
        if(dot(view.forward,reference)<=0) {
          assert.equal(uv,undefined);
          continue;
        }
        assert.ok(uv);
        const ray=unit(view.forward.map((v,i)=>
          v+view.right[i]*(uv[0]-view.x)/view.focal+
            view.up[i]*(view.y-uv[1])/(view.aspect*view.focal)));
        assert.ok(dot(ray,reference)>1-1e-10,"the disc must agree with the lighting direction");
      }
    }
  }
});

test("turning back towards the Empire State Building leaves the sun behind",()=>{
  for(const seconds of [29.4,30,31.28,32.2]){
    const view=passage(seconds*streetRate,1.27,true,false,0,0);
    assert.equal(sunPosition(view),undefined);
  }
});
