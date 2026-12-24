"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  AlertTriangle,
  Check,
  CheckCircle2,
  Copy,
  CreditCard,
  Layers,
  Loader2,
  RefreshCw,
  ShieldAlert,
  Terminal,
  Trash2,
  XCircle,
} from "lucide-react";
import { FadeIn } from "@/components/motion-primitives";

type ApiResult = {
  success?: boolean;
  message?: string;
  httpStatus?: number;
  [key: string]: unknown;
};

const SECTIONS = [
  { id: "payment", label: "01. Payment Simulator" },
  { id: "batch", label: "02. Batch Lead Generator" },
  { id: "recovery", label: "03. Allocation Recovery" },
];

export default function TestToolsPage() {
  const [paymentId, setPaymentId] = useState("1");
  const [serviceId, setServiceId] = useState("1");
  const [count, setCount] = useState("10");
  const [loading, setLoading] = useState(false);
  const [activeAction, setActiveAction] = useState<string | null>(null);
  const [result, setResult] = useState<ApiResult | null>(null);
  const [copied, setCopied] = useState(false);

  async function runTest(url: string, body: object, actionLabel: string) {
    setLoading(true);
    setActiveAction(actionLabel);
    setResult(null);
    setCopied(false);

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
      setActiveAction(null);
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

    runTest(
      "/api/test-tools/payment",
      {
        paymentId: id,
        scenario,
      },
      `payment-${scenario}`
    );
  }

  function generateLeads() {
    runTest(
      "/api/test-tools/batch-leads",
      {
        count: Number(count),
        serviceId: Number(serviceId),
      },
      "batch-leads"
    );
  }

  async function copyResultJson() {
    if (!result) return;
    try {
      await navigator.clipboard.writeText(JSON.stringify(result, null, 2));
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // Clipboard unavailable
    }
  }

  return (
    <main className="flex-1 px-4 py-10 sm:px-6 lg:px-8 lg:py-12">
      <div className="mx-auto max-w-5xl">
        {/* Header */}
        <FadeIn>
          <div className="border-b border-slate-200/80 pb-8 dark:border-white/[0.08]">
            <div className="flex items-center gap-2.5 font-mono text-xs font-semibold uppercase tracking-[0.16em] text-blue-600 dark:text-cyan-400">
              <span className="h-px w-6 bg-blue-600/60 dark:bg-cyan-400/60" />
              <span>Local Dev Workbench</span>
            </div>
            <h1 className="mt-2.5 text-3xl font-bold tracking-tight text-slate-900 dark:text-white sm:text-4xl">
              Test Tools Control Center
            </h1>
            <p className="mt-2 max-w-2xl text-sm leading-relaxed text-slate-600 dark:text-slate-400">
              Scroll through each testing section to simulate payment webhooks,
              generate concurrent batch leads, and recover pending allocations.
              Available only during local development.
            </p>
          </div>
        </FadeIn>

        {/* Sticky Section Navigator */}
        <nav
          aria-label="Test tools sections"
          className="sticky top-16 z-20 -mx-4 my-6 flex gap-2 overflow-x-auto border-b border-slate-200/70 bg-background/85 px-4 py-3 backdrop-blur-lg dark:border-white/[0.06] sm:mx-0 sm:rounded-xl sm:border sm:px-3"
        >
          {SECTIONS.map((sec) => (
            <a
              key={sec.id}
              href={`#${sec.id}`}
              className="shrink-0 rounded-lg px-3.5 py-2 font-mono text-xs font-semibold text-slate-600 transition-colors hover:bg-blue-600 hover:text-white dark:text-slate-300 dark:hover:bg-cyan-400/15 dark:hover:text-cyan-300"
            >
              {sec.label}
            </a>
          ))}
        </nav>

        {/* Scroll-Spaced Vertical Sections */}
        <div className="space-y-20 py-6">
          {/* 1. Payment Simulator */}
          <FadeIn y={20}>
            <section
              id="payment"
              className="scroll-mt-36 rounded-2xl border border-slate-200/90 bg-white/95 p-6 shadow-sm backdrop-blur-xl dark:border-white/[0.08] dark:bg-[#0b1224]/95 sm:p-8"
            >
              <div className="flex items-start gap-4 border-b border-slate-200/70 pb-6 dark:border-white/[0.07]">
                <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-blue-500/10 text-blue-600 dark:bg-blue-500/15 dark:text-blue-400">
                  <CreditCard className="h-5 w-5" />
                </div>
                <div>
                  <span className="font-mono text-[11px] font-semibold uppercase tracking-wider text-blue-600 dark:text-cyan-400">
                    Section 01
                  </span>
                  <h2 className="mt-0.5 text-xl font-bold text-slate-900 dark:text-white">
                    Payment Webhook Simulator
                  </h2>
                  <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
                    Dispatch signed or malformed webhook events to{" "}
                    <code className="rounded bg-slate-100 px-1.5 py-0.5 font-mono text-xs dark:bg-white/[0.08]">
                      /api/webhook/payment-success
                    </code>
                  </p>
                </div>
              </div>

              <div className="mt-6">
                <label
                  htmlFor="paymentId"
                  className="mb-2 block text-xs font-semibold uppercase tracking-wider text-slate-600 dark:text-slate-300"
                >
                  Payment ID
                </label>
                <input
                  id="paymentId"
                  type="number"
                  min="1"
                  value={paymentId}
                  onChange={(e) => setPaymentId(e.target.value)}
                  className="w-full rounded-xl border border-slate-200 bg-slate-50/70 px-4 py-3 font-mono text-sm text-slate-900 transition focus:border-blue-600 focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-600/20 dark:border-white/10 dark:bg-white/[0.04] dark:text-white dark:focus:border-cyan-400 dark:focus:ring-cyan-400/20 sm:max-w-xs"
                />
              </div>

              <div className="mt-6 grid gap-3.5 sm:grid-cols-2 lg:grid-cols-4">
                <button
                  type="button"
                  disabled={loading}
                  onClick={() => simulatePayment("SUCCESS")}
                  className="flex items-center justify-center gap-2 rounded-xl bg-emerald-600 px-4 py-3.5 text-xs font-semibold text-white shadow-sm transition hover:bg-emerald-700 active:scale-[0.98] disabled:opacity-50"
                >
                  <CheckCircle2 className="h-4 w-4" />
                  Simulate Success
                </button>

                <button
                  type="button"
                  disabled={loading}
                  onClick={() => simulatePayment("FAILED")}
                  className="flex items-center justify-center gap-2 rounded-xl bg-rose-600 px-4 py-3.5 text-xs font-semibold text-white shadow-sm transition hover:bg-rose-700 active:scale-[0.98] disabled:opacity-50"
                >
                  <XCircle className="h-4 w-4" />
                  Simulate Failure
                </button>

                <button
                  type="button"
                  disabled={loading}
                  onClick={() => simulatePayment("DUPLICATE")}
                  className="flex items-center justify-center gap-2 rounded-xl bg-blue-600 px-4 py-3.5 text-xs font-semibold text-white shadow-sm transition hover:bg-blue-700 active:scale-[0.98] disabled:opacity-50"
                >
                  <Copy className="h-4 w-4" />
                  Test Duplicate Event
                </button>

                <button
                  type="button"
                  disabled={loading}
                  onClick={() => simulatePayment("INVALID")}
                  className="flex items-center justify-center gap-2 rounded-xl bg-amber-600 px-4 py-3.5 text-xs font-semibold text-white shadow-sm transition hover:bg-amber-700 active:scale-[0.98] disabled:opacity-50"
                >
                  <ShieldAlert className="h-4 w-4" />
                  Test Invalid Signature
                </button>
              </div>
            </section>
          </FadeIn>

          {/* 2. Batch Lead Generation */}
          <FadeIn y={20}>
            <section
              id="batch"
              className="scroll-mt-36 rounded-2xl border border-slate-200/90 bg-white/95 p-6 shadow-sm backdrop-blur-xl dark:border-white/[0.08] dark:bg-[#0b1224]/95 sm:p-8"
            >
              <div className="flex items-start gap-4 border-b border-slate-200/70 pb-6 dark:border-white/[0.07]">
                <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-cyan-500/10 text-cyan-600 dark:bg-cyan-400/15 dark:text-cyan-300">
                  <Layers className="h-5 w-5" />
                </div>
                <div>
                  <span className="font-mono text-[11px] font-semibold uppercase tracking-wider text-blue-600 dark:text-cyan-400">
                    Section 02
                  </span>
                  <h2 className="mt-0.5 text-xl font-bold text-slate-900 dark:text-white">
                    Batch Lead Generation
                  </h2>
                  <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
                    Generate multiple leads at once to stress-test concurrent
                    allocation, advisory locks, and round-robin rotation.
                  </p>
                </div>
              </div>

              <div className="mt-6 grid gap-5 sm:grid-cols-2">
                <div>
                  <label
                    htmlFor="leadCount"
                    className="mb-2 block text-xs font-semibold uppercase tracking-wider text-slate-600 dark:text-slate-300"
                  >
                    Number of leads
                  </label>
                  <select
                    id="leadCount"
                    value={count}
                    onChange={(e) => setCount(e.target.value)}
                    className="w-full rounded-xl border border-slate-200 bg-slate-50/70 px-4 py-3 text-sm text-slate-900 transition focus:border-blue-600 focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-600/20 dark:border-white/10 dark:bg-white/[0.04] dark:text-white dark:focus:border-cyan-400 dark:focus:ring-cyan-400/20"
                  >
                    <option value="1">1 lead</option>
                    <option value="10">10 leads</option>
                    <option value="20">20 leads</option>
                  </select>
                </div>

                <div>
                  <label
                    htmlFor="batchServiceId"
                    className="mb-2 block text-xs font-semibold uppercase tracking-wider text-slate-600 dark:text-slate-300"
                  >
                    Target service
                  </label>
                  <select
                    id="batchServiceId"
                    value={serviceId}
                    onChange={(e) => setServiceId(e.target.value)}
                    className="w-full rounded-xl border border-slate-200 bg-slate-50/70 px-4 py-3 text-sm text-slate-900 transition focus:border-blue-600 focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-600/20 dark:border-white/10 dark:bg-white/[0.04] dark:text-white dark:focus:border-cyan-400 dark:focus:ring-cyan-400/20"
                  >
                    <option value="1">Service 1</option>
                    <option value="2">Service 2</option>
                    <option value="3">Service 3</option>
                  </select>
                </div>
              </div>

              <button
                type="button"
                disabled={loading}
                onClick={generateLeads}
                className="mt-6 flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-blue-600 to-cyan-500 px-6 py-3.5 text-sm font-semibold text-white shadow-md shadow-blue-500/20 transition hover:brightness-110 active:scale-[0.98] disabled:opacity-50 sm:w-auto"
              >
                {activeAction === "batch-leads" ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  <Layers className="h-4 w-4" />
                )}
                Generate Test Leads
              </button>
            </section>
          </FadeIn>

          {/* 3. Allocation Recovery */}
          <FadeIn y={20}>
            <section
              id="recovery"
              className="scroll-mt-36 rounded-2xl border border-slate-200/90 bg-white/95 p-6 shadow-sm backdrop-blur-xl dark:border-white/[0.08] dark:bg-[#0b1224]/95 sm:p-8"
            >
              <div className="flex items-start gap-4 border-b border-slate-200/70 pb-6 dark:border-white/[0.07]">
                <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-violet-500/10 text-violet-600 dark:bg-violet-500/15 dark:text-violet-300">
                  <RefreshCw className="h-5 w-5" />
                </div>
                <div>
                  <span className="font-mono text-[11px] font-semibold uppercase tracking-wider text-blue-600 dark:text-cyan-400">
                    Section 03
                  </span>
                  <h2 className="mt-0.5 text-xl font-bold text-slate-900 dark:text-white">
                    Allocation Recovery
                  </h2>
                  <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
                    Retry allocation for up to 100 leads currently waiting in{" "}
                    <span className="font-mono font-semibold text-amber-600 dark:text-amber-300">
                      PENDING
                    </span>{" "}
                    state.
                  </p>
                </div>
              </div>

              <p className="mt-5 rounded-xl border border-slate-200/70 bg-slate-50/70 p-4 text-sm text-slate-600 dark:border-white/[0.06] dark:bg-white/[0.03] dark:text-slate-400">
                Run this after activating a provider or renewing a monthly
                subscription quota to clear queued leads.
              </p>

              <button
                type="button"
                disabled={loading}
                onClick={() =>
                  runTest(
                    "/api/test-tools/retry-pending",
                    {},
                    "retry-pending"
                  )
                }
                className="mt-6 flex w-full items-center justify-center gap-2 rounded-xl bg-violet-600 px-6 py-3.5 text-sm font-semibold text-white shadow-md shadow-violet-500/20 transition hover:bg-violet-700 active:scale-[0.98] disabled:opacity-50 sm:w-auto"
              >
                <RefreshCw
                  className={`h-4 w-4 ${
                    activeAction === "retry-pending" ? "animate-spin" : ""
                  }`}
                />
                Retry Pending Allocations
              </button>
            </section>
          </FadeIn>
        </div>

        {/* Loading Indicator */}
        <AnimatePresence>
          {loading && (
            <motion.div
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              className="mt-6 flex items-center justify-center gap-2.5 rounded-2xl border border-blue-500/20 bg-blue-500/10 p-4 text-sm font-medium text-blue-700 dark:border-cyan-400/20 dark:bg-cyan-400/10 dark:text-cyan-300"
            >
              <Loader2 className="h-4 w-4 animate-spin" />
              <span>Processing test request...</span>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Result Output Console */}
        <AnimatePresence>
          {result && (
            <motion.section
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -12 }}
              transition={{ duration: 0.22 }}
              className="mt-8 overflow-hidden rounded-2xl border border-slate-200/90 bg-white/95 shadow-md backdrop-blur-xl dark:border-white/[0.1] dark:bg-[#0b1224]/95"
            >
              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200/80 bg-slate-50/80 px-5 py-3.5 dark:border-white/[0.08] dark:bg-white/[0.03]">
                <div className="flex items-center gap-2.5">
                  <Terminal className="h-4 w-4 text-slate-500 dark:text-slate-400" />
                  <h2 className="text-sm font-bold text-slate-900 dark:text-white">
                    {result.success ? "Test Completed" : "Test Result"}
                  </h2>
                  {result.httpStatus !== undefined && (
                    <span
                      className={`rounded-md px-2 py-0.5 font-mono text-[11px] font-semibold ${
                        result.httpStatus >= 200 && result.httpStatus < 300
                          ? "bg-emerald-500/15 text-emerald-700 dark:text-emerald-300"
                          : "bg-amber-500/15 text-amber-700 dark:text-amber-300"
                      }`}
                    >
                      HTTP {result.httpStatus}
                    </span>
                  )}
                  <span
                    className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[11px] font-semibold ${
                      result.success
                        ? "bg-emerald-500/10 text-emerald-700 dark:text-emerald-400"
                        : "bg-rose-500/10 text-rose-700 dark:text-rose-400"
                    }`}
                  >
                    {result.success ? (
                      <CheckCircle2 className="h-3 w-3" />
                    ) : (
                      <AlertTriangle className="h-3 w-3" />
                    )}
                    {result.success ? "Success" : "Notice"}
                  </span>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={copyResultJson}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200/80 bg-white px-2.5 py-1 text-xs font-medium text-slate-700 transition hover:border-blue-500/40 dark:border-white/10 dark:bg-white/[0.06] dark:text-slate-200"
                  >
                    {copied ? (
                      <>
                        <Check className="h-3 w-3 text-emerald-500" />
                        Copied
                      </>
                    ) : (
                      <>
                        <Copy className="h-3 w-3" />
                        Copy JSON
                      </>
                    )}
                  </button>
                  <button
                    type="button"
                    onClick={() => setResult(null)}
                    aria-label="Clear output"
                    className="inline-flex items-center gap-1 rounded-lg border border-slate-200/80 bg-white px-2.5 py-1 text-xs font-medium text-slate-600 transition hover:text-rose-600 dark:border-white/10 dark:bg-white/[0.06] dark:text-slate-300 dark:hover:text-rose-400"
                  >
                    <Trash2 className="h-3 w-3" />
                    Clear
                  </button>
                </div>
              </div>

              <pre className="max-h-96 overflow-auto whitespace-pre-wrap break-words bg-slate-950 p-5 font-mono text-xs leading-relaxed text-emerald-300">
                {JSON.stringify(result, null, 2)}
              </pre>
            </motion.section>
          )}
        </AnimatePresence>
      </div>
    </main>
  );
}
