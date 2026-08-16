"use client";

import { useEffect, useRef, useState } from "react";

const MAX_LINES = 3;

/**
 * Renders skill badges and keeps them within three visual lines, replacing the
 * overflow with a "+X more" tag. An invisible mirror list holds every badge so the
 * row count can be measured from real layout offsets at any container width.
 */
export function JobSkillTags({ skills }: { skills: string[] }) {
  const mirrorRef = useRef<HTMLUListElement>(null);
  const [visibleCount, setVisibleCount] = useState(skills.length);

  useEffect(() => {
    const mirror = mirrorRef.current;
    if (!mirror) return;

    const measure = () => {
      const items = Array.from(mirror.querySelectorAll<HTMLElement>("[data-skill-tag]"));
      if (items.length === 0) return;

      const rowTops: number[] = [];
      let allowed = items.length;
      for (const [index, item] of items.entries()) {
        if (!rowTops.includes(item.offsetTop)) rowTops.push(item.offsetTop);
        if (rowTops.length > MAX_LINES) {
          // Keep one slot on the third row for the "+X more" tag.
          allowed = Math.max(1, index - 1);
          break;
        }
      }
      setVisibleCount(allowed);
    };

    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(mirror);
    return () => observer.disconnect();
  }, [skills]);

  if (skills.length === 0) {
    return <p className="text-xs text-slate-500">No skills were listed by the source.</p>;
  }

  const hidden = skills.length - visibleCount;

  return (
    <div className="relative">
      <ul aria-hidden className="invisible absolute inset-x-0 top-0 flex flex-wrap gap-1.5" ref={mirrorRef}>
        {skills.map((skill, index) => (
          <li key={`mirror-${skill}-${index}`} data-skill-tag className="rounded-lg px-2 py-1 text-xs font-medium">
            {skill}
          </li>
        ))}
      </ul>
      <ul className="flex flex-wrap gap-1.5" aria-label="Required skills">
        {skills.slice(0, visibleCount).map((skill, index) => (
          <li key={`${skill}-${index}`} className="rounded-lg bg-slate-100 px-2 py-1 text-xs font-medium text-slate-700">
            {skill}
          </li>
        ))}
        {hidden > 0 && (
          <li
            title={skills.slice(visibleCount).join(", ")}
            className="rounded-lg border border-dashed border-slate-300 px-2 py-1 text-xs font-medium text-slate-500"
          >
            +{hidden} more
          </li>
        )}
      </ul>
    </div>
  );
}
