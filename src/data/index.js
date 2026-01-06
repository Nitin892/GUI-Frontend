/**
 * Data Module
 *
 * This module exports all JSON data files used in the application.
 * The data is loaded into Redux store via appDataSlice.js and organizationsSlice.js
 *
 * To replace with API:
 * 1. Update DataWrapper component to fetch from API instead of JSON
 * 2. The Redux store structure remains the same
 * 3. Components continue using useAppData hook
 */

// Export all JSON data
export { default as organizationsData } from './organizations.json';
export { default as individualUsersData } from './individualUsers.json';
export { default as organizationUsersData } from './organizationUsers.json';
export { default as dashboardStatsData } from './dashboardStats.json';
export { default as modulesData } from './modules.json';
export { default as orgAdminPendingUsersData } from './orgAdminPendingUsers.json';
export { default as orgUsersData } from './orgUsers.json';
export { default as superAdminOrganizationsData } from './superAdminOrganizations.json';
export { default as userFileData } from './userFileData.json';
export { default as organizationApprovalRequestsData } from './organizationApprovalRequests.json';
