"use client";

import { useEffect } from "react";
import type { Edition } from "@/content/schema";
import { MotionPrefProvider } from "@/lib/motion-pref";
import { SurpriseProvider } from "@/lib/surprises";
import { Unwrap } from "./Unwrap";
import { useActiveChapter } from "@/lib/useActiveChapter";
import { trackOnce } from "@/lib/analytics";
import { ChapterNav } from "./navigation/ChapterNav";
import { Opening } from "./chapters/Opening";
import { NewSheriff } from "./chapters/NewSheriff";
import { Numbers } from "./chapters/Numbers";
import { Outside } from "./chapters/Outside";
import { Elimas } from "./chapters/Elimas";
import { Siwes } from "./chapters/Siwes";
import { Spotlight } from "./chapters/Spotlight";
import { PadBank } from "./chapters/PadBank";
import { Finale } from "./chapters/Finale";
import { Marquee } from "./primitives/Marquee";

// Brand values from the ELI Brand Guidelines.
const values = ["Empowerment", "Innovation", "Diversity", "Collaboration", "Excellence", "Respect", "Honesty"];
const personality = ["Boldly inclusive", "Dynamic", "Fun", "Creative", "Modern", "Vibrant"];

/**
 * The story engine. Renders all chapters in registry order (lib/chapters.ts)
 * plus the persistent navigation. Content comes in as props, so a new year's
 * Wrapped is just a new edition file. See docs/ARCHITECTURE.md §14.
 */
export function WrappedExperience({ edition }: { edition: Edition }) {
  return (
    <MotionPrefProvider>
      <SurpriseProvider>
        <Unwrap />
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
        <Marquee words={values} className="bg-eli-yellow text-eli-charcoal" tilt={-2} />
        <Numbers year={edition.year} stats={edition.stats} />
        <Elimas elimas={edition.moments.elimas} />
        <Siwes siwes={edition.moments.siwes} />
        <Spotlight spotlight={edition.moments.spotlight} />
        <Marquee words={personality} className="bg-eli-charcoal text-white" tilt={2} baseVelocity={2} />
        <Outside events={edition.events} partners={edition.partners} />
        <PadBank padBank={edition.moments.padBank} />
        <Marquee words={["Education", "Empowerment", "Skill building", "This is ELI"]} className="bg-eli-pink text-white" tilt={-2} />
        <Finale edition={edition} />
      </main>
    </>
  );
}
