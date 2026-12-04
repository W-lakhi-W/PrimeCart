import { useEffect, useState } from "react";
import { FaSearch } from "react-icons/fa";
import toast from "react-hot-toast";

import api from "../../services/api";
import { EmptyNotice, Panel } from "../../components/admin/AdminUI";
import { formatAdminDate } from "../../utils/admin";

const Customers = () => {
  const [customers, setCustomers] = useState([]);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [savingCustomerId, setSavingCustomerId] = useState("");

  const loadCustomers = async (query = "") => {
    try {
      const { data } = await api.get("/admin/customers/", {
        params: query ? { q: query } : {},
      });
      setCustomers(data);
    } catch {
      toast.error("Could not load customers.");
    } finally {
      setLoading(false);
    }
  };

  const updateCustomerStatus = async (customer, isActive) => {
    if (customer.isActive === isActive) return;

    setSavingCustomerId(customer.id);
    try {
      const { data } = await api.patch(
        `/admin/customers/${encodeURIComponent(customer.id)}/`,
        { isActive }
      );
      setCustomers((current) =>
        current.map((item) =>
          item.id === data.id ? { ...item, isActive: data.isActive } : item
        )
      );
      toast.success(data.isActive ? "Customer activated." : "Customer deactivated.");
    } catch (error) {
      toast.error(
        error.response?.data?.isActive ||
          error.response?.data?.detail ||
          "Could not update customer status."
      );
    } finally {
      setSavingCustomerId("");
    }
  };

  useEffect(() => {
    let active = true;
    api.get("/admin/customers/")
      .then(({ data }) => {
        if (active) setCustomers(data);
      })
      .catch(() => {
        if (active) toast.error("Could not load customers.");
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  return (
    <>
      <Panel
        title={`${customers.length} customers`}
        subtitle="Customer accounts"
        action={
          <form
            className="relative"
            onSubmit={(event) => {
              event.preventDefault();
              setLoading(true);
              loadCustomers(search);
            }}
          >
            <FaSearch className="absolute left-3 top-1/2 -translate-y-1/2 text-content-subtle" />
            <input
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Search email"
              className="form-control mt-0 py-2.5 pl-9 pr-3 sm:w-64"
            />
          </form>
        }
      >
        {loading ? (
          <p className="p-8 text-center text-sm text-content-muted">Loading customers...</p>
        ) : customers.length ? (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[760px] text-left text-sm">
              <thead className="bg-surface-muted text-xs capitalize tracking-wide text-content-muted">
                <tr>
                  <th className="px-5 py-3 font-semibold">Customer</th>
                  <th className="px-5 py-3 font-semibold">Joined</th>
                  <th className="px-5 py-3 font-semibold">Orders</th>
                  <th className="px-5 py-3 font-semibold">Account</th>
                  <th className="px-5 py-3 font-semibold">Active</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-divider">
                {customers.map((customer) => (
                  <tr key={customer.id}>
                    <td className="px-5 py-4">
                      <p className="font-semibold text-content-primary">{customer.fullName}</p>
                      <p className="text-xs text-content-muted">{customer.email}</p>
                    </td>
                    <td className="px-5 py-4 text-content-muted">{formatAdminDate(customer.dateJoined)}</td>
                    <td className="px-5 py-4 font-medium">{customer.orderCount}</td>
                    <td className="px-5 py-4">
                      <span className={`rounded-full px-3 py-1 text-xs font-semibold ${customer.isActive ? "bg-success-subtle text-success-strong" : "bg-surface-subtle text-content-secondary"}`}>
                        {customer.isActive ? "Active" : "Inactive"}
                      </span>
                    </td>
                    <td className="px-5 py-4">
                      <label
                        className={`group inline-flex items-center ${
                          savingCustomerId === customer.id ? "cursor-not-allowed" : "cursor-pointer"
                        }`}
                        aria-busy={savingCustomerId === customer.id}
                      >
                        <input
                          type="checkbox"
                          role="switch"
                          checked={customer.isActive}
                          aria-checked={customer.isActive}
                          aria-label={`${customer.isActive ? "Deactivate" : "Activate"} ${customer.fullName} account`}
                          disabled={savingCustomerId === customer.id}
                          onChange={(event) => updateCustomerStatus(customer, event.target.checked)}
                          className="peer sr-only"
                        />
                        <span
                          aria-hidden="true"
                          className={`relative h-6 w-10 shrink-0 rounded-full border transition-colors duration-200 peer-focus-visible:outline-none peer-focus-visible:ring-2 peer-focus-visible:ring-brand-focus peer-focus-visible:ring-offset-2 peer-focus-visible:ring-offset-surface peer-disabled:cursor-not-allowed peer-disabled:opacity-60 ${
                            customer.isActive
                              ? "border-success bg-success group-hover:bg-success-strong"
                              : "border-border bg-surface-subtle group-hover:border-border-strong group-hover:bg-surface-muted"
                          }`}
                        >
                          <span
                            className={`absolute left-1 top-1 h-4 w-4 rounded-full bg-white shadow-md transition-transform duration-200 ease-in-out ${
                              customer.isActive ? "translate-x-4" : "translate-x-0"
                            }`}
                          />
                        </span>
                      </label>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <EmptyNotice title="No customers found" message="Try a different search." />
        )}
      </Panel>
    </>
  );
};

export default Customers;
