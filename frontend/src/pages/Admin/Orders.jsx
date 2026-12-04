import { useEffect, useState } from "react";
import toast from "react-hot-toast";

import api from "../../services/api";
import {
  EmptyNotice,
  Panel,
  StatusPill,
} from "../../components/admin/AdminUI";
import { formatAdminDate } from "../../utils/admin";
import { formatCurrency } from "../../utils/formatCurrency";
import formatOrderStatus from "../../utils/formatOrderStatus";
import { FilterSelect } from "../../components/common/FilterControls";

const statuses = [
  "Order Placed",
  "Packed",
  "Shipped",
  "Out For Delivery",
  "Delivered",
  "Cancelled",
];
const statusOptions = statuses.map((status) => ({
  value: status,
  label: formatOrderStatus(status),
}));

const Orders = () => {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [savingOrder, setSavingOrder] = useState("");

  useEffect(() => {
    let active = true;
    api.get("/admin/orders/")
      .then(({ data }) => {
        if (active) setOrders(data);
      })
      .catch(() => {
        if (active) toast.error("Could not load orders.");
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const changeStatus = async (order, nextStatus) => {
    setSavingOrder(order.orderId);
    try {
      const { data } = await api.patch(`/admin/orders/${encodeURIComponent(order.orderId)}/`, {
        status: nextStatus,
      });
      setOrders((current) =>
        current.map((item) => (item.orderId === data.orderId ? data : item))
      );
      toast.success("Order status updated.");
    } catch (error) {
      toast.error(error.response?.data?.status || "Could not update order status.");
    } finally {
      setSavingOrder("");
    }
  };

  return (
    <>
      <Panel title="All orders" subtitle={`${orders.length} total`}>
        {loading ? (
          <p className="p-8 text-center text-sm text-content-muted">Loading orders...</p>
        ) : orders.length ? (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[930px] text-left text-sm">
              <thead className="bg-surface-muted text-xs capitalize tracking-wide text-content-muted">
                <tr>
                  <th className="px-5 py-3 font-semibold">Order</th>
                  <th className="px-5 py-3 font-semibold">Customer</th>
                  <th className="px-5 py-3 font-semibold">Date</th>
                  <th className="px-5 py-3 font-semibold">Items</th>
                  <th className="px-5 py-3 font-semibold">Total</th>
                  <th className="px-5 py-3 font-semibold">Status</th>
                  <th className="px-5 py-3 font-semibold">Update</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-divider">
                {orders.map((order) => (
                  <tr key={order.orderId}>
                    <td className="px-5 py-4 font-semibold text-content-primary">{order.orderId}</td>
                    <td className="px-5 py-4">
                      <p className="font-medium text-content-primary">{order.customer.fullName}</p>
                      <p className="text-xs text-content-muted">{order.customer.email}</p>
                    </td>
                    <td className="px-5 py-4 text-content-muted">{formatAdminDate(order.orderDate)}</td>
                    <td className="px-5 py-4">{order.totalItems}</td>
                    <td className="px-5 py-4 font-semibold">{formatCurrency(order.total)}</td>
                    <td className="px-5 py-4"><StatusPill status={order.status} /></td>
                    <td className="px-5 py-4">
                      <FilterSelect
                        label={`Update status for ${order.orderId}`}
                        value={order.status}
                        options={statusOptions}
                        disabled={savingOrder === order.orderId || order.status === "Cancelled"}
                        onChange={(nextStatus) => changeStatus(order, nextStatus)}
                        className="w-40"
                      />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <EmptyNotice title="No orders yet" message="Orders placed by shoppers will appear here." />
        )}
      </Panel>
    </>
  );
};

export default Orders;
