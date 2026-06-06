import { useEffect, useState } from "react";
import { Plus, Search, Pencil, Trash2, Package } from "lucide-react";
import toast from "react-hot-toast";
import { getProducts, createProduct, updateProduct, deleteProduct } from "../api/client";

const EMPTY = { name: "", sku: "", description: "", price: "", stock_quantity: "", category: "" };

export default function Products() {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [modal, setModal] = useState(null); // null | "add" | "edit"
  const [form, setForm] = useState(EMPTY);
  const [editId, setEditId] = useState(null);
  const [saving, setSaving] = useState(false);
  const [deleteId, setDeleteId] = useState(null);

  const load = () => getProducts().then((r) => setProducts(r.data)).finally(() => setLoading(false));
  useEffect(() => { load(); }, []);

  const filtered = products.filter(
    (p) => p.name.toLowerCase().includes(search.toLowerCase()) || p.sku.toLowerCase().includes(search.toLowerCase())
  );

  const openAdd = () => { setForm(EMPTY); setEditId(null); setModal("form"); };
  const openEdit = (p) => { setForm({ name: p.name, sku: p.sku, description: p.description || "", price: p.price, stock_quantity: p.stock_quantity, category: p.category || "" }); setEditId(p.id); setModal("form"); };

  const handleSave = async () => {
    if (!form.name || !form.sku || form.price === "" || form.stock_quantity === "") {
      toast.error("Name, SKU, price and stock are required"); return;
    }
    setSaving(true);
    const payload = { ...form, price: parseFloat(form.price), stock_quantity: parseInt(form.stock_quantity) };
    try {
      if (editId) { await updateProduct(editId, payload); toast.success("Product updated"); }
      else { await createProduct(payload); toast.success("Product created"); }
      setModal(null); load();
    } catch (e) {
      toast.error(e.response?.data?.detail || "Error saving product");
    } finally { setSaving(false); }
  };

  const handleDelete = async () => {
    try {
      await deleteProduct(deleteId); toast.success("Product deleted"); setDeleteId(null); load();
    } catch (e) { toast.error(e.response?.data?.detail || "Error deleting product"); }
  };

  const stockBadge = (qty) => {
    if (qty === 0) return <span className="badge badge-red">Out of stock</span>;
    if (qty <= 10) return <span className="badge badge-yellow">{qty}</span>;
    return <span className="badge badge-green">{qty}</span>;
  };

  return (
    <div>
      <div className="page-header">
        <div>
          <div className="page-heading">Products</div>
          <div className="page-sub">{products.length} total products</div>
        </div>
        <button className="btn btn-primary" onClick={openAdd}><Plus size={16} /> Add Product</button>
      </div>

      <div className="card">
        <div className="card-header">
          <span className="card-title">All Products</span>
          <div className="search-wrap">
            <Search size={14} />
            <input placeholder="Search by name or SKU…" value={search} onChange={(e) => setSearch(e.target.value)} />
          </div>
        </div>
        <div className="table-wrap">
          {loading ? (
            <div className="spinner"><div className="spin" /></div>
          ) : filtered.length === 0 ? (
            <div className="empty-state"><Package size={40} /><p>No products found</p></div>
          ) : (
            <table>
              <thead>
                <tr>
                  <th>Name</th><th>SKU</th><th>Category</th>
                  <th>Price</th><th>Stock</th><th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map((p) => (
                  <tr key={p.id}>
                    <td><strong>{p.name}</strong></td>
                    <td><span className="mono">{p.sku}</span></td>
                    <td><span className="badge badge-gray">{p.category || "—"}</span></td>
                    <td>₹{Number(p.price).toLocaleString()}</td>
                    <td>{stockBadge(p.stock_quantity)}</td>
                    <td>
                      <div style={{ display: "flex", gap: 6 }}>
                        <button className="btn btn-ghost btn-sm" onClick={() => openEdit(p)}><Pencil size={13} /> Edit</button>
                        <button className="btn btn-danger btn-sm" onClick={() => setDeleteId(p.id)}><Trash2 size={13} /> Delete</button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </div>

      {/* Form Modal */}
      {modal === "form" && (
        <div className="modal-backdrop" onClick={() => setModal(null)}>
          <div className="modal" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <span className="modal-title">{editId ? "Edit Product" : "Add Product"}</span>
              <button className="btn btn-ghost btn-sm" onClick={() => setModal(null)}>✕</button>
            </div>
            <div className="modal-body">
              <div className="form-row">
                <div className="form-group">
                  <label>Product Name *</label>
                  <input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} placeholder="e.g. Laptop Pro" />
                </div>
                <div className="form-group">
                  <label>SKU *</label>
                  <input value={form.sku} onChange={(e) => setForm({ ...form, sku: e.target.value })} placeholder="e.g. LAP-001" />
                </div>
              </div>
              <div className="form-row">
                <div className="form-group">
                  <label>Price (₹) *</label>
                  <input type="number" min="0" step="0.01" value={form.price} onChange={(e) => setForm({ ...form, price: e.target.value })} placeholder="0.00" />
                </div>
                <div className="form-group">
                  <label>Stock Quantity *</label>
                  <input type="number" min="0" value={form.stock_quantity} onChange={(e) => setForm({ ...form, stock_quantity: e.target.value })} placeholder="0" />
                </div>
              </div>
              <div className="form-group">
                <label>Category</label>
                <input value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })} placeholder="e.g. Electronics" />
              </div>
              <div className="form-group">
                <label>Description</label>
                <textarea value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} placeholder="Optional product description…" />
              </div>
            </div>
            <div className="modal-footer">
              <button className="btn btn-ghost" onClick={() => setModal(null)}>Cancel</button>
              <button className="btn btn-primary" onClick={handleSave} disabled={saving}>{saving ? "Saving…" : editId ? "Update" : "Create"}</button>
            </div>
          </div>
        </div>
      )}

      {/* Delete Confirm */}
      {deleteId && (
        <div className="modal-backdrop" onClick={() => setDeleteId(null)}>
          <div className="modal" style={{ maxWidth: 400 }} onClick={(e) => e.stopPropagation()}>
            <div className="modal-header"><span className="modal-title">Delete Product</span></div>
            <div className="modal-body"><p style={{ color: "var(--text2)", fontSize: 14 }}>Are you sure? This cannot be undone.</p></div>
            <div className="modal-footer">
              <button className="btn btn-ghost" onClick={() => setDeleteId(null)}>Cancel</button>
              <button className="btn btn-danger" onClick={handleDelete}>Delete</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
