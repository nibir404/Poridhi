"use client";

import { MotionConfig } from "framer-motion";
import { DemoGuide } from "@/components/demo/DemoGuide";
import { SmoothScroll } from "./SmoothScroll";
import { ThemeProvider } from "./Theme";

export function Providers({ children }: { children: React.ReactNode }) {
  return (
    <ThemeProvider>
      <MotionConfig reducedMotion="user" transition={{ type: "spring", stiffness: 380, damping: 32 }}>
        <SmoothScroll>
          {children}
          <DemoGuide />
        </SmoothScroll>
      </MotionConfig>
    </ThemeProvider>
  );
}
