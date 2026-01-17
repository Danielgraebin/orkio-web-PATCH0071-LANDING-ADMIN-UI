export function apiBase() {
  return (window.__ORKIO_ENV__?.VITE_API_BASE_URL || import.meta.env.VITE_API_BASE_URL || "").replace(/\/$/, "");
}

export function headers({ token, org, extra = {} }) {
  const h = { "X-Org-Slug": org || "public", ...extra };
  if (token) h["Authorization"] = "Bearer " + token;
  return h;
}

export async function apiFetch(path, { method = "GET", token, org, body, jsonBody = true } = {}) {
  const extraHeaders = {};
  if (jsonBody) extraHeaders["Content-Type"] = "application/json";
  const opts = { method, headers: headers({ token, org, extra: extraHeaders }) };
  if (body) opts.body = jsonBody ? JSON.stringify(body) : body;
  const res = await fetch(apiBase() + path, opts);
  const request_id = res.headers.get("x-request-id") || "";
  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    const e = new Error(err.detail || res.statusText);
    e.request_id = request_id;
    throw e;
  }
  const data = await res.json();
  return { data, request_id };
}

export async function uploadFile(file, { token, org }) {
  const form = new FormData();
  form.append("file", file);
  const res = await fetch(apiBase() + "/api/files/upload", {
    method: "POST",
    headers: headers({ token, org }),
    body: form,
  });
  const request_id = res.headers.get("x-request-id") || "";
  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    const e = new Error(err.detail || res.statusText);
    e.request_id = request_id;
    throw e;
  }
  const data = await res.json();
  return { data, request_id };
}

export async function chat({ thread_id, message, top_k, token, org }) {
  return apiFetch("/api/chat", {
    method: "POST",
    token,
    org,
    body: { thread_id, message, top_k },
  });
}
