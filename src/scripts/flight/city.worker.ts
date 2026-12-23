import { streetMesh } from "./street-mesh";

self.onmessage = ({ data: indexed }: MessageEvent<boolean>) => {
  const city = streetMesh(indexed);
  const transfer: Transferable[] = [city.data.buffer, city.walls.buffer];
  if (city.indices) transfer.push(city.indices.buffer);
  for (const map of [city.floor, city.lighting]) {
    if ("close" in map) transfer.push(map);
  }
  self.postMessage(city, { transfer });
};
