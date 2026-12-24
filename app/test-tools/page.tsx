
"use client";

import { useState } from "react";

type Result = {
  success?: boolean;
  scenario?: string;
  result?: {
    status: number;
    body: unknown;
  };
  first?: {
    status: number;
    body: unknown;
  };
  second?: {
    status: number;
    body: unknown;
  };
  message?: string;
};

export default function TestToolsPage() {
  const [paymentId, setPaymentId] = useState("1");
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<Result | null>(null);

  async function simulate(scenario: string) {
    const id = Number(paymentId);

    if (!Number.isInteger(id) || id <= 0) {
      setResult({ success: false, message: "Enter a valid payment ID." });
      return;
    }

    setLoading(true);
    setResult(null);

    try {
      const response = await fetch("/api/test-tools/payment", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          paymentId: id,
          scenario,
        }),
      });

      const data = await response.json();
      setResult(data);
    } catch {
      setResult({
        success: false,
        message: "Could not connect to the test API.",
      });
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="min-h-screen bg-slate-950 p-6 text-white">
      <div className="mx-auto max-w-3xl space-y-8">
        <div>
          <p className="text-sm font-semibold uppercase tracking-widest text-cyan-400">
            Prowider · Developer utilities
          </p>
          <h1 className="mt-2 text-3xl font-bold">Test Tools</h1>
          <p className="mt-2 text-slate-400">
            Simulate payment webhook events and verify payment handling.
            These tools are available only during local development.
          </p>
        </div>

        <section className="rounded-xl border border-slate-700 bg-slate-900 p-6">
          <h2 className="text-xl font-semibold">Payment simulator</h2>

          <label className="mt-5 block text-sm text-slate-300">
            Payment ID
          </label>

          <input
            type="number"
            min="1"
            value={paymentId}
            onChange={(e) => setPaymentId(e.target.value)}
            className="mt-2 w-full rounded-lg border border-slate-600 bg-slate-800 p-3 text-white outline-none focus:border-cyan-400"
          />

          <div className="mt-5 grid gap-3 sm:grid-cols-2">
            <button
              disabled={loading}
              onClick={() => simulate("SUCCESS")}
              className="rounded-lg bg-emerald-600 p-3 font-semibold hover:bg-emerald-500 disabled:opacity-50"
            >
              Simulate Success
            </button>

            <button
              disabled={loading}
              onClick={() => simulate("FAILED")}
              className="rounded-lg bg-rose-600 p-3 font-semibold hover:bg-rose-500 disabled:opacity-50"
            >
              Simulate Failure
            </button>

            <button
              disabled={loading}
              onClick={() => simulate("DUPLICATE")}
              className="rounded-lg bg-blue-600 p-3 font-semibold hover:bg-blue-500 disabled:opacity-50"
            >
              Test Duplicate Event
            </button>

            <button
              disabled={loading}
              onClick={() => simulate("INVALID")}
              className="rounded-lg bg-amber-600 p-3 font-semibold hover:bg-amber-500 disabled:opacity-50"
            >
              Test Invalid Signature
            </button>
          </div>

          {loading && (
            <p className="mt-5 text-cyan-300">Processing test event...</p>
          )}

          {result && (
            <div className="mt-6 rounded-lg border border-slate-700 bg-slate-950 p-4">
              <p className="font-semibold">
                {result.success ? "Test completed" : "Test failed"}
              </p>
              {result.message && (
                <p className="mt-2 text-sm text-slate-300">{result.message}</p>
              )}
              <pre className="mt-3 overflow-x-auto whitespace-pre-wrap text-xs text-green-300">
                {JSON.stringify(result, null, 2)}
              </pre>
            </div>
          )}
        </section>

        <div className="text-sm text-slate-400">
          <p>Useful routes:</p>
          <p className="mt-2">
            <a className="text-cyan-400 underline" href="/request-service">
              Request Service
            </a>
            {" · "}
            <a className="text-cyan-400 underline" href="/dashboard">
              Dashboard
            </a>
          </p>
        </div>
      </div>
    </main>
  );
}
