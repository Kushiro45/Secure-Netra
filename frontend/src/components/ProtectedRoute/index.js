import React from "react";
import { Navigate, Outlet } from "react-router-dom";

// This component checks if a user is authenticated.
// If they are, it renders the child routes (using <Outlet />).
// If not, it redirects them to the sign-in page.

function ProtectedRoute() {
  // Check for the authentication token in local storage
  const isAuthenticated = localStorage.getItem("authToken");

  // If the token exists, allow access to the nested route.
  // Otherwise, redirect to the sign-in page.
  return isAuthenticated ? <Outlet /> : <Navigate to="/authentication/sign-in" />;
}

export default ProtectedRoute;
