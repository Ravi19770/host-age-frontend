
import React, { useCallback, useEffect, useState } from "react";
import axios from "axios";
import { PAYMENT_API } from "../../config/api";

const PendingPayments = () => {
  const [pendingPayments, setPendingPayments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const fetchPendingPayments = useCallback(async () => {
    try {
      setLoading(true);
      setError("");

      const token = localStorage.getItem("token");

      const response = await axios.get(
        `${PAYMENT_API}/api/payment/pending`,
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
          withCredentials: true,
        }
      );

      const data =
        response.data?.payments ??
        response.data?.data ??
        [];

      setPendingPayments(Array.isArray(data) ? data : []);
    } catch (err) {
      setError(
        err.response?.data?.message ||
        "Unable to load pending payments."
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchPendingPayments();
  }, [fetchPendingPayments]);

  const formatAmount = (amount, currency = "INR") => {
    return new Intl.NumberFormat("en-IN", {
      style: "currency",
      currency,
    }).format(Number(amount || 0));
  };

  const payNow = (payment) => {
    // Payment checkout integration will be connected
    // after verifying your existing PaymentCheckout component.
    window.location.href = `/billing?paymentId=${encodeURIComponent(
      payment.paymentId || payment.id
    )}`;
  };

  if (loading) {
    return <div className="p-6">Loading pending payments...</div>;
  }

  return (
    <div className="p-6 space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">
          Pending Payments
        </h1>
        <p className="text-slate-500 mt-1">
          Review outstanding payments.
        </p>
      </div>

      {error && (
        <div className="rounded-lg bg-red-50 text-red-700 p-4">
          {error}
          <button
            onClick={fetchPendingPayments}
            className="ml-3 underline font-semibold"
          >
            Retry
          </button>
        </div>
      )}

      <div className="grid gap-4">
        {pendingPayments.map((payment) => (
          <div
            key={payment.id || payment.paymentId}
            className="bg-white border rounded-xl p-5 flex flex-col md:flex-row md:items-center md:justify-between gap-4"
          >
            <div>
              <h2 className="font-semibold text-slate-900">
                {payment.invoiceNumber ||
                  payment.paymentId ||
                  "Pending Invoice"}
              </h2>

              <p className="text-sm text-slate-500 mt-1">
                Domain: {payment.domain || payment.domainName || "â€”"}
              </p>

              <p className="text-sm text-slate-500 mt-1">
                Invoice: {payment.invoiceNumber || "â€”"}
              </p>
            </div>

            <div>
              <p className="text-xs text-slate-500">Amount Due</p>
              <p className="text-xl font-bold text-slate-900">
                {formatAmount(
                  payment.amountDue ?? payment.amount,
                  payment.currency
                )}
              </p>
            </div>

            <button
              onClick={() => payNow(payment)}
              className="bg-blue-600 hover:bg-blue-700 text-white px-5 py-2.5 rounded-lg font-semibold"
            >
              Pay Now
            </button>
          </div>
        ))}

        {pendingPayments.length === 0 && !error && (
          <div className="bg-white border rounded-xl p-10 text-center text-slate-500">
            You have no pending payments.
          </div>
        )}
      </div>
    </div>
  );
};

export default PendingPayments;

