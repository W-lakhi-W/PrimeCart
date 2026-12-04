import { useEffect, useMemo, useState } from "react";
import { useSearchParams } from "react-router-dom";
import toast from "react-hot-toast";
import api from "../../services/api";
import ProductCard from "../../components/product/ProductCard";
import SkeletonCard from "../../components/common/SkeletonCard";
import { FilterSearch, FilterSelect } from "../../components/common/FilterControls";

const Products = () => {
  const [searchParams] = useSearchParams();
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);

  const [search, setSearch] = useState("");
  const [category, setCategory] = useState(
    () => searchParams.get("category") || "all"
  );
  const [sort, setSort] = useState("");

  useEffect(() => {
    let active = true;
    api.get("/products?limit=100")
      .then(({ data }) => {
        if (active) setProducts(data.products);
      })
      .catch(() => {
        if (active) toast.error("Could not load products.");
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, []);

  // Categories
  const categories = [
    "all",
    ...new Set(products.map((item) => item.category)),
  ];

  // Filter + Search + Sort
  const filteredProducts = useMemo(() => {
    let data = [...products];

    // Search
    if (search) {
      data = data.filter((item) =>
        item.title.toLowerCase().includes(search.toLowerCase())
      );
    }

    // Category
    if (category !== "all") {
      data = data.filter((item) => item.category === category);
    }

    // Sort
    if (sort === "low") {
      data.sort((a, b) => a.price - b.price);
    }

    if (sort === "high") {
      data.sort((a, b) => b.price - a.price);
    }

    return data;
  }, [products, search, category, sort]);

  if (loading) {
  return (
    <section className="max-w-7xl mx-auto px-6 py-12">

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">

        {[...Array(8)].map((_, index) => (
          <SkeletonCard key={index} />
        ))}

      </div>

    </section>
  );
}

  return (
    <section className="max-w-7xl mx-auto px-6 py-12">

      {/* Heading */}

      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-5 mb-10">

        <div>
          <h1 className="text-4xl font-bold">
            All Products
          </h1>

          <p className="text-content-muted mt-2">
            {filteredProducts.length} Products Found
          </p>
        </div>

        {/* Controls */}

        <div className="flex flex-col md:flex-row gap-4">

          {/* Search */}

          <FilterSearch
            label="Search products"
            placeholder="Search products..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />

          <FilterSelect
            label="Filter by category"
            value={category}
            onChange={setCategory}
            options={categories.map((item) => ({
              value: item,
              label: item === "all" ? "All categories" : item,
            }))}
          />

          <FilterSelect
            label="Sort products"
            value={sort}
            onChange={setSort}
            options={[
              { value: "", label: "Sort by" },
              { value: "low", label: "Price: Low to High" },
              { value: "high", label: "Price: High to Low" },
            ]}
          />

        </div>

      </div>

      {/* Products */}

      {filteredProducts.length === 0 ? (
        <h2 className="text-center text-2xl py-20">
          No Products Found
        </h2>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">

          {filteredProducts.map((product) => (
            <ProductCard
              key={product.id}
              product={product}
            />
          ))}

        </div>
      )}

    </section>
  );
};

export default Products;