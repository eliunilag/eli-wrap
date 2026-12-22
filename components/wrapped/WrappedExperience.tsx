"use client";

import { useMemo } from "react";
import type { Edition } from "@/content/schema";
import { MotionPrefProvider } from "@/lib/motion-pref";
import { SurpriseProvider } from "@/lib/surprises";
import { Story } from "./story/Story";
import { buildScreens } from "./story/screens";

/**
 * ELi Wrapped as tap-through stories: one idea per screen, month by month.
 * Content comes in as props (content/editions/*), so the next Wrapped is a new
 * edition file plus its screen list. See docs/ARCHITECTURE.md.
 */
export function WrappedExperience({ edition }: { edition: Edition }) {
  const screens = useMemo(() => buildScreens(edition), [edition]);
  return (
    <MotionPrefProvider>
      <SurpriseProvider>
        <Story screens={screens} music={edition.music} />
      </SurpriseProvider>
    </MotionPrefProvider>
  );
}
