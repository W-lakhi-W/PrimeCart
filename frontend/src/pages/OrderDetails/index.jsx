import { useEffect, useState } from "react";
import { useDispatch } from "react-redux";
import { useParams, Link } from "react-router-dom";
import toast from "react-hot-toast";

import { replaceOrder } from "../../redux/orderSlice";
import OrderTimeline from "../../components/order/OrderTimeline";
import { formatCurrency } from "../../utils/formatCurrency";
import formatOrderStatus from "../../utils/formatOrderStatus";
import api from "../../services/api";
import Button from "../../components/common/Button";

const OrderDetails = () => {
  const { orderId } = useParams();

  const dispatch = useDispatch();
  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(true);
  const [isCancelling, setIsCancelling] = useState(false);
  const [ticketOpen, setTicketOpen] = useState(false);
  const [ticketSubject, setTicketSubject] = useState("");
  const [ticketMessage, setTicketMessage] = useState("");
  const [ticketSubmitting, setTicketSubmitting] = useState(false);

  useEffect(() => {
    let active = true;
    api.get(`/orders/${encodeURIComponent(orderId)}/`)
      .then(({ data }) => {
        if (active) {
          setOrder(data);
        }
      })
      .catch(() => {
        if (active) {
          setOrder(null);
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
  }, [orderId]);

  const handleCancelOrder = async () => {
    setIsCancelling(true);
    try {
      const { data } = await api.patch(
        `/orders/${encodeURIComponent(order.orderId)}/`
      );
      setOrder(data);
      dispatch(replaceOrder(data));
      toast.success("Order cancelled successfully.");
    } catch {
      toast.error("Could not cancel this order.");
    } finally {
      setIsCancelling(false);
    }
  };

  const handleCreateTicket = async (event) => {
    event.preventDefault();
    setTicketSubmitting(true);
    try {
      await api.post("/support/tickets/", {
        subject: ticketSubject,
        message: ticketMessage,
        orderId: order.orderId,
      });
      setTicketSubject("");
      setTicketMessage("");
      setTicketOpen(false);
      toast.success("Support request sent. Our team will be in touch.");
    } catch (error) {
      toast.error(error.response?.data?.detail || "Could not send your request.");
    } finally {
      setTicketSubmitting(false);
    }
  };

  if (loading) {
    return (
      <section className="max-w-7xl mx-auto px-6 py-12 text-center text-content-muted">
        Loading order...
      </section>
    );
  }

  if (!order) {
    return (
      <section className="max-w-7xl mx-auto px-6 py-12 text-center">

        <h2 className="text-3xl font-bold">
          Order Not Found
        </h2>

        <Link
          to="/my-orders"
          className="inline-block mt-6 bg-brand text-on-strong px-6 py-3 rounded-lg"
        >
          Back To Orders
        </Link>

      </section>
    );
  }

  return (
    <section className="max-w-7xl mx-auto px-6 py-12">

      <h1 className="text-4xl font-bold mb-10">
        Order Details
      </h1>

      {/* Order Information */}

      <div className="bg-card shadow-md rounded-xl p-6">

        <div className="grid md:grid-cols-2 gap-8">

          <div>

            <h2 className="text-2xl font-bold mb-5">
              Order Information
            </h2>

            <p>
              <strong>Order ID :</strong> {order.orderId}
            </p>

            <p className="mt-2">
              <strong>Date :</strong> {order.orderDate}
            </p>

            <p className="mt-2">
              <strong>Status :</strong> {formatOrderStatus(order.status)}
            </p>
              
              {order.status === "Order Placed" && (
              <Button variant="danger" size="none" onClick={handleCancelOrder} disabled={isCancelling}
                className="mt-6 px-6 py-2"
                >
                {isCancelling ? "Cancelling..." : "Cancel Order"}
              </Button>
                )}
            <p className="mt-2">
              <strong>Payment :</strong> {order.paymentStatus}
            </p>

            <p className="mt-2">
              <strong>Total :</strong>
              {formatCurrency(order.total)}
            </p>

          </div>

          <div>

            <h2 className="text-2xl font-bold mb-5">
              Shipping Details
            </h2>

            <p>
              <strong>Name :</strong>
              {" "}
              {order.customer.fullName}
            </p>

            <p className="mt-2">
              <strong>Email :</strong>
              {" "}
              {order.customer.email}
            </p>

            <p className="mt-2">
              <strong>Phone :</strong>
              {" "}
              {order.customer.phone}
            </p>

            <p className="mt-2">
              <strong>Address :</strong>
              {" "}
              {order.customer.address}
            </p>

          </div>

        </div>

      </div>

      {/* Ordered Products */}

      <div className="bg-card shadow-md rounded-xl p-6 mt-10">

        <h2 className="text-2xl font-bold mb-6">
          Ordered Products
        </h2>

        <div className="space-y-5">

          {order.products.map((product) => (
            <div
              key={product.id}
              className="flex items-center gap-5 border-b pb-5"
            >

              <img
                src={product.thumbnail}
                alt={product.title}
                className="w-24 h-24 rounded-lg object-cover"
              />

              <div className="flex-1">

                <h3 className="font-semibold text-lg">
                  {product.title}
                </h3>

                <p className="text-content-muted">
                  {product.brand}
                </p>

              </div>

              <div className="text-right">

                <p>
                  Qty : {product.quantity}
                </p>

                <p className="font-bold mt-2">
                  {formatCurrency(product.price * product.quantity)}
                </p>

              </div>

            </div>
          ))}

        </div>

      </div>

      {/* Tracking */}

      <div className="mt-10">
        <OrderTimeline status={order.status} />
      </div>

      <div className="mt-8 rounded-xl border border-border bg-card p-6">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div>
            <h2 className="text-xl font-bold">Need help with this order?</h2>
            <p className="mt-1 text-sm text-content-muted">Send our support team a message.</p>
          </div>
          <Button
            variant="secondary"
            size="none"
            type="button"
            onClick={() => setTicketOpen((open) => !open)}
            className="px-5 py-2.5 text-sm font-semibold"
          >
            {ticketOpen ? "Close form" : "Contact support"}
          </Button>
        </div>
        {ticketOpen && (
          <form onSubmit={handleCreateTicket} className="mt-5 grid gap-4">
            <input
              value={ticketSubject}
              onChange={(event) => setTicketSubject(event.target.value)}
              minLength="3"
              maxLength="160"
              required
              placeholder="What can we help with?"
              className="form-control mt-0 px-4 py-2.5"
            />
            <textarea
              value={ticketMessage}
              onChange={(event) => setTicketMessage(event.target.value)}
              minLength="5"
              maxLength="4000"
              rows="4"
              required
              placeholder="Add details to help us resolve your request."
              className="form-control-area mt-0 px-4 py-2.5"
            />
            <Button
              variant="primary"
              size="none"
              type="submit"
              disabled={ticketSubmitting}
              className="justify-self-start px-5 py-3 font-semibold"
            >
              {ticketSubmitting ? "Sending..." : "Send support request"}
            </Button>
          </form>
        )}
      </div>

    </section>
  );
};

export default OrderDetails;