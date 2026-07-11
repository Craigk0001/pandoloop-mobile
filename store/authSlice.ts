import { Config } from "@/config";
import { createAsyncThunk, createSlice, PayloadAction } from "@reduxjs/toolkit";

const API_BASE = Config.apiBaseUrl;

export interface Client {
  id: number;
  name: string;
  is_primary: boolean;
}

export interface AuthState {
  isLoggedIn: boolean;
  access: string | null;
  refresh: string | null;
  user: { username?: string; email?: string } | null;
  status: "idle" | "loading" | "failed";
  clients: Client[];
  selectedClient: Client | null;
}

const initialState: AuthState = {
  isLoggedIn: false,
  access: null,
  refresh: null,
  user: null,
  status: "idle",
  clients: [],
  selectedClient: null,
};

export const login = createAsyncThunk(
  "auth/login",
  async (payload: { email: string; password: string }, { rejectWithValue }) => {
    try {
      const res = await fetch(`${API_BASE}/api/v1/auth/login/`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email: payload.email,
          password: payload.password,
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        return rejectWithValue(data);
      }

      // expected: { access, refresh, user }
      return data;
    } catch (err) {
      return rejectWithValue({ detail: "Network error" });
    }
  },
);

export const register = createAsyncThunk(
  "auth/register",
  async (
    payload: { email: string; password1: string; password2: string },
    { rejectWithValue },
  ) => {
    try {
      const res = await fetch(`${API_BASE}/api/v1/auth/register/`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = await res.json();
      if (!res.ok) return rejectWithValue(data);
      return data; // { access, refresh, user }
    } catch (err) {
      return rejectWithValue({ detail: "Network error" });
    }
  },
);

export const refreshAccess = createAsyncThunk(
  "auth/refresh",
  async (payload: { refresh: string }, { rejectWithValue }) => {
    try {
      const res = await fetch(`${API_BASE}/api/v1/auth/token/refresh/`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ refresh: payload.refresh }),
      });
      const data = await res.json();
      if (!res.ok) return rejectWithValue(data);
      return data; // { access }
    } catch (err) {
      return rejectWithValue({ detail: "Network error" });
    }
  },
);

// Async thunk: logout (blacklist refresh token)
export const logoutThunk = createAsyncThunk(
  "auth/logout",
  async (payload: { refresh?: string }, { rejectWithValue }) => {
    try {
      const res = await fetch(`${API_BASE}/api/v1/auth/logout/`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ refresh: payload.refresh || null }),
      });
      if (!res.ok) {
        const data = await res.json();
        return rejectWithValue(data);
      }
      return {};
    } catch (err) {
      return rejectWithValue({ detail: "Network error" });
    }
  },
);

export const authSlice = createSlice({
  name: "auth",
  initialState,
  reducers: {
    selectClient: (state, action: PayloadAction<number>) => {
      const match = state.clients.find((c) => c.id === action.payload);
      if (match) {
        state.selectedClient = match;
      }
    },
  },
  extraReducers: (builder) => {
    builder
      // login
      .addCase(login.pending, (state) => {
        state.status = "loading";
      })
      .addCase(login.fulfilled, (state, action: PayloadAction<any>) => {
        state.status = "idle";
        state.isLoggedIn = true;
        state.access = action.payload.access;
        state.refresh = action.payload.refresh;
        state.user = action.payload.user ?? null;
        state.clients = action.payload.clients || [];
        // auto-select the default client
        const primary = state.clients.find((c) => c.is_primary);
        state.selectedClient = primary ?? state.clients[0] ?? null;
      })
      .addCase(login.rejected, (state) => {
        state.status = "failed";
      })

      // register
      .addCase(register.pending, (state) => {
        state.status = "loading";
      })
      .addCase(register.fulfilled, (state, action: PayloadAction<any>) => {
        state.status = "idle";
        state.isLoggedIn = true;
        state.access = action.payload.access;
        state.refresh = action.payload.refresh;
        state.user = action.payload.user ?? null;
        state.clients = action.payload.clients || [];
        // auto-select the default client
        const primary = state.clients.find((c) => c.is_primary);
        state.selectedClient = primary ?? state.clients[0] ?? null;
      })
      .addCase(register.rejected, (state) => {
        state.status = "failed";
      })

      // refresh
      .addCase(refreshAccess.fulfilled, (state, action: PayloadAction<any>) => {
        state.isLoggedIn = true;
        state.access = action.payload.access;
      })
      .addCase(refreshAccess.rejected, (state) => {
        // if refresh fails, clear auth
        state.isLoggedIn = false;
        state.access = null;
        state.refresh = null;
        state.user = null;
        state.clients = [];
        state.selectedClient = null;
      })

      // logout
      .addCase(logoutThunk.fulfilled, (state) => {
        state.isLoggedIn = false;
        state.access = null;
        state.refresh = null;
        state.user = null;
        state.clients = [];
        state.selectedClient = null;
        state.status = "idle";
      })
      .addCase(logoutThunk.rejected, (state) => {
        // still clear local tokens even if server logout failed
        state.isLoggedIn = false;
        state.access = null;
        state.refresh = null;
        state.user = null;
        state.clients = [];
        state.selectedClient = null;
        state.status = "idle";
      });
  },
});

export const { selectClient } = authSlice.actions;
export default authSlice.reducer;
