"use client";

import { useEffect, useRef } from "react";
import { clearFrame, composite, createFrame } from "pixelfx";
import { createStarTiles, PIXEL_SIZE } from "@/utils/starfield.mjs";
import { cn } from "@/utils/cn";
import styles from "./PixelScene.module.css";

// canvas 크기만큼 별 효과를 가로세로로 이어 그리는 배경
// 스크립트 실행 전에는 CSS 배경의 첫 프레임 이미지(starfield.png)를 표시
export default function PixelScene({ dim = false }: { dim?: boolean }) {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current;
    const ctx = canvas?.getContext("2d");
    if (!canvas || !ctx) return;

    let instances: ReturnType<typeof createStarTiles> = [];
    let render = () => {};

    const setup = () => {
      const width = Math.max(1, Math.ceil(canvas.clientWidth / PIXEL_SIZE));
      const height = Math.max(1, Math.ceil(canvas.clientHeight / PIXEL_SIZE));
      const frame = createFrame(width, height);
      const image = new ImageData(width, height);
      instances = createStarTiles(width, height);
      canvas.width = width;
      canvas.height = height;
      render = () => {
        clearFrame(frame);
        instances.forEach((instance) => instance.draw(frame));
        composite(frame, image.data, null);
        ctx.putImageData(image, 0, 0);
        // canvas가 그리기 시작하면 첫 프레임 이미지와 별이 겹치지 않도록 제거
        canvas.style.backgroundImage = "none";
      };
    };

    const reducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;
    // 모션 감소 설정에서는 정지 프레임만 렌더링
    const resize = new ResizeObserver(() => {
      setup();
      if (reducedMotion) render();
    });
    resize.observe(canvas);
    if (reducedMotion) return () => resize.disconnect();

    let raf = 0;
    let last = performance.now();
    const tick = (now: number) => {
      const dt = Math.min(0.1, (now - last) / 1000);
      last = now;
      instances.forEach((instance) => instance.update(dt));
      render();
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => {
      cancelAnimationFrame(raf);
      resize.disconnect();
    };
  }, []);

  return (
    <canvas
      ref={ref}
      className={cn(styles.canvas, dim && styles.dim)}
      aria-hidden="true"
    />
  );
}
