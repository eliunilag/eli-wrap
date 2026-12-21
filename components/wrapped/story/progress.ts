"use client";

import { createContext, useContext } from "react";
import type { MotionValue } from "motion/react";

/** 0 → 1 over the first seconds of the current screen: drives entrance animations. */
export const ScreenProgress = createContext<MotionValue<number> | null>(null);
export const useScreenProgress = () => useContext(ScreenProgress)!;
