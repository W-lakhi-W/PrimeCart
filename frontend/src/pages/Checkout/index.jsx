import { useState } from "react";
import { useSelector, useDispatch } from "react-redux";
import { useNavigate } from "react-router-dom";

import { placeOrder } from "../../redux/orderSlice";
import { clearCart } from "../../redux/cartSlice";
import { formatCurrency } from "../../utils/formatCurrency";
import Button from "../../components/common/Button";
import api from "../../services/api";

import toast from "react-hot-toast";

const Checkout = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();

  const cartItems = useSelector((state) => state.cart.cartItems);
  const user = useSelector((state) => state.auth.user);

  const [formData, setFormData] = useState({
    fullName: user?.fullName || "",
    email: user?.email || "",
    phone: "",
    address: "",
  });
  const [isSubmitting, setIsSubmitting] = useState(false);

  const subtotal = cartItems.reduce(
    (total, item) => total + item.price * item.quantity,
    0
  );

  const shipping = subtotal > 0 ? 10 : 0;
  const total = subtotal + shipping;

  const handleChange = (e) => {
    setFormData((prev) => ({
      ...prev,
      [e.target.name]: e.target.value,
    }));
  };

  const handlePlaceOrder = async () => {
    if (
      !formData.fullName ||
      !formData.email ||
      !formData.phone ||
      !formData.address
    ) {
      toast.error("Please fill all billing details.");
      return;
    }

    if (cartItems.length === 0) {
     toast.error("Your cart is empty.");
      return;
    }

    setIsSubmitting(true);
    try {
      const { data: order } = await api.post("/orders/", {
        customer: formData,
        products: cartItems.map(({ id, quantity }) => ({ id, quantity })),
      });

      dispatch(placeOrder(order));
      dispatch(clearCart());
      toast.success("🎉 Order placed successfully!");
      navigate("/my-orders");
    } catch (error) {
      const detail = error.response?.data?.products;
      toast.error(
        typeof detail === "string"
          ? detail
          : "Unable to place your order. Please try again."
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <section className="max-w-7xl mx-auto px-6 py-12">

      <h1 className="text-4xl font-bold mb-10">
        Checkout
      </h1>

      <div className="grid lg:grid-cols-2 gap-10">

        {/* Billing Form */}

        <div className="bg-card shadow rounded-xl p-6">

          <h2 className="text-2xl font-bold mb-6">
            Billing Details
          </h2>

          <div className="space-y-4">

            <input
              type="text"
              name="fullName"
              placeholder="Full Name"
              value={formData.fullName}
              onChange={handleChange}
              className="form-control mt-0 px-4 py-2.5"
            />

            <input
              type="email"
              name="email"
              placeholder="Email"
              value={formData.email}
              onChange={handleChange}
              className="form-control mt-0 px-4 py-2.5"
            />

            <input
              type="text"
              name="phone"
              placeholder="Phone"
              value={formData.phone}
              onChange={handleChange}
              className="form-control mt-0 px-4 py-2.5"
            />

            <textarea
              rows="4"
              name="address"
              placeholder="Shipping Address"
              value={formData.address}
              onChange={handleChange}
              className="form-control-area mt-0 px-4 py-2.5"
            />

          </div>

        </div>

        {/* Order Summary */}

        <div className="bg-card shadow rounded-xl p-6 h-fit">

          <h2 className="text-2xl font-bold mb-6">
            Order Summary
          </h2>

          <div className="space-y-4">

            <div className="flex justify-between">
              <span>Items</span>
              <span>{cartItems.length}</span>
            </div>

            <div className="flex justify-between">
              <span>Subtotal</span>
              <span>{formatCurrency(subtotal)}</span>
            </div>

            <div className="flex justify-between">
              <span>Shipping</span>
              <span>{formatCurrency(shipping)}</span>
            </div>

            <hr />

            <div className="flex justify-between text-xl font-bold">
              <span>Total</span>
              <span>{formatCurrency(total)}</span>
            </div>

          </div>

          <Button
            variant="primary"
            size="none"
            onClick={handlePlaceOrder}
            disabled={isSubmitting}
            className="mt-8 w-full py-3"
          >
            {isSubmitting ? "Placing Order..." : "Place Order"}
          </Button>

        </div>

      </div>

    </section>
  );
};

export default Checkout;