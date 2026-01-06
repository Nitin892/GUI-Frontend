import { createSlice } from '@reduxjs/toolkit';

const getInitialAuth = () => {
  try {
    const savedAuth = localStorage.getItem('pdfgui:auth:user');
    const savedRemember = localStorage.getItem('pdfgui:auth:remember');
    return {
      user: savedAuth ? JSON.parse(savedAuth) : null,
      isAuthenticated: !!savedAuth,
      rememberMe: savedRemember === 'true',
    };
  } catch (e) {
    console.warn('Failed to load auth from localStorage', e);
    return {
      user: null,
      isAuthenticated: false,
      rememberMe: false,
    };
  }
};

const initialState = getInitialAuth();

const authSlice = createSlice({
  name: 'auth',
  initialState,
  reducers: {
    login: (state, action) => {
      const { email, password, rememberMe, role } = action.payload;
      // In a real app, you'd validate credentials with an API
      state.user = { email, role };
      state.isAuthenticated = true;
      state.rememberMe = rememberMe;

      // Persist to localStorage if remember me is checked
      if (rememberMe) {
        try {
          localStorage.setItem('pdfgui:auth:user', JSON.stringify({ email, role }));
          localStorage.setItem('pdfgui:auth:remember', 'true');
        } catch (e) {
          console.warn('Failed to save auth to localStorage', e);
        }
      }
    },

    logout: (state) => {
      state.user = null;
      state.isAuthenticated = false;
      state.rememberMe = false;

      // Clear localStorage
      try {
        localStorage.removeItem('pdfgui:auth:user');
        localStorage.removeItem('pdfgui:auth:remember');
      } catch (e) {
        console.warn('Failed to clear auth from localStorage', e);
      }
    },

    setRememberMe: (state, action) => {
      state.rememberMe = action.payload;
    },
  },
});

export const { login, logout, setRememberMe } = authSlice.actions;

export default authSlice.reducer;
