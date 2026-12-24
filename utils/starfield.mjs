// 메인 페이지 별 배경 효과: PixelScene 컴포넌트와 scripts/generateHeroEffects.mjs가 함께 사용
import { createFx, fit, rand, sparkle, TAU, WHITE } from "pixelfx";
import * as shootingStars from "pixelfx/fx/weather/shooting-stars";

// 효과 픽셀 1개를 화면에 표시할 CSS 픽셀 크기
export const PIXEL_SIZE = 2;
// 효과 영역(320x180) 1개에 그릴 별 개수
const STAR_COUNT = 44;
// 타일 시드를 (열, 행) 위치로 정해 화면 크기와 관계없이 같은 자리에 같은 별을 그림
const SEED_STRIDE = 64;

// shooting-stars의 별 그리기만 사용하는 효과: 타일 경계에서 끊기는 은하수 띠와 유성은 제외
// 타일 영역으로 자르지 않아 경계에 걸친 별의 반짝임과 빛 번짐이 이웃 타일까지 이어짐
export const starfield = {
  meta: shootingStars.meta,
  draw(q, t, o) {
    const { duration } = shootingStars.meta;
    const K = fit(o.sky, 5);
    for (let i = 0; i < STAR_COUNT; i++) {
      const x = -160 + rand(o.seed, i, 1) * 320;
      const y = -180 + rand(o.seed, i, 2) * (o.skyHeight ?? 178);
      const kind = rand(o.seed, i, 3);
      const cycles = 1 + Math.floor(rand(o.seed, i, 4) * 4);
      const twinkle =
        0.5 +
        0.5 * Math.sin((TAU * cycles * t) / duration + rand(o.seed, i, 5) * TAU);
      if (kind < 0.6) q.dot(x, y, K[3], 0.35 + 0.5 * twinkle);
      else if (kind < 0.94) {
        q.px(x, y, kind < 0.8 ? K[4] : WHITE);
        q.glow(x + 0.5, y + 0.5, 3, K[3], 0.22 * twinkle);
      } else sparkle(q, x, y, 1 + Math.round(twinkle * 2), K[4], K[3], 0.3 * twinkle);
    }
  },
};

/** width x height 효과 픽셀 영역을 덮는 별 효과 인스턴스 목록 */
export function createStarTiles(width, height) {
  const [tileWidth, tileHeight] = starfield.meta.size;
  const [originX, originY] = starfield.meta.origin;
  const cols = Math.ceil(width / tileWidth);
  const rows = Math.ceil(height / tileHeight);
  return Array.from({ length: cols * rows }, (_, i) => {
    const col = i % cols;
    const row = Math.floor(i / cols);
    return createFx(starfield, {
      x: originX + tileWidth * col,
      y: originY + tileHeight * row,
      seed: 2 + row * SEED_STRIDE + col,
    });
  });
}
