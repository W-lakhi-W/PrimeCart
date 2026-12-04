import { Link } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import { FaHeart, FaStar } from "react-icons/fa";
import toast from "react-hot-toast";
import { formatCurrency } from "../../utils/formatCurrency";
import { addToWishlist, removeFromWishlist } from "../../redux/wishlistSlice";
import Button from "../common/Button";
import Tooltip from "../common/Tooltip";

const ProductCard = ({ product }) => {
  const dispatch = useDispatch();
  const isWishlisted = useSelector((state) =>
    state.wishlist.wishlistItems.some((item) => item.id === product.id)
  );
  const originalPrice = Math.round(
    product.price / (1 - product.discountPercentage / 100)
  );

  const toggleWishlist = () => {
    if (isWishlisted) {
      dispatch(removeFromWishlist(product.id));
      toast.success("Product removed from wishlist.", {
        id: `wishlist-product-${product.id}`,
      });
      return;
    }

    dispatch(addToWishlist(product));
    toast.success("Product added to wishlist.", {
      id: `wishlist-product-${product.id}`,
    });
  };

  return (
    <div className="flex h-full flex-col overflow-hidden rounded-2xl border border-border bg-card shadow-md transition-all duration-300 group hover:-translate-y-0.5 hover:border-brand-focus hover:shadow-xl">

      {/* Product Image */}

      <div className="relative h-60 overflow-hidden bg-surface-subtle">

        <img
          src={product.thumbnail}
          alt={product.title}
          className="w-full h-60 object-cover group-hover:scale-105 transition duration-300"
        />

        {/* Discount Badge */}

        <span className="absolute top-3 left-3 bg-danger text-on-strong text-xs px-3 py-1 rounded-full">
          {Math.round(product.discountPercentage)}% Off
        </span>

        {/* Wishlist */}

        <div className="absolute right-3 top-3">
          <Tooltip
            content={isWishlisted ? "Remove from wishlist" : "Add to wishlist"}
            placement="bottom"
          >
            <Button
              variant="custom"
              size="none"
              type="button"
              aria-label={
                isWishlisted
                  ? `Remove ${product.title} from wishlist`
                  : `Add ${product.title} to wishlist`
              }
              aria-pressed={isWishlisted}
              onClick={toggleWishlist}
              className={`rounded-full bg-surface p-2 shadow transition hover:text-danger-text ${
                isWishlisted ? "text-danger-text" : "text-content-secondary"
              }`}
            >
              <FaHeart aria-hidden="true" />
            </Button>
          </Tooltip>
        </div>

      </div>

      {/* Product Details */}

      <div className="flex flex-1 flex-col p-5">

        {/* Brand */}

        <p className="text-sm text-brand-text font-medium">
          {product.brand}
        </p>

        {/* Title */}

        <h2 className="mt-2 min-h-[3.5rem] line-clamp-2 text-lg font-semibold">
          {product.title}
        </h2>

        {/* Rating */}

        <div className="flex items-center gap-2 mt-3">

          <FaStar className="text-rating" />

          <span className="text-sm">
            {product.rating}
          </span>

        </div>

        {/* Price */}

        <div className="flex items-center gap-3 mt-4">

          <span className="text-2xl font-bold">
           {formatCurrency(product.price)}
          </span>

          <span className="text-content-subtle line-through">
           {formatCurrency(originalPrice)}
          </span>

        </div>

        {/* View Button */}

        <div className="mt-auto pt-5">
          <Link
            to={`/products/${product.id}`}
            className="block rounded-lg bg-brand py-3 text-center text-on-strong transition hover:bg-brand-hover"
          >
            View Details
          </Link>
        </div>

      </div>

    </div>
  );
};

export default ProductCard;