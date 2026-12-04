import { useState } from "react";
import { Link, NavLink, useNavigate } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import {
  FaBars,
  FaHeart,
  FaShoppingCart,
  FaBoxOpen,
  FaSignOutAlt,
  FaShoppingBag,
  FaTimes,
  FaUserCircle,
} from "react-icons/fa";
import toast from "react-hot-toast";
import api from "../../services/api";
import { clearCredentials } from "../../redux/authSlice";
import { setCartOwner } from "../../redux/cartSlice";
import { clearOrders } from "../../redux/orderSlice";
import Button from "../common/Button";
import ThemeToggle from "../common/ThemeToggle";
import Tooltip from "../common/Tooltip";

const Navbar = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const cartItems = useSelector((state) => state.cart.cartItems);
  const { access, refresh, user } = useSelector((state) => state.auth);

  const wishlistItems = useSelector(
    (state) => state.wishlist.wishlistItems
  );

  const orders = useSelector(
    (state) => state.orders.orders
  );

  const handleLogout = async () => {
    try {
      await api.post("/auth/logout/", { refresh });
    } catch {
      toast.error("Your session ended. You have been signed out.");
    } finally {
      dispatch(setCartOwner(null));
      dispatch(clearCredentials());
      dispatch(clearOrders());
      navigate("/");
    }
  };

  return (
    <header className="shadow-md sticky top-0 bg-surface z-50">

      <nav className="relative mx-auto flex max-w-7xl items-center justify-between gap-2 px-4 py-3 sm:gap-4 sm:px-6 sm:py-4">

        {/* Logo */}

        <Link
          to="/"
          className="inline-flex items-center gap-2 text-xl font-bold text-brand-text sm:text-2xl"
        >
          <span className="inline-flex rounded-lg bg-brand p-2 text-on-strong">
            <FaShoppingBag aria-hidden="true" />
          </span>
          <span>PrimeCart</span>
        </Link>

        {/* Navigation */}

        <div className="hidden items-center gap-4 lg:flex lg:gap-8">

          <NavLink
            to="/"
            end
            className={({ isActive }) =>
              `font-medium transition-colors ${
                isActive
                  ? "text-brand-text"
                  : "text-content-secondary hover:text-brand-text"
              }`
            }
          >
            Home
          </NavLink>

          <NavLink
            to="/products"
            className={({ isActive }) =>
              `font-medium transition-colors ${
                isActive
                  ? "text-brand-text"
                  : "text-content-secondary hover:text-brand-text"
              }`
            }
          >
            Products
          </NavLink>

          {/* My Orders */}

         {access && <NavLink
          to="/my-orders"
          className={({ isActive }) =>
          `relative flex items-center gap-2 font-medium transition-colors ${
           isActive
             ? "text-brand-text"
             : "text-content-secondary hover:text-brand-text"
          }`
  }
>
            <FaBoxOpen />

            <span>Orders</span>

            {orders.length > 0 && (
              <span className="absolute -top-2 -right-3 bg-info text-on-strong text-xs px-2 rounded-full">
                {orders.length}
              </span>
            )}
          </NavLink>}

          {/* Wishlist */}

          <Tooltip content="Wishlist" placement="bottom">
            <NavLink
              to="/wishlist"
              aria-label="Wishlist"
              className={({ isActive }) =>
                `relative p-1 transition-colors ${
                  isActive
                    ? "text-brand-text"
                    : "text-content-secondary hover:text-brand-text"
                }`
              }
            >
              <FaHeart size={22} aria-hidden="true" />
              {wishlistItems.length > 0 && (
                <span className="absolute -top-2 -right-3 rounded-full bg-danger px-2 text-xs text-on-strong">
                  {wishlistItems.length}
                </span>
              )}
            </NavLink>
          </Tooltip>

          {/* Cart */}

          <Tooltip content="Shopping cart" placement="bottom">
            <NavLink
              to="/cart"
              aria-label="Shopping cart"
              className={({ isActive }) =>
                `relative p-1 transition-colors ${
                  isActive
                    ? "text-brand-text"
                    : "text-content-secondary hover:text-brand-text"
                }`
              }
            >
              <FaShoppingCart size={22} aria-hidden="true" />
              {cartItems.length > 0 && (
                <span className="absolute -top-2 -right-3 rounded-full bg-brand px-2 text-xs text-on-strong">
                  {cartItems.length}
                </span>
              )}
            </NavLink>
          </Tooltip>

          <ThemeToggle />

          {user ? (
            <div className="flex items-center gap-3 pl-4">
              {user.isStaff && (
                <Link
                  to="/admin"
                  className="hidden text-sm font-semibold text-brand-strong hover:text-brand-strong md:inline"
                >
                  Admin
                </Link>
              )}
              <span className="hidden items-center gap-2 text-sm font-medium text-content-secondary md:flex">
                <FaUserCircle className="text-lg text-brand-text" />
                {user.fullName.split(" ")[0]}
              </span>
              <Button
                variant="custom"
                size="none"
                type="button"
                onClick={handleLogout}
                className="flex items-center gap-2 rounded-md text-sm font-medium text-content-secondary transition hover:text-brand-strong"
                aria-label="Sign out"
              >
                <FaSignOutAlt />
                <span className="hidden sm:inline">Sign out</span>
              </Button>
            </div>
          ) : (
            <div className="flex items-center gap-3 pl-4 text-sm font-semibold">
              <Link to="/login" className="text-content-secondary hover:text-brand-strong">Sign in</Link>
              <Link to="/signup" className="rounded-lg bg-brand px-3 py-2 text-on-strong hover:bg-brand-hover">Join</Link>
            </div>
          )}

        </div>

        <div className="flex items-center gap-2 lg:hidden sm:gap-3">
          <Tooltip content="Wishlist" placement="bottom">
            <NavLink
              to="/wishlist"
              aria-label="Wishlist"
              className={({ isActive }) =>
                `relative p-1 transition-colors ${
                  isActive
                    ? "text-brand-text"
                    : "text-content-secondary hover:text-brand-text"
                }`
              }
            >
              <FaHeart size={20} aria-hidden="true" />
              {wishlistItems.length > 0 && (
                <span className="absolute -right-2 -top-1 rounded-full bg-danger px-1.5 text-xs text-on-strong">
                  {wishlistItems.length}
                </span>
              )}
            </NavLink>
          </Tooltip>

          <Tooltip content="Shopping cart" placement="bottom">
            <NavLink
              to="/cart"
              aria-label="Shopping cart"
              className={({ isActive }) =>
                `relative p-1 transition-colors ${
                  isActive
                    ? "text-brand-text"
                    : "text-content-secondary hover:text-brand-text"
                }`
              }
            >
              <FaShoppingCart size={20} aria-hidden="true" />
              {cartItems.length > 0 && (
                <span className="absolute -right-2 -top-1 rounded-full bg-brand px-1.5 text-xs text-on-strong">
                  {cartItems.length}
                </span>
              )}
            </NavLink>
          </Tooltip>

          <ThemeToggle />

          <Button
            variant="custom"
            size="none"
            type="button"
            aria-label={mobileMenuOpen ? "Close menu" : "Open menu"}
            aria-expanded={mobileMenuOpen}
            aria-controls="mobile-primary-navigation"
            onClick={() => setMobileMenuOpen((isOpen) => !isOpen)}
            className="rounded-lg p-2 text-content-secondary transition hover:bg-surface-muted"
          >
            {mobileMenuOpen ? (
              <FaTimes aria-hidden="true" />
            ) : (
              <FaBars aria-hidden="true" />
            )}
          </Button>
        </div>

        {mobileMenuOpen && (
          <div
            id="mobile-primary-navigation"
            className="absolute left-0 right-0 top-full z-50 border-t border-divider bg-card px-4 py-4 shadow-xl lg:hidden"
          >
            <nav aria-label="Mobile navigation" className="flex flex-col gap-1">
              <NavLink
                to="/"
                end
                onClick={() => setMobileMenuOpen(false)}
                className={({ isActive }) =>
                  `rounded-lg px-4 py-3 font-medium transition ${
                    isActive
                      ? "bg-brand-subtle text-brand-strong"
                      : "text-content-secondary hover:bg-surface-muted"
                  }`
                }
              >
                Home
              </NavLink>
              <NavLink
                to="/products"
                onClick={() => setMobileMenuOpen(false)}
                className={({ isActive }) =>
                  `rounded-lg px-4 py-3 font-medium transition ${
                    isActive
                      ? "bg-brand-subtle text-brand-strong"
                      : "text-content-secondary hover:bg-surface-muted"
                  }`
                }
              >
                Products
              </NavLink>
              {access && (
                <NavLink
                  to="/my-orders"
                  onClick={() => setMobileMenuOpen(false)}
                  className={({ isActive }) =>
                    `flex items-center justify-between rounded-lg px-4 py-3 font-medium transition ${
                      isActive
                        ? "bg-brand-subtle text-brand-strong"
                        : "text-content-secondary hover:bg-surface-muted"
                    }`
                  }
                >
                  Orders
                  {orders.length > 0 && (
                    <span className="rounded-full bg-info px-2 py-0.5 text-xs text-on-strong">
                      {orders.length}
                    </span>
                  )}
                </NavLink>
              )}
            </nav>

            {user ? (
              <div className="mt-3 border-t border-divider pt-3">
                <p className="px-4 font-semibold text-content-primary">
                  {user.fullName}
                </p>
                <p className="px-4 text-sm text-content-muted">{user.email}</p>
                {user.isStaff && (
                  <Link
                    to="/admin"
                    onClick={() => setMobileMenuOpen(false)}
                    className="mt-2 block rounded-lg px-4 py-3 font-medium text-content-secondary hover:bg-surface-muted"
                  >
                    Admin
                  </Link>
                )}
                <Button
                  variant="custom"
                  size="none"
                  type="button"
                  onClick={() => {
                    setMobileMenuOpen(false);
                    handleLogout();
                  }}
                  className="mt-1 flex w-full items-center gap-2 rounded-lg px-4 py-3 text-content-secondary hover:bg-surface-muted"
                >
                  <FaSignOutAlt aria-hidden="true" />
                  Sign out
                </Button>
              </div>
            ) : (
              <div className="mt-3 flex gap-3 border-t border-divider pt-4">
                <Link
                  to="/login"
                  onClick={() => setMobileMenuOpen(false)}
                  className="flex-1 rounded-lg border border-border px-4 py-3 text-center font-semibold text-content-secondary"
                >
                  Sign in
                </Link>
                <Link
                  to="/signup"
                  onClick={() => setMobileMenuOpen(false)}
                  className="flex-1 rounded-lg bg-brand px-4 py-3 text-center font-semibold text-on-strong"
                >
                  Join
                </Link>
              </div>
            )}
          </div>
        )}

      </nav>

    </header>
  );
};

export default Navbar;