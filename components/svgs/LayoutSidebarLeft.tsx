import type { SVGProps } from "react";

// pixelarticons square 아이콘에 왼쪽 사이드바 구분선을 추가한 아이콘
export default function LayoutSidebarLeft(props: SVGProps<SVGSVGElement>) {
  return (
    <svg
      viewBox="0 0 24 24"
      width="24"
      height="24"
      fill="currentColor"
      xmlns="http://www.w3.org/2000/svg"
      {...props}
    >
      <path d="M2 4h2v16H2zm2 16h16v2H4zM20 4h2v16h-2zM4 2h16v2H4zm4 2h2v16H8z" />
      {/* 패널이 열렸을 때 경계선과 테두리까지 빈틈없이 채우는 영역 */}
      <path d="M2 4h8v16H2zM4 2h6v20H4z" style={{ opacity: "var(--toggle-fill, 0)" }} />
    </svg>
  );
}
