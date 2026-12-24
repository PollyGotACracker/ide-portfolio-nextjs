'use client';

import { createContext, useContext, useState } from 'react';
import { COOKIE_FONT_SIZE, FONT_SIZE_SCALE_LARGE } from '@/utils/theme';

export type FontSizeState = boolean;
interface FontSizeContextType {
  fontSizeState: FontSizeState;
  setFontSizeState: React.Dispatch<React.SetStateAction<FontSizeState>>;
}

const FontSizeContext = createContext<FontSizeContextType | null>(null);

export function useFontSize() {
  const state = useContext(FontSizeContext);
  if (!state) {
    throw new Error("useFontSize must be used within a FontSizeProvider.");
  }

  return {
    ...state,
    toggleFontSize: () => state.setFontSizeState(FontSize.toggle),
  };
}

export default function FontSizeProvider({
  children,
  initialLarge = false,
}: {
  children: React.ReactNode;
  initialLarge?: boolean;
}) {
  const [fontSizeState, setFontSizeState] = useState<FontSizeState>(initialLarge);

  return (
    <FontSizeContext.Provider value={{ fontSizeState, setFontSizeState }}>
      {children}
    </FontSizeContext.Provider>
  );
}

const FontSize = {
  toggle(prev: boolean) {
    const result = !prev;
    const value = result ? COOKIE_FONT_SIZE.INIT : '16px';
    document.documentElement.style.setProperty('--font-size-scale', result ? FONT_SIZE_SCALE_LARGE : '1');
    document.cookie = `font_size=${value};path=/;max-age=31536000`;
    return result;
  }
};