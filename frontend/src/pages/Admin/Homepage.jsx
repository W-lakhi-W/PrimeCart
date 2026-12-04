import { useEffect, useState } from "react";
import toast from "react-hot-toast";

import api from "../../services/api";
import { EmptyNotice, Panel } from "../../components/admin/AdminUI";

const Homepage = () => {
  const [products, setProducts] = useState([]);
  const [busyKey, setBusyKey] = useState("");

  useEffect(() => {
    let active = true;
    api.get("/admin/products/")
      .then(({ data }) => {
        if (active) setProducts(data);
      })
      .catch(() => {
        if (active) toast.error("Could not load products for homepage sections.");
      });
    return () => {
      active = false;
    };
  }, []);

  const toggleProduct = async (product, field) => {
    const key = `${product.id}-${field}`;
    setBusyKey(key);
    try {
      const { data } = await api.patch(`/admin/products/${product.id}/`, {
        [field]: !product[field],
      });
      setProducts((current) =>
        current.map((item) => (item.id === data.id ? data : item))
      );
      toast.success(`${product.title} ${!product[field] ? "added to" : "removed from"} ${field === "featured" ? "Featured Products" : "Trending Products"}.`);
    } catch {
      toast.error("Could not update the homepage section.");
    } finally {
      setBusyKey("");
    }
  };

  return (
    <>
      <Panel title="Homepage product placement" subtitle="Select one or both placements for each product.">
        {products.length ? (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[700px] text-left text-sm">
              <thead className="bg-surface-muted text-xs capitalize tracking-wide text-content-muted">
                <tr>
                  <th className="px-5 py-3 font-semibold">Product</th>
                  <th className="px-5 py-3 font-semibold">Category</th>
                  <th className="px-5 py-3 text-center font-semibold">Featured</th>
                  <th className="px-5 py-3 text-center font-semibold">Trending</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-divider">
                {products.map((product) => (
                  <tr key={product.id}>
                    <td className="px-5 py-4">
                      <div className="flex items-center gap-3">
                        <img src={product.thumbnail || "https://placehold.co/80x80?text=Item"} alt="" className="h-10 w-10 rounded-lg bg-surface-subtle object-cover" />
                        <span className="max-w-sm truncate font-semibold text-content-primary">{product.title}</span>
                      </div>
                    </td>
                    <td className="px-5 py-4 capitalize text-content-muted">{product.category}</td>
                    {["featured", "trending"].map((field) => (
                      <td key={field} className="px-5 py-4 text-center">
                        <input
                          type="checkbox"
                          aria-label={`${field === "featured" ? "Feature" : "Trend"} ${product.title}`}
                          checked={product[field]}
                          disabled={busyKey === `${product.id}-${field}`}
                          onChange={() => toggleProduct(product, field)}
                          className="h-4 w-4 cursor-pointer accent-orange-500 disabled:cursor-wait"
                        />
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <EmptyNotice title="Your catalog is empty" message="Add products before selecting homepage content." />
        )}
      </Panel>
    </>
  );
};

export default Homepage;
