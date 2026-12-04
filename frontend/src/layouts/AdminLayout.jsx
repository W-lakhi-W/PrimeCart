import { useState } from "react";
import { Link, NavLink, Outlet, useLocation, useNavigate } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import {
  FaBars,
  FaBox,
  FaChartLine,
  FaChevronLeft,
  FaClipboardList,
  FaHome,
  FaSignOutAlt,
  FaTicketAlt,
  FaTimes,
  FaUsers,
} from "react-icons/fa";
import toast from "react-hot-toast";

import api from "../services/api";
import { clearCredentials } from "../redux/authSlice";
import { setCartOwner } from "../redux/cartSlice";
import { clearOrders } from "../redux/orderSlice";
import Button from "../components/common/Button";
import ThemeToggle from "../components/common/ThemeToggle";
import Tooltip from "../components/common/Tooltip";

const navigation = [
  { label: "Dashboard", to: "/admin", icon: FaChartLine, end: true },
  { label: "Products", to: "/admin/products", icon: FaBox },
  { label: "Homepage", to: "/admin/homepage", icon: FaHome },
  { label: "Orders", to: "/admin/orders", icon: FaClipboardList },
  { label: "Support tickets", to: "/admin/tickets", icon: FaTicketAlt },
  { label: "Customers", to: "/admin/customers", icon: FaUsers },
];

const AdminLayout = () => {
  const dispatch = useDispatch();
  const location = useLocation();
  const { pathname } = location;
  const navigate = useNavigate();
  const { refresh, user } = useSelector((state) => state.auth);
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const activeNavigationItem = navigation.find(({ to, end }) =>
      end ? pathname === to : pathname === to || pathname.startsWith(`${to}/`)
    ) || navigation[0];
  const activeTabLabel = activeNavigationItem?.label || "";

  const signOut = async () => {
    try {
      await api.post("/auth/logout/", { refresh });
    } catch {
      toast.error("Your session has ended.");
    } finally {
      dispatch(setCartOwner(null));
      dispatch(clearCredentials());
      dispatch(clearOrders());
      navigate("/login");
    }
  };

  return (
    <div className="min-h-screen bg-surface-subtle text-content-primary">
      {sidebarOpen && (
        <Button
          variant="custom"
          size="none"
          type="button"
          aria-label="Close admin menu"
          onClick={() => setSidebarOpen(false)}
          className="fixed inset-0 z-30 bg-overlay/50 lg:hidden"
        />
      )}

      <aside
        className={`fixed inset-y-0 left-0 z-40 flex w-72 flex-col bg-sidebar text-on-strong transition-transform duration-200 lg:translate-x-0 ${
          sidebarOpen ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        <div className="flex h-20 items-center justify-between border-b border-sidebar-divider/10 px-6">
          <Link to="/admin" className="flex items-center gap-3 text-xl font-bold">
            <span className="rounded-xl bg-brand p-2.5">
              <FaBox />
            </span>
            <span>PrimeCart <span className="text-brand-muted">Admin</span></span>
          </Link>
          <Tooltip content="Close menu" placement="bottom">
            <Button
              variant="custom"
              size="none"
              type="button"
              className="rounded-md p-2 text-sidebar-muted hover:bg-sidebar-highlight/10 lg:hidden"
              aria-label="Close menu"
              onClick={() => setSidebarOpen(false)}
            >
              <FaTimes aria-hidden="true" />
            </Button>
          </Tooltip>
        </div>

        <div className="px-6 pb-3 pt-8 text-xs font-semibold capitalize tracking-[0.18em] text-content-muted">
          Workspace
        </div>
        <nav className="space-y-1 px-3">
          {navigation.map(({ label, to, icon: Icon, end }) => (
            <NavLink
              key={to}
              to={to}
              end={end}
              onClick={() => setSidebarOpen(false)}
              className={({ isActive }) =>
                `flex items-center gap-3 rounded-xl px-4 py-3 text-sm font-medium transition ${
                  isActive
                    ? "bg-brand text-on-strong shadow-lg shadow-sidebar/30"
                    : "text-sidebar-muted hover:bg-sidebar-highlight/10 hover:text-on-strong"
                }`
              }
            >
              <Icon className="text-base" />
              {label}
            </NavLink>
          ))}
        </nav>

        <div className="mt-auto border-t border-sidebar-divider/10 p-4">
          <Link
            to="/"
            className="mb-2 flex items-center gap-3 rounded-xl px-4 py-3 text-sm text-sidebar-muted hover:bg-sidebar-highlight/10 hover:text-on-strong"
          >
            <FaChevronLeft />
            Back to storefront
          </Link>
          <Button
            variant="custom"
            size="none"
            type="button"
            onClick={signOut}
            className="flex w-full items-center gap-3 rounded-md px-4 py-3 text-sm text-sidebar-muted hover:bg-sidebar-highlight/10 hover:text-on-strong"
          >
            <FaSignOutAlt />
            Sign out
          </Button>
        </div>
      </aside>

      <div className="lg:pl-72">
        <header className="sticky top-0 z-20 flex h-20 items-center justify-between border-b border-divider bg-surface/95 px-4 backdrop-blur sm:px-8">
          <div className="flex items-center gap-3">
            <Tooltip content="Open admin menu" placement="bottom">
              <Button
                variant="custom"
                size="none"
                type="button"
                onClick={() => setSidebarOpen(true)}
                className="rounded-md border border-border p-2.5 text-content-secondary lg:hidden"
                aria-label="Open admin menu"
              >
                <FaBars aria-hidden="true" />
              </Button>
            </Tooltip>
            <p className="text-xl font-semibold text-content-primary">
              {activeTabLabel}
            </p>
          </div>
          <div className="flex items-center gap-3">
            <ThemeToggle />
            <div className="hidden text-right sm:block">
              <p className="text-sm font-semibold">{user?.fullName}</p>
              <p className="text-xs text-content-muted">{user?.email}</p>
            </div>
            <div className="flex h-10 w-10 items-center justify-center rounded-full bg-brand-soft font-bold text-brand-strong">
              {user?.fullName?.charAt(0)?.toUpperCase() || "A"}
            </div>
          </div>
        </header>
        <main className="mx-auto max-w-[1500px] p-4 sm:p-8">
          <Outlet />
        </main>
      </div>
    </div>
  );
};

export default AdminLayout;
