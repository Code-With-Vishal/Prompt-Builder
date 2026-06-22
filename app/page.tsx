"use client";

import { useState } from "react";

type Mode = "task" | "system";

const EXAMPLES: Record<Mode, { goal: string; role: string; outputFormat: string }> = {
  task: {
    goal: "Summarize a long customer support email thread into action items for the team",
    role: "Support operations analyst",
    outputFormat: "Bulleted action items, each with an owner and priority",
  },
  system: {
    goal: "An AI assistant that books appointments for a real estate agency over WhatsApp",
    role: "Friendly, efficient front-desk scheduler",
    outputFormat: "Short WhatsApp-style replies, confirm details before booking",
  },
};

export default function Page() {
  const [mode, setMode] = useState<Mode>("task");
  const [goal, setGoal] = useState("");
  const [role, setRole] = useState("");
  const [context, setContext] = useState("");
  const [constraints, setConstraints] = useState("");
  const [outputFormat, setOutputFormat] = useState("");
  const [tone, setTone] = useState("");
  const [model, setModel] = useState("gpt-4o-mini");

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [result, setResult] = useState("");
  const [copied, setCopied] = useState(false);

  function loadExample() {
    const e = EXAMPLES[mode];
    setGoal(e.goal);
    setRole(e.role);
    setOutputFormat(e.outputFormat);
    setContext("");
    setConstraints("");
    setTone("");
  }

  async function generate() {
    setError("");
    setResult("");
    if (goal.trim().length < 3) {
      setError("Describe what the prompt should do.");
      return;
    }
    setLoading(true);
    try {
      const res = await fetch("/api/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ mode, goal, role, context, constraints, outputFormat, tone, model }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Something went wrong.");
      } else {
        setResult(data.prompt);
      }
    } catch {
      setError("Network error. Try again.");
    } finally {
      setLoading(false);
    }
  }

  async function copy() {
    await navigator.clipboard.writeText(result);
    setCopied(true);
    setTimeout(() => setCopied(false), 1500);
  }

  return (
    <main className="min-h-screen max-w-6xl mx-auto px-5 py-10 md:py-16">
      {/* Header */}
      <header className="mb-10">
        <div className="font-mono text-xs tracking-[0.25em] text-amber uppercase mb-3">Prompt Builder</div>
        <h1 className="font-display text-3xl md:text-5xl font-bold leading-[1.05] tracking-tight">
          Rough idea in.
          <br />
          <span className="text-amber">Production prompt</span> out.
        </h1>
        <p className="text-muted mt-4 max-w-xl text-sm md:text-base">
          Fill in what you know. The rest is inferred with best-practice defaults. Built for task prompts and
          full system prompts.
        </p>
      </header>

      <div className="grid lg:grid-cols-2 gap-6">
        {/* Left: inputs */}
        <section className="bg-panel border border-line rounded-xl p-5 md:p-6">
          {/* Mode toggle */}
          <div className="flex items-center justify-between mb-5">
            <div className="inline-flex border border-line rounded-lg p-1 bg-canvas">
              {(["task", "system"] as Mode[]).map((m) => (
                <button
                  key={m}
                  onClick={() => setMode(m)}
                  className={`px-4 py-1.5 rounded-md text-sm font-medium transition-colors ${
                    mode === m ? "bg-amber text-canvas" : "text-muted hover:text-ink"
                  }`}
                >
                  {m === "task" ? "Task prompt" : "System prompt"}
                </button>
              ))}
            </div>
            <button onClick={loadExample} className="font-mono text-xs text-muted hover:text-amber transition-colors">
              load example
            </button>
          </div>

          <Field label="Goal" hint="required" >
            <textarea
              value={goal}
              onChange={(e) => setGoal(e.target.value)}
              rows={3}
              placeholder={mode === "task" ? "What should this prompt accomplish?" : "What should this AI assistant do?"}
              className="input"
            />
          </Field>

          <div className="grid sm:grid-cols-2 gap-4">
            <Field label="Role / persona">
              <input value={role} onChange={(e) => setRole(e.target.value)} placeholder="e.g. Senior copywriter" className="input" />
            </Field>
            <Field label="Tone">
              <input value={tone} onChange={(e) => setTone(e.target.value)} placeholder="e.g. Direct, confident" className="input" />
            </Field>
          </div>

          <Field label="Context / background">
            <textarea value={context} onChange={(e) => setContext(e.target.value)} rows={2} placeholder="Audience, product, situation…" className="input" />
          </Field>

          <Field label="Constraints / must-nots">
            <textarea value={constraints} onChange={(e) => setConstraints(e.target.value)} rows={2} placeholder="e.g. No jargon. Max 150 words. Never make promises." className="input" />
          </Field>

          <Field label="Output format">
            <input value={outputFormat} onChange={(e) => setOutputFormat(e.target.value)} placeholder="e.g. JSON, bullet list, email" className="input" />
          </Field>

          <div className="flex items-center gap-3 mt-5">
            <button
              onClick={generate}
              disabled={loading}
              className="bg-amber text-canvas font-semibold px-5 py-2.5 rounded-lg text-sm hover:brightness-110 active:brightness-95 transition disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {loading ? "Building…" : "Build prompt"}
            </button>
            <select
              value={model}
              onChange={(e) => setModel(e.target.value)}
              className="bg-canvas border border-line rounded-lg text-sm px-3 py-2.5 text-muted focus:text-ink outline-none focus:border-amber"
            >
              <option value="gpt-4o-mini">gpt-4o-mini (cheap)</option>
              <option value="gpt-4o">gpt-4o (best)</option>
            </select>
          </div>

          {error && <p className="text-red-400 text-sm mt-4 font-mono">{error}</p>}
        </section>

        {/* Right: output */}
        <section className="bg-panel border border-line rounded-xl p-5 md:p-6 flex flex-col min-h-[420px]">
          <div className="flex items-center justify-between mb-4">
            <div className="font-mono text-xs tracking-[0.2em] text-muted uppercase">Output</div>
            {result && (
              <button onClick={copy} className="font-mono text-xs text-amber hover:brightness-110 transition">
                {copied ? "copied ✓" : "copy"}
              </button>
            )}
          </div>

          {!result && !loading && (
            <div className="flex-1 flex items-center justify-center text-center">
              <p className="text-muted text-sm max-w-xs">
                Your generated prompt appears here. Fill in the goal and hit{" "}
                <span className="text-amber font-mono">Build prompt</span>.
              </p>
            </div>
          )}

          {loading && (
            <div className="flex-1 flex items-center justify-center">
              <div className="font-mono text-sm text-amber animate-pulse">engineering prompt…</div>
            </div>
          )}

          {result && (
            <pre className="flex-1 whitespace-pre-wrap font-mono text-[13px] leading-relaxed text-ink/90 bg-canvas border border-line rounded-lg p-4 overflow-auto">
{result}
            </pre>
          )}
        </section>
      </div>

      <footer className="mt-10 font-mono text-xs text-muted">
        Self-hosted · OpenAI API · key stays server-side
      </footer>

      <style jsx global>{`
        .input {
          width: 100%;
          background: #0c0d10;
          border: 1px solid #262a33;
          border-radius: 0.5rem;
          padding: 0.6rem 0.75rem;
          font-size: 0.875rem;
          color: #e8eaed;
          outline: none;
          transition: border-color 0.15s;
          resize: vertical;
        }
        .input::placeholder { color: #5b616b; }
        .input:focus { border-color: #e5a50a; }
      `}</style>
    </main>
  );
}

function Field({ label, hint, children }: { label: string; hint?: string; children: React.ReactNode }) {
  return (
    <div className="mb-4">
      <label className="flex items-center gap-2 mb-1.5">
        <span className="font-mono text-xs tracking-wide text-muted uppercase">{label}</span>
        {hint && <span className="font-mono text-[10px] text-amber/70">{hint}</span>}
      </label>
      {children}
    </div>
  );
}
