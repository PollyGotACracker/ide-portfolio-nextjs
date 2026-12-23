"use client";

import { useEffect, useRef } from "react";
import { preload } from "react-dom";
import { useActiveId } from "@/providers/ActiveIdProvider";
import styles from "./Polly.module.css";

const RUN_SPEED = 600; // px/s
const LABEL_GAP = 12;
// 스프라이트의 세로 순서: 동, 남동, 남, 남서, 서, 북서, 북, 북동
const DIRECTION_COUNT = 8;
const SOUTH_EAST = 1;
const FRONT = 2;
const SOUTH_WEST = 3;

// PROFILE 창 오른쪽 끝에서 크래커를 먹다가, 스크롤로 도달한 섹션의 제목까지 달려오는 앵무새
export default function Polly() {
  preload("/images/polly/eat.svg", { as: "image" });
  preload("/images/polly/walk.svg", { as: "image" });
  const { activeSectionId } = useActiveId();
  const ref = useRef<HTMLDivElement>(null);
  const activeIdRef = useRef(activeSectionId);
  const followRef = useRef<() => void>(undefined);

  useEffect(() => {
    const polly = ref.current;
    const home = polly?.parentElement;
    const content = home?.closest("section")?.parentElement;
    const scroller = content?.closest("main");
    if (!polly || !home || !content || !scroller) return;

    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
    const stops = [home, ...content.querySelectorAll("h2[id]")];
    const visible = new Set<Element>();
    const size = polly.offsetHeight;
    let target: Element = home;
    let run: Animation | undefined;

    // CSS로 지정한 처음 위치의 화면 좌표. 이동 거리는 모두 이 위치를 기준으로 계산
    const getOrigin = () => {
      const box = home.getBoundingClientRect();
      return {
        left: box.left + home.clientLeft + polly.offsetLeft,
        top: box.top + home.clientTop + polly.offsetTop,
      };
    };

    const getStopPosition = (stop: Element) => {
      if (stop === home) return { x: 0, y: 0 };
      const origin = getOrigin();
      const box = stop.getBoundingClientRect();
      const right = box.right - origin.left - size;
      // 제목 구분선 위에 서며, 섹션마다 제목 글자 옆과 오른쪽 끝을 번갈아 사용
      const label = document.createRange();
      label.selectNodeContents(stop);
      const besideLabel =
        label.getBoundingClientRect().right - origin.left + LABEL_GAP;
      return {
        x: stops.indexOf(stop) % 2 ? Math.min(besideLabel, right) : right,
        y: box.top + box.height / 2 - origin.top - size,
      };
    };

    const face = (direction: number) =>
      polly.style.setProperty("--direction", String(direction));

    const stand = () => {
      run?.cancel();
      run = undefined;
      const { x, y } = getStopPosition(target);
      polly.style.translate = `${x}px ${y}px`;
      polly.removeAttribute("data-running");
      polly.toggleAttribute("data-eating", target === home);
      face(FRONT);
    };

    const runToTarget = () => {
      if (reducedMotion.matches) return stand();
      const origin = getOrigin();
      const view = scroller.getBoundingClientRect();
      const current = polly.getBoundingClientRect();
      // 화면 밖에 있으면 가까운 화면 가장자리에서 출발
      const startY = Math.min(
        Math.max(current.top, view.top - size),
        view.bottom,
      );
      const from = { x: current.left - origin.left, y: startY - origin.top };
      const to = getStopPosition(target);
      const dx = to.x - from.x;
      const dy = to.y - from.y;
      const turn = Math.round(
        (Math.atan2(dy, dx) / (Math.PI * 2)) * DIRECTION_COUNT,
      );
      const direction = (turn + DIRECTION_COUNT) % DIRECTION_COUNT;
      const diagonal = dx < 0 ? SOUTH_WEST : SOUTH_EAST;

      run?.cancel();
      // 정면은 멈춘 자세에만 사용하고, 내려갈 때는 도착점 쪽 대각선을 표시
      face(direction === FRONT ? diagonal : direction);
      polly.removeAttribute("data-eating");
      polly.setAttribute("data-running", "");
      run = polly.animate(
        {
          translate: [`${from.x}px ${from.y}px`, `${to.x}px ${to.y}px`],
        },
        { duration: (Math.hypot(dx, dy) / RUN_SPEED) * 1000, fill: "forwards" },
      );
      run.onfinish = stand;
    };

    // 활성 섹션의 제목이 화면에 보일 때만 이동
    const follow = () => {
      const activeId = activeIdRef.current;
      const stop =
        activeId === home.closest("section")?.dataset.id
          ? home
          : stops.find(({ id }) => id === activeId);
      if (!stop || stop === target || !visible.has(stop)) return;
      target = stop;
      runToTarget();
    };
    followRef.current = follow;

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach(({ target: stop, isIntersecting }) =>
          isIntersecting ? visible.add(stop) : visible.delete(stop),
        );
        follow();
      },
      { root: scroller },
    );
    stops.forEach((stop) => observer.observe(stop));

    const resizeObserver = new ResizeObserver(() =>
      run ? runToTarget() : stand(),
    );
    resizeObserver.observe(content);

    return () => {
      observer.disconnect();
      resizeObserver.disconnect();
      run?.cancel();
    };
  }, []);

  useEffect(() => {
    activeIdRef.current = activeSectionId;
    followRef.current?.();
  }, [activeSectionId]);

  return (
    <div ref={ref} className={styles.polly} data-eating="" aria-hidden="true" />
  );
}
