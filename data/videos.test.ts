import { describe, expect, it } from "vitest";
import { LIVE_TOPICS } from "./curriculum";
import { lessonsFor } from "./topics";
import { videoFor, VIDEOS } from "./videos";

const entries = Object.entries(VIDEOS);
const roadmap = LIVE_TOPICS.flatMap((t) => lessonsFor(t.id).map((l) => l.id));

describe("lesson videos", () => {
  it("belong to real lessons, in roadmap order", () => {
    expect(entries.length).toBeGreaterThan(0);
    expect(entries.map(([id]) => id)).toEqual(roadmap.filter((id) => videoFor(id)));
  });

  it("have valid and unique YouTube IDs", () => {
    for (const [id, video] of entries) expect(video?.youtubeId, id).toMatch(/^[\w-]{11}$/);
    expect(new Set(entries.map(([, video]) => video?.youtubeId)).size).toBe(entries.length);
  });

  it("are between 2 and 6 minutes long", () => {
    for (const [id, video] of entries) {
      expect(Number.isInteger(video?.seconds), id).toBe(true);
      expect(video?.seconds, id).toBeGreaterThanOrEqual(120);
      expect(video?.seconds, id).toBeLessThanOrEqual(360);
    }
  });
});
