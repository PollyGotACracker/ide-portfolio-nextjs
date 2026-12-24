import type { SVGProps } from "react";

// 15×15칸에 1칸 두께의 픽셀 선으로 그린 Git 브랜치 아이콘
export default function GitBranch(props: SVGProps<SVGSVGElement>) {
  return (
    <svg
      viewBox="0 0 15 15"
      width="15"
      height="15"
      fill="currentColor"
      shapeRendering="crispEdges"
      xmlns="http://www.w3.org/2000/svg"
      {...props}
    >
      <path d="M2 0h1v1h-1zM11 0h3v1h-3zM2 1h1v1h-1zM10 1h1v1h-1zM14 1h1v1h-1zM2 2h1v1h-1zM10 2h1v1h-1zM14 2h1v1h-1zM2 3h1v1h-1zM10 3h1v1h-1zM14 3h1v1h-1zM2 4h1v1h-1zM11 4h3v1h-3zM2 5h1v1h-1zM2 6h1v1h-1zM12 6h1v1h-1zM2 7h1v1h-1zM12 7h1v1h-1zM2 8h1v1h-1zM12 8h1v1h-1zM12 9h1v1h-1zM1 10h3v1h-3zM12 10h1v1h-1zM0 11h1v1h-1zM4 11h1v1h-1zM12 11h1v1h-1zM0 12h1v1h-1zM4 12h1v1h-1zM6 12h6v1h-6zM0 13h1v1h-1zM4 13h1v1h-1zM1 14h3v1h-3z" />
    </svg>
  );
}
