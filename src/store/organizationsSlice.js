import { createSlice } from '@reduxjs/toolkit';
import organizationsData from '../data/organizations.json';

const initialState = {
  list: organizationsData,
};

const organizationsSlice = createSlice({
  name: 'organizations',
  initialState,
  reducers: {
    createOrganization: (state, action) => {
      state.list.push(action.payload);
    },

    updateOrganization: (state, action) => {
      const { id, updates } = action.payload;
      const index = state.list.findIndex((org) => org.id === id);
      if (index !== -1) {
        state.list[index] = { ...state.list[index], ...updates };
      }
    },

    deleteOrganization: (state, action) => {
      state.list = state.list.filter((org) => org.id !== action.payload);
    },

    toggleOrganizationStatus: (state, action) => {
      const org = state.list.find((org) => org.id === action.payload);
      if (org) {
        org.status = org.status === "active" ? "inactive" : "active";
      }
    },
  },
});

export const {
  createOrganization,
  updateOrganization,
  deleteOrganization,
  toggleOrganizationStatus,
} = organizationsSlice.actions;

export default organizationsSlice.reducer;
