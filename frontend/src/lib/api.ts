import axios from "axios";

const baseURL =
  process.env.NEXT_PUBLIC_API_URL ?? "http://127.0.0.1:8000/api/v1";

export const api = axios.create({
  baseURL,
  headers: {
    "Content-Type": "application/json",
  },
});

// Access tokens last 60 minutes: renew once and replay the failed request.
let refreshing: Promise<string> | null = null;

async function renewAccessToken(): Promise<string> {
  const res = await axios.post(`${baseURL}/auth/refresh/`, {
    refresh: localStorage.getItem("refresh_token"),
  });
  localStorage.setItem("access_token", res.data.access);
  if (res.data.refresh) {
    localStorage.setItem("refresh_token", res.data.refresh);
  }
  return res.data.access;
}

api.interceptors.response.use(undefined, async (error) => {
  const request = error.config;
  if (
    error.response?.status !== 401 ||
    !request?.headers?.Authorization ||
    request._retried ||
    !localStorage.getItem("refresh_token")
  ) {
    throw error;
  }
  request._retried = true;
  refreshing ??= renewAccessToken().finally(() => {
    refreshing = null;
  });
  let access: string;
  try {
    access = await refreshing;
  } catch {
    throw error; // pages already send the person to login on a 401
  }
  request.headers.Authorization = `Bearer ${access}`;
  return api(request);
});
