"use client";

import { useEffect, useRef } from "react";
import { motion } from "framer-motion";

const embers = [
  { left: "12%", top: "24%", size: 4, dur: 7, delay: 0 },
  { left: "28%", top: "68%", size: 3, dur: 9, delay: 1.5 },
  { left: "48%", top: "18%", size: 5, dur: 8, delay: 0.8 },
  { left: "67%", top: "55%", size: 4, dur: 10, delay: 2.1 },
  { left: "82%", top: "30%", size: 3, dur: 7.5, delay: 0.4 },
  { left: "88%", top: "75%", size: 5, dur: 9.5, delay: 1.2 },
];

export function AmbientBackground() {
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;

    const handleMove = (e: MouseEvent) => {
      el.style.setProperty("--mx", `${e.clientX}px`);
      el.style.setProperty("--my", `${e.clientY}px`);
    };

    window.addEventListener("mousemove", handleMove, { passive: true });
    return () => window.removeEventListener("mousemove", handleMove);
  }, []);

  return (
    <div ref={containerRef} aria-hidden="true" className="pointer-events-none fixed inset-0 -z-10 overflow-hidden">
      {/* Perspektiv katakchalar */}
      <div className="absolute inset-0 bg-[linear-gradient(to_right,#80808016_1px,transparent_1px),linear-gradient(to_bottom,#80808016_1px,transparent_1px)] bg-[size:40px_40px] [mask-image:radial-gradient(ellipse_80%_70%_at_50%_20%,#000_65%,transparent_100%)]" />

      {/* Sichqoncha harakatini kuzatuvchi yorug'lik */}
      <div
        className="absolute inset-0"
        style={{
          background:
            "radial-gradient(580px circle at var(--mx, 50%) var(--my, 25%), rgba(249, 115, 22, 0.14), transparent 72%)",
        }}
      />

      {/* Suzuvchi aurora bulutlari */}
      <motion.div
        animate={{ x: [0, 45, -25, 0], y: [0, -30, 25, 0], scale: [1, 1.12, 0.94, 1] }}
        transition={{ duration: 15, repeat: Infinity, ease: "easeInOut" }}
        className="absolute -top-28 left-1/4 h-96 w-96 rounded-full bg-orange-500/15 blur-3xl"
      />
      <motion.div
        animate={{ x: [0, -45, 30, 0], y: [0, 35, -25, 0], scale: [1, 0.92, 1.1, 1] }}
        transition={{ duration: 19, repeat: Infinity, ease: "easeInOut" }}
        className="absolute top-1/3 right-1/6 h-[26rem] w-[26rem] rounded-full bg-amber-500/10 blur-3xl"
      />

      {/* Kitsune-bi (uchuvchi olov uchqunlari) */}
      {embers.map((e, i) => (
        <motion.span
          key={i}
          style={{ left: e.left, top: e.top, width: e.size, height: e.size }}
          animate={{ y: [0, -45, 0], opacity: [0.15, 0.85, 0.15], scale: [0.8, 1.3, 0.8] }}
          transition={{ duration: e.dur, delay: e.delay, repeat: Infinity, ease: "easeInOut" }}
          className="absolute rounded-full bg-orange-400 shadow-[0_0_12px_rgba(251,146,60,0.8)]"
        />
      ))}
    </div>
  );
}