import { useEffect, useState } from "react";
import { FaEdit, FaPlus, FaSearch, FaTrashAlt } from "react-icons/fa";
import toast from "react-hot-toast";

import api from "../../services/api";
import { EmptyNotice, Panel } from "../../components/admin/AdminUI";
import Button from "../../components/common/Button";
import Modal from "../../components/common/Modal";
import { formatCurrency } from "../../utils/formatCurrency";
import Tooltip from "../../components/common/Tooltip";

const emptyProduct = {
  title: "",
  description: "",
  category: "",
  price: "",
  discountPercentage: "0",
  rating: "0",
  stock: "0",
  brand: "",
  thumbnail: "",
  imagesText: "",
  featured: false,
  trending: false,
};

const Products = () => {
  const [products, setProducts] = useState([]);
  const [search, setSearch] = useState("");
  const [editing, setEditing] = useState(null);
  const [editorOpen, setEditorOpen] = useState(false);
  const [form, setForm] = useState(emptyProduct);
  const [saving, setSaving] = useState(false);
  const [deletingProduct, setDeletingProduct] = useState(null);
  const [isDeleting, setIsDeleting] = useState(false);

  const loadProducts = async (query = "") => {
    try {
      const { data } = await api.get("/admin/products/", {
        params: query ? { q: query } : {},
      });
      setProducts(data);
    } catch {
      toast.error("Could not load products.");
    }
  };

  useEffect(() => {
    let active = true;
    api.get("/admin/products/")
      .then(({ data }) => {
        if (active) setProducts(data);
      })
      .catch(() => {
        if (active) toast.error("Could not load products.");
      });
    return () => {
      active = false;
    };
  }, []);

  const openEditor = (product = null) => {
    setEditing(product);
    setEditorOpen(true);
    setForm(
      product
        ? {
            ...product,
            price: String(product.price),
            discountPercentage: String(product.discountPercentage),
            rating: String(product.rating),
            stock: String(product.stock),
            imagesText: (product.images || []).join(", "),
          }
        : emptyProduct
    );
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setSaving(true);
    const payload = {
      title: form.title.trim(),
      description: form.description.trim(),
      category: form.category.trim(),
      price: Number(form.price),
      discountPercentage: Number(form.discountPercentage),
      rating: Number(form.rating),
      stock: Number(form.stock),
      brand: form.brand.trim(),
      thumbnail: form.thumbnail.trim(),
      images: form.imagesText.split(",").map((image) => image.trim()).filter(Boolean),
      featured: form.featured,
      trending: form.trending,
    };
    try {
      const url = editing ? `/admin/products/${editing.id}/` : "/admin/products/";
      await api.request({ method: editing ? "patch" : "post", url, data: payload });
      toast.success(editing ? "Product updated." : "Product added.");
      setEditorOpen(false);
      await loadProducts(search);
    } catch (error) {
      const firstError = Object.values(error.response?.data || {}).flat(Infinity)[0];
      toast.error(typeof firstError === "string" ? firstError : "Could not save product.");
    } finally {
      setSaving(false);
    }
  };

  const deleteProduct = async () => {
    if (!deletingProduct) return;

    const productToDelete = deletingProduct;
    setIsDeleting(true);
    try {
      await api.delete(`/admin/products/${productToDelete.id}/`);
      setProducts((current) => current.filter((item) => item.id !== productToDelete.id));
      toast.success("Product deleted.");
      setDeletingProduct(null);
    } catch (error) {
      toast.error(error.response?.data?.detail || "Could not delete product.");
    } finally {
      setIsDeleting(false);
    }
  };

  const setField = (event) => {
    const { name, value, type, checked } = event.target;
    setForm((current) => ({ ...current, [name]: type === "checkbox" ? checked : value }));
  };

  return (
    <>
      <Panel
        title={`${products.length} products`}
        subtitle="Catalog inventory"
        action={
          <div className="flex w-full items-center gap-3 sm:w-auto">
            <form
              className="relative min-w-0 flex-1"
              onSubmit={(event) => {
                event.preventDefault();
                loadProducts(search);
              }}
            >
              <FaSearch className="absolute left-3 top-1/2 -translate-y-1/2 text-content-subtle" />
              <input
                value={search}
                onChange={(event) => setSearch(event.target.value)}
                placeholder="Search products"
                className="form-control mt-0 w-full py-2.5 pl-9 pr-3 sm:w-64"
              />
            </form>
            <button
              type="button"
              onClick={() => openEditor()}
              className="inline-flex shrink-0 items-center justify-center gap-2 whitespace-nowrap rounded-md bg-brand px-4 py-3 text-sm font-semibold text-on-strong transition-colors hover:bg-brand-hover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-focus focus-visible:ring-offset-2 focus-visible:ring-offset-surface disabled:cursor-not-allowed disabled:opacity-60"
            >
              <FaPlus aria-hidden="true" />
              Add
            </button>
          </div>
        }
      >
        {products.length ? (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[760px] text-left text-sm">
              <thead className="bg-surface-muted text-xs capitalize tracking-wide text-content-muted">
                <tr>
                  <th className="px-5 py-3 font-semibold">Product</th>
                  <th className="px-5 py-3 font-semibold">Category</th>
                  <th className="px-5 py-3 font-semibold">Price</th>
                  <th className="px-5 py-3 font-semibold">Stock</th>
                  {/* <th className="px-5 py-3 font-semibold">Sections</th> */}
                  <th className="px-5 py-3 text-right font-semibold">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-divider">
                {products.map((product) => (
                  <tr key={product.id}>
                    <td className="px-5 py-4">
                      <div className="flex items-center gap-3">
                        <img src={product.thumbnail || "https://placehold.co/80x80?text=Item"} alt="" className="h-11 w-11 rounded-lg bg-surface-subtle object-cover" />
                        <div>
                          <p className="max-w-xs truncate font-semibold text-content-primary">{product.title}</p>
                          <p className="text-xs text-content-muted">{product.brand || "No brand"}</p>
                        </div>
                      </div>
                    </td>
                    <td className="px-5 py-4 capitalize text-content-secondary">{product.category}</td>
                    <td className="px-5 py-4 font-medium">{formatCurrency(product.price)}</td>
                    <td className="px-5 py-4">
                      <span className={product.stock <= 5 ? "font-semibold text-danger-text" : "text-content-secondary"}>{product.stock}</span>
                    </td>
                    {/* <td className="px-5 py-4 text-xs text-content-muted">
                      {[product.featured && "Featured", product.trending && "Trending"].filter(Boolean).join(" · ") || "—"}
                    </td> */}
                    <td className="px-5 py-4">
                      <div className="flex justify-end gap-2">
                        <Tooltip content="Edit product" placement="bottom">
                          <button
                            type="button"
                            onClick={() => openEditor(product)}
                            aria-label={`Edit ${product.title}`}
                            className="text-black transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-focus focus-visible:ring-offset-2 focus-visible:ring-offset-surface"
                          >
                            <FaEdit aria-hidden="true" className="text-black" />
                          </button>
                        </Tooltip>
                        <Tooltip content="Delete product" placement="bottom">
                          <button
                            type="button"
                            onClick={() => setDeletingProduct(product)}
                            aria-label={`Delete ${product.title}`}
                            className="text-danger-text transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-focus focus-visible:ring-offset-2 focus-visible:ring-offset-surface"
                          >
                            <FaTrashAlt aria-hidden="true" className="text-danger-text" />
                          </button>
                        </Tooltip>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <EmptyNotice title="No products found" message="Try a different search or add your first product." />
        )}
      </Panel>

      <Modal
        isOpen={editorOpen}
        title={editing ? "Edit product" : "Add a product"}
        description="Product details shown in the storefront."
        footer={
          <>
            <Button
              variant="custom"
              size="none"
              type="button"
              onClick={() => setEditorOpen(false)}
              className="rounded-md border border-border px-4 py-2 text-sm font-semibold hover:bg-surface-muted"
            >
              Cancel
            </Button>
            <Button
              variant="primary"
              size="none"
              type="submit"
              form="product-editor-form"
              disabled={saving}
              className="px-5 py-2 text-sm font-semibold"
            >
              {saving ? "Saving..." : editing ? "Save changes" : "Add product"}
            </Button>
          </>
        }
      >
        <form
          id="product-editor-form"
          onSubmit={handleSubmit}
          className="grid gap-x-4 gap-y-3 p-4 sm:grid-cols-2 sm:p-5"
        >
          {[
            ["title", "Product name", "text", true],
            ["category", "Category", "text", true],
            ["brand", "Brand", "text", false],
            ["price", "Price (INR)", "number", true],
            ["discountPercentage", "Discount (%)", "number", true],
            ["rating", "Rating", "number", true],
            ["stock", "Stock quantity", "number", true],
            ["thumbnail", "Thumbnail URL", "url", false],
          ].map(([name, label, type, required]) => (
            <label key={name} className={`text-sm font-medium text-content-secondary ${name === "title" ? "sm:col-span-2" : ""}`}>
              {label}
              <input
                type={type}
                name={name}
                value={form[name]}
                required={required}
                min={type === "number" ? "0" : undefined}
                step={name === "price" || name === "rating" || name === "discountPercentage" ? "0.01" : undefined}
                onChange={setField}
                className="form-control"
              />
            </label>
          ))}
          <label className="text-sm font-medium text-content-secondary sm:col-span-2">
            Description
            <textarea name="description" rows="3" value={form.description} onChange={setField} className="form-control-area" />
          </label>
          <label className="text-sm font-medium text-content-secondary sm:col-span-2">
            Gallery image URLs (comma-separated)
            <input name="imagesText" value={form.imagesText} onChange={setField} className="form-control" />
          </label>
          <div className="flex gap-6 sm:col-span-2">
            <label className="flex items-center gap-2 text-sm font-medium text-content-secondary">
              <input type="checkbox" name="featured" checked={form.featured} onChange={setField} className="h-4 w-4 accent-orange-500" />
              Feature on homepage
            </label>
            <label className="flex items-center gap-2 text-sm font-medium text-content-secondary">
              <input type="checkbox" name="trending" checked={form.trending} onChange={setField} className="h-4 w-4 accent-orange-500" />
              Show in trending
            </label>
          </div>
        </form>
      </Modal>

      <Modal
        isOpen={Boolean(deletingProduct)}
        title="Delete product?"
        description="This action cannot be undone."
        contentClassName="p-4 sm:p-5"
        footer={
          <>
            <Button
              variant="secondary"
              type="button"
              onClick={() => setDeletingProduct(null)}
              disabled={isDeleting}
            >
              Cancel
            </Button>
            <Button
              variant="danger"
              type="button"
              onClick={deleteProduct}
              disabled={isDeleting}
            >
              {isDeleting ? "Deleting..." : "Delete product"}
            </Button>
          </>
        }
      >
        <p className="text-content-secondary">
          Delete <strong className="text-content-primary">{deletingProduct?.title}</strong>?
        </p>
      </Modal>
    </>
  );
};

export default Products;
