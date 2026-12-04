import { Navigate, Outlet } from "react-router-dom";
import { useSelector } from "react-redux";

const AdminRoute = () => {
  const { access, user } = useSelector((state) => state.auth);

  if (!access) {
    return <Navigate to="/login" replace state={{ from: { pathname: "/admin" } }} />;
  }

  if (!user?.isStaff) {
    return <Navigate to="/" replace />;
  }

  return <Outlet />;
};

export default AdminRoute;
