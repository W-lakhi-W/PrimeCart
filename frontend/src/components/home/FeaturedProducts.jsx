import { useEffect, useState } from "react";
import api from "../../services/api";
import ProductCard from "../product/ProductCard";
import SkeletonCard from "../common/SkeletonCard";

const FeaturedProducts = () => {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    api.get("/products?featured=true&limit=8")
      .then(({ data }) => {
        if (active) setProducts(data.products);
      })
      .catch((error) => {
        console.error("Failed to fetch featured products:", error);
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  return (
    <section
      className="mx-auto max-w-7xl px-4 py-16 sm:px-6 sm:py-20"
      aria-busy={loading}
    >
      <div className="text-center">
        <h2 className="text-3xl font-bold tracking-tight text-content-primary sm:text-4xl">
          Featured Products
        </h2>
        <p className="mt-3 text-content-muted">
          Handpicked products specially selected for you.
        </p>
      </div>

      {loading ? (
        <div
          role="status"
          aria-label="Loading featured products"
          className="mt-10 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4"
        >
          {[...Array(4)].map((_, index) => (
            <SkeletonCard key={index} />
          ))}
        </div>
      ) : (
        <div className="mt-10 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {products.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      )}
    </section>
  );
};

export default FeaturedProducts;