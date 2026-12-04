import { Link } from "react-router-dom";
import {
  FaHome,
  FaLaptop,
  FaHeadphones,
  FaTshirt,
} from "react-icons/fa";

const categories = [
  {
    id: 1,
    title: "Electronics",
    category: "laptops",
    icon: <FaLaptop />,
  },
  {
    id: 2,
    title: "Home",
    category: "home-decoration",
    icon: <FaHome />,
  },
  {
    id: 3,
    title: "Fashion",
    category: "mens-shirts",
    icon: <FaTshirt />,
  },
  {
    id: 4,
    title: "Accessories",
    category: "mobile-accessories",
    icon: <FaHeadphones />,
  },
];

const Categories = () => {
  return (
    <section id="categories" className="scroll-mt-24 py-16 sm:py-20">
      <div className="mx-auto max-w-7xl px-4 sm:px-6">
        <div className="text-center">
          <p className="text-sm font-semibold uppercase tracking-[0.18em] text-brand-strong">
            Find your fit
          </p>
          <h2 className="mt-2 text-3xl font-bold tracking-tight text-content-primary sm:text-4xl">
            Shop by category
          </h2>
          <p className="mt-3 text-content-muted">
            Explore a few of our most-loved collections.
          </p>
        </div>

        <div className="mt-10 grid grid-cols-2 gap-4 sm:gap-6 lg:grid-cols-4">
          {categories.map((category) => (
            <Link
              key={category.id}
              to={`/products?category=${encodeURIComponent(category.category)}`}
              className="group rounded-2xl border border-divider bg-card p-5 text-center shadow-sm transition duration-200 hover:-translate-y-1 hover:border-brand-focus hover:shadow-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-focus focus-visible:ring-offset-2 sm:p-8"
            >
              <span className="mx-auto mb-5 flex h-14 w-14 items-center justify-center rounded-2xl bg-brand-subtle text-3xl text-brand-strong transition group-hover:scale-105 sm:h-16 sm:w-16 sm:text-4xl">
                {category.icon}
              </span>
              <h3 className="text-base font-semibold text-content-primary sm:text-lg">
                {category.title}
              </h3>
              {/* <span className="mt-2 inline-flex items-center gap-1 text-sm font-medium text-brand-strong">
                Browse <span aria-hidden="true">→</span>
              </span> */}
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
};

export default Categories;