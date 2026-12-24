"use client";

import { useEffect, useRef } from "react";
import { preload } from "react-dom";
import { throttle } from "@/utils/throttle";
import styles from "./Polly.module.css";

const RUN_SPEED = 300; // px/s
const SCROLL_THROTTLE = 100; // ms
// 이동할 제목을 찾을 때 화면 아래쪽에서 제외하는 높이
const BOTTOM_MARGIN = "-40%";
const LABEL_GAP = 12;
// 제목 구분선에서 멈추는 위치를 무작위로 고를 때 양 끝에서 제외하는 비율
const EDGE_RATIO = 0.15;
// 스프라이트의 세로 순서: 동, 남동, 남, 남서, 서, 북서, 북, 북동
const DIRECTION_COUNT = 8;
const SOUTH_EAST = 1;
const FRONT = 2;
const SOUTH_WEST = 3;

// PROFILE 창 오른쪽 끝에서 크래커를 먹다가, 스크롤하면 화면 가운데에 가장 가까운 제목으로 달려오는 앵무새
export default function Polly() {
  preload("/images/polly/eat.svg", { as: "image" });
  preload("/images/polly/walk.svg", { as: "image" });
  const ref = useRef<HTMLDivElement>(null);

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
    // 제목 구분선에서 멈추는 위치. 0은 제목 글자 옆, 1은 오른쪽 끝
    let stopRatio = 0;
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
      // 제목 구분선 위의 무작위 위치에 섬
      const label = document.createRange();
      label.selectNodeContents(stop);
      const left = Math.min(
        label.getBoundingClientRect().right - origin.left + LABEL_GAP,
        right,
      );
      return {
        x: left + (right - left) * stopRatio,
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

    // 맨 위에서는 처음 위치, 그 외에는 화면 가운데에 가장 가까운 지점으로 이동
    const follow = () => {
      const { scrollTop, scrollHeight, clientHeight } = scroller;
      const view = scroller.getBoundingClientRect();
      const center = view.top + view.height / 2 - getOrigin().top;
      const distance = (stop: Element) =>
        Math.abs(getStopPosition(stop).y - center);
      let [stop] = stops
        .filter((stop) => visible.has(stop))
        .sort((a, b) => distance(a) - distance(b));
      if (scrollTop <= 0) stop = home;
      // 맨 아래까지 내려도 가운데로 올라오지 않는 마지막 제목
      else if (!stop && scrollTop + clientHeight >= scrollHeight - 1)
        stop = stops[stops.length - 1];
      if (!stop || stop === target) return;
      target = stop;
      stopRatio = EDGE_RATIO + Math.random() * (1 - EDGE_RATIO * 2);
      runToTarget();
    };

    const handleScroll = throttle(follow, SCROLL_THROTTLE);
    scroller.addEventListener("scroll", handleScroll, { passive: true });
    // 쓰로틀링으로 무시된 마지막 스크롤 위치도 반영
    scroller.addEventListener("scrollend", follow);

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach(({ target: stop, isIntersecting }) =>
          isIntersecting ? visible.add(stop) : visible.delete(stop),
        );
        follow();
      },
      { root: scroller, rootMargin: `0px 0px ${BOTTOM_MARGIN}` },
    );
    stops.forEach((stop) => observer.observe(stop));

    const resizeObserver = new ResizeObserver(() =>
      run ? runToTarget() : stand(),
    );
    resizeObserver.observe(content);

    return () => {
      scroller.removeEventListener("scroll", handleScroll);
      scroller.removeEventListener("scrollend", follow);
      observer.disconnect();
      resizeObserver.disconnect();
      run?.cancel();
    };
  }, []);

  return (
    <div ref={ref} className={styles.polly} data-eating="" aria-hidden="true" />
  );
}
