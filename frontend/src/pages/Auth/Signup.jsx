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

const Signup = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const location = useLocation();
  const isAuthenticated = useSelector((state) => Boolean(state.auth.access));
  const [formData, setFormData] = useState({
    fullName: "",
    email: "",
    password: "",
    confirmPassword: "",
  });
  const [errorMessage, setErrorMessage] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  if (isAuthenticated) {
    return <Navigate to="/" replace />;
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
    if (formData.password !== formData.confirmPassword) {
      setErrorMessage("Your passwords do not match.");
      return;
    }

    setIsSubmitting(true);
    setErrorMessage("");
    try {
      const { data } = await api.post("/auth/signup/", {
        fullName: formData.fullName,
        email: formData.email,
        password: formData.password,
      });
      dispatch(setCredentials(data));
      dispatch(setCartOwner(data.user));
      dispatch(clearOrders());
      toast.success("Your PrimeCart account is ready!");
      navigate(location.state?.from?.pathname || "/", { replace: true });
    } catch (error) {
      const errors = error.response?.data;
      const firstError = errors && Object.values(errors).flat(Infinity)[0];
      setErrorMessage(
        typeof firstError === "string"
          ? firstError
          : "Unable to create your account. Please try again."
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <AuthShell
      title="Create your account"
      subtitle="Join PrimeCart for a more personal shopping experience."
      footer={
        <p className="text-center text-sm text-content-secondary">
          Already have an account?{" "}
          <Link to="/login" className="font-semibold text-brand-strong hover:text-brand-strong">
            Sign in
          </Link>
        </p>
      }
    >
      <form onSubmit={handleSubmit} className="space-y-3">
        {errorMessage && (
          <p role="alert" className="rounded-xl border border-danger-soft bg-danger-subtle px-4 py-3 text-sm text-danger-strong">
            {errorMessage}
          </p>
        )}
        <label className="block text-sm font-medium text-content-secondary">
          Full name
          <input
            type="text"
            name="fullName"
            autoComplete="name"
            minLength="2"
            required
            value={formData.fullName}
            onChange={handleChange}
            placeholder="Your name"
            className="form-control mt-2 rounded-xl px-4 py-2"
          />
        </label>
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
            autoComplete="new-password"
            minLength="8"
            required
            value={formData.password}
            onChange={handleChange}
            placeholder="At least 8 characters"
            className="form-control mt-2 rounded-xl px-4 py-2"
          />
        </label>
        <label className="block text-sm font-medium text-content-secondary">
          Confirm password
          <input
            type="password"
            name="confirmPassword"
            autoComplete="new-password"
            minLength="8"
            required
            value={formData.confirmPassword}
            onChange={handleChange}
            placeholder="Enter your password again"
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
          {isSubmitting ? "Creating account..." : "Create account"}
        </Button>
        <p className="text-center text-xs leading-5 text-content-muted">
          Your password is stored securely by the server and is never returned by the API.
        </p>
      </form>
    </AuthShell>
  );
};

export default Signup;
