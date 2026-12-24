import {
  BsFileEarmarkEaselFill,
  BsFileEarmarkFill,
  BsFileEarmarkImageFill,
  BsFileEarmarkPdfFill,
  BsFileEarmarkPersonFill,
  BsFileEarmarkPostFill,
  BsFileEarmarkRichtextFill,
  BsFileEarmarkTextFill,
} from "react-icons/bs";
import type { IconType } from "react-icons";
import { FILES, HOME_HEADINGS, INDEPENDENT_HEADINGS } from "@/constants/label";

/** 작은 크기에서도 내부 무늬가 보이도록 굵은 선으로 그린 파일 아이콘 */
function boldFileIcon(mark: string, strokeWidth: number): IconType {
  return function BoldFileIcon({ color, className }) {
    return (
      <svg
        className={className}
        viewBox="0 0 16 16"
        width="1em"
        height="1em"
        aria-hidden
      >
        <path
          fill={color}
          d="M4 0h5.293A1 1 0 0 1 10 .293L13.707 4a1 1 0 0 1 .293.707V14a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V2a2 2 0 0 1 2-2m5.5 1.5v2a1 1 0 0 0 1 1h2z"
        />
        <path
          d={mark}
          fill="none"
          stroke="var(--background-panel)"
          strokeWidth={strokeWidth}
        />
      </svg>
    );
  };
}

const FileCode = boldFileIcon("M6.7 8 4.8 10l1.9 2M9.3 8l1.9 2-1.9 2", 1.5);
const FilePlus = boldFileIcon("M8 7v6M5 10h6", 1.5);
const FileX = boldFileIcon("m5.25 7.25 5.5 5.5m0-5.5-5.5 5.5", 2);
const FileAlert = boldFileIcon("M8 6.25v4.25M8 11.75v2", 2);

const ICONS: Record<string, [IconType, string]> = {
  [HOME_HEADINGS.EXPERIENCE.id]: [BsFileEarmarkPersonFill, "#f9a825"],
  [HOME_HEADINGS.PROJECTS.id]: [FileCode, "var(--color-icon-blue)"],
  [HOME_HEADINGS.PROJECTS_TOY.id]: [FilePlus, "#7cb342"],
  [HOME_HEADINGS.TRAINING.id]: [BsFileEarmarkEaselFill, "#9575cd"],
  [HOME_HEADINGS.PINNED_REPOS.id]: [BsFileEarmarkRichtextFill, "var(--color-icon-orange)"],
  [INDEPENDENT_HEADINGS.COURSES.id]: [BsFileEarmarkTextFill, "var(--color-icon-teal)"],
  [FILES.PORTFOLIO.id]: [BsFileEarmarkPdfFill, "var(--color-icon-red)"],
  files: [BsFileEarmarkPdfFill, "var(--color-icon-red)"],
  blog: [BsFileEarmarkPostFill, "var(--color-icon-orange)"],
  subjects: [BsFileEarmarkTextFill, "var(--color-icon-blue)"],
  images: [BsFileEarmarkImageFill, "var(--color-icon-teal)"],
  404: [FileAlert, "#ffa726"],
  500: [FileX, "var(--color-icon-red)"],
};

/** 메뉴 항목 id 또는 첫 번째 경로 이름에 맞는 파일 아이콘 */
export default function FileIcon({
  name,
  className,
}: {
  name: string;
  className?: string;
}) {
  const [Icon, color] = ICONS[name] ?? [BsFileEarmarkFill, "#78909c"];
  return <Icon className={className} color={color} aria-hidden />;
}
