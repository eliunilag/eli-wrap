"use client";

import { useEffect } from "react";
import type { Edition } from "@/content/schema";
import { MotionPrefProvider } from "@/lib/motion-pref";
import { SurpriseProvider } from "@/lib/surprises";
import { SaloonDoors } from "./SaloonDoors";
import { useActiveChapter } from "@/lib/useActiveChapter";
import { trackOnce } from "@/lib/analytics";
import { ChapterNav } from "./navigation/ChapterNav";
import { Opening } from "./chapters/Opening";
import { NewSheriff } from "./chapters/NewSheriff";
import { Numbers } from "./chapters/Numbers";
import { Elimas } from "./chapters/Elimas";
import { Siwes } from "./chapters/Siwes";
import { MostWanted } from "./chapters/MostWanted";
import { PadBank } from "./chapters/PadBank";
import { Finale } from "./chapters/Finale";

/**
 * The story engine. Renders all chapters in registry order (lib/chapters.ts)
 * plus the persistent navigation. Content comes in as props, so a new year's
 * Wrapped is just a new edition file. See docs/ARCHITECTURE.md §14.
 */
export function WrappedExperience({ edition }: { edition: Edition }) {
  return (
    <MotionPrefProvider>
      <SurpriseProvider>
        <SaloonDoors />
        <Story edition={edition} />
      </SurpriseProvider>
    </MotionPrefProvider>
  );
}

function Story({ edition }: { edition: Edition }) {
  const active = useActiveChapter();

  useEffect(() => {
    trackOnce("chapter_view", { id: active });
    if (active === "finale") trackOnce("finale_reached");
  }, [active]);

  return (
    <>
      <ChapterNav active={active} />
      <main>
        <Opening edition={edition} />
        <NewSheriff team={edition.team} />
        <Numbers year={edition.year} stats={edition.stats} />
        <Elimas elimas={edition.moments.elimas} />
        <Siwes siwes={edition.moments.siwes} />
        <MostWanted spotlight={edition.moments.spotlight} />
        <PadBank padBank={edition.moments.padBank} />
        <Finale edition={edition} />
      </main>
    </>
  );
}
