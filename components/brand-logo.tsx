import React from "react";

export function BrandLogo({ className = "h-8 w-8" }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 36 36"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      {/* Outer architectural chamfered frame */}
      <path
        d="M6 10.5L10.5 6H27.5C28.8807 6 30 7.11929 30 8.5V19.5L25.5 24H14V30H8.5C7.11929 30 6 28.8807 6 27.5V10.5Z"
        className="fill-slate-900 dark:fill-white"
      />
      {/* Precision inner routing cutout */}
      <path
        d="M14 12.5H22.2C23.1941 12.5 24 13.3059 24 14.3V16.2C24 17.1941 23.1941 18 22.2 18H14V12.5Z"
        className="fill-white dark:fill-[#050914]"
      />
      {/* Accent signal node */}
      <rect
        x="21.5"
        y="25.5"
        width="8.5"
        height="4.5"
        rx="1.5"
        className="fill-blue-600 dark:fill-cyan-400"
      />
    </svg>
  );
}
