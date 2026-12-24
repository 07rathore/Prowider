"use client";

import { useCallback, useEffect, useState } from "react";
import { motion } from "framer-motion";
import {
  Activity,
  AlertCircle,
  CheckCircle2,
  Clock,
  Filter,
  Layers,
  RefreshCw,
  Search,
  Users,
  X,
  ChevronLeft,
  ChevronRight,
  Inbox,
} from "lucide-react";
import {
  AnimatedNumber,
  FadeIn,
  StaggerContainer,
  StaggerItem,
} from "@/components/motion-primitives";

type ServiceItem = {
  id: number;
  name: string;
  isActive?: boolean;
};

type ProviderServiceItem = {
  service: ServiceItem;
};

type ProviderItem = {
  id: number;
  code: string;
  name?: string;
  isActive: boolean;
  monthlyQuota: number;
  quotaUsed: number;
  services: ProviderServiceItem[];
};

type AssignmentItem = {
  id?: number;
  provider: {
    id?: number;
    code: string;
    name?: string;
  };
};

type LeadItem = {
  id: number;
  customerName: string;
  mobile: string;
  city: string;
  serviceId: number;
  service: ServiceItem;
  allocationStatus: string;
  allocationReason?: string | null;
  assignments: AssignmentItem[];
  createdAt?: string;
};

type DashboardData = {
  providers: ProviderItem[];
  leads: LeadItem[];
  services: ServiceItem[];
};

