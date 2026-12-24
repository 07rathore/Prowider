"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  AlertCircle,
  Check,
  CheckCircle2,
  Copy,
  Loader2,
  ArrowRight,
} from "lucide-react";
import { FadeIn } from "@/components/motion-primitives";

const SERVICES = [
  { id: "1", name: "Service 1", label: "Standard" },
  { id: "2", name: "Service 2", label: "Priority" },
  { id: "3", name: "Service 3", label: "Enterprise" },
];

type SubmitFeedback = {
  type: "success" | "error";
  message: string;
  leadId?: number;
};

export default function RequestServicePage() {
  const [form, setForm] = useState({
    customerName: "",
    mobile: "",
    city: "",
    serviceId: "1",
    description: "",
  });

  const [feedback, setFeedback] = useState<SubmitFeedback | null>(null);
  const [loading, setLoading] = useState(false);
  const [copiedId, setCopiedId] = useState(false);

  function handleChange(
    e: React.ChangeEvent<
      HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement
    >
  ) {
    setForm({ ...form, [e.target.name]: e.target.value });
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setFeedback(null);
    setCopiedId(false);

    try {
      const response = await fetch("/api/request-service", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...form,
          serviceId: Number(form.serviceId),
        }),
      });

      const result = await response.json();

      if (response.ok) {
        setFeedback({
          type: "success",
          message: result.message || "Request submitted successfully",
          leadId: result.leadId,
        });
        setForm({
          customerName: "",
          mobile: "",
          city: "",
          serviceId: "1",
          description: "",
        });
      } else {
        setFeedback({
          type: "error",
          message: result.message || "Submission failed",
        });
      }
    } catch {
      setFeedback({
        type: "error",
        message: "Unable to connect to server. Please try again.",
      });
    } finally {
      setLoading(false);
    }
  }

  async function copyReferenceId(id: number) {
    try {
      await navigator.clipboard.writeText(String(id));
      setCopiedId(true);
      setTimeout(() => setCopiedId(false), 2000);
    } catch {
      // Clipboard unavailable
    }
  }

  return (
    <main className="flex-1 px-4 py-12 sm:px-6 lg:px-8 lg:py-16">
      <div className="mx-auto grid max-w-5xl items-start gap-12 lg:grid-cols-12 lg:gap-16">
        {/* Editorial Intro Column */}
        <div className="lg:col-span-5 lg:sticky lg:top-24">
          <FadeIn>
            <p className="font-mono text-xs font-medium uppercase tracking-[0.16em] text-blue-600 dark:text-cyan-400">
              Service Intake
            </p>

            <h1 className="mt-3 text-3xl font-bold tracking-tight text-slate-900 dark:text-white sm:text-4xl">
              Tell us what you need.
            </h1>

            <p className="mt-4 text-base leading-relaxed text-slate-600 dark:text-slate-400">
              Once submitted, Prowider automatically assigns your request to the
              next available provider and gives you a reference ID right away.
            </p>

            <div className="mt-10 space-y-6 border-t border-slate-200/80 pt-8 dark:border-white/[0.08]">
              <div className="flex gap-4">
                <span className="font-mono text-xs font-semibold text-slate-400 dark:text-slate-500">
                  01
                </span>
                <div>
                  <h2 className="text-sm font-semibold text-slate-900 dark:text-white">
                    Simple intake
                  </h2>
                  <p className="mt-1 text-xs leading-relaxed text-slate-500 dark:text-slate-400">
                    Share your name, mobile, city, and a short description.
                  </p>
                </div>
              </div>

              <div className="flex gap-4">
                <span className="font-mono text-xs font-semibold text-slate-400 dark:text-slate-500">
                  02
                </span>
                <div>
                  <h2 className="text-sm font-semibold text-slate-900 dark:text-white">
                    Automatic matching
                  </h2>
                  <p className="mt-1 text-xs leading-relaxed text-slate-500 dark:text-slate-400">
                    Assigned fairly to an active provider with available quota.
                  </p>
                </div>
              </div>

              <div className="flex gap-4">
                <span className="font-mono text-xs font-semibold text-slate-400 dark:text-slate-500">
                  03
                </span>
                <div>
                  <h2 className="text-sm font-semibold text-slate-900 dark:text-white">
                    Instant reference ID
                  </h2>
                  <p className="mt-1 text-xs leading-relaxed text-slate-500 dark:text-slate-400">
                    Keep your ID to track status anytime on the dashboard.
                  </p>
                </div>
              </div>
            </div>
          </FadeIn>
        </div>

        {/* Clean Form Column */}
        <div className="lg:col-span-7">
          <FadeIn delay={0.08}>
            <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm dark:border-white/[0.08] dark:bg-[#0b1224] sm:p-9">
              <form onSubmit={handleSubmit} className="space-y-6">
                {/* Full Name */}
                <div>
                  <label
                    htmlFor="customerName"
                    className="mb-2 block text-sm font-medium text-slate-700 dark:text-slate-200"
                  >
                    Full name
                  </label>
                  <input
                    id="customerName"
                    required
                    name="customerName"
                    value={form.customerName}
                    onChange={handleChange}
                    placeholder="e.g. Aarav Sharma"
                    className="w-full rounded-xl border border-slate-200 bg-slate-50/50 px-4 py-3 text-sm text-slate-900 placeholder:text-slate-400 transition-colors focus:border-blue-600 focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-600/15 dark:border-white/10 dark:bg-white/[0.03] dark:text-white dark:placeholder:text-slate-500 dark:focus:border-cyan-400 dark:focus:bg-white/[0.05] dark:focus:ring-cyan-400/15"
                  />
                </div>

                {/* Mobile & City */}
                <div className="grid gap-5 sm:grid-cols-2">
                  <div>
                    <label
                      htmlFor="mobile"
                      className="mb-2 block text-sm font-medium text-slate-700 dark:text-slate-200"
                    >
                      Mobile number
                    </label>
                    <input
                      id="mobile"
                      required
                      name="mobile"
                      value={form.mobile}
                      onChange={handleChange}
                      placeholder="10-digit number"
                      className="w-full rounded-xl border border-slate-200 bg-slate-50/50 px-4 py-3 text-sm text-slate-900 placeholder:text-slate-400 transition-colors focus:border-blue-600 focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-600/15 dark:border-white/10 dark:bg-white/[0.03] dark:text-white dark:placeholder:text-slate-500 dark:focus:border-cyan-400 dark:focus:bg-white/[0.05] dark:focus:ring-cyan-400/15"
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="city"
                      className="mb-2 block text-sm font-medium text-slate-700 dark:text-slate-200"
                    >
                      City
                    </label>
                    <input
                      id="city"
                      required
                      name="city"
                      value={form.city}
                      onChange={handleChange}
                      placeholder="Your city"
                      className="w-full rounded-xl border border-slate-200 bg-slate-50/50 px-4 py-3 text-sm text-slate-900 placeholder:text-slate-400 transition-colors focus:border-blue-600 focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-600/15 dark:border-white/10 dark:bg-white/[0.03] dark:text-white dark:placeholder:text-slate-500 dark:focus:border-cyan-400 dark:focus:bg-white/[0.05] dark:focus:ring-cyan-400/15"
                    />
                  </div>
                </div>

                {/* Service Type */}
                <div>
                  <label className="mb-2 block text-sm font-medium text-slate-700 dark:text-slate-200">
                    Service type
                  </label>
                  <div
                    role="radiogroup"
                    aria-label="Service type"
                    className="grid grid-cols-3 gap-2.5"
                  >
                    {SERVICES.map((svc) => {
                      const selected = form.serviceId === svc.id;
                      return (
                        <button
                          key={svc.id}
                          type="button"
                          role="radio"
                          aria-checked={selected}
                          onClick={() =>
                            setForm((prev) => ({ ...prev, serviceId: svc.id }))
                          }
                          className={`rounded-xl border px-3 py-3 text-left transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600/40 ${
                            selected
                              ? "border-blue-600 bg-blue-600 text-white shadow-sm dark:border-cyan-400 dark:bg-cyan-400/15 dark:text-cyan-200"
                              : "border-slate-200 bg-white text-slate-700 hover:border-slate-300 dark:border-white/10 dark:bg-white/[0.02] dark:text-slate-300 dark:hover:border-white/20"
                          }`}
                        >
                          <div className="text-sm font-semibold">{svc.name}</div>
                          <div
                            className={`mt-0.5 text-[11px] ${
                              selected
                                ? "text-blue-100 dark:text-cyan-300/80"
                                : "text-slate-400 dark:text-slate-500"
                            }`}
                          >
                            {svc.label}
                          </div>
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Description */}
                <div>
                  <label
                    htmlFor="description"
                    className="mb-2 block text-sm font-medium text-slate-700 dark:text-slate-200"
                  >
                    Description
                  </label>
                  <textarea
                    id="description"
                    required
                    name="description"
                    value={form.description}
                    onChange={handleChange}
                    rows={4}
                    placeholder="Briefly describe what you need help with..."
                    className="w-full resize-y rounded-xl border border-slate-200 bg-slate-50/50 px-4 py-3 text-sm text-slate-900 placeholder:text-slate-400 transition-colors focus:border-blue-600 focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-600/15 dark:border-white/10 dark:bg-white/[0.03] dark:text-white dark:placeholder:text-slate-500 dark:focus:border-cyan-400 dark:focus:bg-white/[0.05] dark:focus:ring-cyan-400/15"
                  />
                </div>

                {/* Submit Button */}
                <motion.button
                  whileTap={{ scale: 0.99 }}
                  disabled={loading}
                  type="submit"
                  className="group flex w-full items-center justify-center gap-2 rounded-xl bg-slate-900 px-6 py-3.5 text-sm font-semibold text-white transition-all hover:bg-blue-600 disabled:cursor-not-allowed disabled:opacity-60 dark:bg-white dark:text-slate-950 dark:hover:bg-cyan-300"
                >
                  {loading ? (
                    <>
                      <Loader2 className="h-4 w-4 animate-spin" />
                      Submitting...
                    </>
                  ) : (
                    <>
                      Submit request
                      <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
                    </>
                  )}
                </motion.button>
              </form>

              {/* Feedback */}
              <AnimatePresence>
                {feedback && (
                  <motion.div
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -8 }}
                    transition={{ duration: 0.2 }}
                    className={`mt-6 rounded-xl border p-4 ${
                      feedback.type === "success"
                        ? "border-emerald-500/30 bg-emerald-50/80 text-emerald-900 dark:bg-emerald-500/10 dark:text-emerald-200"
                        : "border-rose-500/30 bg-rose-50/80 text-rose-900 dark:bg-rose-500/10 dark:text-rose-200"
                    }`}
                  >
                    <div className="flex items-start gap-3">
                      {feedback.type === "success" ? (
                        <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-emerald-600 dark:text-emerald-400" />
                      ) : (
                        <AlertCircle className="mt-0.5 h-5 w-5 shrink-0 text-rose-600 dark:text-rose-400" />
                      )}
                      <div className="min-w-0 flex-1">
                        <p className="text-sm font-medium">
                          {feedback.message}
                        </p>
                        {feedback.leadId !== undefined && (
                          <div className="mt-2.5 flex flex-wrap items-center gap-2">
                            <span className="rounded-lg border border-emerald-500/30 bg-white px-2.5 py-1 font-mono text-xs font-semibold text-emerald-700 dark:bg-slate-900 dark:text-emerald-300">
                              Ref #{feedback.leadId}
                            </span>
                            <button
                              type="button"
                              onClick={() =>
                                copyReferenceId(feedback.leadId as number)
                              }
                              className="inline-flex items-center gap-1 rounded-lg border border-emerald-500/30 bg-white/80 px-2.5 py-1 text-xs font-medium text-emerald-700 transition hover:bg-white dark:bg-white/10 dark:text-emerald-200"
                            >
                              {copiedId ? (
                                <>
                                  <Check className="h-3 w-3" />
                                  Copied
                                </>
                              ) : (
                                <>
                                  <Copy className="h-3 w-3" />
                                  Copy ID
                                </>
                              )}
                            </button>
                          </div>
                        )}
                      </div>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </FadeIn>
        </div>
      </div>
    </main>
  );
}
