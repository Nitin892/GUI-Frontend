import React from "react";
import {
  BrowserRouter as Router,
  Routes,
  Route,
  Navigate,
} from "react-router-dom";
import { Provider, useSelector } from "react-redux";
import { Theme } from "@radix-ui/themes";
import { ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import { store } from "./store";
import DataWrapper from "./components/DataWrapper";
import Layout from "./components/Layout";
import ProtectedRoute from "./components/ProtectedRoute";
import Login from "./pages/Login";
import ForgotPassword from "./pages/ForgotPassword";
import UserRegistration from "./pages/UserRegistration";
import SuperAdminDashboard from "./pages/SuperAdminDashboard";
import IndividualUsers from "./pages/IndividualUsers";
import OrgAdminDashboard from "./pages/OrgAdminDashboard";
import UserDashboard from "./pages/UserDashboard";
import Organizations from "./pages/Organizations";
import OrganizationUsers from "./pages/OrganizationUsers";
import Preprocessing from "./pages/Preprocessing";
import Analysis from "./pages/Analysis";
import Recipe from "./pages/Recipe";
import Stage from "./pages/Stage";
import Query from "./pages/Query";
import NotFound from "./pages/NotFound";

function AppRoutes() {
  const isAuthenticated = useSelector((state) => state.auth.isAuthenticated);
  const userRole = useSelector((state) => state.auth.user?.role);

  return (
    <Routes>
      {/* Public routes */}
      <Route
        path="/login"
        element={isAuthenticated ? <Navigate to="/" replace /> : <Login />}
      />
      <Route path="/forgot-password" element={<ForgotPassword />} />
      <Route path="/register" element={<UserRegistration />} />

      {/* Super Admin Routes */}
      <Route
        path="/super-admin"
        element={
          <ProtectedRoute>
            <Layout>
              <SuperAdminDashboard />
            </Layout>
          </ProtectedRoute>
        }
      />
      <Route
        path="/super-admin/individual-users"
        element={
          <ProtectedRoute>
            <Layout>
              <IndividualUsers />
            </Layout>
          </ProtectedRoute>
        }
      />
      <Route
        path="/super-admin/organization-users"
        element={
          <ProtectedRoute>
            <Layout>
              <Organizations />
            </Layout>
          </ProtectedRoute>
        }
      />

      {/* Protected routes */}
      <Route
        path="/"
        element={
          <ProtectedRoute>
            <Layout>
              {userRole === "superadmin" ? (
                <Navigate to="/super-admin" replace />
              ) : userRole === "orgadmin" ? (
                <OrgAdminDashboard />
              ) : (
                <UserDashboard />
              )}
            </Layout>
          </ProtectedRoute>
        }
      />
      <Route
        path="/organization"
        element={
          <ProtectedRoute>
            <Layout>
              <Organizations />
            </Layout>
          </ProtectedRoute>
        }
      />
      <Route
        path="/users"
        element={
          <ProtectedRoute>
            <Layout>
              <OrganizationUsers />
            </Layout>
          </ProtectedRoute>
        }
      />
      <Route
        path="/processing"
        element={
          <ProtectedRoute>
            <Layout>
              <Preprocessing />
            </Layout>
          </ProtectedRoute>
        }
      />
      <Route
        path="/analysis"
        element={
          <ProtectedRoute>
            <Layout>
              <Analysis />
            </Layout>
          </ProtectedRoute>
        }
      />
      <Route
        path="/recipe"
        element={
          <ProtectedRoute>
            <Layout>
              <Recipe />
            </Layout>
          </ProtectedRoute>
        }
      />
      <Route
        path="/stage"
        element={
          <ProtectedRoute>
            <Layout>
              <Stage />
            </Layout>
          </ProtectedRoute>
        }
      />
      <Route
        path="/query"
        element={
          <ProtectedRoute>
            <Layout>
              <Query />
            </Layout>
          </ProtectedRoute>
        }
      />

      {/* 404 Not Found - Catch all unmatched routes */}
      <Route path="*" element={<NotFound />} />
    </Routes>
  );
}

function App() {
  return (
    <Provider store={store}>
      <DataWrapper>
        <Theme>
          <Router>
            <AppRoutes />
          </Router>
          <ToastContainer
            position="top-right"
            autoClose={2000}
            hideProgressBar={false}
            newestOnTop={false}
            closeOnClick
            rtl={false}
            pauseOnFocusLoss
            draggable
            pauseOnHover
            style={{ zIndex: 9999 }}
          />
        </Theme>
      </DataWrapper>
    </Provider>
  );
}

export default App;