export default function DashboardPage() {
  const [data, setData] = useState<DashboardData>({
    providers: [],
    leads: [],
    services: [],
  });

  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [lastUpdated, setLastUpdated] = useState<Date | null>(null);

  const [search, setSearch] = useState("");
  const [serviceFilter, setServiceFilter] = useState("all");
  const [statusFilter, setStatusFilter] = useState("all");
  const [page, setPage] = useState(1);

  const pageSize = 10;

  const loadDashboard = useCallback(async (isManual = false) => {
    if (isManual) setRefreshing(true);
    try {
      const response = await fetch("/api/dashboard", {
        cache: "no-store",
      });

      const result = await response.json();

      if (result.success) {
        setData({
          providers: result.providers ?? [],
          leads: result.leads ?? [],
          services: result.services ?? [],
        });
        setError(null);
        setLastUpdated(new Date());
      } else {
        setError(result.message || "Unable to load dashboard data.");
      }
    } catch (err) {
      console.error(err);
      setError("Network error while fetching dashboard telemetry.");
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    loadDashboard();

    const interval = setInterval(() => {
      loadDashboard();
    }, 10000);
    return () => clearInterval(interval);
  }, [loadDashboard]);

  const filteredLeads = data.leads.filter((lead) => {
    const matchesSearch = [
      lead.customerName,
      lead.mobile,
      lead.city,
      lead.service.name,
    ]
      .join(" ")
      .toLowerCase()
      .includes(search.toLowerCase());

    const matchesService =
      serviceFilter === "all" || String(lead.serviceId) === serviceFilter;

    const matchesStatus =
      statusFilter === "all" || lead.allocationStatus === statusFilter;

    return matchesSearch && matchesService && matchesStatus;
  });

  const totalPages = Math.max(1, Math.ceil(filteredLeads.length / pageSize));
  const safePage = Math.min(page, totalPages);

  const paginatedLeads = filteredLeads.slice(
    (safePage - 1) * pageSize,
    safePage * pageSize
  );

  const pendingCount = data.leads.filter(
    (lead) => lead.allocationStatus === "PENDING"
  ).length;
  const assignedCount = data.leads.filter(
    (lead) => lead.allocationStatus === "ASSIGNED"
  ).length;

  const hasActiveFilters =
    search !== "" || serviceFilter !== "all" || statusFilter !== "all";

  function clearFilters() {
    setSearch("");
    setServiceFilter("all");
    setStatusFilter("all");
    setPage(1);
  }

  if (loading) {
    return <DashboardSkeleton />;
  }

  return (
    <main className="flex-1 px-4 py-8 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-7xl space-y-8">
        {/* Header */}
        <FadeIn>
          <div className="flex flex-col justify-between gap-4 border-b border-slate-200/80 pb-6 dark:border-white/[0.08] sm:flex-row sm:items-end">
            <div>
              <div className="flex items-center gap-2.5 text-xs font-semibold uppercase tracking-[0.18em] text-blue-600 dark:text-cyan-400">
                <span className="h-px w-6 bg-blue-600/60 dark:bg-cyan-400/60" />
                <span>Operations CRM</span>
              </div>
              <h1 className="mt-2 text-3xl font-bold tracking-tight text-slate-900 dark:text-white">
                Prowider Dashboard
              </h1>
              <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
                Real-time provider quota utilization and lead allocation
                telemetry.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2.5">
              <div className="flex items-center gap-2 rounded-xl border border-slate-200/80 bg-white/80 px-3 py-2 text-xs font-medium text-slate-600 shadow-sm backdrop-blur-md dark:border-white/[0.08] dark:bg-white/[0.04] dark:text-slate-300">
                <Activity className="h-3.5 w-3.5 text-emerald-500" />
                <span className="tabular-nums">
                  Sync 10s
                  {lastUpdated
                    ? ` · ${lastUpdated.toLocaleTimeString([], {
                        hour: "2-digit",
                        minute: "2-digit",
                        second: "2-digit",
                      })}`
                    : ""}
                </span>
              </div>

              <button
                type="button"
                onClick={() => loadDashboard(true)}
                disabled={refreshing}
                className="inline-flex items-center gap-2 rounded-xl border border-slate-200/80 bg-white/90 px-4 py-2 text-xs font-semibold text-slate-700 shadow-sm transition-all hover:border-blue-500/40 hover:text-blue-600 active:scale-[0.98] disabled:opacity-60 dark:border-white/10 dark:bg-white/[0.06] dark:text-slate-200 dark:hover:border-cyan-400/40 dark:hover:text-cyan-300"
              >
                <RefreshCw
                  className={`h-3.5 w-3.5 ${refreshing ? "animate-spin" : ""}`}
                />
                Refresh
              </button>
            </div>
          </div>
        </FadeIn>

        {/* Error Banner */}
        {error && (
          <div className="flex flex-col items-start justify-between gap-3 rounded-2xl border border-rose-500/30 bg-rose-500/10 p-4 text-sm text-rose-700 dark:text-rose-300 sm:flex-row sm:items-center">
            <div className="flex items-center gap-2.5">
              <AlertCircle className="h-5 w-5 shrink-0" />
              <span>{error}</span>
            </div>
            <button
              type="button"
              onClick={() => loadDashboard(true)}
              className="rounded-lg bg-rose-600 px-3 py-1.5 text-xs font-semibold text-white transition hover:bg-rose-700"
            >
              Retry
            </button>
          </div>
        )}

        {/* Sticky Section Jump Bar */}
        <nav
          aria-label="Dashboard sections"
          className="sticky top-16 z-20 -mx-4 flex gap-2 overflow-x-auto border-b border-slate-200/70 bg-background/85 px-4 py-2.5 backdrop-blur-lg dark:border-white/[0.06] sm:mx-0 sm:rounded-xl sm:border sm:px-3"
        >
          <a
            href="#overview"
            className="shrink-0 rounded-lg px-3 py-1.5 font-mono text-xs font-semibold text-slate-600 transition-colors hover:bg-blue-600 hover:text-white dark:text-slate-300 dark:hover:bg-cyan-400/15 dark:hover:text-cyan-300"
          >
            01. Overview
          </a>
          <a
            href="#providers"
            className="shrink-0 rounded-lg px-3 py-1.5 font-mono text-xs font-semibold text-slate-600 transition-colors hover:bg-blue-600 hover:text-white dark:text-slate-300 dark:hover:bg-cyan-400/15 dark:hover:text-cyan-300"
          >
            02. Providers
          </a>
          <a
            href="#leads"
            className="shrink-0 rounded-lg px-3 py-1.5 font-mono text-xs font-semibold text-slate-600 transition-colors hover:bg-blue-600 hover:text-white dark:text-slate-300 dark:hover:bg-cyan-400/15 dark:hover:text-cyan-300"
          >
            03. Submitted Leads
          </a>
        </nav>

        {/* Section 01: KPI Overview */}
        <section id="overview" className="scroll-mt-32">
          <div className="mb-4">
            <span className="font-mono text-[11px] font-semibold uppercase tracking-wider text-blue-600 dark:text-cyan-400">
              Section 01
            </span>
            <h2 className="mt-0.5 text-xl font-bold tracking-tight text-slate-900 dark:text-white">
              Overview Metrics
            </h2>
          </div>
          <StaggerContainer className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <StaggerItem>
            <KpiCard
              title="Total Providers"
              value={data.providers.length}
              subtitle={`${data.providers.filter((p) => p.isActive).length} active now`}
              icon={Users}
              accent="blue"
            />
          </StaggerItem>
          <StaggerItem>
            <KpiCard
              title="Total Leads"
              value={data.leads.length}
              subtitle={`${data.services.length} active services`}
              icon={Layers}
              accent="cyan"
            />
          </StaggerItem>
          <StaggerItem>
            <KpiCard
              title="Assigned Leads"
              value={assignedCount}
              subtitle="Matched to providers"
              icon={CheckCircle2}
              accent="emerald"
            />
          </StaggerItem>
          <StaggerItem>
            <KpiCard
              title="Pending Leads"
              value={pendingCount}
              subtitle="Awaiting capacity"
              icon={Clock}
              accent="amber"
            />
          </StaggerItem>
          </StaggerContainer>
        </section>

        {/* Section 02: Providers */}
        <section
          id="providers"
          className="scroll-mt-32 border-t border-slate-200/80 pt-10 dark:border-white/[0.08]"
        >
          <FadeIn>
            <div className="mb-5 flex items-center justify-between">
              <div>
                <span className="font-mono text-[11px] font-semibold uppercase tracking-wider text-blue-600 dark:text-cyan-400">
                  Section 02
                </span>
                <h2 className="mt-0.5 text-xl font-bold tracking-tight text-slate-900 dark:text-white">
                  Providers &amp; Monthly Quotas
                </h2>
                <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
                  Live capacity across registered service providers
                </p>
              </div>
              <span className="rounded-lg border border-slate-200/80 bg-white/80 px-2.5 py-1 font-mono text-xs font-medium text-slate-600 dark:border-white/[0.08] dark:bg-white/[0.04] dark:text-slate-300">
                {data.providers.length} total
              </span>
            </div>
          </FadeIn>

          {data.providers.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-slate-300 bg-white/60 p-8 text-center text-sm text-slate-500 dark:border-white/10 dark:bg-white/[0.02] dark:text-slate-400">
              No providers found in the database.
            </div>
          ) : (
            <StaggerContainer className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {data.providers.map((provider) => {
                const ratio =
                  provider.monthlyQuota > 0
                    ? Math.min(
                        100,
                        Math.round(
                          (provider.quotaUsed / provider.monthlyQuota) * 100
                        )
                      )
                    : 0;
                const remaining = Math.max(
                  0,
                  provider.monthlyQuota - provider.quotaUsed
                );

                const barColor =
                  ratio >= 95
                    ? "from-rose-500 to-orange-500"
                    : ratio >= 75
                    ? "from-amber-500 to-yellow-400"
                    : "from-blue-600 to-cyan-400";

                return (
                  <StaggerItem key={provider.id}>
                    <motion.div
                      whileHover={{ y: -3 }}
                      transition={{ duration: 0.18 }}
                      className="flex h-full flex-col justify-between rounded-2xl border border-slate-200/80 bg-white/85 p-5 shadow-sm backdrop-blur-md transition-shadow hover:border-blue-500/30 hover:shadow-lg dark:border-white/[0.08] dark:bg-[#0b1224]/85 dark:hover:border-cyan-400/30"
                    >
                      <div>
                        <div className="flex items-start justify-between gap-2">
                          <div>
                            <h3 className="font-mono text-base font-bold text-slate-900 dark:text-white">
                              {provider.code}
                            </h3>
                            {provider.name && (
                              <p className="text-xs text-slate-500 dark:text-slate-400">
                                {provider.name}
                              </p>
                            )}
                          </div>
                          <span
                            className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${
                              provider.isActive
                                ? "bg-emerald-500/10 text-emerald-700 dark:bg-emerald-500/15 dark:text-emerald-400"
                                : "bg-rose-500/10 text-rose-700 dark:bg-rose-500/15 dark:text-rose-400"
                            }`}
                          >
                            <span
                              className={`h-1.5 w-1.5 rounded-full ${
                                provider.isActive
                                  ? "bg-emerald-500"
                                  : "bg-rose-500"
                              }`}
                            />
                            {provider.isActive ? "Active" : "Inactive"}
                          </span>
                        </div>

                        <div className="mt-4">
                          <div className="flex items-center justify-between text-xs">
                            <span className="font-medium text-slate-500 dark:text-slate-400">
                              Quota Usage
                            </span>
                            <span className="font-mono font-semibold text-slate-800 dark:text-slate-200">
                              {provider.quotaUsed}/{provider.monthlyQuota} (
                              {ratio}%)
                            </span>
                          </div>

                          <div className="mt-2 h-2 overflow-hidden rounded-full bg-slate-200/80 dark:bg-white/[0.08]">
                            <motion.div
                              initial={{ width: 0 }}
                              whileInView={{ width: `${ratio}%` }}
                              viewport={{ once: true }}
                              transition={{ duration: 0.7, ease: "easeOut" }}
                              className={`h-full rounded-full bg-gradient-to-r ${barColor}`}
                            />
                          </div>

                          <p className="mt-2 text-xs text-slate-600 dark:text-slate-300">
                            Remaining:{" "}
                            <span className="font-mono font-semibold">
                              {remaining}
                            </span>
                          </p>
                        </div>
                      </div>

                      <div className="mt-4 flex flex-wrap gap-1.5 border-t border-slate-200/70 pt-3 dark:border-white/[0.06]">
                        {provider.services.length > 0 ? (
                          provider.services.map((item, idx) => (
                            <span
                              key={`${provider.id}-svc-${idx}`}
                              className="rounded-md border border-slate-200/80 bg-slate-100/80 px-2 py-0.5 text-[11px] font-medium text-slate-600 dark:border-white/[0.08] dark:bg-white/[0.05] dark:text-slate-300"
                            >
                              {item.service.name}
                            </span>
                          ))
                        ) : (
                          <span className="text-[11px] text-slate-400">
                            No services linked
                          </span>
                        )}
                      </div>
                    </motion.div>
                  </StaggerItem>
                );
              })}
            </StaggerContainer>
          )}
        </section>

        {/* Section 03: Submitted Leads */}
        <section
          id="leads"
          className="scroll-mt-32 border-t border-slate-200/80 pt-10 dark:border-white/[0.08]"
        >
          <FadeIn>
            <div className="mb-5 flex flex-col justify-between gap-2 sm:flex-row sm:items-end">
              <div>
                <span className="font-mono text-[11px] font-semibold uppercase tracking-wider text-blue-600 dark:text-cyan-400">
                  Section 03
                </span>
                <h2 className="mt-0.5 text-xl font-bold tracking-tight text-slate-900 dark:text-white">
                  Submitted Leads
                </h2>
                <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
                  Search, filter, and audit customer lead allocations
                </p>
              </div>
              {hasActiveFilters && (
                <button
                  type="button"
                  onClick={clearFilters}
                  className="inline-flex items-center gap-1.5 self-start rounded-lg px-2.5 py-1 text-xs font-medium text-blue-600 transition hover:bg-blue-500/10 dark:text-cyan-300 dark:hover:bg-cyan-400/10"
                >
                  <X className="h-3.5 w-3.5" />
                  Clear filters
                </button>
              )}
            </div>
          </FadeIn>

          {/* Search & Filter Controls */}
          <div className="mb-4 grid gap-3 md:grid-cols-3">
            <div className="relative">
              <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <input
                value={search}
                onChange={(e) => {
                  setSearch(e.target.value);
                  setPage(1);
                }}
                placeholder="Search name, mobile, city or service..."
                className="w-full rounded-xl border border-slate-200/90 bg-white/90 py-2.5 pl-10 pr-9 text-sm text-slate-900 placeholder:text-slate-400 shadow-sm backdrop-blur-md transition focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/20 dark:border-white/[0.1] dark:bg-[#0b1224]/90 dark:text-white dark:placeholder:text-slate-500 dark:focus:border-cyan-400 dark:focus:ring-cyan-400/20"
              />
              {search && (
                <button
                  type="button"
                  onClick={() => {
                    setSearch("");
                    setPage(1);
                  }}
                  aria-label="Clear search"
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200"
                >
                  <X className="h-4 w-4" />
                </button>
              )}
            </div>

            <div className="relative">
              <Filter className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <select
                value={serviceFilter}
                onChange={(e) => {
                  setServiceFilter(e.target.value);
                  setPage(1);
                }}
                aria-label="Filter by service"
                className="w-full appearance-none rounded-xl border border-slate-200/90 bg-white/90 py-2.5 pl-10 pr-8 text-sm text-slate-900 shadow-sm backdrop-blur-md transition focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/20 dark:border-white/[0.1] dark:bg-[#0b1224]/90 dark:text-white dark:focus:border-cyan-400 dark:focus:ring-cyan-400/20"
              >
                <option value="all">All Services</option>
                {data.services.map((service) => (
                  <option key={service.id} value={String(service.id)}>
                    {service.name}
                  </option>
                ))}
              </select>
            </div>

            <div className="relative">
              <Filter className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <select
                value={statusFilter}
                onChange={(e) => {
                  setStatusFilter(e.target.value);
                  setPage(1);
                }}
                aria-label="Filter by status"
                className="w-full appearance-none rounded-xl border border-slate-200/90 bg-white/90 py-2.5 pl-10 pr-8 text-sm text-slate-900 shadow-sm backdrop-blur-md transition focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/20 dark:border-white/[0.1] dark:bg-[#0b1224]/90 dark:text-white dark:focus:border-cyan-400 dark:focus:ring-cyan-400/20"
              >
                <option value="all">All Statuses</option>
                <option value="ASSIGNED">Assigned</option>
                <option value="PENDING">Pending</option>
              </select>
            </div>
          </div>

          {/* Leads Table */}
          <div className="overflow-hidden rounded-2xl border border-slate-200/90 bg-white/90 shadow-sm backdrop-blur-md dark:border-white/[0.08] dark:bg-[#0b1224]/90">
            <div className="overflow-x-auto">
              <table className="w-full min-w-[680px] text-left text-sm">
                <thead className="border-b border-slate-200/80 bg-slate-50/90 text-xs font-semibold uppercase tracking-wider text-slate-500 dark:border-white/[0.08] dark:bg-white/[0.03] dark:text-slate-400">
                  <tr>
                    <th className="px-4 py-3.5">ID</th>
                    <th className="px-4 py-3.5">Customer</th>
                    <th className="px-4 py-3.5">Service</th>
                    <th className="px-4 py-3.5">Status</th>
                    <th className="px-4 py-3.5">Providers</th>
                  </tr>
                </thead>

                <tbody className="divide-y divide-slate-200/70 dark:divide-white/[0.06]">
                  {paginatedLeads.map((lead) => {
                    const isAssigned = lead.allocationStatus === "ASSIGNED";

                    return (
                      <tr
                        key={lead.id}
                        className="transition-colors hover:bg-slate-50/80 dark:hover:bg-white/[0.025]"
                      >
                        <td className="px-4 py-3.5 font-mono text-xs font-semibold text-slate-500 dark:text-slate-400">
                          #{lead.id}
                        </td>

                        <td className="px-4 py-3.5">
                          <div className="font-semibold text-slate-900 dark:text-white">
                            {lead.customerName}
                          </div>
                          <div className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
                            {lead.mobile} · {lead.city}
                          </div>
                        </td>

                        <td className="px-4 py-3.5">
                          <span className="inline-flex items-center rounded-lg border border-slate-200/80 bg-slate-100/80 px-2.5 py-1 text-xs font-medium text-slate-700 dark:border-white/[0.08] dark:bg-white/[0.05] dark:text-slate-200">
                            {lead.service.name}
                          </span>
                        </td>

                        <td className="px-4 py-3.5">
                          <span
                            className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-semibold ${
                              isAssigned
                                ? "bg-emerald-500/10 text-emerald-700 dark:bg-emerald-500/15 dark:text-emerald-400"
                                : "bg-amber-500/10 text-amber-700 dark:bg-amber-500/15 dark:text-amber-300"
                            }`}
                          >
                            <span
                              className={`h-1.5 w-1.5 rounded-full ${
                                isAssigned ? "bg-emerald-500" : "bg-amber-500"
                              }`}
                            />
                            {lead.allocationStatus}
                          </span>
                          {lead.allocationReason && (
                            <div className="mt-1 text-xs text-rose-600 dark:text-rose-400">
                              {lead.allocationReason}
                            </div>
                          )}
                        </td>

                        <td className="px-4 py-3.5">
                          {lead.assignments.length > 0 ? (
                            <div className="flex flex-wrap gap-1.5">
                              {lead.assignments.map((a, idx) => (
                                <span
                                  key={`${lead.id}-assign-${idx}`}
                                  className="rounded-md border border-blue-500/20 bg-blue-500/10 px-2 py-0.5 font-mono text-xs font-semibold text-blue-700 dark:border-cyan-400/25 dark:bg-cyan-400/10 dark:text-cyan-300"
                                >
                                  {a.provider.code}
                                </span>
                              ))}
                            </div>
                          ) : (
                            <span className="text-xs italic text-slate-400 dark:text-slate-500">
                              None
                            </span>
                          )}
                        </td>
                      </tr>
                    );
                  })}

                  {filteredLeads.length === 0 && (
                    <tr>
                      <td colSpan={5} className="px-4 py-12 text-center">
                        <div className="mx-auto flex max-w-xs flex-col items-center">
                          <div className="flex h-11 w-11 items-center justify-center rounded-full bg-slate-100 text-slate-400 dark:bg-white/[0.06]">
                            <Inbox className="h-5 w-5" />
                          </div>
                          <p className="mt-3 text-sm font-semibold text-slate-800 dark:text-slate-200">
                            No leads found
                          </p>
                          <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                            {hasActiveFilters
                              ? "Try adjusting your search or filter criteria."
                              : "Submitted service requests will appear here."}
                          </p>
                          {hasActiveFilters && (
                            <button
                              type="button"
                              onClick={clearFilters}
                              className="mt-4 rounded-lg bg-blue-600 px-3.5 py-1.5 text-xs font-semibold text-white transition hover:bg-blue-700"
                            >
                              Reset Filters
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>

          {/* Pagination */}
          <div className="mt-4 flex flex-col items-center justify-between gap-3 sm:flex-row">
            <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
              Showing{" "}
              <span className="font-semibold text-slate-800 dark:text-slate-200">
                {filteredLeads.length === 0
                  ? 0
                  : (safePage - 1) * pageSize + 1}
              </span>{" "}
              –{" "}
              <span className="font-semibold text-slate-800 dark:text-slate-200">
                {Math.min(safePage * pageSize, filteredLeads.length)}
              </span>{" "}
              of{" "}
              <span className="font-semibold text-slate-800 dark:text-slate-200">
                {filteredLeads.length}
              </span>{" "}
              leads
            </p>

            <div className="flex items-center gap-2">
              <button
                type="button"
                disabled={safePage === 1}
                onClick={() => setPage((p) => Math.max(1, p - 1))}
                className="inline-flex items-center gap-1 rounded-xl border border-slate-200/90 bg-white/90 px-3.5 py-2 text-xs font-semibold text-slate-700 shadow-sm transition hover:border-blue-500/40 disabled:pointer-events-none disabled:opacity-40 dark:border-white/10 dark:bg-[#0b1224]/90 dark:text-slate-200"
              >
                <ChevronLeft className="h-3.5 w-3.5" />
                Previous
              </button>

              <span className="rounded-xl border border-slate-200/70 bg-slate-100/70 px-3 py-2 font-mono text-xs font-semibold text-slate-700 dark:border-white/[0.08] dark:bg-white/[0.04] dark:text-slate-300">
                {safePage} / {totalPages}
              </span>

              <button
                type="button"
                disabled={safePage >= totalPages}
                onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                className="inline-flex items-center gap-1 rounded-xl border border-slate-200/90 bg-white/90 px-3.5 py-2 text-xs font-semibold text-slate-700 shadow-sm transition hover:border-blue-500/40 disabled:pointer-events-none disabled:opacity-40 dark:border-white/10 dark:bg-[#0b1224]/90 dark:text-slate-200"
              >
                Next
                <ChevronRight className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>
        </section>
      </div>
    </main>
  );
}

function KpiCard({
  title,
  value,
  subtitle,
  icon: Icon,
  accent,
}: {
  title: string;
  value: number;
  subtitle: string;
  icon: React.ComponentType<{ className?: string }>;
  accent: "blue" | "cyan" | "emerald" | "amber";
}) {
  const accentStyles = {
    blue: "bg-blue-500/10 text-blue-600 dark:bg-blue-500/15 dark:text-blue-400",
    cyan: "bg-cyan-500/10 text-cyan-600 dark:bg-cyan-400/15 dark:text-cyan-300",
    emerald:
      "bg-emerald-500/10 text-emerald-600 dark:bg-emerald-500/15 dark:text-emerald-400",
    amber:
      "bg-amber-500/10 text-amber-600 dark:bg-amber-500/15 dark:text-amber-300",
  }[accent];

  const topBarStyles = {
    blue: "from-blue-600 to-blue-400",
    cyan: "from-cyan-500 to-sky-400",
    emerald: "from-emerald-500 to-teal-400",
    amber: "from-amber-500 to-orange-400",
  }[accent];

  return (
    <motion.div
      whileHover={{ y: -2 }}
      transition={{ duration: 0.18 }}
      className="relative overflow-hidden rounded-2xl border border-slate-200/80 bg-white/85 p-5 shadow-sm backdrop-blur-md transition-shadow hover:shadow-md dark:border-white/[0.08] dark:bg-[#0b1224]/85"
    >
      <div
        className={`absolute inset-x-0 top-0 h-[2px] bg-gradient-to-r ${topBarStyles} opacity-80`}
      />
      <div className="flex items-center justify-between">
        <p className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
          {title}
        </p>
        <div
          className={`flex h-9 w-9 items-center justify-center rounded-xl ${accentStyles}`}
        >
          <Icon className="h-4 w-4" />
        </div>
      </div>
      <p className="mt-3 text-3xl font-bold tracking-tight text-slate-900 dark:text-white">
        <AnimatedNumber value={value} />
      </p>
      <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
        {subtitle}
      </p>
    </motion.div>
  );
}

function DashboardSkeleton() {
  return (
    <main className="flex-1 px-4 py-8 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-7xl animate-pulse space-y-8">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div className="space-y-2.5">
            <div className="h-5 w-28 rounded-full bg-slate-200 dark:bg-white/10" />
            <div className="h-8 w-64 rounded-xl bg-slate-200 dark:bg-white/10" />
            <div className="h-4 w-80 rounded-lg bg-slate-200/70 dark:bg-white/5" />
          </div>
          <div className="h-9 w-40 rounded-xl bg-slate-200 dark:bg-white/10" />
        </div>

        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {Array.from({ length: 4 }).map((_, i) => (
            <div
              key={i}
              className="h-32 rounded-2xl border border-slate-200/60 bg-white/70 p-5 dark:border-white/[0.06] dark:bg-[#0b1224]/70"
            />
          ))}
        </div>

        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {Array.from({ length: 4 }).map((_, i) => (
            <div
              key={i}
              className="h-44 rounded-2xl border border-slate-200/60 bg-white/70 p-5 dark:border-white/[0.06] dark:bg-[#0b1224]/70"
            />
          ))}
        </div>

        <div className="h-80 rounded-2xl border border-slate-200/60 bg-white/70 dark:border-white/[0.06] dark:bg-[#0b1224]/70" />
      </div>
    </main>
  );
}
