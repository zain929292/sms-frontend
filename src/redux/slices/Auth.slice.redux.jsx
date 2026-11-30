import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import api from "../config/Api.redux";

const saveSession = (user, token) => {
  try {
    if (token) localStorage.setItem("authToken", token);

    if (user) {
      const serialized = JSON.stringify(user);
      localStorage.setItem("user", serialized);
      localStorage.setItem("authUser", serialized);
    }
  } catch (e) {}
};

const clearSession = () => {
  try {
    localStorage.removeItem("authToken");
    localStorage.removeItem("user");
    localStorage.removeItem("authUser");
  } catch (e) {}
};

const toRejection = (error, fallbackMessage) => {
  const data = error.response?.data;

  return {
    message: data?.message || error.message || fallbackMessage,
    errors: data?.errors ?? null,
    attempts: data?.attempts,
    status: error.response?.status ?? 0,
    success: false,
  };
};

// SMS User structure
const mapUser = (user) => ({
  id: user.id,
  name: user.name,
  email: user.email,
  role: user.role,
  role_name: user.role_name ?? null,
  created_at: user.created_at,
  user_details: user.user_details ?? null,
});

export const login = createAsyncThunk(
  "auth/login",
  async (loginData, { rejectWithValue }) => {
    try {
      const { data } = await api.post("/auth/login", loginData, {
        skipAuth: true,
      });

      const { token, user, message } = data;

      if (!user || !token) {
        throw new Error("Invalid response structure from server");
      }

      const formattedUser = mapUser(user);

      saveSession(formattedUser, token);

      return {
        user: formattedUser,
        token,
        message,
      };
    } catch (error) {
      return rejectWithValue(toRejection(error, "Login failed"));
    }
  }
);

export const registerUser = createAsyncThunk(
  "auth/registerUser",
  async (userData, { rejectWithValue }) => {
    try {
      const { data } = await api.post("/user/register", userData);

      const { user, token, message } = data;

      const formattedUser = user ? mapUser(user) : null;

      if (token) {
        saveSession(formattedUser, token);
      }

      return {
        user: formattedUser,
        token,
        message,
      };
    } catch (error) {
      return rejectWithValue(toRejection(error, "Registration failed"));
    }
  }
);

export const getAllUsers = createAsyncThunk(
  "auth/getAllUsers",
  async (page = 1, { rejectWithValue }) => {
    if (!localStorage.getItem("authToken")) {
      return rejectWithValue({
        message: "No authentication token found",
        success: false,
      });
    }

    try {
      const { data: res } = await api.get("/user/details", {
        params: { page },
      });

      return {
        message: res.message,
        data: (res.data || []).map(mapUser),
        pagination: res.pagination,
        stats: res.stats,
        success: true,
      };
    } catch (error) {
      return rejectWithValue(
        toRejection(error, "Failed to fetch users")
      );
    }
  }
);

const initialState = {
  user: null,
  token: null,
  loading: false,
  error: null,

  users: [],
  usersLoading: false,
  usersError: null,
  pagination: null,
  stats: null,
};

const authSlice = createSlice({
  name: "auth",
  initialState,

  reducers: {
    logout: () => {
      clearSession();
      return initialState;
    },

    clearUsers: (state) => {
      state.users = [];
      state.pagination = null;
      state.stats = null;
    },

    clearError: (state) => {
      state.error = null;
    },
  },

  extraReducers: (builder) => {
    builder
      // Login
      .addCase(login.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(login.fulfilled, (state, { payload }) => {
        state.loading = false;
        state.user = payload.user;
        state.token = payload.token;
      })
      .addCase(login.rejected, (state, { payload, error }) => {
        state.loading = false;
        state.error = payload || { message: error?.message };
      })

      // Register
      .addCase(registerUser.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(registerUser.fulfilled, (state, { payload }) => {
        state.loading = false;
        state.user = payload.user;

        if (payload.token) {
          state.token = payload.token;
        }
      })
      .addCase(registerUser.rejected, (state, { payload, error }) => {
        state.loading = false;
        state.error = payload || { message: error?.message };
      })

      // Get All Users
      .addCase(getAllUsers.pending, (state) => {
        state.usersLoading = true;
        state.usersError = null;
      })
      .addCase(getAllUsers.fulfilled, (state, { payload }) => {
        state.usersLoading = false;
        state.users = payload.data;
        state.pagination = payload.pagination || null;
        state.stats = payload.stats || null;

        // Update logged-in user with SMS user_details
        if (state.user) {
          const currentUser = payload.data.find(
            (user) => Number(user.id) === Number(state.user.id)
          );

          if (currentUser) {
            state.user = currentUser;
            saveSession(currentUser, state.token);
          }
        }
      })
      .addCase(getAllUsers.rejected, (state, { payload }) => {
        state.usersLoading = false;
        state.usersError = payload?.message || "Failed to fetch users";
        state.users = [];
      });
  },
});

export const { logout, clearUsers, clearError } = authSlice.actions;

export default authSlice.reducer;