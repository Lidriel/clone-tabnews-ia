"use client";

import dynamic from "next/dynamic";
import { useEffect, useState } from "react";

const ReactConfetti = dynamic(() => import("react-confetti"), { ssr: false });

export default function ConfettiOnLoad() {
  const [size, setSize] = useState<{ width: number; height: number } | null>(
    null,
  );
  const [finished, setFinished] = useState(false);

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      return;
    }

    const updateSize = () =>
      setSize({ width: window.innerWidth, height: window.innerHeight });

    const start = () => {
      updateSize();
      window.addEventListener("resize", updateSize);
    };

    let idleId: number | undefined;
    let timeoutId: ReturnType<typeof setTimeout> | undefined;

    if (typeof window.requestIdleCallback === "function") {
      idleId = window.requestIdleCallback(start, { timeout: 1000 });
    } else {
      timeoutId = setTimeout(start, 200);
    }

    return () => {
      if (idleId !== undefined) {
        window.cancelIdleCallback(idleId);
      }
      if (timeoutId !== undefined) {
        clearTimeout(timeoutId);
      }
      window.removeEventListener("resize", updateSize);
    };
  }, []);

  if (!size || finished) {
    return null;
  }

  return (
    <ReactConfetti
      width={size.width}
      height={size.height}
      numberOfPieces={150}
      recycle={false}
      onConfettiComplete={() => setFinished(true)}
      style={{ position: "fixed", zIndex: 10, pointerEvents: "none" }}
    />
  );
}
