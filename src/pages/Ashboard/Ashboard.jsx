
import React, { useCallback, useEffect, useMemo, useState } from "react";
import {
  Activity,
  ArrowUpRight,
  CheckCircle2,
  Clock3,
  CreditCard,
  Globe2,
  Mail,
  Plus,
  RefreshCw,
  Users,
} from "lucide-react";

import AshboardLayout from "../../components/ui/ashboard/AshboardLayout";
import api from "../../api/axios";
import { Link } from "react-router-dom";

// Safely extract arrays from backend API responses.
const extractArray = (response, possibleKeys = []) => {
  const payload = response?.data;

  if (Array.isArray(payload)) {
    return payload;
  }

  if (Array.isArray(payload?.data)) {
    return payload.data;
  }

  for (const key of possibleKeys) {
    if (Array.isArray(payload?.[key])) {
      return payload[key];
    }

    if (Array.isArray(payload?.data?.[key])) {
      return payload.data[key];
    }
  }

  return [];
};

const MetricCard = ({ icon: Icon, title, value, detail, tone }) => {
  const toneClass = {
    blue: "bg-blue-50 text-blue-600 dark:bg-blue-500/10 dark:text-blue-400",
    green: "bg-emerald-50 text-emerald-600 dark:bg-emerald-500/10 dark:text-emerald-400",
    violet: "bg-violet-50 text-violet-600 dark:bg-violet-500/10 dark:text-violet-400",
    amber: "bg-amber-50 text-amber-600 dark:bg-amber-500/10 dark:text-amber-400",
  }[tone];

  return (
    <div className="ha-surface rounded-2xl p-5">
      <div
        className={`flex h-11 w-11 items-center justify-center rounded-xl ${toneClass}`}
      >
        <Icon size={21} />
      </div>

      <p className="mt-5 text-sm font-medium text-slate-500 dark:text-slate-400">
        {title}
      </p>

      <p className="mt-1 text-3xl font-bold tracking-tight text-slate-950 dark:text-white">
        {value}
      </p>

      <p className="mt-1 text-xs text-slate-500">{detail}</p>
    </div>
  );
};

