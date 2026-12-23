import { makeAtlas } from "./atlas";
import { foliageMap } from "./canopy";
import { districtAtlas } from "./district";
import { plumage } from "./plumage";
import { retailAtlas } from "./retail";
import { surfaceGrain } from "./surfaces";
import { source } from "./texture";

// These maps don't depend on the street geometry. Paint them while the
// first worker builds the city, transferring pixels without a CPU copy.
function paint() {
  return {
    tiles: source(makeAtlas()),
    district: source(districtAtlas()),
    retail: source(retailAtlas()),
    grain: source(surfaceGrain()),
    foliage: source(foliageMap()),
    feathers: source(plumage()),
  };
}
export type Textures = ReturnType<typeof paint>;

self.onmessage = () => {
  const maps = paint();
  self.postMessage(maps, {
    transfer: Object.values(maps).filter(map => "close" in map),
  });
};
