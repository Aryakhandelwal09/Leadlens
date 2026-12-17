import { useEffect, useRef, useState } from "react";
import { mockRunStats } from "@/data/mockLeads";

const DURATION_MS = 6000;

type Phase = "idle" | "running" | "done";

export function RunTab({ onOpenReview }: { onOpenReview: () => void }) {
  const [city, setCity] = useState("Pune");
  const [source, setSource] = useState("serper");
  const [rules, setRules] = useState("Active website, 2+ ongoing projects, no solo brokers");
  const [pitch, setPitch] = useState("AI site-visit booking assistant for real estate developers");
  const [phase, setPhase] = useState<Phase>("idle");
  const [progress, setProgress] = useState(0);
  const timer = useRef<number | null>(null);

  useEffect(() => () => {
    if (timer.current !== null) window.clearInterval(timer.current);
  }, []);

  function run() {
    if (timer.current !== null) window.clearInterval(timer.current);
    setPhase("running");
    setProgress(0);
    const start = Date.now();
    timer.current = window.setInterval(() => {
      const p = Math.min(1, (Date.now() - start) / DURATION_MS);
      setProgress(p);
      if (p >= 1) {
        if (timer.current !== null) window.clearInterval(timer.current);
        timer.current = null;
        setPhase("done");
      }
    }, 100);
  }

  const counters = [
    { label: "Discovered", value: Math.round(mockRunStats.discovered * Math.min(1, progress * 1.6)) },
    { label: "Duplicates skipped", value: Math.round(mockRunStats.duplicatesSkipped * Math.max(0, Math.min(1, (progress - 0.2) * 1.6))) },
    { label: "Ready for scoring", value: Math.round(mockRunStats.readyForScoring * Math.max(0, Math.min(1, (progress - 0.35) / 0.65))) },
  ];

  const field = "w-full rounded-lg border border-input bg-background px-3 py-2 text-sm focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-ring";

  return (
    <div className="grid gap-6 lg:grid-cols-[minmax(0,1.2fr)_minmax(0,1fr)]">
      <section className="rounded-xl border bg-card p-6">
        <h2 className="text-lg font-semibold">New campaign</h2>
        <p className="mt-1 text-sm text-muted-foreground">Find, de-duplicate and score real estate developers.</p>
        <div className="mt-6 grid gap-4 sm:grid-cols-2">
          <label className="grid gap-1.5 text-sm font-medium">
            City
            <select className={field} value={city} onChange={(e) => setCity(e.target.value)}>
              <option>Pune</option>
              <option>Nagpur</option>
            </select>
          </label>
          <label className="grid gap-1.5 text-sm font-medium">
            Source
            <select className={field} value={source} onChange={(e) => setSource(e.target.value)}>
              <option value="serper">Google search via Serper</option>
              <option value="maharera">MahaRERA public data</option>
            </select>
          </label>
          <label className="grid gap-1.5 text-sm font-medium sm:col-span-2">
            Qualification rules
            <textarea rows={3} className={field} value={rules} onChange={(e) => setRules(e.target.value)} />
          </label>
          <label className="grid gap-1.5 text-sm font-medium sm:col-span-2">
            What I am pitching
            <textarea rows={3} className={field} value={pitch} onChange={(e) => setPitch(e.target.value)} />
          </label>
        </div>
        <button
          onClick={run}
          disabled={phase === "running"}
          className="mt-6 inline-flex items-center rounded-lg bg-primary px-5 py-2.5 text-sm font-medium text-primary-foreground transition-colors hover:bg-primary/90 disabled:opacity-60"
        >
          {phase === "running" ? "Running…" : "Run pipeline"}
        </button>
      </section>

      <section className="rounded-xl border bg-card p-6">
        <div className="flex items-center justify-between gap-2">
          <h2 className="text-lg font-semibold">Pipeline progress</h2>
          <span className="rounded-full bg-muted px-2.5 py-0.5 text-xs text-muted-foreground">Sample data</span>
        </div>
        <div className="mt-4 h-2 overflow-hidden rounded-full bg-muted">
          <div className="h-full bg-primary transition-[width] duration-100" style={{ width: `${progress * 100}%` }} />
        </div>
        <div className="mt-6 grid grid-cols-3 gap-3">
          {counters.map((c) => (
            <div key={c.label} className="rounded-lg bg-muted p-3">
              <div className="text-2xl font-semibold tabular-nums">{c.value}</div>
              <div className="mt-1 text-xs text-muted-foreground">{c.label}</div>
            </div>
          ))}
        </div>
        <div className="mt-6 text-sm" aria-live="polite">
          {phase === "idle" && <p className="text-muted-foreground">Press "Run pipeline" to start.</p>}
          {phase === "running" && <p className="text-muted-foreground">Searching {city} developers…</p>}
          {phase === "done" && (
            <p>
              Run complete.{" "}
              <button onClick={onOpenReview} className="font-medium text-primary underline underline-offset-4">
                Open Review.
              </button>
            </p>
          )}
        </div>
      </section>
    </div>
  );
}
