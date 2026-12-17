"use client";

import dynamic from "next/dynamic";
import Image from "next/image";
import { motion, useReducedMotion } from "framer-motion";
import { useEffect, useRef, useState } from "react";
import { cn } from "@/lib/cn";

const DitherField = dynamic(() => import("./DitherField"), { ssr: false });

/**
 * PNG backdrop (always rendered, used as the poster) with the three.js dither
 * field fading in over it on capable desktops. The canvas only mounts once the
 * band is near the viewport and pauses while offscreen. Reduced motion,
 * small screens and Save-Data keep the static PNG.
 */
export function DitherBackdrop({ src = "/assets/m01-hero.png", className, priority }: { src?: string; className?: string; priority?: boolean }) {
  const ref = useRef<HTMLDivElement>(null);
  const reduce = useReducedMotion();
  const [capable, setCapable] = useState(false);
  const [near, setNear] = useState(false);
  const [inView, setInView] = useState(false);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    const conn = (navigator as Navigator & { connection?: { saveData?: boolean } }).connection;
    const mq = window.matchMedia("(min-width: 1024px) and (pointer: fine)");
    const update = () => setCapable(mq.matches && !conn?.saveData);
    update();
    mq.addEventListener("change", update);
    return () => mq.removeEventListener("change", update);
  }, []);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(
      ([e]) => {
        setInView(e.isIntersecting);
        if (e.isIntersecting) setNear(true);
      },
      { rootMargin: "200px 0px" },
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  useEffect(() => {
    if (!near || !capable || reduce) return;
    const t = setTimeout(() => setReady(true), 250);
    return () => clearTimeout(t);
  }, [near, capable, reduce]);

  const live = ready && capable && !reduce;

  return (
    <div ref={ref} aria-hidden className={cn("absolute inset-0 overflow-hidden", className)}>
      <Image src={src} alt="" fill priority={priority} sizes="(min-width: 1200px) 1200px, 100vw" className="object-cover" />
      {live && (
        <motion.div className="absolute inset-0" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 1.2, ease: "easeOut" }}>
          <DitherField active={inView} />
        </motion.div>
      )}
    </div>
  );
}
