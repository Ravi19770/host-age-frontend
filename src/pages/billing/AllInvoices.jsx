
import React, { useCallback, useEffect, useState } from "react";
import axios from "axios";
import { PAYMENT_API } from "../../config/api";

const AllInvoices = () => {
  const [invoices, setInvoices] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [downloadingId, setDownloadingId] = useState(null);

  const fetchInvoices = useCallback(async () => {
    try {
      setLoading(true);
      setError("");

      const token = localStorage.getItem("token");

      const response = await axios.get(
        `${PAYMENT_API}/api/invoices`,
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
          withCredentials: true,
        }
      );

      const data = response.data?.invoices ?? response.data?.data ?? [];

      setInvoices(Array.isArray(data) ? data : []);
    } catch (err) {
      setError(
        err.response?.data?.message ||
        "Unable to load invoices. Please try again."
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchInvoices();
  }, [fetchInvoices]);

  const downloadInvoice = async (invoice) => {
    try {
      setDownloadingId(invoice.id);

      const token = localStorage.getItem("token");

      const response = await axios.get(
        `${PAYMENT_API}/api/invoices/${invoice.id}/download`,
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
          withCredentials: true,
          responseType: "blob",
        }
      );

      const blob = new Blob([response.data], {
        type: response.headers["content-type"] || "application/pdf",
      });

      const url = window.URL.createObjectURL(blob);
      const link = document.createElement("a");

      link.href = url;
      link.download = `${invoice.invoiceNumber || invoice.id}.pdf`;

      document.body.appendChild(link);
      link.click();
      link.remove();

      window.URL.revokeObjectURL(url);
    } catch (err) {
      alert(
        err.response?.data?.message ||
        "Invoice download failed. Please try again."
      );
    } finally {
      setDownloadingId(null);
    }
  };

  const formatDate = (date) => {
    if (!date) return "â€”";

    return new Date(date).toLocaleDateString("en-IN");
  };

  const formatAmount = (amount, currency = "INR") => {
    return new Intl.NumberFormat("en-IN", {
      style: "currency",
      currency,
    }).format(Number(amount || 0));
  };

  if (loading) {
    return <div className="p-6">Loading invoices...</div>;
  }

  return (
    <div className="p-6 space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">
          All Invoices
        </h1>
        <p className="text-slate-500 mt-1">
          View and download your billing invoices.
        </p>
      </div>

      {error && (
        <div className="rounded-lg bg-red-50 text-red-700 p-4">
          {error}
          <button
            onClick={fetchInvoices}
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
              <th className="p-4">Invoice Number</th>
              <th className="p-4">Invoice Date</th>
              <th className="p-4">Domain Name</th>
              <th className="p-4">Amount</th>
              <th className="p-4">Payment Status</th>
              <th className="p-4">Download</th>
            </tr>
          </thead>

          <tbody>
            {invoices.map((invoice) => (
              <tr key={invoice.id} className="border-t">
                <td className="p-4 font-medium">
                  {invoice.invoiceNumber || "â€”"}
                </td>

                <td className="p-4">
                  {formatDate(invoice.issuedAt || invoice.createdAt)}
                </td>

                <td className="p-4">
                  {invoice.domain || invoice.domainName || "â€”"}
                </td>

                <td className="p-4">
                  {formatAmount(invoice.total ?? invoice.amount, invoice.currency)}
                </td>

                <td className="p-4">
                  <span className="px-3 py-1 rounded-full bg-slate-100 text-slate-700">
                    {invoice.status || "Unknown"}
                  </span>
                </td>

                <td className="p-4">
                  <button
                    onClick={() => downloadInvoice(invoice)}
                    disabled={downloadingId === invoice.id}
                    className="text-blue-600 hover:underline disabled:opacity-50"
                  >
                    {downloadingId === invoice.id
                      ? "Downloading..."
                      : "Download PDF"}
                  </button>
                </td>
              </tr>
            ))}

            {invoices.length === 0 && !error && (
              <tr>
                <td colSpan="6" className="p-8 text-center text-slate-500">
                  No invoices found.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default AllInvoices;

