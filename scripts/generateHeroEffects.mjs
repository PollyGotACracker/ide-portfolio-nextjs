import { mkdirSync, writeFileSync, copyFileSync } from "node:fs";
import assert from "node:assert/strict";
import {
  loadEffect,
  renderFrames,
} from "../node_modules/pixelfx/tools/lib/fxlib.mjs";
import { encodePNG } from "../node_modules/pixelfx/tools/lib/png.mjs";
import { composite, createFrame, createFx } from "pixelfx";
import { createStarTiles } from "../utils/starfield.mjs";
import { fog, storm } from "../utils/statusEffects.mjs";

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

// 별 배경 첫 프레임: PixelScene이 그리기 전까지 CSS 배경으로 표시하며, 화면 3840x1440 CSS 픽셀까지 덮도록 타일 6x4장 크기로 생성
{
  const w = 320 * 6;
  const h = 180 * 4;
  const frame = createFrame(w, h);
  createStarTiles(w, h).forEach((tile) => tile.draw(frame));
  const pixels = new Uint8ClampedArray(w * h * 4);
  composite(frame, pixels, null);
  assert(pixels.some((value) => value > 0));
  writeFileSync(new URL("starfield.png", output), encodePNG(w, h, pixels));
  console.log(`starfield: ${w}x${h}`);
}

// 상태 화면 배경 첫 프레임: StatusScene이 그리기 전까지 CSS 배경으로 표시
for (const [name, effect] of Object.entries({ fog, storm })) {
  const [w, h] = effect.meta.size;
  const [x, y] = effect.meta.origin;
  const frame = createFrame(w, h);
  createFx(effect, { x, y }).draw(frame);
  const pixels = new Uint8ClampedArray(w * h * 4);
  composite(frame, pixels, null);
  assert(pixels.some((value) => value > 0));
  writeFileSync(new URL(`${name}.png`, output), encodePNG(w, h, pixels));
  console.log(`${name}: ${w}x${h}`);
}

copyFileSync(
  new URL("../node_modules/pixelfx/LICENSE", import.meta.url),
  new URL("LICENSE.txt", output),
);
copyFileSync(
  new URL("../node_modules/pixelfx/NOTICE.md", import.meta.url),
  new URL("NOTICE.txt", output),
);
