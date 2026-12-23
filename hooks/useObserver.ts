import { useState, useEffect } from "react";
import { usePathname } from "next/navigation";

/*
섹션마다 활성으로 바뀌는 스크롤 위치를 계산하여 현재 섹션의 data-id를 반환
1. 섹션 시작 지점이 화면 중앙에 도달할 때 활성화
2. 이전 섹션이 짧으면 이전 섹션의 시작 지점이 화면 위로 벗어날 때 활성화
3. 페이지 끝 때문에 2의 위치까지 스크롤할 수 없는 섹션은 남은 스크롤 구간을 균등 분할
4. 링크로 이동한 섹션은 도착 위치를 벗어나기 전까지 활성 유지
*/
const CLICKED_SCROLL_TOLERANCE = 50;

const getActivationPoints = (tops: number[], viewHeight: number, max: number) => {
  const points = tops.map((top, i) =>
    i === 0 ? 0 : Math.max(top - viewHeight / 2, tops[i - 1]),
  );
  const reachable = points.filter((point) => point <= max);
  const lastReachable = reachable.at(-1) ?? 0;
  const step = (max - lastReachable) / (points.length - reachable.length + 1);
  return points.map((point, i) =>
    point <= max
      ? point
      : lastReachable + step * (i - reachable.length + 1),
  );
};

export default function useObserver(selectors: string) {
  const pathname = usePathname();
  const [activeId, setActiveId] = useState<string | null>(null);

  useEffect(() => {
    const scroller = document.querySelector("main");
    const sections = [...document.querySelectorAll<HTMLElement>(selectors)];
    if (!scroller || !sections.length) return;

    let clickedId = "";

    const measure = () => {
      const { scrollTop, scrollHeight, clientHeight } = scroller;
      const viewTop = scroller.getBoundingClientRect().top;
      const max = scrollHeight - clientHeight;
      const tops = sections.map(
        (section) => section.getBoundingClientRect().top - viewTop + scrollTop,
      );
      const clickedIndex = sections.findIndex(
        ({ dataset }) => dataset.id === clickedId,
      );
      return { scrollTop, clientHeight, max, tops, clickedIndex };
    };

    const update = () => {
      const { scrollTop, clientHeight, max, tops, clickedIndex } = measure();
      // 소수점 단위 스크롤 위치의 오차 허용
      const position = scrollTop + 1;
      const reached = getActivationPoints(tops, clientHeight, max).findLastIndex(
        (point) => point <= position,
      );
      const active = sections[clickedIndex] ?? sections[Math.max(reached, 0)];
      setActiveId(active.dataset.id ?? null);
    };

    const onScroll = () => {
      const { scrollTop, max, tops, clickedIndex } = measure();
      const landingTop = Math.min(tops[clickedIndex], max);
      if (Math.abs(scrollTop - landingTop) > CLICKED_SCROLL_TOLERANCE) {
        clickedId = "";
      }
      update();
    };
    const onClick = ({ target }: MouseEvent) => {
      const link = target instanceof Element && target.closest("a");
      if (!link || !link.hash) return;
      clickedId = link.hash.slice(1);
      update();
    };

    const resizeObserver = new ResizeObserver(update);
    [scroller, ...sections].forEach((el) => resizeObserver.observe(el));
    scroller.addEventListener("scroll", onScroll, { passive: true });
    document.addEventListener("click", onClick, true);

    return () => {
      resizeObserver.disconnect();
      scroller.removeEventListener("scroll", onScroll);
      document.removeEventListener("click", onClick, true);
      setActiveId(null);
    };
  }, [selectors, pathname]);

  return activeId;
}
