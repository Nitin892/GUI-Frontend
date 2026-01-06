import { createSlice } from '@reduxjs/toolkit';

// Import all JSON data
import individualUsersData from '../data/individualUsers.json';
import organizationUsersData from '../data/organizationUsers.json';
import dashboardStatsData from '../data/dashboardStats.json';
import modulesData from '../data/modules.json';
import orgAdminPendingUsersData from '../data/orgAdminPendingUsers.json';
import orgUsersData from '../data/orgUsers.json';
import superAdminOrganizationsData from '../data/superAdminOrganizations.json';
import userFileDataJson from '../data/userFileData.json';
import organizationApprovalRequestsData from '../data/organizationApprovalRequests.json';

const initialState = {
  // Super Admin data
  individualUsers: individualUsersData,
  organizationUsers: organizationUsersData,
  superAdminOrganizations: superAdminOrganizationsData,

  // Org Admin data
  orgAdminPendingUsers: orgAdminPendingUsersData,
  orgUsers: orgUsersData,

  // User Dashboard data
  userFileData: userFileDataJson,

  // Organization Approval Requests (for super admin approval workflow)
  organizationApprovalRequests: organizationApprovalRequestsData,

  // Shared data
  dashboardStats: dashboardStatsData,
  modules: modulesData,

  // State
  loading: false,
  error: null,
};

const appDataSlice = createSlice({
  name: 'appData',
  initialState,
  reducers: {
    // Individual Users actions
    setIndividualUsers: (state, action) => {
      state.individualUsers = action.payload;
    },
    addIndividualUser: (state, action) => {
      const newId = Math.max(...state.individualUsers.map(u => u.id), 0) + 1;
      state.individualUsers.push({ ...action.payload, id: newId });
    },
    updateIndividualUser: (state, action) => {
      const { id, updates } = action.payload;
      const index = state.individualUsers.findIndex(user => user.id === id);
      if (index !== -1) {
        state.individualUsers[index] = { ...state.individualUsers[index], ...updates };
      }
    },
    deleteIndividualUser: (state, action) => {
      state.individualUsers = state.individualUsers.filter(user => user.id !== action.payload);
    },
    approveIndividualUser: (state, action) => {
      const user = state.individualUsers.find(u => u.id === action.payload);
      if (user) {
        user.status = 'approved';
      }
    },
    rejectIndividualUser: (state, action) => {
      const user = state.individualUsers.find(u => u.id === action.payload);
      if (user) {
        user.status = 'rejected';
      }
    },

    // Organization Users actions
    setOrganizationUsers: (state, action) => {
      state.organizationUsers = action.payload;
    },
    addOrganizationUser: (state, action) => {
      const newId = Math.max(...state.organizationUsers.map(u => u.id), 0) + 1;
      state.organizationUsers.push({ ...action.payload, id: newId });
    },
    updateOrganizationUser: (state, action) => {
      const { id, updates } = action.payload;
      const index = state.organizationUsers.findIndex(user => user.id === id);
      if (index !== -1) {
        state.organizationUsers[index] = { ...state.organizationUsers[index], ...updates };
      }
    },
    deleteOrganizationUser: (state, action) => {
      state.organizationUsers = state.organizationUsers.filter(user => user.id !== action.payload);
    },
    approveOrganizationUser: (state, action) => {
      const user = state.organizationUsers.find(u => u.id === action.payload);
      if (user) {
        user.status = 'approved';
      }
    },
    rejectOrganizationUser: (state, action) => {
      const user = state.organizationUsers.find(u => u.id === action.payload);
      if (user) {
        user.status = 'rejected';
      }
    },

    // Dashboard Stats actions
    setDashboardStats: (state, action) => {
      state.dashboardStats = action.payload;
    },
    updateDashboardStats: (state, action) => {
      state.dashboardStats = { ...state.dashboardStats, ...action.payload };
    },

    // Super Admin Organizations actions
    setSuperAdminOrganizations: (state, action) => {
      state.superAdminOrganizations = action.payload;
    },
    updateSuperAdminOrganization: (state, action) => {
      const { id, updates } = action.payload;
      const index = state.superAdminOrganizations.findIndex(org => org.id === id);
      if (index !== -1) {
        state.superAdminOrganizations[index] = { ...state.superAdminOrganizations[index], ...updates };
      }
    },
    toggleSuperAdminOrganizationStatus: (state, action) => {
      const org = state.superAdminOrganizations.find(o => o.id === action.payload);
      if (org) {
        org.status = org.status === 'Active' ? 'Inactive' : 'Active';
      }
    },
    updateSuperAdminOrgUser: (state, action) => {
      const { orgId, userId, updates } = action.payload;
      const org = state.superAdminOrganizations.find(o => o.id === orgId);
      if (org && org.usersList) {
        const userIndex = org.usersList.findIndex(u => u.id === userId);
        if (userIndex !== -1) {
          org.usersList[userIndex] = { ...org.usersList[userIndex], ...updates };
        }
      }
    },

    // Org Admin Pending Users actions
    setOrgAdminPendingUsers: (state, action) => {
      state.orgAdminPendingUsers = action.payload;
    },
    approveOrgAdminUser: (state, action) => {
      const user = state.orgAdminPendingUsers.find(u => u.id === action.payload);
      if (user) {
        user.status = 'approved';
      }
    },
    rejectOrgAdminUser: (state, action) => {
      const user = state.orgAdminPendingUsers.find(u => u.id === action.payload);
      if (user) {
        user.status = 'rejected';
      }
    },

    // Org Users actions
    setOrgUsers: (state, action) => {
      state.orgUsers = action.payload;
    },
    addOrgUser: (state, action) => {
      const newId = Math.max(...state.orgUsers.map(u => u.id), 0) + 1;
      state.orgUsers.push({ ...action.payload, id: newId });
    },
    updateOrgUser: (state, action) => {
      const { id, updates } = action.payload;
      const index = state.orgUsers.findIndex(user => user.id === id);
      if (index !== -1) {
        state.orgUsers[index] = { ...state.orgUsers[index], ...updates };
      }
    },
    deleteOrgUser: (state, action) => {
      state.orgUsers = state.orgUsers.filter(user => user.id !== action.payload);
    },
    toggleOrgUserStatus: (state, action) => {
      const user = state.orgUsers.find(u => u.id === action.payload);
      if (user) {
        user.status = user.status === 'active' ? 'inactive' : 'active';
      }
    },

    // User File Data actions
    setUserFileData: (state, action) => {
      state.userFileData = action.payload;
    },
    updateUserFileData: (state, action) => {
      state.userFileData = { ...state.userFileData, ...action.payload };
    },

    // Organization Approval Requests actions
    setOrganizationApprovalRequests: (state, action) => {
      state.organizationApprovalRequests = action.payload;
    },
    updateOrganizationApprovalRequest: (state, action) => {
      const { id, updates } = action.payload;
      const index = state.organizationApprovalRequests.findIndex(org => org.id === id);
      if (index !== -1) {
        state.organizationApprovalRequests[index] = { ...state.organizationApprovalRequests[index], ...updates };
      }
    },
    approveOrganizationRequest: (state, action) => {
      const org = state.organizationApprovalRequests.find(o => o.id === action.payload);
      if (org) {
        org.status = 'approved';
      }
    },
    rejectOrganizationRequest: (state, action) => {
      const org = state.organizationApprovalRequests.find(o => o.id === action.payload);
      if (org) {
        org.status = 'rejected';
      }
    },
    updateOrganizationRequestUser: (state, action) => {
      const { orgId, userId, updates } = action.payload;
      const org = state.organizationApprovalRequests.find(o => o.id === orgId);
      if (org && org.usersList) {
        const userIndex = org.usersList.findIndex(u => u.id === userId);
        if (userIndex !== -1) {
          org.usersList[userIndex] = { ...org.usersList[userIndex], ...updates };
        }
      }
    },

    // Loading state
    setLoading: (state, action) => {
      state.loading = action.payload;
    },
    setError: (state, action) => {
      state.error = action.payload;
    },
  },
});

