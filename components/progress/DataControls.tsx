"use client";

import { Download, Trash2, Upload } from "lucide-react";
import { useId, useState, type ChangeEvent } from "react";
import Feedback from "@/components/games/kit/Feedback";
import Button from "@/components/ui/Button";
import Card from "@/components/ui/Card";
import { KNOWN_IDS } from "@/data/knownIds";
import { exportFileName, summarizeProgress } from "@/lib/progress";
import { parseProgressExport } from "@/lib/progressSchema";
import { useProgress } from "@/store/progress";

/** Far more than a full set of progress needs. */
const MAX_FILE_BYTES = 1_000_000;

interface Preview {
  name: string;
  json: string;
  exportedAt: string | null;
  summary: ReturnType<typeof summarizeProgress>;
}

type Message = { tone: "good" | "bad"; text: string };

const describe = (s: Preview["summary"]) =>
  `${s.lessonsCompleted} lessons complete, ${s.lessonsInProgress} in progress, ${s.reviews} review scores, ${s.games} game bests`;

export default function DataControls() {
  const lessons = useProgress((s) => s.lessons);
  const reviews = useProgress((s) => s.reviews);
  const games = useProgress((s) => s.games);
  const [preview, setPreview] = useState<Preview | null>(null);
  const [message, setMessage] = useState<Message | null>(null);
  const [resetting, setResetting] = useState(false);
  const [typed, setTyped] = useState("");
  const fileId = useId();
  const resetId = useId();
  const current = summarizeProgress({ lessons, reviews, games });

  const exportFile = () => {
    const blob = new Blob([useProgress.getState().exportProgress()], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = exportFileName(new Date());
    link.click();
    URL.revokeObjectURL(url);
    setMessage({ tone: "good", text: `Saved ${link.download} to your downloads.` });
  };

  const readFile = async (event: ChangeEvent<HTMLInputElement>) => {
    const input = event.target;
    const file = input.files?.[0];
    // Cleared so that picking the same file again still fires.
    input.value = "";
    if (!file) return;
    setPreview(null);
    setMessage(null);

    const fail = (text: string) => setMessage({ tone: "bad", text: `${text} Nothing was changed.` });
    if (file.size > MAX_FILE_BYTES) return fail("That file is too large to be a progress file.");
    let json: string;
    try {
      json = await file.text();
    } catch {
      return fail("The file couldn't be read.");
    }
    const parsed = parseProgressExport(json, KNOWN_IDS);
    if (!parsed.ok) return fail(parsed.error);
    setPreview({ name: file.name, json, exportedAt: parsed.exportedAt, summary: summarizeProgress(parsed.data) });
  };

  const apply = () => {
    if (!preview) return;
    const result = useProgress.getState().importProgress(preview.json);
    setPreview(null);
    setMessage(
      result.ok ? { tone: "good", text: "Progress imported." } : { tone: "bad", text: `${result.error} Nothing was changed.` },
    );
  };

  const reset = () => {
    if (typed.trim().toLowerCase() !== "reset") return;
    useProgress.getState().resetProgress();
    setResetting(false);
    setTyped("");
    setMessage({ tone: "good", text: "Your progress was deleted." });
  };

  return (
    <section aria-labelledby="your-data" className="mt-12 border-t border-line pt-6">
      <h2 id="your-data" className="text-2xl font-semibold tracking-tight">
        Your data
      </h2>
      <p className="mt-2 max-w-[68ch] leading-relaxed text-soft">
        Progress is stored in this browser only. There is no account and nothing is sent anywhere, so clearing your browser data
        removes it. Export a file to keep a copy or to move to another device.
      </p>

      <div className="mt-4 flex flex-wrap gap-3">
        <Button variant="secondary" onClick={exportFile} disabled={current.isEmpty}>
          <Download aria-hidden className="size-4" />
          Export
        </Button>
        <label
          htmlFor={fileId}
          className="inline-flex min-h-11 cursor-pointer items-center justify-center gap-2 rounded-control border border-line bg-white px-4 py-2 text-[15px] font-semibold hover:border-line-strong has-focus-visible:outline-3 has-focus-visible:outline-offset-2 has-focus-visible:outline-focus"
        >
          <Upload aria-hidden className="size-4" />
          Import a file
          <input id={fileId} type="file" accept="application/json,.json" className="sr-only" onChange={readFile} />
        </label>
        <Button
          variant="ghost"
          onClick={() => {
            setResetting((v) => !v);
            setTyped("");
            setMessage(null);
          }}
          disabled={current.isEmpty}
          aria-expanded={resetting}
        >
          <Trash2 aria-hidden className="size-4" />
          Reset
        </Button>
      </div>

      {preview && (
        <Card className="mt-4 border-intermediate-dark p-4">
          <h3 className="text-lg font-semibold">Import “{preview.name}”?</h3>
          <dl className="mt-2 flex flex-col gap-2 text-[15px]">
            <div>
              <dt className="font-semibold">
                In the file{preview.exportedAt && `, exported ${new Date(preview.exportedAt).toLocaleDateString()}`}
              </dt>
              <dd className="text-soft">{describe(preview.summary)}</dd>
            </div>
            <div>
              <dt className="font-semibold">In this browser now</dt>
              <dd className="text-soft">{describe(current)}</dd>
            </div>
          </dl>
          <p className="mt-2 text-[15px]">Importing replaces everything here with the file.</p>
          <div className="mt-3 flex flex-wrap gap-3">
            <Button onClick={apply}>Replace my progress</Button>
            <Button variant="secondary" onClick={() => setPreview(null)}>
              Cancel
            </Button>
          </div>
        </Card>
      )}

      {resetting && !current.isEmpty && (
        <Card className="mt-4 border-[#e0606a] p-4">
          <form
            onSubmit={(e) => {
              e.preventDefault();
              reset();
            }}
          >
            <label htmlFor={resetId} className="block">
              This deletes all lessons, review scores and game bests. Type <strong className="font-semibold">reset</strong> to
              confirm.
            </label>
            <div className="mt-2 flex flex-wrap gap-3">
              <input
                id={resetId}
                value={typed}
                onChange={(e) => setTyped(e.target.value)}
                autoComplete="off"
                autoCapitalize="none"
                className="min-h-11 min-w-0 flex-1 basis-40 rounded-control border-2 border-line px-3 text-base"
              />
              <Button type="submit" disabled={typed.trim().toLowerCase() !== "reset"}>
                Delete my progress
              </Button>
            </div>
          </form>
        </Card>
      )}

      <div role="status" className="mt-4 empty:hidden">
        {message && <Feedback tone={message.tone} title={message.text} />}
      </div>
    </section>
  );
}
