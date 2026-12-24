"use client";

import styles from "./Extension.module.css";
import { useTheme } from "@/providers/ThemeProvider";
import { useFontSize } from "@/providers/FontSizeProvider";
import Details from "@/components/Details";
import Button from "@/components/Button";
import { IoInvertMode } from "react-icons/io5";
import { RiFontSize2 } from "react-icons/ri";
import { cn } from "@/utils/cn";

interface ExtensionProps {
  name: string;
  onToggle: () => void;
  state: boolean;
  onValue: string;
  offValue: string;
  icon: React.ReactNode;
}
export default function Extensions() {
  const { themeState, toggleTheme } = useTheme();
  const { fontSizeState, toggleFontSize } = useFontSize();

  const extensions: ExtensionProps[] = [
    {
      name: "UI Theme",
      onToggle: toggleTheme,
      state: themeState,
      onValue: "dark",
      offValue: "light",
      icon: <IoInvertMode />,
    },
    {
      name: "Font Size",
      onToggle: toggleFontSize,
      state: fontSizeState,
      onValue: "large",
      offValue: "medium",
      icon: <RiFontSize2 />,
    },
  ];

  return (
    <Details
      title={
        <>
          installed
          <span className={styles.badge}>{extensions.length}</span>
        </>
      }
      disabled
      showScrollbar={true}
    >
      <ul className={styles.extList}>
        {extensions.map((extension) => (
          <Extension key={extension.name} {...extension} />
        ))}
      </ul>
    </Details>
  );
}

function Extension({
  name,
  onToggle,
  onValue,
  offValue,
  state,
  icon,
}: ExtensionProps) {
  return (
    <li className={styles.ext}>
      {icon}
      <div className={styles.extName}>{name}</div>
      <p
        className={styles.extDesc}
      >{`current: ${state ? onValue : offValue}`}</p>
      <Button
        onClick={onToggle}
        className={cn(styles.extButton, !state && styles.inactive)}
      >
        {state ? "Enabled" : "Disabled"}
      </Button>
    </li>
  );
}
