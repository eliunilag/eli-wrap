"use client";

import { createContext, useContext, useEffect, useState } from "react";
import { MotionConfig } from "motion/react";

const KEY = "eli-wrapped-reduced-motion";

type Ctx = { reduced: boolean; setReduced: (v: boolean) => void };
const MotionPrefContext = createContext<Ctx>({ reduced: false, setReduced: () => {} });

/**
 * Reduced motion = the OS setting OR the visitor's own toggle (saved in localStorage).
 */
export function MotionPrefProvider({ children }: { children: React.ReactNode }) {
  const [userChoice, setUserChoice] = useState<boolean | null>(null);
  const [osReduced, setOsReduced] = useState(false);

  useEffect(() => {
    const mq = matchMedia("(prefers-reduced-motion: reduce)");
    setOsReduced(mq.matches);
    const onChange = () => setOsReduced(mq.matches);
    mq.addEventListener("change", onChange);
    const saved = localStorage.getItem(KEY);
    if (saved !== null) setUserChoice(saved === "1");
    return () => mq.removeEventListener("change", onChange);
  }, []);

  const reduced = userChoice ?? osReduced;

  useEffect(() => {
    document.documentElement.dataset.motion = reduced ? "reduced" : "full";
  }, [reduced]);

  const setReduced = (v: boolean) => {
    setUserChoice(v);
    localStorage.setItem(KEY, v ? "1" : "0");
  };

  return (
    <MotionPrefContext.Provider value={{ reduced, setReduced }}>
      <MotionConfig reducedMotion={reduced ? "always" : "never"}>{children}</MotionConfig>
    </MotionPrefContext.Provider>
  );
}

export const useMotionPref = () => useContext(MotionPrefContext);
