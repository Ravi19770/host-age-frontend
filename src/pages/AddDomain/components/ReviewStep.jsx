import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Globe, ArrowRight } from "lucide-react";

import {
  normalizeDomain,
  validateDomain,
} from "../utils/domainValidation";

const API_URL = process.env.REACT_APP_API_URL;

export default function DomainStep({
  domain,
  setDomain,
  error,
  setError,
  onNext,
}) {
  const navigate = useNavigate();
  const [checkingPlan, setCheckingPlan] = useState(false);

  const handleContinue = async () => {
    if (checkingPlan) return;

    const normalized = normalizeDomain(domain);
    const validationError = validateDomain(normalized);

    if (validationError) {
      setError(validationError);
      return;
    }

    setError("");
    setCheckingPlan(true);

    try {
      const token = localStorage.getItem("token");

      if (!token) {
        setError("Please log in to continue.");
        return;
      }

      // Verify subscription with the authenticated backend.
      const response = await fetch(
        `${API_URL}/api/subscription/status`,
        {
          method: "GET",
          headers: {
            Authorization: `Bearer ${token}`,
            "Content-Type": "application/json",
          },
        }
      );

      if (!response.ok) {
        throw new Error("Unable to verify your subscription.");
      }

      const result = await response.json();

      // These fields must match your backend response.
      const isPaidAndActive =
        result.status === "active" &&
        result.paymentStatus === "paid";

      if (!isPaidAndActive) {
        navigate("/domain/billing", {
          state: {
            domain: normalized,
            returnTo: "/dashboard/add-domain",
          },
        });
        return;
      }

      setDomain(normalized);
      onNext(normalized);
    } catch (err) {
      console.error("Subscription verification failed:", err);
      setError(
        "Unable to verify your plan. Please try again."
      );
    } finally {
      setCheckingPlan(false);
    }
  };

  return (
    <div>
      <div className="mb-8">
        <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-blue-50 text-blue-600 dark:bg-blue-950/40">
          <Globe size={28} />
        </div>

        <h2 className="text-2xl font-bold text-slate-900 dark:text-white">
          Add your domain
        </h2>

        <p className="mt-2 text-slate-500 dark:text-slate-400">
          Enter a domain you already own and
          connect it with Host-Age.
        </p>
      </div>

      <div>
        <label className="mb-2 block text-sm font-semibold text-slate-700 dark:text-slate-200">
          Domain name
        </label>

        <div
          className={`flex items-center rounded-xl border bg-white dark:bg-slate-950 ${
            error
              ? "border-red-500"
              : "border-slate-300 dark:border-slate-700"
          }`}
        >
          <span className="pl-4 text-slate-400">
            https://
          </span>

          <input
            type="text"
            value={domain}
            disabled={checkingPlan}
            onChange={(e) => {
              setDomain(e.target.value);
              if (error) setError("");
            }}
            onKeyDown={(e) => {
              if (e.key === "Enter") {
                handleContinue();
              }
            }}
            placeholder="example.com"
            className="w-full bg-transparent px-3 py-4 text-slate-900 outline-none disabled:opacity-60 dark:text-white"
          />
        </div>

        {error && (
          <p className="mt-2 text-sm text-red-600">
            {error}
          </p>
        )}

        <p className="mt-3 text-xs text-slate-500">
          Example: example.com, mybusiness.in
        </p>
      </div>

      <button
        type="button"
        onClick={handleContinue}
        disabled={checkingPlan}
        className="mt-8 flex w-full items-center justify-center gap-2 rounded-xl bg-blue-600 px-5 py-3.5 font-semibold text-white transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-60"
      >
        {checkingPlan ? "Checking plan..." : "Continue"}
        {!checkingPlan && <ArrowRight size={18} />}
      </button>
    </div>
  );
}