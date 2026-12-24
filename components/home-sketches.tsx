"use client";

import { motion } from "framer-motion";

export function RoutingFlowSketch() {
  return (
    <div className="relative overflow-hidden rounded-2xl border border-slate-200/90 bg-white/90 p-5 shadow-sm backdrop-blur-md dark:border-white/[0.08] dark:bg-[#0b1224]/90 sm:p-8">
      {/* Subtle blueprint dot grid */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 opacity-[0.45] dark:opacity-[0.22]"
        style={{
          backgroundImage:
            "radial-gradient(circle, currentColor 1px, transparent 1px)",
          backgroundSize: "18px 18px",
        }}
      />

      <div className="relative">
        <svg
          viewBox="0 0 920 260"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          className="mx-auto w-full max-w-4xl"
          role="img"
          aria-label="Diagram showing how a customer request flows through Prowider validation, round-robin router, provider quota check, and either assignment or pending queue."
        >
          {/* Dashed connector paths */}
          <motion.path
            d="M175 110 C220 110, 225 110, 270 110"
            className="stroke-blue-600 dark:stroke-cyan-400"
            strokeWidth="2.2"
            strokeDasharray="6 6"
            strokeLinecap="round"
            initial={{ pathLength: 0, opacity: 0.4 }}
            whileInView={{ pathLength: 1, opacity: 1 }}
            viewport={{ once: true }}
            transition={{ duration: 0.8, ease: "easeOut" }}
          />
          <motion.path
            d="M445 110 C490 110, 495 110, 540 110"
            className="stroke-blue-600 dark:stroke-cyan-400"
            strokeWidth="2.2"
            strokeDasharray="6 6"
            strokeLinecap="round"
            initial={{ pathLength: 0, opacity: 0.4 }}
            whileInView={{ pathLength: 1, opacity: 1 }}
            viewport={{ once: true }}
            transition={{ duration: 0.8, delay: 0.25, ease: "easeOut" }}
          />
          {/* Branches to providers */}
          <motion.path
            d="M685 110 C720 110, 720 50, 755 50"
            className="stroke-slate-400 dark:stroke-slate-500"
            strokeWidth="2"
            strokeLinecap="round"
            initial={{ pathLength: 0 }}
            whileInView={{ pathLength: 1 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6, delay: 0.45 }}
          />
          <motion.path
            d="M685 110 C720 110, 720 110, 755 110"
            className="stroke-blue-600 dark:stroke-cyan-400"
            strokeWidth="2.5"
            strokeLinecap="round"
            initial={{ pathLength: 0 }}
            whileInView={{ pathLength: 1 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6, delay: 0.5 }}
          />
          <motion.path
            d="M685 110 C720 110, 720 170, 755 170"
            className="stroke-slate-400 dark:stroke-slate-500"
            strokeWidth="2"
            strokeLinecap="round"
            initial={{ pathLength: 0 }}
            whileInView={{ pathLength: 1 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6, delay: 0.55 }}
          />
          {/* Fallback branch to Pending Queue */}
          <motion.path
            d="M612 162 L612 205 C612 220, 622 225, 645 225 L755 225"
            className="stroke-amber-500"
            strokeWidth="2"
            strokeDasharray="5 5"
            strokeLinecap="round"
            initial={{ pathLength: 0 }}
            whileInView={{ pathLength: 1 }}
            viewport={{ once: true }}
            transition={{ duration: 0.7, delay: 0.65 }}
          />

          {/* Node 1: Customer Request */}
          <g>
            <rect
              x="20"
              y="62"
              width="155"
              height="96"
              rx="14"
              className="fill-slate-50 stroke-slate-800 dark:fill-slate-900 dark:stroke-slate-200"
              strokeWidth="2"
            />
            <circle
              cx="48"
              cy="90"
              r="11"
              className="fill-blue-600/15 stroke-blue-600 dark:fill-cyan-400/15 dark:stroke-cyan-400"
              strokeWidth="1.8"
            />
            <path
              d="M43 92 C43 87, 53 87, 53 92"
              className="stroke-blue-600 dark:stroke-cyan-400"
              strokeWidth="1.8"
              strokeLinecap="round"
            />
            <circle
              cx="48"
              cy="86"
              r="2.4"
              className="fill-blue-600 dark:fill-cyan-400"
            />
            <text
              x="68"
              y="94"
              className="fill-slate-900 text-[13px] font-bold dark:fill-white"
            >
              Customer
            </text>
            <text
              x="36"
              y="120"
              className="fill-slate-500 text-[11px] dark:fill-slate-400"
            >
              Submits form once
            </text>
            <text
              x="36"
              y="138"
              className="fill-blue-600 font-mono text-[10px] font-semibold dark:fill-cyan-400"
            >
              #Name · #City · #Service
            </text>
          </g>

          {/* Node 2: Validation & Dedupe */}
          <g>
            <rect
              x="270"
              y="62"
              width="175"
              height="96"
              rx="14"
              className="fill-slate-50 stroke-slate-800 dark:fill-slate-900 dark:stroke-slate-200"
              strokeWidth="2"
            />
            <path
              d="M294 90 L300 96 L312 83"
              className="stroke-emerald-500"
              strokeWidth="2.5"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            <text
              x="322"
              y="94"
              className="fill-slate-900 text-[13px] font-bold dark:fill-white"
            >
              Smart Guard
            </text>
            <text
              x="288"
              y="120"
              className="fill-slate-500 text-[11px] dark:fill-slate-400"
            >
              Checks fields &amp; blocks
            </text>
            <text
              x="288"
              y="138"
              className="fill-slate-500 text-[11px] dark:fill-slate-400"
            >
              duplicate mobile+service
            </text>
          </g>

          {/* Node 3: Prowider Router */}
          <g>
            <rect
              x="540"
              y="58"
              width="145"
              height="104"
              rx="16"
              className="fill-blue-600 stroke-blue-700 dark:fill-blue-600 dark:stroke-cyan-400"
              strokeWidth="2.2"
            />
            <text
              x="612"
              y="95"
              textAnchor="middle"
              className="fill-white text-[13px] font-bold"
            >
              Prowider
            </text>
            <text
              x="612"
              y="114"
              textAnchor="middle"
              className="fill-blue-100 text-[11px]"
            >
              Round-Robin
            </text>
            <text
              x="612"
              y="131"
              textAnchor="middle"
              className="fill-blue-100 text-[11px]"
            >
              + Quota Lock
            </text>
          </g>

          {/* Provider A */}
          <g>
            <rect
              x="755"
              y="26"
              width="145"
              height="46"
              rx="10"
              className="fill-slate-50 stroke-slate-300 dark:fill-slate-900 dark:stroke-slate-700"
              strokeWidth="1.6"
            />
            <text
              x="770"
              y="46"
              className="fill-slate-700 font-mono text-[11px] font-bold dark:fill-slate-200"
            >
              PROV-A
            </text>
            <text
              x="885"
              y="46"
              textAnchor="end"
              className="fill-slate-400 font-mono text-[10px]"
            >
              8/10
            </text>
            <rect
              x="770"
              y="55"
              width="115"
              height="5"
              rx="2.5"
              className="fill-slate-200 dark:fill-slate-800"
            />
            <rect
              x="770"
              y="55"
              width="92"
              height="5"
              rx="2.5"
              className="fill-slate-400 dark:fill-slate-500"
            />
          </g>

          {/* Provider B (Selected) */}
          <g>
            <rect
              x="755"
              y="87"
              width="145"
              height="46"
              rx="10"
              className="fill-blue-50 stroke-blue-600 dark:fill-cyan-400/10 dark:stroke-cyan-400"
              strokeWidth="2"
            />
            <text
              x="770"
              y="107"
              className="fill-blue-700 font-mono text-[11px] font-bold dark:fill-cyan-300"
            >
              PROV-B ✓
            </text>
            <text
              x="885"
              y="107"
              textAnchor="end"
              className="fill-blue-600 font-mono text-[10px] font-semibold dark:fill-cyan-300"
            >
              4/10
            </text>
            <rect
              x="770"
              y="116"
              width="115"
              height="5"
              rx="2.5"
              className="fill-blue-200/70 dark:fill-slate-800"
            />
            <rect
              x="770"
              y="116"
              width="46"
              height="5"
              rx="2.5"
              className="fill-blue-600 dark:fill-cyan-400"
            />
          </g>

          {/* Provider C (Full) */}
          <g>
            <rect
              x="755"
              y="148"
              width="145"
              height="46"
              rx="10"
              className="fill-slate-50 stroke-slate-300 dark:fill-slate-900 dark:stroke-slate-700"
              strokeWidth="1.6"
            />
            <text
              x="770"
              y="168"
              className="fill-slate-500 font-mono text-[11px] font-bold dark:fill-slate-400"
            >
              PROV-C
            </text>
            <text
              x="885"
              y="168"
              textAnchor="end"
              className="fill-rose-500 font-mono text-[10px] font-semibold"
            >
              FULL
            </text>
            <rect
              x="770"
              y="177"
              width="115"
              height="5"
              rx="2.5"
              className="fill-rose-500/80"
            />
          </g>

          {/* Pending Queue Fallback */}
          <g>
            <rect
              x="755"
              y="206"
              width="145"
              height="38"
              rx="10"
              className="fill-amber-50 stroke-amber-500/70 dark:fill-amber-500/10 dark:stroke-amber-400/70"
              strokeWidth="1.6"
              strokeDasharray="4 4"
            />
            <text
              x="827"
              y="229"
              textAnchor="middle"
              className="fill-amber-700 font-mono text-[10px] font-bold dark:fill-amber-300"
            >
              PENDING QUEUE (RETRY)
            </text>
          </g>

          {/* Annotation labels */}
          <text
            x="222"
            y="98"
            textAnchor="middle"
            className="fill-slate-500 font-mono text-[10px] dark:fill-slate-400"
          >
            Zod
          </text>
          <text
            x="492"
            y="98"
            textAnchor="middle"
            className="fill-slate-500 font-mono text-[10px] dark:fill-slate-400"
          >
            Atomic Tx
          </text>
          <text
            x="612"
            y="240"
            textAnchor="middle"
            className="fill-amber-600 font-mono text-[10px] dark:fill-amber-400"
          >
            If all quotas full
          </text>
        </svg>
      </div>
    </div>
  );
}

export function ChaosVsOrderSketch({ mode }: { mode: "chaos" | "order" }) {
  if (mode === "chaos") {
    return (
      <svg
        viewBox="0 0 360 150"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className="w-full"
        aria-hidden="true"
      >
        {/* Tangled hand-drawn paths */}
        <path
          d="M52 45 C120 10, 140 120, 260 40"
          className="stroke-rose-500/70"
          strokeWidth="2"
          strokeDasharray="4 4"
        />
        <path
          d="M52 75 C130 135, 190 15, 260 44"
          className="stroke-rose-500/70"
          strokeWidth="2"
        />
        <path
          d="M52 105 C140 90, 180 125, 260 48"
          className="stroke-amber-500/80"
          strokeWidth="2"
        />
        <path
          d="M150 72 L185 118"
          className="stroke-slate-400"
          strokeWidth="1.6"
          strokeDasharray="3 3"
        />

        {/* Incoming leads */}
        {[45, 75, 105].map((y, idx) => (
          <circle
            key={y}
            cx="40"
            cy={y}
            r="12"
            className="fill-slate-100 stroke-slate-500 dark:fill-slate-800 dark:stroke-slate-400"
            strokeWidth="1.8"
          >
            <title>Lead {idx + 1}</title>
          </circle>
        ))}

        {/* Overloaded provider */}
        <rect
          x="260"
          y="22"
          width="80"
          height="42"
          rx="10"
          className="fill-rose-500/15 stroke-rose-500"
          strokeWidth="2"
        />
        <text
          x="300"
          y="47"
          textAnchor="middle"
          className="fill-rose-600 font-mono text-[10px] font-bold dark:fill-rose-300"
        >
          100% FULL
        </text>

        {/* Idle provider */}
        <rect
          x="260"
          y="88"
          width="80"
          height="42"
          rx="10"
          className="fill-slate-100 stroke-slate-300 dark:fill-slate-800/70 dark:stroke-slate-700"
          strokeWidth="1.5"
          strokeDasharray="4 4"
        />
        <text
          x="300"
          y="113"
          textAnchor="middle"
          className="fill-slate-400 font-mono text-[10px]"
        >
          0 LEADS
        </text>
      </svg>
    );
  }

  return (
    <svg
      viewBox="0 0 360 150"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className="w-full"
      aria-hidden="true"
    >
      {/* Clean balanced routing paths */}
      <path
        d="M52 45 L138 75"
        className="stroke-blue-600 dark:stroke-cyan-400"
        strokeWidth="2"
        strokeLinecap="round"
      />
      <path
        d="M52 75 L138 75"
        className="stroke-blue-600 dark:stroke-cyan-400"
        strokeWidth="2"
        strokeLinecap="round"
      />
      <path
        d="M52 105 L138 75"
        className="stroke-blue-600 dark:stroke-cyan-400"
        strokeWidth="2"
        strokeLinecap="round"
      />
      <path
        d="M202 75 L260 38"
        className="stroke-emerald-500"
        strokeWidth="2.2"
        strokeLinecap="round"
      />
      <path
        d="M202 75 L260 75"
        className="stroke-emerald-500"
        strokeWidth="2.2"
        strokeLinecap="round"
      />
      <path
        d="M202 75 L260 112"
        className="stroke-emerald-500"
        strokeWidth="2.2"
        strokeLinecap="round"
      />

      {/* Incoming leads */}
      {[45, 75, 105].map((y) => (
        <circle
          key={y}
          cx="40"
          cy={y}
          r="12"
          className="fill-blue-500/15 stroke-blue-600 dark:fill-cyan-400/15 dark:stroke-cyan-400"
          strokeWidth="1.8"
        />
      ))}

      {/* Router hub */}
      <rect
        x="138"
        y="48"
        width="64"
        height="54"
        rx="12"
        className="fill-blue-600 dark:fill-blue-500"
      />
      <text
        x="170"
        y="79"
        textAnchor="middle"
        className="fill-white font-mono text-[10px] font-bold"
      >
        ROUTER
      </text>

      {/* Balanced providers */}
      {[22, 59, 96].map((y, idx) => (
        <g key={y}>
          <rect
            x="260"
            y={y}
            width="80"
            height="32"
            rx="8"
            className="fill-emerald-500/10 stroke-emerald-500"
            strokeWidth="1.6"
          />
          <text
            x="300"
            y={y + 20}
            textAnchor="middle"
            className="fill-emerald-700 font-mono text-[10px] font-bold dark:fill-emerald-300"
          >
            PROV-{idx + 1} ✓
          </text>
        </g>
      ))}
    </svg>
  );
}
