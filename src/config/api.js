
const isProduction = process.env.NODE_ENV === "production";

const API_URL = isProduction
  ? "https://api.host-age.in"
  : "http://localhost:5200";

export default API_URL;

export const PAYMENT_API = isProduction
  ? "https://payment-api.host-age.in"
  : "http://localhost:5001";
