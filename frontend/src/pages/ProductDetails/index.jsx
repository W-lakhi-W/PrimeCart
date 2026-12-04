import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { useDispatch } from "react-redux";
import { FaStar } from "react-icons/fa";
import toast from "react-hot-toast";

import api from "../../services/api";
import { addToCart } from "../../redux/cartSlice";
import { addToWishlist } from "../../redux/wishlistSlice";
import Button from "../../components/common/Button";
import SkeletonCard from "../../components/common/SkeletonCard";
import { formatCurrency } from "../../utils/formatCurrency";
import Tooltip from "../../components/common/Tooltip";

const ProductDetails = () => {
  const { id } = useParams();
  const dispatch = useDispatch();

  const [product, setProduct] = useState(null);
  const [selectedImage, setSelectedImage] = useState("");
  const [loading, setLoading] = useState(true);
  const [quantity, setQuantity] = useState(1);

  useEffect(() => {
    let active = true;
    api.get(`/products/${id}`)
      .then(({ data }) => {
        if (active) {
          setProduct(data);
          setSelectedImage(data.thumbnail);
        }
      })
      .catch(() => {
        if (active) toast.error("Could not load this product.");
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [id]);

  const handleAddToCart = () => {
    dispatch(
      addToCart({
        ...product,
        quantity,
      })
    );

      toast.success("Product added to cart");
  };

  const handleWishlist = () => {
    dispatch(addToWishlist(product));
    toast.success("Product added to wishlist");
  };

 if (loading) {
  return (
    <section className="max-w-7xl mx-auto px-6 py-12">
      <SkeletonCard />
    </section>
  );
}

  if (!product) {
    return (
      <section className="mx-auto max-w-7xl px-6 py-12 text-center">
        <h1 className="text-2xl font-bold">Product not found</h1>
        <Link to="/products" className="mt-4 inline-block text-brand-text hover:underline">
          Browse products
        </Link>
      </section>
    );
  }

  return (
    <section className="max-w-7xl mx-auto px-6 py-12">
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-12">

        {/* Image */}

        <div>

  {/* Main Image */}

  <img
    src={selectedImage}
    alt={product.title}
    className="w-full h-[450px] object-contain bg-card rounded-2xl shadow-lg p-6"
  />

  {/* Main Image  */}

  <div className="flex gap-4 mt-6 flex-wrap">

    {product.images.map((image, index) => (

      <img
        key={index}
        src={image}
        alt={`Product ${index + 1}`}
        onClick={() => setSelectedImage(image)}
        className={`w-24 h-24 object-cover rounded-xl border-2 cursor-pointer transition ${
          selectedImage === image
            ? "border-brand"
            : "border hover:border-brand-focus"
        }`}
      />

    ))}

  </div>

</div>

        {/* Details */}

        <div>

          <p className="text-brand-text font-medium">
            {product.brand}
          </p>

          <h1 className="text-4xl font-bold mt-2">
            {product.title}
          </h1>

          <div className="flex items-center gap-2 mt-4">

            <FaStar className="text-rating" />

            <span>{product.rating}</span>

          </div>

          <h2 className="text-3xl font-bold mt-6">
            {formatCurrency(product.price)}
          </h2>

          <p className="text-content-secondary mt-6 leading-7">
            {product.description}
          </p>

          <p className="mt-5">
            <strong>Category :</strong> {product.category}
          </p>

          <p className="mt-2">
            <strong>Stock :</strong> {product.stock}
          </p>

          {/* Quantity */}

          <div className="flex items-center gap-4 mt-8">

            <Tooltip content="Decrease quantity">
              <Button
                variant="custom"
                size="none"
                type="button"
                aria-label="Decrease quantity"
                onClick={() =>
                  quantity > 1 && setQuantity(quantity - 1)
                }
                className="rounded-md border px-4 py-2"
              >
                -
              </Button>
            </Tooltip>

            <span className="text-xl font-semibold">
              {quantity}
            </span>

            <Tooltip content="Increase quantity">
              <Button
                variant="custom"
                size="none"
                type="button"
                aria-label="Increase quantity"
                onClick={() =>
                  setQuantity(quantity + 1)
                }
                className="rounded-md border px-4 py-2"
              >
                +
              </Button>
            </Tooltip>

          </div>

          {/* Buttons */}

          <div className="flex gap-4 mt-8">

            <Button
              variant="primary"
              size="none"
              onClick={handleAddToCart}
              className="px-8 py-3"
            >
              Add To Cart
            </Button>

            <Button
              variant="custom"
              size="none"
              onClick={handleWishlist}
              className="border border-strong px-8 py-3 rounded-md hover:bg-action-secondary hover:text-on-strong"
            >
              Wishlist
            </Button>

          </div>

        </div>

      </div>
    </section>
  );
};

export default ProductDetails;