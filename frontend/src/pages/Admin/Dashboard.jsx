import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
  FaBox,
  FaRupeeSign,
  FaTicketAlt,
  FaUsers,
} from "react-icons/fa";
import toast from "react-hot-toast";

import api from "../../services/api";
import {
  EmptyNotice,
  MetricCard,
  Panel,
  StatusPill,
} from "../../components/admin/AdminUI";
import {
  OrderStatusDonut,
  RevenueOverviewChart,
} from "../../components/admin/DashboardCharts";
import { formatAdminDate } from "../../utils/admin";
import { formatCurrency } from "../../utils/formatCurrency";

const Dashboard = () => {
  const [summary, setSummary] = useState(null);

  useEffect(() => {
    let active = true;
    api.get("/admin/dashboard/")
      .then(({ data }) => {
        if (active) setSummary(data);
      })
      .catch(() => {
        if (active) toast.error("Could not load the admin dashboard.");
      });
    return () => {
      active = false;
    };
  }, []);

  const metrics = summary
    ? [
        {
          label: "Total sales",
          value: formatCurrency(summary.salesTotal),
          note: "Excluding cancelled orders",
          icon: FaRupeeSign,
          tone: "green",
        },
        {
          label: "Orders",
          value: summary.orderCount,
          note: "All-time orders",
          icon: FaBox,
          tone: "orange",
        },
        {
          label: "Customers",
          value: summary.customerCount,
          note: "Registered shoppers",
          icon: FaUsers,
          tone: "blue",
        },
        {
          label: "Open tickets",
          value: summary.openTicketCount,
          note: `${summary.lowStockCount} products low in stock`,
          icon: FaTicketAlt,
          tone: "purple",
        },
      ]
    : [];

  return (
    <>

      {summary ? (
        <>
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
            {metrics.map((metric) => <MetricCard key={metric.label} {...metric} />)}
          </div>

          <div className="mt-6 grid gap-6 xl:grid-cols-2">
            <Panel
              title="Order Status Distribution"
              subtitle="All orders by current status"
            >
              <OrderStatusDonut
                data={summary.orderStatusDistribution || []}
              />
            </Panel>
            <Panel
              title="Revenue Overview"
              subtitle="Monthly revenue over the last six months, excluding cancelled orders"
            >
              <RevenueOverviewChart data={summary.revenueOverview || []} />
            </Panel>
          </div>

          <div className="mt-6 grid gap-6 "> 
            <Panel
              title="Recent orders"
              subtitle="Latest customer purchases"
              action={
                <Link to="/admin/orders" className="text-sm font-semibold text-brand-strong hover:text-brand-strong">
                  View all
                </Link>
              }
            >
              {summary.recentOrders.length ? (
                <div className="overflow-x-auto">
                  <table className="w-full min-w-[620px] text-left text-sm">
                    <thead className="bg-surface-muted text-xs capitalize tracking-wide text-content-muted">
                      <tr>
                        <th className="px-5 py-3 font-semibold">Order</th>
                        <th className="px-5 py-3 font-semibold">Customer</th>
                        <th className="px-5 py-3 font-semibold">Date</th>
                        <th className="px-5 py-3 font-semibold">Total</th>
                        <th className="px-5 py-3 font-semibold">Status</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-divider">
                      {summary.recentOrders.map((order) => (
                        <tr key={order.orderId}>
                          <td className="px-5 py-4 font-semibold text-content-primary">{order.orderId}</td>
                          <td className="px-5 py-4 text-content-secondary">{order.customer.fullName}</td>
                          <td className="px-5 py-4 text-content-muted">{formatAdminDate(order.orderDate)}</td>
                          <td className="px-5 py-4 font-medium">{formatCurrency(order.total)}</td>
                          <td className="px-5 py-4"><StatusPill status={order.status} /></td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              ) : (
                <EmptyNotice title="No orders yet" message="New customer orders will appear here." />
              )}
            </Panel>

            {/* <div className="space-y-6">
              <Panel title="Store health" subtitle="Things that may need your attention">
                <div className="space-y-4 p-5">
                  <Link to="/admin/products" className="flex items-center justify-between rounded-xl bg-warning-subtle p-4 hover:bg-warning-soft">
                    <span>
                      <span className="block text-sm font-semibold text-content-primary">Low stock products</span>
                      <span className="mt-1 block text-xs text-content-muted">5 units or fewer remaining</span>
                    </span>
                    <span className="text-lg font-bold text-warning-strong">{summary.lowStockCount}</span>
                  </Link>
                  <Link to="/admin/tickets" className="flex items-center justify-between rounded-xl bg-accent-subtle p-4 hover:bg-accent-soft">
                    <span>
                      <span className="block text-sm font-semibold text-content-primary">Support inbox</span>
                      <span className="mt-1 block text-xs text-content-muted">Open and active requests</span>
                    </span>
                    <span className="text-lg font-bold text-accent-strong">{summary.openTicketCount}</span>
                  </Link>
                </div>
              </Panel>
              <Panel title="Quick links">
                <div className="grid grid-cols-2 gap-3 p-5">
                  <Link to="/admin/homepage" className="rounded-xl border border-border p-4 text-sm font-semibold hover:border-brand-soft hover:bg-brand-subtle">
                    Homepage sections
                  </Link>
                  <Link to="/admin/customers" className="rounded-xl border border-border p-4 text-sm font-semibold hover:border-brand-soft hover:bg-brand-subtle">
                    Customer list
                  </Link>
                </div>
              </Panel>
            </div> */}
          </div>
        </>
      ) : (
        <div className="rounded-2xl border border-border bg-card p-10 text-center text-content-muted">
          Loading store metrics...
        </div>
      )}
    </>
  );
};

export default Dashboard;
