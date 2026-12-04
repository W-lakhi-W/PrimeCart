import { Link } from "react-router-dom";
import { useSelector } from "react-redux";
import { FaArrowRight, FaShoppingCart } from "react-icons/fa";

import CartItem from "../../components/cart/CartItem";
import CartSummary from "../../components/cart/CartSummary";

const Cart = () => {
  const cartItems = useSelector((state) => state.cart.cartItems);

  return (
    <section className="max-w-7xl mx-auto px-6 py-12">

      <h1 className="text-4xl font-bold mb-10">
        Shopping Cart
      </h1>

      {cartItems.length === 0 ? (
        <section className="flex min-h-[360px] flex-col items-center justify-center rounded-2xl border border-divider bg-surface-subtle px-6 py-14 text-center sm:px-10">
          <span className="flex h-16 w-16 items-center justify-center rounded-full bg-brand-soft text-brand-text">
            <FaShoppingCart aria-hidden="true" className="text-2xl" />
          </span>
          <h2 className="mt-6 text-2xl font-bold sm:text-3xl">
            Your cart is waiting
          </h2>
          <p className="mx-auto mt-3 max-w-md text-content-muted">
            Your cart is empty for now. Browse products and add something you love.
          </p>
          <Link
            to="/products"
            className="mt-7 inline-flex items-center gap-2 rounded-xl bg-brand px-6 py-3 font-semibold text-on-strong shadow-sm transition hover:bg-brand-hover"
          >
            Discover products
            <FaArrowRight aria-hidden="true" className="text-sm" />
          </Link>
        </section>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-10">

          {/* Cart Items */}

          <div className="lg:col-span-2 space-y-6">

            {cartItems.map((item) => (
              <CartItem
                key={item.id}
                item={item}
              />
            ))}

          </div>

          {/* Cart Summary */}

          <div>

            <CartSummary />

          </div>

        </div>
      )}

    </section>
  );
};

export default Cart;