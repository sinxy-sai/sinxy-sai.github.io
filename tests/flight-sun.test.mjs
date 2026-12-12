import { test } from "node:test";
import assert from "node:assert/strict";
import { passage, sunDirection, sunPosition } from "../src/scripts/flight/passage.ts";
import { streetRate } from "../src/scripts/flight/cuts.ts";
import { dot, unit } from "../src/scripts/flight/airship.ts";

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
