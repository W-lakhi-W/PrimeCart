import { useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { Link, Navigate, useLocation, useNavigate } from "react-router-dom";
import toast from "react-hot-toast";

import AuthShell from "../../components/auth/AuthShell";
import api from "../../services/api";
import { setCredentials } from "../../redux/authSlice";
import { setCartOwner } from "../../redux/cartSlice";
import { clearOrders } from "../../redux/orderSlice";
import Button from "../../components/common/Button";

const Login = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const location = useLocation();
  const { access, user } = useSelector((state) => state.auth);
  const isAuthenticated = Boolean(access);
  const [formData, setFormData] = useState({ email: "", password: "" });
  const [errorMessage, setErrorMessage] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  if (isAuthenticated) {
    return <Navigate to={user?.isStaff ? "/admin" : "/"} replace />;
  }

  const handleChange = (event) => {
    setFormData((current) => ({
      ...current,
      [event.target.name]: event.target.value,
    }));
    setErrorMessage("");
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setIsSubmitting(true);
    setErrorMessage("");
    try {
      const { data } = await api.post("/auth/login/", formData);
      dispatch(setCredentials(data));
      dispatch(setCartOwner(data.user));
      dispatch(clearOrders());
      toast.success(`Welcome back, ${data.user.fullName.split(" ")[0]}!`);
      navigate(
        location.state?.from?.pathname || (data.user.isStaff ? "/admin" : "/"),
        { replace: true }
      );
    } catch (error) {
      setErrorMessage(
        error.response?.data?.detail || "Unable to sign in. Please try again."
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <AuthShell
      centered
      title="Welcome back"
      subtitle="Sign in to continue to your account."
      footer={
        <p className="text-center text-sm text-content-secondary">
          New to PrimeCart?{" "}
          <Link to="/signup" className="font-semibold text-brand-strong hover:text-brand-strong">
            Create an account
          </Link>
        </p>
      }
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        {errorMessage && (
          <p role="alert" className="rounded-xl border border-danger-soft bg-danger-subtle px-4 py-3 text-sm text-danger-strong">
            {errorMessage}
          </p>
        )}
        <label className="block text-sm font-medium text-content-secondary">
          Email address
          <input
            type="email"
            name="email"
            autoComplete="email"
            required
            value={formData.email}
            onChange={handleChange}
            placeholder="you@example.com"
            className="form-control mt-2 rounded-xl px-4 py-2"
          />
        </label>
        <label className="block text-sm font-medium text-content-secondary">
          Password
          <input
            type="password"
            name="password"
            autoComplete="current-password"
            required
            value={formData.password}
            onChange={handleChange}
            placeholder="Enter your password"
            className="form-control mt-2 rounded-xl px-4 py-2"
          />
        </label>
        <Button
          variant="primary"
          size="none"
          type="submit"
          disabled={isSubmitting}
          className="w-full rounded-md px-5 py-3 font-semibold shadow-lg shadow-brand/20"
        >
          {isSubmitting ? "Signing in..." : "Sign in"}
        </Button>
      </form>
    </AuthShell>
  );
};

export default Login;
