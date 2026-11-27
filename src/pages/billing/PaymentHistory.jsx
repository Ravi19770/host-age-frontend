
import React, { useCallback, useEffect, useState } from "react";
import axios from "axios";
import { PAYMENT_API } from "../../config/api";

const PaymentHistory = () => {
  const [payments, setPayments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const fetchPayments = useCallback(async () => {
    try {
      setLoading(true);
      setError("");

      const token = localStorage.getItem("token");

      const response = await axios.get(
        `${PAYMENT_API}/api/payment/history`,
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
          withCredentials: true,
        }
      );

      const data = response.data?.payments ?? response.data?.data ?? [];

      setPayments(Array.isArray(data) ? data : []);
    } catch (err) {
      setError(
        err.response?.data?.message ||
        "Unable to load payment history."
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchPayments();
  }, [fetchPayments]);

  const formatDate = (date) => {
    if (!date) return "â€”";

    return new Date(date).toLocaleString("en-IN");
  };

  const formatAmount = (amount, currency = "INR") => {
    return new Intl.NumberFormat("en-IN", {
      style: "currency",
      currency,
    }).format(Number(amount || 0));
  };

  if (loading) {
    return <div className="p-6">Loading payment history...</div>;
  }

  return (
    <div className="p-6 space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">
          Payment History
        </h1>
        <p className="text-slate-500 mt-1">
          View your previous payment transactions.
        </p>
      </div>

      {error && (
        <div className="rounded-lg bg-red-50 text-red-700 p-4">
          {error}
          <button
            onClick={fetchPayments}
            className="ml-3 underline font-semibold"
          >
            Retry
          </button>
        </div>
      )}

      <div className="overflow-x-auto bg-white rounded-xl border">
        <table className="w-full text-sm text-left">
          <thead className="bg-slate-50 text-slate-600">
            <tr>
              <th className="p-4">Transaction ID</th>
              <th className="p-4">Payment Date</th>
              <th className="p-4">Payment Method</th>
              <th className="p-4">Amount</th>
              <th className="p-4">Status</th>
            </tr>
          </thead>

          <tbody>
            {payments.map((payment) => (
              <tr key={payment.id || payment.paymentId} className="border-t">
                <td className="p-4 font-medium">
                  {payment.razorpayPaymentId ||
                    payment.paymentId ||
                    "â€”"}
                </td>

                <td className="p-4">
                  {formatDate(payment.paidAt || payment.createdAt)}
                </td>

                <td className="p-4">
                  {payment.paymentMethod || "â€”"}
                </td>

                <td className="p-4">
                  {formatAmount(payment.amount, payment.currency)}
                </td>

                <td className="p-4">
                  <span className="px-3 py-1 rounded-full bg-slate-100 text-slate-700">
                    {payment.status || "Unknown"}
                  </span>
                </td>
              </tr>
            ))}

            {payments.length === 0 && !error && (
              <tr>
                <td colSpan="5" className="p-8 text-center text-slate-500">
                  No payment transactions found.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default PaymentHistory;

