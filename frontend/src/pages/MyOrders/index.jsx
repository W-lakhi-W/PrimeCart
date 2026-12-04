import { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { Link } from "react-router-dom";
import toast from "react-hot-toast";
import api from "../../services/api";
import { setOrders } from "../../redux/orderSlice";
import { formatCurrency } from "../../utils/formatCurrency";
import formatOrderStatus from "../../utils/formatOrderStatus";

const MyOrders = () => {
  const dispatch = useDispatch();
  const orders = useSelector((state) => state.orders.orders);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    api.get("/orders/")
      .then(({ data }) => {
        if (active) {
          dispatch(setOrders(data));
        }
      })
      .catch(() => {
        if (active) {
          toast.error("Could not load your orders.");
        }
      })
      .finally(() => {
        if (active) {
          setLoading(false);
        }
      });
    return () => {
      active = false;
    };
  }, [dispatch]);

  return (
    <section className="max-w-7xl mx-auto px-6 py-12">

      <h1 className="text-4xl font-bold mb-10">
        My Orders
      </h1>

      {loading ? (
        <p className="py-16 text-center text-content-muted">Loading your orders...</p>
      ) : orders.length === 0 ? (
        <div className="bg-card rounded-xl shadow-md p-10 text-center">

          <h2 className="text-3xl font-bold">
            No Orders Yet
          </h2>

          <p className="text-content-muted mt-3">
            You haven't placed any orders yet.
          </p>

          <Link
            to="/products"
            className="inline-block mt-6 bg-brand text-on-strong px-6 py-3 rounded-lg hover:bg-brand-hover"
          >
            Start Shopping
          </Link>

        </div>
      ) : (
        <div className="space-y-6">

          {orders.map((order) => (
            <div
              key={order.orderId}
              className="bg-card rounded-xl shadow-md p-6"
            >
              <div className="flex flex-col md:flex-row justify-between gap-5">

                <div>

                  <h2 className="text-xl font-bold">
                    Order ID
                  </h2>

                  <p className="text-content-secondary">
                    {order.orderId}
                  </p>

                  <p className="mt-3">
                    <strong>Date :</strong> {order.orderDate}
                  </p>

                  <p className="mt-2">
                    <strong>Items :</strong> {order.totalItems}
                  </p>

                  <p className="mt-2">
                    <strong>Total :</strong> 
                    {formatCurrency(order.total)}
                  </p>

                </div>

                <div className="flex flex-col justify-between">

                  <span className="bg-success-soft text-success-strong px-4 py-2 rounded-full text-center">
                    {formatOrderStatus(order.status)}
                  </span>

                  <Link
                    to={`/my-orders/${order.orderId}`}
                    className="mt-6 bg-brand text-on-strong px-6 py-3 rounded-lg text-center hover:bg-brand-hover"
                  >
                    View Details
                  </Link>

                </div>

              </div>

            </div>
          ))}

        </div>
      )}

    </section>
  );
};

export default MyOrders;