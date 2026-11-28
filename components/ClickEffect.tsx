"use client";

import { useEffect, useState } from "react";
import styles from "./ClickEffect.module.css";

export default function ClickEffect() {
  const [effect, setEffect] = useState<{ x: number; y: number; id: number } | null>(null);

  useEffect(() => {
    let sequence = 0;
    const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
    const onClick = (event: MouseEvent) => {
      if (motion.matches) return;
      const bounds = event.detail === 0 && event.target instanceof Element
        ? event.target.getBoundingClientRect()
        : null;
      setEffect({
        x: bounds ? bounds.left + bounds.width / 2 : event.clientX,
        y: bounds ? bounds.top + bounds.height / 2 : event.clientY,
        id: ++sequence,
      });
    };
    const clearEffect = () => setEffect(null);
    window.addEventListener("click", onClick, { capture: true, passive: true });
    motion.addEventListener("change", clearEffect);
    return () => {
      window.removeEventListener("click", onClick, true);
      motion.removeEventListener("change", clearEffect);
    };
  }, []);

  return (
    <div className={styles.layer} aria-hidden="true">
      {effect && <span key={effect.id} className={styles.burst}
        style={{ left: effect.x, top: effect.y }}
        onAnimationEnd={() => setEffect(null)} />}
    </div>
  );
}
