import { FaArrowRight, FaCheckCircle } from "react-icons/fa";
import { Link } from "react-router-dom";

const Hero = () => {
  return (
    <section className="relative overflow-hidden bg-surface-subtle">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -left-24 -top-20 h-80 w-80 rounded-full bg-brand-soft blur-3xl"
      />
      <div className="relative mx-auto grid max-w-7xl items-center gap-12 px-4 py-12 sm:px-6 sm:py-16 lg:grid-cols-2 lg:gap-16 lg:py-20">
        <div className="max-w-xl">
          <span className="inline-flex items-center gap-2 rounded-full border border-brand-soft bg-brand-subtle px-4 py-2 text-sm font-semibold text-brand-strong">
            <span className="h-2 w-2 rounded-full bg-brand" aria-hidden="true" />
            Thoughtful finds for everyday living
          </span>

          <h1 className="mt-6 text-4xl font-bold leading-[1.08] tracking-tight text-content-primary sm:text-5xl lg:text-6xl">
            Better finds for{" "}
            <span className="text-brand-text">everyday living.</span>
          </h1>

          <p className="mt-6 max-w-lg text-base leading-7 text-content-secondary sm:text-lg">
            Discover useful essentials across style, tech, and home—all in one
            easy place to shop.
          </p>

          <div className="mt-8 flex flex-wrap items-center gap-3">
            <Link
              to="/products"
              className="inline-flex min-h-12 items-center justify-center gap-2 rounded-xl bg-brand px-6 py-3 font-semibold text-on-strong shadow-sm transition hover:bg-brand-hover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-focus focus-visible:ring-offset-2"
            >
              Shop all products
              <FaArrowRight aria-hidden="true" />
            </Link>
            <a
              href="#categories"
              className="inline-flex min-h-12 items-center justify-center gap-2 rounded-xl border border-border bg-surface px-6 py-3 font-semibold text-content-primary transition hover:bg-surface-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-focus focus-visible:ring-offset-2"
            >
              Explore categories
            </a>
          </div>

          <div className="mt-8 flex flex-wrap gap-x-6 gap-y-3 text-sm font-medium text-content-secondary">
            <span className="inline-flex items-center gap-2">
              <FaCheckCircle className="text-brand-text" aria-hidden="true" />
              Easy checkout
            </span>
            <span className="inline-flex items-center gap-2">
              <FaCheckCircle className="text-brand-text" aria-hidden="true" />
              Secure payments
            </span>
            <span className="inline-flex items-center gap-2">
              <FaCheckCircle className="text-brand-text" aria-hidden="true" />
              Helpful support
            </span>
          </div>
        </div>

        <div className="relative mx-auto w-full max-w-xl">
          <div
            aria-hidden="true"
            className="absolute inset-3 rotate-2 rounded-[2rem] bg-brand-soft"
          />
          <div className="relative overflow-hidden rounded-[2rem] border border-divider bg-card shadow-2xl">
            <img
              src="https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=900"
              alt="Minimalist watches from the PrimeCart collection"
              fetchPriority="high"
              className="aspect-[4/3] w-full object-cover"
            />
          </div>
          {/* <div className="absolute -bottom-5 left-3 flex items-center gap-3 rounded-2xl border border-divider bg-surface/95 p-3 shadow-lg sm:left-5 sm:p-4">
            <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-brand-subtle text-lg font-bold text-brand-strong">
              P
            </span>
            <div>
              <p className="font-semibold text-content-primary">
                Your next favorite
              </p>
              <p className="text-sm text-content-muted">
                A better way to discover
              </p>
            </div>
          </div> */}
        </div>
      </div>
    </section>
  );
};

export default Hero;
