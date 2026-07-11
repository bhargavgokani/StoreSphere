import axios from "axios";

const normalizeApiBaseUrl = (value) => {
  const trimmed = (value || "http://localhost:5000/api").trim();
  const withoutTrailingSlash = trimmed.replace(/\/+$/, "");

  if (/\/api$/i.test(withoutTrailingSlash)) {
    return withoutTrailingSlash;
  }

  return `${withoutTrailingSlash}/api`;
};

const api = axios.create({
  baseURL: normalizeApiBaseUrl(process.env.NEXT_PUBLIC_API_URL),
  withCredentials: true,
});

export default api;
