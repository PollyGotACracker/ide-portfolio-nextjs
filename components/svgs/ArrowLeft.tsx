import type { SVGProps } from "react";

// pixelarticons arrow-bar-left 아이콘에서 세로 막대를 제거한 아이콘
export default function ArrowLeft(props: SVGProps<SVGSVGElement>) {
  return (
    <svg
      viewBox="0 0 24 24"
      width="24"
      height="24"
      fill="currentColor"
      xmlns="http://www.w3.org/2000/svg"
      {...props}
    >
      <path d="M20 11v2H4v-2zM8 13v2H6v-2zm2 2v2H8v-2zm2 2v2h-2v-2zM8 9v2H6V9zm2-2v2H8V7zm2-2v2h-2V5z" />
    </svg>
  );
}
