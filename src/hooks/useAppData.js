import { useSelector, useDispatch } from 'react-redux';
import { useCallback } from 'react';
import {
  // Selectors
  selectIndividualUsers,
  selectOrganizationUsers,
  selectSuperAdminOrganizations,
  selectOrgAdminPendingUsers,
  selectOrgUsers,
  selectUserFileData,
  selectOrganizationApprovalRequests,
  selectDashboardStats,
  selectModules,
  selectAvailableModules,
  selectNavigationModules,
  selectPendingIndividualUsers,
  selectPendingOrganizationUsers,
  selectTotalIndividualUsers,
  selectTotalOrganizationUsers,
  selectActiveOrgUsers,
  selectPendingOrgUsers,
  selectTotalOrgUsers,
  selectLoading,
  selectError,
  // Actions
  updateIndividualUser as updateIndividualUserAction,
  deleteIndividualUser as deleteIndividualUserAction,
  approveIndividualUser as approveIndividualUserAction,
  rejectIndividualUser as rejectIndividualUserAction,
  updateOrganizationUser as updateOrganizationUserAction,
  deleteOrganizationUser as deleteOrganizationUserAction,
  approveOrganizationUser as approveOrganizationUserAction,
  rejectOrganizationUser as rejectOrganizationUserAction,
  updateDashboardStats as updateDashboardStatsAction,
  // Super Admin Organizations
  updateSuperAdminOrganization as updateSuperAdminOrganizationAction,
  toggleSuperAdminOrganizationStatus as toggleSuperAdminOrganizationStatusAction,
  updateSuperAdminOrgUser as updateSuperAdminOrgUserAction,
  // Org Admin
  approveOrgAdminUser as approveOrgAdminUserAction,
  rejectOrgAdminUser as rejectOrgAdminUserAction,
  // Org Users
  addOrgUser as addOrgUserAction,
  updateOrgUser as updateOrgUserAction,
  deleteOrgUser as deleteOrgUserAction,
  toggleOrgUserStatus as toggleOrgUserStatusAction,
  // User File Data
  setUserFileData as setUserFileDataAction,
  updateUserFileData as updateUserFileDataAction,
  // Organization Approval Requests
  setOrganizationApprovalRequests as setOrganizationApprovalRequestsAction,
  updateOrganizationApprovalRequest as updateOrganizationApprovalRequestAction,
  approveOrganizationRequest as approveOrganizationRequestAction,
  rejectOrganizationRequest as rejectOrganizationRequestAction,
  updateOrganizationRequestUser as updateOrganizationRequestUserAction,
} from '../store/appDataSlice';

/**
 * Custom hook to access app data from Redux store
 *
 * This hook provides a unified interface for accessing all app data
 * and actions. It abstracts the Redux implementation details and
 * provides a clean API for components.
 *
 * Usage:
 * const {
 *   individualUsers,
 *   organizationUsers,
 *   updateIndividualUser,
 *   ...
 * } = useAppData();
 */
