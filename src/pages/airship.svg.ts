import { makeAirship } from "@/scripts/flight/airship";
import { software } from "@/scripts/flight/renderer";
import { direct } from "@/scripts/flight/cuts";

// A static asset keeps thousands of individual shapes out of the document.
export function GET() {
  const paths: string[] = [];
  const shot = direct(2, 1.6, true);
  software(makeAirship(), shot, 0.42, 960, 600, (xy, fill) => {
    paths.push(
      '<path fill="' +
        fill +
        '" d="M' +
        xy.map(x => Math.round(x)).join(" ") +
        'Z"/>'
    );
  });
  return new Response(
    '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 960 600" stroke="#15242c" stroke-width=".45">' +
      paths.join("") +
      "</svg>",
    { headers: { "Content-Type": "image/svg+xml" } }
  );
}
