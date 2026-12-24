
"use client";

import { useState } from "react";

export default function RequestServicePage() {
  const [form, setForm] = useState({
    customerName: "",
    mobile: "",
    city: "",
    serviceId: "1",
    description: "",
  });

  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);

  function handleChange(
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>
  ) {
    setForm({ ...form, [e.target.name]: e.target.value });
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setMessage("");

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

      setMessage(
        response.ok
          ? `${result.message}. Reference ID: ${result.leadId}`
          : result.message || "Submission failed"
      );

      if (response.ok) {
        setForm({
          customerName: "",
          mobile: "",
          city: "",
          serviceId: "1",
          description: "",
        });
      }
    } catch {
      setMessage("Unable to connect to server. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="min-h-screen bg-slate-50 px-4 py-12">
      <div className="mx-auto max-w-xl rounded-2xl bg-white p-8 shadow-sm">
        <h1 className="text-3xl font-bold text-slate-900">
          Request a Service
        </h1>
        <p className="mt-2 text-slate-600">
          Submit your details. Our system will automatically connect
          your request with available providers.
        </p>

        <form onSubmit={handleSubmit} className="mt-8 space-y-5">
          <div>
            <label className="mb-1 block font-medium">Full Name</label>
            <input
              required
              name="customerName"
              value={form.customerName}
              onChange={handleChange}
              className="w-full rounded-lg border p-3"
              placeholder="Your name"
            />
          </div>

          <div>
            <label className="mb-1 block font-medium">Mobile Number</label>
            <input
              required
              name="mobile"
              value={form.mobile}
              onChange={handleChange}
              className="w-full rounded-lg border p-3"
              placeholder="10-digit mobile number"
            />
          </div>

          <div>
            <label className="mb-1 block font-medium">City</label>
            <input
              required
              name="city"
              value={form.city}
              onChange={handleChange}
              className="w-full rounded-lg border p-3"
              placeholder="Your city"
            />
          </div>

          <div>
            <label className="mb-1 block font-medium">Service Type</label>
            <select
              name="serviceId"
              value={form.serviceId}
              onChange={handleChange}
              className="w-full rounded-lg border p-3"
            >
              <option value="1">Service 1</option>
              <option value="2">Service 2</option>
              <option value="3">Service 3</option>
            </select>
          </div>

          <div>
            <label className="mb-1 block font-medium">Description</label>
            <textarea
              required
              name="description"
              value={form.description}
              onChange={handleChange}
              className="w-full rounded-lg border p-3"
              rows={4}
              placeholder="Describe what you need..."
            />
          </div>

          <button
            disabled={loading}
            className="w-full rounded-lg bg-blue-700 p-3 font-semibold text-white hover:bg-blue-800 disabled:opacity-50"
          >
            {loading ? "Submitting..." : "Submit Request"}
          </button>
        </form>

        {message && (
          <p className="mt-5 rounded-lg bg-slate-100 p-4 text-sm text-slate-800">
            {message}
          </p>
        )}
      </div>
    </main>
  );
}