const useAppData = () => {
  const dispatch = useDispatch();

  // Select data from Redux store
  const individualUsers = useSelector(selectIndividualUsers);
  const organizationUsers = useSelector(selectOrganizationUsers);
  const superAdminOrganizations = useSelector(selectSuperAdminOrganizations);
  const orgAdminPendingUsers = useSelector(selectOrgAdminPendingUsers);
  const orgUsers = useSelector(selectOrgUsers);
  const userFileData = useSelector(selectUserFileData);
  const organizationApprovalRequests = useSelector(selectOrganizationApprovalRequests);
  const dashboardStats = useSelector(selectDashboardStats);
  const modules = useSelector(selectModules);
  const availableModules = useSelector(selectAvailableModules);
  const navigationModules = useSelector(selectNavigationModules);
  const pendingIndividualUsers = useSelector(selectPendingIndividualUsers);
  const pendingOrganizationUsers = useSelector(selectPendingOrganizationUsers);
  const totalIndividualUsers = useSelector(selectTotalIndividualUsers);
  const totalOrganizationUsers = useSelector(selectTotalOrganizationUsers);
  const activeOrgUsers = useSelector(selectActiveOrgUsers);
  const pendingOrgUsers = useSelector(selectPendingOrgUsers);
  const totalOrgUsers = useSelector(selectTotalOrgUsers);
  const loading = useSelector(selectLoading);
  const error = useSelector(selectError);

  // Also get organizations from the organizations slice
  const organizations = useSelector((state) => state.organizations.list);
  const totalOrganizations = organizations.length;
  const totalActiveOrganizations = organizations.filter(
    (org) => org.status === 'active'
  ).length;

  // Individual User actions
  const updateIndividualUser = useCallback(
    (id, updates) => {
      dispatch(updateIndividualUserAction({ id, updates }));
    },
    [dispatch]
  );

  const deleteIndividualUser = useCallback(
    (id) => {
      dispatch(deleteIndividualUserAction(id));
    },
    [dispatch]
  );

  const approveIndividualUser = useCallback(
    (id) => {
      dispatch(approveIndividualUserAction(id));
    },
    [dispatch]
  );

  const rejectIndividualUser = useCallback(
    (id) => {
      dispatch(rejectIndividualUserAction(id));
    },
    [dispatch]
  );

  // Organization User actions (for super admin pending requests)
  const updateOrganizationUser = useCallback(
    (id, updates) => {
      dispatch(updateOrganizationUserAction({ id, updates }));
    },
    [dispatch]
  );

  const deleteOrganizationUser = useCallback(
    (id) => {
      dispatch(deleteOrganizationUserAction(id));
    },
    [dispatch]
  );

  const approveOrganizationUser = useCallback(
    (id) => {
      dispatch(approveOrganizationUserAction(id));
    },
    [dispatch]
  );

  const rejectOrganizationUser = useCallback(
    (id) => {
      dispatch(rejectOrganizationUserAction(id));
    },
    [dispatch]
  );

  // Super Admin Organizations actions
  const updateSuperAdminOrganization = useCallback(
    (id, updates) => {
      dispatch(updateSuperAdminOrganizationAction({ id, updates }));
    },
    [dispatch]
  );

  const toggleSuperAdminOrganizationStatus = useCallback(
    (id) => {
      dispatch(toggleSuperAdminOrganizationStatusAction(id));
    },
    [dispatch]
  );

  const updateSuperAdminOrgUser = useCallback(
    (orgId, userId, updates) => {
      dispatch(updateSuperAdminOrgUserAction({ orgId, userId, updates }));
    },
    [dispatch]
  );

  // Org Admin actions
  const approveOrgAdminUser = useCallback(
    (id) => {
      dispatch(approveOrgAdminUserAction(id));
    },
    [dispatch]
  );

  const rejectOrgAdminUser = useCallback(
    (id) => {
      dispatch(rejectOrgAdminUserAction(id));
    },
    [dispatch]
  );

  // Org Users actions
  const addOrgUser = useCallback(
    (user) => {
      dispatch(addOrgUserAction(user));
    },
    [dispatch]
  );

  const updateOrgUser = useCallback(
    (id, updates) => {
      dispatch(updateOrgUserAction({ id, updates }));
    },
    [dispatch]
  );

  const deleteOrgUser = useCallback(
    (id) => {
      dispatch(deleteOrgUserAction(id));
    },
    [dispatch]
  );

  const toggleOrgUserStatus = useCallback(
    (id) => {
      dispatch(toggleOrgUserStatusAction(id));
    },
    [dispatch]
  );

  // Dashboard Stats actions
  const updateDashboardStats = useCallback(
    (updates) => {
      dispatch(updateDashboardStatsAction(updates));
    },
    [dispatch]
  );

  // User File Data actions
  const setUserFileData = useCallback(
    (data) => {
      dispatch(setUserFileDataAction(data));
    },
    [dispatch]
  );

  const updateUserFileData = useCallback(
    (updates) => {
      dispatch(updateUserFileDataAction(updates));
    },
    [dispatch]
  );

  // Organization Approval Requests actions
  const setOrganizationApprovalRequests = useCallback(
    (data) => {
      dispatch(setOrganizationApprovalRequestsAction(data));
    },
    [dispatch]
  );

  const updateOrganizationApprovalRequest = useCallback(
    (id, updates) => {
      dispatch(updateOrganizationApprovalRequestAction({ id, updates }));
    },
    [dispatch]
  );

  const approveOrganizationRequest = useCallback(
    (id) => {
      dispatch(approveOrganizationRequestAction(id));
    },
    [dispatch]
  );

  const rejectOrganizationRequest = useCallback(
    (id) => {
      dispatch(rejectOrganizationRequestAction(id));
    },
    [dispatch]
  );

  const updateOrganizationRequestUser = useCallback(
    (orgId, userId, updates) => {
      dispatch(updateOrganizationRequestUserAction({ orgId, userId, updates }));
    },
    [dispatch]
  );

  return {
    // Data
    individualUsers,
    organizationUsers,
    organizations,
    superAdminOrganizations,
    orgAdminPendingUsers,
    orgUsers,
    userFileData,
    organizationApprovalRequests,
    dashboardStats,
    modules,
    availableModules,
    navigationModules,

    // Computed values
    pendingIndividualUsers,
    pendingOrganizationUsers,
    totalIndividualUsers,
    totalOrganizationUsers,
    totalOrganizations,
    totalActiveOrganizations,
    activeOrgUsers,
    pendingOrgUsers,
    totalOrgUsers,

    // Loading/Error states
    loading,
    error,

    // Individual User actions
    updateIndividualUser,
    deleteIndividualUser,
    approveIndividualUser,
    rejectIndividualUser,

    // Organization User actions (super admin pending requests)
    updateOrganizationUser,
    deleteOrganizationUser,
    approveOrganizationUser,
    rejectOrganizationUser,

    // Super Admin Organizations actions
    updateSuperAdminOrganization,
    toggleSuperAdminOrganizationStatus,
    updateSuperAdminOrgUser,

    // Org Admin actions
    approveOrgAdminUser,
    rejectOrgAdminUser,

    // Org Users actions
    addOrgUser,
    updateOrgUser,
    deleteOrgUser,
    toggleOrgUserStatus,

    // Dashboard Stats actions
    updateDashboardStats,

    // User File Data actions
    setUserFileData,
    updateUserFileData,

    // Organization Approval Requests actions
    setOrganizationApprovalRequests,
    updateOrganizationApprovalRequest,
    approveOrganizationRequest,
    rejectOrganizationRequest,
    updateOrganizationRequestUser,
  };
};

export default useAppData;
