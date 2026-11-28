import { mkdirSync, writeFileSync, copyFileSync } from "node:fs";
import assert from "node:assert/strict";
import {
  loadEffect,
  renderFrames,
} from "../node_modules/pixelfx/tools/lib/fxlib.mjs";
import { encodePNG } from "../node_modules/pixelfx/tools/lib/png.mjs";

const output = new URL("../public/images/hero/", import.meta.url);
mkdirSync(output, { recursive: true });

for (const [id, name] of [["pickups/collect-burst", "click"]]) {
  const effect = await loadEffect(id);
  const { w, h, n, frames } = renderFrames(effect, { fps: 20, bg: "none" });
  const pixels = new Uint8Array(w * n * h * 4);
  frames.forEach((frame, index) => {
    for (let y = 0; y < h; y++) {
      pixels.set(
        frame.clear.subarray(y * w * 4, (y + 1) * w * 4),
        (y * w * n + index * w) * 4,
      );
    }
  });
  assert.equal(n, 28);
  assert(pixels.some((value) => value > 0));
  writeFileSync(new URL(`${name}.png`, output), encodePNG(w * n, h, pixels));
  console.log(`${name}: ${n} frames, ${w}x${h}`);
}

copyFileSync(
  new URL("../node_modules/pixelfx/LICENSE", import.meta.url),
  new URL("LICENSE.txt", output),
);
copyFileSync(
  new URL("../node_modules/pixelfx/NOTICE.md", import.meta.url),
  new URL("NOTICE.txt", output),
);
