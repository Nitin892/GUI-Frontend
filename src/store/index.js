import { configureStore } from '@reduxjs/toolkit';
import analysisReducer from './analysisSlice';
import authReducer from './authSlice';
import organizationsReducer from './organizationsSlice';
import appDataReducer from './appDataSlice';
import { localStorageMiddleware } from './middleware/localStorageMiddleware';

export const store = configureStore({
  reducer: {
    analysis: analysisReducer,
    auth: authReducer,
    organizations: organizationsReducer,
    appData: appDataReducer,
  },
  middleware: (getDefaultMiddleware) =>
    getDefaultMiddleware().concat(localStorageMiddleware),
});
