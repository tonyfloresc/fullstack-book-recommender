import { Navigate, Outlet } from "react-router-dom";
import { getRoleFromToken } from "./authUtil";

const ProtectedRoute = ({ allowedRoles }) => {
  const role = getRoleFromToken();

  if (!role) {
    return <Navigate to="/login" replace />;
  }

  const hasAccess = allowedRoles.includes(role);

  return hasAccess ? <Outlet /> : <Navigate to="/unauthorized" replace />;
};

export default ProtectedRoute;
