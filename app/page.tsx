"use client";

import { useState } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import {
  ArrowRight,
  ArrowUpRight,
  CheckCircle2,
  Cpu,
  Gauge,
  LayoutDashboard,
  Lock,
  RefreshCw,
  Send,
  ShieldCheck,
  Wrench,
} from "lucide-react";
import {
  FadeIn,
  StaggerContainer,
  StaggerItem,
} from "@/components/motion-primitives";
import {
  RoutingFlowSketch,
  ChaosVsOrderSketch,
} from "@/components/home-sketches";

const PIPELINE_STAGES = [
  {
    id: "intake",
    step: "01",
    title: "Validated Request Intake",
    summary:
      "Customer details and service tier are validated via Zod and persisted with duplicate-request protection.",
    spec: "POST /api/request-service · P2002 Guard",
  },
  {
    id: "quota",
    step: "02",
    title: "Quota & Lock Verification",
    summary:
      "Eligible active providers are locked inside an atomic Prisma transaction so monthly quotas are never exceeded.",
    spec: "Serializable Tx · Quota Check",
  },
  {
    id: "dispatch",
    step: "03",
    title: "Deterministic Assignment",
    summary:
      "Persistent round-robin selects the next provider, or queues the lead in PENDING for automated recovery.",
    spec: "AllocationState · Zero Lead Loss",
  },
];

