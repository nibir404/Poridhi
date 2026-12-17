"use client";

import { MotionConfig } from "framer-motion";
import { DemoGuide } from "@/components/demo/DemoGuide";
import { NotificationProvider } from "@/components/feedback/notifications";
import { ToastProvider } from "@/components/feedback/Toaster";
import { SmoothScroll } from "./SmoothScroll";
import { ThemeProvider } from "./Theme";

export function Providers({ children }: { children: React.ReactNode }) {
  return (
    <ThemeProvider>
      <MotionConfig reducedMotion="user" transition={{ type: "spring", stiffness: 380, damping: 32 }}>
        <ToastProvider>
          <NotificationProvider>
            <SmoothScroll>
              {children}
              <DemoGuide />
            </SmoothScroll>
          </NotificationProvider>
        </ToastProvider>
      </MotionConfig>
    </ThemeProvider>
  );
}
