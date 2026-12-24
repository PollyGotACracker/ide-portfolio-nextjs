"use client";

import { useEffect, useRef } from "react";
import { preload } from "react-dom";
import { clearFrame, composite, createFrame, createFx } from "pixelfx";
import { fog, storm } from "@/utils/statusEffects.mjs";
import { cn } from "@/utils/cn";
import styles from "./StatusScene.module.css";

// 비가 어지럽게 보이지 않도록 원래보다 느리게 재생
const STORM_SPEED = 0.4;

// 상태 화면 배경: 404 등은 안개와 달, 500번대는 비. 색상은 CSS에서 흑백으로 변환
export default function StatusScene({ status }: { status: number }) {
  const isServerError = status >= 500;
  const effect = isServerError ? storm : fog;
  const speed = isServerError ? STORM_SPEED : 1;
  const [width, height] = effect.meta.size;
  const firstFrame = `/images/hero/${isServerError ? "storm" : "fog"}.png`;
  const ref = useRef<HTMLCanvasElement>(null);
  preload(firstFrame, { as: "image" });

  useEffect(() => {
    const canvas = ref.current;
    const ctx = canvas?.getContext("2d");
    if (!canvas || !ctx) return;

    const [x, y] = effect.meta.origin;
    const instance = createFx(effect, { x, y });
    const frame = createFrame(width, height);
    const image = new ImageData(width, height);
    const render = () => {
      clearFrame(frame);
      instance.draw(frame);
      composite(frame, image.data, null);
      ctx.putImageData(image, 0, 0);
    };
    render();
    // canvas가 그리기 시작하면 첫 프레임 이미지와 겹치지 않도록 제거
    canvas.style.backgroundImage = "none";
    // 모션 감소 설정에서는 정지 프레임만 렌더링
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    let last = performance.now();
    let raf = requestAnimationFrame(function tick(now) {
      instance.update(Math.min(0.1, (now - last) / 1000) * speed);
      last = now;
      render();
      raf = requestAnimationFrame(tick);
    });
    return () => cancelAnimationFrame(raf);
  }, [effect, speed, width, height]);

  return (
    <canvas
      ref={ref}
      className={cn(styles.canvas, isServerError && styles.storm)}
      width={width}
      height={height}
      // 스크립트 실행 전에 표시할 첫 프레임
      style={{ backgroundImage: `url("${firstFrame}")` }}
      aria-hidden="true"
    />
  );
}
