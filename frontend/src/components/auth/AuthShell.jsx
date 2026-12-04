import { Link } from "react-router-dom";
import { FaArrowRight, FaShoppingBag } from "react-icons/fa";

const AuthShell = ({ title, subtitle, children, footer, centered = false }) => (
  <section
    className={`${centered ? "flex flex-col" : ""} min-h-[calc(100vh-160px)] bg-surface-muted px-4 py-6 sm:px-6 sm:py-8 lg:py-6`}
  >
    <div
      className={`${centered ? "my-auto" : ""} mx-auto grid max-w-5xl overflow-hidden rounded-3xl bg-card shadow-xl shadow-border/70 lg:grid-cols-2`}
    >
      <div className="relative hidden min-h-[480px] flex-col justify-between overflow-hidden bg-sidebar p-8 text-on-strong lg:flex">
        <div className="absolute -right-20 -top-20 h-72 w-72 rounded-full bg-brand/30 blur-3xl" />
        <div className="absolute -bottom-28 -left-20 h-80 w-80 rounded-full bg-warning/20 blur-3xl" />
        <Link to="/" className="relative inline-flex items-center gap-3 text-2xl font-bold">
          <span className="rounded-xl bg-brand p-3">
            <FaShoppingBag />
          </span>
          PrimeCart
        </Link>
        <div className="relative max-w-md">
          <p className="mb-4 text-sm font-semibold capitalize tracking-[0.25em] text-brand-muted">
            Your next favorite is waiting
          </p>
          <h2 className="text-4xl font-bold leading-tight">
            Great finds. A smoother way to shop.
          </h2>
          <p className="mt-5 leading-7 text-sidebar-muted">
            Sign in to keep your orders together and make checkout simple.
          </p>
          <Link
            to="/products"
            className="mt-8 inline-flex items-center gap-3 font-semibold text-on-strong hover:text-brand-muted"
          >
            Explore the collection <FaArrowRight className="text-sm" />
          </Link>
        </div>
        <p className="relative text-sm text-content-subtle">
          Thoughtful picks, delivered with care.
        </p>
      </div>

      <div className="flex items-center p-5 sm:p-8 lg:p-8">
        <div className="mx-auto w-full max-w-md">
          <Link to="/" className="mb-5 inline-flex items-center gap-2 font-bold text-brand-strong lg:hidden">
            <FaShoppingBag /> PrimeCart
          </Link>
          <p className="text-sm font-semibold capitalize tracking-[0.2em] text-brand-strong">
            Welcome to PrimeCart
          </p>
          <h1 className="mt-2 text-3xl font-bold tracking-tight text-content-primary">
            {title}
          </h1>
          <p className="mt-1.5 text-content-muted">{subtitle}</p>
          <div className="mt-5">{children}</div>
          <div className="mt-5 border-t border-divider pt-4">{footer}</div>
        </div>
      </div>
    </div>
  </section>
);

export default AuthShell;
