"use client";

import type { Settings } from "@/lib/progressSchema";
import { useProgress } from "@/store/progress";

const OPTIONS: { value: Settings["reducedMotion"]; label: string }[] = [
  { value: "system", label: "Follow my device" },
  { value: "on", label: "Reduce motion" },
  { value: "off", label: "Show motion" },
];

/** Still pictures instead of animations, whatever the device says. Kept when progress is reset. */
export default function MotionSetting() {
  const setting = useProgress((s) => s.settings.reducedMotion);
  return (
    <section id="settings" aria-labelledby="settings-title" className="mt-12 scroll-mt-4 border-t border-line pt-6">
      <h2 id="settings-title" className="text-2xl font-semibold tracking-tight">
        Settings
      </h2>
      <fieldset className="mt-3">
        <legend className="font-semibold">Animation and motion</legend>
        <div className="mt-2 flex flex-wrap gap-2">
          {OPTIONS.map((option) => (
            <label
              key={option.value}
              className="inline-flex min-h-11 cursor-pointer items-center gap-2 rounded-control border border-line px-4 py-2 text-[15px] font-semibold has-checked:border-brand-dark has-checked:bg-brand-light/40"
            >
              <input
                type="radio"
                name="motion"
                value={option.value}
                checked={setting === option.value}
                onChange={() => useProgress.getState().setSetting("reducedMotion", option.value)}
                className="size-4 accent-brand-ink"
              />
              {option.label}
            </label>
          ))}
        </div>
      </fieldset>
    </section>
  );
}