export default function Ashboard() {
  const [domains, setDomains] = useState([]);
  const [emailPages, setEmailPages] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // Load actual records from the live backend.
  const load = useCallback(async () => {
    try {
      setLoading(true);
      setError("");

      const [domainsRes, pagesRes] = await Promise.all([
        api.get("/api/domains"),
        api.get("/api/email-pages"),
      ]);

      // Check backend success status.
      if (domainsRes.data?.success === false) {
        throw new Error(
          domainsRes.data?.message || "Unable to fetch domains."
        );
      }

      if (pagesRes.data?.success === false) {
        throw new Error(
          pagesRes.data?.message || "Unable to fetch email pages."
        );
      }

      const domainRecords = extractArray(domainsRes, [
        "domains",
        "results",
      ]);

      const emailRecords = extractArray(pagesRes, [
        "emailPages",
        "pages",
        "results",
      ]);

      setDomains(domainRecords);
      setEmailPages(emailRecords);

      console.log("HOST-AGE DASHBOARD DATA:", {
        domains: domainRecords,
        emailPages: emailRecords,
      });
    } catch (err) {
      console.error(
        "Host-Age dashboard API error:",
        err?.response?.data || err?.message
      );

      setError(
        err?.response?.data?.message ||
        err?.message ||
        "Unable to connect to Host-Age backend."
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  // Calculate verified domains.
  const verified = useMemo(() => {
    return domains.filter((domain) => {
      return (
        String(domain?.status || "").toLowerCase() === "verified" ||
        domain?.verified === true
      );
    }).length;
  }, [domains]);

  return (
    <AshboardLayout>
      {/* Header */}
      <div className="mb-8 flex flex-col justify-between gap-5 sm:flex-row sm:items-end">
        <div>
          <div className="mb-2 inline-flex items-center gap-2 rounded-full bg-blue-50 px-3 py-1 text-xs font-semibold text-blue-700 dark:bg-blue-500/10 dark:text-blue-400">
            <Activity size={13} />
            Live operations
          </div>

          <h1 className="text-3xl font-bold tracking-tight text-slate-950 dark:text-white sm:text-4xl">
            Overview
          </h1>

          <p className="mt-2 text-sm text-slate-500 dark:text-slate-400">
            A real-time operational overview of your Host-Age account.
          </p>
        </div>

        <div className="flex gap-2">
          <button
            onClick={load}
            disabled={loading}
            className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 shadow-sm hover:bg-slate-50 disabled:opacity-60 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200"
          >
            <RefreshCw
              size={16}
              className={loading ? "animate-spin" : ""}
            />
            Refresh
          </button>

          <Link
            to="/dashboard/add-domain"
            className="inline-flex items-center gap-2 rounded-xl bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white shadow-lg shadow-blue-600/20 hover:bg-blue-700"
          >
            <Plus size={16} />
            Add domain
          </Link>
        </div>
      </div>

      {/* API Error */}
      {error && (
        <div className="mb-5 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700 dark:border-red-500/30 dark:bg-red-500/10 dark:text-red-400">
          <p className="font-semibold">Dashboard API error</p>
          <p className="mt-1">{error}</p>
          <button
            onClick={load}
            className="mt-2 font-semibold underline"
          >
            Try again
          </button>
        </div>
      )}

      {/* Metrics */}
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <MetricCard
          icon={Users}
          title="Customers"
          value="—"
          detail="Customer analytics not connected"
          tone="blue"
        />

        <MetricCard
          icon={Globe2}
          title="Domains"
          value={loading ? "—" : domains.length}
          detail={`${verified} verified`}
          tone="green"
        />

        <MetricCard
          icon={Mail}
          title="Email pages"
          value={loading ? "—" : emailPages.length}
          detail="Records from your backend"
          tone="violet"
        />

        <MetricCard
          icon={CreditCard}
          title="Revenue"
          value="—"
          detail="Billing analytics not connected"
          tone="amber"
        />
      </div>

      {/* Main dashboard */}
      <div className="mt-6 grid gap-6 xl:grid-cols-[1.45fr_1fr]">

        {/* Domain Operations */}
        <section className="ha-surface overflow-hidden rounded-2xl">
          <div className="flex items-center justify-between border-b border-slate-100 px-5 py-4 dark:border-slate-800">
            <div>
              <h2 className="font-semibold text-slate-950 dark:text-white">
                Domain operations
              </h2>

              <p className="mt-0.5 text-xs text-slate-500">
                Domain records from your Host-Age backend
              </p>
            </div>

            <Globe2 size={18} className="text-slate-400" />
          </div>

          {loading && domains.length === 0 ? (
            <div className="px-5 py-12 text-center">
              <RefreshCw
                className="mx-auto animate-spin text-blue-500"
                size={28}
              />
              <p className="mt-3 text-sm text-slate-500">
                Loading domain records...
              </p>
            </div>
          ) : domains.length > 0 ? (
            <div className="divide-y divide-slate-100 dark:divide-slate-800">
              {domains.slice(0, 8).map((domain, index) => {
                const status = String(
                  domain?.status || "pending"
                ).toLowerCase();

                const ok =
                  status === "verified" || domain?.verified === true;

                return (
                  <div
                    key={domain?.id || domain?.domain || index}
                    className="flex items-center justify-between gap-4 px-5 py-4"
                  >
                    <div className="flex min-w-0 items-center gap-3">
                      <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-slate-100 text-slate-500 dark:bg-slate-800 dark:text-slate-300">
                        <Globe2 size={17} />
                      </div>

                      <div className="min-w-0">
                        <p className="truncate text-sm font-semibold text-slate-900 dark:text-white">
                          {domain?.domain || "Domain"}
                        </p>

                        <p className="text-xs text-slate-500">
                          ID: {domain?.id || "—"}
                        </p>
                      </div>
                    </div>

                    <span
                      className={`shrink-0 rounded-full px-2.5 py-1 text-xs font-semibold ${
                        ok
                          ? "bg-emerald-50 text-emerald-700 dark:bg-emerald-500/10 dark:text-emerald-400"
                          : "bg-amber-50 text-amber-700 dark:bg-amber-500/10 dark:text-amber-400"
                      }`}
                    >
                      {status}
                    </span>
                  </div>
                );
              })}
            </div>
          ) : (
            <div className="px-5 py-12 text-center">
              <Clock3
                className="mx-auto text-slate-300"
                size={32}
              />

              <p className="mt-3 font-semibold text-slate-800 dark:text-white">
                No domain records
              </p>

              <p className="mt-1 text-sm text-slate-500">
                Add your first domain to get started.
              </p>

              <Link
                to="/dashboard/add-domain"
                className="mt-4 inline-flex items-center gap-2 rounded-lg bg-blue-600 px-4 py-2 text-sm font-semibold text-white hover:bg-blue-700"
              >
                <Plus size={15} />
                Add domain
              </Link>
            </div>
          )}
        </section>

        {/* Admin Shortcuts */}
        <section className="ha-surface rounded-2xl p-5">
          <h2 className="font-semibold text-slate-950 dark:text-white">
            Admin shortcuts
          </h2>

          <p className="mt-1 text-xs text-slate-500">
            Quick access to Host-Age operational areas.
          </p>

          <div className="mt-5 space-y-2">
            {[
              ["Customer dashboard", "/dashboard", Users],
              ["Domains & onboarding", "/dashboard/add-domain", Globe2],
              ["Billing & payments", "/billing", CreditCard],
              ["Support tickets", "/tickets", Mail],
            ].map(([label, path, Icon]) => (
              <Link
                key={path}
                to={path}
                className="group flex items-center justify-between rounded-xl border border-slate-200 p-3 transition hover:border-blue-300 hover:bg-blue-50/50 dark:border-slate-700 dark:hover:border-blue-500/40 dark:hover:bg-blue-500/5"
              >
                <span className="flex items-center gap-3 text-sm font-semibold text-slate-700 dark:text-slate-200">
                  <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-slate-100 text-slate-500 dark:bg-slate-800 dark:text-slate-300">
                    <Icon size={17} />
                  </span>

                  {label}
                </span>

                <ArrowUpRight
                  size={17}
                  className="text-slate-400 transition group-hover:text-blue-600"
                />
              </Link>
            ))}
          </div>

          <div className="mt-5 rounded-xl bg-emerald-50 p-4 dark:bg-emerald-500/10">
            <div className="flex gap-3">
              <CheckCircle2
                className="mt-0.5 shrink-0 text-emerald-600 dark:text-emerald-400"
                size={18}
              />

              <div>
                <p className="text-sm font-semibold text-emerald-900 dark:text-emerald-300">
                  Backend integration
                </p>

                <p className="mt-1 text-xs leading-5 text-emerald-800/80 dark:text-emerald-300/70">
                  Domain and email-page statistics are loaded from your live
                  authenticated API.
                </p>
              </div>
            </div>
          </div>
        </section>
      </div>
    </AshboardLayout>
  );
}
