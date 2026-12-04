import { createSlice } from "@reduxjs/toolkit";

const loadSession = () => {
  try {
    const session = JSON.parse(localStorage.getItem("authSession"));
    return session?.access && session?.refresh && session?.user
      ? session
      : null;
  } catch {
    return null;
  }
};

const initialState = loadSession() || {
  access: null,
  refresh: null,
  user: null,
};

const saveSession = (state) => {
  if (state.access && state.refresh && state.user) {
    localStorage.setItem("authSession", JSON.stringify(state));
  } else {
    localStorage.removeItem("authSession");
  }
};

const authSlice = createSlice({
  name: "auth",
  initialState,
  reducers: {
    setCredentials: (state, action) => {
      state.access = action.payload.access;
      state.refresh = action.payload.refresh;
      state.user = action.payload.user;
      saveSession(state);
    },
    updateTokens: (state, action) => {
      state.access = action.payload.access;
      state.refresh = action.payload.refresh || state.refresh;
      saveSession(state);
    },
    clearCredentials: (state) => {
      state.access = null;
      state.refresh = null;
      state.user = null;
      saveSession(state);
    },
  },
});

export const { setCredentials, updateTokens, clearCredentials } =
  authSlice.actions;

export default authSlice.reducer;
