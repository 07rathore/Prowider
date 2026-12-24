
"use client";

import { useEffect, useState } from "react";

type DashboardData = {
  providers: any[];
  leads: any[];
  services: any[];
};

export default function DashboardPage() {
  const [data, setData] = useState<DashboardData>({
    providers: [],
    leads: [],
    services: [],
  });

  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [serviceFilter, setServiceFilter] = useState("all");
  const [statusFilter, setStatusFilter] = useState("all");
  const [page, setPage] = useState(1);

  const pageSize = 10;

  async function loadDashboard() {
    try {
      const response = await fetch("/api/dashboard", {
        cache: "no-store",
      });

      const result = await response.json();

      if (result.success) {
        setData(result);
      }
    } catch (error) {
      console.error(error);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadDashboard();

    const interval = setInterval(loadDashboard, 10000);
    return () => clearInterval(interval);
  }, []);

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
      serviceFilter === "all" ||
      String(lead.serviceId) === serviceFilter;

    const matchesStatus =
      statusFilter === "all" ||
      lead.allocationStatus === statusFilter;

    return matchesSearch && matchesService && matchesStatus;
  });

  const totalPages = Math.max(
    1,
    Math.ceil(filteredLeads.length / pageSize)
  );

  const paginatedLeads = filteredLeads.slice(
    (page - 1) * pageSize,
    page * pageSize
  );

  if (loading) {
    return <main className="p-10">Loading dashboard...</main>;
  }

  return (
    <main className="min-h-screen bg-slate-100 p-6">
      <div className="mx-auto max-w-7xl">
        <h1 className="text-3xl font-bold">Prowider Dashboard</h1>
        <p className="mt-1 text-slate-600">
          Provider and lead management overview
        </p>

        <section className="mt-8 grid gap-4 sm:grid-cols-3">
          <Stat title="Total Providers" value={data.providers.length} />
          <Stat title="Total Leads" value={data.leads.length} />
          <Stat
            title="Pending Leads"
            value={data.leads.filter(
              (lead) => lead.allocationStatus === "PENDING"
            ).length}
          />
        </section>

        <h2 className="mb-4 mt-10 text-xl font-bold">Providers</h2>

        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {data.providers.map((provider) => (
            <div key={provider.id} className="rounded-xl bg-white p-5 shadow-sm">
              <div className="flex justify-between">
                <h3 className="font-bold">{provider.code}</h3>
                <span className={provider.isActive ? "text-green-600" : "text-red-600"}>
                  {provider.isActive ? "Active" : "Inactive"}
                </span>
              </div>

              <p className="mt-3 text-sm text-slate-600">
                Quota: {provider.quotaUsed}/{provider.monthlyQuota}
              </p>

              <div className="mt-2 h-2 rounded bg-slate-200">
                <div
                  className="h-2 rounded bg-blue-600"
                  style={{
                    width: `${Math.min(
                      100,
                      (provider.quotaUsed / provider.monthlyQuota) * 100
                    )}%`,
                  }}
                />
              </div>

              <p className="mt-2 text-sm">
                Remaining: {provider.monthlyQuota - provider.quotaUsed}
              </p>

              <p className="mt-2 text-xs text-slate-500">
                Services: {provider.services
                  .map((item: any) => item.service.name)
                  .join(", ")}
              </p>
            </div>
          ))}
        </div>

        <section className="mt-10">
          <h2 className="mb-4 text-xl font-bold">Submitted Leads</h2>

          <div className="mb-4 grid gap-3 md:grid-cols-3">
            <input
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                setPage(1);
              }}
              placeholder="Search name, mobile, city or service..."
              className="rounded-lg border bg-white p-3"
            />

            <select
              value={serviceFilter}
              onChange={(e) => {
                setServiceFilter(e.target.value);
                setPage(1);
              }}
              className="rounded-lg border bg-white p-3"
            >
              <option value="all">All Services</option>
              {data.services.map((service) => (
                <option key={service.id} value={String(service.id)}>
                  {service.name}
                </option>
              ))}
            </select>

            <select
              value={statusFilter}
              onChange={(e) => {
                setStatusFilter(e.target.value);
                setPage(1);
              }}
              className="rounded-lg border bg-white p-3"
            >
              <option value="all">All Statuses</option>
              <option value="ASSIGNED">Assigned</option>
              <option value="PENDING">Pending</option>
            </select>
          </div>

          <div className="overflow-x-auto rounded-xl bg-white shadow-sm">
            <table className="w-full text-left text-sm">
              <thead className="bg-slate-200">
                <tr>
                  <th className="p-3">ID</th>
                  <th className="p-3">Customer</th>
                  <th className="p-3">Service</th>
                  <th className="p-3">Status</th>
                  <th className="p-3">Providers</th>
                </tr>
              </thead>

              <tbody>
                {paginatedLeads.map((lead) => (
                  <tr key={lead.id} className="border-t">
                    <td className="p-3">{lead.id}</td>
                    <td className="p-3">
                      {lead.customerName}
                      <div className="text-xs text-slate-500">
                        {lead.mobile} · {lead.city}
                      </div>
                    </td>
                    <td className="p-3">{lead.service.name}</td>
                    <td className="p-3">
                      {lead.allocationStatus}
                      {lead.allocationReason && (
                        <div className="text-xs text-red-600">
                          {lead.allocationReason}
                        </div>
                      )}
                    </td>
                    <td className="p-3">
                      {lead.assignments
                        .map((a: any) => a.provider.code)
                        .join(", ") || "None"}
                    </td>
                  </tr>
                ))}

                {filteredLeads.length === 0 && (
                  <tr>
                    <td colSpan={5} className="p-5 text-center">
                      No leads found.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>

          <div className="mt-4 flex items-center justify-between">
            <p className="text-sm text-slate-600">
              Showing {filteredLeads.length === 0 ? 0 : (page - 1) * pageSize + 1}
              {" "}– {Math.min(page * pageSize, filteredLeads.length)}
              {" "}of {filteredLeads.length} leads
            </p>

            <div className="flex gap-2">
              <button
                disabled={page === 1}
                onClick={() => setPage((p) => p - 1)}
                className="rounded-lg border bg-white px-4 py-2 disabled:opacity-40"
              >
                Previous
              </button>

              <span className="px-2 py-2 text-sm">
                {page} / {totalPages}
              </span>

              <button
                disabled={page >= totalPages}
                onClick={() => setPage((p) => p + 1)}
                className="rounded-lg border bg-white px-4 py-2 disabled:opacity-40"
              >
                Next
              </button>
            </div>
          </div>
        </section>
      </div>
    </main>
  );
}

function Stat({ title, value }: { title: string; value: number }) {
  return (
    <div className="rounded-xl bg-white p-5 shadow-sm">
      <p className="text-sm text-slate-500">{title}</p>
      <p className="mt-2 text-3xl font-bold">{value}</p>
    </div>
  );
}
