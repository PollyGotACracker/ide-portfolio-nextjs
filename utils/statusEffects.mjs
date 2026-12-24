// 상태 화면 배경 효과: StatusScene 컴포넌트와 scripts/generateHeroEffects.mjs가 함께 사용
import { fit } from "pixelfx";
import * as fogEffect from "pixelfx/fx/weather/fog";
import * as stormEffect from "pixelfx/fx/weather/storm";
import { starfield } from "./starfield.mjs";

const MOON = { x: 118, y: -142, r: 12 };

function drawMoon(q, colors) {
  const { x: mx, y: my, r } = MOON;
  for (let y = -r; y <= r; y++) {
    for (let x = -r; x <= r; x++) {
      const d = Math.hypot(x, y) / r;
      if (d > 1) continue;
      const isCrater =
        (x + 4) ** 2 + (y + 2) ** 2 < 14 ||
        (x - 3) ** 2 + (y - 4) ** 2 < 9 ||
        (x - 5) ** 2 + (y + 5) ** 2 < 4;
      q.px(mx + x, my + y, colors[isCrater ? 5 : d > 0.86 ? 6 : 7]);
    }
  }
  q.glow(mx, my, 40, colors[5], 0.25);
}

// 별을 안개 위쪽 하늘에만 배치하는 높이
const SKY_HEIGHT = 96;
// 안개의 재생 길이에 맞춰 별의 반짝임이 끊기지 않고 반복되도록 하는 배속
const STAR_SPEED = starfield.meta.duration / fogEffect.meta.duration;

/** 404: 안개 뒤에 홈과 같은 별과 달을 추가 */
export const fog = {
  meta: fogEffect.meta,
  drawBack(q, t, o) {
    starfield.draw(q, t * STAR_SPEED, {
      ...starfield.meta.options,
      seed: 2,
      skyHeight: SKY_HEIGHT,
    });
    drawMoon(q, fit(o.palette, 8));
    fogEffect.drawBack(q, t, o);
  },
  draw: fogEffect.draw,
};

/** 500: 앞쪽의 굵고 긴 빗줄기(draw)를 제외하고 구름, 바닥과 뒤쪽의 가는 비(drawBack)만 사용 */
export const storm = { meta: stormEffect.meta, draw: stormEffect.drawBack };