export const {
  // Individual Users
  setIndividualUsers,
  addIndividualUser,
  updateIndividualUser,
  deleteIndividualUser,
  approveIndividualUser,
  rejectIndividualUser,
  // Organization Users (for super admin pending requests)
  setOrganizationUsers,
  addOrganizationUser,
  updateOrganizationUser,
  deleteOrganizationUser,
  approveOrganizationUser,
  rejectOrganizationUser,
  // Dashboard Stats
  setDashboardStats,
  updateDashboardStats,
  // Super Admin Organizations
  setSuperAdminOrganizations,
  updateSuperAdminOrganization,
  toggleSuperAdminOrganizationStatus,
  updateSuperAdminOrgUser,
  // Org Admin Pending Users
  setOrgAdminPendingUsers,
  approveOrgAdminUser,
  rejectOrgAdminUser,
  // Org Users
  setOrgUsers,
  addOrgUser,
  updateOrgUser,
  deleteOrgUser,
  toggleOrgUserStatus,
  // User File Data
  setUserFileData,
  updateUserFileData,
  // Organization Approval Requests
  setOrganizationApprovalRequests,
  updateOrganizationApprovalRequest,
  approveOrganizationRequest,
  rejectOrganizationRequest,
  updateOrganizationRequestUser,
  // Loading/Error
  setLoading,
  setError,
} = appDataSlice.actions;

// Selectors
export const selectIndividualUsers = (state) => state.appData.individualUsers;
export const selectOrganizationUsers = (state) => state.appData.organizationUsers;
export const selectSuperAdminOrganizations = (state) => state.appData.superAdminOrganizations;
export const selectOrgAdminPendingUsers = (state) => state.appData.orgAdminPendingUsers;
export const selectOrgUsers = (state) => state.appData.orgUsers;
export const selectUserFileData = (state) => state.appData.userFileData;
export const selectOrganizationApprovalRequests = (state) => state.appData.organizationApprovalRequests;
export const selectDashboardStats = (state) => state.appData.dashboardStats;
export const selectModules = (state) => state.appData.modules;
export const selectAvailableModules = (state) => state.appData.modules.availableModules;
export const selectNavigationModules = (state) => state.appData.modules.navigationModules;
export const selectLoading = (state) => state.appData.loading;
export const selectError = (state) => state.appData.error;

// Computed selectors
export const selectPendingIndividualUsers = (state) =>
  state.appData.individualUsers.filter(user => user.status === 'pending');

export const selectPendingOrganizationUsers = (state) =>
  state.appData.organizationUsers.filter(user => user.status === 'pending');

export const selectTotalIndividualUsers = (state) =>
  state.appData.individualUsers.length;

export const selectTotalOrganizationUsers = (state) =>
  state.appData.organizationUsers.length;

// Org Users computed selectors
export const selectActiveOrgUsers = (state) =>
  state.appData.orgUsers.filter(user => user.status === 'active');

export const selectPendingOrgUsers = (state) =>
  state.appData.orgUsers.filter(user => user.status === 'pending');

export const selectTotalOrgUsers = (state) =>
  state.appData.orgUsers.length;

export default appDataSlice.reducer;
