"use client";

import { useState } from "react";

type ApiResult = {
  success?: boolean;
  message?: string;
  [key: string]: unknown;
};

export default function TestToolsPage() {
  const [paymentId, setPaymentId] = useState("1");
  const [serviceId, setServiceId] = useState("1");
  const [count, setCount] = useState("10");
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<ApiResult | null>(null);

  async function runTest(url: string, body: object) {
    setLoading(true);
    setResult(null);

    try {
      const response = await fetch(url, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      });

      const data = await response.json();
      setResult({
        httpStatus: response.status,
        ...data,
      });
    } catch {
      setResult({
        success: false,
        message: "Could not connect to the API.",
      });
    } finally {
      setLoading(false);
    }
  }

  function simulatePayment(scenario: string) {
    const id = Number(paymentId);

    if (!Number.isInteger(id) || id <= 0) {
      setResult({
        success: false,
        message: "Enter a valid payment ID.",
      });
      return;
    }

    runTest("/api/test-tools/payment", {
      paymentId: id,
      scenario,
    });
  }

  function generateLeads() {
    runTest("/api/test-tools/batch-leads", {
      count: Number(count),
      serviceId: Number(serviceId),
    });
  }

  return (
    <main className="min-h-screen bg-slate-950 p-6 text-white">
      <div className="mx-auto max-w-4xl space-y-8">
        <header>
          <p className="text-sm font-semibold uppercase tracking-widest text-cyan-400">
            Prowider · Developer utilities
          </p>
          <h1 className="mt-2 text-3xl font-bold">Test Tools</h1>
          <p className="mt-2 text-slate-400">
            Test payment handling, concurrent lead allocation and recovery.
            Available only during local development.
          </p>
        </header>

        {/* Payment testing */}
        <section className="rounded-xl border border-slate-700 bg-slate-900 p-6">
          <h2 className="text-xl font-semibold">1. Payment simulator</h2>

          <label className="mt-4 block text-sm text-slate-300">
            Payment ID
          </label>

          <input
            type="number"
            min="1"
            value={paymentId}
            onChange={(e) => setPaymentId(e.target.value)}
            className="mt-2 w-full rounded-lg border border-slate-600 bg-slate-800 p-3"
          />

          <div className="mt-4 grid gap-3 sm:grid-cols-2">
            <button
              disabled={loading}
              onClick={() => simulatePayment("SUCCESS")}
              className="rounded-lg bg-emerald-600 p-3 font-semibold disabled:opacity-50"
            >
              Simulate Success
            </button>

            <button
              disabled={loading}
              onClick={() => simulatePayment("FAILED")}
              className="rounded-lg bg-rose-600 p-3 font-semibold disabled:opacity-50"
            >
              Simulate Failure
            </button>

            <button
              disabled={loading}
              onClick={() => simulatePayment("DUPLICATE")}
              className="rounded-lg bg-blue-600 p-3 font-semibold disabled:opacity-50"
            >
              Test Duplicate Event
            </button>

            <button
              disabled={loading}
              onClick={() => simulatePayment("INVALID")}
              className="rounded-lg bg-amber-600 p-3 font-semibold disabled:opacity-50"
            >
              Test Invalid Signature
            </button>
          </div>
        </section>

        {/* Batch lead testing */}
        <section className="rounded-xl border border-slate-700 bg-slate-900 p-6">
          <h2 className="text-xl font-semibold">2. Batch lead generation</h2>

          <label className="mt-4 block text-sm text-slate-300">
            Number of leads
          </label>

          <select
            value={count}
            onChange={(e) => setCount(e.target.value)}
            className="mt-2 w-full rounded-lg border border-slate-600 bg-slate-800 p-3"
          >
            <option value="1">1 lead</option>
            <option value="10">10 leads</option>
            <option value="20">20 leads</option>
          </select>

          <label className="mt-4 block text-sm text-slate-300">
            Service
          </label>

          <select
            value={serviceId}
            onChange={(e) => setServiceId(e.target.value)}
            className="mt-2 w-full rounded-lg border border-slate-600 bg-slate-800 p-3"
          >
            <option value="1">Service 1</option>
            <option value="2">Service 2</option>
            <option value="3">Service 3</option>
          </select>

          <button
            disabled={loading}
            onClick={generateLeads}
            className="mt-5 w-full rounded-lg bg-cyan-600 p-3 font-semibold disabled:opacity-50"
          >
            Generate Test Leads
          </button>
        </section>

        {/* Retry testing */}
        <section className="rounded-xl border border-slate-700 bg-slate-900 p-6">
          <h2 className="text-xl font-semibold">3. Allocation recovery</h2>

          <p className="mt-2 text-sm text-slate-400">
            Retry allocation for leads that are currently pending.
          </p>

          <button
            disabled={loading}
            onClick={() =>
              runTest("/api/test-tools/retry-pending", {})
            }
            className="mt-5 w-full rounded-lg bg-violet-600 p-3 font-semibold disabled:opacity-50"
          >
            Retry Pending Allocations
          </button>
        </section>

        {/* Result */}
        {loading && (
          <p className="text-center text-cyan-300">
            Processing test...
          </p>
        )}

        {result && (
          <section className="rounded-xl border border-slate-700 bg-slate-900 p-6">
            <h2 className="font-semibold">
              {result.success ? "Test completed" : "Test result"}
            </h2>

            <pre className="mt-4 max-h-96 overflow-auto whitespace-pre-wrap break-words rounded-lg bg-slate-950 p-4 text-xs text-green-300">
              {JSON.stringify(result, null, 2)}
            </pre>
          </section>
        )}

        <footer className="text-sm text-slate-400">
          <a href="/request-service" className="text-cyan-400 underline">
            Request Service
          </a>
          {" · "}
          <a href="/dashboard" className="text-cyan-400 underline">
            Dashboard
          </a>
        </footer>
      </div>
    </main>
  );
}
