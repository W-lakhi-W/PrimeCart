import { useMemo, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { Link } from "react-router-dom";
import { FaArrowRight, FaHeart, FaShoppingBag, FaStar, FaTrashAlt } from "react-icons/fa";
import toast from "react-hot-toast";
import { formatCurrency } from "../../utils/formatCurrency";
import Button from "../../components/common/Button";
import { FilterSearch, FilterSelect } from "../../components/common/FilterControls";
import Tooltip from "../../components/common/Tooltip";
import { removeFromWishlist } from "../../redux/wishlistSlice";
import { addToCart } from "../../redux/cartSlice";

const Wishlist = () => {
  const dispatch = useDispatch();
  const wishlistItems = useSelector(
    (state) => state.wishlist.wishlistItems
  );
  const itemCount = wishlistItems.length;
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("all");
  const [sort, setSort] = useState("");

  const categories = [...new Set(
    wishlistItems.map((item) => item.category).filter(Boolean)
  )].sort();

  const filteredItems = useMemo(() => {
    let items = [...wishlistItems];
    const query = search.trim().toLowerCase();

    if (query) {
      items = items.filter((item) =>
        [item.title, item.brand, item.category]
          .filter(Boolean)
          .some((value) => value.toLowerCase().includes(query))
      );
    }

    if (category !== "all") {
      items = items.filter((item) => item.category === category);
    }

    if (sort === "low") {
      items.sort((a, b) => a.price - b.price);
    } else if (sort === "high") {
      items.sort((a, b) => b.price - a.price);
    }

    return items;
  }, [wishlistItems, search, category, sort]);

  const handleAddToCart = (item) => {
    dispatch(
      addToCart({
        ...item,
        quantity: 1,
      })
    );

    toast.success("Product added to cart");
  };

  const handleRemove = (item) => {
    dispatch(removeFromWishlist(item.id));
    toast.success("Product removed from wishlist");
  };

  return (
    <section
      aria-label="Wishlist"
      className="mx-auto max-w-7xl px-6 py-12"
    >
      <div className="mb-10 flex flex-col gap-5 md:flex-row md:items-center md:justify-between">
        <div>
          <h1 className="text-4xl font-bold">Wishlist</h1>
          <p className="mt-2 text-content-muted">
            {filteredItems.length} {filteredItems.length === 1 ? "item" : "items"} found
          </p>
        </div>

        {itemCount > 0 && (
          <div className="flex flex-col gap-4 md:flex-row">
            <FilterSearch
              label="Search wishlist"
              placeholder="Search wishlist..."
              value={search}
              onChange={(event) => setSearch(event.target.value)}
            />
            <FilterSelect
              label="Filter wishlist by category"
              value={category}
              onChange={setCategory}
              options={[
                { value: "all", label: "All categories" },
                ...categories.map((item) => ({ value: item, label: item })),
              ]}
            />
            <FilterSelect
              label="Sort wishlist products"
              value={sort}
              onChange={setSort}
              options={[
                { value: "", label: "Sort by" },
                { value: "low", label: "Price: Low to High" },
                { value: "high", label: "Price: High to Low" },
              ]}
            />
          </div>
        )}
      </div>

      {itemCount === 0 ? (
        <section className="flex min-h-[360px] flex-col items-center justify-center rounded-2xl border border-divider bg-surface-subtle px-6 py-14 text-center sm:px-10">
          <span className="flex h-16 w-16 items-center justify-center rounded-full bg-brand-soft text-brand-text">
            <FaHeart aria-hidden="true" className="text-2xl" />
          </span>
          <h2 className="mt-6 text-2xl font-bold sm:text-3xl">
            Your wishlist is waiting
          </h2>
          <p className="mx-auto mt-3 max-w-md text-content-muted">
            Save products you love and they’ll be ready for you right here.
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
        filteredItems.length === 0 ? (
          <section className="py-16 text-center">
            <h2 className="text-2xl font-semibold">No matching products found</h2>
            <p className="mt-2 text-content-muted">
              Try changing your search or filters.
            </p>
          </section>
        ) : (
          <section aria-label="Wishlist products">
            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
              {filteredItems.map((item) => (
              <article
                key={item.id}
                className="group flex flex-col overflow-hidden rounded-2xl border border-border bg-card shadow-md transition-all duration-300 hover:-translate-y-0.5 hover:border-brand-focus hover:shadow-xl"
              >
                <div className="relative aspect-[4/3] overflow-hidden bg-surface-subtle">
                  <Link
                    to={`/products/${item.id}`}
                    aria-label={`View ${item.title}`}
                    className="block h-full w-full"
                  >
                    <img
                      src={item.thumbnail}
                      alt={item.title}
                      className="h-full w-full object-contain p-6 transition duration-300 group-hover:scale-105"
                    />
                  </Link>
                  {item.discountPercentage > 0 && (
                    <span className="absolute left-3 top-3 rounded-full bg-danger px-3 py-1 text-xs font-semibold text-on-strong">
                      {Math.round(item.discountPercentage)}% off
                    </span>
                  )}
                  <div className="absolute right-3 top-3">
                    <Tooltip content="Remove from wishlist" placement="bottom">
                      <Button
                        variant="custom"
                        size="icon"
                        onClick={() => handleRemove(item)}
                        aria-label={`Remove ${item.title} from wishlist`}
                        className="flex items-center justify-center rounded-lg border border-border bg-surface text-danger-text shadow-md transition hover:bg-danger-subtle"
                      >
                        <FaTrashAlt aria-hidden="true" className="text-sm" />
                      </Button>
                    </Tooltip>
                  </div>
                </div>

                <div className="flex flex-1 flex-col p-4">
                  <p className="text-xs font-semibold uppercase tracking-wider text-brand-text">
                    {item.brand || item.category || "PrimeCart pick"}
                  </p>
                  <Link to={`/products/${item.id}`} className="mt-1.5">
                    <h2 className="line-clamp-2 min-h-[3.5rem] text-base font-semibold leading-snug transition-colors group-hover:text-brand-text">
                      {item.title}
                    </h2>
                  </Link>

                  {item.rating != null && (
                    <div className="mt-2 flex items-center gap-1.5 text-sm text-content-muted">
                      <FaStar aria-hidden="true" className="text-rating" />
                      <span>{item.rating}</span>
                    </div>
                  )}

                  <div className="mt-3 flex flex-wrap items-baseline gap-x-2 gap-y-1">
                    <span className="text-xl font-bold">
                      {formatCurrency(item.price)}
                    </span>
                    {item.discountPercentage > 0 && item.discountPercentage < 100 && (
                      <span className="text-sm text-content-subtle line-through">
                        {formatCurrency(
                          Math.round(item.price / (1 - item.discountPercentage / 100))
                        )}
                      </span>
                    )}
                  </div>

                  <div className="mt-auto pt-4">
                    <Button
                      variant="primary"
                      size="md"
                      onClick={() => handleAddToCart(item)}
                      className="w-full rounded-lg"
                    >
                      <FaShoppingBag aria-hidden="true" />
                      Add to cart
                    </Button>
                  </div>
                </div>
              </article>
              ))}
            </div>
          </section>
        )
      )}
    </section>
  );
};

export default Wishlist;
