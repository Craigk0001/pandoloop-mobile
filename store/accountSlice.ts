import { Config } from "@/config";
import { RootState } from "@/store";
import { createAsyncThunk, createSlice, PayloadAction } from "@reduxjs/toolkit";

const API_BASE = Config.apiBaseUrl;

export interface Client {
  xid: number;
  name: string;
  is_primary: boolean;
}

export interface AccountState {
  email: string;
  first_name: string;
  last_name: string;
  clients: Client[];
  selectedClient: Client | null;
  loading: boolean;
  error: string | null;
}

const initialState: AccountState = {
  email: "",
  first_name: "",
  last_name: "",
  clients: [],
  selectedClient: null,
  loading: false,
  error: null,
};

export const fetchAccount = createAsyncThunk(
  "account/fetchAccount",
  async (_, { getState, rejectWithValue }) => {
    try {
      const state = getState() as RootState;
      const token = state.auth.access; // make sure you store accessToken in authSlice

      const res = await fetch(`${API_BASE}/api/v1/me/`, {
        method: "GET",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
      });

      const data = await res.json();

      if (!res.ok) {
        return rejectWithValue(data);
      }

      // expected: { email, first_name, last_name, clients: [...] }
      return data;
    } catch (err) {
      return rejectWithValue({ detail: "Network error" });
    }
  },
);

export const accountSlice = createSlice({
  name: "account",
  initialState,
  reducers: {
    setUserDetails: (
      state,
      action: PayloadAction<{
        email: string;
        first_name: string;
        last_name: string;
      }>,
    ) => {
      state.email = action.payload.email;
      state.first_name = action.payload.first_name;
      state.last_name = action.payload.last_name;
    },
    setClients: (state, action: PayloadAction<Client[]>) => {
      state.clients = action.payload;

      // Auto-set the selected client if not chosen yet
      const primary = action.payload.find((c) => c.is_primary);
      if (!state.selectedClient && primary) {
        state.selectedClient = primary;
      } else if (!state.selectedClient && action.payload.length > 0) {
        state.selectedClient = action.payload[0];
      }
    },
    selectClient: (state, action: PayloadAction<number>) => {
      const match = state.clients.find((c) => c.xid === action.payload);
      if (match) {
        state.selectedClient = match;
      }
    },
    clearAccount: (state) => {
      state.email = "";
      state.first_name = "";
      state.last_name = "";
      state.clients = [];
      state.selectedClient = null;
      state.loading = false;
      state.error = null;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchAccount.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchAccount.fulfilled, (state, action) => {
        state.loading = false;
        state.email = action.payload.email;
        state.first_name = action.payload.first_name;
        state.last_name = action.payload.last_name;
        state.clients = action.payload.clients;

        const primary = action.payload.clients.find(
          (c: Client) => c.is_primary,
        );
        if (primary) state.selectedClient = primary;
        else if (action.payload.clients.length > 0)
          state.selectedClient = action.payload.clients[0];
      })
      .addCase(fetchAccount.rejected, (state, action) => {
        state.loading = false;
        state.error =
          (action.payload as any)?.detail || "Failed to fetch account";
      });
  },
});

export const { setUserDetails, setClients, selectClient, clearAccount } =
  accountSlice.actions;
export default accountSlice.reducer;
