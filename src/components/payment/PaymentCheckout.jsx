
import React, { useRef, useState } from "react";

import {
  startRazorpayPayment,
} from "../utils/razorpayPayment";

const PaymentCheckout = ({
  selectedPlan,
  billing,
  domain,
  token,
}) => {
  const idempotencyKeyRef = useRef(null);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");

  const handlePayment = async () => {
    if (loading) return;

    if (!idempotencyKeyRef.current) {
      idempotencyKeyRef.current = crypto.randomUUID();
    }

    setLoading(true);
    setMessage("");

    const result = await startRazorpayPayment({
      plan: selectedPlan,
      billing,
      domain,
      token,

      // Reuse the same key for retries of this attempt.
      idempotencyKey: idempotencyKeyRef.current,

      onSuccess: (payment) => {
        idempotencyKeyRef.current = null;
        setMessage("Payment successful!");

        console.log("Verified payment:", payment);

        // Navigate to your success page here.
        // Example: navigate("/dashboard");
      },

      onFailure: (error) => {
        setMessage(error);
      },
    });

    setLoading(false);

    if (!result.success) {
      console.error("Payment error:", result.error);
    }
  };

  return (
    <div>
      <button
        type="button"
        onClick={handlePayment}
        disabled={loading}
      >
        {loading ? "Processing..." : "Pay Now"}
      </button>

      {message && <p>{message}</p>}
    </div>
  );
};

export default PaymentCheckout;
