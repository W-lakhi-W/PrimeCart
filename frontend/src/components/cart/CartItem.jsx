import { useDispatch } from "react-redux";
import {
  increaseQuantity,
  decreaseQuantity,
  removeFromCart,
} from "../../redux/cartSlice";
import { formatCurrency } from "../../utils/formatCurrency";
import Button from "../common/Button";
import Tooltip from "../common/Tooltip";

const CartItem = ({ item }) => {
  const dispatch = useDispatch();

  return (
    <div className="flex flex-col items-center justify-between gap-6 rounded-xl border border-border bg-card p-5 shadow-md transition-colors hover:border-brand-focus md:flex-row">

      {/* Product Image */}

      <div className="flex items-center gap-5">

        <img
          src={item.thumbnail}
          alt={item.title}
          className="w-28 h-28 object-cover rounded-lg"
        />

        <div>

          <h2 className="text-xl font-semibold">
            {item.title}
          </h2>

          <p className="text-brand-text mt-1">
            {item.brand}
          </p>

          <h3 className="text-2xl font-bold mt-3">
           {formatCurrency(item.price)}
          </h3>

        </div>

      </div>

      {/* Quantity */}

      <div className="flex items-center gap-4">

        <Tooltip content="Decrease quantity">
          <Button
            variant="custom"
            size="none"
            type="button"
            aria-label="Decrease quantity"
            onClick={() => dispatch(decreaseQuantity(item.id))}
            className="rounded-md border px-4 py-2 hover:bg-surface-subtle"
          >
            -
          </Button>
        </Tooltip>

        <span className="text-xl font-semibold">
          {item.quantity}
        </span>

        <Tooltip content="Increase quantity">
          <Button
            variant="custom"
            size="none"
            type="button"
            aria-label="Increase quantity"
            onClick={() => dispatch(increaseQuantity(item.id))}
            className="rounded-md border px-4 py-2 hover:bg-surface-subtle"
          >
            +
          </Button>
        </Tooltip>

      </div>

      {/* Total */}

      <div>

        <h2 className="text-2xl font-bold">
         {formatCurrency(item.price * item.quantity)}
        </h2>

      </div>

      {/* Remove */}

      <Button
        variant="danger"
        size="none"
        onClick={() => dispatch(removeFromCart(item.id))}
        className="px-5 py-2"
      >
        Remove
      </Button>

    </div>
  );
};

export default CartItem;