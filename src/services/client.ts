import axios from "axios";

const baseURL = (import.meta.env.VITE_API_BASE_URL || "/")
  .trim()
  .replace(/\/+$/, "")
  .replace(/\/api(?:\/v1)?$/, "");
// The local Vite proxy keeps FastAPI requests on the same origin in development.
export const api = axios.create({
  baseURL: import.meta.env.DEV ? "/" : baseURL || "/",
  timeout: 12000,
  validateStatus: () => true,
});