export default function HomePage() {
  const [activeStage, setActiveStage] = useState(0);

  return (
    <main className="flex-1">
      {/* Hero Section */}
      <section className="relative mx-auto max-w-7xl px-4 pb-16 pt-12 sm:px-6 sm:pt-20 lg:px-8 lg:pb-24">
        <div className="grid items-center gap-12 lg:grid-cols-12">
          {/* Left Editorial Column */}
          <div className="lg:col-span-7">
            <FadeIn delay={0.04}>
              <div className="flex items-center gap-3 text-xs font-semibold uppercase tracking-[0.18em] text-blue-600 dark:text-cyan-400">
                <span className="h-px w-8 bg-blue-600/60 dark:bg-cyan-400/60" />
                <span>Prowider Allocation Engine</span>
              </div>
            </FadeIn>

            <FadeIn delay={0.09}>
              <h1 className="mt-5 text-4xl font-bold tracking-tight text-slate-900 dark:text-white sm:text-5xl lg:text-[3.5rem] lg:leading-[1.07]">
                Precision Lead Routing for{" "}
                <span className="bg-gradient-to-r from-blue-600 via-cyan-500 to-blue-500 bg-clip-text text-transparent dark:from-blue-400 dark:via-cyan-300 dark:to-sky-400">
                  Modern Service Networks
                </span>
              </h1>
            </FadeIn>

            <FadeIn delay={0.14}>
              <p className="mt-6 max-w-xl text-base leading-relaxed text-slate-600 dark:text-slate-300 sm:text-lg">
                Orchestrate customer service requests with concurrency-safe
                provider rotation, strict monthly quota enforcement, and
                real-time operational visibility.
              </p>
            </FadeIn>

            <FadeIn delay={0.19}>
              <div className="mt-8 flex flex-col gap-3.5 sm:flex-row sm:items-center">
                <Link
                  href="/request-service"
                  className="group inline-flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-blue-600 to-cyan-500 px-6 py-3.5 text-sm font-semibold text-white shadow-lg shadow-blue-500/25 transition-all hover:brightness-110 active:scale-[0.98]"
                >
                  <Send className="h-4 w-4" />
                  Request a Service
                  <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
                </Link>

                <Link
                  href="/dashboard"
                  className="inline-flex items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white/90 px-6 py-3.5 text-sm font-semibold text-slate-800 shadow-sm backdrop-blur-md transition-all hover:border-blue-500/40 hover:bg-slate-50 active:scale-[0.98] dark:border-white/15 dark:bg-white/[0.06] dark:text-white dark:hover:border-cyan-400/40 dark:hover:bg-white/[0.1]"
                >
                  <LayoutDashboard className="h-4 w-4 text-blue-600 dark:text-cyan-300" />
                  Open CRM Dashboard
                </Link>
              </div>
            </FadeIn>

            <FadeIn delay={0.24}>
              <dl className="mt-10 grid grid-cols-3 gap-4 border-t border-slate-200/80 pt-6 dark:border-white/[0.08] sm:max-w-lg">
                <div>
                  <dt className="text-[11px] font-medium uppercase tracking-wider text-slate-500 dark:text-slate-400">
                    Routing
                  </dt>
                  <dd className="mt-1 font-mono text-sm font-semibold text-slate-900 dark:text-white">
                    Round-Robin
                  </dd>
                </div>
                <div>
                  <dt className="text-[11px] font-medium uppercase tracking-wider text-slate-500 dark:text-slate-400">
                    Safety
                  </dt>
                  <dd className="mt-1 font-mono text-sm font-semibold text-slate-900 dark:text-white">
                    Atomic Tx
                  </dd>
                </div>
                <div>
                  <dt className="text-[11px] font-medium uppercase tracking-wider text-slate-500 dark:text-slate-400">
                    Webhooks
                  </dt>
                  <dd className="mt-1 font-mono text-sm font-semibold text-slate-900 dark:text-white">
                    HMAC-SHA256
                  </dd>
                </div>
              </dl>
            </FadeIn>
          </div>

          {/* Right Interactive Pipeline Inspector */}
          <div className="lg:col-span-5">
            <FadeIn delay={0.18}>
              <div className="relative rounded-2xl border border-slate-200/90 bg-white/90 p-6 shadow-2xl shadow-slate-900/[0.06] backdrop-blur-xl dark:border-white/[0.1] dark:bg-[#0b1224]/90 dark:shadow-black/50">
                <div className="flex items-center justify-between border-b border-slate-200/80 pb-4 dark:border-white/[0.08]">
                  <div className="flex items-center gap-2.5">
                    <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-blue-500/10 text-blue-600 dark:bg-cyan-400/10 dark:text-cyan-300">
                      <Cpu className="h-4 w-4" />
                    </div>
                    <div>
                      <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                        Execution Pipeline
                      </p>
                      <p className="text-sm font-semibold text-slate-900 dark:text-white">
                        Interactive Stage Inspector
                      </p>
                    </div>
                  </div>
                  <span className="rounded-md border border-slate-200/80 bg-slate-100/80 px-2 py-0.5 font-mono text-[11px] font-medium text-slate-600 dark:border-white/[0.08] dark:bg-white/[0.05] dark:text-slate-300">
                    3 stages
                  </span>
                </div>

                <div className="mt-5 space-y-2.5">
                  {PIPELINE_STAGES.map((stage, idx) => {
                    const isSelected = activeStage === idx;
                    return (
                      <button
                        key={stage.id}
                        type="button"
                        onClick={() => setActiveStage(idx)}
                        onMouseEnter={() => setActiveStage(idx)}
                        className={`relative w-full rounded-xl border p-4 text-left transition-colors ${
                          isSelected
                            ? "border-blue-500/40 bg-blue-50/70 dark:border-cyan-400/35 dark:bg-cyan-400/[0.07]"
                            : "border-slate-200/70 bg-slate-50/60 hover:border-slate-300 dark:border-white/[0.06] dark:bg-white/[0.02] dark:hover:border-white/15"
                        }`}
                      >
                        <div className="flex items-center justify-between gap-2">
                          <div className="flex items-center gap-3">
                            <span
                              className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-lg font-mono text-xs font-bold transition-colors ${
                                isSelected
                                  ? "bg-gradient-to-br from-blue-600 to-cyan-500 text-white shadow-sm"
                                  : "bg-slate-200/80 text-slate-600 dark:bg-white/[0.08] dark:text-slate-400"
                              }`}
                            >
                              {stage.step}
                            </span>
                            <span className="text-sm font-semibold text-slate-900 dark:text-white">
                              {stage.title}
                            </span>
                          </div>
                          <CheckCircle2
                            className={`h-4 w-4 shrink-0 transition-opacity ${
                              isSelected
                                ? "text-blue-600 opacity-100 dark:text-cyan-300"
                                : "opacity-0"
                            }`}
                          />
                        </div>

                        <p className="mt-2 pl-10 text-xs leading-relaxed text-slate-600 dark:text-slate-400">
                          {stage.summary}
                        </p>

                        <div className="mt-2.5 pl-10">
                          <span className="inline-block rounded-md bg-white/90 px-2 py-0.5 font-mono text-[10px] font-medium text-slate-600 ring-1 ring-slate-200/80 dark:bg-slate-900/80 dark:text-slate-300 dark:ring-white/10">
                            {stage.spec}
                          </span>
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>
            </FadeIn>
          </div>
        </div>
      </section>

      {/* Visual Sketch: How Prowider Works */}
      <section className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <FadeIn>
          <div className="mb-6 flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.18em] text-blue-600 dark:text-cyan-400">
                Visual Overview
              </p>
              <h2 className="mt-1.5 text-2xl font-bold tracking-tight text-slate-900 dark:text-white sm:text-3xl">
                How a lead travels through Prowider
              </h2>
            </div>
            <p className="max-w-md text-sm text-slate-600 dark:text-slate-400">
              A quick sketch of the entire pipeline — from the moment a customer
              submits a request to fair provider assignment or safe queueing.
            </p>
          </div>
          <RoutingFlowSketch />
        </FadeIn>
      </section>

      {/* Problem vs Solution Sketch Comparison */}
      <section className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <FadeIn>
          <div className="mb-6">
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-blue-600 dark:text-cyan-400">
              The Problem We Solve
            </p>
            <h2 className="mt-1.5 text-2xl font-bold tracking-tight text-slate-900 dark:text-white sm:text-3xl">
              Manual chaos vs. balanced routing
            </h2>
          </div>
        </FadeIn>

        <div className="grid gap-6 md:grid-cols-2">
          <FadeIn delay={0.05}>
            <div className="flex h-full flex-col justify-between rounded-2xl border border-rose-500/20 bg-white/85 p-6 shadow-sm backdrop-blur-md dark:border-rose-500/20 dark:bg-[#0b1224]/85">
              <div>
                <span className="font-mono text-[11px] font-semibold uppercase tracking-wider text-rose-600 dark:text-rose-400">
                  Without Prowider
                </span>
                <h3 className="mt-1.5 text-lg font-bold text-slate-900 dark:text-white">
                  Overloaded teams &amp; missed leads
                </h3>
                <p className="mt-1.5 text-sm text-slate-600 dark:text-slate-400">
                  Leads pile up on one provider while others receive nothing.
                  Duplicate requests slip through and overflow gets dropped.
                </p>
              </div>
              <div className="mt-5 rounded-xl border border-slate-200/70 bg-slate-50/70 p-4 dark:border-white/[0.06] dark:bg-white/[0.02]">
                <ChaosVsOrderSketch mode="chaos" />
              </div>
            </div>
          </FadeIn>

          <FadeIn delay={0.1}>
            <div className="flex h-full flex-col justify-between rounded-2xl border border-emerald-500/25 bg-white/85 p-6 shadow-sm backdrop-blur-md dark:border-emerald-500/25 dark:bg-[#0b1224]/85">
              <div>
                <span className="font-mono text-[11px] font-semibold uppercase tracking-wider text-emerald-600 dark:text-emerald-400">
                  With Prowider
                </span>
                <h3 className="mt-1.5 text-lg font-bold text-slate-900 dark:text-white">
                  Fair rotation &amp; quota protection
                </h3>
                <p className="mt-1.5 text-sm text-slate-600 dark:text-slate-400">
                  Every valid request passes through one atomic router, evenly
                  distributed across active providers with remaining quota.
                </p>
              </div>
              <div className="mt-5 rounded-xl border border-slate-200/70 bg-slate-50/70 p-4 dark:border-white/[0.06] dark:bg-white/[0.02]">
                <ChaosVsOrderSketch mode="order" />
              </div>
            </div>
          </FadeIn>
        </div>
      </section>

      {/* Asymmetric Bento Architecture Section */}
      <section className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <FadeIn>
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.18em] text-blue-600 dark:text-cyan-400">
                System Architecture
              </p>
              <h2 className="mt-1.5 text-2xl font-bold tracking-tight text-slate-900 dark:text-white sm:text-3xl">
                Built for deterministic reliability
              </h2>
            </div>
            <p className="max-w-md text-sm text-slate-600 dark:text-slate-400">
              Every lead assignment, quota decrement, and payment webhook
              executes inside strict transactional boundaries.
            </p>
          </div>
        </FadeIn>

        <div className="mt-8 grid gap-5 lg:grid-cols-12">
          {/* Featured Wide Card: Round-Robin & Locks */}
          <FadeIn delay={0.05} className="lg:col-span-7">
            <motion.div
              whileHover={{ y: -3 }}
              transition={{ duration: 0.2 }}
              className="flex h-full flex-col justify-between rounded-2xl border border-slate-200/85 bg-white/85 p-6 shadow-sm backdrop-blur-md transition-shadow hover:border-blue-500/35 hover:shadow-lg dark:border-white/[0.08] dark:bg-[#0b1224]/85 dark:hover:border-cyan-400/35 sm:p-7"
            >
              <div>
                <div className="flex items-center justify-between">
                  <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-500/10 text-blue-600 dark:bg-blue-500/15 dark:text-blue-400">
                    <Lock className="h-5 w-5" />
                  </div>
                  <span className="rounded-md border border-slate-200/80 bg-slate-100/80 px-2.5 py-1 font-mono text-[11px] font-medium text-slate-600 dark:border-white/[0.08] dark:bg-white/[0.05] dark:text-slate-300">
                    Concurrency-Safe
                  </span>
                </div>

                <h3 className="mt-5 text-xl font-bold text-slate-900 dark:text-white">
                  Persistent Round-Robin &amp; Advisory Locks
                </h3>
                <p className="mt-2 max-w-xl text-sm leading-relaxed text-slate-600 dark:text-slate-400">
                  Service-level rotation state persists across requests so
                  eligible providers receive leads fairly, even under concurrent
                  batch bursts.
                </p>
              </div>

              {/* Visual Rotation Strip */}
              <div className="mt-6 grid grid-cols-3 gap-2.5 rounded-xl border border-slate-200/70 bg-slate-50/80 p-3 dark:border-white/[0.06] dark:bg-white/[0.03]">
                {["PROV-01", "PROV-02", "PROV-03"].map((code, i) => (
                  <div
                    key={code}
                    className={`flex items-center justify-between rounded-lg border px-3 py-2 font-mono text-xs ${
                      i === 1
                        ? "border-blue-500/40 bg-blue-500/10 font-semibold text-blue-700 dark:border-cyan-400/40 dark:bg-cyan-400/10 dark:text-cyan-300"
                        : "border-slate-200/70 bg-white/80 text-slate-500 dark:border-white/[0.06] dark:bg-white/[0.02] dark:text-slate-400"
                    }`}
                  >
                    <span>{code}</span>
                    <span className="text-[10px]">
                      {i === 1 ? "NEXT" : "WAIT"}
                    </span>
                  </div>
                ))}
              </div>
            </motion.div>
          </FadeIn>

          {/* Tall Card: Monthly Quota Guardrails */}
          <FadeIn delay={0.1} className="lg:col-span-5">
            <motion.div
              whileHover={{ y: -3 }}
              transition={{ duration: 0.2 }}
              className="flex h-full flex-col justify-between rounded-2xl border border-slate-200/85 bg-white/85 p-6 shadow-sm backdrop-blur-md transition-shadow hover:border-blue-500/35 hover:shadow-lg dark:border-white/[0.08] dark:bg-[#0b1224]/85 dark:hover:border-cyan-400/35 sm:p-7"
            >
              <div>
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-cyan-500/10 text-cyan-600 dark:bg-cyan-400/15 dark:text-cyan-300">
                  <Gauge className="h-5 w-5" />
                </div>

                <h3 className="mt-5 text-xl font-bold text-slate-900 dark:text-white">
                  Monthly Quota Guardrails
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-slate-600 dark:text-slate-400">
                  Tracks per-provider capacity in real time and automatically
                  excludes exhausted providers from rotation.
                </p>
              </div>

              <div className="mt-6 rounded-xl border border-slate-200/70 bg-slate-50/80 p-4 dark:border-white/[0.06] dark:bg-white/[0.03]">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-medium text-slate-500 dark:text-slate-400">
                    Quota Threshold Example
                  </span>
                  <span className="font-mono font-semibold text-slate-800 dark:text-slate-200">
                    8 / 10 leads
                  </span>
                </div>
                <div className="mt-2.5 h-2 overflow-hidden rounded-full bg-slate-200 dark:bg-white/10">
                  <motion.div
                    initial={{ width: 0 }}
                    whileInView={{ width: "80%" }}
                    viewport={{ once: true }}
                    transition={{ duration: 0.7, ease: "easeOut" }}
                    className="h-full rounded-full bg-gradient-to-r from-blue-600 to-cyan-400"
                  />
                </div>
              </div>
            </motion.div>
          </FadeIn>

          {/* Bottom Left: Pending Recovery */}
          <FadeIn delay={0.14} className="lg:col-span-6">
            <motion.div
              whileHover={{ y: -3 }}
              transition={{ duration: 0.2 }}
              className="flex h-full items-start gap-4 rounded-2xl border border-slate-200/85 bg-white/85 p-6 shadow-sm backdrop-blur-md transition-shadow hover:border-blue-500/35 hover:shadow-lg dark:border-white/[0.08] dark:bg-[#0b1224]/85 dark:hover:border-cyan-400/35"
            >
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-blue-500/10 text-blue-600 dark:bg-blue-500/15 dark:text-blue-400">
                <RefreshCw className="h-5 w-5" />
              </div>
              <div>
                <h3 className="text-base font-bold text-slate-900 dark:text-white">
                  Pending Queue Recovery
                </h3>
                <p className="mt-1.5 text-sm leading-relaxed text-slate-600 dark:text-slate-400">
                  Leads submitted when all providers are at capacity remain
                  safely queued in{" "}
                  <code className="rounded bg-slate-100 px-1.5 py-0.5 font-mono text-xs dark:bg-white/[0.08]">
                    PENDING
                  </code>{" "}
                  and can be retried once quotas renew.
                </p>
              </div>
            </motion.div>
          </FadeIn>

          {/* Bottom Right: Webhook Security */}
          <FadeIn delay={0.18} className="lg:col-span-6">
            <motion.div
              whileHover={{ y: -3 }}
              transition={{ duration: 0.2 }}
              className="flex h-full items-start gap-4 rounded-2xl border border-slate-200/85 bg-white/85 p-6 shadow-sm backdrop-blur-md transition-shadow hover:border-blue-500/35 hover:shadow-lg dark:border-white/[0.08] dark:bg-[#0b1224]/85 dark:hover:border-cyan-400/35"
            >
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-cyan-500/10 text-cyan-600 dark:bg-cyan-400/15 dark:text-cyan-300">
                <ShieldCheck className="h-5 w-5" />
              </div>
              <div>
                <h3 className="text-base font-bold text-slate-900 dark:text-white">
                  Idempotent Webhook Verification
                </h3>
                <p className="mt-1.5 text-sm leading-relaxed text-slate-600 dark:text-slate-400">
                  Payment events are authenticated with HMAC-SHA256 signatures
                  and deduplicated by{" "}
                  <code className="rounded bg-slate-100 px-1.5 py-0.5 font-mono text-xs dark:bg-white/[0.08]">
                    eventId
                  </code>{" "}
                  for safe replay handling.
                </p>
              </div>
            </motion.div>
          </FadeIn>
        </div>
      </section>

      {/* Who Uses Prowider */}
      <section className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <FadeIn>
          <div className="mb-8">
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-blue-600 dark:text-cyan-400">
              Designed for Everyone
            </p>
            <h2 className="mt-1.5 text-2xl font-bold tracking-tight text-slate-900 dark:text-white sm:text-3xl">
              Three roles, one reliable engine
            </h2>
          </div>
        </FadeIn>

        <div className="grid gap-6 md:grid-cols-3">
          <FadeIn delay={0.04}>
            <div className="h-full rounded-2xl border border-slate-200/85 bg-white/85 p-6 dark:border-white/[0.08] dark:bg-[#0b1224]/85">
              <span className="font-mono text-xs font-semibold text-blue-600 dark:text-cyan-400">
                FOR CUSTOMERS
              </span>
              <h3 className="mt-2 text-lg font-bold text-slate-900 dark:text-white">
                Submit once, get matched fast
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-slate-600 dark:text-slate-400">
                Customers fill out a simple service request and immediately
                receive a Reference ID — no waiting in phone queues or repeating
                details.
              </p>
            </div>
          </FadeIn>

          <FadeIn delay={0.08}>
            <div className="h-full rounded-2xl border border-slate-200/85 bg-white/85 p-6 dark:border-white/[0.08] dark:bg-[#0b1224]/85">
              <span className="font-mono text-xs font-semibold text-blue-600 dark:text-cyan-400">
                FOR PROVIDERS
              </span>
              <h3 className="mt-2 text-lg font-bold text-slate-900 dark:text-white">
                Fair share &amp; hard quota limits
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-slate-600 dark:text-slate-400">
                Active providers receive leads in turn and are automatically
                paused once their monthly quota is reached until renewed.
              </p>
            </div>
          </FadeIn>

          <FadeIn delay={0.12}>
            <div className="h-full rounded-2xl border border-slate-200/85 bg-white/85 p-6 dark:border-white/[0.08] dark:bg-[#0b1224]/85">
              <span className="font-mono text-xs font-semibold text-blue-600 dark:text-cyan-400">
                FOR OPERATORS &amp; DEVS
              </span>
              <h3 className="mt-2 text-lg font-bold text-slate-900 dark:text-white">
                Full visibility &amp; safe testing
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-slate-600 dark:text-slate-400">
                Monitor live quotas on the CRM dashboard, retry pending leads,
                and stress-test webhooks using the built-in local dev tools.
              </p>
            </div>
          </FadeIn>
        </div>
      </section>

      {/* Workspace Destinations Directory */}
      <section className="mx-auto max-w-7xl px-4 pb-20 pt-8 sm:px-6 lg:px-8">
        <FadeIn>
          <div className="overflow-hidden rounded-2xl border border-slate-200/90 bg-white/85 shadow-sm backdrop-blur-md dark:border-white/[0.08] dark:bg-[#0b1224]/85">
            <StaggerContainer className="grid divide-y divide-slate-200/80 dark:divide-white/[0.08] md:grid-cols-3 md:divide-x md:divide-y-0">
              <StaggerItem>
                <Link
                  href="/request-service"
                  className="group flex h-full flex-col justify-between p-6 transition-colors hover:bg-slate-50/90 dark:hover:bg-white/[0.03]"
                >
                  <div>
                    <div className="flex items-center justify-between">
                      <span className="font-mono text-xs font-semibold text-blue-600 dark:text-cyan-400">
                        01 / INTAKE
                      </span>
                      <ArrowUpRight className="h-4 w-4 text-slate-400 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-blue-600 dark:group-hover:text-cyan-300" />
                    </div>
                    <h3 className="mt-3 flex items-center gap-2 text-base font-bold text-slate-900 dark:text-white">
                      <Send className="h-4 w-4 text-blue-600 dark:text-cyan-300" />
                      Customer Request Form
                    </h3>
                    <p className="mt-1.5 text-xs leading-relaxed text-slate-600 dark:text-slate-400">
                      Submit a service request and receive an instant reference
                      ID with automated provider assignment.
                    </p>
                  </div>
                </Link>
              </StaggerItem>

              <StaggerItem>
                <Link
                  href="/dashboard"
                  className="group flex h-full flex-col justify-between p-6 transition-colors hover:bg-slate-50/90 dark:hover:bg-white/[0.03]"
                >
                  <div>
                    <div className="flex items-center justify-between">
                      <span className="font-mono text-xs font-semibold text-blue-600 dark:text-cyan-400">
                        02 / OPERATIONS
                      </span>
                      <ArrowUpRight className="h-4 w-4 text-slate-400 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-blue-600 dark:group-hover:text-cyan-300" />
                    </div>
                    <h3 className="mt-3 flex items-center gap-2 text-base font-bold text-slate-900 dark:text-white">
                      <LayoutDashboard className="h-4 w-4 text-blue-600 dark:text-cyan-300" />
                      CRM Dashboard
                    </h3>
                    <p className="mt-1.5 text-xs leading-relaxed text-slate-600 dark:text-slate-400">
                      Monitor provider monthly quotas, filter leads by service
                      or status, and audit assignments.
                    </p>
                  </div>
                </Link>
              </StaggerItem>

              <StaggerItem>
                <Link
                  href="/test-tools"
                  className="group flex h-full flex-col justify-between p-6 transition-colors hover:bg-slate-50/90 dark:hover:bg-white/[0.03]"
                >
                  <div>
                    <div className="flex items-center justify-between">
                      <span className="font-mono text-xs font-semibold text-blue-600 dark:text-cyan-400">
                        03 / DIAGNOSTICS
                      </span>
                      <ArrowUpRight className="h-4 w-4 text-slate-400 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-blue-600 dark:group-hover:text-cyan-300" />
                    </div>
                    <h3 className="mt-3 flex items-center gap-2 text-base font-bold text-slate-900 dark:text-white">
                      <Wrench className="h-4 w-4 text-blue-600 dark:text-cyan-300" />
                      Developer Test Tools
                    </h3>
                    <p className="mt-1.5 text-xs leading-relaxed text-slate-600 dark:text-slate-400">
                      Simulate payment webhooks, generate concurrent batch
                      leads, and trigger pending allocation recovery.
                    </p>
                  </div>
                </Link>
              </StaggerItem>
            </StaggerContainer>
          </div>
        </FadeIn>
      </section>
    </main>
  );
}
