import { Config } from "@/config";
import { store } from "@/store"; // your redux store
import { logoutThunk, refreshAccess } from "@/store/authSlice";

const API_BASE = Config.apiBaseUrl;

export async function apiFetch(path: string, options: RequestInit = {}) {
  const state = store.getState();
  let access = state.auth.access;

  const headers = new Headers((options.headers as HeadersInit) || {});
  if (access) headers.set("Authorization", `Bearer ${access}`);

  if (!(options.body instanceof FormData)) {
    headers.set(
      "Content-Type",
      headers.get("Content-Type") ?? "application/json",
    );
  }

  headers.set("ngrok-skip-browser-warning", "true");

  const res = await fetch(`${API_BASE}${path}`, { ...options, headers });

  // if 401 / token expired, try refresh
  if (res.status === 401) {
    const refresh = state.auth.refresh;
    if (!refresh) {
      // no refresh token -> force logout
      await store.dispatch(logoutThunk({}));
      throw new Error("Not authenticated");
    }

    // attempt refresh
    const result = await store.dispatch(refreshAccess({ refresh }));
    if (refreshAccess.rejected.match(result)) {
      // refresh failed: logout
      await store.dispatch(logoutThunk({ refresh }));
      throw new Error("Session expired");
    } else {
      // refresh succeeded - retry original request with new access token
      const newAccess = (result as any).payload.access;
      headers.set("Authorization", `Bearer ${newAccess}`);
      const retry = await fetch(`${API_BASE}${path}`, { ...options, headers });
      return retry;
    }
  }

  return res;
}

export async function apiPatch(
  path: string,
  body?: any,
  options: RequestInit = {},
) {
  const state = store.getState();
  const access = state.auth.access;

  const headers = new Headers(options.headers || {});

  if (access) {
    headers.set("Authorization", `Bearer ${access}`);
  }

  // Only set Content-Type if NOT FormData
  if (!(body instanceof FormData)) {
    headers.set("Content-Type", "application/json");
  }

  const res = await fetch(`${API_BASE}${path}`, {
    method: "POST",
    headers,
    body: body instanceof FormData ? body : JSON.stringify(body),
  });

  return res;
}

export async function apiPost(
  path: string,
  body?: any,
  options: RequestInit = {},
) {
  const state = store.getState();
  const access = state.auth.access;

  const headers = new Headers(options.headers || {});

  if (access) {
    headers.set("Authorization", `Bearer ${access}`);
  }

  // Only set Content-Type if NOT FormData
  if (!(body instanceof FormData)) {
    headers.set("Content-Type", "application/json");
  }

  const res = await fetch(`${API_BASE}${path}`, {
    method: "POST",
    headers,
    body: body instanceof FormData ? body : JSON.stringify(body),
  });

  return res;
}

export async function apiPut(
  path: string,
  body?: any,
  options: RequestInit = {},
) {
  const isFormData = body instanceof FormData;

  const headers = new Headers((options.headers as HeadersInit) || {});

  if (!isFormData) {
    headers.set("Content-Type", "application/json");
  }

  return apiFetch(path, {
    ...options,
    method: "PUT",
    headers,
    body: isFormData ? body : JSON.stringify(body),
  });
}

export async function apiDelete(path: string, options: RequestInit = {}) {
  const headers = new Headers((options.headers as HeadersInit) || {});

  return apiFetch(path, {
    ...options,
    method: "DELETE",
    headers,
  });
}

export async function apiRequest<T>(
  path: string,
  method: "GET" | "POST" | "PUT" | "PATCH" | "DELETE" = "GET",
  body?: any,
  headers: HeadersInit = {},
): Promise<T> {
  const state = store.getState();
  let access = state.auth.access;

  // 1. Prepare Headers
  const requestHeaders = new Headers(headers);
  if (access) {
    requestHeaders.set("Authorization", `Bearer ${access}`);
  }

  // 2. Setup JSON content type if not FormData
  if (!(body instanceof FormData)) {
    if (!requestHeaders.has("Content-Type")) {
      requestHeaders.set("Content-Type", "application/json");
    }
  }
  requestHeaders.set("ngrok-skip-browser-warning", "true");

  // 3. Prepare Request Options
  const options: RequestInit = {
    method,
    headers: requestHeaders,
    body:
      body instanceof FormData ? body : body ? JSON.stringify(body) : undefined,
  };

  console.log("Last successful log before error is caught");

  let res = null;
  // 4. Initial Request
  // let res = await fetch(`${API_BASE}${path}`, options);
  try {
    console.log("FETCHING:", `${API_BASE}${path}`);
    console.log("OPTIONS:", options);

    res = await fetch(`${API_BASE}${path}`, options);

    console.log("FETCH SUCCESS");
    console.log(res);
  } catch (err) {
    console.log("FETCH ERROR:");
    console.log(err);
  }

  console.log("Doesn't fire");
  console.log(res);

  // 5. Handle Token Refresh (401)
  if (res.status === 401) {
    const refresh = state.auth.refresh;
    if (!refresh) {
      store.dispatch(logoutThunk({}));
      throw new Error("Not authenticated");
    }

    const result = await store.dispatch(refreshAccess({ refresh }));

    if (refreshAccess.rejected.match(result)) {
      store.dispatch(logoutThunk({ refresh }));
      throw new Error("Session expired");
    } else {
      // Retry with new token
      const newAccess = (result as any).payload.access;
      requestHeaders.set("Authorization", `Bearer ${newAccess}`);
      res = await fetch(`${API_BASE}${path}`, {
        ...options,
        headers: requestHeaders,
      });
    }
  }

  // 204 is a success but returns no data.
  if (res.status === 204) {
    return null as T;
  }

  // 6. Return Parsed Data
  if (!res.ok) {
    const errorData = await res.json().catch(() => ({}));
    throw new Error(errorData.message || "API Request Failed");
  }

  return res.json() as Promise<T>;
}
