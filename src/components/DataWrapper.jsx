import { useEffect } from 'react';
import { useDispatch } from 'react-redux';
import {
  setIndividualUsers,
  setOrganizationUsers,
  setDashboardStats,
  setSuperAdminOrganizations,
  setOrgAdminPendingUsers,
  setOrgUsers,
  setUserFileData,
  setOrganizationApprovalRequests,
  setLoading,
  setError,
} from '../store/appDataSlice';

// Import JSON data (will be replaced with API calls)
import individualUsersData from '../data/individualUsers.json';
import organizationUsersData from '../data/organizationUsers.json';
import dashboardStatsData from '../data/dashboardStats.json';
import superAdminOrganizationsData from '../data/superAdminOrganizations.json';
import orgAdminPendingUsersData from '../data/orgAdminPendingUsers.json';
import orgUsersData from '../data/orgUsers.json';
import userFileDataJson from '../data/userFileData.json';
import organizationApprovalRequestsData from '../data/organizationApprovalRequests.json';

/**
 * DataWrapper Component
 *
 * This component handles initial data loading for the application.
 * Currently loads data from JSON files, but can be easily replaced
 * with API calls by modifying the fetchData function.
 *
 * Usage:
 * Wrap your app or specific routes with this component to ensure
 * data is loaded before rendering children.
 *
 * To replace with API:
 * 1. Replace the JSON imports with API service calls
 * 2. Update fetchData to call your API endpoints
 * 3. Handle loading and error states as needed
 */
const DataWrapper = ({ children }) => {
  const dispatch = useDispatch();

  useEffect(() => {
    const fetchData = async () => {
      dispatch(setLoading(true));
      dispatch(setError(null));

      try {
        // ============================================
        // REPLACE THIS SECTION WITH API CALLS
        // ============================================
        // Example API implementation:
        // const [
        //   usersRes,
        //   orgUsersRes,
        //   statsRes,
        //   superAdminOrgsRes,
        //   orgAdminPendingRes,
        //   orgUsersListRes,
        // ] = await Promise.all([
        //   api.get('/individual-users'),
        //   api.get('/organization-users'),
        //   api.get('/dashboard-stats'),
        //   api.get('/super-admin/organizations'),
        //   api.get('/org-admin/pending-users'),
        //   api.get('/org/users'),
        // ]);
        // dispatch(setIndividualUsers(usersRes.data));
        // dispatch(setOrganizationUsers(orgUsersRes.data));
        // dispatch(setDashboardStats(statsRes.data));
        // dispatch(setSuperAdminOrganizations(superAdminOrgsRes.data));
        // dispatch(setOrgAdminPendingUsers(orgAdminPendingRes.data));
        // dispatch(setOrgUsers(orgUsersListRes.data));
        // ============================================

        // Current implementation: Load from JSON files
        dispatch(setIndividualUsers(individualUsersData));
        dispatch(setOrganizationUsers(organizationUsersData));
        dispatch(setDashboardStats(dashboardStatsData));
        dispatch(setSuperAdminOrganizations(superAdminOrganizationsData));
        dispatch(setOrgAdminPendingUsers(orgAdminPendingUsersData));
        dispatch(setOrgUsers(orgUsersData));
        dispatch(setUserFileData(userFileDataJson));
        dispatch(setOrganizationApprovalRequests(organizationApprovalRequestsData));

        dispatch(setLoading(false));
      } catch (error) {
        console.error('Error loading data:', error);
        dispatch(setError(error.message || 'Failed to load data'));
        dispatch(setLoading(false));
      }
    };

    fetchData();
  }, [dispatch]);

  return children;
};

export default DataWrapper;
